const doctorService = require('../services/doctorService');
const { sendSuccess } = require('../utils/response');

const create = async (req, res, next) => {
    try {
        const result = await doctorService.create(req.user.id, req.body);
        sendSuccess(res, 201, 'Doctor created', result);
    } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
    try {
        const doctors = await doctorService.getAll(req.query.departmentId);
        sendSuccess(res, 200, 'Doctors fetched', doctors);
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const doctor = await doctorService.getById(req.params.id);
        sendSuccess(res, 200, 'Doctor fetched', doctor);
    } catch (error) { next(error); }
};

const getMyProfile = async (req, res, next) => {
    try {
        const doctor = await doctorService.getByUserId(req.user.id);
        sendSuccess(res, 200, 'Doctor profile fetched', doctor);
    } catch (error) { next(error); }
};

const update = async (req, res, next) => {
    try {
        await doctorService.update(req.user.id, req.params.id, req.body);
        sendSuccess(res, 200, 'Doctor updated');
    } catch (error) { next(error); }
};

const getAvailability = async (req, res, next) => {
    try {
        const slots = await doctorService.getAvailability(req.params.id);
        sendSuccess(res, 200, 'Availability fetched', slots);
    } catch (error) { next(error); }
};

const setAvailability = async (req, res, next) => {
    try {
        await doctorService.setAvailability(req.user.id, req.params.id, req.body.slots);
        sendSuccess(res, 200, 'Availability updated');
    } catch (error) { next(error); }
};

const getAvailableSlots = async (req, res, next) => {
    try {
        const slots = await doctorService.getAvailableSlots(req.params.id, req.query.date);
        sendSuccess(res, 200, 'Available slots fetched', slots);
    } catch (error) { next(error); }
};

module.exports = { create, getAll, getById, getMyProfile, update, getAvailability, setAvailability, getAvailableSlots };
