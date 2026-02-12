const router = require('express').Router();
const { rawBodyParser } = require('../middleware/rawBody');
const { handleRazorpayWebhook } = require('../controllers/webhookController');

// This route uses express.raw() – must be mounted BEFORE express.json() in app.js
router.post('/razorpay', rawBodyParser, handleRazorpayWebhook);

module.exports = router;
