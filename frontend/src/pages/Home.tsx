import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Plus, Minus, ChevronDown, ChevronUp, CheckCircle2, Clock, ArrowRight, ArrowLeft, ShieldCheck, Utensils, Leaf, MapPin, Zap, HelpCircle, MessageCircle, Search, SlidersHorizontal, ChevronLeft, ChevronRight, UtensilsCrossed, CalendarDays, Wallet, Sunrise, Sun, Moon, RotateCcw, Sparkles, Play, X, Gift, ShoppingCart, ShoppingBag, Crosshair, ChefHat, Users, TrendingUp, Award, ArrowUp, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLocationContext, POPULAR_LOCATIONS } from '../contexts/LocationContext';
import { plansAPI, menuAPI, dishesAPI, feedbackAPI } from '../services/api';
import HowBitezWorks from '../components/HowBitezWorks';
import MessPlansSection from '../components/MessPlansSection';
import TodaysMessMenu from '../components/TodaysMessMenu';
import VideoFeedbackSection from '../components/VideoFeedbackSection';

// Animated counter hook
const useCountUp = (end: number, duration: number = 2000) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !hasStarted) setHasStarted(true); },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;
    let start = 0;
    const inc = end / (duration / 16);
    const timer = setInterval(() => {
      start += inc;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [hasStarted, end, duration]);

  return { count, ref };
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { hasActiveSub } = useAuth();
  const { addToCart, items: cartItems, updateQuantity, totalItems, totalAmount } = useCart();
  const freeDeliveryThreshold = 250;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - (totalAmount || 0));
  const [selectedCategory, setSelectedCategory] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [foodSort, setFoodSort] = useState<'popular' | 'rating' | 'price_low' | 'price_high'>('popular');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqCategory, setFaqCategory] = useState<string>('all');
  const [faqSearch, setFaqSearch] = useState<string>('');
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [heroMode, setHeroMode] = useState<'mess' | 'instant'>('mess');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Live Interactive Campus Meal Studio
  const getInitialSlot = (): 'lunch' | 'snacks' | 'dinner' | 'latenight' => {
    const hr = new Date().getHours();
    if (hr >= 6 && hr < 15) return 'lunch';
    if (hr >= 15 && hr < 19) return 'snacks';
    if (hr >= 19 && hr < 22) return 'dinner';
    return 'latenight';
  };

  const [activeSlot, setActiveSlot] = useState<'lunch' | 'snacks' | 'dinner' | 'latenight'>(getInitialSlot());
  const [selectedHostel, setSelectedHostel] = useState<string>('Hostel Block A');
  const [liveTickerIndex, setLiveTickerIndex] = useState(0);
  const [planBillingCycle, setPlanBillingCycle] = useState<'monthly' | 'weekly'>('monthly');

  // Hero Location Search State
  const { selectedLocation, setSelectedLocation, detectingGPS, detectGPSLocation } = useLocationContext();
  const [heroLocationInput, setHeroLocationInput] = useState(selectedLocation?.name || 'Hostel Block A');
  const [showHeroLocationDropdown, setShowHeroLocationDropdown] = useState(false);
  const heroDropdownRef = useRef<HTMLDivElement>(null);

  // Student & Resident Reviews Scroll Ref & Controls
  const reviewsScrollRef = useRef<HTMLDivElement>(null);
  const scrollReviews = (direction: 'left' | 'right') => {
    if (reviewsScrollRef.current) {
      const scrollAmount = 380;
      reviewsScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    if (selectedLocation?.name) {
      setHeroLocationInput(selectedLocation.name);
    }
  }, [selectedLocation]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (heroDropdownRef.current && !heroDropdownRef.current.contains(e.target as Node)) {
        setShowHeroLocationDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const heroFilteredLocations = POPULAR_LOCATIONS.filter((loc) => {
    if (!heroLocationInput.trim()) return true;
    const q = heroLocationInput.toLowerCase();
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.area.toLowerCase().includes(q) ||
      loc.city.toLowerCase().includes(q)
    );
  });

  const handleHeroGPS = async () => {
    const detected = await detectGPSLocation();
    if (detected) {
      setHeroLocationInput(detected.name);
      setShowHeroLocationDropdown(false);
    }
  };

  const handleHeroLocationSubmit = () => {
    setShowHeroLocationDropdown(false);
    const match = POPULAR_LOCATIONS.find((l) =>
      l.name.toLowerCase().includes(heroLocationInput.toLowerCase()) ||
      l.area.toLowerCase().includes(heroLocationInput.toLowerCase())
    );
    if (match) {
      setSelectedLocation(match);
    }
    navigate('/menu');
  };

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [lunchboxMode, setLunchboxMode] = useState<'tiffin' | 'platter'>('tiffin');
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && videoRef.current) {
        videoRef.current.play().catch(() => { });
        setIsVideoPlaying(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsVideoPlaying(true);
      } else {
        videoRef.current.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  const experienceCarouselRef = useRef<HTMLDivElement>(null);
  const scrollExperienceCarousel = (direction: 'left' | 'right') => {
    if (experienceCarouselRef.current) {
      const amount = direction === 'left' ? -280 : 280;
      experienceCarouselRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const experienceDishes = [
    {
      id: 'exp-pizza',
      title: 'Margherita Pizza',
      subtitle: 'Classic Italian Pizza',
      price: 199,
      image: '/dish-pizza.png',
      isVeg: true,
      restaurant: 'Bitez Italian Kitchen',
    },
    {
      id: 'exp-pasta',
      title: 'Creamy Pasta',
      subtitle: 'With Mushroom',
      price: 149,
      image: '/dish-pasta.png',
      isVeg: true,
      restaurant: 'Bitez Italian Kitchen',
    },
    {
      id: 'exp-burger',
      title: 'Classic Burger',
      subtitle: 'Beef & Cheese',
      price: 129,
      image: '/dish-burger.png',
      isVeg: false,
      restaurant: 'Bitez Burger Joint',
    },
    {
      id: 'exp-salad',
      title: 'Fresh Salad',
      subtitle: 'Healthy & Tasty',
      price: 119,
      image: '/dish-salad.png',
      isVeg: true,
      restaurant: 'Bitez Green Bowl',
    },
  ];

  const mealSlots = {
    lunch: {
      id: 'lunch' as const,
      label: 'Lunch',
      time: '12:30–2:30 PM',
      icon: '☀️',
      headline: 'Authentic homestyle lunch, hot to your room.',
      dishName: 'Royal Homestyle Thali',
      badge: 'Packed in 3-Tier Insulated Tiffin',
      tag: 'Chef Special',
      price: '₹89',
      messOffer: 'From ₹40 in Mess Plan',
      image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=700',
      items: ['4 Phulka Rotis', 'Shahi Paneer', 'Dal Tadka', 'Jeera Rice', 'Salad & Achar'],
      eta: '12:30 PM & 1:30 PM slots',
      calories: '620 kcal • Balanced Diet',
    },
    snacks: {
      id: 'snacks' as const,
      label: 'Evening Snacks',
      time: '5:00–7:00 PM',
      icon: '🌆',
      headline: 'Post-lecture street food & hot chai combos.',
      dishName: 'Paneer Kathi Roll & Chai',
      badge: 'Freshly Rolled & Crisp',
      tag: 'Campus Bestseller',
      price: '₹69',
      messOffer: 'Add to plan for ₹35',
      image: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=700',
      items: ['Smoky Paneer Roll', 'Hot Masala Chai', 'Crispy Potato Fries'],
      eta: '15–20 Mins Delivery',
      calories: '450 kcal • Fresh & Crisp',
    },
    dinner: {
      id: 'dinner' as const,
      label: 'Dinner',
      time: '7:30–9:30 PM',
      icon: '🌙',
      headline: 'Warm, comforting dinner after a long study day.',
      dishName: 'Deluxe Homestyle Dinner Thali',
      badge: 'Zero Soda • 100% Homestyle',
      tag: 'Daily Mess Choice',
      price: '₹99',
      messOffer: 'From ₹40 in Mess Plan',
      image: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=700',
      items: ['4 Butter Phulkas', 'Kadhai Paneer', 'Yellow Dal Fry', 'Basmati Rice', 'Gulab Jamun'],
      eta: '7:30 PM & 8:30 PM slots',
      calories: '580 kcal • Light & Digestible',
    },
    latenight: {
      id: 'latenight' as const,
      label: 'Late Night Cravings',
      time: '10:00 PM–2:00 AM',
      icon: '🦉',
      headline: 'Midnight exam fuel delivered right to your floor.',
      dishName: 'Double Egg Roll & Cheesy Maggi',
      badge: 'Active Till 2:00 AM',
      tag: 'Midnight Rush',
      price: '₹79',
      messOffer: 'Instant Delivery Active',
      image: 'https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=700',
      items: ['Double Egg Chicken/Veg Roll', 'Cheesy Butter Maggi', 'Chilled Cold Drink'],
      eta: '20 Mins Express to Hostel',
      calories: '510 kcal • Hot & Cheesy',
    },
  };

  const campusHostels = [
    { name: 'Hostel Block A', time: '18m', rider: 'Rider nearby' },
    { name: 'Hostel Block B', time: '15m', rider: '2 riders active' },
    { name: 'Girls Hostel', time: '20m', rider: 'Doorstep safe' },
    { name: 'City Tech PG', time: '22m', rider: 'Express delivery' },
  ];

  const liveCampusFeed = [
    { text: 'Ankit from Block B subscribed to Monthly Lunch+Dinner (₹2,399)', time: '2 mins ago', icon: '🎉' },
    { text: 'Priya paused Dinner for Friday • +₹60 credited to Bitez Wallet', time: '5 mins ago', icon: '💰' },
    { text: 'Rohan ordered Royal Paneer Thali for room 304', time: '8 mins ago', icon: '🛵' },
    { text: 'Kitchen batch #4 packed hot & fresh for lunch slot 1', time: '12 mins ago', icon: '🍲' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTickerIndex((prev) => (prev + 1) % liveCampusFeed.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleHeroMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const homeCategoryScrollRef = useRef<HTMLDivElement>(null);

  const scrollHomeCategories = (direction: 'left' | 'right') => {
    if (homeCategoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      homeCategoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Categories specifically for "Hungry? Order Now" section matching 3D circular design
  const hungryCategories = [
    { name: 'All Dishes', icon: '🔥', image: '/categories/all.png', cat: '' },
    { name: 'Burgers', icon: '🍔', image: '/categories/burgers.png', cat: 'burgers' },
    { name: 'Rolls', icon: '🌯', image: '/categories/rolls.png', cat: 'rolls' },
    { name: 'Chowmein', icon: '🍜', image: '/categories/chinese.png', cat: 'chowmein' },
    { name: 'Momos', icon: '🥟', image: '/categories/momos.png', cat: 'momos' },
    { name: 'Fries', icon: '🍟', image: '/categories/fries.png', cat: 'fries' },
    { name: 'Pizza', icon: '🍕', image: '/categories/pizza.png', cat: 'pizza' },
    { name: 'Biryani', icon: '🥘', image: '/categories/biryani.png', cat: 'biryani' },
    { name: 'Thali', icon: '🍛', image: '/categories/thali.png', cat: 'thali' },
    { name: 'South Indian', icon: '🫔', image: '/categories/south-indian.png', cat: 'south_indian' },
    { name: 'Curries & Breads', icon: '🍲', image: '/categories/curries.png', cat: 'curries' },
    { name: 'Combos & Meals', icon: '🍱', image: '/categories/thali.png', cat: 'combos' },
    { name: 'Fitness & Healthy', icon: '🥗', image: '/categories/healthy.png', cat: 'healthy' },
    { name: 'Desserts & Sweets', icon: '🍨', image: '/categories/desserts.png', cat: 'desserts' },
    { name: 'Shakes & Coolers', icon: '🥤', image: '/categories/beverages.png', cat: 'beverages' },
  ];

  // Visual Food Categories (Sub-Hero 3D Circular Cards)
  const visualCategoryScrollRef = useRef<HTMLDivElement>(null);
  const scrollVisualCategories = (direction: 'left' | 'right') => {
    if (visualCategoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      visualCategoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const visualFoodCategories = [
    { name: 'Daily Thali', tag: 'Ghar Ka Khana', image: '/categories/thali.png', path: '/mess' },
    { name: 'Biryani', tag: 'Dum Special', image: '/categories/biryani.png', cat: 'biryani' },
    { name: 'Rolls & Wraps', tag: 'Kathi & Egg', image: '/categories/rolls.png', cat: 'rolls' },
    { name: 'Burgers', tag: 'Cheesy & Crispy', image: '/categories/burgers.png', cat: 'burgers' },
    { name: 'Chowmein', tag: 'Desi Chinese', image: '/categories/chinese.png', cat: 'chowmein' },
    { name: 'Momos', tag: 'Steamed & Fried', image: '/categories/momos.png', cat: 'momos' },
    { name: 'Pizza', tag: 'Cheesy Loaded', image: '/categories/pizza.png', cat: 'pizza' },
    { name: 'South Indian', tag: 'Dosa & Idli', image: '/categories/south-indian.png', cat: 'south_indian' },
    { name: 'Curries & Roti', tag: 'Rich Gravy', image: '/categories/curries.png', cat: 'curries' },
    { name: 'Healthy & Diet', tag: 'Low Calorie', image: '/categories/healthy.png', cat: 'healthy' },
    { name: 'Crispy Fries', tag: 'Hot Snacks', image: '/categories/fries.png', cat: 'fries' },
    { name: 'Desserts', tag: 'Sweet Cravings', image: '/categories/desserts.png', cat: 'desserts' },
    { name: 'Shakes & Coolers', tag: 'Chilled Drinks', image: '/categories/beverages.png', cat: 'beverages' },
  ];

  // ── DYNAMIC LIVE STATE FROM BACKEND API ──────────────────
  const [messPlans, setMessPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [todaysMenu, setTodaysMenu] = useState<any>(null);
  const [foodItems, setFoodItems] = useState<any[]>([]);
  const [loadingDishes, setLoadingDishes] = useState(true);
  const [mealTimings, setMealTimings] = useState<any>(null);

  // Mess Plans Carousel / Slider State
  const messPlansRef = useRef<HTMLDivElement>(null);
  const [canScrollPlansLeft, setCanScrollPlansLeft] = useState(false);
  const [canScrollPlansRight, setCanScrollPlansRight] = useState(true);
  const [activePlanIndex, setActivePlanIndex] = useState(0);

  const scrollMessPlans = (direction: 'left' | 'right') => {
    if (messPlansRef.current) {
      const scrollAmount = 350;
      messPlansRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleMessPlansScroll = () => {
    if (messPlansRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = messPlansRef.current;
      setCanScrollPlansLeft(scrollLeft > 15);
      setCanScrollPlansRight(scrollLeft < scrollWidth - clientWidth - 15);
      const cardWidth = 330;
      const index = Math.round(scrollLeft / cardWidth);
      setActivePlanIndex(Math.min(Math.max(index, 0), messPlans.length - 1));
    }
  };

  // Thali Cards Slider State
  const thaliSliderRef = useRef<HTMLDivElement>(null);
  const [canScrollThaliLeft, setCanScrollThaliLeft] = useState(false);
  const [canScrollThaliRight, setCanScrollThaliRight] = useState(true);

  const scrollThali = (direction: 'left' | 'right') => {
    if (thaliSliderRef.current) {
      const scrollAmount = 290;
      thaliSliderRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleThaliScroll = () => {
    if (thaliSliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = thaliSliderRef.current;
      setCanScrollThaliLeft(scrollLeft > 15);
      setCanScrollThaliRight(scrollLeft < scrollWidth - clientWidth - 15);
    }
  };

  // Dynamic Daily Homestyle Thalis purely from Backend API
  const [thaliItems, setThaliItems] = useState<any[]>([]);
  const [loadingThalis, setLoadingThalis] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const loadBackendThalis = async () => {
      try {
        setLoadingThalis(true);
        const res = await dishesAPI.getThalis();
        if (isMounted && res?.success && Array.isArray(res.thalis) && res.thalis.length > 0) {
          setThaliItems(res.thalis);
        }
      } catch (err) {
        console.warn('Backend thalis fetch notice:', err);
      } finally {
        if (isMounted) setLoadingThalis(false);
      }
    };
    loadBackendThalis();
    return () => { isMounted = false; };
  }, []);

  const getPlanVisuals = (name: string, isPopular: boolean) => {
    const lower = (name || '').toLowerCase();
    if (isPopular) {
      return {
        badge: 'Most Loved',
        badgeBg: 'bg-[#B91C1C] text-white font-bold',
        cardBorder: 'border-2 border-[#B91C1C] shadow-lg shadow-red-900/10',
        cardBg: 'bg-white',
        emoji: '🍱',
        gradientHeader: 'from-red-600 to-amber-600',
        accentColor: 'text-[#B91C1C]',
        btnBg: 'bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold shadow-[0_4px_0_0_#7f1d1d] active:translate-y-1 active:shadow-none',
        perks: 'Best value for 2 full meals daily'
      };
    }
    if (lower.includes('trial')) {
      return {
        badge: 'Trial Pass',
        badgeBg: 'bg-amber-500 text-white font-bold shadow-xs',
        cardBorder: 'border border-amber-200 hover:border-amber-400 shadow-sm hover:shadow-lg',
        cardBg: 'bg-white',
        emoji: '🍱',
        gradientHeader: 'from-amber-500 to-amber-600',
        accentColor: 'text-amber-800',
        btnBg: 'bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md shadow-amber-500/20',
        perks: 'Test meal quality before monthly commitment'
      };
    }
    if (lower.includes('premium')) {
      return {
        badge: 'All-Inclusive',
        badgeBg: 'bg-amber-500 text-white font-extrabold shadow-xs',
        cardBorder: 'border border-amber-200 hover:border-amber-400 shadow-sm hover:shadow-lg',
        cardBg: 'bg-white',
        emoji: '🍱',
        gradientHeader: 'from-amber-500 to-amber-600',
        accentColor: 'text-amber-800',
        btnBg: 'bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md shadow-amber-500/20',
        perks: 'Breakfast, lunch and dinner included'
      };
    }
    return {
      badge: 'Single Meal',
      badgeBg: 'bg-amber-500 text-white font-semibold',
      cardBorder: 'border border-stone-200 hover:border-stone-400 shadow-sm hover:shadow-lg',
      cardBg: 'bg-white',
      emoji: '🍱',
      gradientHeader: 'from-amber-500 to-amber-600',
      accentColor: 'text-amber-800',
      btnBg: 'bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md shadow-amber-500/20',
      perks: '1 nutritious meal daily'
    };
  };

  const getPerMealPrice = (monthlyPrice: number, mealsStr: string) => {
    const mealsPerDay = parseInt(mealsStr) || 2;
    const totalMeals = mealsPerDay * 30;
    return Math.max(5, Math.round(monthlyPrice / totalMeals));
  };

  useEffect(() => {
    // 1. Fetch live plans
    plansAPI.getAll().then((data: any) => {
      if (data?.plans && data.plans.length > 0) {
        const activePlans = data.plans.filter((p: any) => p.isActive !== false);
        const formatted = activePlans.map((p: any) => ({
          id: p._id || p.id,
          name: p.name,
          meals: `${p.mealsPerDay || 1} Meal${(p.mealsPerDay || 1) > 1 ? 's' : ''}/Day`,
          duration: 'Monthly',
          price: p.monthlyPrice,
          popular: !!p.isPopular,
          features: (p.features && p.features.length > 0) ? p.features : [
            `${p.mealsPerDay || 1} Daily Meal${(p.mealsPerDay || 1) > 1 ? 's' : ''}`,
            'Fresh Homestyle Food',
            'Doorstep Campus Delivery',
            'Pause & Skip Facility'
          ]
        }));
        setMessPlans(formatted);
      }
    }).catch((e: any) => console.error('Error fetching plans:', e))
      .finally(() => setLoadingPlans(false));

    // 2. Fetch live today's rotating menu & meal timings
    menuAPI.getToday().then((data: any) => {
      if (data) {
        setTodaysMenu(data.menu || {
          breakfast: data.breakfast?.items || data.breakfast,
          lunch: data.lunch?.items || data.lunch,
          dinner: data.dinner?.items || data.dinner
        });
      }
    }).catch((e: any) => console.error('Error fetching today menu:', e));

    menuAPI.getMealTimings?.().then((res: any) => {
      if (res?.timings) setMealTimings(res.timings);
    }).catch(() => { });

    // 3. Fetch live dishes
    dishesAPI.getAll().then((data: any) => {
      if (data?.dishes && data.dishes.length > 0) {
        setFoodItems(data.dishes);
      }
    }).catch((e: any) => console.error('Error fetching food items:', e))
      .finally(() => setLoadingDishes(false));

    // 4. Fetch live subscriber feedback / reviews from backend
    feedbackAPI.getReviews().then((data: any) => {
      if (data?.reviews && Array.isArray(data.reviews) && data.reviews.length > 0) {
        setLiveReviews(data.reviews);
      }
    }).catch((e: any) => console.error('Error fetching reviews:', e));
  }, []);

  const [liveReviews, setLiveReviews] = useState<any[]>([
    {
      name: 'Rahul Sharma',
      role: 'Student, Tagore Hostel (Block A)',
      rating: 5,
      text: 'Food tastes genuinely homestyle. Non-oily dal and soft rotis delivered on time at the hostel gate every afternoon without fail.',
      avatar: 'RS',
      tag: 'Campus 2-Meal Pass',
      campus: 'North Campus'
    },
    {
      name: 'Priya Mukherjee',
      role: 'PG Resident, Sector 4',
      rating: 5,
      text: 'Being able to skip meals before 10 AM without losing money has made this very practical during busy exam and travel schedules.',
      avatar: 'PM',
      tag: 'Verified Daily Subscriber',
      campus: 'Sector 4 PG'
    },
    {
      name: 'Amit Verma',
      role: 'Working Professional, Chas',
      rating: 5,
      text: 'Fresh meal plans that fit right around my office hours. Healthy, consistent, and saves hours of grocery and cooking everyday.',
      avatar: 'AV',
      tag: 'Executive Lunch Pass',
      campus: 'Tech Park'
    },
    {
      name: 'Sneha Sengupta',
      role: 'Student, Sarojini Girls Hostel',
      rating: 5,
      text: 'Hot food delivered right to our hostel desk. Low oil and balanced spices keep me energetic for long study sessions.',
      avatar: 'SS',
      tag: 'Healthy Diet Thali',
      campus: 'South Campus'
    },
    {
      name: 'Rohan Mehra',
      role: 'Bachelor & Software Developer',
      rating: 5,
      text: 'Tiffin quality is unmatched compared to local dabbas. Clean steel containers, warm rotis, and the wallet credit on skips is awesome.',
      avatar: 'RM',
      tag: 'Bachelor Dinner Pack',
      campus: 'Metro Residency'
    },
    {
      name: 'Sunita Sharma',
      role: 'Family Subscriber, City Centre',
      rating: 5,
      text: 'Wholesome, home-cooked food my entire family relies on. Delivered fresh, hot, and hygienic every single evening.',
      avatar: 'SS',
      tag: 'Family 4-Box Plan',
      campus: 'Green Park'
    },
    {
      name: 'Ananya Sen',
      role: 'Medical Student, Ramanujan Block',
      rating: 5,
      text: 'Irregular hospital shift hours made cooking impossible. Bitez lunch and dinner schedules keep my nutrition on track.',
      avatar: 'AS',
      tag: 'Medical Scholar Pass',
      campus: 'Ramanujan Hostel'
    },
    {
      name: 'Devansh Rajput',
      role: 'PG Resident & Aspirant',
      rating: 5,
      text: 'Affordable daily tiffin delivered near my PG — no mess, no hassle. Taste is consistently like mummy ke haath ka khana.',
      avatar: 'DR',
      tag: 'Daily Mess Subscriber',
      campus: 'Coaching Hub'
    },
    {
      name: 'Tanvi Joshi',
      role: 'BIT Mesra Extension, Block C',
      rating: 5,
      text: 'Sunday royal feasts and hot gulab jamuns feel just like home. Insulated stainless packaging keeps the food steaming hot.',
      avatar: 'TJ',
      tag: 'Semester Pass Holder',
      campus: 'BIT Mesra'
    },
    {
      name: 'Dr. Alok Kumar',
      role: 'Faculty Quarters, Medical College',
      rating: 5,
      text: 'Light, zero soda khana. As a physician I appreciate how low oil and hygienic the dal, vegetables and phulkas are.',
      avatar: 'AK',
      tag: 'Faculty Lunch Pass',
      campus: 'Medical Campus'
    },
    {
      name: 'Vikrant Rao',
      role: 'Civil Service Aspirant, Chas Hub',
      rating: 5,
      text: 'Cooking used to take 2 hours daily. Now I get piping hot lunch and dinner right on time, giving me complete focus for prep.',
      avatar: 'VR',
      tag: 'Full Day 2-Meal Pass',
      campus: 'Aspirants Hub'
    },
    {
      name: 'Megha Trivedi',
      role: 'Hostel 7, Engineering Campus',
      rating: 5,
      text: 'Customer support on WhatsApp is super quick. Paused my meals during semester break with 1 tap and got 100% wallet refund.',
      avatar: 'MT',
      tag: 'Verified Student Pass',
      campus: 'Engineering Hostel'
    }
  ]);

  const halfReviews = Math.ceil(liveReviews.length / 2);
  const reviewsRow1 = liveReviews.slice(0, halfReviews);
  const reviewsRow2 = liveReviews.slice(halfReviews);
  const reviews = liveReviews;

  const faqs = [
    {
      id: 0,
      category: 'mess',
      tag: 'Mess Subscription',
      icon: 'mess',
      q: 'How does the mess subscription work?',
      a: 'Choose between Basic (1 meal/day), Standard (2 meals/day), or Premium (3 meals/day) monthly plans. Complete your payment online, and freshly cooked, hygienic home-style food is delivered right to your hostel or doorstep on your chosen daily schedule.',
      tip: 'You can customize your delivery time slots for lunch (12:00–1:30 PM) and dinner (7:30–9:00 PM).'
    },
    {
      id: 1,
      category: 'mess',
      tag: 'Skip Flexibility',
      icon: 'skip',
      q: 'Can I skip an upcoming meal if I am eating out?',
      a: 'Yes. You can skip any scheduled lunch or dinner directly from your dashboard before the daily cutoff time (10:00 AM for Lunch, 5:00 PM for Dinner). The credited amount is immediately retained in your account wallet.',
      tip: 'Skips are credited 100% to your wallet with zero meal deduction.'
    },
    {
      id: 2,
      category: 'mess',
      tag: 'Pause Anytime',
      icon: 'pause',
      q: 'Can I pause my subscription during exams or vacation?',
      a: 'Yes. When traveling home or on college break, you can pause your plan with a single tap in the dashboard. Your subscription validity automatically extends by the exact number of paused days.',
      tip: 'Pause anytime without penalties or extra fees.'
    },
    {
      id: 3,
      category: 'delivery',
      tag: 'Instant vs Mess',
      icon: 'delivery',
      q: 'How are instant orders and mess plans different?',
      a: 'Mess plans are scheduled recurring daily home-cooked thalis with balanced nutrition (roti, sabji, dal, rice). Instant orders are on-demand meals from our kitchen menu (burgers, rolls, biryani, pizzas) delivered fresh and hot in 20–25 minutes.',
      tip: 'Both mess deliveries and instant orders are managed from the same student account.'
    },
    {
      id: 4,
      category: 'delivery',
      tag: 'Coverage Area',
      icon: 'coverage',
      q: 'How do I check delivery availability in my area?',
      a: 'Use the live location pin in the top navigation bar or enter your address/pincode at checkout. We actively cover all major residential sectors, society complexes, and coaching hubs.',
      tip: 'Free delivery on all mess subscriptions and instant orders above ₹199.'
    },
    {
      id: 5,
      category: 'payments',
      tag: 'Payments & Refunds',
      icon: 'payments',
      q: 'Which payment methods are accepted?',
      a: 'We accept all secure payment methods: UPI (Google Pay, PhonePe, Paytm, BHIM), Credit & Debit cards, Net Banking, and Bitez Wallet. Cash on Delivery (COD) is also available for instant orders.',
      tip: 'Secure transactions with instant wallet refunds.'
    },
  ];

  const faqCategories = [
    { id: 'all', label: 'All Questions', count: 6 },
    { id: 'mess', label: 'Mess & Subscriptions', count: 3 },
    { id: 'delivery', label: 'Delivery & Coverage', count: 2 },
    { id: 'payments', label: 'Payments & Skips', count: 1 },
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = faqCategory === 'all' || faq.category === faqCategory;
    const matchesSearch = faqSearch.trim() === '' ||
      faq.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.a.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.tag.toLowerCase().includes(faqSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredFoodItems = foodItems
    .filter(item => {
      const matchesCategory = !selectedCategory || item.category === selectedCategory;
      const matchesVeg = !vegOnly || item.isVeg;
      return matchesCategory && matchesVeg;
    })
    .sort((a, b) => {
      if (foodSort === 'rating') return b.rating - a.rating;
      if (foodSort === 'price_low') return a.price - b.price;
      if (foodSort === 'price_high') return b.price - a.price;
      return 0; // default 'popular' preserves curated list order
    });
  const getCartQuantity = (itemId: string) => { const cartItem = cartItems.find(item => item.id === itemId); return cartItem ? cartItem.quantity : 0; };
  const handleAddToCart = (item: any) => addToCart({ id: item.id, name: item.name, price: item.price, image: item.image, restaurant: item.restaurant, isVeg: item.isVeg });

  return (
    <div className="min-h-screen">
      {/* =========================================================================
          HERO SECTION - FULL-SCREEN CLEAR VIDEO HERO
          ========================================================================= */}
      <section id="top" className="relative isolate overflow-hidden bg-stone-950 scroll-mt-20 select-none">

        {/* FULLSCREEN VIDEO CONTAINER */}
        <div className="relative flex items-center justify-center overflow-hidden min-h-[85vh] sm:min-h-[92vh]">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[max(122svh,59.5vw)] w-[max(130vw,177.78svh)] -translate-x-1/2 -translate-y-1/2 object-cover opacity-100"
          >
            <source src="/bitez-food-delivery-animation.mp4" type="video/mp4" />
            <source src="/hero-animated-delivery.mp4" type="video/mp4" />
            <source src="/messoka-video.mp4" type="video/mp4" />
          </video>

          {/* LIGHT CINEMATIC TINT FOR 100% CLEAR VIDEO VISIBILITY */}
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[0px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />



          {/* CENTERED CLEAN CONTENT OVERLAY */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 sm:pt-28 pb-16 max-w-4xl mx-auto">

            {/* BRAND STATUS BADGE */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 shadow-md text-xs sm:text-sm font-medium text-stone-200 mb-5"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Daily tiffin subscription • 20–25 minute instant food</span>
            </motion.div>

            {/* HEADLINE */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight mb-4 text-center drop-shadow-md"
            >
              Ghar jaisa tiffin, roz. <br />
              <span className="text-amber-300">
                Instant delivery in 20 minutes.
              </span>
            </motion.h1>

            {/* SUBTITLE */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="text-white/90 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto mb-7 tracking-wide font-normal drop-shadow"
            >
              For Students, Working Professionals, Families &amp; Bachelors: Homestyle thalis from ₹40/meal with 100% skip refund <span className="text-amber-300 font-semibold">OR</span> freshly cooked instant meals delivered hot in 20 mins.
            </motion.p>

            {/* LOCATION SEARCH BAR IN HERO */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="w-full max-w-xl mx-auto mb-7 relative z-30"
            >
              <div className="relative flex items-center bg-white/95 backdrop-blur-xl p-1.5 sm:p-2 rounded-full shadow-2xl border border-white/60 focus-within:ring-2 focus-within:ring-red-400 transition-all">
                {/* Map Pin */}
                <div className="pl-3 sm:pl-4 pr-1.5 flex items-center text-[#B91C1C]">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                </div>

                {/* Location input */}
                <input
                  type="text"
                  value={heroLocationInput}
                  onChange={(e) => {
                    setHeroLocationInput(e.target.value);
                    setShowHeroLocationDropdown(true);
                  }}
                  onFocus={() => setShowHeroLocationDropdown(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleHeroLocationSubmit();
                  }}
                  placeholder="Enter your hostel, office, society, or area..."
                  className="flex-1 bg-transparent border-none text-stone-900 placeholder-stone-400 text-xs sm:text-sm font-semibold outline-none min-w-0 pr-2"
                />

                {/* GPS Locate Me Button */}
                <button
                  onClick={handleHeroGPS}
                  disabled={detectingGPS}
                  type="button"
                  className="hidden xs:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-900 text-[11px] font-bold transition-all cursor-pointer mr-1.5 shrink-0"
                  title="Detect GPS Location"
                >
                  <Crosshair className={`w-3.5 h-3.5 text-[#B91C1C] ${detectingGPS ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">{detectingGPS ? 'Locating...' : 'Locate Me'}</span>
                </button>

                {/* Find Food Button */}
                <button
                  onClick={handleHeroLocationSubmit}
                  type="button"
                  className="rounded-full bg-[#B91C1C] hover:bg-[#991B1B] px-3.5 sm:px-4 py-2 font-bold text-white text-xs shadow-md active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Find Food</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Autocomplete Dropdown */}
              {showHeroLocationDropdown && (
                <div
                  ref={heroDropdownRef}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-stone-200/90 py-2 z-40 max-h-64 overflow-y-auto text-left animate-scale-in"
                >
                  <div className="px-4 py-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-wider flex items-center justify-between border-b border-stone-100">
                    <span>Delivery Locations</span>
                    <button
                      onClick={() => setShowHeroLocationDropdown(false)}
                      className="text-stone-400 hover:text-stone-700 text-xs font-normal cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {heroFilteredLocations.slice(0, 5).map((loc) => (
                    <div
                      key={loc.id}
                      onClick={() => {
                        setSelectedLocation(loc);
                        setHeroLocationInput(loc.name);
                        setShowHeroLocationDropdown(false);
                      }}
                      className="px-4 py-2 hover:bg-red-50/70 cursor-pointer flex items-center justify-between transition-colors border-b border-stone-50 last:border-none"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center text-[#B91C1C] shrink-0">
                          <MapPin className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-stone-800 truncate">{loc.name}</p>
                          <p className="text-[11px] text-stone-500 truncate">{loc.area}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                        {loc.eta}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Popular Campus Quick Chips */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 text-xs">
                <span className="text-white/80 font-medium text-[11px] mr-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" /> Popular:
                </span>
                {['Sector 4', 'City Centre', 'Hostel Block A', 'Chas', 'Co-working Hub'].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => {
                      const match = POPULAR_LOCATIONS.find((l) => l.name.includes(chip));
                      if (match) setSelectedLocation(match);
                      setHeroLocationInput(chip);
                    }}
                    className="px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/60 text-white/90 hover:text-white border border-white/20 text-[11px] font-medium backdrop-blur-md transition-all cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* ACTION BUTTONS: TIFFIN SERVICE + INSTANT FOOD */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto mb-2"
            >
              <button
                onClick={() => navigate('/mess#pricing')}
                className="w-full sm:w-auto rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] px-7 sm:px-8 py-3.5 sm:py-4 font-semibold text-white text-sm sm:text-base shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <UtensilsCrossed className="w-4 h-4 text-white" />
                <span>Daily tiffin plans</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('food-delivery');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    navigate('/menu');
                  }
                }}
                className="w-full sm:w-auto rounded-xl bg-amber-500 hover:bg-amber-600 px-7 sm:px-8 py-3.5 sm:py-4 font-semibold text-white text-sm sm:text-base shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <Zap className="w-4 h-4 text-white fill-white" />
                <span>Order instant food</span>
              </button>
            </motion.div>

            {/* TRUST STRIP BELOW CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-6 text-xs text-white/80"
            >
              <span className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <strong className="text-white">4.8/5</strong> Top rated
              </span>
              <span className="w-px h-3 bg-white/30 hidden sm:block" />
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-300" />
                <strong className="text-white">5,000+</strong> Subscribers
              </span>
              <span className="w-px h-3 bg-white/30 hidden sm:block" />
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <strong className="text-white">20–25 min</strong> Delivery
              </span>
              <span className="w-px h-3 bg-white/30 hidden sm:block" />
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <strong className="text-white">100%</strong> Skip refund
              </span>
            </motion.div>

          </div>

        </div>

      </section>

      {/* =========================================================================
          COLLEGE TRUST MARQUEE STRIP
          ========================================================================= */}
      <div className="bg-white border-y border-stone-200/80 py-3.5 overflow-hidden select-none">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-xs font-medium text-stone-400 whitespace-nowrap pl-6">Active delivery network</p>
        </div>
        <div className="relative">
          <div className="flex gap-10 animate-[marquee_25s_linear_infinite] whitespace-nowrap">
            {['BIT Mesra Extension', 'BCCL Residential Hostels', 'DPS Educational Campus', 'Carmel Educational Zone', 'IIT ISM Student Hub', 'City Tech PG Complexes', 'Aakash Medical Wing', 'BIT Mesra Extension', 'BCCL Residential Hostels', 'DPS Educational Campus', 'Carmel Educational Zone', 'IIT ISM Student Hub', 'City Tech PG Complexes'].map((name, i) => (
              <span key={i} className="text-stone-600 font-medium text-xs sm:text-sm flex items-center gap-2 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* WATCH DEMO MODAL */}
      {showDemoModal && (
        <div
          onClick={() => setShowDemoModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 relative animate-scale-up"
          >
            <button
              onClick={() => setShowDemoModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#B91C1C] flex items-center justify-center mx-auto mb-3 shadow-sm border border-red-100">
                <Play className="w-7 h-7 fill-[#B91C1C] text-[#B91C1C] ml-1" />
              </div>
              <h3 className="font-display text-2xl font-bold text-stone-900">Experience Bitez</h3>
              <p className="text-stone-500 text-xs sm:text-sm mt-1">Homestyle mess subscriptions &amp; 20-min campus delivery</p>
            </div>

            <div className="space-y-3.5 mb-6">
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#B91C1C] text-white flex items-center justify-center shrink-0 font-bold text-xs shadow-xs">
                  01
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Doorstep Hostel Delivery</h4>
                  <p className="text-[11px] text-stone-500">Delivered hot &amp; fresh twice daily in stainless insulated tiffins.</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 font-extrabold text-xs">
                  02
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Instant Wallet Skip Refunds</h4>
                  <p className="text-[11px] text-stone-500">Eating out? Skip upcoming meal before cutoff and get 100% wallet credit.</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 font-extrabold text-xs">
                  03
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Instant 20-Min Kitchen Orders</h4>
                  <p className="text-[11px] text-stone-500">Biryani, Rolls, Maggi, and Burgers on-demand for late-night study cravings.</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setShowDemoModal(false);
                  navigate('/menu');
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs sm:text-sm transition-all text-center cursor-pointer shadow-[0_3px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none"
              >
                Order Food Now
              </button>
              <button
                onClick={() => {
                  setShowDemoModal(false);
                  navigate('/mess');
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs sm:text-sm transition-all text-center cursor-pointer shadow-md shadow-amber-500/20 active:translate-y-0.5"
              >
                Subscribe Mess Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          HOW IT WORKS - COMPACT 3-STEP FLOW (SHARED REUSABLE COMPONENT)
          ========================================================================= */}
      <HowBitezWorks />

      {/* =========================================================================
          SIGNATURE THALIS - HORIZONTAL 3D SLIDER CAROUSEL
          ========================================================================= */}
      <section id="thali-slider" className="py-14 sm:py-20 bg-[#FAF7F2] border-b border-stone-200/60 relative select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header with Left / Right Slider Controls */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-3 shadow-2xs">
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#B91C1C]" />
                <span className="tracking-wider uppercase text-[11px] font-bold">Packed in 3-Tier Insulated Stainless Steel Tiffins</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight leading-[1.15] mb-2.5">
                Daily Homestyle <span className="text-[#B91C1C]">Thalis</span>
              </h2>

              <p className="text-stone-600 text-xs sm:text-base leading-relaxed max-w-xl">
                Wholesome, balanced meals cooked fresh twice daily. Slide through our signature thalis — order instantly or subscribe via monthly mess pass.
              </p>
            </div>

            {/* Slider Arrow Controls */}
            <div className="flex items-center gap-2 self-start md:self-end shrink-0">
              <button
                type="button"
                onClick={() => scrollThali('left')}
                disabled={!canScrollThaliLeft}
                aria-label="Scroll thalis left"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${canScrollThaliLeft
                    ? 'bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md shadow-amber-500/20 active:scale-95'
                    : 'bg-stone-200/70 border border-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollThali('right')}
                disabled={!canScrollThaliRight}
                aria-label="Scroll thalis right"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${canScrollThaliRight
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white shadow-md active:scale-95'
                    : 'bg-stone-200/70 border border-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Scroll Track */}
          {loadingThalis && thaliItems.length === 0 ? (
            <div className="flex gap-5 sm:gap-6 overflow-x-auto pb-6 pt-3 px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {[1, 2, 3, 4].map((sk) => (
                <div
                  key={sk}
                  className="w-[260px] sm:w-[280px] lg:w-[295px] shrink-0 rounded-[1.75rem] p-3 bg-white border-2 border-stone-200 border-b-[5px] border-b-stone-300 shadow-md animate-pulse space-y-3"
                >
                  <div className="h-56 sm:h-64 bg-stone-200/80 rounded-2xl w-full"></div>
                  <div className="h-5 bg-stone-200 rounded w-3/4"></div>
                  <div className="h-10 bg-amber-50 rounded-xl"></div>
                  <div className="h-8 bg-stone-100 rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={thaliSliderRef}
              onScroll={handleThaliScroll}
              className="flex gap-5 sm:gap-6 overflow-x-auto pb-6 pt-3 px-1 snap-x snap-mandatory scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {thaliItems.map((thali) => {
                const qty = getCartQuantity(thali.id || thali._id);
                const itemsList = Array.isArray(thali.items)
                  ? thali.items.join(' • ')
                  : (thali.items || thali.description || 'Homestyle student thali cooked fresh');

                return (
                  <motion.div
                    key={thali.id || thali._id}
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 350, damping: 22 }}
                    className="w-[260px] sm:w-[280px] lg:w-[295px] shrink-0 snap-start relative rounded-[1.75rem] p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-300 bg-white border-2 border-stone-200 border-b-[5px] border-b-stone-300 shadow-lg hover:border-amber-400 hover:border-b-amber-500 hover:shadow-2xl group"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Top: Big Running Video Banner */}
                    <div>
                      {/* Big Video Showcase */}
                      <div className="relative h-56 sm:h-64 w-full rounded-2xl overflow-hidden bg-stone-900 mb-2.5 shadow-inner">
                        <video
                          autoPlay
                          muted
                          loop
                          playsInline
                          poster={thali.image || '/categories/thali.png'}
                          className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-106 transition-transform duration-500"
                        >
                          <source src={thali.video || '/food-prep-loop.mp4'} type="video/mp4" />
                        </video>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

                        {/* Veg Indicator & Live Pulse */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
                          <div className={`w-4 h-4 rounded border bg-white/95 flex items-center justify-center shadow-xs ${thali.isVeg !== false ? 'border-emerald-600' : 'border-red-600'}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${thali.isVeg !== false ? 'bg-emerald-600' : 'bg-red-600'}`} />
                          </div>
                          <span className="bg-red-600/95 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm uppercase tracking-wider backdrop-blur-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                            Live
                          </span>
                        </div>

                        {/* Tag Ribbon */}
                        <span className={`absolute top-2.5 right-2.5 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-md uppercase tracking-wider ${thali.tagBg || 'bg-[#B91C1C] text-white'}`}>
                          {thali.tag || 'Homestyle'}
                        </span>

                        {/* Prep Time & Calories Overlay */}
                        <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between text-[10px] font-medium text-white pointer-events-none">
                          <span className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full flex items-center gap-1 border border-white/10 font-mono text-[9px]">
                            <Clock className="w-2.5 h-2.5 text-amber-300" />
                            <span>{thali.prepTime || '20m'}</span>
                          </span>
                          <span className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10 text-[9px]">
                            {thali.calories || '550 kcal'}
                          </span>
                        </div>
                      </div>

                      {/* Compact Title & Rating (Chota & Clean) */}
                      <div className="flex items-start justify-between gap-1.5 mb-0.5 px-1">
                        <h3 className="font-display text-sm sm:text-base font-bold text-stone-900 tracking-tight leading-snug truncate">
                          {thali.name}
                        </h3>
                        <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-stone-100 text-stone-800 text-[10px] font-bold shrink-0">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{thali.rating || 4.8}</span>
                        </div>
                      </div>

                      {/* Single Line Items List (Chota) */}
                      <p className="text-[11px] text-stone-500 font-medium truncate mb-2 px-1">
                        {itemsList}
                      </p>
                    </div>

                    {/* Pricing & Add to Cart (Compact Strip) */}
                    <div className="pt-2 border-t border-stone-100 px-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline gap-1">
                            <span className="font-display text-lg sm:text-xl font-black text-stone-900 tabular-nums">
                              ₹{thali.price}
                            </span>
                            {thali.originalPrice && (
                              <span className="text-[10px] text-stone-400 line-through tabular-nums">
                                ₹{thali.originalPrice}
                              </span>
                            )}
                          </div>
                          <span className="inline-block text-[9px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200/80 px-1.5 py-0.5 rounded-full leading-none">
                            {thali.messOffer || 'From ₹40 in Mess Plan'}
                          </span>
                        </div>

                        {/* Add Button / Counter */}
                        {qty === 0 ? (
                          <button
                            onClick={() => handleAddToCart(thali)}
                            className="px-3.5 py-1.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs transition-all flex items-center gap-1 cursor-pointer shadow-[0_2.5px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none"
                          >
                            <span>Add</span>
                            <Plus className="w-3 h-3" />
                          </button>
                        ) : (
                          <div className="flex items-center bg-[#B91C1C] text-white rounded-full px-2 py-1 gap-1.5 shadow-sm">
                            <button
                              onClick={() => updateQuantity(thali.id || thali._id, qty - 1)}
                              className="w-4 h-4 rounded-full hover:bg-white/20 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                            >
                              <Minus className="w-2.5 h-2.5" />
                            </button>
                            <span className="font-bold text-xs w-3 text-center tabular-nums">{qty}</span>
                            <button
                              onClick={() => updateQuantity(thali.id || thali._id, qty + 1)}
                              className="w-4 h-4 rounded-full hover:bg-white/20 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                            >
                              <Plus className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Bottom Trust & Timetable Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-6 p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <p className="text-xs text-stone-600 font-medium">
                <strong className="text-stone-900 font-bold">100% Homestyle Hygiene:</strong> Stainless steel insulated packaging maintains warmth up to 3 hours.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/timetable"
                className="text-xs font-bold text-[#B91C1C] hover:text-[#991B1B] flex items-center gap-1.5 transition-colors"
              >
                <span>View 7-Day Timetable</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          INSTANT ORDER - FOOD DELIVERY
          ========================================================================= */}
      <section id="food-delivery" className="relative py-12 sm:py-16 lg:py-20 bg-[#FAF7F2] border-b border-stone-200/60">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* 1. SECTION HEADER */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-3.5 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
              <span className="tracking-wider uppercase text-[11px] font-bold">Express Campus Delivery in 20–25 Mins</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-stone-900 tracking-tight leading-[1.1] mb-3">
              Instant Kitchen Orders
            </h2>

            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Freshly prepared hot meals, biryanis, rolls, burgers, and snacks delivered to your hostel doorstep in minutes.
            </p>
          </div>

          {/* 2. CATEGORY BAR */}
          <div className="relative mb-10 bg-white rounded-3xl p-4 sm:p-6 border border-stone-200/80 shadow-xs">
            {/* Strip Sub-header */}
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Menu Categories
              </span>

              {/* Scroll controls */}
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollHomeCategories('left')}
                  className="w-8 h-8 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:text-[#B91C1C] hover:border-stone-300 transition-colors cursor-pointer shadow-xs"
                  aria-label="Scroll left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollHomeCategories('right')}
                  className="w-8 h-8 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:text-[#B91C1C] hover:border-stone-300 transition-colors cursor-pointer shadow-xs"
                  aria-label="Scroll right"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Horizontal Scrolling Circular Category Cards */}
            <div className="relative">
              <div
                ref={homeCategoryScrollRef}
                className="flex items-start gap-3 sm:gap-5 overflow-x-auto scroll-smooth py-1 px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {hungryCategories.map((c) => {
                  const isActive = (!selectedCategory && c.cat === '') || selectedCategory === c.cat;
                  return (
                    <motion.button
                      key={c.cat || 'all'}
                      onClick={() => setSelectedCategory(c.cat)}
                      whileHover={{ y: -3, scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="group flex flex-col items-center flex-shrink-0 cursor-pointer transition-colors outline-none select-none"
                      style={{ minWidth: '72px', maxWidth: '96px' }}
                    >
                      {/* Circular Card */}
                      <div
                        className={`w-15 h-15 sm:w-16 sm:h-16 rounded-2xl bg-white flex items-center justify-center transition-all ${isActive
                          ? 'border-2 border-[#B91C1C] shadow-md bg-red-50/50 scale-105 ring-2 ring-red-600/20'
                          : 'border border-stone-200 hover:border-stone-400'
                          }`}
                      >
                        <img
                          src={c.image}
                          alt={c.name}
                          className="w-9 h-9 sm:w-10 sm:h-10 object-contain pointer-events-none"
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.style.display = 'none';
                            const fallback = target.nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = 'block';
                          }}
                        />
                        <span className="hidden text-2xl pointer-events-none">
                          {c.icon}
                        </span>
                      </div>

                      {/* Category Label Underneath */}
                      <div className="mt-2 text-center w-full">
                        <span
                          className={`block text-xs tracking-tight transition-colors leading-tight ${isActive
                            ? 'font-bold text-[#B91C1C]'
                            : 'font-medium text-stone-700 group-hover:text-stone-900'
                            }`}
                        >
                          {c.name}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Sub-bar with Item Count, Veg Filter, and Link to Full Menu */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-3 border-t border-stone-200 text-xs">
              <span className="text-stone-500 font-normal">
                Showing <strong className="text-stone-900 font-bold">{filteredFoodItems.length}</strong> dishes in{' '}
                <span className="text-[#B91C1C] font-bold">
                  {hungryCategories.find(c => c.cat === selectedCategory)?.name || 'All Dishes'}
                </span>
              </span>

              <div className="flex items-center gap-3">
                {/* Veg Only Toggle */}
                <button
                  onClick={() => setVegOnly(!vegOnly)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${vegOnly
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                    }`}
                >
                  <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${vegOnly ? 'border-white bg-emerald-600' : 'border-emerald-600 bg-white'}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${vegOnly ? 'bg-white' : 'bg-emerald-600'}`} />
                  </div>
                  <span>Veg Only</span>
                </button>

                {/* View Full Menu link */}
                <Link
                  to={selectedCategory ? `/menu?category=${selectedCategory}` : '/menu'}
                  className="inline-flex items-center gap-1 text-stone-800 hover:text-[#B91C1C] font-semibold transition-colors"
                >
                  <span>Full Menu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>

          {/* 3. RESPONSIVE FOOD GRID */}
          {filteredFoodItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 max-w-md mx-auto mb-10">
              <h4 className="font-display font-bold text-stone-900 text-lg mb-1">No items found</h4>
              <p className="text-stone-500 text-xs mb-4">No matching dishes with current filters.</p>
              <button
                onClick={() => { setSelectedCategory(''); setVegOnly(false); }}
                className="px-5 py-2.5 rounded-full bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[440px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 mb-12">
              {(selectedCategory ? filteredFoodItems : filteredFoodItems.slice(0, 8)).map(item => {
                const qty = getCartQuantity(item.id);
                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -6, boxShadow: "0 20px 35px -10px rgba(0, 0, 0, 0.08)" }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className="bg-white rounded-3xl p-3.5 sm:p-4 border border-stone-200/80 hover:border-red-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between group"
                  >
                    {/* Top Content & Image */}
                    <div>
                      {/* Image Box */}
                      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-stone-100 mb-3.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover select-none group-hover:scale-106 transition-transform duration-500"
                          loading="lazy"
                        />

                        {/* Top Badges */}
                        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none">
                          {/* Veg / Non-Veg Icon */}
                          <div className={`w-4.5 h-4.5 rounded border bg-white/95 flex items-center justify-center shadow-xs ${item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                            }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                          </div>

                          {/* Tag or Discount */}
                          {item.tag ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold shadow-xs">
                              {item.tag}
                            </span>
                          ) : item.originalPrice ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold shadow-xs">
                              {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                            </span>
                          ) : null}
                        </div>

                        {/* Prep Time */}
                        <div className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium text-stone-700 flex items-center gap-1 shadow-xs">
                          <Clock className="w-2.5 h-2.5 text-stone-500" />
                          <span>{item.prepTime || '20m'}</span>
                        </div>
                      </div>

                      {/* Category & Kitchen */}
                      <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1">
                        <span className="uppercase tracking-wider text-[10px] font-bold text-stone-400">
                          {item.category.replace('_', ' ')}
                        </span>
                        <span className="truncate max-w-[120px] text-stone-600 font-medium">
                          {item.restaurant}
                        </span>
                      </div>

                      {/* Name */}
                      <h3 className="font-display font-bold text-stone-900 text-base mb-1.5 line-clamp-1">
                        {item.name}
                      </h3>

                      {/* Rating */}
                      <div className="flex items-center gap-1.5 mb-3.5">
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 text-stone-800 text-[11px] font-bold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{item.rating}</span>
                        </div>
                        <span className="text-[11px] text-stone-400 font-normal">
                          ({item.reviewsCount || '150+'})
                        </span>
                      </div>
                    </div>

                    {/* Bottom Price & Add to Cart */}
                    <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-xl font-bold text-stone-900 tabular-nums">
                          ₹{item.price}
                        </span>
                        {item.originalPrice && (
                          <span className="text-xs text-stone-400 line-through tabular-nums">
                            ₹{item.originalPrice}
                          </span>
                        )}
                      </div>

                      {qty === 0 ? (
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="px-4 py-1.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_3px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none"
                        >
                          <span>Add</span>
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="flex items-center bg-[#B91C1C] text-white rounded-full px-2 py-1 gap-1.5 shadow-sm">
                          <button
                            onClick={() => updateQuantity(item.id, qty - 1)}
                            className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-xs w-4 text-center tabular-nums">{qty}</span>
                          <button
                            onClick={() => updateQuantity(item.id, qty + 1)}
                            className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* 4. "SEE MORE" BUTTON */}
          <div className="flex flex-col items-center justify-center text-center">
            <Link
              to="/menu"
              id="hungry-see-more-btn"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-amber-500 hover:bg-amber-400 text-white font-extrabold text-sm transition-all shadow-[0_4px_0_0_#b45309] active:translate-y-1 active:shadow-none cursor-pointer group"
            >
              <span>Explore Full Instant Menu</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

        </div>
      </section>

      {/* =========================================================================
          MESS PLANS - SHARED REUSABLE COMPONENT
          ========================================================================= */}
      <MessPlansSection id="mess-plans" />

      {/* =========================================================================
          TODAY'S MESS MENU - SHARED REUSABLE COMPONENT
          ========================================================================= */}
      <TodaysMessMenu menuData={todaysMenu} mealTimings={mealTimings} />



      {/* =========================================================================
          WHY CHOOSE US - VALUE PROPOSITIONS
          ========================================================================= */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#FAF7F2] border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-3.5 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span className="tracking-wider uppercase text-[11px] font-bold">Why Bitez</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-stone-900 mb-3 tracking-tight">
              Why People Choose Bitez
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Designed for daily convenience, pocket-friendly nutrition, and complete schedule flexibility.
            </p>
          </div>
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              {
                icon: <UtensilsCrossed className="w-5 h-5 text-[#B91C1C]" />,
                iconBg: 'bg-red-50 border-red-100 text-[#B91C1C]',
                title: 'Homestyle Taste',
                desc: 'Nutritious, non-oily food prepared daily with whole wheat rotis, fresh vegetables, and hygienic standards.',
                badge: '100% Homestyle',
                badgeStyle: 'bg-red-50 text-[#B91C1C] border-red-200'
              },
              {
                icon: <Clock className="w-5 h-5 text-amber-800" />,
                iconBg: 'bg-amber-50 border-amber-100 text-amber-800',
                title: 'Punctual Delivery',
                desc: 'Fixed Breakfast, Lunch and Dinner delivery windows straight to your doorstep, hostel, or office.',
                badge: '3 Daily Slots',
                badgeStyle: 'bg-amber-500 text-white font-bold'
              },
              {
                icon: <Wallet className="w-5 h-5 text-emerald-700" />,
                iconBg: 'bg-emerald-50 border-emerald-100 text-emerald-700',
                title: 'Pocket Friendly',
                desc: 'Economical meal subscriptions starting at ₹40/meal with transparent pricing and no extra delivery fees.',
                badge: 'From ₹40/meal',
                badgeStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200'
              },
              {
                icon: <CalendarDays className="w-5 h-5 text-amber-800" />,
                iconBg: 'bg-amber-50 border-amber-100 text-amber-800',
                title: 'Skips & Pauses',
                desc: 'Skip any meal before cutoff for a 100% wallet credit, or pause your subscription anytime with zero penalty.',
                badge: 'Zero Penalty',
                badgeStyle: 'bg-amber-500 text-white font-bold'
              }
            ].map((item, i) => (
              <div
                key={i}
                className="rounded-3xl p-7 bg-white hover:bg-white border border-stone-200/80 hover:border-amber-300 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl border shadow-xs flex items-center justify-center mb-5 group-hover:scale-105 transition-transform ${item.iconBg}`}>
                    {item.icon}
                  </div>
                  <h3 className="font-display font-bold text-stone-900 text-lg mb-2">{item.title}</h3>
                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-5">{item.desc}</p>
                </div>
                <div>
                  <span className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full border shadow-2xs ${item.badgeStyle}`}>
                    {item.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          3D COMPARISON TABLE — BITEZ VS ZOMATO VS CANTEENS / LOCAL MESS
          ========================================================================= */}
      <section className="py-14 sm:py-20 bg-white border-b border-stone-200/60 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 border border-red-200/80 text-[#B91C1C] text-xs font-semibold mb-3.5 shadow-2xs">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="tracking-wider uppercase text-[11px] font-bold">Why Bitez Wins</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-stone-900 tracking-tight mb-3">
              Bitez vs <span className="text-[#B91C1C]">The Rest</span>
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              See why 5,000+ daily subscribers choose Bitez over daily restaurant orders and unhygienic local mess food.
            </p>
          </div>

          {/* 3D Perspective Table Card */}
          <div
            style={{ perspective: '1200px' }}
            className="w-full"
          >
            <div
              className="w-full overflow-x-auto rounded-3xl"
              style={{ transform: 'rotateX(2deg)', transformOrigin: 'center top', boxShadow: '0 40px 80px -20px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)' }}
            >
              <table className="w-full min-w-[600px] border-collapse rounded-3xl overflow-hidden text-sm">
                {/* Header */}
                <thead>
                  <tr>
                    <th className="bg-stone-900 text-left px-6 py-5 text-stone-400 text-xs font-bold uppercase tracking-widest w-[220px]">
                      Feature
                    </th>
                    <th className="bg-[#B91C1C] px-6 py-5 text-center relative">
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="bg-amber-400 text-stone-900 text-[10px] font-black px-3 py-1 rounded-full whitespace-nowrap shadow-lg">
                          ⭐ BEST CHOICE
                        </span>
                      </div>
                      <p className="text-white font-black text-lg mt-2">Bitez</p>
                      <p className="text-red-200 text-[11px] font-medium">Campus Mess App</p>
                    </th>
                    <th className="bg-stone-800 px-6 py-5 text-center">
                      <p className="text-white font-bold text-base">Zomato / Swiggy</p>
                      <p className="text-stone-400 text-[11px] font-medium">Food Delivery App</p>
                    </th>
                    <th className="bg-stone-700 px-6 py-5 text-center rounded-tr-3xl">
                      <p className="text-white font-bold text-base">College Canteen</p>
                      <p className="text-stone-400 text-[11px] font-medium">On-Campus Mess</p>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: '💰 Cost per Meal', bitez: '~₹40–55', zomato: '₹120–250+', canteen: '₹60–90', bitezWins: true },
                    { feature: '🏠 Delivery to Hostel Gate', bitez: '✅ Always', zomato: '✅ Paid', canteen: '❌ Self-pickup', bitezWins: true },
                    { feature: '🍲 Homestyle Food Quality', bitez: '✅ Chef-made', zomato: '⚠️ Varies', canteen: '⚠️ Oily/bland', bitezWins: true },
                    { feature: '⏭️ Skip Meal Refund', bitez: '✅ 100% Wallet', zomato: '❌ No', canteen: '❌ No', bitezWins: true },
                    { feature: '⏸️ Pause Subscription', bitez: '✅ Anytime', zomato: '❌ N/A', canteen: '❌ No', bitezWins: true },
                    { feature: '🌙 Late Night Orders', bitez: '✅ Till 2 AM', zomato: '✅ Available', canteen: '❌ Closed', bitezWins: false },
                    { feature: '📋 Weekly Rotating Menu', bitez: '✅ 7-day plan', zomato: '❌ Varies', canteen: '⚠️ Partial', bitezWins: true },
                    { feature: '📱 Mobile App Tracking', bitez: '✅ Dashboard', zomato: '✅ Full app', canteen: '❌ None', bitezWins: false },
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-stone-50' : 'bg-white'}>
                      <td className="px-6 py-4 font-semibold text-stone-700 text-xs sm:text-sm border-r border-stone-200">
                        {row.feature}
                      </td>
                      <td className={`px-6 py-4 text-center font-bold text-sm border-r border-red-100 ${row.bitezWins ? 'bg-red-50/60 text-[#B91C1C]' : 'text-stone-700'}`}>
                        {row.bitez}
                      </td>
                      <td className="px-6 py-4 text-center text-stone-500 text-sm border-r border-stone-100">
                        {row.zomato}
                      </td>
                      <td className="px-6 py-4 text-center text-stone-500 text-sm">
                        {row.canteen}
                      </td>
                    </tr>
                  ))}
                  {/* Final CTA Row */}
                  <tr className="bg-stone-900">
                    <td className="px-6 py-5 text-stone-400 text-xs font-bold uppercase tracking-widest rounded-bl-3xl">
                      Your Choice
                    </td>
                    <td className="px-6 py-5 text-center bg-[#B91C1C]/90">
                      <button
                        onClick={() => navigate('/mess')}
                        className="inline-flex items-center gap-2 bg-white text-[#B91C1C] font-black text-xs px-5 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all cursor-pointer hover:scale-105 active:scale-95"
                      >
                        <span>Start Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td className="px-6 py-5 text-center text-stone-500 text-xs">
                      ₹200+ per meal
                    </td>
                    <td className="px-6 py-5 text-center text-stone-500 text-xs rounded-br-3xl">
                      Self-serve only
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          KITCHEN TRANSPARENCY — TRUST BUILDER
          ========================================================================= */}
      <section className="py-12 sm:py-16 bg-[#FAF7F2] border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-4 shadow-2xs">
                <ChefHat className="w-3.5 h-3.5 text-[#B91C1C]" />
                <span className="tracking-wider uppercase text-[11px] font-bold">Our Kitchen</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-4 tracking-tight leading-tight">
                Cooked Fresh, <br />
                <span className="text-[#B91C1C]">Every Single Day</span>
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
                No frozen food. No preservatives. Our home chefs cook fresh every morning using whole ingredients — just like your mom's kitchen.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { emoji: '🌅', label: 'Breakfast Prep', time: '6:30 AM', color: 'bg-amber-50 border-amber-200' },
                  { emoji: '☀️', label: 'Lunch Batch', time: '11:00 AM', color: 'bg-red-50 border-red-200' },
                  { emoji: '🌙', label: 'Dinner Batch', time: '5:30 PM', color: 'bg-stone-50 border-stone-200' },
                  { emoji: '✅', label: 'FSSAI Certified', time: 'Reg. #12345', color: 'bg-emerald-50 border-emerald-200' },
                ].map((item, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${item.color} flex items-center gap-3`}>
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <p className="text-xs font-bold text-stone-800">{item.label}</p>
                      <p className="text-[11px] text-stone-500 font-medium">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/mess')}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold rounded-full text-sm transition-all shadow-[0_4px_0_0_#7f1d1d] active:translate-y-1 active:shadow-none cursor-pointer"
              >
                <span>Subscribe to Fresh Meals</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right: 3D Kitchen Visual Cards */}
            <div className="relative" style={{ perspective: '800px' }}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { emoji: '👩‍🍳', title: 'Home Chefs', desc: 'Trained & verified local cooks', bg: 'bg-[#B91C1C]', text: 'text-white' },
                  { emoji: '🥘', title: 'Fresh Ingredients', desc: 'Daily market purchase, no freezing', bg: 'bg-amber-500', text: 'text-white' },
                  { emoji: '🧊', title: 'Insulated Tiffins', desc: 'Hot food guaranteed at delivery', bg: 'bg-stone-900', text: 'text-white' },
                  { emoji: '📋', title: 'FSSAI Compliant', desc: 'Registered kitchen & hygiene audit', bg: 'bg-emerald-600', text: 'text-white' },
                ].map((card, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ rotateY: i % 2 === 0 ? 5 : -5, rotateX: -3, scale: 1.03, z: 20 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className={`${card.bg} ${card.text} rounded-3xl p-6 flex flex-col gap-3 cursor-pointer shadow-xl`}
                  >
                    <span className="text-4xl">{card.emoji}</span>
                    <div>
                      <h4 className="font-display font-bold text-sm mb-0.5">{card.title}</h4>
                      <p className="text-xs opacity-80 leading-relaxed">{card.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl px-4 py-3 shadow-xl border border-stone-200 flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#B91C1C]" />
                <div>
                  <p className="text-xs font-black text-stone-900">127 Meals</p>
                  <p className="text-[10px] text-stone-500">Cooked today</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          REFERRAL CTA — VIRAL LOOP
          ========================================================================= */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-stone-900 via-[#1a0a0a] to-[#B91C1C]/30 border-b border-stone-200/60 overflow-hidden relative">
        {/* BG decorative circles */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-[#B91C1C]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-4">
              <Gift className="w-3.5 h-3.5" />
              <span className="tracking-wider uppercase text-[11px] font-bold">Refer & Earn</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
              Share Bitez, <span className="text-amber-400">Get Free Meals</span>
            </h2>
            <p className="text-white/70 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
              Refer a friend to Bitez — when they subscribe, you both get <strong className="text-amber-400">1 FREE meal</strong> added to your wallet. No limit on referrals! 🎉
            </p>
          </div>

          {/* 3D Referral Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[
              { step: '01', emoji: '📲', title: 'Share Your Link', desc: 'Share your unique referral code with friends via WhatsApp or Instagram' },
              { step: '02', emoji: '👨‍🎓', title: 'Friend Subscribes', desc: 'Your friend signs up and subscribes to any Bitez mess plan' },
              { step: '03', emoji: '🍱', title: 'You Both Eat Free', desc: 'Bo=th of you get 1 free meal credited to your Bitez wallet instantly' },
            ].map((item, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="relative bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 text-center"
              >
                <div className="w-10 h-10 rounded-full bg-[#B91C1C] text-white font-black text-sm flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-900/40">
                  {item.step}
                </div>
                <div className="text-3xl mb-2">{item.emoji}</div>
                <h4 className="font-display font-bold text-white text-sm mb-1.5">{item.title}</h4>
                <p className="text-white/60 text-xs leading-relaxed">{item.desc}</p>
                {i < 2 && (
                  <div className="hidden sm:block absolute top-1/2 -right-4 text-amber-400 text-xl font-black z-10">→</div>
                )}
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => navigate('/refer')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 hover:bg-amber-400 text-white font-black rounded-full text-sm transition-all shadow-[0_5px_0_0_#b45309] active:translate-y-1 active:shadow-none cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>Start Referring Now</span>
            </button>
            <span className="text-white/50 text-xs">or</span>
            <a
              href="https://wa.me/919876543210?text=Hey! Check out Bitez for affordable campus meals 🍱"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-full text-sm transition-all cursor-pointer shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================================
          DELIVERY AREA CHECKER
          ========================================================================= */}
      <section className="py-12 sm:py-16 bg-white border-b border-stone-200/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-3.5 shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-[#B91C1C]" />
            <span className="tracking-wider uppercase text-[11px] font-bold">Coverage Checker</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-3">Check Delivery Near You</h2>
          <p className="text-stone-600 mb-6 text-sm">Verify active delivery in your campus, hostel, coaching, or residence</p>
          <div className="bg-[#FAF7F2] rounded-3xl p-5 sm:p-7 border border-stone-200/80 shadow-md">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
              <input
                type="text"
                placeholder="Enter your hostel, college, or area"
                className="flex-1 w-full px-5 py-3 border border-stone-200 rounded-full focus:ring-2 focus:ring-amber-200/70 focus:border-amber-400 text-sm outline-none bg-white font-medium"
              />
              <button className="w-full sm:w-auto px-7 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm rounded-full transition-all whitespace-nowrap cursor-pointer shadow-[0_3px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none">
                Check Area
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          VIDEO FEEDBACK & REVIEWS
          ========================================================================= */}
      <VideoFeedbackSection id="video-feedback" />

      {/* =========================================================================
          TRUSTED BY SUBSCRIBERS EVERYWHERE — CONTINUOUS INFINITE SCROLLER
          ========================================================================= */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#FAF7F2] border-b border-stone-200/60 overflow-hidden relative select-none">
        
        {/* Left & Right Gradient Fade Masks */}
        <div className="absolute inset-y-0 left-0 w-16 sm:w-36 bg-gradient-to-r from-[#FAF7F2] via-[#FAF7F2]/90 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-36 bg-gradient-to-l from-[#FAF7F2] via-[#FAF7F2]/90 to-transparent z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-14 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/90 text-amber-900 text-xs font-bold mb-3.5 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
            <span className="tracking-wider uppercase text-[11px] font-black">⭐ 4.9/5 RATED • 5,000+ DAILY MEALS SERVED</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black text-stone-900 tracking-tight mb-4">
            Trusted by Subscribers <span className="text-[#B91C1C]">Everywhere.</span>
          </h2>

          <p className="text-stone-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto font-medium mb-6">
            Hear from college hostellers, medical scholars, working professionals, and families having hot homestyle meals delivered daily.
          </p>

          {/* Trust Highlights Badges Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-bold">
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-stone-800 shadow-2xs flex items-center gap-1.5">
              <span>🍱</span> 5,000+ Active Mess Passes
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-stone-800 shadow-2xs flex items-center gap-1.5">
              <span>⏱️</span> 98.4% On-Time Delivery
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-stone-800 shadow-2xs flex items-center gap-1.5">
              <span>💸</span> 100% Skip Wallet Refund
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-stone-800 shadow-2xs flex items-center gap-1.5">
              <span>✨</span> Zero Soda &amp; Light Oil
            </span>
          </div>
        </div>

        {/* TRACK 1: Moving Smoothly to the Left */}
        <div className="relative w-full overflow-hidden mb-5 sm:mb-6">
          <div className="flex gap-5 sm:gap-6 animate-marquee py-2 hover:[animation-play-state:paused]">
            {[...reviewsRow1, ...reviewsRow1].map((review, i) => (
              <div
                key={`r1-${i}`}
                className="w-[300px] sm:w-[350px] md:w-[380px] shrink-0 bg-white rounded-3xl p-5 sm:p-6 border-2 border-stone-200 border-b-[5px] border-b-stone-300 hover:border-amber-400 hover:border-b-amber-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, starIdx) => (
                        <Star key={starIdx} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      ))}
                      <span className="text-xs font-black text-stone-900 ml-1">5.0</span>
                    </div>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {review.tag || 'Verified Subscriber'}
                    </span>
                  </div>

                  <p className="text-stone-700 text-xs sm:text-sm mb-4 leading-relaxed line-clamp-3 italic">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-3.5 border-t border-stone-100">
                  <div className="w-9 h-9 bg-gradient-to-tr from-amber-500 to-[#B91C1C] text-white rounded-full flex items-center justify-center text-xs font-black shadow-xs shrink-0">
                    {review.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-stone-900 text-sm truncate">{review.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </div>
                    <span className="block text-[11px] text-stone-500 font-medium truncate">{review.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TRACK 2: Moving Smoothly in Reverse to the Right */}
        <div className="relative w-full overflow-hidden">
          <div className="flex gap-5 sm:gap-6 animate-marquee-reverse py-2 hover:[animation-play-state:paused]">
            {[...reviewsRow2, ...reviewsRow2].map((review, i) => (
              <div
                key={`r2-${i}`}
                className="w-[300px] sm:w-[350px] md:w-[380px] shrink-0 bg-white rounded-3xl p-5 sm:p-6 border-2 border-stone-200 border-b-[5px] border-b-stone-300 hover:border-amber-400 hover:border-b-amber-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, starIdx) => (
                        <Star key={starIdx} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      ))}
                      <span className="text-xs font-black text-stone-900 ml-1">5.0</span>
                    </div>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {review.tag || 'Verified Subscriber'}
                    </span>
                  </div>

                  <p className="text-stone-700 text-xs sm:text-sm mb-4 leading-relaxed line-clamp-3 italic">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-3.5 border-t border-stone-100">
                  <div className="w-9 h-9 bg-gradient-to-tr from-orange-500 to-amber-500 text-white rounded-full flex items-center justify-center text-xs font-black shadow-xs shrink-0">
                    {review.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-stone-900 text-sm truncate">{review.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </div>
                    <span className="block text-[11px] text-stone-500 font-medium truncate">{review.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Pause Hint */}
        <p className="text-center text-xs text-stone-400 font-semibold mt-8 flex items-center justify-center gap-2">
          <span>👈 Hover over any subscriber review to pause scroller 👉</span>
        </p>

      </section>

      {/* =========================================================================
          FREQUENTLY ASKED QUESTIONS
          ========================================================================= */}
      <section id="faqs" className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* LEFT COLUMN: Sticky Header & Live Support Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">

              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-stone-200 text-stone-700 text-xs font-semibold mb-3.5 shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-[#B91C1C]" />
                <span className="tracking-wider uppercase text-[11px] font-bold">Help &amp; Answers</span>
              </div>

              {/* Title */}
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-stone-900 tracking-tight leading-[1.1] mb-4">
                Frequently Asked <br />
                <span>Questions</span>
              </h2>

              <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
                Clear answers about our campus mess passes, meal skipping, cutoff timings, and wallet refunds.
              </p>

              {/* Interactive Help Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-md">
                <div className="flex items-center justify-between mb-3.5">
                  <div>
                    <h4 className="font-display font-bold text-base text-stone-900">Need specific help?</h4>
                    <p className="text-xs text-stone-500">Student support desk is available</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Active
                  </span>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed mb-5">
                  Have a custom plan request or questions regarding your campus delivery? Contact our local support.
                </p>

                <div className="space-y-2.5">
                  <a
                    href="https://wa.me/919876543210"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs sm:text-sm transition-all shadow-[0_3px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Support</span>
                  </a>

                  <Link
                    to="/support"
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-stone-500" />
                    <span>Open Support Page</span>
                  </Link>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Search + Category Filters + Interactive Accordions */}
            <div className="lg:col-span-8">

              {/* Search Bar */}
              <div className="relative mb-5">
                <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search questions (e.g. skip meal, pause plan, cutoff time, refunds...)"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  className="w-full pl-11 pr-10 py-3.5 rounded-full bg-[#FAF7F2]/60 border border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-200/60 outline-none text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 shadow-xs transition-colors"
                />
                {faqSearch && (
                  <button
                    onClick={() => setFaqSearch('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-400 hover:text-stone-600 bg-stone-100 rounded-full w-5 h-5 flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide">
                {faqCategories.map((cat) => {
                  const isActive = faqCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setFaqCategory(cat.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${isActive
                        ? 'bg-amber-500 text-white font-bold shadow-md shadow-amber-500/20'
                        : 'bg-[#FAF7F2] text-stone-700 hover:text-stone-900 border border-stone-200/80 hover:border-amber-300'
                        }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-black/20 text-white' : 'bg-stone-200/70 text-stone-600'}`}>
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Accordion Cards */}
              <div className="space-y-3">
                {filteredFaqs.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 text-center border border-stone-200">
                    <h4 className="font-display font-bold text-stone-800 text-base mb-1">No matching questions found</h4>
                    <p className="text-stone-500 text-xs mb-4">Try searching with a different keyword or reset filters.</p>
                    <button
                      onClick={() => { setFaqSearch(''); setFaqCategory('all'); }}
                      className="px-5 py-2 rounded-full bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] transition-colors cursor-pointer"
                    >
                      Reset Search
                    </button>
                  </div>
                ) : (
                  filteredFaqs.map((faq) => {
                    const isOpen = openFaq === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className={`rounded-2xl transition-all overflow-hidden ${isOpen
                          ? 'bg-white border-2 border-[#B91C1C] shadow-md'
                          : 'bg-white border border-stone-200 hover:border-stone-300 shadow-xs'
                          }`}
                      >
                        <button
                          onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex-1">
                            <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-0.5">
                              {faq.tag}
                            </span>
                            <h3 className={`text-xs sm:text-sm font-bold transition-colors leading-snug ${isOpen ? 'text-[#B91C1C]' : 'text-stone-900'
                              }`}>
                              {faq.q}
                            </h3>
                          </div>

                          <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform flex-shrink-0 ${isOpen
                            ? 'rotate-180 text-[#B91C1C] bg-red-50'
                            : 'text-stone-400 bg-stone-50'
                            }`}>
                            <ChevronDown className="w-4 h-4" />
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.28, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-stone-100 text-xs sm:text-sm text-stone-600 leading-relaxed">
                                <p className="mb-3">
                                  {faq.a}
                                </p>
                                {faq.tip && (
                                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/60 text-xs text-amber-950 font-medium flex items-start gap-2">
                                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                    <span>
                                      <strong className="text-amber-900">Note: </strong>
                                      {faq.tip}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>

            </div>

          </div>
        </div>
      </section>
      {/* =========================================================================
          FLOATING BUTTONS — WHATSAPP + BACK TO TOP
          ========================================================================= */}
      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/919876543210?text=Hi! I want to know more about Bitez mess plans 🍱"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-emerald-500 hover:bg-emerald-400 rounded-full flex items-center justify-center shadow-2xl hover:shadow-emerald-500/40 transition-all cursor-pointer hover:scale-110 active:scale-95"
        title="Chat on WhatsApp"
        style={{ bottom: cartItems.length > 0 ? '5.5rem' : '1.5rem' }}
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>

      {/* Back to Top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed z-50 w-10 h-10 bg-white border border-stone-200 hover:border-[#B91C1C] hover:text-[#B91C1C] text-stone-600 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-colors hover:scale-110 active:scale-95"
            style={{ bottom: cartItems.length > 0 ? '10rem' : '5.5rem', right: '1.5rem' }}
            title="Back to top"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Bottom Quick Cart Bar (Matches /menu design & responsive across mobile & desktop) */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-xl"
          >
            <div className="bg-[#B91C1C] backdrop-blur-xl border border-red-800 text-white rounded-2xl p-3 sm:p-4 shadow-2xl shadow-red-950/40 flex items-center justify-between gap-2 sm:gap-4">
              
              {/* Left cart stats */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative w-9 h-9 sm:w-11 sm:h-11 bg-white text-[#B91C1C] rounded-xl flex items-center justify-center font-black shrink-0 shadow-sm">
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="absolute -top-1 -right-1 bg-amber-400 text-stone-950 text-[10px] sm:text-[11px] font-black w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border-2 border-[#B91C1C]">
                    {totalItems}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] sm:text-xs text-red-100 font-medium truncate">
                    {totalItems} {totalItems === 1 ? 'dish' : 'dishes'} added
                  </div>
                  <div className="font-display text-base sm:text-lg font-black text-white">
                    ₹{totalAmount}
                  </div>
                </div>
              </div>

              {/* Delivery threshold message (hidden on mobile, visible on desktop) */}
              <div className="hidden md:block text-xs text-red-100">
                {remainingForFreeDelivery > 0 ? (
                  <span>Add <strong className="text-amber-300">₹{remainingForFreeDelivery}</strong> for Free Delivery 🚚</span>
                ) : (
                  <span className="text-amber-300 font-bold">🎉 FREE Delivery Unlocked!</span>
                )}
              </div>

              {/* Proceed to Cart Button */}
              <Link
                to="/cart"
                id="view-cart-floating-btn-home"
                className="bg-white hover:bg-stone-100 text-[#B91C1C] font-bold text-xs sm:text-sm px-4 sm:px-6 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 sm:gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
              >
                <span>View Cart</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              </Link>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Home;