const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const { protect, adminOnly } = require('../middleware/auth');

// ── DEFAULT PLANS SEED (Veg & Non-Veg Plans) ─────────────────
const DEFAULT_PLANS_SEED = [
  {
    name: 'Trial Thali (Pure Veg)',
    dietType: 'veg',
    isVeg: true,
    mealsPerDay: 2,
    mealType: 'both',
    description: '1-Day trial pass — full 5-item pure veg thali for lunch and dinner.',
    monthlyPrice: 149,
    weeklyPrice: 99,
    totalMeals: 2,
    semesterDiscount: 0,
    features: ['1-Day testing pass', 'Pure Veg homestyle thali', 'Lunch & Dinner delivered to room', '100% refund tasting guarantee'],
    isPopular: false,
    isActive: true
  },
  {
    name: 'Basic Shakahari',
    dietType: 'veg',
    isVeg: true,
    mealsPerDay: 1,
    mealType: 'lunch',
    description: '1 Wholesome homestyle pure veg meal daily (Lunch OR Dinner).',
    monthlyPrice: 2499,
    weeklyPrice: 699,
    totalMeals: 30,
    semesterDiscount: 10,
    features: ['1 Full Pure Veg meal daily', 'Choice of Lunch or Dinner', 'Zero soda & light oil', 'Skip meal wallet credit'],
    isPopular: false,
    isActive: true
  },
  {
    name: 'Standard Homestyle Veg',
    dietType: 'veg',
    isVeg: true,
    mealsPerDay: 2,
    mealType: 'both',
    description: '2 Full homestyle pure veg meals daily (Lunch + Dinner) with rotating weekly menu.',
    monthlyPrice: 4299,
    weeklyPrice: 1199,
    totalMeals: 60,
    semesterDiscount: 15,
    features: ['2 Full Pure Veg meals daily', 'Lunch + Dinner doorstep delivery', 'Daily Dal, Paneer/Sabzi, Roti & Rice', 'Instant 1-tap skip refund'],
    isPopular: true,
    isActive: true
  },
  {
    name: 'Premium Royal Veg Feast',
    dietType: 'veg',
    isVeg: true,
    mealsPerDay: 3,
    mealType: 'both',
    description: '3 Complete meals daily (Morning Breakfast + Royal Lunch Thali + Dinner Feast + Sweets).',
    monthlyPrice: 5999,
    weeklyPrice: 1599,
    totalMeals: 90,
    semesterDiscount: 20,
    features: ['3 Full meals daily (Breakfast + Lunch + Dinner)', 'Daily sweet / dessert included', 'Sunday special feast included', 'Priority delivery window'],
    isPopular: false,
    isActive: true
  },
  {
    name: 'Standard Non-Veg / Egg Special',
    dietType: 'non-veg',
    isVeg: false,
    mealsPerDay: 2,
    mealType: 'both',
    description: '2 Meals daily (Lunch + Dinner) with Egg/Chicken Curry served on Wed, Fri & Sun.',
    monthlyPrice: 4899,
    weeklyPrice: 1349,
    totalMeals: 60,
    semesterDiscount: 15,
    features: ['2 Meals daily (Lunch + Dinner)', 'Chicken / Egg Curry 3 days a week', 'Pure Veg thali on remaining days', 'Instant skip refund to wallet'],
    isPopular: true,
    isActive: true
  },
  {
    name: 'Premium Non-Veg Feast',
    dietType: 'non-veg',
    isVeg: false,
    mealsPerDay: 3,
    mealType: 'both',
    description: '3 Meals daily with double boiled eggs / omelette breakfast + chicken curry & biryani specials.',
    monthlyPrice: 6699,
    weeklyPrice: 1799,
    totalMeals: 90,
    semesterDiscount: 20,
    features: ['3 Full meals daily (Breakfast + Lunch + Dinner)', 'Daily Egg Breakfast option', 'Chicken Biryani & Curries weekly', 'Sunday Non-Veg special feast'],
    isPopular: false,
    isActive: true
  },
  {
    name: 'Fitness High-Protein Non-Veg',
    dietType: 'non-veg',
    isVeg: false,
    mealsPerDay: 2,
    mealType: 'both',
    description: 'Specially calculated fitness meal: 4 boiled egg whites + grilled chicken / paneer daily (45g protein).',
    monthlyPrice: 5499,
    weeklyPrice: 1499,
    totalMeals: 60,
    semesterDiscount: 15,
    features: ['45g+ Clean daily protein', 'Boiled eggs / Grilled chicken portions', 'Brown rice & Dal Maharani', 'Macro-calculated fitness meal'],
    isPopular: false,
    isActive: true
  }
];

// @route  GET /api/plans
// @access Public — for /mess page and homepage pricing with optional ?diet=veg|non-veg
router.get('/', async (req, res) => {
  try {
    const { diet } = req.query;
    let plans = await Plan.find({ isActive: true }).sort({ monthlyPrice: 1 });

    // Auto-seed if incomplete or missing Non-Veg plans
    const hasNonVeg = plans.some(p => p.dietType === 'non-veg' || p.isVeg === false);
    if (!plans || plans.length < 5 || !hasNonVeg) {
      for (const p of DEFAULT_PLANS_SEED) {
        const exists = await Plan.findOne({ name: p.name });
        if (!exists) {
          try { await Plan.create(p); } catch (e) {}
        } else if (exists.dietType === undefined) {
          exists.dietType = p.dietType;
          exists.isVeg = p.isVeg;
          await exists.save();
        }
      }
      plans = await Plan.find({ isActive: true }).sort({ monthlyPrice: 1 });
    }

    // Filter by diet query if provided
    if (diet && diet !== 'all') {
      const dietLower = diet.toLowerCase();
      if (dietLower === 'veg') {
        plans = plans.filter(p => p.dietType === 'veg' || p.isVeg === true || p.isVeg === undefined);
      } else if (dietLower === 'non-veg') {
        plans = plans.filter(p => p.dietType === 'non-veg' || p.isVeg === false);
      }
    }

    res.json({ success: true, count: plans.length, plans });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/plans/all — admin sees all including inactive
// @access Admin
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const plans = await Plan.find().sort({ monthlyPrice: 1 });
    res.json({ success: true, plans });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/plans/:id
// @access Public
router.get('/:id', async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  POST /api/plans
// @access Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const plan = await Plan.create(req.body);
    res.status(201).json({ success: true, plan });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/plans/:id
// @access Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, plan });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route  DELETE /api/plans/:id
// @access Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, message: 'Plan deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
