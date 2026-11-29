import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Star,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Plus,
  Tag,
  Sparkles,
  HelpCircle,
  MessageCircle,
  Leaf,
  Utensils,
  UtensilsCrossed,
  Bike,
  MapPin,
  Clock,
  CalendarDays,
  ChefHat,
  RotateCcw,
  HeartHandshake,
  Percent,
  Award,
  ThumbsUp,
  Quote,
  Flame,
  X,
  Check,
  Wallet,
  CreditCard,
  AlertCircle,
  Calendar,
  Users,
  User,
  Edit,
  Sun,
  Moon,
  Coffee,
  Crown,
  TrendingUp,
  RefreshCw,
  Sliders,
  Shield,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Crosshair,
  Zap,
  Phone,
  Mail,
  Send,
  GraduationCap,
  Briefcase,
  Home as HomeIcon,
  SkipForward,
  Bell
} from 'lucide-react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useLocationContext, POPULAR_LOCATIONS } from '../contexts/LocationContext';
import { subscriptionsAPI, plansAPI, menuAPI, ordersAPI, extrasAPI, adminAPI } from '../services/api';
import SkipMealModal from '../components/SkipMealModal';
import OrderExtraModal from '../components/OrderExtraModal';
import MealLoadingScreen from '../components/MealLoadingScreen';
import HowBitezWorks from '../components/HowBitezWorks';
import MessPlansSection from '../components/MessPlansSection';
import TodaysMessMenu from '../components/TodaysMessMenu';

