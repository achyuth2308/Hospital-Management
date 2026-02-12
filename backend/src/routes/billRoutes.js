const router = require('express').Router();
const ctrl = require('../controllers/billController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');
const { validate } = require('../middleware/validator');
const { billItemsValidation } = require('../validators');

router.post('/', authenticate, authorize('RECEPTION', 'ADMIN'), ctrl.create);
router.post('/:id/items', authenticate, authorize('RECEPTION', 'ADMIN'), validate(billItemsValidation), ctrl.addItems);
router.post('/:id/finalize', authenticate, authorize('RECEPTION', 'ADMIN'), ctrl.finalize);
router.patch('/:id/paid', authenticate, authorize('RECEPTION', 'ADMIN'), ctrl.markPaid);
router.patch('/:id/refunded', authenticate, authorize('ADMIN'), ctrl.markRefunded);
router.get('/check-followup', authenticate, authorize('RECEPTION', 'ADMIN', 'DOCTOR'), ctrl.checkFollowUp);
router.get('/', authenticate, authorize('RECEPTION', 'ADMIN'), ctrl.getAll);
router.get('/patient/:patientId', authenticate, authorize('RECEPTION', 'ADMIN', 'PATIENT'), ctrl.getByPatient);
router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
