const mongoose = require('mongoose');
const { getModel } = require('../config/adapter');

const PlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  mealsPerDay: {
    type: Number,
    required: true,
    default: 2
  },
  mealType: {
    type: String,
    enum: ['both', 'lunch', 'dinner'],
    default: 'both'
  },
  description: {
    type: String,
    default: ''
  },
  monthlyPrice: {
    type: Number,
    required: true
  },
  weeklyPrice: {
    type: Number,
    default: 0
  },
  totalMeals: {
    type: Number,
    default: 60
  },
  semesterDiscount: {
    type: Number,
    default: 15
  },
  features: {
    type: [String],
    default: []
  },
  deliveryZones: {
    type: [String],
    default: ['All Zones']
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  activeSubscribers: {
    type: Number,
    default: 0
  }
}, { timestamps: true, strict: false });

const MongoosePlan = mongoose.models.Plan || mongoose.model('Plan', PlanSchema);

module.exports = getModel('plans', MongoosePlan);
