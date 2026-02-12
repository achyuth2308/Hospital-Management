const router = require('express').Router();
const ctrl = require('../controllers/prescriptionController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');
const { validate } = require('../middleware/validator');
const { prescriptionValidation } = require('../validators');

router.post('/', authenticate, authorize('DOCTOR'), validate(prescriptionValidation), ctrl.create);
router.get('/my', authenticate, authorize('PATIENT'), ctrl.getMyPrescriptions);
router.get('/doctor', authenticate, authorize('DOCTOR'), ctrl.getDoctorPrescriptions);
router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
