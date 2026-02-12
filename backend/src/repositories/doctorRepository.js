const { getPool } = require('../config/database');

const create = async ({ userId, departmentId, specialization, consultationFee, followUpFee, followUpValidityDays }) => {
    const pool = getPool();
    const [result] = await pool.execute(
        `INSERT INTO doctors (user_id, department_id, specialization, consultation_fee, follow_up_fee, follow_up_validity_days)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, departmentId, specialization, consultationFee || 0, followUpFee || 0, followUpValidityDays || 7]
    );
    return result.insertId;
};

const findById = async (id) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT d.*, u.email, dep.name as department_name
     FROM doctors d
     JOIN users u ON d.user_id = u.id
     JOIN departments dep ON d.department_id = dep.id
     WHERE d.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const findByUserId = async (userId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        `SELECT d.*, u.email, dep.name as department_name
     FROM doctors d
     JOIN users u ON d.user_id = u.id
     JOIN departments dep ON d.department_id = dep.id
     WHERE d.user_id = ?`,
        [userId]
    );
    return rows[0] || null;
};

const findAll = async (departmentId = null) => {
    const pool = getPool();
    let query = `SELECT d.*, u.email, dep.name as department_name
               FROM doctors d
               JOIN users u ON d.user_id = u.id
               JOIN departments dep ON d.department_id = dep.id`;
    const params = [];
    if (departmentId) {
        query += ' WHERE d.department_id = ?';
        params.push(departmentId);
    }
    query += ' ORDER BY d.created_at DESC';
    const [rows] = await pool.execute(query, params);
    return rows;
};

const update = async (id, fields) => {
    const pool = getPool();
    const sets = [];
    const params = [];
    const allowed = ['department_id', 'specialization', 'consultation_fee', 'follow_up_fee', 'follow_up_validity_days', 'is_available'];
    for (const key of allowed) {
        if (fields[key] !== undefined) {
            sets.push(`${key} = ?`);
            params.push(fields[key]);
        }
    }
    if (sets.length === 0) return;
    params.push(id);
    await pool.execute(`UPDATE doctors SET ${sets.join(', ')} WHERE id = ?`, params);
};

// ─── Availability ───

const getAvailability = async (doctorId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT * FROM doctor_availability WHERE doctor_id = ? ORDER BY FIELD(day_of_week, "MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY","SUNDAY")',
        [doctorId]
    );
    return rows;
};

const setAvailability = async (doctorId, slots) => {
    const pool = getPool();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.execute('DELETE FROM doctor_availability WHERE doctor_id = ?', [doctorId]);
        for (const slot of slots) {
            await conn.execute(
                'INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes) VALUES (?, ?, ?, ?, ?)',
                [doctorId, slot.day_of_week, slot.start_time, slot.end_time, slot.slot_duration_minutes || 15]
            );
        }
        await conn.commit();
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};

const getAvailabilityByDay = async (doctorId, dayOfWeek) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT * FROM doctor_availability WHERE doctor_id = ? AND day_of_week = ?',
        [doctorId, dayOfWeek]
    );
    return rows[0] || null;
};

module.exports = { create, findById, findByUserId, findAll, update, getAvailability, setAvailability, getAvailabilityByDay };
