const express = require('express');
const router = express.Router();
const WeeklyMenu = require('../models/WeeklyMenu');
const { protect, adminOnly } = require('../middleware/auth');
const { getOrCreateMealTimings } = require('./mealTimingsHelper');

// @route  GET /api/menu/meal-timings
// @desc   Public access to live mess delivery timings & cutoff
// @access Public
router.get('/meal-timings', async (req, res) => {
  try {
    const timings = await getOrCreateMealTimings();
    res.json({ success: true, timings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  GET /api/menu
// @access Public
router.get('/', async (req, res) => {
  try {
    const menu = await WeeklyMenu.find().sort({ _id: 1 });
    const menuObj = {};
    menu.forEach(m => {
      menuObj[m.day] = {
        breakfast: m.breakfast,
        lunch: m.lunch,
        dinner: m.dinner
      };
    });
    res.json({ success: true, menu: menuObj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

const DEFAULT_WEEKLY_MENU = [
  {
    day: 'Mon',
    breakfast: 'Stuffed Aloo Paratha + Curd + Masala Chai',
    lunch: 'Dal Makhani + Jeera Basmati Rice + 3 Butter Roti + Salad',
    dinner: 'Shahi Paneer + Steamed Rice + 3 Phulka Roti'
  },
  {
    day: 'Tue',
    breakfast: 'Indori Poha + Boiled Eggs / Sprouts + Fresh Juice',
    lunch: 'Chole Masala + 3 Bhature / Roti + Boondi Raita',
    dinner: 'Kadhai Paneer + Dal Fry + 3 Phulka Roti'
  },
  {
    day: 'Wed',
    breakfast: 'Poha + Boiled Sprouts Salad + Ginger Tea',
    lunch: 'Shahi Paneer + Dal Makhani + 3 Butter Phulka + Jeera Rice + Boondi Raita',
    dinner: 'Malai Kofta Curry + Yellow Tadka Dal + 3 Tawa Roti + Steamed Rice + Hot Gulab Jamun (1 pc)'
  },
  {
    day: 'Thu',
    breakfast: 'Bread Butter + Masala Omelette / Veg Sandwich + Chai',
    lunch: 'Yellow Dal Tadka + Aloo Gobi + Steamed Rice + 3 Roti',
    dinner: 'Mix Veg Curry + Dal Makhani + Jeera Rice + 3 Roti'
  },
  {
    day: 'Fri',
    breakfast: 'South Indian Upma + Fresh Fruit Bowl + Mint Tea',
    lunch: 'Palak Paneer + Dal Tadka + Jeera Rice + 3 Roti',
    dinner: 'Hyderabadi Veg Biryani + Mirchi Ka Salan + Raita'
  },
  {
    day: 'Sat',
    breakfast: 'Chole Bhature + Malai Lassi',
    lunch: 'Pav Bhaji with Butter Pav + Roasted Papad',
    dinner: 'Egg Curry / Shahi Paneer + Rice + 3 Butter Roti'
  },
  {
    day: 'Sun',
    breakfast: 'Puri Sabji + Sooji Halwa + Masala Chai',
    lunch: 'Royal Sunday Thali (Paneer Lababdar, Dal Bukhara, Pulao, Gulab Jamun)',
    dinner: 'Butter Paneer / Chicken + Garlic Naan + Kheer Feast 🎉'
  }
];

// @route  GET /api/menu/today
// @access Public
router.get('/today', async (req, res) => {
  try {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = dayNames[new Date().getDay()];

    let [todayMenu, allMenu] = await Promise.all([
      WeeklyMenu.findOne({ day: currentDay }),
      WeeklyMenu.find().sort({ _id: 1 })
    ]);

    // Auto-seed missing menu days if empty or incomplete
    if (!todayMenu || !allMenu || allMenu.length < 7) {
      for (const item of DEFAULT_WEEKLY_MENU) {
        const exists = await WeeklyMenu.findOne({ day: item.day });
        if (!exists) {
          try { await WeeklyMenu.create(item); } catch (e) {}
        }
      }
      todayMenu = await WeeklyMenu.findOne({ day: currentDay });
      allMenu = await WeeklyMenu.find().sort({ _id: 1 });
    }

    const weeklyObj = {};
    if (Array.isArray(allMenu)) {
      allMenu.forEach(m => {
        weeklyObj[m.day] = {
          breakfast: m.breakfast,
          lunch: m.lunch,
          dinner: m.dinner
        };
      });
    }

    const defaultDayFallback = DEFAULT_WEEKLY_MENU.find(m => m.day === currentDay) || DEFAULT_WEEKLY_MENU[0];
    const finalBreakfast = todayMenu?.breakfast || defaultDayFallback.breakfast;
    const finalLunch = todayMenu?.lunch || defaultDayFallback.lunch;
    const finalDinner = todayMenu?.dinner || defaultDayFallback.dinner;

    res.json({
      success: true,
      day: currentDay,
      breakfast: { emoji: '🥪', items: finalBreakfast },
      lunch: { emoji: '🍚', items: finalLunch },
      dinner: { emoji: '🍲', items: finalDinner },
      menu: {
        breakfast: finalBreakfast,
        lunch: finalLunch,
        dinner: finalDinner
      },
      weekly: weeklyObj
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/menu/:day  — update a single day's menu
// @access Admin
router.put('/:day', protect, adminOnly, async (req, res) => {
  try {
    const { breakfast, lunch, dinner } = req.body;
    const day = req.params.day;

    const updated = await WeeklyMenu.findOneAndUpdate(
      { day },
      { day, breakfast, lunch, dinner },
      { new: true, upsert: true, runValidators: true }
    );

    // Fetch the updated full weekly schedule to return to the frontend
    const allMenu = await WeeklyMenu.find().sort({ _id: 1 });
    const menuObj = {};
    allMenu.forEach(m => {
      menuObj[m.day] = {
        breakfast: m.breakfast,
        lunch: m.lunch,
        dinner: m.dinner
      };
    });

    res.json({ success: true, message: `${day} menu updated successfully`, updated, menu: menuObj });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route  PUT /api/menu — bulk update entire weekly timetable
// @access Admin
router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const { schedule } = req.body;
    if (!schedule || typeof schedule !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid schedule payload' });
    }

    const updatedDays = [];
    for (const [day, meals] of Object.entries(schedule)) {
      if (['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(day)) {
        const item = await WeeklyMenu.findOneAndUpdate(
          { day },
          { day, breakfast: meals.breakfast || '', lunch: meals.lunch || '', dinner: meals.dinner || '' },
          { new: true, upsert: true }
        );
        updatedDays.push(item);
      }
    }

    const allMenu = await WeeklyMenu.find().sort({ _id: 1 });
    const menuObj = {};
    allMenu.forEach(m => {
      menuObj[m.day] = {
        breakfast: m.breakfast,
        lunch: m.lunch,
        dinner: m.dinner
      };
    });

    res.json({ success: true, message: 'Weekly schedule updated successfully', menu: menuObj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
