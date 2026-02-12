const router = require('express').Router();
const ctrl = require('../controllers/doctorController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

// Public
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.get('/:id/availability', ctrl.getAvailability);
router.get('/:id/slots', ctrl.getAvailableSlots);

// Doctor self
router.get('/me/profile', authenticate, authorize('DOCTOR'), ctrl.getMyProfile);

// Admin
router.post('/', authenticate, authorize('ADMIN'), ctrl.create);
router.put('/:id', authenticate, authorize('ADMIN'), ctrl.update);
router.put('/:id/availability', authenticate, authorize('ADMIN', 'DOCTOR'), ctrl.setAvailability);

module.exports = router;
