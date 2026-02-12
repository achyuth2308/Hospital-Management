const { getPool } = require('../config/database');

const create = async ({ userId, title, message, type }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [userId, title, message, type]
    );
    return result.insertId;
};

const findByUser = async (userId, page = 1, limit = 20, unreadOnly = false) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM notifications WHERE user_id = ?';
    const params = [userId];
    if (unreadOnly) { query += ' AND is_read = 0'; }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQ = 'SELECT COUNT(*) as total FROM notifications WHERE user_id = ?';
    const cp = [userId];
    if (unreadOnly) { countQ += ' AND is_read = 0'; }
    const [countRows] = await pool.execute(countQ, cp);
    return { notifications: rows, total: countRows[0].total };
};

const markAsRead = async (id, userId) => {
    const pool = getPool();
    await pool.execute('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId]);
};

const markAllAsRead = async (userId) => {
    const pool = getPool();
    await pool.execute('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [userId]);
};

const getUnreadCount = async (userId) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0', [userId]);
    return rows[0].count;
};

module.exports = { create, findByUser, markAsRead, markAllAsRead, getUnreadCount };
