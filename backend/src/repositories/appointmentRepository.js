const { getPool } = require('../config/database');

const create = async (conn, { patientId, doctorId, appointmentDate, startTime, endTime }) => {
    const [result] = await conn.execute(
        `INSERT INTO appointments (patient_id, doctor_id, appointment_date, start_time, end_time, status)
     VALUES (?, ?, ?, ?, ?, 'PENDING_PAYMENT')`,
        [patientId, doctorId, appointmentDate, startTime, endTime]
    );
    return result.insertId;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT a.*, p.full_name as patient_name, p.user_id as patient_user_id,
            d.specialization, d.consultation_fee, d.follow_up_fee, d.follow_up_validity_days,
            u.email as doctor_email, dep.name as department_name
     FROM appointments a
     JOIN patients p ON a.patient_id = p.id
     JOIN doctors d ON a.doctor_id = d.id
     JOIN users u ON d.user_id = u.id
     JOIN departments dep ON d.department_id = dep.id
     WHERE a.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const findByDoctorAndSlot = async (doctorId, appointmentDate, startTime) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT * FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND start_time = ? AND status != 'CANCELLED'`,
        [doctorId, appointmentDate, startTime]
    );
    return rows[0] || null;
};

const findByPatient = async (patientId, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        `SELECT a.*, d.specialization, u.email as doctor_email, dep.name as department_name
     FROM appointments a
     JOIN doctors d ON a.doctor_id = d.id
     JOIN users u ON d.user_id = u.id
     JOIN departments dep ON d.department_id = dep.id
     WHERE a.patient_id = ?
     ORDER BY a.appointment_date DESC, a.start_time DESC
     LIMIT ? OFFSET ?`,
        [patientId, limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM appointments WHERE patient_id = ?', [patientId]);
    return { appointments: rows, total: countRows[0].total };
};

const findByDoctor = async (doctorId, date = null, status = null, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = `SELECT a.*, p.full_name as patient_name, p.phone as patient_phone
               FROM appointments a JOIN patients p ON a.patient_id = p.id
               WHERE a.doctor_id = ?`;
    const params = [doctorId];
    if (date) { query += ' AND a.appointment_date = ?'; params.push(date); }
    if (status) { query += ' AND a.status = ?'; params.push(status); }
    query += ' ORDER BY a.appointment_date ASC, a.start_time ASC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQ = 'SELECT COUNT(*) as total FROM appointments WHERE doctor_id = ?';
    const cp = [doctorId];
    if (date) { countQ += ' AND appointment_date = ?'; cp.push(date); }
    if (status) { countQ += ' AND status = ?'; cp.push(status); }
    const [countRows] = await pool.execute(countQ, cp);
    return { appointments: rows, total: countRows[0].total };
};

const findAll = async (page = 1, limit = 20, filters = {}) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    let query = `SELECT a.*, p.full_name as patient_name, d.specialization, u.email as doctor_email
               FROM appointments a
               JOIN patients p ON a.patient_id = p.id
               JOIN doctors d ON a.doctor_id = d.id
               JOIN users u ON d.user_id = u.id
               WHERE 1=1`;
    const params = [];
    if (filters.status) { query += ' AND a.status = ?'; params.push(filters.status); }
    if (filters.date) { query += ' AND a.appointment_date = ?'; params.push(filters.date); }
    query += ' ORDER BY a.appointment_date DESC, a.start_time DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.execute(query, params);

    let countQ = 'SELECT COUNT(*) as total FROM appointments a WHERE 1=1';
    const cp = [];
    if (filters.status) { countQ += ' AND a.status = ?'; cp.push(filters.status); }
    if (filters.date) { countQ += ' AND a.appointment_date = ?'; cp.push(filters.date); }
    const [countRows] = await pool.execute(countQ, cp);
    return { appointments: rows, total: countRows[0].total };
};

const updateStatus = async (id, status, cancelledBy = null, cancellationReason = null) => {
    const pool = getPool();
    await pool.execute(
        'UPDATE appointments SET status = ?, cancelled_by = ?, cancellation_reason = ? WHERE id = ?',
        [status, cancelledBy, cancellationReason, id]
    );
};

const updateStatusInTransaction = async (conn, id, status) => {
    await conn.execute('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
};

const findLastCompleted = async (patientId, doctorId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT a.*, d.follow_up_validity_days FROM appointments a
     JOIN doctors d ON a.doctor_id = d.id
     WHERE a.patient_id = ? AND a.doctor_id = ? AND a.status = 'COMPLETED'
     ORDER BY a.appointment_date DESC LIMIT 1`,
        [patientId, doctorId]
    );
    return rows[0] || null;
};

const getBookedSlots = async (doctorId, date) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT start_time, end_time FROM appointments
     WHERE doctor_id = ? AND appointment_date = ? AND status NOT IN ('CANCELLED')`,
        [doctorId, date]
    );
    return rows;
};

const getDashboardStats = async () => {
    const pool = getPool();
    const [rows] = await pool.execute(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'CONFIRMED' THEN 1 ELSE 0 END) as confirmed,
      SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled,
      SUM(CASE WHEN status = 'PENDING_PAYMENT' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN appointment_date = CURDATE() THEN 1 ELSE 0 END) as today
    FROM appointments
  `);
    return rows[0];
};

module.exports = {
    create, findById, findByDoctorAndSlot, findByPatient, findByDoctor,
    findAll, updateStatus, updateStatusInTransaction, findLastCompleted,
    getBookedSlots, getDashboardStats
};
