const router = require('express').Router();
const ctrl = require('../controllers/tokenController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

router.post('/', authenticate, authorize('RECEPTION'), ctrl.generate);
router.get('/', authenticate, authorize('RECEPTION', 'ADMIN'), ctrl.getByDate);
router.get('/today', authenticate, authorize('RECEPTION', 'ADMIN', 'DOCTOR'), ctrl.getToday);
router.patch('/:id/status', authenticate, authorize('RECEPTION', 'DOCTOR'), ctrl.updateStatus);

module.exports = router;
