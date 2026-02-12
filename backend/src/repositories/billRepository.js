const { getPool } = require('../config/database');

const create = async (conn, { patientId, appointmentId }) => {
    const [result] = await conn.execute(
        `INSERT INTO bills (patient_id, appointment_id, status) VALUES (?, ?, 'DRAFT')`,
        [patientId, appointmentId]
    );
    return result.insertId;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT b.*, p.full_name as patient_name FROM bills b
     JOIN patients p ON b.patient_id = p.id WHERE b.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const findByAppointment = async (appointmentId) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM bills WHERE appointment_id = ?', [appointmentId]);
    return rows[0] || null;
};

const findByPatient = async (patientId, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        'SELECT * FROM bills WHERE patient_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [patientId, limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM bills WHERE patient_id = ?', [patientId]);
    return { bills: rows, total: countRows[0].total };
};

const findAll = async (page = 1, limit = 20, status = null) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = `SELECT b.*, p.full_name as patient_name FROM bills b
               JOIN patients p ON b.patient_id = p.id`;
    const params = [];
    if (status) { query += ' WHERE b.status = ?'; params.push(status); }
    query += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQ = 'SELECT COUNT(*) as total FROM bills';
    const cp = [];
    if (status) { countQ += ' WHERE status = ?'; cp.push(status); }
    const [countRows] = await pool.execute(countQ, cp);
    return { bills: rows, total: countRows[0].total };
};

const updateAmounts = async (conn, billId, { subtotal, gstAmount, discountAmount, totalAmount }) => {
    await conn.execute(
        `UPDATE bills SET subtotal = ?, gst_amount = ?, discount_amount = ?, total_amount = ? WHERE id = ?`,
        [subtotal, gstAmount, discountAmount, totalAmount, billId]
    );
};

const updateStatus = async (billId, status) => {
    const pool = getPool();
    await pool.execute('UPDATE bills SET status = ? WHERE id = ?', [status, billId]);
};

const updateStatusInTransaction = async (conn, billId, status) => {
    await conn.execute('UPDATE bills SET status = ? WHERE id = ?', [status, billId]);
};

// ─── Bill Items ───

const addItem = async (conn, { billId, itemType, description, quantity, unitPrice, totalPrice }) => {
    const [result] = await conn.execute(
        `INSERT INTO bill_items (bill_id, item_type, description, quantity, unit_price, total_price)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [billId, itemType, description, quantity, unitPrice, totalPrice]
    );
    return result.insertId;
};

const getItems = async (billId) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM bill_items WHERE bill_id = ?', [billId]);
    return rows;
};

const removeItems = async (conn, billId) => {
    await conn.execute('DELETE FROM bill_items WHERE bill_id = ?', [billId]);
};

module.exports = {
    create, findById, findByAppointment, findByPatient, findAll,
    updateAmounts, updateStatus, updateStatusInTransaction,
    addItem, getItems, removeItems
};
