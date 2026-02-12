const { getPool } = require('../config/database');

const create = async ({ appointmentId, patientId, doctorId, testName, expectedReadyTime }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        `INSERT INTO lab_orders (appointment_id, patient_id, doctor_id, test_name, expected_ready_time)
     VALUES (?, ?, ?, ?, ?)`,
        [appointmentId, patientId, doctorId, testName, expectedReadyTime || null]
    );
    return result.insertId;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT lo.*, p.full_name as patient_name, u.email as doctor_email, d.specialization
     FROM lab_orders lo
     JOIN patients p ON lo.patient_id = p.id
     JOIN doctors d ON lo.doctor_id = d.id
     JOIN users u ON d.user_id = u.id
     WHERE lo.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const findByPatient = async (patientId, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        `SELECT lo.*, d.specialization, u.email as doctor_email
     FROM lab_orders lo
     JOIN doctors d ON lo.doctor_id = d.id
     JOIN users u ON d.user_id = u.id
     WHERE lo.patient_id = ?
     ORDER BY lo.created_at DESC LIMIT ? OFFSET ?`,
        [patientId, limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM lab_orders WHERE patient_id = ?', [patientId]);
    return { labOrders: rows, total: countRows[0].total };
};

const findByStatus = async (status, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        `SELECT lo.*, p.full_name as patient_name, d.specialization
     FROM lab_orders lo
     JOIN patients p ON lo.patient_id = p.id
     JOIN doctors d ON lo.doctor_id = d.id
     WHERE lo.status = ?
     ORDER BY lo.created_at ASC LIMIT ? OFFSET ?`,
        [status, limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM lab_orders WHERE status = ?', [status]);
    return { labOrders: rows, total: countRows[0].total };
};

const findAll = async (page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        `SELECT lo.*, p.full_name as patient_name, d.specialization
     FROM lab_orders lo
     JOIN patients p ON lo.patient_id = p.id
     JOIN doctors d ON lo.doctor_id = d.id
     ORDER BY lo.created_at DESC LIMIT ? OFFSET ?`,
        [limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM lab_orders');
    return { labOrders: rows, total: countRows[0].total };
};

const updateStatus = async (id, status) => {
    const pool = getPool();
    await pool.execute('UPDATE lab_orders SET status = ? WHERE id = ?', [status, id]);
};

const uploadReport = async (id, reportFileUrl) => {
    const pool = getPool();
    await pool.execute(
        `UPDATE lab_orders SET report_file_url = ?, status = 'COMPLETED' WHERE id = ?`,
        [reportFileUrl, id]
    );
};

module.exports = { create, findById, findByPatient, findByStatus, findAll, updateStatus, uploadReport };
