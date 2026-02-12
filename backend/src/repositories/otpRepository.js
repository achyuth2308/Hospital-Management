const { getPool } = require('../config/database');

const create = async (userId, otpHash, expiresAt) => {
    const pool = getPool();
    // Delete old OTPs for this user before creating new
    await pool.execute('DELETE FROM otp_verifications WHERE user_id = ?', [userId]);
    const [result] = await pool.execute(
        'INSERT INTO otp_verifications (user_id, otp_hash, expires_at) VALUES (?, ?, ?)',
        [userId, otpHash, expiresAt]
    );
    return result.insertId;
};

const findLatest = async (userId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT * FROM otp_verifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
        [userId]
    );
    return rows[0] || null;
};

const incrementAttempt = async (otpId) => {
    const pool = getPool();
    await pool.execute('UPDATE otp_verifications SET attempt_count = attempt_count + 1 WHERE id = ?', [otpId]);
};

const deleteByUserId = async (userId) => {
    const pool = getPool();
    await pool.execute('DELETE FROM otp_verifications WHERE user_id = ?', [userId]);
};

module.exports = { create, findLatest, incrementAttempt, deleteByUserId };
