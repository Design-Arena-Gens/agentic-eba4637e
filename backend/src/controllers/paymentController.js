const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createPremiumCheckoutSession, constructEventFromPayload } = require('../services/stripeService');
const PremiumSubscription = require('../models/PremiumSubscription');
const Payment = require('../models/Payment');
const User = require('../models/User');

const createCheckoutSession = asyncHandler(async (req, res) => {
  if (!process.env.STRIPE_PRICE_ID || !process.env.FRONTEND_URL) {
    throw new ApiError(500, 'Stripe configuration missing');
  }

  const session = await createPremiumCheckoutSession({
    user: req.user,
    priceId: process.env.STRIPE_PRICE_ID,
    successUrl: `${process.env.FRONTEND_URL}/premium?status=success`,
    cancelUrl: `${process.env.FRONTEND_URL}/premium?status=cancelled`
  });

  await Payment.create({
    user: req.user._id,
    amount: Number(process.env.PREMIUM_PRICE || 999),
    currency: process.env.PREMIUM_CURRENCY || 'usd',
    provider: 'stripe',
    providerSessionId: session.id,
    status: 'pending'
  });

  res.json({ success: true, sessionId: session.id, url: session.url });
});

const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = constructEventFromPayload(req.rawBody, signature);
  } catch (error) {
    throw new ApiError(400, `Webhook Error: ${error.message}`);
  }

  const data = event.data.object;

  if (event.type === 'checkout.session.completed') {
    const userId = data.metadata?.userId;
    if (!userId) return res.json({ received: true });

    await Payment.findOneAndUpdate(
      { providerSessionId: data.id },
      { status: 'succeeded' }
    );

    const premiumDurationDays = Number(process.env.PREMIUM_DURATION_DAYS || 30);
    const expiresAt = new Date(Date.now() + premiumDurationDays * 24 * 60 * 60 * 1000);

    await PremiumSubscription.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        stripeCustomerId: data.customer,
        stripeSubscriptionId: data.subscription,
        status: 'active',
        expiresAt
      },
      { upsert: true, new: true }
    );

    await User.findByIdAndUpdate(userId, {
      isPremium: true,
      premiumExpiresAt: expiresAt
    });
  }

  if (event.type === 'invoice.payment_failed') {
    const subscriptionId = data.subscription;
    const subscription = await PremiumSubscription.findOneAndUpdate(
      { stripeSubscriptionId: subscriptionId },
      { status: 'failed', expiresAt: new Date() }
    );

    if (subscription) {
      await User.findByIdAndUpdate(subscription.user, {
        isPremium: false,
        premiumExpiresAt: undefined
      });
    }
  }

  res.json({ received: true });
});

const getSubscription = asyncHandler(async (req, res) => {
  const subscription = await PremiumSubscription.findOne({ user: req.user._id });
  res.json({ success: true, subscription });
});

module.exports = {
  createCheckoutSession,
  webhook,
  getSubscription
};
