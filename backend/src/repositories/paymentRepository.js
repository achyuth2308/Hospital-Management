const { getPool } = require('../config/database');

const create = async (conn, { appointmentId, razorpayOrderId, amount }) => {
    const [result] = await conn.execute(
        `INSERT INTO payments (appointment_id, razorpay_order_id, amount, status)
     VALUES (?, ?, ?, 'INITIATED')`,
        [appointmentId, razorpayOrderId, amount]
    );
    return result.insertId;
};

const findByOrderId = async (razorpayOrderId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT * FROM payments WHERE razorpay_order_id = ?',
        [razorpayOrderId]
    );
    return rows[0] || null;
};

const findByAppointmentId = async (appointmentId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT * FROM payments WHERE appointment_id = ? ORDER BY created_at DESC LIMIT 1',
        [appointmentId]
    );
    return rows[0] || null;
};

const findByPaymentId = async (razorpayPaymentId) => {
    const pool = getPool();
    const [rows] = await pool.execute(
        'SELECT * FROM payments WHERE razorpay_payment_id = ?',
        [razorpayPaymentId]
    );
    return rows[0] || null;
};

const updateSuccess = async (conn, orderId, paymentId, signature) => {
    await conn.execute(
        `UPDATE payments SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'SUCCESS'
     WHERE razorpay_order_id = ?`,
        [paymentId, signature, orderId]
    );
};

const updateFailed = async (orderId) => {
    const pool = getPool();
    await pool.execute(
        `UPDATE payments SET status = 'FAILED' WHERE razorpay_order_id = ?`,
        [orderId]
    );
};

const updateRefund = async (conn, appointmentId, refundId) => {
    await conn.execute(
        `UPDATE payments SET status = 'REFUNDED', refund_id = ? WHERE appointment_id = ? AND status = 'SUCCESS'`,
        [refundId, appointmentId]
    );
};

const getRevenueStats = async () => {
    const pool = getPool();
    const [rows] = await pool.execute(`
    SELECT
      SUM(CASE WHEN status = 'SUCCESS' THEN amount ELSE 0 END) as total_revenue,
      SUM(CASE WHEN status = 'REFUNDED' THEN amount ELSE 0 END) as total_refunded,
      COUNT(CASE WHEN status = 'SUCCESS' THEN 1 END) as success_count,
      COUNT(CASE WHEN status = 'FAILED' THEN 1 END) as failed_count
    FROM payments
  `);
    return rows[0];
};

module.exports = { create, findByOrderId, findByAppointmentId, findByPaymentId, updateSuccess, updateFailed, updateRefund, getRevenueStats };
