const authService = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/response');

const register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);
        sendSuccess(res, 201, 'Registration successful. Please verify your email.', result);
    } catch (error) { next(error); }
};

const verifyOtp = async (req, res, next) => {
    try {
        const result = await authService.verifyEmailOtp(req.body);
        sendSuccess(res, 200, 'Email verified successfully', result);
    } catch (error) { next(error); }
};

const resendOtp = async (req, res, next) => {
    try {
        const result = await authService.resendOtp(req.body);
        sendSuccess(res, 200, result.message);
    } catch (error) { next(error); }
};

const login = async (req, res, next) => {
    try {
        const result = await authService.login(req.body);
        // Set refresh token in httpOnly cookie
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        sendSuccess(res, 200, 'Login successful', {
            user: result.user,
            accessToken: result.accessToken
        });
    } catch (error) { next(error); }
};

const refreshToken = async (req, res, next) => {
    try {
        const token = req.cookies.refreshToken || req.body.refreshToken;
        const result = await authService.refreshToken(token);
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        sendSuccess(res, 200, 'Token refreshed', { accessToken: result.accessToken });
    } catch (error) { next(error); }
};

const logout = async (req, res) => {
    res.clearCookie('refreshToken');
    sendSuccess(res, 200, 'Logged out successfully');
};

const getProfile = async (req, res, next) => {
    try {
        const user = await authService.getProfile(req.user.id);
        sendSuccess(res, 200, 'Profile fetched', user);
    } catch (error) { next(error); }
};

module.exports = { register, verifyOtp, resendOtp, login, refreshToken, logout, getProfile };