const Subscriptions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshUser } = useAuth();
  const isPlansRoute = location.pathname === '/plans' || location.search.includes('view=plans');
  const wantsPassOnly = location.search.includes('view=pass');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'semester'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [showAllExtras, setShowAllExtras] = useState(false);
  const [dbPlans, setDbPlans] = useState<any[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [dynamicExtras, setDynamicExtras] = useState<any[]>([]);
  const [mealTimings, setMealTimings] = useState<any>(null);

  // User Mess Subscription & Dashboard State:
  // Default to true on /mess and /plans so the full Palmo landing experience is always showcased!
  const [currentSub, setCurrentSub] = useState<any>(null);
  const [subLoading, setSubLoading] = useState(true);
  const [showPlansView, setShowPlansView] = useState(!wantsPassOnly);

  useEffect(() => {
    if (!wantsPassOnly) {
      setShowPlansView(true);
    }
  }, [wantsPassOnly]);

  const [skipModalOpen, setSkipModalOpen] = useState(false);
  const [subActionMsg, setSubActionMsg] = useState('');
  const [pauseLoading, setPauseLoading] = useState(false);
  const [todayMenuData, setTodayMenuData] = useState<any>(null);

  // Hero Location Search State
  const { selectedLocation, setSelectedLocation, detectingGPS, detectGPSLocation } = useLocationContext();
  const [heroLocationInput, setHeroLocationInput] = useState(selectedLocation?.name || 'Hostel Block A');
  const [showHeroLocationDropdown, setShowHeroLocationDropdown] = useState(false);
  const heroDropdownRef = useRef<HTMLDivElement>(null);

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
    const pricingEl = document.getElementById('pricing');
    if (pricingEl) {
      pricingEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/mess#pricing');
    }
  };

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    category: 'mess_plan',
    location: selectedLocation?.name || 'Hostel Block A',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setContactForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  // Handle smooth scroll to contact section if URL has #contact or path is /contact
  useEffect(() => {
    if (location.hash === '#contact' || location.pathname === '/contact') {
      setTimeout(() => {
        const el = document.getElementById('contact');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, [location.hash, location.pathname]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.phone.trim()) {
      alert('Please provide your name and contact phone number.');
      return;
    }
    setContactSubmitting(true);
    // Simulate sending message to Kitchen Support Team
    setTimeout(() => {
      setContactSubmitting(false);
      setContactSuccess(true);
    }, 800);
  };

  // Subscriptions Plans Carousel / Scroll State
  const subPlansScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollSubLeft, setCanScrollSubLeft] = useState(false);
  const [canScrollSubRight, setCanScrollSubRight] = useState(true);
  const [activeSubIndex, setActiveSubIndex] = useState(0);

  // Trust Highlights Carousel / Scroll State
  const trustScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollTrustLeft, setCanScrollTrustLeft] = useState(false);
  const [canScrollTrustRight, setCanScrollTrustRight] = useState(true);

  const scrollTrust = (direction: 'left' | 'right') => {
    if (trustScrollRef.current) {
      const scrollAmount = 380;
      trustScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleTrustScroll = () => {
    if (trustScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = trustScrollRef.current;
      setCanScrollTrustLeft(scrollLeft > 15);
      setCanScrollTrustRight(scrollLeft < scrollWidth - clientWidth - 15);
    }
  };

  const scrollSubPlans = (direction: 'left' | 'right') => {
    if (subPlansScrollRef.current) {
      const scrollAmount = 360;
      subPlansScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleSubPlansScroll = () => {
    if (subPlansScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = subPlansScrollRef.current;
      setCanScrollSubLeft(scrollLeft > 15);
      setCanScrollSubRight(scrollLeft < scrollWidth - clientWidth - 15);
      const cardWidth = 340;
      const index = Math.round(scrollLeft / cardWidth);
      setActiveSubIndex(Math.min(Math.max(index, 0), dbPlans.length - 1));
    }
  };

  const [selectedPlanModal, setSelectedPlanModal] = useState<{
    name: string;
    price: number;
    meals: string;
    planId?: string;
  } | null>(null);
  const [subscribing, setSubscribing] = useState(false);
  const [subSuccess, setSubSuccess] = useState<string | null>(null);

  // Extra add-on order states
  const [selectedExtraModal, setSelectedExtraModal] = useState<{
    name: string;
    original: number;
    img: string;
  } | null>(null);
  const [extraOrdering, setExtraOrdering] = useState(false);
  const [extraNotification, setExtraNotification] = useState<{
    msg: string;
    type: 'success' | 'info';
    orderId?: string;
  } | null>(null);
  const [extraPaymentMethod, setExtraPaymentMethod] = useState<'cod' | 'wallet' | 'upi'>('cod');

  // Delivery & preferences form state
  const [deliveryZones, setDeliveryZones] = useState<any[]>([]);
  const [hostel, setHostel] = useState(user?.hostel || '');
  const [room, setRoom] = useState(user?.room || '');
  const [zoneCode, setZoneCode] = useState('NC-01');
  const [dietPreference, setDietPreference] = useState(user?.dietPreference || 'Standard Homestyle');
  const [paymentMethod, setPaymentMethod] = useState('Bitez Wallet / UPI');
  const [hasExistingSubError, setHasExistingSubError] = useState(false);

  // Full-Length Hero Video Controls
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroVideoMuted, setHeroVideoMuted] = useState(true);
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(true);

  const toggleHeroVideoSound = () => {
    if (heroVideoRef.current) {
      heroVideoRef.current.muted = !heroVideoRef.current.muted;
      setHeroVideoMuted(heroVideoRef.current.muted);
    }
  };

  const toggleHeroVideoPlay = () => {
    if (heroVideoRef.current) {
      if (heroVideoRef.current.paused) {
        heroVideoRef.current.play();
        setHeroVideoPlaying(true);
      } else {
        heroVideoRef.current.pause();
        setHeroVideoPlaying(false);
      }
    }
  };


  // Sync profile details if logged-in user state updates
  useEffect(() => {
    if (user) {
      if (user.hostel) setHostel(user.hostel);
      if (user.room) setRoom(user.room);
      if (user.dietPreference) setDietPreference(user.dietPreference);
    }
  }, [user]);

  // Fetch current user's active/paused mess subscription
  useEffect(() => {
    if (!user) {
      setCurrentSub(null);
      setSubLoading(false);
      return;
    }

    setSubLoading(true);
    subscriptionsAPI.getMine()
      .then(res => {
        if (res?.subscription && (res.subscription.status === 'active' || res.subscription.status === 'paused')) {
          setCurrentSub(res.subscription);
        } else {
          setCurrentSub(null);
        }
      })
      .catch(() => {
        setCurrentSub(null);
      })
      .finally(() => {
        setSubLoading(false);
      });
  }, [user]);

  // Fetch today's live kitchen menu
  useEffect(() => {
    menuAPI.getToday()
      .then(res => {
        if (res?.menu) setTodayMenuData(res.menu);
      })
      .catch(() => { });
  }, []);

  const handleOpenSkipModal = () => {
    if (!currentSub) return;
    if ((currentSub.remainingMeals || 0) <= 0) {
      alert('You have no remaining meals left in this subscription cycle to skip.');
      return;
    }
    setSkipModalOpen(true);
  };

  const handleSkipSuccess = async (message: string, _credit: number) => {
    setSubActionMsg(message);
    await refreshUser();
    const updated = await subscriptionsAPI.getMine();
    if (updated?.subscription) {
      setCurrentSub(updated.subscription);
    }
    setTimeout(() => setSubActionMsg(''), 6000);
  };

  const handleTogglePause = async () => {
    const subId = currentSub?._id || currentSub?.id;
    if (!subId) return;
    const isPaused = currentSub.status === 'paused';
    const actionText = isPaused ? 'resume' : 'pause';
    if (!window.confirm(`Do you want to ${actionText} your daily tiffin subscription?`)) return;

    setPauseLoading(true);
    try {
      await subscriptionsAPI.pause(subId);
      await refreshUser();
      const updated = await subscriptionsAPI.getMine();
      setCurrentSub(updated?.subscription || null);
      setSubActionMsg(
        isPaused
          ? '🎉 Subscription resumed! Your daily meal packing is active.'
          : '⏸️ Subscription paused! Meal packing is held and your plan validity is saved.'
      );
      setTimeout(() => setSubActionMsg(''), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to update subscription status');
    } finally {
      setPauseLoading(false);
    }
  };

  const handleCancelSub = async () => {
    const subId = currentSub?._id || currentSub?.id;
    if (!subId) return;
    if (!window.confirm('Are you sure you want to cancel your meal subscription?')) return;
    try {
      await subscriptionsAPI.cancel(subId);
      await refreshUser();
      const updated = await subscriptionsAPI.getMine();
      setCurrentSub(updated?.subscription || null);
      setSubActionMsg('Subscription cancelled.');
      setTimeout(() => setSubActionMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to cancel subscription');
    }
  };

  useEffect(() => {
    setPlansLoading(true);
    // 1. Fetch live mess plans from backend
    plansAPI.getAll()
      .then(res => {
        if (res?.plans && res.plans.length > 0) {
          const activePlans = res.plans.filter((p: any) => p.isActive !== false);
          setDbPlans(activePlans.length > 0 ? activePlans : res.plans);
        }
      })
      .catch(() => { })
      .finally(() => setPlansLoading(false));

    // Fetch delivery zones for realtime sync with admin hub
    adminAPI.getZones()
      .then(res => {
        if (res?.zones && res.zones.length > 0) {
          setDeliveryZones(res.zones);
          if (res.zones[0]?.code) setZoneCode(res.zones[0].code);
        }
      })
      .catch(() => { });

    // 2. Fetch live today's menu & admin meal timings from backend
    menuAPI.getToday()
      .then(res => {
        if (res?.menu || res?.lunch) {
          setTodayMenuData(res.menu || {
            breakfast: res.breakfast?.items || res.breakfast,
            lunch: res.lunch?.items || res.lunch,
            dinner: res.dinner?.items || res.dinner
          });
        }
      })
      .catch(() => { });

    menuAPI.getMealTimings?.()
      .then(res => {
        if (res?.timings) setMealTimings(res.timings);
      })
      .catch(() => { });

    // 3. Fetch live extra items from backend
    extrasAPI.getAll()
      .then(res => {
        if (res?.items && res.items.length > 0) {
          const getFallbackImg = (name: string) => {
            const lower = (name || '').toLowerCase();
            if (lower.includes('jamun') || lower.includes('sweet') || lower.includes('halwa')) {
              return 'https://images.pexels.com/photos/14460596/pexels-photo-14460596.jpeg?auto=compress&cs=tinysrgb&w=300';
            }
            if (lower.includes('paneer') || lower.includes('curry') || lower.includes('sabji')) {
              return 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=300';
            }
            if (lower.includes('roti') || lower.includes('paratha') || lower.includes('phulka')) {
              return 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=300';
            }
            if (lower.includes('lassi') || lower.includes('chaas') || lower.includes('dahi') || lower.includes('curd')) {
              return 'https://images.pexels.com/photos/8992928/pexels-photo-8992928.jpeg?auto=compress&cs=tinysrgb&w=300';
            }
            return 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=300';
          };

          const mapped = res.items.map((it: any) => ({
            name: it.name,
            original: Number(it.price) || 30,
            img: (it.imageUrl && !it.imageUrl.includes('placeholder')) ? it.imageUrl : (it.image || getFallbackImg(it.name)),
            id: it._id || it.id
          }));
          setDynamicExtras(mapped);
        }
      })
      .catch(() => { });
  }, []);

  // Pre-select plan if navigated from Home page with state
  useEffect(() => {
    if (location.state?.selectedPlan && dbPlans.length > 0) {
      const match = dbPlans.find((p: any) =>
        (p.name || '').toLowerCase() === (location.state.selectedPlan || '').toLowerCase() ||
        p._id === location.state.planId ||
        p.id === location.state.planId
      );
      if (match) {
        const base = Number(match.monthlyPrice) || 2499;
        const disc = Number(match.semesterDiscount) || 15;
        const semPrice = Math.round(base * (1 - disc / 100));
        const price = billingCycle === 'semester' ? semPrice : base;
        setSelectedPlanModal({
          name: match.name,
          price,
          meals: match.description || `${match.mealsPerDay || 2} Meals / Day`,
          planId: match._id || match.id
        });
      }
    }
  }, [location.state, dbPlans, billingCycle]);

  const getPlanId = (planName: string) => {
    const found = dbPlans.find(p =>
      (p.name && p.name.toLowerCase() === planName.toLowerCase()) ||
      p.id === planName ||
      p._id === planName
    );
    if (found) return found._id || found.id;
    if (planName.toLowerCase().includes('basic')) return '666611110000000000000001';
    if (planName.toLowerCase().includes('standard')) return '666611110000000000000002';
    if (planName.toLowerCase().includes('premium')) return '666611110000000000000003';
    return dbPlans[0]?._id || dbPlans[0]?.id || '666611110000000000000002';
  };

  const handleInstantSubscribe = async (forceReplace = false) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!selectedPlanModal) return;
    setSubscribing(true);
    setSubSuccess(null);
    setHasExistingSubError(false);

    try {
      const planId = selectedPlanModal.planId || getPlanId(selectedPlanModal.name);

      await subscriptionsAPI.subscribe({
        planId,
        billingCycle,
        hostelAddress: hostel,
        room,
        zoneCode,
        dietPreference,
        paymentMethod,
        forceReplace
      });

      await refreshUser();
      setSubSuccess('🎉 Congratulations! Your mess subscription is now active!');
      setTimeout(() => {
        setSelectedPlanModal(null);
        setSubSuccess(null);
        setHasExistingSubError(false);
        navigate('/dashboard');
      }, 1600);
    } catch (err: any) {
      if (err.hasActiveSubscription || err.message?.includes('already have an active subscription')) {
        setHasExistingSubError(true);
      } else {
        alert(err.message || 'Subscription failed. Please check your details or try again.');
      }
    } finally {
      setSubscribing(false);
    }
  };

  const getPrice = (base: number) => billingCycle === 'semester' ? Math.round(base * 0.85) : base;
  const getDiscounted = (price: number) => Math.round(price * 0.95);

  const handleOpenInstantExtra = (item: any) => {
    if (!user) {
      navigate('/login?redirect=/mess');
      return;
    }
    const discounted = getDiscounted(item.original || item.price || 30);
    setSelectedExtraModal({
      ...item,
      price: discounted,
      image: item.img || item.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=compress&cs=tinysrgb&w=300'
    });
  };

  const handleConfirmInstantExtraOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExtraModal) return;
    setExtraOrdering(true);
    try {
      const discounted = getDiscounted(selectedExtraModal.original);
      const deliveryAddress = user?.deliveryAddress || `${hostel}, Room ${room} (${zoneCode})`;
      const chosenPayment = extraPaymentMethod === 'wallet'
        ? 'Bitez Campus Wallet'
        : extraPaymentMethod === 'upi'
          ? 'Online UPI'
          : 'Cash on Delivery';

      const res = await ordersAPI.create({
        items: [{
          name: selectedExtraModal.name,
          price: discounted,
          quantity: 1,
          image: selectedExtraModal.img,
          isVeg: true
        }],
        totalAmount: discounted,
        deliveryAddress,
        paymentMethod: chosenPayment,
        isExtraOrder: true,
        orderType: 'extra_addon',
        notes: `1-Tap extra add-on ordered for student mess delivery`,
        customerName: user?.name,
        customerPhone: user?.phone
      });

      if (res?.success) {
        const orderId = res.order?.orderId || res.order?._id || 'CONFIRMED';
        setSelectedExtraModal(null);
        setExtraNotification({
          msg: `🎉 Extra Order #${orderId} confirmed! Dispatched with your meal.`,
          type: 'success',
          orderId
        });
        await refreshUser();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to place extra order. Please try again.');
    } finally {
      setExtraOrdering(false);
    }
  };

  const faqs = [
    {
      id: 0,
      icon: '🍱',
      tag: 'Subscription',
      q: 'How does the mess subscription work?',
      a: 'Choose your preferred Basic (1 meal), Standard (2 meals), or Premium (3 meals) plan, complete your online checkout, and fresh home-cooked meals will be delivered daily directly to your doorstep on your chosen time slots.',
      tip: 'Flexible delivery time slots available for breakfast (08:00–09:30 AM), lunch (12:00–1:30 PM) and dinner (7:30–9:00 PM).'
    },
    {
      id: 1,
      icon: '⏭️',
      tag: 'Skip Meal',
      q: 'Can I skip an upcoming meal if I am eating out?',
      a: 'Yes! You can easily skip any meal directly from the app before the daily cutoff time (07:00 AM for Breakfast, 10:30 AM for Lunch, 05:30 PM for Dinner). The credited amount is automatically saved to your wallet.',
      tip: '100% money credited back to your Bitez wallet on skips.'
    },
    {
      id: 2,
      icon: '🥗',
      tag: 'Dietary Options',
      q: 'Are there Jain, Vegan, or High-Protein options available?',
      a: 'Absolutely! Pure vegetarian, Jain (without onion/garlic), and high-protein dietary preferences are prepared separately with strict hygiene standards in dedicated kitchen areas.',
      tip: 'Specify your dietary preferences in your profile settings anytime.'
    },
    {
      id: 3,
      icon: '🔄',
      tag: 'Plan Upgrades',
      q: 'Can I upgrade or downgrade my meal plan midway?',
      a: 'Yes, you can modify or switch between Basic, Standard, and Premium tiers anytime. Any prorated price difference is seamlessly adjusted in your next billing cycle.',
      tip: 'Instant tier transitions with zero disruption to your daily mess meals.'
    },
    {
      id: 4,
      icon: '🎁',
      tag: 'Subscriber Perk',
      q: 'How do subscribers get discounts on instant food orders?',
      a: 'All active subscribers automatically enjoy an exclusive flat 5% to 10% discount on all instant orders, rolls, burgers, and beverages ordered through the app.',
      tip: 'Discounts apply automatically at checkout with no coupon code required.'
    },
  ];

  // ── MESS STUDENT DASHBOARD (Shown when student has active/paused subscription) ──
  const renderMessDashboard = () => {
    const remaining = currentSub?.remainingMeals ?? 30;
    const mealsPerDay = currentSub?.planId?.mealsPerDay || 2;
    const totalMeals = currentSub?.totalMeals || (currentSub?.billingCycle === 'semester' ? 180 : mealsPerDay * 30);
    const progressPercent = Math.min(100, Math.max(0, Math.round((remaining / totalMeals) * 100)));
    const planName = currentSub?.planId?.name || 'Standard';
    const isPaused = currentSub?.status === 'paused';
    const hostelAddress = currentSub?.hostelAddress || (user?.hostel ? `${user.hostel}, Room ${user.room || ''}` : 'Tagore Hostel, Room 204');
    const dietStyle = currentSub?.dietPreference || user?.dietPreference || 'Standard Homestyle Veg';

    const startDateStr = currentSub?.startDate
      ? new Date(currentSub.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'Active';
    const endDateStr = currentSub?.endDate
      ? new Date(currentSub.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : '30 Days';

    const daysRemaining = currentSub?.endDate
      ? Math.max(0, Math.ceil((new Date(currentSub.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : 30;

    // Time calculations for live kitchen shifts in IST
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const utc = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    const ist = new Date(utc + istOffset);
    const currentMins = ist.getHours() * 60 + ist.getMinutes();

    // Breakfast cutoff 07:00 AM (420 mins), Lunch cutoff 10:30 AM (630 mins), Dinner cutoff 5:30 PM (1050 mins)
    const isBreakfastCutoffPassed = currentMins > 420;
    const isLunchCutoffPassed = currentMins > 630;
    const isDinnerCutoffPassed = currentMins > 1050;

    // Active shift detection
    let activeShiftName: 'breakfast' | 'lunch' | 'dinner' = 'lunch';
    if (currentMins < 600) {
      activeShiftName = 'breakfast';
    } else if (currentMins < 930) {
      activeShiftName = 'lunch';
    } else {
      activeShiftName = 'dinner';
    }

    // Dish descriptions for today
    const lunchDishes = typeof todayMenuData?.lunch === 'string' ? todayMenuData.lunch : todayMenuData?.lunch?.items || 'Paneer Butter Masala, Dal Tadka, 4 Butter Phulkas, Jeera Rice, Salad, Gulab Jamun';
    const dinnerDishes = typeof todayMenuData?.dinner === 'string' ? todayMenuData.dinner : todayMenuData?.dinner?.items || 'Seasonal Mix Veg, Dal Makhani, 4 Butter Rotis, Steamed Rice, Boondi Raita';
    const breakfastDishes = typeof todayMenuData?.breakfast === 'string' ? todayMenuData.breakfast : todayMenuData?.breakfast?.items || 'Poha / Aloo Paratha, Fresh Curd, Masala Chai';

    const greetingTime = ist.getHours() < 12 ? 'Good morning' : ist.getHours() < 17 ? 'Good afternoon' : 'Good evening';

    return (
      <div className="min-h-screen bg-[#FAF9F6] pb-24 sm:pb-16">
        {/* Top Sticky Hub Strip — Warm Glassmorphism Matching Bitez Theme */}
        <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-14 sm:top-20 z-30 px-4 py-2.5 shadow-2xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-black tracking-widest bg-orange-50 text-orange-600 border border-orange-200/80 px-2.5 py-0.5 rounded-full">
                Mess Dashboard
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold text-[11px] ${isPaused
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-emerald-500 animate-pulse'}`}></span>
                {isPaused ? 'Deliveries Paused' : 'Live Active Dispatch'}
              </span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="text-slate-600 font-semibold hidden sm:inline">📍 {hostelAddress}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPlansView(true)}
                className="px-3.5 py-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-medium text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>View all plans</span>
              </button>
              <button
                onClick={() => navigate('/support')}
                className="px-3.5 py-1.5 bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 font-medium text-xs rounded-lg transition cursor-pointer hidden md:flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5 text-stone-500" />
                <span>Help</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-semibold text-stone-800 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded">
                  Student mess portal
                </span>
                <span className="text-xs text-stone-400">•</span>
                <span className="text-xs text-stone-500">Live campus kitchen feed</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Student mess overview
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Here is your live daily tiffin status, meal balance, skip manager, and kitchen schedule.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="bg-white border border-stone-200 rounded-xl px-4 py-2 shadow-2xs flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-700">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-semibold text-stone-400">Campus wallet</span>
                  <span className="text-sm font-bold text-stone-900 tabular-nums">₹{user?.walletBalance ?? 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Notification Toast */}
          {subActionMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold text-center shadow-xs flex items-center justify-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{subActionMsg}</span>
            </div>
          )}

          {/* If Paused Alert Banner */}
          {isPaused && (
            <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-300 rounded-2xl sm:rounded-3xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-xl shrink-0 shadow-xs">
                  ⏸️
                </div>
                <div>
                  <h4 className="text-sm font-black text-amber-950">Subscription Deliveries are PAUSED</h4>
                  <p className="text-xs text-amber-800 mt-0.5">
                    Your daily meal packing is on hold. No meals will be deducted. When you resume, your end date extends automatically!
                  </p>
                </div>
              </div>
              <button
                onClick={handleTogglePause}
                disabled={pauseLoading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer shrink-0 disabled:opacity-50"
              >
                {pauseLoading ? 'Resuming...' : '▶️ Resume Meal Deliveries'}
              </button>
            </div>
          )}

          {/* ── 1. DIGITAL STUDENT MESS PASS (CLEAN CULINARY BRAND PASSCARD) ── */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-900/5 overflow-hidden relative transition-all">
            {/* Top Signature Warm Accent Bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

            <div className="p-4 sm:p-7 space-y-4 sm:space-y-6">

              {/* Card Top: Pass Label & Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white p-2.5 shadow-md shadow-orange-500/20 flex items-center justify-center text-2xl font-black shrink-0">
                    🍱
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                        BITEZ STUDENT MEAL PASS
                      </span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-mono font-bold">
                        #{String(currentSub?._id || currentSub?.id || 'PASS').slice(-6).toUpperCase()}
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                      {user?.name || 'Student Member'}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black tracking-wider uppercase border shadow-2xs ${isPaused
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                    <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-emerald-500 animate-pulse'}`} />
                    {isPaused ? '⏸️ PAUSED' : '🟢 ACTIVE & PACKING'}
                  </span>
                </div>
              </div>

              {/* Card Middle: Core Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">

                {/* Remaining Meals with Progress */}
                <div className="bg-orange-50/60 border border-orange-200/70 rounded-2xl p-4 shadow-2xs hover:border-orange-300 transition-all">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-orange-800 mb-1">
                    Meals Remaining
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-black text-orange-600">{remaining}</span>
                    <span className="text-xs font-bold text-slate-500">/ {totalMeals} meals</span>
                  </div>
                  <div className="w-full bg-orange-200/60 h-2.5 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500 shadow-sm"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="block text-[11px] text-orange-800 mt-1 font-bold">
                    {progressPercent}% balance left in cycle
                  </span>
                </div>

                {/* Plan Tier & Frequency */}
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 shadow-2xs hover:border-orange-200 transition-all">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Current Plan
                  </span>
                  <span className="text-xl font-black text-slate-900 block truncate">
                    {planName} Plan
                  </span>
                  <span className="text-xs text-orange-600 font-bold block mt-0.5 truncate">
                    {mealsPerDay} Meals / Day ({mealsPerDay === 1 ? 'Lunch or Dinner' : mealsPerDay === 3 ? 'Breakfast + Lunch + Dinner' : 'Lunch + Dinner'})
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium block mt-1">
                    Billed {currentSub?.billingCycle || 'monthly'}
                  </span>
                </div>

                {/* Validity */}
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 shadow-2xs hover:border-orange-200 transition-all">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Plan Validity
                  </span>
                  <span className="text-lg font-black text-slate-900 block">
                    {endDateStr}
                  </span>
                  <span className="text-xs text-amber-900 font-black bg-amber-100 px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                    ⏳ {daysRemaining} days left
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium block mt-1">
                    Started: {startDateStr}
                  </span>
                </div>

                {/* Dietary Preference & Room */}
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 shadow-2xs hover:border-orange-200 transition-all">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Hostel &amp; Diet
                  </span>
                  <span className="text-sm font-black text-slate-900 block truncate">
                    📍 {hostelAddress}
                  </span>
                  <span className="text-xs text-emerald-700 font-bold block mt-0.5 truncate">
                    🥗 {dietStyle}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium block mt-1">
                    Zone: {currentSub?.zoneCode || 'NC-01'}
                  </span>
                </div>
              </div>

              {/* Card Bottom: Fast Actions Strip */}
              <div className="bg-slate-50/70 border-t border-slate-100 px-6 py-4 rounded-b-3xl -mx-6 -mb-6 sm:-mx-7 sm:-mb-7 mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={handleOpenSkipModal}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-black text-xs sm:text-sm rounded-2xl shadow-md shadow-red-950/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <span>⏭️ Skip Meal</span>
                    <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full font-black border border-white/20">
                      +1 Meal Rollover
                    </span>
                  </button>

                  <button
                    onClick={handleTogglePause}
                    disabled={pauseLoading}
                    className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-2xs"
                  >
                    {pauseLoading ? 'Updating...' : isPaused ? '▶️ Resume Plan' : '⏸️ Pause Plan'}
                  </button>

                  <button
                    onClick={() => setShowPlansView(true)}
                    className="px-4 py-2.5 bg-white hover:bg-orange-50 text-orange-600 border border-orange-200 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Change Plan</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleCancelSub}
                    className="text-xs font-semibold text-slate-400 hover:text-rose-600 underline decoration-slate-300 transition cursor-pointer"
                  >
                    Cancel Subscription
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* ── 2. TODAY'S LIVE MEALS & KITCHEN DISPATCH TRACKER ── */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <span>🍲</span> Today's Live Meals &amp; Kitchen Dispatch
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time status of breakfast, lunch, and dinner directly from the central mess kitchen.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full">
                  <Clock className="w-3 h-3" /> Cutoff: 2 hours prior to delivery
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* Breakfast Shift */}
              <div className={`bg-white rounded-3xl border p-5 transition-all shadow-2xs relative ${activeShiftName === 'breakfast'
                  ? 'border-2 border-orange-500 shadow-md shadow-orange-500/10'
                  : 'border-slate-200/80 hover:border-orange-200'
                }`}>
                {activeShiftName === 'breakfast' && (
                  <span className="absolute -top-2.5 right-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-2xs">
                    Current Shift
                  </span>
                )}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center text-lg shadow-2xs">
                      🌅
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">Morning Breakfast</h4>
                      <span className="text-[11px] text-slate-400 font-medium">07:30 AM – 09:30 AM</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${currentMins >= 570
                      ? 'bg-slate-100 text-slate-600'
                      : mealsPerDay === 3
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-orange-50 text-orange-600 border border-orange-200'
                    }`}>
                    {currentMins >= 570 ? 'Served' : mealsPerDay === 3 ? 'Included' : 'Add-on'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 mb-3">
                  <span className="block text-[10px] font-bold uppercase text-slate-500 mb-1">On the Menu:</span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {breakfastDishes}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-medium">
                    {currentMins >= 570 ? '✅ Breakfast finished' : '⚡ Served hot in dining hall & doorstep'}
                  </span>
                  {!isBreakfastCutoffPassed && !isPaused && mealsPerDay >= 3 ? (
                    <button
                      onClick={() => setIsSkipModalOpen(true)}
                      className="text-orange-600 font-bold hover:underline cursor-pointer"
                    >
                      Skip Breakfast →
                    </button>
                  ) : mealsPerDay < 3 ? (
                    <button
                      onClick={() => navigate('/menu')}
                      className="text-orange-600 font-bold hover:underline cursor-pointer"
                    >
                      + Order Breakfast
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Lunch Shift */}
              <div className={`bg-white rounded-3xl border p-5 transition-all shadow-2xs relative ${activeShiftName === 'lunch'
                  ? 'border-2 border-orange-500 shadow-md shadow-orange-500/10'
                  : 'border-slate-200/80 hover:border-orange-200'
                }`}>
                {activeShiftName === 'lunch' && (
                  <span className="absolute -top-2.5 right-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-2xs">
                    Current Shift
                  </span>
                )}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-600 border border-orange-100 flex items-center justify-center text-lg shadow-2xs">
                      ☀️
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">Afternoon Lunch</h4>
                      <span className="text-[11px] text-slate-400 font-medium">12:30 PM – 02:30 PM</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${currentMins >= 900
                      ? 'bg-slate-100 text-slate-600'
                      : currentMins >= 750
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-2xs animate-pulse'
                        : !isLunchCutoffPassed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                    {currentMins >= 900
                      ? 'Delivered'
                      : currentMins >= 750
                        ? '🛵 Out for Delivery'
                        : !isLunchCutoffPassed
                          ? 'Skip Open'
                          : 'Packing'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 mb-3">
                  <span className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Today's Tiffin Box:</span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {lunchDishes}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-medium">
                    Cutoff: <strong className="text-slate-700">10:30 AM</strong>
                  </span>
                  {!isLunchCutoffPassed && !isPaused && (
                    <button
                      onClick={handleOpenSkipModal}
                      className="text-[#B91C1C] hover:text-[#991B1B] font-bold hover:underline cursor-pointer"
                    >
                      Skip Lunch →
                    </button>
                  )}
                </div>
              </div>

              {/* Dinner Shift — Warm Twilight Amber */}
              <div className={`bg-white rounded-3xl border p-5 transition-all shadow-2xs relative ${activeShiftName === 'dinner'
                  ? 'border-2 border-orange-500 shadow-md shadow-orange-500/10'
                  : 'border-slate-200/80 hover:border-orange-200'
                }`}>
                {activeShiftName === 'dinner' && (
                  <span className="absolute -top-2.5 right-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-2xs">
                    Current Shift
                  </span>
                )}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center text-lg shadow-2xs">
                      🌙
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">Evening Dinner</h4>
                      <span className="text-[11px] text-slate-400 font-medium">07:30 PM – 09:30 PM</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${currentMins >= 1320
                      ? 'bg-slate-100 text-slate-600'
                      : currentMins >= 1170
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-2xs animate-pulse'
                        : !isDinnerCutoffPassed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                    {currentMins >= 1320
                      ? 'Delivered'
                      : currentMins >= 1170
                        ? '🛵 Out for Delivery'
                        : !isDinnerCutoffPassed
                          ? 'Skip Open'
                          : 'Kitchen Prep'}
                  </span>
                </div>

                <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-3.5 mb-3">
                  <span className="block text-[10px] font-bold uppercase text-orange-800 mb-1">Tonight's Tiffin Box:</span>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {dinnerDishes}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-medium">
                    Cutoff: <strong className="text-slate-700">05:30 PM</strong>
                  </span>
                  {!isDinnerCutoffPassed && !isPaused && (
                    <button
                      onClick={handleOpenSkipModal}
                      className="text-[#B91C1C] hover:text-[#991B1B] font-bold hover:underline cursor-pointer"
                    >
                      Skip Dinner →
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* ── 3. TODAY'S KITCHEN SUMMARY WITH IMAGES + LINK TO WEEKLY TIMETABLE ── */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-orange-500" /> Today&apos;s Kitchen Schedule
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fresh homestyle meals cooking today — open the Weekly Mess Timetable for the full 7-day schedule.
                </p>
              </div>
              <button
                onClick={() => navigate('/timetable')}
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-2xl shadow-sm transition flex items-center gap-1.5 shrink-0 self-start md:self-auto cursor-pointer"
              >
                <span>Open Weekly Mess Timetable 🍱</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  slot: 'Breakfast',
                  emoji: '☀️',
                  time: mealTimings?.breakfast?.deliveryTimeStr || '08:00 AM – 09:30 AM',
                  dishes: breakfastDishes,
                  img: 'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=400',
                  fallback: '/categories/south-indian.png'
                },
                {
                  slot: 'Lunch Thali',
                  emoji: '🌤️',
                  time: mealTimings?.lunch?.deliveryTimeStr || '12:30 PM – 02:00 PM',
                  dishes: lunchDishes,
                  img: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=400',
                  fallback: '/categories/thali.png'
                },
                {
                  slot: 'Dinner Feast',
                  emoji: '🌙',
                  time: mealTimings?.dinner?.deliveryTimeStr || '07:30 PM – 09:00 PM',
                  dishes: dinnerDishes,
                  img: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=400',
                  fallback: '/categories/curries.png'
                }
              ].map((m) => (
                <div key={m.slot} className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:border-orange-300 transition">
                  <img
                    src={m.img}
                    alt={m.slot}
                    onError={(e) => {
                      if (!e.currentTarget.dataset.fallbackApplied) {
                        e.currentTarget.dataset.fallbackApplied = '1';
                        e.currentTarget.src = m.fallback;
                      }
                    }}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-xs bg-slate-200"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                      <span>{m.emoji}</span>
                      <span>{m.slot}</span>
                    </div>
                    <p className="text-[10px] font-bold text-orange-600">{m.time}</p>
                    <p className="text-xs text-slate-700 font-semibold line-clamp-2 mt-0.5">{m.dishes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── 4. INSTANT TIFFIN ADD-ONS (EXTRAS) ── */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" /> Extra Treats for Today's Tiffin
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add sweet treats, extra rotis, or beverages packed directly with your scheduled delivery box.
                </p>
              </div>
              <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full self-start sm:self-auto">
                ⭐ 5% Student Discount Applied
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {(dynamicExtras.length > 0 ? dynamicExtras.slice(0, 5) : [
                { name: 'Extra Butter Roti (2 pcs)', original: 20, img: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=compress&cs=tinysrgb&w=300' },
                { name: 'Hot Gulab Jamun (2 pcs)', original: 40, img: 'https://images.pexels.com/photos/14460596/pexels-photo-14460596.jpeg?auto=compress&cs=tinysrgb&w=150' },
                { name: 'Chilled Sweet Lassi', original: 45, img: 'https://images.pexels.com/photos/8992928/pexels-photo-8992928.jpeg?auto=compress&cs=tinysrgb&w=150' },
                { name: 'Curd / Boondi Raita', original: 25, img: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=150' },
                { name: 'Masala Chaas', original: 20, img: 'https://images.pexels.com/photos/8992928/pexels-photo-8992928.jpeg?auto=compress&cs=tinysrgb&w=150' }
              ]).map((item: any, idx: number) => {
                const discounted = getDiscounted(item.original);
                return (
                  <div
                    key={item.id || item.name || idx}
                    className="bg-white border border-slate-200 hover:border-orange-300 rounded-2xl p-3.5 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all group"
                  >
                    <div>
                      <div className="w-full h-24 rounded-xl overflow-hidden mb-2.5 bg-slate-100">
                        <img
                          src={item.img}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/14460596/pexels-photo-14460596.jpeg?auto=compress&cs=tinysrgb&w=300';
                          }}
                        />
                      </div>
                      <h4 className="text-xs font-black text-slate-900 truncate mb-1" title={item.name}>
                        {item.name}
                      </h4>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 line-through text-[11px]">₹{item.original}</span>
                        <span className="text-xs font-black text-orange-600">₹{discounted}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenInstantExtra(item)}
                      className="mt-3 w-full py-1.5 bg-orange-50 hover:bg-orange-500 hover:text-white text-orange-600 font-black text-[11px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-2xs active:scale-95 border border-orange-200/80"
                    >
                      <Plus className="w-3 h-3" /> Add to Tiffin
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── 5. SKIP HISTORY & ATTENDANCE ── */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <span>⏭️</span> Skips &amp; Rollover Meal Balance
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Every meal skipped 2 hours prior to delivery automatically preserves your meal credits.
                </p>
              </div>
              <button
                onClick={handleOpenSkipModal}
                className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-[#991B1B] border border-red-200 font-extrabold text-xs rounded-xl transition cursor-pointer"
              >
                + Skip Another Meal
              </button>
            </div>

            {Array.isArray(currentSub?.skipHistory) && currentSub.skipHistory.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {currentSub.skipHistory.slice(0, 5).map((skip: any, idx: number) => (
                  <div key={skip.id || idx} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-red-50 text-[#B91C1C] border border-red-200/60 flex items-center justify-center font-bold text-sm">
                        ⏭️
                      </span>
                      <div>
                        <span className="font-extrabold text-slate-900 capitalize">
                          {skip.mealType || 'Meal'} on {skip.date}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          Reason: {skip.reason || 'Student preference / Out of campus'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-emerald-700 font-black text-xs block">
                        +1 Meal Rollover Credit
                      </span>
                      <span className="text-[10px] text-slate-400">Approved by kitchen</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center">
                <p className="text-xs font-bold text-slate-700">No skipped meals yet</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Heading home for the weekend or dining out? Skip upcoming meals anytime before the 2-hour cutoff!
                </p>
              </div>
            )}
          </div>

          {/* ── 6. CAMPUS WARDEN & KITCHEN HELPLINE (WARM CULINARY PALETTE) ── */}
          <div className="bg-gradient-to-r from-orange-50 via-amber-50/50 to-orange-50 rounded-3xl p-6 sm:p-7 border border-orange-200/70 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center text-2xl shrink-0 shadow-md shadow-orange-500/20">
                👨‍🍳
              </div>
              <div>
                <h4 className="text-base font-black text-slate-900">Need Special Dietary Care or Delivery Support?</h4>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">
                  Our hostel dispatch coordinator is available on campus daily from 07:00 AM to 10:30 PM.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => navigate('/support')}
                className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition cursor-pointer active:scale-95"
              >
                File Feedback / Help
              </button>
              <button
                onClick={() => setShowPlansView(true)}
                className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl transition cursor-pointer shadow-2xs"
              >
                Browse All Plans
              </button>
            </div>
          </div>

        </div>

        {/* Skip Meal Modal */}
        <SkipMealModal
          isOpen={skipModalOpen}
          onClose={() => setSkipModalOpen(false)}
          subscription={currentSub}
          userWalletBalance={user?.walletBalance || 0}
          onSuccess={handleSkipSuccess}
        />

      </div>
    );
  };

  // Loading state while fetching user's mess subscription
  if (user && subLoading) {
    return (
      <MealLoadingScreen
        message="Loading Your Mess Dashboard..."
        subMessage="Fetching active meal pass, daily tiffin balance & kitchen schedule"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2]">

      {/* ── BANNER WHEN SUBSCRIBER IS BROWSING MESS LANDING PAGE ── */}
      {currentSub && (
        <div className="bg-stone-900 text-stone-100 px-4 py-2.5 shadow-md sticky top-14 sm:top-20 z-40 border-b border-stone-800">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Active Student Mess Pass: <strong className="text-amber-300 underline decoration-white/40">{currentSub?.planId?.name || 'Standard'} Plan</strong> ({currentSub?.remainingMeals ?? 0} meals left)</span>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-1.5 bg-amber-400 text-stone-950 hover:bg-amber-300 font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <ArrowRight className="w-3.5 h-3.5 rotate-180" /> Open My Student Dashboard
            </button>
          </div>
        </div>
      )}




      {/* ── FULL-LENGTH VIDEO HERO SECTION (EXACT SAME SIZE AS HOME HERO) ── */}
      <section className="relative overflow-hidden bg-stone-950 min-h-[85vh] sm:min-h-[92vh] flex items-center justify-center text-white select-none border-b border-stone-800">

        {/* Full-Length Background Video */}
        <video
          ref={heroVideoRef}
          autoPlay
          muted={heroVideoMuted}
          loop
          playsInline
          poster="/categories/thali.png"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[max(122svh,59.5vw)] w-[max(130vw,177.78svh)] -translate-x-1/2 -translate-y-1/2 object-cover opacity-90"
        >
          <source src="/packing-indian-thali.mp4" type="video/mp4" />
        </video>

        {/* Cinematic Darkness & Gradient Overlays */}
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-black/25 to-black/60 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/70 via-transparent to-stone-950/60 pointer-events-none" />

        {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 sm:pt-28 pb-16 max-w-4xl mx-auto">

          {/* Top Live Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-stone-200 text-xs font-medium mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="tracking-wider uppercase text-[10px] font-semibold text-stone-200">Live kitchen • Fresh packing in progress</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.08] tracking-tight mb-5 text-center drop-shadow-sm">
            Wholesome ghar ka khana, <br />
            <span className="text-amber-200">
              delivered fresh to your doorstep.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-stone-200 text-sm sm:text-base max-w-xl mx-auto mb-6 tracking-normal font-normal leading-relaxed">
            Fresh homestyle meal plans for students, working professionals, families, and bachelors. 100% pure cooking with zero palm oil, live tawa phulkas, and instant 1-tap skip refund to your wallet.
          </p>

          {/* LOCATION SEARCH BAR IN MESS HERO */}
          <div className="w-full max-w-xl mx-auto mb-6 relative z-30">
            <div className="relative flex items-center bg-white p-1.5 sm:p-2 rounded-full shadow-lg border border-stone-200 focus-within:ring-2 focus-within:ring-[#B91C1C]/40 transition">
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
                placeholder="Enter your hostel, office, PG, or home address..."
                className="flex-1 bg-transparent border-none text-stone-900 placeholder-stone-400 text-xs sm:text-sm font-medium outline-none min-w-0 pr-2"
              />

              {/* GPS Locate Me Button */}
              <button
                onClick={handleHeroGPS}
                disabled={detectingGPS}
                type="button"
                className="hidden xs:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-900 text-[11px] font-semibold transition cursor-pointer mr-1.5 shrink-0"
                title="Detect GPS Location"
              >
                <Crosshair className={`w-3.5 h-3.5 text-[#B91C1C] ${detectingGPS ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{detectingGPS ? 'Locating...' : 'Locate Me'}</span>
              </button>

              {/* Find Mess Button */}
              <button
                onClick={handleHeroLocationSubmit}
                type="button"
                className="rounded-full bg-[#B91C1C] hover:bg-[#991B1B] px-5 sm:px-6 py-2.5 sm:py-3 font-semibold text-white text-xs sm:text-sm shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Find mess</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Autocomplete Dropdown */}
            {showHeroLocationDropdown && (
              <div
                ref={heroDropdownRef}
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-40 max-h-64 overflow-y-auto text-left"
              >
                <div className="px-4 py-1.5 text-[10px] font-semibold text-stone-400 uppercase tracking-wider flex items-center justify-between border-b border-stone-100">
                  <span>Mess delivery locations</span>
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
                      const pricingEl = document.getElementById('pricing');
                      if (pricingEl) {
                        pricingEl.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="px-4 py-2 hover:bg-red-50/70 cursor-pointer flex items-center justify-between transition-colors border-b border-stone-50 last:border-none"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center text-[#B91C1C] shrink-0">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-stone-800 truncate">{loc.name}</p>
                        <p className="text-[11px] text-stone-500 truncate">{loc.area}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                      {loc.eta}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Popular Quick Locations */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 text-xs">
              <span className="text-stone-300 font-medium text-[11px] mr-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" /> Popular:
              </span>
              {['Sector 4', 'City Centre', 'Hostel Block A', 'Chas', 'Co-working Hub'].map((chip) => (
                <button
                  key={chip}
                  onClick={() => {
                    const match = POPULAR_LOCATIONS.find((l) => l.name.includes(chip));
                    if (match) setSelectedLocation(match);
                    setHeroLocationInput(chip);
                    const pricingEl = document.getElementById('pricing');
                    if (pricingEl) pricingEl.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-black/40 hover:bg-black/60 text-stone-200 hover:text-white border border-white/15 text-[11px] font-medium backdrop-blur-md transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                const pricingEl = document.getElementById('pricing');
                if (pricingEl) pricingEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto rounded-full bg-[#B91C1C] hover:bg-[#991B1B] px-7 py-3 font-semibold text-white text-sm sm:text-base shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore mess plans</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="w-full sm:w-auto rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 px-7 py-3 font-semibold text-sm sm:text-base backdrop-blur-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Order instant food</span>
            </button>
          </div>

          {/* TRUST STRIP BELOW CTAs (Exact Same Style & Layout as Home Hero) */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-6 text-xs text-white/80">
            <span className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <strong className="text-white">4.8/5</strong> Rating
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
              <strong className="text-white">100%</strong> Skip Refund
            </span>
          </div>

        </div>

        {/* Video Controls (Sound Toggle & Play/Pause) in Bottom Right */}
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleHeroVideoSound}
            className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all cursor-pointer shadow-lg active:scale-95"
            title={heroVideoMuted ? 'Unmute Video' : 'Mute Video'}
          >
            {heroVideoMuted ? <VolumeX className="w-4 h-4 text-stone-300" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>
          <button
            type="button"
            onClick={toggleHeroVideoPlay}
            className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all cursor-pointer shadow-lg active:scale-95"
            title={heroVideoPlaying ? 'Pause Video' : 'Play Video'}
          >
            {heroVideoPlaying ? <Pause className="w-4 h-4 text-stone-300" /> : <Play className="w-4 h-4 text-amber-400" />}
          </button>
        </div>

        {/* Live Slot Status Bottom Left */}
        <div className="hidden md:flex absolute bottom-5 left-5 z-20 items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs text-stone-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Next Dispatch: <strong>Lunch 12:30 PM</strong> • <strong>Dinner 07:30 PM</strong></span>
        </div>

      </section>

      {/* ── HOW BITEZ WORKS IN 3 STEPS (RIGHT AFTER HERO) ─── */}
      <HowBitezWorks />

      {/* ── 1. TODAY'S MESS MENU (SHARED REUSABLE COMPONENT) ── */}
      <TodaysMessMenu menuData={todayMenuData} mealTimings={mealTimings} />

      {/* ── 2. CHOOSE YOUR MESS PLAN (SHARED REUSABLE COMPONENT) ─────────── */}
      <MessPlansSection
        id="pricing"
        plans={dbPlans}
        loading={plansLoading}
        onSelectPlan={(planData) => setSelectedPlanModal(planData)}
        userRole={user?.role}
      />

      {/* ── WHO BITEZ IS FOR (4 CORE AUDIENCES) ───────────────────────── */}
      <section className="py-12 sm:py-16 bg-[#FAF7F2] border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-stone-200 text-stone-800 text-[10px] font-bold uppercase tracking-wider mb-2.5 shadow-2xs">
              <Users className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span>Wholesome food for everyone</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              Designed for everyone who loves <span className="text-[#B91C1C]">real ghar ka khana</span>
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mt-2">
              Bitez isn't just for student campuses — we deliver fresh, hygienic daily homestyle meal plans to your doorstep tailored to your exact routine.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Students & PG Residents */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/90 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200/70 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-6 h-6 text-amber-700" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md inline-block mb-2">
                  Campus &amp; PGs
                </span>
                <h3 className="font-display text-base font-bold text-stone-900 mb-2">
                  Students &amp; PG Residents
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Affordable daily tiffin delivered near your hostel or PG — no mess, no hassle.
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 mt-5 text-[11px] font-semibold text-amber-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Hostel gate delivery • Pocket-friendly</span>
              </div>
            </div>

            {/* 2. Working Professionals */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/90 hover:border-blue-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 border border-blue-200/70 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Briefcase className="w-6 h-6 text-blue-700" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md inline-block mb-2">
                  Office &amp; WFH
                </span>
                <h3 className="font-display text-base font-bold text-stone-900 mb-2">
                  Working Professionals
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Fresh meal plans that fit around your office hours, without the effort of cooking.
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 mt-5 text-[11px] font-semibold text-blue-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Desk delivery • 1-tap skip for meetings</span>
              </div>
            </div>

            {/* 3. Families Needing Daily Meals */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/90 hover:border-emerald-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200/70 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <HomeIcon className="w-6 h-6 text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md inline-block mb-2">
                  Home &amp; Seniors
                </span>
                <h3 className="font-display text-base font-bold text-stone-900 mb-2">
                  Families Needing Daily Meals
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Consistent, home-cooked meals your whole family can rely on, every single day.
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 mt-5 text-[11px] font-semibold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Zero palm oil • Mild spices for elders</span>
              </div>
            </div>

            {/* 4. Bachelors */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/90 hover:border-red-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#B91C1C] border border-red-200/70 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Utensils className="w-6 h-6 text-[#B91C1C]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B91C1C] bg-red-50 border border-red-200 px-2 py-0.5 rounded-md inline-block mb-2">
                  Solo Living
                </span>
                <h3 className="font-display text-base font-bold text-stone-900 mb-2">
                  Bachelors
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Eat well every day hygienic, home style food without lifting a pan.
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 mt-5 text-[11px] font-semibold text-[#B91C1C] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" />
                <span>No maid hassle • Hot soft rotis</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BITEZ PURITY PROMISE & QUALITY HIGHLIGHTS (COMPACT HORIZONTAL SCROLL) ── */}
      <section className="py-10 sm:py-14 bg-white border-b border-stone-200/60 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Compact Header with Title & Arrows */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-800 text-[10px] font-semibold mb-2">
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span className="tracking-wider uppercase">100% Homestyle purity promise</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 mb-1.5 tracking-tight">
                Why people choose <span className="text-[#B91C1C]">Bitez Tiffin &amp; Mess</span>
              </h2>
              <p className="text-stone-500 text-xs sm:text-sm max-w-xl">
                Wholesome meals cooked with cold-pressed oils, live tawa phulkas, and zero preservatives.
              </p>
            </div>

            {/* Desktop Navigation Arrow Buttons */}
            <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => scrollTrust('left')}
                disabled={!canScrollTrustLeft}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${canScrollTrustLeft
                    ? 'border-stone-300 bg-white hover:bg-stone-100 text-stone-900 shadow-2xs active:scale-95 cursor-pointer'
                    : 'border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed opacity-50'
                  }`}
                title="Scroll Left"
                aria-label="Previous card"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrust('right')}
                disabled={!canScrollTrustRight}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${canScrollTrustRight
                    ? 'border-stone-300 bg-white hover:bg-stone-100 text-stone-900 shadow-2xs active:scale-95 cursor-pointer'
                    : 'border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed opacity-50'
                  }`}
                title="Scroll Right"
                aria-label="Next card"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Carousel Container (Compact) */}
          <div
            ref={trustScrollRef}
            onScroll={handleTrustScroll}
            className="flex gap-4 items-stretch overflow-x-auto pb-4 pt-1 px-1 scrollbar-hide snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >

            {/* Card 1: Zero Palm Oil & Desi Ghee */}
            <div className="w-[260px] xs:w-[280px] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FAF7F2] hover:bg-white p-5 rounded-2xl border border-stone-200 hover:border-emerald-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100/80 border border-emerald-200 text-emerald-800 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Leaf className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-black text-emerald-800 uppercase tracking-wider mb-1.5">
                  Health First
                </div>
                <h3 className="font-display text-base font-bold text-stone-900 mb-1.5">
                  Zero Palm Oil, Pure Desi Ghee
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  Cooked exclusively with cold-pressed mustard oil and finished with authentic A2 cow desi ghee — light and gut-friendly every day.
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-[11px] font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Zero bloating, 100% pure</span>
              </div>
            </div>

            {/* Card 2: Fresh Live Flame Phulkas */}
            <div className="w-[260px] xs:w-[280px] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FAF7F2] hover:bg-white p-5 rounded-2xl border border-stone-200 hover:border-amber-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-100/80 border border-amber-200 text-amber-800 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Flame className="w-5 h-5 text-amber-700" />
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[9px] font-black text-amber-800 uppercase tracking-wider mb-1.5">
                  Freshly Baked
                </div>
                <h3 className="font-display text-base font-bold text-stone-900 mb-1.5">
                  Live Tawa Phulkas (Hot &amp; Soft)
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  100% whole wheat chakki atta puffed on live iron tawas 45 mins before delivery. Brushed with ghee, stays soft for hours.
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-[11px] font-bold text-amber-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Zero maida • Soft for hours</span>
              </div>
            </div>

            {/* Card 3: 1-Tap Skip Refund to Wallet */}
            <div className="w-[260px] xs:w-[280px] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FAF7F2] hover:bg-white p-5 rounded-2xl border border-stone-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-100/80 border border-blue-200 text-blue-800 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Wallet className="w-5 h-5 text-blue-700" />
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[9px] font-black text-blue-800 uppercase tracking-wider mb-1.5">
                  100% Flexible
                </div>
                <h3 className="font-display text-base font-bold text-stone-900 mb-1.5">
                  1-Tap Skip Refund To Wallet
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  Out with friends or travelling? Skip scheduled meals with 1 tap. 100% of your meal cost is instantly refunded to your wallet.
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-[11px] font-bold text-blue-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Zero wasted meal money</span>
              </div>
            </div>

            {/* Card 4: Insulated Stainless Steel Tiffins */}
            <div className="w-[260px] xs:w-[280px] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FAF7F2] hover:bg-white p-5 rounded-2xl border border-stone-200 hover:border-red-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-red-100/80 border border-red-200 text-red-800 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-5 h-5 text-[#B91C1C]" />
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[9px] font-black text-[#B91C1C] uppercase tracking-wider mb-1.5">
                  Eco &amp; Hot
                </div>
                <h3 className="font-display text-base font-bold text-stone-900 mb-1.5">
                  Insulated Stainless Steel
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  Packed in food-grade insulated 3-tier stainless steel containers. Arrives 75°C hot with zero toxic plastic contact.
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-[11px] font-bold text-red-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" />
                <span>Plastic-free • 75°C piping hot</span>
              </div>
            </div>

            {/* Card 5: Punctual Doorstep Delivery */}
            <div className="w-[260px] xs:w-[280px] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FAF7F2] hover:bg-white p-5 rounded-2xl border border-stone-200 hover:border-purple-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-100/80 border border-purple-200 text-purple-800 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Clock className="w-5 h-5 text-purple-700" />
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-[9px] font-black text-purple-800 uppercase tracking-wider mb-1.5">
                  Punctual Slots
                </div>
                <h3 className="font-display text-base font-bold text-stone-900 mb-1.5">
                  Punctual Doorstep Delivery
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  Delivered right to your hostel gate, office reception, or home doorstep in predictable lunch and dinner slots with live tracking.
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-[11px] font-bold text-purple-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Live GPS delivery tracking</span>
              </div>
            </div>

            {/* Card 6: Honest Daily Pricing */}
            <div className="w-[260px] xs:w-[280px] sm:w-[300px] md:w-[320px] shrink-0 snap-start bg-[#FAF7F2] hover:bg-white p-5 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-100/80 border border-amber-300 text-amber-900 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Award className="w-5 h-5 text-amber-600" />
                </div>
                <div className="inline-block px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[9px] font-black text-amber-900 uppercase tracking-wider mb-1.5">
                  Honest Value
                </div>
                <h3 className="font-display text-base font-bold text-stone-900 mb-1.5">
                  Thalis Starting at Just ₹40/Meal
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  Full 5-item homestyle thalis (dal, seasonal sabzi, paneer/curry, rice &amp; rotis). Clean, healthy, and pocket-friendly.
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-[11px] font-bold text-amber-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Plans from ₹1,200/mo • Pause anytime</span>
              </div>
            </div>

          </div>

          {/* Reassurance Strip */}
          <div className="mt-5 px-4 py-2.5 rounded-xl bg-stone-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-stone-300"><strong>Zero lock-in:</strong> Pause anytime, skip meals with 1 tap, or change plans with 0 penalties.</span>
            </div>
            <a
              href="#pricing"
              className="text-amber-300 hover:text-white font-medium text-xs underline cursor-pointer shrink-0"
            >
              Explore plans →
            </a>
          </div>

        </div>
      </section>

      {/* ── 4. CRAVING SOMETHING EXTRA? ── */}
      <section className="py-14 sm:py-16 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-800 text-[11px] font-medium mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
              <span className="uppercase tracking-wider text-[10px]">Subscriber perk • 5% off on meal add-ons</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 mb-2 tracking-tight">
              Popular Dishes &amp; <span className="text-[#B91C1C]">Extra Add-on Order</span>
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm leading-relaxed mb-4">
              Add extra rotis, shahi paneer, dal makhani, desserts, or cold lassi directly into your daily tiffin with 1 tap.
            </p>
            <Link
              to="/extra-orders"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-bold text-xs shadow-md shadow-red-950/20 transition-all cursor-pointer active:scale-95"
            >
              <Sparkles size={14} className="text-amber-300" />
              <span>Open Popular Dishes Order Page →</span>
            </Link>
          </div>

          {(() => {
            const allExtrasList = dynamicExtras;
            const initialExtrasList = allExtrasList.slice(0, 6);
            const displayedExtras = showAllExtras ? allExtrasList : initialExtrasList;
            const remainingCount = Math.max(0, allExtrasList.length - initialExtrasList.length);

            return (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
                  {displayedExtras.map((item, i) => {
                    const discounted = getDiscounted(item.original);

                    return (
                      <div
                        key={i}
                        className="bg-white hover:bg-stone-50/50 p-4 rounded-2xl border border-stone-200 hover:border-stone-300 shadow-2xs hover:shadow-xs transition text-center group relative overflow-hidden flex flex-col justify-between"
                      >
                        <div className="absolute top-0 right-0 bg-[#B91C1C] text-white text-[9px] font-semibold px-2 py-0.5 rounded-bl-lg z-10">
                          -5%
                        </div>

                        <div>
                          <div className="w-16 h-16 mx-auto rounded-xl overflow-hidden mb-2.5 bg-stone-100">
                            <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <h4 className="font-semibold text-stone-900 text-xs leading-snug mb-1 truncate">
                            {item.name}
                          </h4>
                          <div className="flex items-center justify-center gap-1.5 mb-2.5">
                            <span className="text-stone-400 text-[11px] line-through">₹{item.original}</span>
                            <span className="text-[#B91C1C] text-xs font-bold tabular-nums">
                              ₹{discounted}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 w-full mt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenInstantExtra(item)}
                            className="w-full py-1.5 rounded-lg text-xs font-medium bg-[#B91C1C] hover:bg-[#991B1B] text-white transition flex items-center justify-center gap-1 cursor-pointer"
                            title="Direct 1-Tap order with your next tiffin"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Pack with meal</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Extra Addon Notification Banner */}
                {extraNotification && (
                  <div className={`mt-6 p-3.5 rounded-xl flex items-center justify-between gap-4 max-w-xl mx-auto shadow-xs animate-fade-in ${extraNotification.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border border-amber-200 text-amber-900'
                    }`}>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${extraNotification.type === 'success' ? 'text-emerald-600' : 'text-[#B91C1C]'}`} />
                      <span className="text-xs font-medium">{extraNotification.msg}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {extraNotification.orderId ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/track/${extraNotification.orderId}`)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          Track order →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate('/cart')}
                          className="px-2.5 py-1 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          View cart
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExtraNotification(null)}
                        className="p-1 hover:bg-black/5 rounded-lg text-stone-400 hover:text-stone-600 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* See More Toggle */}
                {remainingCount > 0 && (
                  <div className="text-center mt-10 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAllExtras(!showAllExtras)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-stone-200 text-stone-900 hover:bg-stone-50 font-bold rounded-2xl shadow-xs transition-all cursor-pointer text-xs sm:text-sm"
                    >
                      {showAllExtras ? (
                        <>
                          <ChevronUp className="w-4 h-4" /> Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" /> Quick View ({remainingCount} more)
                        </>
                      )}
                    </button>
                    <Link
                      to="/extra-orders"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-bold rounded-2xl shadow-md shadow-red-950/20 transition-all cursor-pointer text-xs sm:text-sm active:scale-95"
                    >
                      <Sparkles size={15} className="text-amber-300" />
                      <span>Open Full Popular Dishes Menu Page →</span>
                    </Link>
                  </div>
                )}
              </>
            );
          })()}

        </div>
      </section>



      {/* ── 6. FREQUENTLY ASKED QUESTIONS (ACCORDION) ───────────── */}
      <section className="py-14 sm:py-18 bg-white border-b border-stone-200 relative overflow-hidden">
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-800 text-[11px] font-medium mb-3">
              <HelpCircle className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span className="tracking-wider uppercase text-[10px]">Mess FAQs & policies</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 mb-2 tracking-tight">
              Frequently asked <span className="text-[#B91C1C]">questions</span>
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
              Everything you need to know about mess subscriptions, daily skips, pausing meals, and payment flexibility.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className={`rounded-xl transition overflow-hidden border ${isOpen
                      ? 'bg-stone-50/60 border-stone-300 shadow-xs'
                      : 'bg-white hover:bg-stone-50/40 border-stone-200'
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 flex-1">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 transition ${isOpen ? 'bg-red-50 border border-red-200 text-[#B91C1C]' : 'bg-stone-100 border border-stone-200 text-stone-700'
                        }`}>
                        {faq.icon}
                      </div>
                      <div>
                        <div className="inline-block px-2 py-0.5 rounded bg-stone-100 text-[10px] font-medium text-stone-600 uppercase tracking-wider mb-0.5">
                          {faq.tag}
                        </div>
                        <h3 className={`font-semibold text-xs sm:text-sm transition-colors leading-snug ${isOpen ? 'text-stone-900' : 'text-stone-800 group-hover:text-[#B91C1C]'
                          }`}>
                          {faq.q}
                        </h3>
                      </div>
                    </div>

                    <div className={`w-7 h-7 rounded-full flex items-center justify-center transition shrink-0 ${isOpen
                        ? 'bg-[#B91C1C] text-white rotate-180'
                        : 'bg-stone-100 text-stone-500 group-hover:text-stone-900'
                      }`}>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 border-t border-stone-100">
                      <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-3 pl-[48px]">
                        {faq.a}
                      </p>
                      {faq.tip && (
                        <div className="ml-[48px] p-3 rounded-lg bg-amber-50/80 border border-amber-200/80 flex items-start gap-2 text-xs text-amber-950 font-medium">
                          <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                          <span>{faq.tip}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Help WhatsApp Box */}
          <div className="mt-8 p-4.5 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-9 h-9 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-[#B91C1C] shrink-0">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-semibold text-stone-900 text-xs sm:text-sm">Have questions about daily meal plans or delivery?</h4>
                <p className="text-xs text-stone-500">Our meal coordinator replies on WhatsApp within a few minutes.</p>
              </div>
            </div>
            <a
              href="https://wa.me/919876543210?text=Hello%2C%20I%20have%20a%20question%20about%20Bitez%20mess%20plans"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

        </div>
      </section>

      {/* ── 7. MANAGE EVERYTHING FROM THE APP ── */}
      <section className="py-14 sm:py-18 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl p-6 sm:p-10 lg:p-12 bg-stone-900 text-white border border-stone-800 shadow-lg overflow-hidden">

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* LEFT: Headline, Bento Grid & Action Buttons */}
              <div className="lg:col-span-7 text-center lg:text-left space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 bg-stone-800 border border-stone-700 text-stone-200 rounded-full px-3.5 py-1 text-xs font-medium mb-3.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Personal meal dashboard • Web & mobile</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-snug mb-2.5">
                    Manage your meal plan from any device
                  </h2>
                  <p className="text-stone-300 text-xs sm:text-sm max-w-xl mx-auto lg:mx-0 leading-relaxed">
                    Skip upcoming meals for instant wallet credit, inspect weekly menus, pack extra sides at ₹0 delivery fee, and track dispatch live.
                  </p>
                </div>

                {/* 6 Feature Bento Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left">
                  {[
                    { icon: SkipForward, title: 'Skip meals', sub: '100% Wallet credit' },
                    { icon: CalendarDays, title: 'Weekly timetable', sub: '3 Meals rotating daily' },
                    { icon: Bike, title: 'Live OTP tracking', sub: 'Doorstep dispatch' },
                    { icon: Plus, title: 'Pack extras', sub: '₹0 Delivery fee' },
                    { icon: Wallet, title: 'Bitez wallet', sub: 'Instant refund balance' },
                    { icon: Bell, title: 'Smart alerts', sub: 'Packing & arrival notice' },
                  ].map((f, i) => {
                    const Icon = f.icon;
                    return (
                      <div
                        key={i}
                        className="rounded-xl p-3 border border-stone-800 bg-stone-800/60 transition flex items-center gap-2.5"
                      >
                        <div className="w-7 h-7 rounded-lg bg-stone-700/60 text-stone-300 flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-xs leading-tight truncate text-white">{f.title}</p>
                          <p className="text-[11px] text-stone-400 truncate mt-0.5">{f.sub}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Interactive Action CTAs */}
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center lg:justify-start pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(user ? '/dashboard' : '/login?redirect=/dashboard')}
                    className="inline-flex items-center justify-center gap-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white px-6 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition cursor-pointer"
                  >
                    <span>Open my dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/timetable')}
                    className="inline-flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 px-5 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-stone-400" />
                    <span>Weekly timetable</span>
                  </button>
                </div>
              </div>

              {/* RIGHT: Phone Screen Live Preview */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-[280px] bg-stone-900 rounded-[2rem] p-3 shadow-xl border border-stone-800 relative">
                  {/* Top Notch */}
                  <div className="w-20 h-3.5 bg-stone-800 rounded-b-xl mx-auto mb-2" />

                  {/* Phone Screen */}
                  <div className="bg-[#FAF7F2] rounded-[1.5rem] p-3.5 space-y-2.5 text-stone-900">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-[#B91C1C]">Dining smart pass</p>
                        <p className="text-xs font-bold text-stone-900">{user?.name || 'Rahul Kumar'}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">
                        Verified
                      </span>
                    </div>

                    {/* Mini Meal Balance Card */}
                    <div className="bg-white rounded-xl p-3 border border-stone-200 shadow-2xs">
                      <div className="flex items-center justify-between text-[10px] font-medium text-stone-500 mb-1">
                        <span>Meal balance</span>
                        <span className="text-[#B91C1C] font-semibold tabular-nums">58 / 60</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                        <div className="h-full w-[96%] bg-[#B91C1C] rounded-full" />
                      </div>
                    </div>

                    {/* Mini Live Delivery Card */}
                    <div className="bg-stone-900 rounded-xl p-3 text-white border border-stone-800">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-stone-300">
                        <span>Today&apos;s lunch</span>
                        <span className="bg-stone-800 px-2 py-0.5 rounded text-emerald-400 font-mono">OTP: 4821</span>
                      </div>
                      <p className="text-xs font-semibold mt-1 text-white">Out for delivery to room 204</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">Tagore hostel doorstep</p>
                    </div>

                    {/* Quick App Pills */}
                    <div className="grid grid-cols-3 gap-1 pt-0.5 text-center">
                      {[
                        { icon: SkipForward, t: 'Skip' },
                        { icon: Plus, t: 'Extras' },
                        { icon: Wallet, t: 'Wallet' }
                      ].map((b, idx) => {
                        const Icon = b.icon;
                        return (
                          <div key={idx} className="bg-white border border-stone-200 rounded-lg py-1.5 text-[10px] font-medium text-stone-700 flex flex-col items-center gap-0.5">
                            <Icon className="w-3.5 h-3.5 text-stone-600" />
                            <span>{b.t}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 8. GET IN TOUCH & KITCHEN CONTACT FORM ──────────────── */}
      <section id="contact" className="py-14 sm:py-18 bg-white border-b border-stone-200 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-800 text-[11px] font-medium mb-3">
              <Phone className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span className="tracking-wider uppercase text-[10px]">Mess desk & kitchen support</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 mb-2 tracking-tight">
              Have questions? <span className="text-[#B91C1C]">Contact us</span>
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">
              Want a custom family plan, trial thali, office bulk delivery, or have a question? Talk directly with our meal desk manager.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left Column: Direct Contacts & Operational Hours */}
            <div className="lg:col-span-5 space-y-4">

              {/* WhatsApp & Call Direct Action Card */}
              <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-stone-200 shadow-xs">
                <h3 className="text-base font-semibold text-stone-900 mb-1">
                  Instant kitchen hotline
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-5">
                  For immediate delivery updates, diet changes, or doorstep delivery coordination:
                </p>

                <div className="space-y-2.5">
                  <a
                    href="https://wa.me/919876543210?text=Hi%20Bitez%2C%20I%20want%20to%20know%20more%20about%20your%20mess%20subscription%20plans"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <MessageCircle className="w-4 h-4 text-white" />
                      <span>Chat on WhatsApp</span>
                    </span>
                    <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-medium">Fastest</span>
                  </a>

                  <a
                    href="tel:+919876543210"
                    className="flex items-center justify-between p-3 rounded-xl bg-white border border-stone-200 text-stone-800 hover:border-stone-300 font-medium text-xs transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-stone-600" />
                      <span>+91 98765 43210</span>
                    </span>
                    <span className="text-[10px] text-stone-400">Direct Call</span>
                  </a>

                  <a
                    href="mailto:support@bitez.in"
                    className="flex items-center justify-between p-3 rounded-xl bg-white border border-stone-200 text-stone-800 hover:border-stone-300 font-medium text-xs transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-stone-600" />
                      <span>support@bitez.in</span>
                    </span>
                    <span className="text-[10px] text-stone-400">Email</span>
                  </a>
                </div>
              </div>

              {/* Kitchen Address & Meal Dispatch Timings */}
              <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-stone-200 text-xs text-stone-600 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-[#B91C1C] shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5 text-xs">Central Kitchen Location</strong>
                    Sector 4, Central Kitchen &amp; Distribution Hub
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-stone-200">
                  <div className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-stone-900 font-semibold mb-0.5 text-xs">Daily Meal Timings</strong>
                    Breakfast (8:00–9:30 AM) • Lunch (12:00–1:30 PM) • Dinner (7:30–9:00 PM)
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Interactive Form */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs">

                {contactSuccess ? (
                  <div className="text-center py-8 px-4 animate-scale-in">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center mx-auto mb-3 text-xl shadow-inner">
                      ✓
                    </div>
                    <h3 className="font-display text-xl font-bold text-stone-900 mb-1">
                      Message received
                    </h3>
                    <p className="text-stone-600 text-xs sm:text-sm max-w-md mx-auto mb-5 leading-relaxed">
                      Thank you, <strong className="text-stone-900">{contactForm.name}</strong>. Our kitchen manager will review your request and get in touch with you at <strong className="text-[#B91C1C]">{contactForm.phone}</strong> shortly.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <a
                        href={`https://wa.me/919876543210?text=Hi%20Bitez%2C%20I%20just%20submitted%20a%20form%20for%20${encodeURIComponent(contactForm.name)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition"
                      >
                        Follow up on WhatsApp →
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setContactSuccess(false);
                          setContactForm({
                            name: user?.name || '',
                            phone: user?.phone || '',
                            email: user?.email || '',
                            category: 'mess_plan',
                            location: selectedLocation?.name || 'Hostel Block A',
                            message: '',
                          });
                        }}
                        className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium text-xs transition"
                      >
                        Send another message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-stone-900 mb-1">
                        Send us a message
                      </h3>
                      <p className="text-xs text-stone-500">
                        Fill out your details and we&apos;ll get back to you right away.
                      </p>
                    </div>

                    {/* Name & Phone Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Your name *
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                            placeholder="e.g. Rahul Sharma"
                            className="w-full px-3.5 py-2 pl-9 rounded-lg bg-stone-50 border border-stone-200 text-xs sm:text-sm font-medium text-stone-900 placeholder-stone-400 focus:bg-white focus:ring-1 focus:ring-[#B91C1C] outline-none transition"
                          />
                          <User className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Phone / WhatsApp number *
                        </label>
                        <div className="relative">
                          <input
                            type="tel"
                            required
                            value={contactForm.phone}
                            onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                            placeholder="e.g. 9876543210"
                            className="w-full px-3.5 py-2 pl-9 rounded-lg bg-stone-50 border border-stone-200 text-xs sm:text-sm font-medium text-stone-900 placeholder-stone-400 focus:bg-white focus:ring-1 focus:ring-[#B91C1C] outline-none transition"
                          />
                          <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                        </div>
                      </div>
                    </div>

                    {/* Delivery Location & Category Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Delivery Area (Hostel / Society / Office / PG)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={contactForm.location}
                            onChange={(e) => setContactForm({ ...contactForm, location: e.target.value })}
                            placeholder="e.g. Sector 4 / City Centre / Tagore Hostel"
                            className="w-full px-3.5 py-2 pl-9 rounded-lg bg-stone-50 border border-stone-200 text-xs sm:text-sm font-medium text-stone-900 placeholder-stone-400 focus:bg-white focus:ring-1 focus:ring-[#B91C1C] outline-none transition"
                          />
                          <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Inquiry type
                        </label>
                        <select
                          value={contactForm.category}
                          onChange={(e) => setContactForm({ ...contactForm, category: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg bg-stone-50 border border-stone-200 text-xs sm:text-sm font-medium text-stone-900 focus:bg-white focus:ring-1 focus:ring-[#B91C1C] outline-none transition cursor-pointer"
                        >
                          <option value="mess_plan">Daily mess subscription or trial</option>
                          <option value="bulk_corporate">Corporate, office & bulk PG delivery</option>
                          <option value="diet_request">Custom diet or family meal request</option>
                          <option value="general">General question & feedback</option>
                        </select>
                      </div>
                    </div>

                    {/* Message Box */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Your message / requirements
                      </label>
                      <textarea
                        rows={3}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder="Tell us your room number, preferred delivery time, trial meal request, or any questions you have..."
                        className="w-full p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs sm:text-sm font-normal text-stone-900 placeholder-stone-400 focus:bg-white focus:ring-1 focus:ring-[#B91C1C] outline-none transition resize-none"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={contactSubmitting}
                      className="w-full py-2.5 px-5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-xs"
                    >
                      {contactSubmitting ? (
                        <span>Sending message...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Send message to kitchen team</span>
                        </>
                      )}
                    </button>

                    <p className="text-[11px] text-stone-400 text-center pt-0.5">
                      Your details are kept confidential and only used for your meal delivery coordination.
                    </p>
                  </form>
                )}

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ── 8. SELECTED PLAN CONFIRMATION MODAL ─────────────────── */}
      {selectedPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border-2 border-stone-200 relative my-8">
            <button
              type="button"
              onClick={() => {
                setSelectedPlanModal(null);
                setHasExistingSubError(false);
              }}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Plan Header */}
            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-[#B91C1C] flex items-center justify-center mx-auto mb-2 text-2xl shadow-inner">
                🍱
              </div>
              <h3 className="font-display text-2xl font-bold text-stone-900">
                {selectedPlanModal.name}
              </h3>
              <p className="text-xs font-semibold text-[#B91C1C] mt-0.5">
                {selectedPlanModal.meals}
              </p>
            </div>

            {/* Price & Billing Summary */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-stone-200 mb-5 space-y-2 text-sm">
              <div className="flex justify-between items-center text-stone-600">
                <span>Billing Frequency:</span>
                <span className="font-bold text-stone-900 uppercase text-xs px-2.5 py-0.5 rounded-full bg-red-50 text-[#B91C1C] border border-red-200/80">
                  {billingCycle === 'semester' ? 'Semester Pass (15% OFF)' : 'Monthly Plan'}
                </span>
              </div>
              <div className="flex justify-between items-center text-stone-600">
                <span>Effective Total:</span>
                <span className="font-display font-black text-stone-900 text-xl text-[#B91C1C]">
                  ₹{billingCycle === 'semester' ? Math.round(selectedPlanModal.price * 6) : selectedPlanModal.price}
                  <span className="text-xs font-normal text-stone-500 ml-1">
                    {billingCycle === 'semester' ? '/ 6 months' : '/ month'}
                  </span>
                </span>
              </div>
              <div className="flex justify-between text-stone-800 font-semibold text-xs pt-2 border-t border-stone-200">
                <span>Tasting Guarantee:</span>
                <span className="text-emerald-700 flex items-center gap-1 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> 3-Day Tasting Refund Protection
                </span>
              </div>
            </div>

            {/* Delivery Preferences Form */}
            <div className="space-y-4 mb-5 text-left">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B91C1C]" /> Delivery Address (Hostel / Society / Office / PG)
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {['Sector 4', 'City Centre', 'Tagore Hostel', 'Mukherjee PG'].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHostel(h)}
                      className={`py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all border text-left cursor-pointer ${hostel === h
                          ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={hostel}
                  onChange={(e) => setHostel(e.target.value)}
                  placeholder="Or enter custom address / society / hostel"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-[#B91C1C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Room / Flat / Desk No.
                  </label>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="e.g. 204 or Flat 3B"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-[#B91C1C] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Delivery Zone
                  </label>
                  <select
                    value={zoneCode}
                    onChange={(e) => setZoneCode(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-[#B91C1C] bg-white font-medium"
                  >
                    {deliveryZones.length > 0 ? (
                      deliveryZones.map((z: any) => (
                        <option key={z.id || z.code} value={z.code}>
                          {z.code} ({z.name})
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="NC-01">NC-01 (North Campus)</option>
                        <option value="SC-02">SC-02 (South Campus)</option>
                        <option value="MN-03">MN-03 (Mukherjee Nagar)</option>
                        <option value="GT-04">GT-04 (GTB Nagar)</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-[#B91C1C]" /> Dietary Preference
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'Standard Homestyle', label: '🥦 Homestyle Veg' },
                    { key: 'Pure Vegetarian', label: '🌱 Pure Vegetarian' },
                    { key: 'Jain Food', label: '🥗 Jain (No Garlic)' },
                    { key: 'High Protein', label: '💪 High Protein' }
                  ].map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setDietPreference(d.key)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border text-left cursor-pointer ${dietPreference === d.key
                          ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-[#B91C1C]" /> Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'Bitez Wallet', label: `Wallet (₹${user?.walletBalance ?? 0})` },
                    { key: 'UPI / Online QR', label: 'UPI / Online' },
                    { key: 'Cash on 1st Delivery', label: 'Pay on Delivery' }
                  ].map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setPaymentMethod(p.key)}
                      className={`py-1.5 px-1.5 rounded-xl text-[11px] font-bold transition-all border text-center cursor-pointer truncate ${paymentMethod === p.key
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Subscription Conflict Warning & Upgrade Option */}
            {(hasExistingSubError || user?.activeSubscription) && (
              <div className="p-3.5 mb-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs text-left">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold mb-0.5">Active Mess Subscription Detected</p>
                    <p className="text-amber-800 leading-snug">
                      You already have an active subscription! Subscribing will switch and upgrade your daily deliveries to this plan.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {subSuccess && (
              <div className="p-3.5 mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
                {subSuccess}
              </div>
            )}

            <div className="space-y-2.5">
              {hasExistingSubError || user?.activeSubscription ? (
                <button
                  type="button"
                  onClick={() => handleInstantSubscribe(true)}
                  disabled={subscribing}
                  className="w-full py-3.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-extrabold text-sm text-center block shadow-[0_3px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50"
                >
                  {subscribing ? 'Upgrading Plan...' : '⚡ Confirm & Upgrade to This Plan'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleInstantSubscribe(false)}
                  disabled={subscribing}
                  className="w-full py-3.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-extrabold text-sm text-center block shadow-[0_3px_0_0_#7f1d1d] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer disabled:opacity-50"
                >
                  {subscribing ? 'Activating Subscription...' : '⚡ Activate Mess Subscription Now'}
                </button>
              )}

              <a
                href={`https://wa.me/919876543210?text=Hi%20Bitez%2C%20I%20want%20to%20subscribe%20to%20the%20${encodeURIComponent(selectedPlanModal.name)}%20at%20%E2%82%B9${selectedPlanModal.price}%2Fmo%20for%20${encodeURIComponent(hostel)}%20Room%20${encodeURIComponent(room)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs text-center block transition-all cursor-pointer border border-stone-200"
              >
                Or Chat with Manager on WhatsApp 💬
              </a>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlanModal(null);
                  setHasExistingSubError(false);
                }}
                className="w-full py-2 text-xs font-bold text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                Close &amp; Compare Other Plans
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 1-TAP INSTANT EXTRA ADD-ON ORDER MODAL ── */}
      {selectedExtraModal && (
        <OrderExtraModal
          isOpen={!!selectedExtraModal}
          onClose={() => setSelectedExtraModal(null)}
          item={selectedExtraModal}
          subscription={currentSub}
          user={user}
          onSuccess={(newOrder) => {
            const orderId = newOrder?.orderId || newOrder?._id || 'CONFIRMED';
            setSelectedExtraModal(null);
            setExtraNotification({
              msg: `🎉 Extra Order #${orderId} confirmed! Dispatched with your meal.`,
              type: 'success',
              orderId
            });
            refreshUser();
          }}
        />
      )}

      {/* Skip Meal Modal (when browsing plans) */}
      {currentSub && (
        <SkipMealModal
          isOpen={skipModalOpen}
          onClose={() => setSkipModalOpen(false)}
          subscription={currentSub}
          userWalletBalance={user?.walletBalance || 0}
          onSuccess={handleSkipSuccess}
        />
      )}

    </div>
  );
};

export default Subscriptions;