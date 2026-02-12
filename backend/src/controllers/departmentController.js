const departmentService = require('../services/departmentService');
const { sendSuccess } = require('../utils/response');

const getAll = async (req, res, next) => {
    try {
        const departments = await departmentService.getAll();
        sendSuccess(res, 200, 'Departments fetched', departments);
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const dept = await departmentService.getById(req.params.id);
        sendSuccess(res, 200, 'Department fetched', dept);
    } catch (error) { next(error); }
};

const create = async (req, res, next) => {
    try {
        const dept = await departmentService.create(req.user.id, req.body);
        sendSuccess(res, 201, 'Department created', dept);
    } catch (error) { next(error); }
};

const update = async (req, res, next) => {
    try {
        await departmentService.update(req.user.id, req.params.id, req.body);
        sendSuccess(res, 200, 'Department updated');
    } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
    try {
        await departmentService.remove(req.user.id, req.params.id);
        sendSuccess(res, 200, 'Department deleted');
    } catch (error) { next(error); }
};

module.exports = { getAll, getById, create, update, remove };
