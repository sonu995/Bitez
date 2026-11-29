const express = require('express');
const router = express.Router();
const Dish = require('../models/Dish');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/dishes
// @desc    Get all dishes with optional filtering, search, and sorting
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search, vegOnly, sort, availableOnly, inStock } = req.query;
    let dishes = await Dish.find();

    // 1. Category Filter
    if (category && category !== 'all') {
      const catLower = category.toLowerCase().trim();
      dishes = dishes.filter(d => d.category && d.category.toLowerCase() === catLower);
    }

    // 2. Veg / Non-Veg Filter
    if (vegOnly === 'true' || vegOnly === true) {
      dishes = dishes.filter(d => d.isVeg === true);
    } else if (vegOnly === 'false' || vegOnly === false) {
      dishes = dishes.filter(d => d.isVeg === false);
    }

    // 3. Availability Filter
    if (availableOnly === 'true' || inStock === 'true') {
      dishes = dishes.filter(d => d.isAvailable !== false);
    } else if (inStock === 'false') {
      dishes = dishes.filter(d => d.isAvailable === false);
    }

    // 4. Search Query Filter
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      dishes = dishes.filter(d =>
        (d.name && d.name.toLowerCase().includes(q)) ||
        (d.description && d.description.toLowerCase().includes(q)) ||
        (d.category && d.category.toLowerCase().includes(q)) ||
        (Array.isArray(d.ingredients) && d.ingredients.some(ing => ing.toLowerCase().includes(q)))
      );
    }

    // 5. Sorting
    if (sort === 'rating') {
      dishes.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === 'price_low') {
      dishes.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_high') {
      dishes.sort((a, b) => b.price - a.price);
    } else if (sort === 'popular') {
      dishes.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    } else if (sort === 'newest') {
      dishes.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    res.json({ success: true, count: dishes.length, dishes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/dishes/stats
// @desc    Live analytics on store menu (Admin)
// @access  Admin
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const dishes = await Dish.find();
    const total = dishes.length;
    const available = dishes.filter(d => d.isAvailable !== false).length;
    const outOfStock = total - available;
    const vegCount = dishes.filter(d => d.isVeg === true).length;
    const nonVegCount = total - vegCount;
    const avgPrice = total > 0 ? Math.round(dishes.reduce((sum, d) => sum + (Number(d.price) || 0), 0) / total) : 0;

    const categories = {};
    dishes.forEach(d => {
      const cat = d.category || 'other';
      categories[cat] = (categories[cat] || 0) + 1;
    });

    res.json({
      success: true,
      stats: {
        total,
        available,
        outOfStock,
        vegCount,
        nonVegCount,
        avgPrice,
        categories
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DEFAULT SIGNATURE HOMESTYLE THALIS ───────────────────────
const DEFAULT_SIGNATURE_THALIS = [
  {
    id: 'thali-royal-paneer',
    _id: 'thali-royal-paneer',
    name: 'Royal Shahi Paneer Thali',
    category: 'thali',
    tag: 'Bestseller',
    tagBg: 'bg-[#B91C1C] text-white',
    rating: 4.9,
    reviewsCount: '450+',
    price: 109,
    originalPrice: 149,
    messOffer: 'From ₹40 in Mess Plan',
    prepTime: '20-25m',
    slot: 'Lunch & Dinner',
    isVeg: true,
    video: '/food-prep-loop.mp4',
    image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez Central Kitchen',
    items: ['4 Butter Phulkas', 'Shahi Paneer', 'Dal Makhani', 'Jeera Basmati Rice', 'Gulab Jamun'],
    calories: '650 kcal',
    description: 'Special homestyle royal thali with freshly cooked Shahi Paneer and slow-simmered Dal Makhani.',
    isAvailable: true
  },
  {
    id: 'thali-ghar-daily',
    _id: 'thali-ghar-daily',
    name: 'Ghar Ki Homestyle Thali',
    category: 'thali',
    tag: 'Zero Soda',
    tagBg: 'bg-emerald-600 text-white',
    rating: 4.8,
    reviewsCount: '890+',
    price: 79,
    originalPrice: 99,
    messOffer: 'From ₹40 in Mess Plan',
    prepTime: '20m',
    slot: 'Daily Lunch',
    isVeg: true,
    video: '/messoka-video.mp4',
    image: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez Homestyle Kitchen',
    items: ['4 Whole Wheat Rotis', 'Yellow Dal Tadka', 'Seasonal Sukhi Sabzi', 'Steamed Rice', 'Crispy Papad'],
    calories: '520 kcal',
    description: 'Simple, pure ghar jaisa khana cooked with zero soda and zero palm oil for daily eating.',
    isAvailable: true
  },
  {
    id: 'thali-maharaja-deluxe',
    _id: 'thali-maharaja-deluxe',
    name: 'Maharaja Deluxe Feast Thali',
    category: 'thali',
    tag: 'Chef Special',
    tagBg: 'bg-amber-500 text-white font-extrabold',
    rating: 4.9,
    reviewsCount: '320+',
    price: 159,
    originalPrice: 199,
    messOffer: 'From ₹40 in Mess Plan',
    prepTime: '25m',
    slot: 'Weekend Special',
    isVeg: true,
    video: '/food-prep-loop.mp4',
    image: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez Executive Kitchen',
    items: ['4 Multigrain Phulkas', 'Paneer Butter Masala', 'Chole Amritsari', 'Pulao', 'Boondi Raita', 'Rasgulla (2)'],
    calories: '780 kcal',
    description: 'Grand royal banquet thali with rich North Indian delicacies and freshly prepared desserts.',
    isAvailable: true
  },
  {
    id: 'thali-student-mini',
    _id: 'thali-student-mini',
    name: 'Student Pocket Mini Thali',
    category: 'thali',
    tag: 'Best Budget',
    tagBg: 'bg-blue-600 text-white',
    rating: 4.7,
    reviewsCount: '1,200+',
    price: 59,
    originalPrice: 79,
    messOffer: 'Free Delivery for Students',
    prepTime: '15m',
    slot: 'Lunch & Dinner',
    isVeg: true,
    video: '/messoka-video.mp4',
    image: 'https://images.pexels.com/photos/674574/pexels-photo-674574.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez Campus Kitchen',
    items: ['3 Tawa Rotis', 'Dal Fry', 'Aloo Jeera', 'Steamed Rice', 'Pickle & Salad'],
    calories: '480 kcal',
    description: 'Economical, wholesome meal designed specifically for student budgets and everyday hostel needs.',
    isAvailable: true
  },
  {
    id: 'thali-fitness-protein',
    _id: 'thali-fitness-protein',
    name: 'High-Protein Fitness Thali',
    category: 'thali',
    tag: '32g Protein',
    tagBg: 'bg-purple-600 text-white font-black',
    rating: 4.9,
    reviewsCount: '210+',
    price: 139,
    originalPrice: 179,
    messOffer: 'Gym Pass Accepted',
    prepTime: '20m',
    slot: 'Post Workout Meal',
    isVeg: true,
    video: '/food-prep-loop.mp4',
    image: 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez NutriFit Kitchen',
    items: ['3 Multigrain Rotis', 'Grilled Paneer Tikka (150g)', 'Dal Maharani', 'Brown Rice', 'Sprouts & Curd Bowl'],
    calories: '590 kcal',
    description: 'Macro-calculated fitness meal packed with 32g clean protein, complex carbs, and fiber.',
    isAvailable: true
  },
  {
    id: 'thali-south-indian',
    _id: 'thali-south-indian',
    name: 'South Indian Meals Thali',
    category: 'thali',
    tag: 'Authentic',
    tagBg: 'bg-emerald-700 text-white',
    rating: 4.8,
    reviewsCount: '340+',
    price: 89,
    originalPrice: 119,
    messOffer: 'From ₹40 in Mess Plan',
    prepTime: '20m',
    slot: 'Lunch Special',
    isVeg: true,
    video: '/messoka-video.mp4',
    image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez Dakshin Kitchen',
    items: ['2 Malabar Parottas', 'Vegetable Kurma', 'Traditional Sambar', 'Lemon Rice', 'Rasam & Papad'],
    calories: '540 kcal',
    description: 'Flavors of South India featuring authentic coconut kurma, aromatic sambar, and lemon rice.',
    isAvailable: true
  },
  {
    id: 'thali-dal-makhani',
    _id: 'thali-dal-makhani',
    name: 'Amritsari Dal Makhani Thali',
    category: 'thali',
    tag: 'Desi Ghee',
    tagBg: 'bg-orange-600 text-white',
    rating: 4.8,
    reviewsCount: '510+',
    price: 99,
    originalPrice: 139,
    messOffer: 'From ₹40 in Mess Plan',
    prepTime: '20m',
    slot: 'Dinner Favorite',
    isVeg: true,
    video: '/food-prep-loop.mp4',
    image: 'https://images.pexels.com/photos/2474658/pexels-photo-2474658.jpeg?auto=compress&cs=tinysrgb&w=700',
    fallback: '/categories/thali.png',
    restaurant: 'Bitez Punjab Rasoi',
    items: ['3 Tandoori Rotis / Phulkas', 'Slow-cooked Dal Makhani', 'Mix Veg Sukha', 'Jeera Rice', 'Gulab Jamun (1)'],
    calories: '620 kcal',
    description: 'Slow-simmered whole black lentils with fresh cream and desi ghee, served with hot rotis.',
    isAvailable: true
  }
];

// @route   GET /api/dishes/thalis
// @desc    Get all signature Daily Homestyle Thalis from backend database
// @access  Public
router.get('/thalis', async (req, res) => {
  try {
    let thalis = await Dish.find({ category: 'thali' });

    // Seed if empty or incomplete
    if (!thalis || thalis.length < 5) {
      for (const t of DEFAULT_SIGNATURE_THALIS) {
        const exists = await Dish.findOne({ $or: [{ id: t.id }, { name: t.name }] });
        if (!exists) {
          try {
            await Dish.create(t);
          } catch (e) {}
        }
      }
      thalis = await Dish.find({ category: 'thali' });
    }

    const enrichedThalis = (thalis.length > 0 ? thalis : DEFAULT_SIGNATURE_THALIS).map(thali => {
      const match = DEFAULT_SIGNATURE_THALIS.find(d => d.name === thali.name || d.id === thali.id || d.id === thali._id);
      const doc = thali.toObject ? thali.toObject() : thali;
      return {
        id: doc._id || doc.id || match?.id,
        _id: doc._id || doc.id || match?.id,
        name: doc.name || match?.name,
        category: 'thali',
        tag: doc.tag || match?.tag || 'Homestyle',
        tagBg: doc.tagBg || match?.tagBg || 'bg-[#B91C1C] text-white',
        rating: doc.rating || match?.rating || 4.8,
        reviewsCount: doc.reviewsCount || `${doc.reviews || match?.reviews || 250}+`,
        price: doc.price || match?.price || 99,
        originalPrice: doc.originalPrice || match?.originalPrice || (doc.price ? Math.round(doc.price * 1.3) : 139),
        messOffer: doc.messOffer || match?.messOffer || 'From ₹40 in Mess Plan',
        prepTime: doc.prepTime || match?.prepTime || '20-25m',
        slot: doc.slot || match?.slot || 'Lunch & Dinner',
        isVeg: doc.isVeg !== undefined ? doc.isVeg : true,
        video: doc.video || match?.video || '/food-prep-loop.mp4',
        image: doc.image || match?.image || '/categories/thali.png',
        fallback: doc.fallback || match?.fallback || '/categories/thali.png',
        restaurant: doc.restaurant || match?.restaurant || 'Bitez Central Kitchen',
        items: Array.isArray(doc.items) && doc.items.length > 0 ? doc.items : (Array.isArray(doc.ingredients) && doc.ingredients.length > 0 ? doc.ingredients : (match?.items || ['Fresh Phulkas', 'Dal Tadka', 'Seasonal Sabzi', 'Steamed Rice'])),
        calories: doc.calories ? (typeof doc.calories === 'number' ? `${doc.calories} kcal` : doc.calories) : (match?.calories || '550 kcal'),
        description: doc.description || match?.description || 'Daily homestyle freshly cooked meal.'
      };
    });

    res.json({
      success: true,
      count: enrichedThalis.length,
      thalis: enrichedThalis
    });
  } catch (err) {
    console.error('Error in /api/dishes/thalis:', err);
    res.json({
      success: true,
      count: DEFAULT_SIGNATURE_THALIS.length,
      thalis: DEFAULT_SIGNATURE_THALIS
    });
  }
});

// @route   GET /api/dishes/:id
// @desc    Get single dish details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const targetId = req.params.id;
    let dish = await Dish.findById(targetId);
    if (!dish) dish = await Dish.findOne({ id: targetId });
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });
    res.json({ success: true, dish });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/dishes
// @desc    Create new dish (Admin)
// @access  Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const data = { ...req.body };

    // Format ingredients if sent as comma-separated string
    if (typeof data.ingredients === 'string') {
      data.ingredients = data.ingredients.split(',').map(s => s.trim()).filter(Boolean);
    } else if (!Array.isArray(data.ingredients)) {
      data.ingredients = [];
    }

    if (data.isAvailable === undefined) {
      data.isAvailable = true;
    }

    if (data.isVeg === undefined) {
      data.isVeg = true;
    }

    if (!data.image || !data.image.trim()) {
      data.image = 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=600';
    }

    data.price = Number(data.price) || 99;
    if (data.originalPrice) data.originalPrice = Number(data.originalPrice);
    if (data.calories) data.calories = Number(data.calories);

    const dish = await Dish.create(data);
    res.status(201).json({ success: true, dish, message: `Dish "${dish.name}" created successfully!` });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/dishes/:id
// @desc    Update dish (Admin)
// @access  Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const targetId = req.params.id;
    const updateData = { ...req.body };

    if (typeof updateData.ingredients === 'string') {
      updateData.ingredients = updateData.ingredients.split(',').map(s => s.trim()).filter(Boolean);
    }

    if (updateData.price !== undefined) updateData.price = Number(updateData.price);
    if (updateData.originalPrice !== undefined) updateData.originalPrice = Number(updateData.originalPrice);
    if (updateData.calories !== undefined) updateData.calories = Number(updateData.calories);

    let dish = await Dish.findByIdAndUpdate(targetId, updateData, { new: true });
    if (!dish) {
      dish = await Dish.findOneAndUpdate({ id: targetId }, updateData, { new: true });
    }
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });

    res.json({ success: true, dish, message: `Dish "${dish.name}" updated successfully!` });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route   PATCH /api/dishes/:id/toggle-availability
// @desc    Fast 1-click toggle for kitchen In-Stock / Out-of-Stock (Admin)
// @access  Admin
router.patch('/:id/toggle-availability', protect, adminOnly, async (req, res) => {
  try {
    const targetId = req.params.id;
    let dish = await Dish.findById(targetId);
    if (!dish) dish = await Dish.findOne({ id: targetId });
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });

    const newStatus = dish.isAvailable === false ? true : false;
    dish.isAvailable = newStatus;
    await dish.save();

    res.json({
      success: true,
      dish,
      isAvailable: newStatus,
      message: `Dish "${dish.name}" is now marked as ${newStatus ? 'In Stock (Available)' : 'Out of Stock (Sold Out)'}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   DELETE /api/dishes/:id
// @desc    Delete dish (Admin)
// @access  Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const targetId = req.params.id;
    let dish = await Dish.findByIdAndDelete(targetId);
    if (!dish) dish = await Dish.findOneAndDelete({ id: targetId });
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });

    res.json({ success: true, message: `Dish "${dish.name}" deleted successfully from menu.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
