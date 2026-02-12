const router = require('express').Router();
const ctrl = require('../controllers/auditLogController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

router.get('/', authenticate, authorize('ADMIN'), ctrl.getAll);

module.exports = router;
