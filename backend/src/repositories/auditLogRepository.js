const { getPool } = require('../config/database');

const findAll = async (page = 1, limit = 50, filters = {}) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = `SELECT al.*, u.email as user_email FROM audit_logs al
               LEFT JOIN users u ON al.user_id = u.id WHERE 1=1`;
    const params = [];
    if (filters.userId) { query += ' AND al.user_id = ?'; params.push(filters.userId); }
    if (filters.entityType) { query += ' AND al.entity_type = ?'; params.push(filters.entityType); }
    if (filters.action) { query += ' AND al.action = ?'; params.push(filters.action); }
    query += ' ORDER BY al.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQ = 'SELECT COUNT(*) as total FROM audit_logs WHERE 1=1';
    const cp = [];
    if (filters.userId) { countQ += ' AND user_id = ?'; cp.push(filters.userId); }
    if (filters.entityType) { countQ += ' AND entity_type = ?'; cp.push(filters.entityType); }
    if (filters.action) { countQ += ' AND action = ?'; cp.push(filters.action); }
    const [countRows] = await pool.execute(countQ, cp);
    return { logs: rows, total: countRows[0].total };
};

module.exports = { findAll };
