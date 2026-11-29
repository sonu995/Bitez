const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');

// Helper to format feedback items for frontend consumption
const formatVideoItem = (doc) => ({
  id: String(doc._id || doc.id),
  _id: String(doc._id || doc.id),
  name: doc.name || 'Anonymous Student',
  role: doc.role || 'Hostel Resident',
  campus: doc.campus || 'Campus Hostels',
  avatar: doc.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  rating: Number(doc.rating) || 5,
  videoUrl: doc.videoUrl || '/messoka-video.mp4',
  poster: doc.poster || 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=600',
  mealType: doc.mealType || 'Monthly mess plan',
  highlight: doc.highlight || 'Hostel mess se 10x better & bilkul ghar jaisa!',
  fullQuote: doc.comment || doc.fullQuote || 'Hot, healthy and timely delivery directly at campus gate.',
  duration: doc.duration || '0:30'
});

const formatReviewItem = (doc) => ({
  id: String(doc._id || doc.id),
  _id: String(doc._id || doc.id),
  name: doc.name || 'Verified Subscriber',
  role: doc.role || 'Campus Resident',
  campus: doc.campus || 'Campus',
  avatar: doc.avatar || (doc.name ? doc.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'VS'),
  rating: Number(doc.rating) || 5,
  text: doc.comment || doc.text || doc.fullQuote || 'Consistently delicious food and timely deliveries.',
  tag: doc.tag || doc.mealType || 'Verified Daily Subscriber'
});

// @route   GET /api/feedback
// @desc    Get all feedback, separated into videos and text reviews
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { type, limit } = req.query;
    let filter = { isApproved: true };
    if (type && type !== 'all') {
      filter.type = type;
    }

    const items = await Feedback.find(filter);
    const sorted = [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const videos = sorted.filter(f => f.type === 'video').map(formatVideoItem);
    const reviews = sorted.filter(f => f.type !== 'video').map(formatReviewItem);

    res.json({
      success: true,
      count: sorted.length,
      feedbacks: sorted,
      videos: limit ? videos.slice(0, Number(limit)) : videos,
      reviews: limit ? reviews.slice(0, Number(limit)) : reviews
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/feedback/videos
// @desc    Get only video feedback reels
// @access  Public
router.get('/videos', async (req, res) => {
  try {
    const items = await Feedback.find({ isApproved: true, type: 'video' });
    const sorted = [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const videos = sorted.map(formatVideoItem);

    res.json({
      success: true,
      count: videos.length,
      videos
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/feedback/reviews
// @desc    Get only customer text reviews
// @access  Public
router.get('/reviews', async (req, res) => {
  try {
    const items = await Feedback.find({ isApproved: true, type: 'text' });
    const sorted = [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const reviews = sorted.map(formatReviewItem);

    res.json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/feedback
// @desc    Submit new customer feedback
// @access  Public (or Authenticated)
router.post('/', async (req, res) => {
  try {
    const { name, role, campus, rating, comment, text, fullQuote, type, mealType, tag, videoUrl, poster, highlight } = req.body;

    if (!name || !(comment || text || fullQuote)) {
      return res.status(400).json({ success: false, message: 'Name and feedback comment are required' });
    }

    const newFeedback = await Feedback.create({
      name,
      role: role || 'Campus Resident',
      campus: campus || 'Campus',
      avatar: req.body.avatar || (name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'VS'),
      rating: rating ? Number(rating) : 5,
      type: type || (videoUrl ? 'video' : 'text'),
      comment: comment || text || fullQuote,
      mealType: mealType || 'Daily Mess Plan',
      tag: tag || mealType || 'Verified Subscriber',
      videoUrl: videoUrl || '',
      poster: poster || '',
      highlight: highlight || '',
      isApproved: true
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback: newFeedback
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
