const notificationService = require('../services/notificationService');
const { sendSuccess, sendPaginated } = require('../utils/response');

const getMyNotifications = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, unreadOnly } = req.query;
        const result = await notificationService.getByUser(req.user.id, parseInt(page), parseInt(limit), unreadOnly === 'true');
        sendPaginated(res, result.notifications, page, limit, result.total);
    } catch (error) { next(error); }
};

const markAsRead = async (req, res, next) => {
    try {
        await notificationService.markAsRead(req.user.id, req.params.id);
        sendSuccess(res, 200, 'Notification marked as read');
    } catch (error) { next(error); }
};

const markAllAsRead = async (req, res, next) => {
    try {
        await notificationService.markAllAsRead(req.user.id);
        sendSuccess(res, 200, 'All notifications marked as read');
    } catch (error) { next(error); }
};

const getUnreadCount = async (req, res, next) => {
    try {
        const result = await notificationService.getUnreadCount(req.user.id);
        sendSuccess(res, 200, 'Unread count', result);
    } catch (error) { next(error); }
};

module.exports = { getMyNotifications, markAsRead, markAllAsRead, getUnreadCount };
