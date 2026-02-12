const labOrderRepository = require('../repositories/labOrderRepository');
const notificationRepository = require('../repositories/notificationRepository');
const patientRepository = require('../repositories/patientRepository');
const doctorRepository = require('../repositories/doctorRepository');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');
const { NOTIFICATION_TYPE } = require('../constants');

const create = async (userId, { appointmentId, patientId, testName, expectedReadyTime }) => {
    const doctor = await doctorRepository.findByUserId(userId);
    if (!doctor) throw new AppError('Doctor profile not found', 404);

    const id = await labOrderRepository.create({
        appointmentId,
        patientId,
        doctorId: doctor.id,
        testName,
        expectedReadyTime
    });

    const patient = await patientRepository.findById(patientId);
    if (patient) {
        await notificationRepository.create({
            userId: patient.user_id,
            title: 'Lab Test Ordered',
            message: `A lab test "${testName}" has been ordered by your doctor.`,
            type: NOTIFICATION_TYPE.LAB
        });
    }

    await logAudit(userId, 'CREATE_LAB_ORDER', 'LAB_ORDER', id, { testName, patientId });
    return id;
};

const getById = async (id) => {
    const order = await labOrderRepository.findById(id);
    if (!order) throw new AppError('Lab order not found', 404);
    return order;
};

const getByPatient = async (userId, page, limit) => {
    const patient = await patientRepository.findByUserId(userId);
    if (!patient) throw new AppError('Patient profile not found', 404);
    return labOrderRepository.findByPatient(patient.id, page, limit);
};

const getByStatus = async (status, page, limit) => {
    return labOrderRepository.findByStatus(status, page, limit);
};

const getAll = async (page, limit) => {
    return labOrderRepository.findAll(page, limit);
};

const updateStatus = async (userId, id, status) => {
    const order = await labOrderRepository.findById(id);
    if (!order) throw new AppError('Lab order not found', 404);
    await labOrderRepository.updateStatus(id, status);

    if (status === 'SAMPLE_COLLECTED' || status === 'PROCESSING') {
        const patient = await patientRepository.findById(order.patient_id);
        if (patient) {
            await notificationRepository.create({
                userId: patient.user_id,
                title: 'Lab Test Update',
                message: `Your lab test "${order.test_name}" status: ${status.replace('_', ' ')}`,
                type: NOTIFICATION_TYPE.LAB
            });
        }
    }

    await logAudit(userId, 'UPDATE_LAB_STATUS', 'LAB_ORDER', id, { status });
};

const uploadReport = async (userId, id, reportFileUrl) => {
    const order = await labOrderRepository.findById(id);
    if (!order) throw new AppError('Lab order not found', 404);
    await labOrderRepository.uploadReport(id, reportFileUrl);

    const patient = await patientRepository.findById(order.patient_id);
    if (patient) {
        await notificationRepository.create({
            userId: patient.user_id,
            title: 'Lab Report Ready',
            message: `Your lab report for "${order.test_name}" is now available.`,
            type: NOTIFICATION_TYPE.LAB
        });
    }

    await logAudit(userId, 'UPLOAD_LAB_REPORT', 'LAB_ORDER', id, { reportFileUrl });
};

module.exports = { create, getById, getByPatient, getByStatus, getAll, updateStatus, uploadReport };
