import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import {
  Wallet,
  Utensils,
  Package,
  TrendingUp,
  Crown,
  Plus,
  Truck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  CreditCard,
  User,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  MapPin,
  Edit3,
  Printer,
  QrCode,
  ShieldCheck,
  Shield,
  ChevronRight,
  RefreshCw,
  X,
  Check,
  Flame,
  HelpCircle,
  Phone,
  LayoutDashboard,
  CalendarDays,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Star,
  FileText,
  Copy,
  Award,
  Lock,
  Search,
  SkipForward,
  Pause,
  Zap,
  Play,
  ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { ordersAPI, subscriptionsAPI, menuAPI, extrasAPI } from '../services/api';
import SkipMealModal from '../components/SkipMealModal';
import OrderExtraModal from '../components/OrderExtraModal';
import MealLoadingScreen from '../components/MealLoadingScreen';

const DEFAULT_DASHBOARD_EXTRAS = [
  { _id: 'extra-1', id: 'extra-1', name: 'Extra Butter Roti (2 pcs)', price: 15, category: 'Roti', image: 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-2', id: 'extra-2', name: 'Fresh Paneer Bhurji', price: 45, category: 'Side', image: 'https://images.pexels.com/photos/9738981/pexels-photo-9738981.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-3', id: 'extra-3', name: 'Hot Gulab Jamun (2 pcs)', price: 30, category: 'Sweet', image: 'https://images.pexels.com/photos/13435133/pexels-photo-13435133.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-4', id: 'extra-4', name: 'Fresh Curd / Boondi Raita', price: 20, category: 'Side', image: 'https://images.pexels.com/photos/4113888/pexels-photo-4113888.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-5', id: 'extra-5', name: 'Chilled Sweet Lassi', price: 35, category: 'Beverage', image: 'https://images.pexels.com/photos/10153303/pexels-photo-10153303.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-6', id: 'extra-6', name: 'Boiled Eggs (2 pcs)', price: 25, category: 'Side', image: 'https://images.pexels.com/photos/824635/pexels-photo-824635.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-7', id: 'extra-7', name: 'Mango / Banana Shake', price: 50, category: 'Beverage', image: 'https://images.pexels.com/photos/3625372/pexels-photo-3625372.jpeg?auto=compress&cs=tinysrgb&w=200' },
  { _id: 'extra-8', id: 'extra-8', name: 'Steamed Jeera Rice Bowl', price: 40, category: 'Side', image: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=200' }
];

// Fallback demo subscription for Admin preview or testing
const DEMO_ADMIN_SUBSCRIPTION = {
  _id: 'sub_admin_preview',
  status: 'active',
  planId: {
    _id: 'plan_deluxe',
    name: 'Standard Executive Veg Thali',
    price: 3200,
    mealsPerDay: 2,
    description: 'Fresh lunch & dinner with rotis, sabzi, dal, rice & sweet'
  },
  billingCycle: 'monthly',
  remainingMeals: 48,
  totalMeals: 60,
  startDate: new Date().toISOString(),
  endDate: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000).toISOString(),
  hostelAddress: 'Tagore Hostel, Room 204',
  room: '204',
  zoneCode: 'Z-1',
  dietPreference: 'Homestyle North Indian Veg',
  skipHistory: [
    {
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      mealType: 'Dinner',
      reason: 'Exam night preparation',
      walletRefund: 50
    }
  ]
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, topupWallet, refreshUser, hasActiveSub, isLoading: authLoading, updateProfile } = useAuth();
  const { addToCart } = useCart();

  const [activeTab, setActiveTab] = useState<'overview' | 'subscription' | 'orders' | 'wallet' | 'profile'>('overview');
  const [orders, setOrders] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [todayMenu, setTodayMenu] = useState<any>(null);
  const [extraItems, setExtraItems] = useState<any[]>(DEFAULT_DASHBOARD_EXTRAS);
  const [loading, setLoading] = useState(true);

  // All Extras "See More" View / Modal state
  const [allExtrasModalOpen, setAllExtrasModalOpen] = useState(false);
  const [extrasCategoryFilter, setExtrasCategoryFilter] = useState<'All' | 'Roti' | 'Side' | 'Sweet' | 'Beverage'>('All');
  const [extrasSearchQuery, setExtrasSearchQuery] = useState('');

  // Helper to categorize extra items
  const getCategoryForExtra = (item: any): string => {
    if (item.category) return item.category;
    const n = (item.name || '').toLowerCase();
    if (n.includes('roti') || n.includes('paratha') || n.includes('naan')) return 'Roti';
    if (n.includes('jamun') || n.includes('rasmalai') || n.includes('sweet') || n.includes('halwa')) return 'Sweet';
    if (n.includes('lassi') || n.includes('shake') || n.includes('chaas') || n.includes('milk')) return 'Beverage';
    return 'Side';
  };

  const filteredAllExtras = extraItems.filter(item => {
    const matchesSearch = !extrasSearchQuery || item.name.toLowerCase().includes(extrasSearchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (extrasCategoryFilter === 'All') return true;
    const cat = getCategoryForExtra(item).toLowerCase();
    if (extrasCategoryFilter === 'Roti') return cat.includes('roti');
    if (extrasCategoryFilter === 'Side') return cat.includes('side') || cat.includes('sabji') || cat.includes('curd');
    if (extrasCategoryFilter === 'Sweet') return cat.includes('sweet') || cat.includes('dessert');
    if (extrasCategoryFilter === 'Beverage') return cat.includes('beverage') || cat.includes('drink');
    return true;
  });

  // Extra add-on meal bundling modal state
  const [selectedExtraItem, setSelectedExtraItem] = useState<any | null>(null);
  const [extraModalOpen, setExtraModalOpen] = useState(false);
  const [attachedMealExtras, setAttachedMealExtras] = useState<any[]>([]);
  const [mealDeliveryStatus, setMealDeliveryStatus] = useState<any>(null);
  const [mealTimings, setMealTimings] = useState<any>(null);

  // Top-up form state
  const [topupAmount, setTopupAmount] = useState<number>(500);
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupSuccess, setTopupSuccess] = useState('');

  // Preference edit modal state
  const [prefModalOpen, setPrefModalOpen] = useState(false);
  const [editHostel, setEditHostel] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editDiet, setEditDiet] = useState('Homestyle North Indian Veg');
  const [editNotes, setEditNotes] = useState('Ring bell or leave outside door');
  const [prefSaving, setPrefSaving] = useState(false);

  // Digital Pass Print / View Modal
  const [passModalOpen, setPassModalOpen] = useState(false);

  // Official Fee Invoice Modal
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Meal Rating & Feedback
  const [mealRating, setMealRating] = useState<number>(5);
  const [ratingTags, setRatingTags] = useState<string[]>(['Hot & Fresh', 'Soft Rotis']);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Referral code copy state
  const [referralCopied, setReferralCopied] = useState(false);

  // Feedback toast message
  const [subMsg, setSubMsg] = useState('');
  const [isSkipModalOpen, setIsSkipModalOpen] = useState(false);
  const [instantExtraLoading, setInstantExtraLoading] = useState<string | null>(null);

  // Clean fallback images for extras to guarantee 0 broken images
  const fallbackImages: Record<string, string> = {
    'gulab jamun': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=compress&cs=tinysrgb&w=200',
    'rasmalai': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=compress&cs=tinysrgb&w=200',
    'extra roti': 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=compress&cs=tinysrgb&w=300',
    'roti': 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=compress&cs=tinysrgb&w=300',
    'paneer': 'https://images.pexels.com/photos/9738981/pexels-photo-9738981.jpeg?auto=compress&cs=tinysrgb&w=200',
    'curd': 'https://images.pexels.com/photos/4113888/pexels-photo-4113888.jpeg?auto=compress&cs=tinysrgb&w=200',
    'lassi': 'https://images.pexels.com/photos/10153303/pexels-photo-10153303.jpeg?auto=compress&cs=tinysrgb&w=200',
    'egg': 'https://images.pexels.com/photos/824635/pexels-photo-824635.jpeg?auto=compress&cs=tinysrgb&w=200',
    'rice': 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=200',
    'papad': 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=200',
  };

  const getExtraImage = (item: any) => {
    const rawUrl = (item.imageUrl || item.image || '').trim();
    if (rawUrl && !rawUrl.includes('10860591')) return rawUrl;
    const lower = (item.name || '').toLowerCase();
    for (const key of Object.keys(fallbackImages)) {
      if (lower.includes(key)) return fallbackImages[key];
    }
    return 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=compress&cs=tinysrgb&w=200';
  };

  const fetchDashboardData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [ordersRes, subRes, menuRes, extrasRes, attachedRes, mealStatusRes] = await Promise.allSettled([
        ordersAPI.getMyOrders(),
        subscriptionsAPI.getMine(),
        menuAPI.getToday(),
        extrasAPI.getAll(),
        ordersAPI.getAttachedMealExtras(),
        ordersAPI.getMealDeliveryStatus()
      ]);

      if (mealStatusRes.status === 'fulfilled') {
        if (mealStatusRes.value?.meals) {
          setMealDeliveryStatus(mealStatusRes.value.meals);
        }
        if (mealStatusRes.value?.timings) {
          setMealTimings(mealStatusRes.value.timings);
        }
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value?.orders) {
        setOrders(ordersRes.value.orders);
      }

      if (attachedRes.status === 'fulfilled' && attachedRes.value?.extras) {
        setAttachedMealExtras(attachedRes.value.extras);
      }

      if (subRes.status === 'fulfilled' && subRes.value?.subscription) {
        setSubscription(subRes.value.subscription);
        setEditHostel(subRes.value.subscription.hostelAddress?.split(',')[0] || user?.hostel || 'Tagore Hostel');
        setEditRoom(subRes.value.subscription.room || user?.room || '204');
        setEditDiet(subRes.value.subscription.dietPreference || user?.dietPreference || 'Homestyle North Indian Veg');
      } else {
        if (user?.role === 'admin') {
          setSubscription(DEMO_ADMIN_SUBSCRIPTION);
          setEditHostel(user?.hostel || 'Tagore Hostel');
          setEditRoom(user?.room || '204');
          setEditDiet(user?.dietPreference || 'Homestyle North Indian Veg');
        } else {
          setSubscription(null);
          setEditHostel(user?.hostel || 'Tagore Hostel');
          setEditRoom(user?.room || '204');
          setEditDiet(user?.dietPreference || 'Homestyle North Indian Veg');
        }
      }

      if (menuRes.status === 'fulfilled') {
        if (menuRes.value?.menu) setTodayMenu(menuRes.value.menu);
      }

      if (extrasRes.status === 'fulfilled' && extrasRes.value?.items && extrasRes.value.items.length > 0) {
        setExtraItems(extrasRes.value.items);
      } else {
        setExtraItems(prev => prev.length > 0 ? prev : DEFAULT_DASHBOARD_EXTRAS);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      fetchDashboardData(false);
    } else {
      fetchDashboardData(true);
    }
  }, [user?._id || user?.id]);

  // Current meal shift & countdown calculations in IST
  const getMealShiftInfo = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const utc = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    const ist = new Date(utc + istOffset);
    const mins = ist.getHours() * 60 + ist.getMinutes();

    const bTiming = mealTimings?.breakfast;
    const lTiming = mealTimings?.lunch;
    const dTiming = mealTimings?.dinner;

    // Shifts: Breakfast (<10:00 AM), Lunch (10:00 - 15:30), Dinner (15:30+)
    if (mins < 600) {
      const diffMins = Math.max(0, 600 - mins);
      return {
        name: bTiming?.label || 'Breakfast',
        emoji: '☀️',
        dishes: todayMenu?.breakfast || 'Aloo Paratha + Fresh Curd + Masala Chai',
        deliveryTime: bTiming?.deliveryTimeStr || '08:00 AM - 09:30 AM',
        cutoffTime: bTiming?.cutoffTimeStr || '07:30 AM',
        status: mins > 450 ? 'Dispatched to Hostel' : 'Cooking in Kitchen',
        step: mins > 450 ? 4 : 2,
        countdown: `${Math.floor(diffMins / 60)}h ${diffMins % 60}m`
      };
    } else if (mins < 930) {
      const diffMins = Math.max(0, 810 - mins); // delivery around 1:30 PM
      return {
        name: lTiming?.label || 'Lunch Thali',
        emoji: '🍱',
        dishes: todayMenu?.lunch || 'Paneer Butter Masala, Dal Tadka, 4 Butter Phulkas, Jeera Rice, Salad',
        deliveryTime: lTiming?.deliveryTimeStr || '12:30 PM - 02:00 PM',
        cutoffTime: lTiming?.cutoffTimeStr || '11:30 AM',
        status: mins > 750 ? 'Rider Out for Delivery (NC-01)' : mins > 660 ? 'Tiffins Packed in Insulated Boxes' : 'Fresh Cooking in Kitchen',
        step: mins > 750 ? 4 : mins > 660 ? 3 : 2,
        countdown: `${Math.floor(diffMins / 60)}h ${diffMins % 60}m`
      };
    } else {
      const diffMins = Math.max(0, 1230 - mins); // delivery around 8:30 PM
      return {
        name: dTiming?.label || 'Dinner Feast',
        emoji: '🌙',
        dishes: todayMenu?.dinner || 'Seasonal Mix Veg, Dal Makhani, 4 Butter Rotis, Steamed Rice, Boondi Raita',
        deliveryTime: dTiming?.deliveryTimeStr || '07:30 PM - 09:00 PM',
        cutoffTime: dTiming?.cutoffTimeStr || '07:00 PM',
        status: mins > 1170 ? 'Rider Out for Delivery (NC-01)' : mins > 1080 ? 'Packed in Insulated Tiffins' : 'Evening Batch Cooking',
        step: mins > 1170 ? 4 : mins > 1080 ? 3 : 2,
        countdown: `${Math.floor(diffMins / 60)}h ${diffMins % 60}m`
      };
    }
  };

  const currentShift = getMealShiftInfo();

  // Target meal slot based on current shift (Lunch / Dinner / Breakfast)
  const currentSlotTarget = currentShift.name.includes('Dinner')
    ? 'Dinner'
    : currentShift.name.includes('Breakfast')
    ? 'Breakfast'
    : 'Lunch';

  // Current meal extras: ONLY orders bundled with current/today's meal
  const currentMealExtras = useMemo(() => {
    if (!attachedMealExtras || attachedMealExtras.length === 0) return [];

    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const ist = new Date(now.getTime() + (now.getTimezoneOffset() * 60 * 1000) + istOffset);
    const todayStr = ist.toISOString().split('T')[0];

    // Filter to valid pack-with-meal orders only (ignore instant standalone orders)
    // ONLY show ACTIVE, IN-PROGRESS orders. Once delivered, cancelled, or refunded, remove immediately!
    const validOrders = attachedMealExtras.filter(o => 
      o.deliverWithMeal === true &&
      o.status !== 'delivered' &&
      o.deliveryStatus !== 'Delivered' &&
      o.statusStep !== 'delivered' &&
      o.status !== 'cancelled' &&
      o.status !== 'refunded'
    );

    if (validOrders.length === 0) return [];

    // 1. Strictly match today's date AND current meal slot (Lunch / Dinner)
    const todayCurrentSlotOrders = validOrders.filter(o => {
      const orderDate = o.attachedMealDate || (o.createdAt ? o.createdAt.split('T')[0] : '');
      const orderSlot = (o.attachedMealSlot || o.mealSlot || '').toLowerCase();
      const matchesSlot = orderSlot.includes(currentSlotTarget.toLowerCase());
      const isDateToday = !orderDate || orderDate === todayStr;
      return matchesSlot && isDateToday;
    });

    if (todayCurrentSlotOrders.length > 0) return todayCurrentSlotOrders;

    // 2. Active / pending orders placed today
    const todayActiveOrders = validOrders.filter(o => {
      const orderDate = o.attachedMealDate || (o.createdAt ? o.createdAt.split('T')[0] : '');
      const isDateToday = !orderDate || orderDate === todayStr;
      return isDateToday;
    });

    if (todayActiveOrders.length > 0) return todayActiveOrders;

    // 3. Most recent active / in-progress unfulfilled order for current/upcoming delivery
    const pendingOrders = validOrders.filter(o => 
      o.status === 'confirmed' || o.status === 'preparing' || o.status === 'packed' || o.status === 'on-the-way' || o.status === 'dispatched'
    );

    if (pendingOrders.length > 0) {
      const latestOrder = pendingOrders[0];
      const targetDate = latestOrder.attachedMealDate || (latestOrder.createdAt ? latestOrder.createdAt.split('T')[0] : '');
      const targetSlot = latestOrder.attachedMealSlot || latestOrder.mealSlot;

      // Do NOT show stale active orders from past dates
      if (targetDate && targetDate < todayStr) return [];

      return pendingOrders.filter(o => 
        (o.attachedMealDate || (o.createdAt ? o.createdAt.split('T')[0] : '')) === targetDate &&
        (o.attachedMealSlot || o.mealSlot) === targetSlot
      );
    }

    // Do NOT show past days or delivered orders!
    return [];
  }, [attachedMealExtras, currentSlotTarget]);

  // Topup Wallet
  const handleTopup = async (amount: number) => {
    setTopupLoading(true);
    setTopupSuccess('');
    try {
      await topupWallet(amount);
      await refreshUser();
      setTopupSuccess(`₹${amount} added successfully to your wallet!`);
      setTimeout(() => setTopupSuccess(''), 4000);
    } catch {
      alert('Wallet topup failed. Please try again.');
    } finally {
      setTopupLoading(false);
    }
  };

  // Check if current user is an active subscriber
  const isSubscriber = Boolean(hasActiveSub || (subscription && subscription.status === 'active'));

  // Live eligibility for Extra Food With Meal Only Policy
  const canPackBreakfast = Boolean(mealDeliveryStatus?.breakfast?.canAddExtra);
  const canPackLunch = Boolean(mealDeliveryStatus?.lunch?.canAddExtra);
  const canPackDinner = Boolean(mealDeliveryStatus?.dinner?.canAddExtra);
  const canPackAnyMeal = Boolean(canPackBreakfast || canPackLunch || canPackDinner);
  const activePackSlotName = canPackBreakfast ? 'Breakfast' : canPackLunch ? 'Lunch' : canPackDinner ? 'Dinner' : currentShift.name;

  const currentSlotKey = currentSlotTarget.toLowerCase();
  const currentSlotMeal = mealDeliveryStatus?.[currentSlotKey] || (
    mealDeliveryStatus?.breakfast?.canAddExtra ? mealDeliveryStatus?.breakfast :
    mealDeliveryStatus?.lunch?.canAddExtra ? mealDeliveryStatus?.lunch :
    mealDeliveryStatus?.dinner
  );
  const isMealDelivered = Boolean(currentSlotMeal?.isDelivered);
  const isMealOutForDelivery = Boolean(currentSlotMeal?.isOutForDelivery);

  // Add Extra to Cart
  const handleAddExtra = (item: any) => {
    if (!isSubscriber) {
      handleOpenExtraModal(item);
      return;
    }
    if (!canPackAnyMeal) {
      alert(isMealDelivered 
        ? 'This meal has already been delivered. Extra food cannot be added. Please wait for your next eligible meal.'
        : isMealOutForDelivery 
        ? 'This meal is out for delivery. Extra food cannot be added once dispatched.'
        : 'Extra food can only be ordered together with an active mess meal. No eligible meal is available right now.');
      return;
    }
    addToCart({
      id: item._id || item.id,
      name: item.name,
      price: item.price,
      image: getExtraImage(item),
      restaurant: 'Bitez Campus Kitchen',
      isVeg: true,
      isExtra: true
    });
    setSubMsg(`Added "${item.name}" to your cart!`);
    setTimeout(() => setSubMsg(''), 3000);
  };

  // Open Extra Add-on Modal with Meal Delivery selection
  const handleOpenExtraModal = (item: any) => {
    setSelectedExtraItem({
      ...item,
      image: getExtraImage(item)
    });
    setExtraModalOpen(true);
  };

  const handleCloseExtraModal = () => {
    setExtraModalOpen(false);
    setSelectedExtraItem(null);
  };

  const handleExtraOrderSuccess = async (newOrder: any) => {
    const itemName = newOrder?.items?.[0]?.name || selectedExtraItem?.name || 'Add-on';
    setSubMsg(`🎉 Extra item "${itemName}" confirmed! Scheduled to deliver with your tiffin.`);
    await refreshUser();
    await fetchDashboardData(true);
    setTimeout(() => setSubMsg(''), 6000);
  };

  // Skip Meal Handlers
  const handleOpenSkipModal = () => {
    if (!subscription) {
      alert('No active subscription found to skip meals.');
      return;
    }
    if ((subscription.remainingMeals || 0) <= 0) {
      alert('You have no remaining meals to skip in this subscription cycle.');
      return;
    }
    setIsSkipModalOpen(true);
  };

  const handleSkipSuccess = async (message: string, _credit: number) => {
    setSubMsg(message);
    await refreshUser();
    const updated = await subscriptionsAPI.getMine();
    setSubscription(updated?.subscription || null);
    setTimeout(() => setSubMsg(''), 6000);
  };

  // Pause / Resume Subscription
  const handlePauseSub = async () => {
    const subId = subscription?._id || subscription?.id;
    if (!subId) return;
    const isPaused = subscription.status === 'paused';
    const actionText = isPaused ? 'resume' : 'pause';
    if (!window.confirm(`Do you want to ${actionText} your daily mess deliveries?`)) return;
    try {
      await subscriptionsAPI.pause(subId);
      await refreshUser();
      const res = await subscriptionsAPI.getMine();
      setSubscription(res?.subscription || null);
      setSubMsg(
        isPaused
          ? '🎉 Subscription resumed! Your daily tiffin packing & dispatch is now ACTIVE.'
          : '⏸️ Subscription paused! Meal packing is held and your remaining meal quota is preserved.'
      );
      setTimeout(() => setSubMsg(''), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to toggle subscription pause state');
    }
  };

  // Cancel Subscription
  const handleCancelSub = async () => {
    const subId = subscription?._id || subscription?.id;
    if (!subId) return;
    if (!window.confirm('Are you sure you want to cancel your meal subscription? Unused meals will be converted to wallet credits.')) return;
    try {
      await subscriptionsAPI.cancel(subId);
      await refreshUser();
      const res = await subscriptionsAPI.getMine();
      setSubscription(res?.subscription || null);
      setSubMsg('Subscription cancelled. Refund credited to wallet.');
      setTimeout(() => setSubMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to cancel subscription');
    }
  };

  // Save Preferences (Room, Hostel, Diet)
  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrefSaving(true);
    try {
      const subId = subscription?._id || subscription?.id;
      const fullAddress = `${editHostel}, Room ${editRoom} (NC-01)`;

      if (subId) {
        await subscriptionsAPI.updatePreferences(subId, {
          room: editRoom,
          hostelAddress: fullAddress,
          dietPreference: editDiet
        });
      }

      await updateProfile({
        hostel: editHostel,
        room: editRoom,
        dietPreference: editDiet,
        deliveryAddress: fullAddress,
        deliveryNotes: editNotes
      });

      await refreshUser();
      const updated = await subscriptionsAPI.getMine();
      setSubscription(updated?.subscription || null);
      setPrefModalOpen(false);
      setSubMsg('🎉 Delivery room & diet preferences saved successfully!');
      setTimeout(() => setSubMsg(''), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to save preferences');
    } finally {
      setPrefSaving(false);
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'preparing':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'on-the-way':
        return 'bg-[#B91C1C] text-white border-[#B91C1C] animate-pulse';
      case 'delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  // Loading state with lunch box & food delivery animation
  if (authLoading || loading) {
    return (
      <MealLoadingScreen
        message="Loading Student Mess Dashboard..."
        subMessage="Fetching live kitchen feed, meal quota, skips and live dispatch"
      />
    );
  }

  // Effective active subscription: real subscription or admin preview mode
  const effectiveSubscription = subscription || (user?.role === 'admin' ? DEMO_ADMIN_SUBSCRIPTION : null);

  // If user is not logged in, redirect to login
  if (!user && !authLoading) {
    return <Navigate to="/login?redirect=/dashboard" replace />;
  }

  // If regular student does not have an active subscription, redirect to mess plans
  if (user?.role !== 'admin' && !hasActiveSub && !effectiveSubscription) {
    return <Navigate to="/mess" replace />;
  }

  // Active subscription reference (ensures safe non-null for admin preview)
  const activeSubscription = effectiveSubscription || subscription;

  // Subscription calculation
  const remainingMeals = activeSubscription?.remainingMeals ?? 30;
  const totalMeals = activeSubscription?.totalMeals ?? 60;
  const progressPercent = Math.min(100, Math.max(0, Math.round((remainingMeals / totalMeals) * 100)));
  const daysLeft = activeSubscription?.endDate
    ? Math.max(0, Math.ceil((new Date(activeSubscription.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 25;

  const currentHostelDisplay = activeSubscription?.hostelAddress || (user?.hostel ? `${user.hostel}, Room ${user.room || ''}` : 'Tagore Hostel, Room 204 (NC-01)');
  const currentDietDisplay = activeSubscription?.dietPreference || user?.dietPreference || 'Homestyle North Indian Veg';

  // ══════════════════════════════════════════════════════════════
  // RENDER: OVERVIEW TAB
  // ══════════════════════════════════════════════════════════════
  const renderOverview = () => (
    <div className="space-y-6">

      {/* ── 1. UNIFIED STAT CARDS ROW (2x2 on Mobile, 4-col on Desktop) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        
        {/* Card 1: Active Meal Balance with Progress Bar */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
              <span className="text-xs font-medium text-stone-500">Meal balance</span>
              <span className="text-xs font-semibold text-[#B91C1C] bg-red-50 border border-red-200/60 px-2 py-0.5 rounded-md tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <h3 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight tabular-nums">{remainingMeals}</h3>
              <span className="text-xs font-normal text-stone-400">/ {totalMeals}</span>
            </div>
          </div>

          <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-stone-100">
            {/* Visual Progress Bar */}
            <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden mb-1.5">
              <div
                className="bg-[#B91C1C] h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-stone-500 flex items-center justify-between">
              <span>{daysLeft} days left</span>
              <span className="text-emerald-700 font-medium hidden sm:inline">Active cycle</span>
            </p>
          </div>
        </div>

        {/* Card 2: Campus Wallet */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
              <span className="text-xs font-medium text-stone-500">Campus wallet</span>
              <Wallet className="w-4 h-4 text-stone-400" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight tabular-nums">₹{user?.walletBalance ?? 0}</h3>
            <p className="text-xs text-stone-400 mt-0.5">Instant refund balance</p>
          </div>

          <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-stone-100 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('wallet')}
              className="text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Top-up
            </button>
            <span className="text-xs text-stone-500 hidden sm:inline">Skip credits</span>
          </div>
        </div>

        {/* Card 3: Today's Shift & Live Countdown */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
              <span className="text-xs font-medium text-stone-500">Next shift</span>
              <Clock className="w-4 h-4 text-stone-400" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight truncate">{currentShift.name}</h3>
            <p className="text-xs text-stone-600 mt-0.5 flex items-center gap-1 truncate">
              <span>{currentShift.deliveryTime}</span>
            </p>
          </div>

          <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-stone-500">Cutoff: {currentShift.cutoffTime}</span>
            <button
              onClick={handleOpenSkipModal}
              className="text-xs font-semibold text-[#B91C1C] hover:text-[#991B1B] cursor-pointer"
            >
              Skip meal →
            </button>
          </div>
        </div>

        {/* Card 4: Savings & Skips Summary */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5 sm:mb-2">
              <span className="text-xs font-medium text-stone-500">Plan savings</span>
              <TrendingUp className="w-4 h-4 text-stone-400" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight tabular-nums">
              ₹{Math.round(Number(subscription?.amountPaid || 4299) * 0.15) + (orders.length * 25)}
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">Vs individual orders</p>
          </div>

          <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-stone-600 font-medium">
              {subscription?.skippedMeals || 0} meals skipped
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded">
              +₹{subscription?.walletCredits || (subscription?.skippedMeals || 0) * 72}
            </span>
          </div>
        </div>

      </div>

      {/* ── 2. MAIN 2-COLUMN GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column (8 cols): Live Dispatch Stepper, Menu & Digital Pass */}
        <div className="lg:col-span-8 space-y-6">

          {/* 2A. LIVE KITCHEN & DISPATCH TRACKER */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-stone-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#B91C1C] bg-red-50 border border-red-200/80 px-2.5 py-0.5 rounded-md">
                    Live campus kitchen
                  </span>
                  <span className="text-stone-300">•</span>
                  <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-stone-400" />
                    {currentHostelDisplay}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight flex items-center gap-2">
                  <span>Today's {currentShift.name} dispatch</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPrefModalOpen(true)}
                  className="px-3 py-1.5 bg-[#FAF7F2] hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Update Room Number or Diet Preference"
                >
                  <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                  <span>Change room / diet</span>
                </button>
                <button
                  onClick={handleOpenSkipModal}
                  className="px-3.5 py-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Skip meal</span>
                </button>
              </div>
            </div>

            {/* Stepper Status Bar */}
            <div className="mb-6 px-1">
              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-4 left-6 right-6 h-1 bg-stone-100 -z-0" />
                <div
                  className="absolute top-4 left-6 h-1 bg-[#B91C1C] -z-0 transition-all duration-500"
                  style={{ width: `${((currentShift.step - 1) / 3) * 85}%` }}
                />

                <div className="grid grid-cols-4 text-center relative z-10">
                  {[
                    { label: 'Scheduled', icon: Calendar, step: 1 },
                    { label: 'Cooking', icon: Flame, step: 2 },
                    { label: 'Packing', icon: Package, step: 3 },
                    { label: 'Out for room', icon: Truck, step: 4 }
                  ].map((s) => {
                    const isDone = currentShift.step >= s.step;
                    const isCurrent = currentShift.step === s.step;
                    const StepIcon = s.icon;
                    return (
                      <div key={s.step} className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors shadow-xs ${
                            isCurrent
                              ? 'bg-[#B91C1C] text-white ring-2 ring-red-200'
                              : isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-stone-200 text-stone-400'
                          }`}
                        >
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <span className={`text-xs mt-1.5 text-center ${isCurrent ? 'text-[#B91C1C] font-semibold' : isDone ? 'text-stone-800 font-medium' : 'text-stone-400 font-normal'}`}>
                          {s.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Today's Dish Showcase Box */}
            <div className="bg-[#FAF7F2] rounded-xl p-4 sm:p-5 border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-white shadow-2xs border border-stone-200 flex items-center justify-center text-stone-700 shrink-0">
                  <Utensils className="w-6 h-6 text-[#B91C1C]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-stone-900 bg-white px-2 py-0.5 rounded-md border border-stone-200 shadow-2xs">
                      {currentDietDisplay}
                    </span>
                    <span className="text-xs font-medium text-emerald-700">Homestyle kitchen</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-stone-900 leading-snug">
                    {currentShift.dishes}
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2 text-xs">
                    <span className="bg-white px-2 py-0.5 rounded-md border border-stone-200 text-stone-700 font-medium shadow-2xs">
                      540 kcal
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded-md border border-stone-200 text-emerald-700 font-medium shadow-2xs">
                      26g protein
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded-md border border-stone-200 text-stone-700 font-medium shadow-2xs">
                      62g carbs
                    </span>
                    <span className="text-stone-300 font-bold hidden sm:inline">•</span>
                    <span className="text-stone-500 font-normal hidden sm:inline">Desi ghee phulkas</span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1.5">
                    Next shift scheduled: {currentShift.name === 'Breakfast' ? 'Lunch Thali (12:30 PM)' : currentShift.name === 'Lunch Thali' ? 'Dinner Feast (07:30 PM)' : 'Breakfast tomorrow (08:00 AM)'}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
                <button
                  onClick={() => navigate('/timetable')}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-xs rounded-lg border border-stone-200 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CalendarDays className="w-3.5 h-3.5 text-stone-500" />
                  <span>Weekly timetable</span>
                </button>
              </div>
            </div>

            {/* Attached Extra Add-ons to this Meal (CURRENT MEAL ONLY) */}
            {currentMealExtras && currentMealExtras.length > 0 ? (
              <div className="mt-3.5 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border-2 border-dashed border-amber-400 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center text-lg shadow-sm shrink-0">
                    🍱
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500 text-white shadow-2xs">
                        ✨ Extra Add-ons Packed with Meal
                      </span>
                      <span className="text-[11px] font-black text-amber-900 bg-amber-100/90 border border-amber-300 px-2 py-0.5 rounded-md">
                        {currentSlotTarget} Tiffin
                      </span>
                      {/* Live packing status badge */}
                      {(() => {
                        const allDelivered = currentMealExtras.every((o: any) => o.status === 'delivered');
                        const anyOnTheWay = currentMealExtras.some((o: any) => o.status === 'on-the-way' || o.status === 'dispatched');
                        const riderName = currentMealExtras.find((o: any) => o.deliveryPartner?.name || o.riderName)?.deliveryPartner?.name;

                        if (allDelivered) {
                          return (
                            <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <CheckCircle2 size={11} className="text-emerald-600" />
                              Delivered with Meal
                            </span>
                          );
                        }
                        if (anyOnTheWay) {
                          return (
                            <span className="text-[10px] font-black text-blue-800 bg-blue-100 border border-blue-300 px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                              <Truck size={11} className="text-blue-600" />
                              On Route with Rider {riderName ? `(${riderName})` : ''}
                            </span>
                          );
                        }
                        return (
                          <span className="text-[10px] font-black text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Clock size={11} className="text-amber-600" />
                            Packing in Mess Kitchen
                          </span>
                        );
                      })()}
                    </div>
                    <p className="text-xs sm:text-sm font-black text-stone-900 mt-1.5 flex flex-wrap gap-1.5 items-center">
                      {currentMealExtras.flatMap((o: any) => o.items?.map((it: any, idx: number) => (
                        <span key={it.id || `${it.name}-${idx}`} className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-amber-300/90 text-stone-900 shadow-2xs font-extrabold">
                          <span className="text-[#B91C1C] font-black">{it.quantity || 1}x</span>
                          <span>{it.name}</span>
                        </span>
                      )))}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-xl shadow-2xs">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    Zero Delivery Fee (₹0)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (extraItems && extraItems.length > 0) {
                        handleOpenExtraModal(extraItems[0]);
                      }
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-amber-50 text-amber-900 border border-amber-300 rounded-xl text-[10px] font-black transition cursor-pointer flex items-center gap-1 shadow-2xs"
                    title="Add more sides or sweets to this meal"
                  >
                    <Plus size={11} className="text-amber-700" />
                    <span>Add More</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/90 via-orange-50/50 to-amber-50/90 border border-amber-300/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200/80 flex items-center justify-center text-lg shrink-0 shadow-2xs">
                    🥟
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-stone-900">
                        Want extra Rotis, Gulab Jamun, or Sabji with today's {activePackSlotName}?
                      </span>
                      <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ₹0 Delivery Fee
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Hot add-ons packed directly inside your scheduled tiffin box.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (extraItems && extraItems.length > 0) {
                      handleOpenExtraModal(extraItems[0]);
                    } else {
                      setAllExtrasModalOpen(true);
                    }
                  }}
                  className="px-4 py-2 font-black text-xs rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 shrink-0 bg-[#B91C1C] hover:bg-[#991B1B] text-white active:scale-95 cursor-pointer"
                  title="Pack Extra Add-ons with Scheduled Meal"
                >
                  <Zap size={13} className="text-amber-300 fill-amber-300" />
                  <span>Pack Extra with Meal</span>
                </button>
              </div>
            )}

          </div>

          {/* 2B. DIGITAL STUDENT MESS PASS CARD (BITEZ CRIMSON THEME) */}
          <div className="bg-gradient-to-br from-[#831818] via-[#991B1B] to-[#7F1D1D] text-white rounded-2xl p-6 sm:p-7 relative overflow-hidden border border-red-900/60 shadow-md">
            {/* Subtle soft top-right sheen */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center font-bold text-base shadow-xs">
                  {user?.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-rose-100 bg-black/25 px-2 py-0.5 rounded border border-white/15">
                      Dining smart pass
                    </span>
                    <span className="text-emerald-300 text-xs font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-white mt-0.5">{user?.name || 'Student'}</h4>
                  <p className="text-xs text-rose-200/80 font-mono">ID: #{String(subscription?._id || subscription?.id || 'PASS').slice(-6).toUpperCase()}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPassModalOpen(true)}
                  className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <QrCode className="w-3.5 h-3.5 text-rose-200" />
                  <span>Scan QR / print pass</span>
                </button>
              </div>
            </div>

            {/* Pass Grid Details */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
              <div className="bg-black/20 p-3.5 rounded-xl border border-white/10 shadow-2xs">
                <p className="text-[10px] font-medium text-rose-200/80">Plan tier</p>
                <p className="font-semibold text-white text-sm mt-0.5">{subscription?.planId?.name || 'Standard'}</p>
                <p className="text-[11px] text-rose-200/70 mt-0.5">{subscription?.planId?.mealsPerDay || 2} meals / day</p>
              </div>

              <div className="bg-black/20 p-3.5 rounded-xl border border-white/10 shadow-2xs">
                <p className="text-[10px] font-medium text-rose-200/80">Hostel and room</p>
                <p className="font-semibold text-white text-sm mt-0.5 truncate">{subscription?.room ? `Room ${subscription.room}` : 'Room 204'}</p>
                <p className="text-[11px] text-rose-200/70 mt-0.5 truncate">{subscription?.hostelAddress?.split(',')[0] || 'Tagore Hostel'}</p>
              </div>

              <div className="bg-black/20 p-3.5 rounded-xl border border-white/10 shadow-2xs">
                <p className="text-[10px] font-medium text-rose-200/80">Diet style</p>
                <p className="font-semibold text-white text-sm mt-0.5 truncate">{currentDietDisplay}</p>
                <p className="text-[11px] text-rose-200/70 mt-0.5">Kitchen verified</p>
              </div>

              <div className="bg-black/20 p-3.5 rounded-xl border border-white/10 shadow-2xs">
                <p className="text-[10px] font-medium text-rose-200/80">Pass validity</p>
                <p className="font-semibold text-emerald-300 text-sm mt-0.5">
                  {subscription?.endDate
                    ? new Date(subscription.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                    : '30 Days'}
                </p>
                <p className="text-[11px] text-rose-200/70 mt-0.5">{daysLeft} days remaining</p>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-xs text-rose-100/90 pt-3 border-t border-white/10">
              <span className="flex items-center gap-1.5 text-white">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                Hostel doorstep dispatch authorized
              </span>
              <span className="font-mono text-rose-200/90 font-medium">Zone: NC-01</span>
            </div>
          </div>

          {/* 2C. POPULAR DISHES & EXTRA ADD-ON ORDER CAROUSEL */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#B91C1C]" />
                  <span>Popular Dishes &amp; Extra Add-on Order</span>
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {isSubscriber
                    ? "Craving extra butter roti, shahi paneer or sweet lassi? Packed directly inside your tiffin."
                    : "Active subscribers only — add items directly to your scheduled meal"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded border ${
                  isSubscriber ? 'text-[#B91C1C] bg-red-50 border-red-200' : 'text-amber-800 bg-amber-50 border-amber-200'
                }`}>
                  {isSubscriber ? 'Packed together' : 'Subscribers only'}
                </span>

                {/* OPEN DEDICATED POPULAR DISHES ORDER PAGE */}
                <button
                  type="button"
                  onClick={() => navigate('/extra-orders')}
                  className="text-xs font-bold text-white bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                  title="Open popular dishes & extra add-ons full order page"
                >
                  <Sparkles size={13} className="text-amber-300" />
                  <span>Open Dishes Page →</span>
                </button>
              </div>
            </div>

            <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2 pt-1 snap-x snap-mandatory">
              {extraItems.map((item, idx) => (
                <div
                  key={item._id || item.id || idx}
                  className="min-w-[150px] max-w-[160px] snap-center bg-white border border-stone-200 rounded-xl p-3 text-center shadow-2xs hover:border-stone-300 transition flex-shrink-0 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden mb-2 bg-stone-100">
                      <img
                        src={getExtraImage(item)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=compress&cs=tinysrgb&w=200';
                        }}
                      />
                    </div>
                    <h5 className="text-xs font-semibold text-stone-900 truncate leading-snug">{item.name}</h5>
                    <p className="text-xs font-bold text-[#B91C1C] mt-0.5 tabular-nums">₹{item.price}</p>
                  </div>

                  <div className="flex gap-1.5 mt-3 pt-2 border-t border-stone-100">
                    <button
                      disabled={!canPackAnyMeal && isSubscriber}
                      onClick={() => handleAddExtra(item)}
                      className={`flex-1 text-[11px] font-medium py-1 rounded-md transition ${
                        !canPackAnyMeal && isSubscriber
                          ? 'bg-stone-100 text-stone-400 cursor-not-allowed opacity-50'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer'
                      }`}
                      title={!canPackAnyMeal ? (isMealDelivered ? "Meal Delivered" : isMealOutForDelivery ? "Meal Out for Delivery" : "Unavailable") : isSubscriber ? "Add to cart" : "Subscribers only"}
                    >
                      {!canPackAnyMeal && isSubscriber ? (isMealDelivered ? 'Delivered' : 'Dispatched') : isSubscriber ? '+ Cart' : 'Locked'}
                    </button>
                    <button
                      onClick={() => handleOpenExtraModal(item)}
                      className="flex-1 text-[11px] font-semibold py-1 rounded-md transition flex items-center justify-center gap-1 bg-[#B91C1C] hover:bg-[#991B1B] text-white cursor-pointer"
                      title="Order to deliver inside your scheduled meal"
                    >
                      <span>Pack</span>
                    </button>
                  </div>
                </div>
              ))}

              {/* OPEN FULL POPULAR DISHES PAGE AT END OF CAROUSEL */}
              <div
                onClick={() => navigate('/extra-orders')}
                className="min-w-[145px] max-w-[155px] snap-center bg-red-50/50 hover:bg-red-50 border border-dashed border-red-300 rounded-xl p-3.5 text-center transition flex-shrink-0 flex flex-col items-center justify-between cursor-pointer"
                title="View all popular dishes & extra add-ons"
              >
                <div className="w-10 h-10 mx-auto rounded-xl bg-red-100 text-[#B91C1C] flex items-center justify-center my-auto">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900 leading-snug">Popular Dishes</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">Explore full menu</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#B91C1C]">
                    Open Page →
                  </span>
                </div>
              </div>
            </div>

            {/* BOTTOM HELPER / SEE MORE BAR */}
            <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
              <span className="text-[11px]">
                {extraItems.length} extra items available • Packed inside meal container with ₹0 delivery fee
              </span>
              <button
                type="button"
                onClick={() => navigate('/extra-orders')}
                className="font-bold text-[#B91C1C] hover:text-[#991B1B] hover:underline flex items-center gap-1 cursor-pointer text-xs"
              >
                <span>Browse Full Page</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {/* 2D. RECENT ORDERS LIST */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-stone-700" />
                <span>Recent orders & add-ons</span>
              </h3>
              {orders.length > 0 && (
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#B91C1C] hover:text-[#991B1B] cursor-pointer"
                >
                  View all ({orders.length}) →
                </button>
              )}
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-7 bg-stone-50 rounded-xl border border-dashed border-stone-200">
                <Package className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-stone-700">No instant food orders placed yet</p>
                <p className="text-[11px] text-stone-500 mt-0.5 mb-3">Order burgers, bowls, or late-night items anytime</p>
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-1.5 bg-[#B91C1C] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#991B1B] transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Instant food menu
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {orders.slice(0, 3).map((o) => {
                  const id = o.orderId || o._id || o.id;
                  const itemSummary = Array.isArray(o.items)
                    ? o.items.map((i: any) => typeof i === 'string' ? i : `${i.name || 'Dish'} x${i.quantity || 1}`).join(', ')
                    : 'Special Meal';

                  return (
                    <div key={id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/60 px-2 rounded-lg transition">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                          <Utensils className="w-4 h-4 text-stone-600" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-stone-900 font-mono">#{id.slice(-6).toUpperCase()}</span>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getStatusBadge(o.status)}`}>
                              {o.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-stone-600 truncate max-w-sm mt-0.5">{itemSummary}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="font-semibold text-sm text-stone-900 tabular-nums">₹{o.totalAmount}</span>
                        <Link
                          to={`/track/${id}`}
                          className="px-3 py-1 bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 rounded-lg text-xs font-medium transition"
                        >
                          Track status
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2E. RATE TODAY'S MEAL & CHEF FEEDBACK */}
          <div className="bg-white border border-stone-200/90 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                </div>
                <div>
                  <h4 className="text-base font-black text-stone-900 leading-snug">Rate Today's {currentShift.name}</h4>
                  <p className="text-xs text-stone-500">Live feedback directly reaches Chef Manoj &amp; Mess Manager</p>
                </div>
              </div>
              {ratingSubmitted && (
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  ✓ Recorded
                </span>
              )}
            </div>

            {!ratingSubmitted ? (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-center gap-2 py-1 bg-amber-50/50 rounded-2xl border border-amber-100">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setMealRating(star)}
                      className="p-1 hover:scale-125 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= mealRating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200 hover:text-amber-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5 justify-center">
                  {['Hot & Fresh', 'Soft Rotis', 'Tasty Dal', 'Perfect Spice', 'Super Fast', 'Need Extra Salad'].map((tag) => {
                    const isSelected = ratingTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setRatingTags((prev) =>
                            isSelected ? prev.filter((t) => t !== tag) : [...prev, tag]
                          );
                        }}
                        className={`text-[11px] font-bold px-3 py-1 rounded-xl transition cursor-pointer border ${
                          isSelected
                            ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-2xs'
                            : 'bg-[#FAF7F2] text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}{tag}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Chef note (optional): e.g. Taste was delicious!"
                    value={ratingComment}
                    onChange={(e) => setRatingComment(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#B91C1C] font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setRatingSubmitted(true);
                      setSubMsg('🌟 Thank you! Your feedback reached Chef Manoj & Mess Kitchen team.');
                      setTimeout(() => setSubMsg(''), 5000);
                    }}
                    className="px-5 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-black rounded-xl shadow-xs transition cursor-pointer active:scale-95"
                  >
                    Submit
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center text-xs text-emerald-800 font-bold flex items-center justify-between">
                <span>⭐ {mealRating}/5 Stars • "{ratingTags.join(', ')}" recorded for kitchen!</span>
                <button
                  onClick={() => setRatingSubmitted(false)}
                  className="text-[11px] text-emerald-700 underline font-extrabold cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Right Column (4 cols): Quick Controls, Wallet & FAQs */}
        <div className="lg:col-span-4 space-y-6">

          {/* 2E. QUICK ACTIONS HUB */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-stone-900 mb-3.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Student quick controls</span>
            </h3>

            <div className="space-y-2">
              <button
                onClick={handleOpenSkipModal}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-red-50/70 hover:bg-red-50 text-stone-900 font-medium text-xs transition border border-red-200/70 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-red-100/80 text-[#B91C1C] flex items-center justify-center shrink-0">
                    <SkipForward className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-stone-900">Skip next meal</p>
                    <p className="text-[11px] text-stone-500">+1 Meal saved to your remaining balance</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#B91C1C]" />
              </button>

              <button
                onClick={handlePauseSub}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-stone-50 text-stone-900 font-medium text-xs transition border border-stone-200 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                    {subscription?.status === 'paused' ? (
                      <Play className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Pause className="w-3.5 h-3.5 text-stone-600" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-stone-900">
                      {subscription?.status === 'paused' ? 'Resume meal deliveries' : 'Pause plan (vacations or exams)'}
                    </p>
                    <p className="text-[11px] text-stone-500">Holds kitchen prep without losing quota</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </button>

              <Link
                to="/timetable"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-stone-50 text-stone-900 font-medium text-xs transition border border-stone-200 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                    <CalendarDays className="w-3.5 h-3.5 text-stone-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-stone-900">Weekly kitchen timetable</p>
                    <p className="text-[11px] text-stone-500">View breakfast, lunch and dinner menus</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>

              <Link
                to="/plans#pricing"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-stone-50 text-stone-900 font-medium text-xs transition border border-stone-200 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-3.5 h-3.5 text-stone-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-stone-900">Upgrade or renew plan</p>
                    <p className="text-[11px] text-stone-500">Switch to 3-meal or semester pass</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>

              <button
                onClick={() => setPrefModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-stone-50 text-stone-900 font-medium text-xs transition border border-stone-200 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-stone-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-stone-900">Change delivery room</p>
                    <p className="text-[11px] text-stone-500 truncate max-w-[200px]">Current: {currentHostelDisplay}</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </button>
            </div>
          </div>

          {/* 2F. INSTANT WALLET QUICK RECHARGER */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-stone-900 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-stone-700" />
                <span>Quick wallet recharge</span>
              </h4>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                0% gateway fee
              </span>
            </div>
            <p className="text-xs text-stone-500 mb-3.5">
              Current balance: <strong className="text-stone-900 font-bold tabular-nums">₹{user?.walletBalance ?? 0}</strong>
            </p>

            <div className="grid grid-cols-4 gap-2 mb-3">
              {[100, 250, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleTopup(amt)}
                  disabled={topupLoading}
                  className="py-2 bg-stone-50 hover:bg-[#B91C1C] hover:text-white text-stone-800 rounded-lg text-xs font-semibold tabular-nums transition border border-stone-200 cursor-pointer"
                >
                  +₹{amt}
                </button>
              ))}
            </div>

            {topupSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-lg text-center mb-2 animate-fade-in">
                {topupSuccess}
              </div>
            )}

            <button
              onClick={() => setActiveTab('wallet')}
              className="w-full py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Custom top-up amount</span>
            </button>
          </div>

          {/* 2G. HOSTEL BUDDY PRIVILEGE */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs text-stone-900 relative">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-md bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <Award className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-medium text-amber-800 bg-amber-50/80 px-2 py-0.5 rounded border border-amber-200/80">
                Hostel referral program
              </span>
            </div>
            <h4 className="text-sm font-semibold text-stone-900">Refer a roommate, get ₹150</h4>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
              Give hostel friends ₹150 off on their first monthly tiffin pass. You receive ₹150 in your campus wallet automatically.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="bg-stone-50 border border-stone-200 rounded-lg px-3 py-1.5 text-xs font-mono font-semibold text-stone-800 flex-1 truncate">
                BITEZ-{user?.name?.slice(0, 3)?.toUpperCase() || 'STU'}150
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`Hey! Use my Bitez Mess invite code BITEZ-${user?.name?.slice(0, 3)?.toUpperCase() || 'STU'}150 for ₹150 off on fresh daily homestyle tiffins: http://localhost:5173/mess`);
                  setReferralCopied(true);
                  setTimeout(() => setReferralCopied(false), 3000);
                }}
                className="px-3 py-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-medium text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{referralCopied ? 'Copied' : 'Copy code'}</span>
              </button>
            </div>
          </div>

          {/* 2H. HELPLINE & EMERGENCY ASSISTANCE */}
          <div className="bg-[#FAF7F2] border border-stone-200 rounded-2xl p-5 text-stone-800">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center font-bold">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-xs font-semibold text-stone-900">Campus mess kitchen desk</h5>
                <p className="text-[11px] text-stone-500">Live 7:00 AM – 10:30 PM daily</p>
              </div>
            </div>
            <p className="text-xs text-stone-600 mb-3 leading-relaxed">
              Facing any delivery delay or dietary feedback? Connect directly with our on-duty mess manager.
            </p>
            <div className="flex items-center gap-2">
              <Link
                to="/support"
                className="flex-1 py-1.5 bg-white hover:bg-stone-100 text-stone-800 font-medium text-xs rounded-lg border border-stone-200 text-center transition"
              >
                Submit ticket
              </Link>
              <a
                href="https://wa.me/919876543210?text=Hello%20Bitez%20Mess%20Support"
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg text-center transition"
              >
                WhatsApp desk
              </a>
            </div>
          </div>

        </div>

      </div>

    </div>
  );

  // ══════════════════════════════════════════════════════════════
  // RENDER: SUBSCRIPTION TAB
  // ══════════════════════════════════════════════════════════════
  const renderSubscriptionTab = () => (
    <div className="space-y-6">
      
      {/* Plan Header Card */}
      <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full border ${
                subscription?.status === 'active'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : subscription?.status === 'paused'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {subscription?.status === 'active' ? '● Active Meal Pass' : subscription?.status === 'paused' ? '⏸️ Paused' : 'Expired'}
              </span>
              <span className="text-xs text-stone-400 font-mono">ID: #{String(subscription?._id || 'PASS').slice(-6).toUpperCase()}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              {subscription?.planId?.name || 'Standard'} Meal Subscription
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              Billed {subscription?.billingCycle || 'monthly'} • ₹{subscription?.amountPaid || 4299} paid • {subscription?.planId?.mealsPerDay || 2} Daily Meals
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleOpenSkipModal}
              className="px-3.5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-xs rounded-lg transition cursor-pointer flex items-center gap-1.5"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Skip next meal</span>
            </button>
            <button
              onClick={handlePauseSub}
              className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs rounded-lg transition cursor-pointer flex items-center gap-1.5"
            >
              {subscription?.status === 'paused' ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Resume deliveries</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-stone-600" />
                  <span>Pause plan</span>
                </>
              )}
            </button>
            <Link
              to="/plans#pricing"
              className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs rounded-lg transition flex items-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5 text-stone-600" />
              <span>Change plan</span>
            </Link>
            <button
              onClick={() => setInvoiceModalOpen(true)}
              className="px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-xs rounded-lg border border-stone-200 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <FileText className="w-3.5 h-3.5 text-stone-600" />
              <span>Receipt</span>
            </button>
          </div>
        </div>

        {/* 4 Detail Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-[#FAF7F2]/70 border border-stone-200/80">
            <span className="text-[10px] font-black uppercase text-stone-400 block mb-1">Start Date</span>
            <p className="text-sm font-extrabold text-stone-900">
              {subscription?.startDate ? new Date(subscription.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '12 Oct 2026'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2]/70 border border-stone-200/80">
            <span className="text-[10px] font-black uppercase text-stone-400 block mb-1">Valid Until</span>
            <p className="text-sm font-extrabold text-stone-900">
              {subscription?.endDate ? new Date(subscription.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '11 Nov 2026'}
            </p>
            <span className="text-[10px] text-emerald-600 font-bold">{daysLeft} days remaining</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2]/70 border border-stone-200/80">
            <span className="text-[10px] font-black uppercase text-stone-400 block mb-1">Remaining Balance</span>
            <p className="text-sm font-black text-[#B91C1C]">
              {remainingMeals} / {totalMeals} Meals
            </p>
            <span className="text-[10px] text-stone-500 font-semibold">{progressPercent}% Quota Available</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2]/70 border border-stone-200/80">
            <span className="text-[10px] font-black uppercase text-stone-400 block mb-1">Diet Style</span>
            <p className="text-sm font-extrabold text-stone-900 truncate">{currentDietDisplay}</p>
            <button
              onClick={() => setPrefModalOpen(true)}
              className="text-[10px] text-[#B91C1C] font-bold hover:underline"
            >
              Edit Preference ➔
            </button>
          </div>
        </div>

        {/* Delivery Address Pill */}
        <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-lg">📍</span>
            <span className="text-stone-700">
              Current Hostel Dispatch Point: <strong className="text-stone-900 font-extrabold">{currentHostelDisplay}</strong>
            </span>
          </div>
          <button
            onClick={() => setPrefModalOpen(true)}
            className="text-xs font-black text-[#B91C1C] hover:text-[#991B1B] bg-white px-3 py-1 rounded-lg border border-red-200 shadow-2xs cursor-pointer"
          >
            Update Room Number
          </button>
        </div>
      </div>

      {/* Skip History Section */}
      <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-black text-stone-900 flex items-center gap-2">
              <span>🗓️ Meal Skips &amp; Wallet Refund Log</span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">Every skipped meal is credited directly back to your Bitez wallet without waste</p>
          </div>
          <span className="text-xs font-bold text-stone-600 bg-[#FAF7F2] border border-stone-200 px-3 py-1 rounded-xl">
            {subscription?.skipHistory?.length || subscription?.skippedMeals || 0} Skips Total
          </span>
        </div>

        {Array.isArray(subscription?.skipHistory) && subscription.skipHistory.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {subscription.skipHistory.map((skip: any, idx: number) => (
              <div key={skip.id || idx} className="py-3.5 flex items-center justify-between text-xs hover:bg-[#FAF7F2]/50 px-2 rounded-xl transition">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{skip.mealType === 'breakfast' ? '🌅' : skip.mealType === 'lunch' ? '☀️' : '🌙'}</span>
                  <div>
                    <p className="font-extrabold text-stone-900 text-sm">
                      {skip.mealType === 'breakfast' ? '🌅 Morning Breakfast' : skip.mealType === 'lunch' ? '☀️ Lunch Thali' : '🌙 Dinner Feast'} — {skip.date}
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Reason: "{skip.reason || 'Student skip'}" • Scheduled slot: {skip.mealSlot || (skip.mealType === 'breakfast' ? '08:00 AM' : skip.mealType === 'lunch' ? '12:30 PM' : '07:30 PM')}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-black text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg text-xs inline-block">
                    +₹{skip.refundCredit || 72}.00 Refunded
                  </span>
                  <span className="block text-[10px] text-stone-400 mt-0.5 font-medium">Credited to wallet ✓</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-[#FAF7F2]/60 rounded-2xl border border-dashed border-stone-200">
            <RotateCcw className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-stone-700">No skipped meals yet</p>
            <p className="text-[11px] text-stone-400 mt-0.5">Need to eat outside? Skip upcoming meals 2h prior to get 100% wallet credit.</p>
          </div>
        )}
      </div>

    </div>
  );

  // ══════════════════════════════════════════════════════════════
  // RENDER: ORDERS TAB
  // ══════════════════════════════════════════════════════════════
  const renderOrdersTab = () => (
    <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-stone-100">
        <div>
          <h2 className="text-2xl font-black text-stone-900 flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6 text-orange-500" />
            <span>Order History &amp; Food Delivery</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Track live kitchen status, delivery progress, and past food orders
          </p>
        </div>

        <Link
          to="/menu"
          className="px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Order Food Now
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-[#FAF7F2]/60 rounded-2xl border border-dashed border-stone-200">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-base font-bold text-stone-900">No food orders placed yet</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
            Try our crispy burgers, momos, rolls, or paneer specials delivered hot in 25 minutes!
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 bg-[#B91C1C] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-xs hover:bg-[#991B1B] transition"
          >
            Explore Food Menu ➔
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {orders.map((o) => {
            const id = o.orderId || o._id || o.id;
            const itemNames = Array.isArray(o.items)
              ? o.items.map((i: any) => typeof i === 'string' ? i : `${i.name || 'Dish'} x${i.quantity || 1}`).join(', ')
              : 'Meal Order';

            return (
              <div
                key={id}
                className="p-4 sm:p-5 border border-stone-200/90 rounded-2xl hover:border-orange-300 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className="font-black text-stone-900 text-sm">#{id.slice(-6).toUpperCase()}</span>
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${getStatusBadge(o.status)}`}>
                      {o.status.toUpperCase()}
                    </span>
                    <span className="text-xs text-stone-400">
                      {new Date(o.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-700 font-semibold truncate max-w-md">{itemNames}</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">📍 {o.deliveryAddress || 'Campus Hostel Room'}</p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-stone-100">
                  <span className="text-lg font-black text-stone-900">₹{o.totalAmount}</span>
                  <Link
                    to={`/track/${id}`}
                    className="px-4 py-2 bg-red-50 hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white border border-red-200 rounded-xl text-xs font-black transition"
                  >
                    Track Status
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════════
  // RENDER: WALLET TAB
  // ══════════════════════════════════════════════════════════════
  const renderWalletTab = () => (
    <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-sm max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-black text-stone-900 flex items-center gap-2.5">
          <Wallet className="w-6 h-6 text-orange-500" />
          <span>Bitez Campus Digital Wallet</span>
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Zero payment failures, instant refunds from skipped meals, and 1-tap fast checkout.
        </p>
      </div>

      {/* Main Balance Card */}
      <div className="bg-stone-900 border border-stone-800 text-white p-6 sm:p-7 rounded-2xl shadow-xs relative overflow-hidden">
        <p className="text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1">Available campus balance</p>
        <h3 className="text-3xl sm:text-4xl font-bold mb-2 tracking-tight tabular-nums">₹{user?.walletBalance ?? 0}</h3>
        <p className="text-xs text-stone-400 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>All meal skip refunds are automatically credited here in real-time</span>
        </p>
      </div>

      {/* Quick Topup Selector */}
      <div className="space-y-4">
        <label className="block text-xs font-black uppercase tracking-wider text-stone-700">Select Top-Up Amount</label>
        <div className="grid grid-cols-4 gap-2.5">
          {[100, 250, 500, 1000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setTopupAmount(amt)}
              className={`py-3 rounded-2xl font-black text-sm border transition-all cursor-pointer ${
                topupAmount === amt
                  ? 'border-[#B91C1C] bg-red-50 text-[#B91C1C] shadow-2xs'
                  : 'border-stone-200 hover:border-slate-300 text-stone-700 bg-white'
              }`}
            >
              ₹{amt}
            </button>
          ))}
        </div>

        <div className="flex gap-2.5">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-3.5 text-stone-400 font-bold">₹</span>
            <input
              type="number"
              min={10}
              max={50000}
              value={topupAmount}
              onChange={(e) => setTopupAmount(Number(e.target.value))}
              className="w-full pl-8 pr-4 py-3 border border-stone-200 rounded-2xl text-base font-bold text-stone-900 focus:outline-none focus:border-[#B91C1C]"
              placeholder="Custom Amount"
            />
          </div>
          <button
            onClick={() => handleTopup(topupAmount)}
            disabled={topupLoading || topupAmount <= 0}
            className="px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-md transition cursor-pointer active:scale-95"
          >
            {topupLoading ? 'Adding...' : 'Add Cash'}
          </button>
        </div>

        {topupSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {topupSuccess}
          </div>
        )}
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════
  // RENDER: PROFILE TAB
  // ══════════════════════════════════════════════════════════════
  const renderProfileTab = () => (
    <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-sm max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-stone-100">
        <div>
          <h2 className="text-2xl font-black text-stone-900 flex items-center gap-2.5">
            <User className="w-6 h-6 text-orange-500" />
            <span>Student Profile &amp; Preferences</span>
          </h2>
          <p className="text-xs text-stone-500 mt-1">Manage delivery address, contact details and room number</p>
        </div>
        <button
          onClick={() => setPrefModalOpen(true)}
          className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-[#991B1B] font-bold text-xs rounded-xl border border-red-200 transition flex items-center gap-1.5 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
      </div>

      <div className="space-y-3">
        <div className="p-4 bg-[#FAF7F2]/70 rounded-2xl flex justify-between items-center border border-stone-200/70">
          <div>
            <p className="text-[10px] text-stone-400 font-black uppercase">Full Name</p>
            <p className="text-base font-extrabold text-stone-900">{user?.name || 'Student'}</p>
          </div>
        </div>

        <div className="p-4 bg-[#FAF7F2]/70 rounded-2xl flex justify-between items-center border border-stone-200/70">
          <div>
            <p className="text-[10px] text-stone-400 font-black uppercase">Email Address</p>
            <p className="text-base font-extrabold text-stone-900">{user?.email || ''}</p>
          </div>
        </div>

        <div className="p-4 bg-[#FAF7F2]/70 rounded-2xl flex justify-between items-center border border-stone-200/70">
          <div>
            <p className="text-[10px] text-stone-400 font-black uppercase">Hostel &amp; Delivery Room</p>
            <p className="text-base font-extrabold text-stone-900">{currentHostelDisplay}</p>
          </div>
        </div>

        <div className="p-4 bg-[#FAF7F2]/70 rounded-2xl flex justify-between items-center border border-stone-200/70">
          <div>
            <p className="text-[10px] text-stone-400 font-black uppercase">Diet Style</p>
            <p className="text-base font-extrabold text-[#B91C1C]">{currentDietDisplay}</p>
          </div>
        </div>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════
  // MAIN RETURN
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24 sm:pb-16 font-sans">
      {/* ── ADMIN PREVIEW BANNER ── */}
      {user?.role === 'admin' && (
        <div className="bg-amber-500 text-stone-950 px-4 py-2.5 font-bold text-xs sm:text-sm shadow-xs border-b border-amber-600">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="bg-stone-900 text-amber-300 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">Admin View</span>
              <span>You are viewing the <strong>Student Mess Dashboard</strong> in live interactive mode.</span>
            </div>
            <Link
              to="/admin"
              className="bg-stone-900 hover:bg-black text-white px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
            >
              <Shield className="w-3.5 h-3.5 text-amber-300" />
              <span>Admin console</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">

        {/* ── TOP HEADER BAR ── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-semibold text-[#B91C1C] bg-red-50 border border-red-200/80 px-2 py-0.5 rounded-md">
                Mess portal
              </span>
              <span className="text-xs text-stone-300 hidden sm:inline">•</span>
              <span className="text-xs text-stone-500 font-medium truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 text-stone-400" />
                {currentHostelDisplay}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Student mess dashboard
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              Live campus tiffin balance, daily kitchen shifts, meal skip manager and active orders
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('wallet')}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white border border-stone-200 text-stone-800 text-xs font-semibold rounded-lg hover:bg-stone-50 transition-colors shadow-2xs cursor-pointer"
            >
              <Wallet className="w-3.5 h-3.5 text-stone-500" />
              <span className="tabular-nums">₹{user?.walletBalance ?? 0}</span>
            </button>
            <Link
              to="/menu"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Instant food</span>
            </Link>
          </div>
        </div>

        {/* Action feedback toast */}
        {subMsg && (
          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-extrabold text-center shadow-xs flex items-center justify-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{subMsg}</span>
          </div>
        )}

        {/* ── RESPONSIVE FLOATING NAVIGATION TABS ── */}
        <div className="flex overflow-x-auto scrollbar-hide bg-white p-1 rounded-xl border border-stone-200 shadow-2xs gap-1 snap-x">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'subscription', label: 'Plan & Skips', icon: Crown },
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'wallet', label: 'Wallet', icon: Wallet },
            { id: 'profile', label: 'Profile', icon: User }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`snap-start flex-1 min-w-[95px] sm:min-w-0 py-2 px-3 rounded-lg font-medium text-xs sm:text-sm transition text-center cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap select-none ${
                  isActive
                    ? 'bg-[#B91C1C] text-white font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-stone-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <Link
            to="/timetable"
            className="snap-start flex-1 min-w-[95px] sm:min-w-0 py-2 px-3 rounded-lg font-medium text-xs sm:text-sm transition text-center flex items-center justify-center gap-1.5 whitespace-nowrap select-none text-stone-600 hover:text-stone-900 hover:bg-stone-50"
          >
            <CalendarDays className="w-3.5 h-3.5 text-stone-500" />
            <span>Timetable</span>
          </Link>
        </div>

        {/* ── ACTIVE TAB CONTENT ── */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'subscription' && renderSubscriptionTab()}
        {activeTab === 'orders' && renderOrdersTab()}
        {activeTab === 'wallet' && renderWalletTab()}
        {activeTab === 'profile' && renderProfileTab()}

      </div>

      {/* ── SKIP MEAL MODAL ── */}
      <SkipMealModal
        isOpen={isSkipModalOpen}
        onClose={() => setIsSkipModalOpen(false)}
        subscription={subscription}
        userWalletBalance={user?.walletBalance || 0}
        onSuccess={handleSkipSuccess}
      />

      {/* ── PREFERENCE EDIT MODAL ── */}
      {prefModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-100 animate-scale-in">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
              <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-orange-500" />
                <span>Update Delivery Room &amp; Diet</span>
              </h3>
              <button
                onClick={() => setPrefModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-100 hover:bg-slate-200 flex items-center justify-center text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePreferences} className="space-y-4 text-xs font-bold text-stone-700">
              <div>
                <label className="block text-[11px] font-black uppercase text-stone-500 mb-1">Hostel Name</label>
                <input
                  type="text"
                  required
                  value={editHostel}
                  onChange={(e) => setEditHostel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 font-bold focus:outline-none focus:border-[#B91C1C]"
                  placeholder="e.g. Tagore Hostel, Ganga Hostel"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-stone-500 mb-1">Room Number</label>
                <input
                  type="text"
                  required
                  value={editRoom}
                  onChange={(e) => setEditRoom(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 font-bold focus:outline-none focus:border-[#B91C1C]"
                  placeholder="e.g. 204, B-12"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-stone-500 mb-1">Diet Style</label>
                <select
                  value={editDiet}
                  onChange={(e) => setEditDiet(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 font-bold focus:outline-none focus:border-[#B91C1C] bg-white"
                >
                  <option value="Homestyle North Indian Veg">Homestyle North Indian Veg (Default)</option>
                  <option value="Jain Meal (No Onion/Garlic)">Jain Meal (No Onion/Garlic)</option>
                  <option value="High Protein Student Diet">High Protein Student Diet</option>
                  <option value="Low Oil Light Homestyle">Low Oil Light Homestyle</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-stone-500 mb-1">Hostel Delivery Note</label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 font-bold focus:outline-none focus:border-[#B91C1C]"
                  placeholder="e.g. Leave outside room 204 door, call once rider arrives"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPrefModalOpen(false)}
                  className="flex-1 py-2.5 bg-stone-100 hover:bg-slate-200 text-stone-700 font-black rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={prefSaving}
                  className="flex-1 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black rounded-xl transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {prefSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── PRINT DIGITAL PASS MODAL ── */}
      {passModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-100 animate-scale-in text-center">
            <div className="flex justify-end mb-1">
              <button
                onClick={() => setPassModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-100 hover:bg-slate-200 flex items-center justify-center text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Printable Pass Card (Bitez Crimson Theme) */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#831818] via-[#991B1B] to-[#7F1D1D] text-white text-left shadow-lg mb-4 border border-red-900/60">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-100 bg-black/25 px-2 py-0.5 rounded border border-white/15">
                    Bitez Smart Pass
                  </span>
                  <h4 className="text-lg font-bold text-white mt-1.5">{user?.name || 'Student'}</h4>
                  <p className="text-xs text-rose-200/80 font-mono">ID: #{String(subscription?._id || 'PASS').slice(-6).toUpperCase()}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center font-bold shadow-xs text-sm">
                  {user?.name?.charAt(0) || 'S'}
                </div>
              </div>

              <div className="bg-black/20 p-3.5 rounded-xl text-xs space-y-1.5 mb-4 border border-white/10">
                <p className="flex items-center justify-between text-rose-100">
                  <span className="text-rose-200/70">Hostel & room:</span>
                  <span className="font-semibold text-white">{currentHostelDisplay}</span>
                </p>
                <p className="flex items-center justify-between text-rose-100">
                  <span className="text-rose-200/70">Diet style:</span>
                  <span className="font-semibold text-white">{currentDietDisplay}</span>
                </p>
                <p className="flex items-center justify-between text-rose-100">
                  <span className="text-rose-200/70">Plan:</span>
                  <span className="font-semibold text-white">{subscription?.planId?.name || 'Standard'} ({subscription?.planId?.mealsPerDay || 2} Meals/Day)</span>
                </p>
                <p className="flex items-center justify-between text-rose-100">
                  <span className="text-rose-200/70">Validity:</span>
                  <span className="font-semibold text-emerald-300">{subscription?.endDate ? new Date(subscription.endDate).toLocaleDateString('en-IN') : '30 Days'}</span>
                </p>
              </div>

              {/* QR Code representation */}
              <div className="bg-white p-3.5 rounded-xl flex items-center justify-center gap-3.5 shadow-xs">
                <div className="w-16 h-16 bg-stone-900 rounded-lg flex items-center justify-center text-white font-mono text-[8px] p-1.5 text-center">
                  [PASS #{String(subscription?._id || 'PASS').slice(-6).toUpperCase()}]
                </div>
                <div className="text-stone-800 text-xs text-left">
                  <p className="font-semibold text-stone-900">Scan at kitchen counter</p>
                  <p className="text-[11px] text-stone-500 mt-0.5">Instant gate & mess dispatch verification</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-xs rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print or save PDF</span>
              </button>
              <button
                onClick={() => setPassModalOpen(false)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs rounded-lg transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── OFFICIAL MESS INVOICE / RECEIPT MODAL ── */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-100 animate-scale-in text-left">
            <div className="flex justify-between items-start pb-4 border-b border-stone-100 mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-stone-900">Bitez Express Kitchen</span>
                  <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                    Official Fee Receipt
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">FSSAI Lic: 10823999000124 • GSTIN: 20AAACB1234F1Z5</p>
              </div>
              <button
                onClick={() => setInvoiceModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-100 hover:bg-slate-200 flex items-center justify-center text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-stone-200/80 mb-5 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Invoice Reference:</span>
                <span className="font-mono font-bold text-stone-900">INV-2026-{String(subscription?._id || '98231').slice(-6).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Student Name:</span>
                <span className="font-extrabold text-stone-900">{user?.name || 'Student'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Hostel &amp; Room:</span>
                <span className="font-bold text-stone-900">{currentHostelDisplay}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Subscription Validity:</span>
                <span className="font-bold text-stone-900">
                  {subscription?.startDate ? new Date(subscription.startDate).toLocaleDateString('en-IN') : '12 Oct 2026'} — {subscription?.endDate ? new Date(subscription.endDate).toLocaleDateString('en-IN') : '11 Nov 2026'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Plan Quota:</span>
                <span className="font-bold text-stone-900">{subscription?.planId?.name || 'Standard'} ({subscription?.planId?.mealsPerDay || 2} Meals/Day, {subscription?.totalMeals || 60} Total)</span>
              </div>
            </div>

            <div className="border border-stone-200 rounded-2xl overflow-hidden mb-5 text-xs">
              <div className="bg-stone-100 px-4 py-2 font-black text-stone-700 flex justify-between">
                <span>Fee Breakdown</span>
                <span>Amount</span>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex justify-between text-stone-700 font-medium">
                  <span>Monthly Mess Plan ({subscription?.totalMeals || 60} Thalis)</span>
                  <span>₹{subscription?.amountPaid || 4299}.00</span>
                </div>
                <div className="flex justify-between text-stone-700 font-medium">
                  <span>Doorstep Insulated Delivery &amp; Packaging</span>
                  <span className="text-emerald-600 font-bold">FREE (Student Privilege)</span>
                </div>
                <div className="flex justify-between text-stone-700 font-medium">
                  <span>Taxes &amp; FSSAI Hygiene Fee</span>
                  <span className="text-stone-500">Inclusive (₹0.00)</span>
                </div>
                <div className="pt-2 border-t border-stone-200 flex justify-between font-black text-sm text-stone-900">
                  <span>Total Paid (Online UPI / Card)</span>
                  <span className="text-[#B91C1C] font-black">₹{subscription?.amountPaid || 4299}.00</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-stone-400 mb-5 text-center">
              Official computer-generated receipt valid for college/hostel fee reimbursement and scholarship proof.
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save as PDF</span>
              </button>
              <button
                onClick={() => setInvoiceModalOpen(false)}
                className="px-5 py-2.5 bg-stone-100 hover:bg-slate-200 text-stone-700 font-black text-xs rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Meal-Bundled Extra Add-on Modal */}
      {extraModalOpen && selectedExtraItem && (
        <OrderExtraModal
          isOpen={extraModalOpen}
          onClose={handleCloseExtraModal}
          item={selectedExtraItem}
          subscription={subscription}
          user={user}
          onSuccess={handleExtraOrderSuccess}
        />
      )}

      {/* ── ALL EXTRA SIDES & SWEETS FULL MODAL (SEE MORE) ── */}
      {allExtrasModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-amber-200/90 overflow-hidden flex flex-col max-h-[92vh] animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            {/* Header Banner */}
            <div className="px-6 py-4 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl shadow-inner">
                  🍱
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                      All Extra Sides &amp; Sweets
                    </h3>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white/25 text-white tracking-wider">
                      ₹0 Delivery Fee
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-100 font-medium">
                    Freshly packed and delivered inside your student tiffin meal container
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAllExtrasModalOpen(false)}
                className="p-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition cursor-pointer"
                title="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Search & Category Filter Toolbar */}
            <div className="p-4 sm:p-5 bg-[#FAF7F2] border-b border-stone-200/80 space-y-3 shrink-0">
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                {/* Search Input */}
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    value={extrasSearchQuery}
                    onChange={e => setExtrasSearchQuery(e.target.value)}
                    placeholder="Search roti, dahi, sweets..."
                    className="w-full pl-9 pr-8 py-2 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-[#B91C1C] transition-all placeholder:text-stone-400"
                  />
                  {extrasSearchQuery && (
                    <button
                      onClick={() => setExtrasSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Category Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-hide pb-0.5">
                  {[
                    { key: 'All', label: 'All Items', icon: '🍽️' },
                    { key: 'Roti', label: 'Rotis', icon: '🫓' },
                    { key: 'Side', label: 'Sides & Sabzi', icon: '🍛' },
                    { key: 'Sweet', label: 'Sweets', icon: '🍨' },
                    { key: 'Beverage', label: 'Drinks', icon: '🥛' }
                  ].map(cat => (
                    <button
                      key={cat.key}
                      onClick={() => setExtrasCategoryFilter(cat.key as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1 ${
                        extrasCategoryFilter === cat.key
                          ? 'bg-[#B91C1C] text-white shadow-xs'
                          : 'bg-white hover:bg-slate-200/70 text-stone-700 border border-stone-200'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Scrollable Items Grid */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {filteredAllExtras.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-16 h-16 rounded-3xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto text-2xl">
                    🔍
                  </div>
                  <h4 className="text-base font-black text-stone-800">No Extra Items Found</h4>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto">
                    No items match your search "{extrasSearchQuery}". Try a different keyword or reset filters.
                  </p>
                  <button
                    onClick={() => {
                      setExtrasSearchQuery('');
                      setExtrasCategoryFilter('All');
                    }}
                    className="px-4 py-2 bg-red-50 hover:bg-red-100 text-[#B91C1C] font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filteredAllExtras.map((item, idx) => (
                    <div
                      key={item._id || item.id || idx}
                      className="bg-white border border-stone-200/90 rounded-2xl p-3.5 text-center shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between hover:border-orange-300"
                    >
                      <div>
                        <div className="relative w-full aspect-square max-h-32 mx-auto rounded-xl overflow-hidden mb-2.5 bg-stone-100 shadow-2xs group-hover:scale-102 transition-transform">
                          <img
                            src={getExtraImage(item)}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=compress&cs=tinysrgb&w=200';
                            }}
                          />
                          <span className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-2xs text-[9px] font-black text-stone-700 px-1.5 py-0.5 rounded shadow-2xs">
                            {item.category || 'Add-on'}
                          </span>
                        </div>

                        <div className="flex items-center justify-center gap-1.5 mb-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          <h5 className="text-xs font-black text-stone-900 truncate leading-snug">{item.name}</h5>
                        </div>
                        <p className="text-sm font-extrabold text-[#B91C1C]">₹{item.price}</p>
                        <p className="text-[10px] text-stone-400 mt-0.5 line-clamp-1">Packed fresh in tiffin</p>
                      </div>

                      <div className="flex gap-1.5 mt-3 pt-2.5 border-t border-stone-100">
                        <button
                          disabled={!canPackAnyMeal && isSubscriber}
                          onClick={() => handleAddExtra(item)}
                          className={`flex-1 text-[10px] font-black py-2 rounded-xl transition-colors ${
                            !canPackAnyMeal && isSubscriber
                              ? 'bg-stone-100 text-stone-400 cursor-not-allowed opacity-50'
                              : 'bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-[#B91C1C] cursor-pointer'
                          }`}
                          title={!canPackAnyMeal ? (isMealDelivered ? "Meal Delivered" : isMealOutForDelivery ? "Meal Out for Delivery" : "Unavailable") : isSubscriber ? "Add to cart" : "Subscribers only"}
                        >
                          {!canPackAnyMeal && isSubscriber ? (isMealDelivered ? '🔒 Delivered' : '🚫 Out') : isSubscriber ? '+ Cart' : '🔒 Locked'}
                        </button>
                        <button
                          disabled={!canPackAnyMeal}
                          onClick={() => {
                            if (!canPackAnyMeal) return;
                            setAllExtrasModalOpen(false);
                            handleOpenExtraModal(item);
                          }}
                          className={`flex-1 text-[10px] font-black py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                            !canPackAnyMeal
                              ? 'bg-slate-200 text-stone-400 border border-slate-300 cursor-not-allowed opacity-60 hover:scale-100 active:scale-100'
                              : isSubscriber
                              ? 'bg-gradient-to-r from-[#B91C1C] to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-95'
                              : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-95'
                          }`}
                          title={!canPackAnyMeal ? (isMealDelivered ? "Meal Delivered" : isMealOutForDelivery ? "Meal Out for Delivery" : "Unavailable") : isSubscriber ? "Order to deliver inside your scheduled meal" : "Exclusive to active subscribers"}
                        >
                          {!canPackAnyMeal ? (
                            <span>
                              {isMealDelivered ? '🔒 Delivered' : isMealOutForDelivery ? '🚫 Out' : '🔒 Unavailable'}
                            </span>
                          ) : isSubscriber ? (
                            <span>⚡ Pack</span>
                          ) : (
                            <span className="flex items-center gap-1"><Lock size={10} /> Members</span>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#FAF7F2] border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="text-xs text-stone-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Extra items are delivered directly inside your meal box with <strong>₹0 Delivery Fee</strong>.</span>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={() => {
                    setAllExtrasModalOpen(false);
                    navigate('/cart');
                  }}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-gradient-to-r from-[#B91C1C] to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag size={14} />
                  <span>Go to Cart</span>
                </button>
                <button
                  onClick={() => setAllExtrasModalOpen(false)}
                  className="px-4 py-2.5 bg-white hover:bg-stone-100 text-stone-700 font-bold text-xs rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
