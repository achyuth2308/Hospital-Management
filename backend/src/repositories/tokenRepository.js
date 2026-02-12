const { getPool } = require('../config/database');

const getNextTokenNumber = async (tokenType, tokenDate) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT MAX(token_number) as max_token FROM tokens WHERE token_type = ? AND token_date = ?',
        [tokenType, tokenDate]
    );
    return (rows[0].max_token || 0) + 1;
};

const create = async ({ patientId, tokenNumber, tokenType, tokenDate }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        'INSERT INTO tokens (patient_id, token_number, token_type, token_date) VALUES (?, ?, ?, ?)',
        [patientId, tokenNumber, tokenType, tokenDate]
    );
    return result.insertId;
};

const findByDate = async (tokenDate, tokenType = null) => {
    const pool = getPool();
    let query = `SELECT t.*, p.full_name as patient_name FROM tokens t
               JOIN patients p ON t.patient_id = p.id
               WHERE t.token_date = ?`;
    const params = [tokenDate];
    if (tokenType) { query += ' AND t.token_type = ?'; params.push(tokenType); }
    query += ' ORDER BY t.token_number ASC';
    const [rows] = await pool.execute(query, params);
    return rows;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT t.*, p.full_name as patient_name FROM tokens t
     JOIN patients p ON t.patient_id = p.id WHERE t.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const updateStatus = async (id, status) => {
    const pool = getPool();
    await pool.execute('UPDATE tokens SET status = ? WHERE id = ?', [status, id]);
};

module.exports = { getNextTokenNumber, create, findByDate, findById, updateStatus };
