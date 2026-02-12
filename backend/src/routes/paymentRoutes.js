const router = require('express').Router();
const ctrl = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');
const { validate } = require('../middleware/validator');
const { paymentVerifyValidation } = require('../validators');

router.post('/create-order', authenticate, authorize('PATIENT'), ctrl.createOrder);
router.post('/verify', authenticate, authorize('PATIENT'), validate(paymentVerifyValidation), ctrl.verifyPayment);
router.post('/refund/:appointmentId', authenticate, authorize('ADMIN'), ctrl.processRefund);
router.get('/revenue-stats', authenticate, authorize('ADMIN'), ctrl.revenueStats);

module.exports = router;
