const paymentService = require('../services/paymentService');

const handleRazorpayWebhook = async (req, res) => {
    try {
        const signature = req.headers['x-razorpay-signature'];
        if (!signature) {
            return res.status(400).json({ success: false, message: 'Missing webhook signature' });
        }

        const result = await paymentService.handleWebhook(req.body, signature);
        res.status(200).json({ success: true, ...result });
    } catch (error) {
        console.error('[WEBHOOK] Error:', error.message);
        // Always return 200 for webhooks to prevent retries on our logic errors
        res.status(200).json({ success: false, message: error.message });
    }
};

module.exports = { handleRazorpayWebhook };
