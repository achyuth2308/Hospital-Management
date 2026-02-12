const { getPool } = require('../config/database');

const findAll = async () => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM departments ORDER BY name ASC');
    return rows;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM departments WHERE id = ?', [id]);
    return rows[0] || null;
};

const create = async ({ name, description }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        'INSERT INTO departments (name, description) VALUES (?, ?)',
        [name, description || null]
    );
    return { id: result.insertId, name, description };
};

const update = async (id, { name, description }) => {
    const pool = getPool();
    await pool.execute('UPDATE departments SET name = ?, description = ? WHERE id = ?', [name, description, id]);
};

const remove = async (id) => {
    const pool = getPool();
    await pool.execute('DELETE FROM departments WHERE id = ?', [id]);
};

module.exports = { findAll, findById, create, update, remove };
