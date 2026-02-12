const { getPool } = require('../config/database');
const billRepository = require('../repositories/billRepository');
const appointmentRepository = require('../repositories/appointmentRepository');
const doctorRepository = require('../repositories/doctorRepository');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');
const { BILL_STATUS } = require('../constants');
const env = require('../config/env');

const createBill = async (userId, { patientId, appointmentId }) => {
    const existing = await billRepository.findByAppointment(appointmentId);
    if (existing) throw new AppError('Bill already exists for this appointment', 409);

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const billId = await billRepository.create(conn, { patientId, appointmentId });
        await conn.commit();
        await logAudit(userId, 'CREATE_BILL', 'BILL', billId, { patientId, appointmentId });
        return billId;
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};

const addItems = async (userId, billId, items) => {
    const bill = await billRepository.findById(billId);
    if (!bill) throw new AppError('Bill not found', 404);
    if (bill.status !== BILL_STATUS.DRAFT) {
        throw new AppError('Can only add items to DRAFT bills', 400);
    }

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        for (const item of items) {
            const totalPrice = item.quantity * item.unitPrice;
            await billRepository.addItem(conn, {
                billId,
                itemType: item.itemType,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice
            });
        }
        await conn.commit();
        await logAudit(userId, 'ADD_BILL_ITEMS', 'BILL', billId, { itemCount: items.length });
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};

const finalizeBill = async (userId, billId, { discountAmount = 0 } = {}) => {
    const bill = await billRepository.findById(billId);
    if (!bill) throw new AppError('Bill not found', 404);
    if (bill.status !== BILL_STATUS.DRAFT) {
        throw new AppError('Only DRAFT bills can be finalized', 400);
    }

    const items = await billRepository.getItems(billId);
    if (items.length === 0) throw new AppError('Cannot finalize bill with no items', 400);

    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
    const gstAmount = parseFloat((subtotal * env.GST_RATE).toFixed(2));
    const totalAmount = parseFloat((subtotal + gstAmount - discountAmount).toFixed(2));

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await billRepository.updateAmounts(conn, billId, { subtotal, gstAmount, discountAmount, totalAmount });
        await billRepository.updateStatusInTransaction(conn, billId, BILL_STATUS.FINALIZED);
        await conn.commit();
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }

    await logAudit(userId, 'FINALIZE_BILL', 'BILL', billId, { subtotal, gstAmount, discountAmount, totalAmount });
    return { subtotal, gstAmount, discountAmount, totalAmount };
};

const markPaid = async (userId, billId) => {
    const bill = await billRepository.findById(billId);
    if (!bill) throw new AppError('Bill not found', 404);
    if (bill.status !== BILL_STATUS.FINALIZED) {
        throw new AppError('Only FINALIZED bills can be marked as paid', 400);
    }
    await billRepository.updateStatus(billId, BILL_STATUS.PAID);
    await logAudit(userId, 'MARK_BILL_PAID', 'BILL', billId);
};

const markRefunded = async (userId, billId) => {
    const bill = await billRepository.findById(billId);
    if (!bill) throw new AppError('Bill not found', 404);
    if (bill.status !== BILL_STATUS.PAID) {
        throw new AppError('Only PAID bills can be refunded', 400);
    }
    await billRepository.updateStatus(billId, BILL_STATUS.REFUNDED);
    await logAudit(userId, 'MARK_BILL_REFUNDED', 'BILL', billId);
};

const getById = async (id) => {
    const bill = await billRepository.findById(id);
    if (!bill) throw new AppError('Bill not found', 404);
    const items = await billRepository.getItems(id);
    return { ...bill, items };
};

const getByPatient = async (patientId, page, limit) => {
    return billRepository.findByPatient(patientId, page, limit);
};

const getAll = async (page, limit, status) => {
    return billRepository.findAll(page, limit, status);
};

const checkFollowUp = async (patientId, doctorId) => {
    const lastAppt = await appointmentRepository.findLastCompleted(patientId, doctorId);
    if (!lastAppt) return { isFollowUp: false };

    const doctor = await doctorRepository.findById(doctorId);
    const lastDate = new Date(lastAppt.appointment_date);
    const diffDays = Math.floor((new Date() - lastDate) / (1000 * 60 * 60 * 24));
    const isFollowUp = diffDays <= (doctor.follow_up_validity_days || 7);

    return {
        isFollowUp,
        fee: isFollowUp ? parseFloat(doctor.follow_up_fee) : parseFloat(doctor.consultation_fee),
        lastAppointmentDate: lastAppt.appointment_date,
        daysSinceLastVisit: diffDays
    };
};

module.exports = { createBill, addItems, finalizeBill, markPaid, markRefunded, getById, getByPatient, getAll, checkFollowUp };
