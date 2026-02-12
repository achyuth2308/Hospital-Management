const { getPool } = require('../config/database');
const appointmentRepository = require('../repositories/appointmentRepository');
const doctorRepository = require('../repositories/doctorRepository');
const patientRepository = require('../repositories/patientRepository');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');
const { APPOINTMENT_STATUS, CANCELLATION_WINDOW_HOURS } = require('../constants');

const bookAppointment = async (userId, { doctorId, appointmentDate, startTime, endTime }) => {
    const patient = await patientRepository.findByUserId(userId);
    if (!patient) throw new AppError('Patient profile not found', 404);

    const doctor = await doctorRepository.findById(doctorId);
    if (!doctor) throw new AppError('Doctor not found', 404);
    if (!doctor.is_available) throw new AppError('Doctor is currently unavailable', 400);

    // Check slot availability
    const existingSlot = await appointmentRepository.findByDoctorAndSlot(doctorId, appointmentDate, startTime);
    if (existingSlot) throw new AppError('This slot is already booked', 409);

    // Check if appointment date is in the future
    const apptDateTime = new Date(`${appointmentDate}T${startTime}`);
    if (apptDateTime <= new Date()) throw new AppError('Cannot book appointments in the past', 400);

    // Determine fee (follow-up check)
    let fee = parseFloat(doctor.consultation_fee);
    const lastCompleted = await appointmentRepository.findLastCompleted(patient.id, doctorId);
    if (lastCompleted) {
        const lastDate = new Date(lastCompleted.appointment_date);
        const diffDays = Math.floor((new Date(appointmentDate) - lastDate) / (1000 * 60 * 60 * 24));
        if (diffDays <= (lastCompleted.follow_up_validity_days || 7)) {
            fee = parseFloat(doctor.follow_up_fee);
        }
    }

    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const appointmentId = await appointmentRepository.create(conn, {
            patientId: patient.id,
            doctorId,
            appointmentDate,
            startTime,
            endTime
        });
        await conn.commit();

        await logAudit(userId, 'BOOK_APPOINTMENT', 'APPOINTMENT', appointmentId, { doctorId, appointmentDate, startTime });

        return { appointmentId, fee, isFollowUp: fee === parseFloat(doctor.follow_up_fee) };
    } catch (error) {
        await conn.rollback();
        if (error.code === 'ER_DUP_ENTRY') {
            throw new AppError('This slot is already booked', 409);
        }
        throw error;
    } finally {
        conn.release();
    }
};

const getByPatient = async (userId, page, limit) => {
    const patient = await patientRepository.findByUserId(userId);
    if (!patient) throw new AppError('Patient profile not found', 404);
    return appointmentRepository.findByPatient(patient.id, page, limit);
};

const getByDoctor = async (userId, date, status, page, limit) => {
    const doctor = await doctorRepository.findByUserId(userId);
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    return appointmentRepository.findByDoctor(doctor.id, date, status, page, limit);
};

const getAll = async (page, limit, filters) => {
    return appointmentRepository.findAll(page, limit, filters);
};

const getById = async (id) => {
    const appointment = await appointmentRepository.findById(id);
    if (!appointment) throw new AppError('Appointment not found', 404);
    return appointment;
};

const cancelByPatient = async (userId, appointmentId, reason) => {
    const appointment = await appointmentRepository.findById(appointmentId);
    if (!appointment) throw new AppError('Appointment not found', 404);

    const patient = await patientRepository.findByUserId(userId);
    if (!patient || appointment.patient_id !== patient.id) {
        throw new AppError('Unauthorized to cancel this appointment', 403);
    }

    if (appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
        throw new AppError('Only confirmed appointments can be cancelled', 400);
    }

    // Check cancellation window
    const apptDateTime = new Date(`${appointment.appointment_date.toISOString().split('T')[0]}T${appointment.start_time}`);
    const hoursUntil = (apptDateTime - new Date()) / (1000 * 60 * 60);
    if (hoursUntil < CANCELLATION_WINDOW_HOURS) {
        throw new AppError(`Cancellation allowed only ${CANCELLATION_WINDOW_HOURS}+ hours before appointment`, 400);
    }

    await appointmentRepository.updateStatus(appointmentId, APPOINTMENT_STATUS.CANCELLED, 'PATIENT', reason);
    await logAudit(userId, 'CANCEL_APPOINTMENT', 'APPOINTMENT', appointmentId, { reason });

    return appointment;
};

const cancelByAdmin = async (adminUserId, appointmentId, reason) => {
    const appointment = await appointmentRepository.findById(appointmentId);
    if (!appointment) throw new AppError('Appointment not found', 404);

    if (![APPOINTMENT_STATUS.CONFIRMED, APPOINTMENT_STATUS.PENDING_PAYMENT].includes(appointment.status)) {
        throw new AppError('Cannot cancel this appointment', 400);
    }

    await appointmentRepository.updateStatus(appointmentId, APPOINTMENT_STATUS.CANCELLED, 'ADMIN', reason);
    await logAudit(adminUserId, 'ADMIN_CANCEL_APPOINTMENT', 'APPOINTMENT', appointmentId, { reason });

    return appointment;
};

const completeAppointment = async (userId, appointmentId) => {
    const appointment = await appointmentRepository.findById(appointmentId);
    if (!appointment) throw new AppError('Appointment not found', 404);

    if (appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
        throw new AppError('Only confirmed appointments can be completed', 400);
    }

    await appointmentRepository.updateStatus(appointmentId, APPOINTMENT_STATUS.COMPLETED);
    await logAudit(userId, 'COMPLETE_APPOINTMENT', 'APPOINTMENT', appointmentId);
};

const markNoShow = async (userId, appointmentId) => {
    const appointment = await appointmentRepository.findById(appointmentId);
    if (!appointment) throw new AppError('Appointment not found', 404);

    if (appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
        throw new AppError('Only confirmed appointments can be marked as no-show', 400);
    }

    await appointmentRepository.updateStatus(appointmentId, APPOINTMENT_STATUS.NO_SHOW);
    await logAudit(userId, 'MARK_NO_SHOW', 'APPOINTMENT', appointmentId);
};

const getDashboardStats = async () => {
    return appointmentRepository.getDashboardStats();
};

module.exports = {
    bookAppointment, getByPatient, getByDoctor, getAll, getById,
    cancelByPatient, cancelByAdmin, completeAppointment, markNoShow, getDashboardStats
};
