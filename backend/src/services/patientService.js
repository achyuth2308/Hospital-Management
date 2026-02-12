const patientRepository = require('../repositories/patientRepository');
const { AppError } = require('../middleware/errorHandler');

const getProfile = async (userId) => {
    const patient = await patientRepository.findByUserId(userId);
    if (!patient) throw new AppError('Patient profile not found', 404);
    return patient;
};

const getById = async (id) => {
    const patient = await patientRepository.findById(id);
    if (!patient) throw new AppError('Patient not found', 404);
    return patient;
};

const getAll = async (page, limit, search) => {
    return patientRepository.findAll(page, limit, search);
};

const updateProfile = async (userId, data) => {
    const patient = await patientRepository.findByUserId(userId);
    if (!patient) throw new AppError('Patient profile not found', 404);
    await patientRepository.update(patient.id, data);
    return patientRepository.findByUserId(userId);
};

module.exports = { getProfile, getById, getAll, updateProfile };
