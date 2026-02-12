const notificationRepository = require('../repositories/notificationRepository');
const { AppError } = require('../middleware/errorHandler');

const getByUser = async (userId, page, limit, unreadOnly) => {
    return notificationRepository.findByUser(userId, page, limit, unreadOnly);
};

const markAsRead = async (userId, notificationId) => {
    await notificationRepository.markAsRead(notificationId, userId);
};

const markAllAsRead = async (userId) => {
    await notificationRepository.markAllAsRead(userId);
};

const getUnreadCount = async (userId) => {
    const count = await notificationRepository.getUnreadCount(userId);
    return { count };
};

module.exports = { getByUser, markAsRead, markAllAsRead, getUnreadCount };
