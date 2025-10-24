const mongoose = require('mongoose');

const PremiumSubscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    stripeCustomerId: String,
    stripeSubscriptionId: String,
    status: {
      type: String,
      enum: ['active', 'canceled', 'incomplete', 'incomplete_expired', 'trialing'],
      default: 'inactive'
    },
    expiresAt: Date,
    metadata: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

module.exports = mongoose.model('PremiumSubscription', PremiumSubscriptionSchema);
