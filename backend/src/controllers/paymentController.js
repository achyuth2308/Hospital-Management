const paymentService = require('../services/paymentService');
const { sendSuccess } = require('../utils/response');

const createOrder = async (req, res, next) => {
    try {
        const result = await paymentService.createOrder(req.user.id, req.body);
        sendSuccess(res, 201, 'Payment order created', result);
    } catch (error) { next(error); }
};

const verifyPayment = async (req, res, next) => {
    try {
        const result = await paymentService.verifyPayment(req.user.id, req.body);
        sendSuccess(res, 200, 'Payment verified', result);
    } catch (error) { next(error); }
};

const processRefund = async (req, res, next) => {
    try {
        const result = await paymentService.processRefund(req.user.id, req.params.appointmentId);
        sendSuccess(res, 200, 'Refund processed', result);
    } catch (error) { next(error); }
};

const revenueStats = async (req, res, next) => {
    try {
        const stats = await paymentService.getRevenueStats();
        sendSuccess(res, 200, 'Revenue stats', stats);
    } catch (error) { next(error); }
};

module.exports = { createOrder, verifyPayment, processRefund, revenueStats };
