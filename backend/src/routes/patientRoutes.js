const router = require('express').Router();
const ctrl = require('../controllers/patientController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

router.get('/me', authenticate, authorize('PATIENT'), ctrl.getMyProfile);
router.put('/me', authenticate, authorize('PATIENT'), ctrl.updateProfile);
router.get('/', authenticate, authorize('ADMIN', 'RECEPTION', 'DOCTOR'), ctrl.getAll);
router.get('/:id', authenticate, authorize('ADMIN', 'RECEPTION', 'DOCTOR'), ctrl.getById);

module.exports = router;
