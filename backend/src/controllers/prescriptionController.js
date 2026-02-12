const prescriptionService = require('../services/prescriptionService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
    try {
        const id = await prescriptionService.create(req.user.id, req.body);
        sendSuccess(res, 201, 'Prescription created', { id });
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const prescription = await prescriptionService.getById(req.params.id);
        sendSuccess(res, 200, 'Prescription fetched', prescription);
    } catch (error) { next(error); }
};

const getMyPrescriptions = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await prescriptionService.getByPatient(req.user.id, parseInt(page), parseInt(limit));
        sendPaginated(res, result.prescriptions, page, limit, result.total);
    } catch (error) { next(error); }
};

const getDoctorPrescriptions = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await prescriptionService.getByDoctor(req.user.id, parseInt(page), parseInt(limit));
        sendPaginated(res, result.prescriptions, page, limit, result.total);
    } catch (error) { next(error); }
};

module.exports = { create, getById, getMyPrescriptions, getDoctorPrescriptions };
