const Razorpay = require('razorpay');
const env = require('./env');

let instance = null;

const getRazorpayInstance = () => {
    if (!instance) {
        instance = new Razorpay({
            key_id: env.RAZORPAY_KEY_ID,
            key_secret: env.RAZORPAY_KEY_SECRET
        });
    }
    return instance;
};

module.exports = { getRazorpayInstance };
