const stripeLib = require('stripe');

let stripeInstance;

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY missing');
  }
  if (!stripeInstance) {
    stripeInstance = stripeLib(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-06-20'
    });
  }
  return stripeInstance;
};

const createPremiumCheckoutSession = async ({ user, priceId, successUrl, cancelUrl }) => {
  const stripe = getStripe();
  return stripe.checkout.sessions.create({
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer_email: user.email,
    metadata: {
      userId: String(user._id)
    },
    line_items: [
      {
        price: priceId,
        quantity: 1
      }
    ]
  });
};

const constructEventFromPayload = (payload, signature) => {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('STRIPE_WEBHOOK_SECRET missing');
  }
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
};

module.exports = {
  createPremiumCheckoutSession,
  constructEventFromPayload
};
