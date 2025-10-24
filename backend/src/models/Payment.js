const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'usd'
    },
    provider: {
      type: String,
      enum: ['stripe', 'paypal'],
      default: 'stripe'
    },
    providerSessionId: String,
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

PaymentSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Payment', PaymentSchema);
