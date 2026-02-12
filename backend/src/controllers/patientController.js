const patientService = require('../services/patientService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const getMyProfile = async (req, res, next) => {
    try {
        const patient = await patientService.getProfile(req.user.id);
        sendSuccess(res, 200, 'Patient profile fetched', patient);
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const patient = await patientService.getById(req.params.id);
        sendSuccess(res, 200, 'Patient fetched', patient);
    } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, search = '' } = req.query;
        const result = await patientService.getAll(parseInt(page), parseInt(limit), search);
        sendPaginated(res, result.patients, page, limit, result.total);
    } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
    try {
        const patient = await patientService.updateProfile(req.user.id, req.body);
        sendSuccess(res, 200, 'Profile updated', patient);
    } catch (error) { next(error); }
};

module.exports = { getMyProfile, getById, getAll, updateProfile };
