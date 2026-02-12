const { body } = require('express-validator');

const registerValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and number'),
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('phone').optional().isMobilePhone().withMessage('Valid phone number required')
];

const loginValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required')
];

const otpValidation = [
    body('userId').isInt().withMessage('User ID required'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
];

const appointmentValidation = [
    body('doctorId').isInt().withMessage('Doctor ID required'),
    body('appointmentDate').isDate().withMessage('Valid date required (YYYY-MM-DD)'),
    body('startTime').matches(/^\d{2}:\d{2}$/).withMessage('Start time required (HH:MM)'),
    body('endTime').matches(/^\d{2}:\d{2}$/).withMessage('End time required (HH:MM)')
];

const paymentVerifyValidation = [
    body('razorpay_order_id').notEmpty().withMessage('Order ID required'),
    body('razorpay_payment_id').notEmpty().withMessage('Payment ID required'),
    body('razorpay_signature').notEmpty().withMessage('Signature required')
];

const prescriptionValidation = [
    body('appointmentId').isInt().withMessage('Appointment ID required'),
    body('patientId').isInt().withMessage('Patient ID required'),
    body('items').optional().isArray().withMessage('Items must be an array')
];

const billItemsValidation = [
    body('items').isArray({ min: 1 }).withMessage('At least one item required'),
    body('items.*.itemType').isIn(['CONSULTATION', 'LAB', 'MEDICINE']).withMessage('Invalid item type'),
    body('items.*.description').notEmpty().withMessage('Description required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Valid quantity required'),
    body('items.*.unitPrice').isFloat({ min: 0 }).withMessage('Valid unit price required')
];

module.exports = {
    registerValidation,
    loginValidation,
    otpValidation,
    appointmentValidation,
    paymentVerifyValidation,
    prescriptionValidation,
    billItemsValidation
};
