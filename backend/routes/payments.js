const express = require('express');
const router = express.Router();
const paymentService = require('../services/paymentService');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route   GET /api/payments/config
// @desc    Get public gateway configuration and active payment modes
// @access  Public
router.get('/config', (req, res) => {
  res.json({
    success: true,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_MESSAPP2024',
    isLive: paymentService.isLiveRazorpayConfigured,
    upiVpa: process.env.MERCHANT_UPI_VPA || 'bitezmess@upi',
    merchantName: process.env.MERCHANT_NAME || 'BITEZ Mess & Tiffin Services',
    supportedGateways: ['razorpay', 'upi', 'wallet', 'cod']
  });
});

// @route   POST /api/payments/create-order
// @desc    Create gateway order for frontend checkout
// @access  Private
router.post('/create-order', protect, async (req, res) => {
  try {
    const { amount, receipt, notes } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid payment amount required.' });
    }

    const order = await paymentService.createOrder({
      amount: Number(amount),
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: {
        userId: req.user._id || req.user.id,
        userEmail: req.user.email,
        ...(notes || {})
      }
    });

    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/payments/verify
// @desc    Verify payment signature and finalize transaction
// @access  Private
router.post('/verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const result = paymentService.verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (!result.verified) {
      return res.status(400).json({ success: false, message: result.message || 'Payment verification failed' });
    }

    res.json({
      success: true,
      message: 'Payment verified successfully!',
      paymentId: result.paymentId,
      mode: result.mode || 'live'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/payments/upi-qr
// @desc    Generate UPI Intent deep-link and QR payload
// @access  Private
router.post('/upi-qr', protect, async (req, res) => {
  try {
    const { amount, note, ref } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid amount required.' });
    }

    const payload = paymentService.generateUpiPayload({
      amount,
      transactionRef: ref || `UPI_${Date.now()}`,
      transactionNote: note || `Mess Meal - ${req.user.name || 'Student'}`
    });

    res.json({ success: true, ...payload });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
