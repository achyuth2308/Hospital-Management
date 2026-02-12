const doctorRepository = require('../repositories/doctorRepository');
const authService = require('./authService');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');
const { ROLES, DAYS_OF_WEEK } = require('../constants');

const create = async (adminUserId, { email, password, departmentId, specialization, consultationFee, followUpFee, followUpValidityDays }) => {
    const user = await authService.createStaffUser({ email, password, role: ROLES.DOCTOR });

    const doctorId = await doctorRepository.create({
        userId: user.id,
        departmentId,
        specialization,
        consultationFee,
        followUpFee,
        followUpValidityDays
    });

    await logAudit(adminUserId, 'CREATE_DOCTOR', 'DOCTOR', doctorId, { email, departmentId });
    return { id: doctorId, userId: user.id, email };
};

const getAll = async (departmentId) => {
    return doctorRepository.findAll(departmentId);
};

const getById = async (id) => {
    const doctor = await doctorRepository.findById(id);
    if (!doctor) throw new AppError('Doctor not found', 404);
    return doctor;
};

const getByUserId = async (userId) => {
    const doctor = await doctorRepository.findByUserId(userId);
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    return doctor;
};

const update = async (adminUserId, id, fields) => {
    const doctor = await doctorRepository.findById(id);
    if (!doctor) throw new AppError('Doctor not found', 404);
    await doctorRepository.update(id, fields);
    await logAudit(adminUserId, 'UPDATE_DOCTOR', 'DOCTOR', id, fields);
};

const getAvailability = async (doctorId) => {
    const doctor = await doctorRepository.findById(doctorId);
    if (!doctor) throw new AppError('Doctor not found', 404);
    return doctorRepository.getAvailability(doctorId);
};

const setAvailability = async (userId, doctorId, slots) => {
    const doctor = await doctorRepository.findById(doctorId);
    if (!doctor) throw new AppError('Doctor not found', 404);

    // Validate slots
    for (const slot of slots) {
        if (!DAYS_OF_WEEK.includes(slot.day_of_week)) {
            throw new AppError(`Invalid day: ${slot.day_of_week}`, 400);
        }
        if (slot.start_time >= slot.end_time) {
            throw new AppError('Start time must be before end time', 400);
        }
    }

    await doctorRepository.setAvailability(doctorId, slots);
    await logAudit(userId, 'SET_AVAILABILITY', 'DOCTOR', doctorId, { slots: slots.length });
};

const getAvailableSlots = async (doctorId, date) => {
    const doctor = await doctorRepository.findById(doctorId);
    if (!doctor) throw new AppError('Doctor not found', 404);
    if (!doctor.is_available) throw new AppError('Doctor is currently unavailable', 400);

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    const availability = await doctorRepository.getAvailabilityByDay(doctorId, dayName);
    if (!availability) return [];

    // Generate all possible slots
    const slots = [];
    const duration = availability.slot_duration_minutes;
    let current = timeToMinutes(availability.start_time);
    const end = timeToMinutes(availability.end_time);

    const appointmentRepo = require('../repositories/appointmentRepository');
    const bookedSlots = await appointmentRepo.getBookedSlots(doctorId, date);
    const bookedSet = new Set(bookedSlots.map(s => s.start_time.substring(0, 5)));

    while (current + duration <= end) {
        const startStr = minutesToTime(current);
        const endStr = minutesToTime(current + duration);
        slots.push({
            start_time: startStr,
            end_time: endStr,
            available: !bookedSet.has(startStr)
        });
        current += duration;
    }

    return slots;
};

function timeToMinutes(timeStr) {
    const parts = timeStr.split(':');
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function minutesToTime(minutes) {
    const h = Math.floor(minutes / 60).toString().padStart(2, '0');
    const m = (minutes % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
}

module.exports = { create, getAll, getById, getByUserId, update, getAvailability, setAvailability, getAvailableSlots };
