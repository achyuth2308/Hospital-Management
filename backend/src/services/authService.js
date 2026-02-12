const bcrypt = require('bcryptjs');
const authRepository = require('../repositories/authRepository');
const otpRepository = require('../repositories/otpRepository');
const patientRepository = require('../repositories/patientRepository');
const { generateOtp, hashOtp, verifyOtp, getOtpExpiry } = require('../utils/otp');
const { generateTokenPair, verifyRefreshToken } = require('../utils/jwt');
const { sendOtpEmail } = require('../utils/email');
const { logAudit } = require('../utils/auditLogger');
const { AppError } = require('../middleware/errorHandler');
const { ROLES } = require('../constants');

const register = async ({ email, password, fullName, phone }) => {
    const existing = await authRepository.findByEmail(email);
    if (existing) {
        throw new AppError('Email already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await authRepository.create({ email, passwordHash, role: ROLES.PATIENT });

    // Create patient profile
    await patientRepository.create({ userId: user.id, fullName, phone });

    // Generate and send OTP
    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const expiresAt = getOtpExpiry(10);
    await otpRepository.create(user.id, otpHash, expiresAt);
    await sendOtpEmail(email, otp);

    await logAudit(user.id, 'REGISTER', 'USER', user.id, { email });

    return { userId: user.id, email, message: 'OTP sent to email for verification' };
};

const verifyEmailOtp = async ({ userId, otp }) => {
    const otpRecord = await otpRepository.findLatest(userId);
    if (!otpRecord) {
        throw new AppError('No OTP found. Please request a new one.', 400);
    }

    if (otpRecord.attempt_count >= 5) {
        throw new AppError('Maximum OTP attempts exceeded. Please request a new OTP.', 429);
    }

    if (new Date() > new Date(otpRecord.expires_at)) {
        throw new AppError('OTP has expired. Please request a new one.', 400);
    }

    await otpRepository.incrementAttempt(otpRecord.id);

    const isValid = await verifyOtp(otp, otpRecord.otp_hash);
    if (!isValid) {
        throw new AppError('Invalid OTP', 400);
    }

    await authRepository.updateEmailVerified(userId);
    await otpRepository.deleteByUserId(userId);

    await logAudit(userId, 'EMAIL_VERIFIED', 'USER', userId);

    return { message: 'Email verified successfully' };
};

const resendOtp = async ({ userId }) => {
    const user = await authRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    if (user.email_verified) throw new AppError('Email already verified', 400);

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const expiresAt = getOtpExpiry(10);
    await otpRepository.create(user.id, otpHash, expiresAt);
    await sendOtpEmail(user.email, otp);

    return { message: 'OTP resent to email' };
};

const login = async ({ email, password }) => {
    const user = await authRepository.findByEmail(email);
    if (!user) {
        throw new AppError('Invalid email or password', 401);
    }

    if (!user.is_active) {
        throw new AppError('Account is deactivated. Contact support.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        throw new AppError('Invalid email or password', 401);
    }

    if (!user.email_verified) {
        // Generate new OTP for unverified accounts
        const otp = generateOtp();
        const otpHash = await hashOtp(otp);
        const expiresAt = getOtpExpiry(10);
        await otpRepository.create(user.id, otpHash, expiresAt);
        await sendOtpEmail(email, otp);
        throw new AppError('Email not verified. A new OTP has been sent.', 403);
    }

    const tokens = generateTokenPair(user);
    await logAudit(user.id, 'LOGIN', 'USER', user.id);

    return {
        user: { id: user.id, email: user.email, role: user.role },
        ...tokens
    };
};

const refreshToken = async (token) => {
    if (!token) throw new AppError('Refresh token required', 400);

    let decoded;
    try {
        decoded = verifyRefreshToken(token);
    } catch {
        throw new AppError('Invalid or expired refresh token', 401);
    }

    const user = await authRepository.findById(decoded.id);
    if (!user || !user.is_active) {
        throw new AppError('User not found or deactivated', 401);
    }

    const tokens = generateTokenPair(user);
    return tokens;
};

const getProfile = async (userId) => {
    const user = await authRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return user;
};

const createStaffUser = async ({ email, password, role, profileData }) => {
    const existing = await authRepository.findByEmail(email);
    if (existing) throw new AppError('Email already registered', 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await authRepository.create({ email, passwordHash, role });
    await authRepository.updateEmailVerified(user.id); // Staff accounts are pre-verified

    return user;
};

module.exports = { register, verifyEmailOtp, resendOtp, login, refreshToken, getProfile, createStaffUser };
