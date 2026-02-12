const prescriptionRepository = require('../repositories/prescriptionRepository');
const notificationRepository = require('../repositories/notificationRepository');
const patientRepository = require('../repositories/patientRepository');
const doctorRepository = require('../repositories/doctorRepository');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');
const { NOTIFICATION_TYPE } = require('../constants');

const create = async (userId, { appointmentId, patientId, notes, followUpDate, pdfUrl, items }) => {
    const doctor = await doctorRepository.findByUserId(userId);
    if (!doctor) throw new AppError('Doctor profile not found', 404);

    const prescriptionId = await prescriptionRepository.create({
        appointmentId,
        doctorId: doctor.id,
        patientId,
        notes,
        followUpDate,
        pdfUrl
    });

    if (items && items.length > 0) {
        for (const item of items) {
            await prescriptionRepository.addItem(prescriptionId, item);
        }
    }

    // Notify patient
    const patient = await patientRepository.findById(patientId);
    if (patient) {
        await notificationRepository.create({
            userId: patient.user_id,
            title: 'New Prescription',
            message: `Dr. ${doctor.specialization} has added a prescription for your visit.`,
            type: NOTIFICATION_TYPE.BOOKING
        });
    }

    await logAudit(userId, 'CREATE_PRESCRIPTION', 'PRESCRIPTION', prescriptionId, { appointmentId, patientId });
    return prescriptionId;
};

const getById = async (id) => {
    const prescription = await prescriptionRepository.findById(id);
    if (!prescription) throw new AppError('Prescription not found', 404);
    const items = await prescriptionRepository.getItems(id);
    return { ...prescription, items };
};

const getByPatient = async (userId, page, limit) => {
    const patient = await patientRepository.findByUserId(userId);
    if (!patient) throw new AppError('Patient profile not found', 404);
    return prescriptionRepository.findByPatient(patient.id, page, limit);
};

const getByDoctor = async (userId, page, limit) => {
    const doctor = await doctorRepository.findByUserId(userId);
    if (!doctor) throw new AppError('Doctor profile not found', 404);
    return prescriptionRepository.findByDoctor(doctor.id, page, limit);
};

module.exports = { create, getById, getByPatient, getByDoctor };
