const { getPool } = require('../config/database');
const { getRazorpayInstance } = require('../config/razorpay');
const paymentRepository = require('../repositories/paymentRepository');
const appointmentRepository = require('../repositories/appointmentRepository');
const notificationRepository = require('../repositories/notificationRepository');
const { verifyPaymentSignature, verifyWebhookSignature } = require('../utils/razorpayUtils');
const { sendAppointmentConfirmation, sendCancellationEmail } = require('../utils/email');
const { logAudit } = require('../utils/auditLogger');
const { AppError } = require('../middleware/errorHandler');
const { APPOINTMENT_STATUS, PAYMENT_STATUS, NOTIFICATION_TYPE } = require('../constants');

const createOrder = async (userId, { appointmentId, amount }) => {
    const appointment = await appointmentRepository.findById(appointmentId);
    if (!appointment) throw new AppError('Appointment not found', 404);
    if (appointment.status !== APPOINTMENT_STATUS.PENDING_PAYMENT) {
        throw new AppError('Appointment is not in pending payment status', 400);
    }

    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
        amount: Math.round(amount * 100), // paise
        currency: 'INR',
        receipt: `appt_${appointmentId}`,
        notes: { appointmentId: String(appointmentId), userId: String(userId) }
    });

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await paymentRepository.create(conn, {
            appointmentId,
            razorpayOrderId: order.id,
            amount
        });
        await conn.commit();
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }

    await logAudit(userId, 'CREATE_PAYMENT_ORDER', 'PAYMENT', appointmentId, { orderId: order.id, amount });

    return {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        appointmentId
    };
};

const verifyPayment = async (userId, { razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
    // Verify signature
    const isValid = verifyPaymentSignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
    if (!isValid) {
        throw new AppError('Payment signature verification failed', 400);
    }

    const payment = await paymentRepository.findByOrderId(razorpay_order_id);
    if (!payment) throw new AppError('Payment record not found', 404);

    // Idempotency – already processed
    if (payment.status === PAYMENT_STATUS.SUCCESS) {
        return { message: 'Payment already verified', appointmentId: payment.appointment_id };
    }

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Update payment
        await paymentRepository.updateSuccess(conn, razorpay_order_id, razorpay_payment_id, razorpay_signature);

        // Update appointment
        await appointmentRepository.updateStatusInTransaction(conn, payment.appointment_id, APPOINTMENT_STATUS.CONFIRMED);

        await conn.commit();
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }

    // Send confirmation email (non-blocking)
    const appointment = await appointmentRepository.findById(payment.appointment_id);
    if (appointment) {
        const patientRepo = require('../repositories/patientRepository');
        const patient = await patientRepo.findById(appointment.patient_id);
        if (patient) {
            sendAppointmentConfirmation(patient.email, {
                doctorName: appointment.doctor_email,
                date: appointment.appointment_date,
                startTime: appointment.start_time,
                endTime: appointment.end_time,
                amount: payment.amount
            });

            await notificationRepository.create({
                userId: patient.user_id,
                title: 'Appointment Confirmed',
                message: `Your appointment on ${appointment.appointment_date} has been confirmed.`,
                type: NOTIFICATION_TYPE.BOOKING
            });
        }
    }

    await logAudit(userId, 'VERIFY_PAYMENT', 'PAYMENT', payment.id, { orderId: razorpay_order_id });

    return { message: 'Payment verified, appointment confirmed', appointmentId: payment.appointment_id };
};

const handleWebhook = async (rawBody, signature) => {
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
        throw new AppError('Webhook signature verification failed', 400);
    }

    const event = JSON.parse(rawBody.toString());
    const { event: eventType, payload } = event;

    if (eventType === 'payment.captured') {
        const entity = payload.payment.entity;
        const orderId = entity.order_id;
        const paymentId = entity.id;

        const payment = await paymentRepository.findByOrderId(orderId);
        if (!payment) {
            console.log(`[WEBHOOK] No payment record for order ${orderId}`);
            return { status: 'ignored' };
        }

        // Idempotent check
        if (payment.status === PAYMENT_STATUS.SUCCESS) {
            return { status: 'already_processed' };
        }

        const pool = getPool();
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();
            await paymentRepository.updateSuccess(conn, orderId, paymentId, 'webhook');
            await appointmentRepository.updateStatusInTransaction(conn, payment.appointment_id, APPOINTMENT_STATUS.CONFIRMED);
            await conn.commit();
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }

        await logAudit(null, 'WEBHOOK_PAYMENT_CAPTURED', 'PAYMENT', payment.id, { orderId, paymentId });
        return { status: 'processed' };
    }

    if (eventType === 'payment.failed') {
        const entity = payload.payment.entity;
        const orderId = entity.order_id;

        const payment = await paymentRepository.findByOrderId(orderId);
        if (payment && payment.status === PAYMENT_STATUS.INITIATED) {
            await paymentRepository.updateFailed(orderId);
            await appointmentRepository.updateStatus(payment.appointment_id, APPOINTMENT_STATUS.CANCELLED, null, 'Payment failed');
            await logAudit(null, 'WEBHOOK_PAYMENT_FAILED', 'PAYMENT', payment.id, { orderId });
        }
        return { status: 'processed' };
    }

    return { status: 'event_not_handled' };
};

const processRefund = async (userId, appointmentId) => {
    const payment = await paymentRepository.findByAppointmentId(appointmentId);
    if (!payment) throw new AppError('No payment found for this appointment', 404);
    if (payment.status !== PAYMENT_STATUS.SUCCESS) {
        throw new AppError('Can only refund successful payments', 400);
    }

    const razorpay = getRazorpayInstance();
    const refund = await razorpay.payments.refund(payment.razorpay_payment_id, {
        amount: Math.round(payment.amount * 100),
        notes: { appointmentId: String(appointmentId), reason: 'Cancellation refund' }
    });

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await paymentRepository.updateRefund(conn, appointmentId, refund.id);
        await conn.commit();
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }

    // Notification
    const appointment = await appointmentRepository.findById(appointmentId);
    if (appointment) {
        const patientRepo = require('../repositories/patientRepository');
        const patient = await patientRepo.findById(appointment.patient_id);
        if (patient) {
            sendCancellationEmail(patient.email, {
                doctorName: appointment.doctor_email || 'Doctor',
                date: appointment.appointment_date,
                refundAmount: payment.amount
            });

            await notificationRepository.create({
                userId: patient.user_id,
                title: 'Refund Initiated',
                message: `Refund of ₹${payment.amount} initiated for your cancelled appointment.`,
                type: NOTIFICATION_TYPE.REFUND
            });
        }
    }

    await logAudit(userId, 'PROCESS_REFUND', 'PAYMENT', payment.id, { refundId: refund.id, amount: payment.amount });

    return { refundId: refund.id, amount: payment.amount };
};

const getRevenueStats = async () => {
    return paymentRepository.getRevenueStats();
};

module.exports = { createOrder, verifyPayment, handleWebhook, processRefund, getRevenueStats };
