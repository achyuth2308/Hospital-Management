const auditLogRepository = require('../repositories/auditLogRepository');

const getAll = async (page, limit, filters) => {
    return auditLogRepository.findAll(page, limit, filters);
};

module.exports = { getAll };
