const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validator');
const { authLimiter, otpLimiter } = require('../middleware/rateLimiter');
const { registerValidation, loginValidation, otpValidation } = require('../validators');

router.post('/register', authLimiter, validate(registerValidation), ctrl.register);
router.post('/verify-otp', otpLimiter, validate(otpValidation), ctrl.verifyOtp);
router.post('/resend-otp', otpLimiter, ctrl.resendOtp);
router.post('/login', authLimiter, validate(loginValidation), ctrl.login);
router.post('/refresh-token', ctrl.refreshToken);
router.post('/logout', ctrl.logout);
router.get('/profile', authenticate, ctrl.getProfile);

module.exports = router;
