const appointmentService = require('../services/appointmentService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const book = async (req, res, next) => {
    try {
        const result = await appointmentService.bookAppointment(req.user.id, req.body);
        sendSuccess(res, 201, 'Appointment booked (pending payment)', result);
    } catch (error) { next(error); }
};

const getMyAppointments = async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const result = await appointmentService.getByPatient(req.user.id, parseInt(page), parseInt(limit));
        sendPaginated(res, result.appointments, page, limit, result.total);
    } catch (error) { next(error); }
};

const getDoctorAppointments = async (req, res, next) => {
    try {
        const { date, status, page = 1, limit = 20 } = req.query;
        const result = await appointmentService.getByDoctor(req.user.id, date, status, parseInt(page), parseInt(limit));
        sendPaginated(res, result.appointments, page, limit, result.total);
    } catch (error) { next(error); }
};

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, status, date } = req.query;
        const result = await appointmentService.getAll(parseInt(page), parseInt(limit), { status, date });
        sendPaginated(res, result.appointments, page, limit, result.total);
    } catch (error) { next(error); }
};

const getById = async (req, res, next) => {
    try {
        const appointment = await appointmentService.getById(req.params.id);
        sendSuccess(res, 200, 'Appointment fetched', appointment);
    } catch (error) { next(error); }
};

const cancelByPatient = async (req, res, next) => {
    try {
        await appointmentService.cancelByPatient(req.user.id, req.params.id, req.body.reason);
        sendSuccess(res, 200, 'Appointment cancelled');
    } catch (error) { next(error); }
};

const cancelByAdmin = async (req, res, next) => {
    try {
        await appointmentService.cancelByAdmin(req.user.id, req.params.id, req.body.reason);
        sendSuccess(res, 200, 'Appointment cancelled by admin');
    } catch (error) { next(error); }
};

const complete = async (req, res, next) => {
    try {
        await appointmentService.completeAppointment(req.user.id, req.params.id);
        sendSuccess(res, 200, 'Appointment marked as completed');
    } catch (error) { next(error); }
};

const markNoShow = async (req, res, next) => {
    try {
        await appointmentService.markNoShow(req.user.id, req.params.id);
        sendSuccess(res, 200, 'Appointment marked as no-show');
    } catch (error) { next(error); }
};

const dashboardStats = async (req, res, next) => {
    try {
        const stats = await appointmentService.getDashboardStats();
        sendSuccess(res, 200, 'Dashboard stats', stats);
    } catch (error) { next(error); }
};

module.exports = { book, getMyAppointments, getDoctorAppointments, getAll, getById, cancelByPatient, cancelByAdmin, complete, markNoShow, dashboardStats };
