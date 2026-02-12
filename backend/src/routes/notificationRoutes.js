const router = require('express').Router();
const ctrl = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, ctrl.getMyNotifications);
router.get('/unread-count', authenticate, ctrl.getUnreadCount);
router.patch('/:id/read', authenticate, ctrl.markAsRead);
router.patch('/read-all', authenticate, ctrl.markAllAsRead);

module.exports = router;
