const { getPool } = require('../config/database');

const create = async ({ userId, fullName, phone, gender, dateOfBirth, bloodGroup, address }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        `INSERT INTO patients (user_id, full_name, phone, gender, date_of_birth, blood_group, address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, fullName, phone || null, gender || null, dateOfBirth || null, bloodGroup || null, address || null]
    );
    return result.insertId;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT p.*, u.email FROM patients p JOIN users u ON p.user_id = u.id WHERE p.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const findByUserId = async (userId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT p.*, u.email FROM patients p JOIN users u ON p.user_id = u.id WHERE p.user_id = ?`,
        [userId]
    );
    return rows[0] || null;
};

const findAll = async (page = 1, limit = 20, search = '') => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = 'SELECT p.*, u.email FROM patients p JOIN users u ON p.user_id = u.id';
    const params = [];
    if (search) {
        query += ' WHERE p.full_name LIKE ? OR u.email LIKE ? OR p.phone LIKE ?';
        const s = `%${search}%`;
        params.push(s, s, s);
    }
    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQuery = 'SELECT COUNT(*) as total FROM patients p JOIN users u ON p.user_id = u.id';
    const countParams = [];
    if (search) {
        countQuery += ' WHERE p.full_name LIKE ? OR u.email LIKE ? OR p.phone LIKE ?';
        const s = `%${search}%`;
        countParams.push(s, s, s);
    }
    const [countRows] = await pool.execute(countQuery, countParams);
    return { patients: rows, total: countRows[0].total };
};

const update = async (id, { fullName, phone, gender, dateOfBirth, bloodGroup, address }) => {
    const pool = getPool();
    await pool.execute(
        `UPDATE patients SET full_name = ?, phone = ?, gender = ?, date_of_birth = ?, blood_group = ?, address = ? WHERE id = ?`,
        [fullName, phone, gender, dateOfBirth, bloodGroup, address, id]
    );
};

module.exports = { create, findById, findByUserId, findAll, update };
