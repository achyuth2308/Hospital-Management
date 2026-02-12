const billService = require('../services/billService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const create = async (req, res, next) => {
    try {
        const billId = await billService.createBill(req.user.id, req.body);
        sendSuccess(res, 201, 'Bill created', { billId });
    } catch (error) { next(error); }
};

const addItems = async (req, res, next) => {
    try {
        await billService.addItems(req.user.id, req.params.id, req.body.items);
        sendSuccess(res, 200, 'Items added to bill');
    } catch (error) { next(error); }
};

const finalize = async (req, res, next) => {
    try {
        const result = await billService.finalizeBill(req.user.id, req.params.id, req.body);
        sendSuccess(res, 200, 'Bill finalized', result);
    } catch (error) { next(error); }
};

const markPaid = async (req, res, next) => {
    try {
        await billService.markPaid(req.user.id, req.params.id);
        sendSuccess(res, 200, 'Bill marked as paid');
    } catch (error) { next(error); }
};

const markRefunded = async (req, res, next) => {
    try {
        await billService.markRefunded(req.user.id, req.params.id);
        sendSuccess(res, 200, 'Bill marked as refunded');
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const bill = await billService.getById(req.params.id);
        sendSuccess(res, 200, 'Bill fetched', bill);
    } catch (error) { next(error); }
};

const getByPatient = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await billService.getByPatient(req.params.patientId, parseInt(page), parseInt(limit));
        sendPaginated(res, result.bills, page, limit, result.total);
    } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const result = await billService.getAll(parseInt(page), parseInt(limit), status);
        sendPaginated(res, result.bills, page, limit, result.total);
    } catch (error) { next(error); }
};

const checkFollowUp = async (req, res, next) => {
    try {
        const result = await billService.checkFollowUp(req.query.patientId, req.query.doctorId);
        sendSuccess(res, 200, 'Follow-up status', result);
    } catch (error) { next(error); }
};

module.exports = { create, addItems, finalize, markPaid, markRefunded, getById, getByPatient, getAll, checkFollowUp };
