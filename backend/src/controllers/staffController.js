const staffService = require('../services/staffService');
const authRepository = require('../repositories/authRepository');
const { sendSuccess, sendPaginated } = require('../utils/response');

const createReceptionist = async (req, res, next) => {
    try {
        const result = await staffService.createReceptionist(req.user.id, req.body);
        sendSuccess(res, 201, 'Receptionist created', result);
    } catch (error) { next(error); }
};

const createLabTech = async (req, res, next) => {
    try {
        const result = await staffService.createLabTech(req.user.id, req.body);
        sendSuccess(res, 201, 'Lab technician created', result);
    } catch (error) { next(error); }
};

const getReceptionists = async (req, res, next) => {
    try {
        const list = await staffService.getAllReceptionists();
        sendSuccess(res, 200, 'Receptionists fetched', list);
    } catch (error) { next(error); }
};

const getLabTechs = async (req, res, next) => {
    try {
        const list = await staffService.getAllLabTechs();
        sendSuccess(res, 200, 'Lab technicians fetched', list);
    } catch (error) { next(error); }
};

const getAllUsers = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, role } = req.query;
        const result = await authRepository.findAll(parseInt(page), parseInt(limit), role);
        sendPaginated(res, result.users, page, limit, result.total);
    } catch (error) { next(error); }
};

module.exports = { createReceptionist, createLabTech, getReceptionists, getLabTechs, getAllUsers };
