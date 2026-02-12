const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const ctrl = require('../controllers/labOrderController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

// File upload config for lab reports
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/reports')),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, allowed.includes(ext));
    }
});

// Doctor creates lab orders
router.post('/', authenticate, authorize('DOCTOR'), ctrl.create);

// Patient views their lab orders
router.get('/my', authenticate, authorize('PATIENT'), ctrl.getMyLabOrders);

// Lab tech operations
router.get('/', authenticate, authorize('LAB', 'ADMIN', 'DOCTOR'), ctrl.getAll);
router.get('/status/:status', authenticate, authorize('LAB', 'ADMIN'), ctrl.getByStatus);
router.patch('/:id/status', authenticate, authorize('LAB'), ctrl.updateStatus);
router.post('/:id/upload', authenticate, authorize('LAB'), upload.single('report'), ctrl.uploadReport);

// General
router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
