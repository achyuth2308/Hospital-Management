const { getPool } = require('../config/database');

const findByEmail = async (email) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT id, email, role, is_active, email_verified, created_at, updated_at FROM users WHERE id = ?', [id]);
    return rows[0] || null;
};

const create = async ({ email, passwordHash, role }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
        [email, passwordHash, role]
    );
    return { id: result.insertId, email, role };
};

const updateEmailVerified = async (userId) => {
    const pool = getPool();
    await pool.execute('UPDATE users SET email_verified = 1 WHERE id = ?', [userId]);
};

const updatePassword = async (userId, passwordHash) => {
    const pool = getPool();
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
};

const updateStatus = async (userId, isActive) => {
    const pool = getPool();
    await pool.execute('UPDATE users SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, userId]);
};

const findAll = async (page = 1, limit = 20, role = null) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = 'SELECT id, email, role, is_active, email_verified, created_at FROM users';
    const params = [];
    if (role) {
        query += ' WHERE role = ?';
        params.push(role);
    }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const countParams = [];
    if (role) {
        countQuery += ' WHERE role = ?';
        countParams.push(role);
    }
    const [countRows] = await pool.execute(countQuery, countParams);
    return { users: rows, total: countRows[0].total };
};

module.exports = { findByEmail, findById, create, updateEmailVerified, updatePassword, updateStatus, findAll };
