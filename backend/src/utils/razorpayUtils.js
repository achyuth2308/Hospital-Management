const crypto = require('crypto');
const env = require('../config/env');

/**
 * Verify Razorpay payment signature (checkout flow).
 */
const verifyPaymentSignature = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest('hex');
    return expectedSignature === razorpay_signature;
};

/**
 * Verify Razorpay webhook signature.
 */
const verifyWebhookSignature = (rawBody, receivedSignature) => {
    const expectedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');
    return expectedSignature === receivedSignature;
};

module.exports = { verifyPaymentSignature, verifyWebhookSignature };
