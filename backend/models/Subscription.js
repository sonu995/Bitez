const mongoose = require('mongoose');
const { getModel } = require('../config/adapter');

const SubscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan',
    required: true
  },
  planSnapshot: {
    name: { type: String },
    monthlyPrice: { type: Number },
    mealsPerDay: { type: Number },
    mealType: { type: String, default: 'both' },
    features: [String]
  },
  billingCycle: {
    type: String,
    enum: ['weekly', 'monthly', 'semester', 'custom'],
    default: 'monthly'
  },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['active', 'paused', 'expired', 'cancelled', 'replaced'],
    default: 'active'
  },
  remainingMeals: { type: Number, default: 0 },
  totalMeals: { type: Number, default: 60 },
  amountPaid: { type: Number, required: true },
  skippedMeals: { type: Number, default: 0 },
  walletCredits: { type: Number, default: 0 },
  hostelAddress: { type: String, default: '' },
  room: { type: String, default: '' },
  zoneCode: { type: String, default: 'NC-01' },
  dietPreference: { type: String, default: 'Standard Homestyle' },
  mealType: { type: String, enum: ['both', 'lunch', 'dinner'], default: 'both' },
  autoRenew: { type: Boolean, default: false },
  extensionHistory: { type: Array, default: [] },
  renewalHistory: { type: Array, default: [] },
  mealLedger: { type: Array, default: [] },
  skipHistory: { type: Array, default: [] },
  pauseHistory: { type: Array, default: [] },
  changeHistory: { type: Array, default: [] },
  pausedAt: { type: String, default: null },
  resumedAt: { type: String, default: null }
}, { timestamps: true, strict: false });

// Performance indexes for subscription queries
SubscriptionSchema.index({ userId: 1, status: 1 });
SubscriptionSchema.index({ status: 1, endDate: -1 });

const MongooseSubscription = mongoose.models.Subscription || mongoose.model('Subscription', SubscriptionSchema);

module.exports = getModel('subscriptions', MongooseSubscription);
