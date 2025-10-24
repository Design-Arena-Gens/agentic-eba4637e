const express = require('express');
const { createCheckoutSession, webhook, getSubscription } = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/checkout', authenticate, createCheckoutSession);
router.get('/subscription', authenticate, getSubscription);
router.post('/webhook', webhook);

module.exports = router;
