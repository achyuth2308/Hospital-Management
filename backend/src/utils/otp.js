const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const generateOtp = (length = 6) => {
    const digits = '0123456789';
    let otp = '';
    const bytes = crypto.randomBytes(length);
    for (let i = 0; i < length; i++) {
        otp += digits[bytes[i] % 10];
    }
    return otp;
};

const hashOtp = async (otp) => {
    return bcrypt.hash(otp, 10);
};

const verifyOtp = async (otp, hash) => {
    return bcrypt.compare(otp, hash);
};

const getOtpExpiry = (minutes = 10) => {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + minutes);
    return expiry;
};

module.exports = { generateOtp, hashOtp, verifyOtp, getOtpExpiry };
