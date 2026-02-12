const auditLogService = require('../services/auditLogService');
const { sendPaginated } = require('../utils/response');

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 50, userId, entityType, action } = req.query;
        const result = await auditLogService.getAll(parseInt(page), parseInt(limit), { userId, entityType, action });
        sendPaginated(res, result.logs, page, limit, result.total);
    } catch (error) { next(error); }
};

module.exports = { getAll };
