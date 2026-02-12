const { getPool } = require('../config/database');

// ─── Receptionist ───
const createReceptionist = async (userId, shift) => {
    const pool = getPool();
    const [result] = await pool.execute(
        'INSERT INTO receptionists (user_id, shift) VALUES (?, ?)',
        [userId, shift || null]
    );
    return result.insertId;
};

const findReceptionistByUserId = async (userId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT r.*, u.email FROM receptionists r JOIN users u ON r.user_id = u.id WHERE r.user_id = ?',
        [userId]
    );
    return rows[0] || null;
};

const findAllReceptionists = async () => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT r.*, u.email FROM receptionists r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC'
    );
    return rows;
};

// ─── Lab Technician ───
const createLabTech = async (userId, labSection) => {
    const pool = getPool();
    const [result] = await pool.execute(
        'INSERT INTO lab_technicians (user_id, lab_section) VALUES (?, ?)',
        [userId, labSection || null]
    );
    return result.insertId;
};

const findLabTechByUserId = async (userId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT lt.*, u.email FROM lab_technicians lt JOIN users u ON lt.user_id = u.id WHERE lt.user_id = ?',
        [userId]
    );
    return rows[0] || null;
};

const findAllLabTechs = async () => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT lt.*, u.email FROM lab_technicians lt JOIN users u ON lt.user_id = u.id ORDER BY lt.created_at DESC'
    );
    return rows;
};

module.exports = {
    createReceptionist, findReceptionistByUserId, findAllReceptionists,
    createLabTech, findLabTechByUserId, findAllLabTechs
};
