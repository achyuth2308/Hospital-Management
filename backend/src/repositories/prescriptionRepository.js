const { getPool } = require('../config/database');

const create = async ({ appointmentId, doctorId, patientId, notes, followUpDate, pdfUrl }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        `INSERT INTO prescriptions (appointment_id, doctor_id, patient_id, notes, follow_up_date, pdf_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [appointmentId, doctorId, patientId, notes || null, followUpDate || null, pdfUrl || null]
    );
    return result.insertId;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT rx.*, p.full_name as patient_name, u.email as doctor_email, d.specialization
     FROM prescriptions rx
     JOIN patients p ON rx.patient_id = p.id
     JOIN doctors d ON rx.doctor_id = d.id
     JOIN users u ON d.user_id = u.id
     WHERE rx.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const findByAppointment = async (appointmentId) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM prescriptions WHERE appointment_id = ?', [appointmentId]);
    return rows[0] || null;
};

const findByPatient = async (patientId, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        `SELECT rx.*, d.specialization, u.email as doctor_email
     FROM prescriptions rx
     JOIN doctors d ON rx.doctor_id = d.id
     JOIN users u ON d.user_id = u.id
     WHERE rx.patient_id = ?
     ORDER BY rx.created_at DESC LIMIT ? OFFSET ?`,
        [patientId, limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM prescriptions WHERE patient_id = ?', [patientId]);
    return { prescriptions: rows, total: countRows[0].total };
};

const findByDoctor = async (doctorId, page = 1, limit = 20) => {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
        `SELECT rx.*, p.full_name as patient_name
     FROM prescriptions rx JOIN patients p ON rx.patient_id = p.id
     WHERE rx.doctor_id = ? ORDER BY rx.created_at DESC LIMIT ? OFFSET ?`,
        [doctorId, limit, offset]
    );
    const [countRows] = await pool.execute('SELECT COUNT(*) as total FROM prescriptions WHERE doctor_id = ?', [doctorId]);
    return { prescriptions: rows, total: countRows[0].total };
};

// ─── Prescription Items ───

const addItem = async (prescriptionId, { medicineName, dosage, frequency, duration, instructions }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        `INSERT INTO prescription_items (prescription_id, medicine_name, dosage, frequency, duration, instructions)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [prescriptionId, medicineName, dosage || null, frequency || null, duration || null, instructions || null]
    );
    return result.insertId;
};

const getItems = async (prescriptionId) => {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM prescription_items WHERE prescription_id = ?', [prescriptionId]);
    return rows;
};

module.exports = { create, findById, findByAppointment, findByPatient, findByDoctor, addItem, getItems };
