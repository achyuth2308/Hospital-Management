const router = require('express').Router();
const ctrl = require('../controllers/staffController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

// Admin manages staff
router.post('/receptionists', authenticate, authorize('ADMIN'), ctrl.createReceptionist);
router.post('/lab-technicians', authenticate, authorize('ADMIN'), ctrl.createLabTech);
router.get('/receptionists', authenticate, authorize('ADMIN'), ctrl.getReceptionists);
router.get('/lab-technicians', authenticate, authorize('ADMIN'), ctrl.getLabTechs);
router.get('/users', authenticate, authorize('ADMIN'), ctrl.getAllUsers);

module.exports = router;
