const router = require('express').Router();
const ctrl = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');
const { validate } = require('../middleware/validator');
const { appointmentValidation } = require('../validators');

// Patient
router.post('/', authenticate, authorize('PATIENT'), validate(appointmentValidation), ctrl.book);
router.get('/my', authenticate, authorize('PATIENT'), ctrl.getMyAppointments);
router.post('/:id/cancel', authenticate, authorize('PATIENT'), ctrl.cancelByPatient);

// Doctor
router.get('/doctor', authenticate, authorize('DOCTOR'), ctrl.getDoctorAppointments);
router.patch('/:id/complete', authenticate, authorize('DOCTOR'), ctrl.complete);
router.patch('/:id/no-show', authenticate, authorize('DOCTOR', 'RECEPTION'), ctrl.markNoShow);

// Admin / Reception
router.get('/', authenticate, authorize('ADMIN', 'RECEPTION'), ctrl.getAll);
router.get('/stats', authenticate, authorize('ADMIN'), ctrl.dashboardStats);
router.get('/:id', authenticate, ctrl.getById);
router.post('/:id/admin-cancel', authenticate, authorize('ADMIN'), ctrl.cancelByAdmin);

module.exports = router;
