const mongoose = require('mongoose');
const { getModel } = require('../config/adapter');

const FeedbackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, default: 'Student' },
  campus: { type: String, default: 'Campus Resident' },
  avatar: { type: String, default: '' },
  rating: { type: Number, default: 5 },
  type: { type: String, enum: ['video', 'text'], default: 'text' },
  comment: { type: String, default: '' },
  highlight: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  poster: { type: String, default: '' },
  mealType: { type: String, default: 'Daily Mess Plan' },
  tag: { type: String, default: 'Verified Subscriber' },
  duration: { type: String, default: '0:30' },
  isApproved: { type: Boolean, default: true }
}, { timestamps: true });

const MongooseFeedback = mongoose.models.Feedback || mongoose.model('Feedback', FeedbackSchema);

module.exports = getModel('feedbacks', MongooseFeedback);
