const labOrderService = require('../services/labOrderService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
    try {
        const id = await labOrderService.create(req.user.id, req.body);
        sendSuccess(res, 201, 'Lab order created', { id });
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const order = await labOrderService.getById(req.params.id);
        sendSuccess(res, 200, 'Lab order fetched', order);
    } catch (error) { next(error); }
};

const getMyLabOrders = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await labOrderService.getByPatient(req.user.id, parseInt(page), parseInt(limit));
        sendPaginated(res, result.labOrders, page, limit, result.total);
    } catch (error) { next(error); }
};

const getByStatus = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await labOrderService.getByStatus(req.params.status, parseInt(page), parseInt(limit));
        sendPaginated(res, result.labOrders, page, limit, result.total);
    } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await labOrderService.getAll(parseInt(page), parseInt(limit));
        sendPaginated(res, result.labOrders, page, limit, result.total);
    } catch (error) { next(error); }
};

const updateStatus = async (req, res, next) => {
    try {
        await labOrderService.updateStatus(req.user.id, req.params.id, req.body.status);
        sendSuccess(res, 200, 'Lab order status updated');
    } catch (error) { next(error); }
};

const uploadReport = async (req, res, next) => {
    try {
        const reportFileUrl = req.file ? `/uploads/reports/${req.file.filename}` : req.body.reportFileUrl;
        await labOrderService.uploadReport(req.user.id, req.params.id, reportFileUrl);
        sendSuccess(res, 200, 'Report uploaded');
    } catch (error) { next(error); }
};

module.exports = { create, getById, getMyLabOrders, getByStatus, getAll, updateStatus, uploadReport };
