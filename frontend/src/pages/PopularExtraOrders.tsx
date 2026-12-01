import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Flame,
  Search,
  Sparkles,
  ArrowLeft,
  ShoppingBag,
  ShoppingCart,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UtensilsCrossed,
  Tag,
  Star,
  ChevronRight,
  Plus,
  X,
  Info
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { extrasAPI, dishesAPI, subscriptionsAPI } from '../services/api';
import OrderExtraModal from '../components/OrderExtraModal';

interface ExtraDishItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  img: string;
  description?: string;
  rating?: number;
  reviews?: number;
  tag?: string;
  isPopular?: boolean;
}

export default function PopularExtraOrders() {
  const navigate = useNavigate();
  const { user, hasActiveSub } = useAuth();
  const { addToCart, items: cartItems } = useCart();

  const [dishes, setDishes] = useState<ExtraDishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<'Lunch' | 'Dinner' | 'Next'>(() => {
    const hours = new Date().getHours();
    if (hours < 11) return 'Lunch';
    if (hours < 18) return 'Dinner';
    return 'Next';
  });

  const [subscription, setSubscription] = useState<any>(null);
  const [selectedExtraModal, setSelectedExtraModal] = useState<any | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Fetch active subscription
  useEffect(() => {
    subscriptionsAPI.getMine?.().then((res: any) => {
      if (res?.subscription) {
        setSubscription(res.subscription);
      }
    }).catch(() => {});
  }, []);

  // Fetch dishes and extras
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      extrasAPI.getAll?.().catch(() => ({ items: [] })),
      dishesAPI.getAll?.().catch(() => ({ dishes: [] }))
    ]).then(([extrasRes, dishesRes]) => {
      if (!isMounted) return;

      const extrasList: ExtraDishItem[] = (extrasRes?.items || []).map((it: any) => ({
        id: it._id || it.id,
        name: it.name,
        category: it.category || 'Sides',
        price: Number(it.price) || 25,
        originalPrice: Math.round((Number(it.price) || 25) * 1.15),
        img: it.imageUrl || 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=300',
        description: it.description || 'Freshly prepared side addition for your tiffin meal.',
        rating: 4.8,
        reviews: 120,
        tag: 'Popular Add-on 🔥',
        isPopular: true
      }));

      const dishesList: ExtraDishItem[] = (dishesRes?.dishes || []).map((d: any) => ({
        id: d._id || d.id,
        name: d.name,
        category: d.category === 'thali' ? 'Special Meals' : d.category || 'Curries',
        price: Number(d.price) || 99,
        originalPrice: d.originalPrice || Math.round((Number(d.price) || 99) * 1.2),
        img: d.image || 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=300',
        description: d.description || 'Delicious chef special recipe prepared with fresh ingredients.',
        rating: d.rating || 4.7,
        reviews: d.reviews || 85,
        tag: d.tag || (d.price > 120 ? 'Chef Special ⭐' : 'Hot Selling 🔥'),
        isPopular: true
      }));

      // Combined fallback if list is empty
      const fallbackItems: ExtraDishItem[] = [
        {
          id: 'fb-1',
          name: 'Extra Butter Phulka Roti (2 pcs)',
          category: 'Rotis & Breads',
          price: 20,
          originalPrice: 25,
          img: 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=300',
          description: '100% whole wheat hot tawa rotis with pure desi butter glaze.',
          rating: 4.9,
          reviews: 430,
          tag: 'Most Ordered 🌟',
          isPopular: true
        },
        {
          id: 'fb-2',
          name: 'Shahi Paneer Masala Bowl',
          category: 'Curries & Gravies',
          price: 85,
          originalPrice: 99,
          img: 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=300',
          description: 'Tender cottage cheese cooked in creamy tomato cashew gravy with aromatic spices.',
          rating: 4.8,
          reviews: 310,
          tag: 'Bestseller 🔥',
          isPopular: true
        },
        {
          id: 'fb-3',
          name: 'Dal Makhani Slow Cooked',
          category: 'Curries & Gravies',
          price: 65,
          originalPrice: 79,
          img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=compress&cs=tinysrgb&w=300',
          description: 'Black lentils slow cooked overnight with white butter & cream.',
          rating: 4.8,
          reviews: 280,
          tag: 'Hostel Favorite 🍛',
          isPopular: true
        },
        {
          id: 'fb-4',
          name: 'Hot Gulab Jamun (2 pcs)',
          category: 'Sweets & Desserts',
          price: 35,
          originalPrice: 45,
          img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=compress&cs=tinysrgb&w=300',
          description: 'Melt-in-mouth mawa dumplings soaked in cardamom sugar syrup.',
          rating: 4.9,
          reviews: 520,
          tag: 'Sweet Delight 🍨',
          isPopular: true
        },
        {
          id: 'fb-5',
          name: 'Punjabi Sweet Lassi (250ml)',
          category: 'Beverages & Dairy',
          price: 40,
          originalPrice: 50,
          img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=compress&cs=tinysrgb&w=300',
          description: 'Thick creamy churned yogurt lassi topped with malai.',
          rating: 4.7,
          reviews: 190,
          tag: 'Chilled 🥛',
          isPopular: true
        },
        {
          id: 'fb-6',
          name: 'Masala Boondi Raita',
          category: 'Beverages & Dairy',
          price: 30,
          originalPrice: 35,
          img: 'https://images.unsplash.com/photo-1505253758473-96b3015f27eb?auto=compress&cs=tinysrgb&w=300',
          description: 'Chilled spiced yogurt with crunchy besan boondi & roasted jeera.',
          rating: 4.7,
          reviews: 160,
          tag: 'Cooling 🥗',
          isPopular: true
        }
      ];

      const merged = [...extrasList, ...dishesList];
      setDishes(merged.length > 0 ? merged : fallbackItems);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const CATEGORIES = [
    'All',
    'Rotis & Breads',
    'Curries & Gravies',
    'Sweets & Desserts',
    'Beverages & Dairy',
    'Special Meals'
  ];

  const filteredDishes = dishes.filter(item => {
    const matchesCategory =
      activeCategory === 'All' ||
      item.category.toLowerCase().includes(activeCategory.toLowerCase().slice(0, 4));
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleOpenPackModal = (item: ExtraDishItem) => {
    setSelectedExtraModal({
      ...item,
      img: item.img,
      original: item.originalPrice || item.price,
      price: item.price
    });
  };

  const handleAddDirectToCart = (item: ExtraDishItem) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      image: item.img,
      category: item.category,
      deliverWithMeal: true,
      mealSlot: selectedSlot
    });
    setSuccessToast(`Added "${item.name}" to meal cart!`);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-slate-800 pb-24">
      
      {/* ── TOP HERO HEADER BANNER ── */}
      <div className="bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-700 text-white pt-8 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden shadow-lg">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-80 h-80 bg-red-950/40 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Back button & Breadcrumb */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-xs font-bold text-red-100 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/15 transition cursor-pointer active:scale-95"
            >
              <ArrowLeft size={14} />
              <span>Back to Plans</span>
            </button>

            <Link
              to="/cart"
              className="inline-flex items-center gap-2 text-xs font-bold bg-white text-[#991B1B] hover:bg-red-50 px-3.5 py-1.5 rounded-xl shadow-md transition cursor-pointer active:scale-95"
            >
              <ShoppingBag size={14} />
              <span>Cart ({cartItems.length})</span>
            </Link>
          </div>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-red-50 text-[11px] font-black uppercase tracking-wider mb-3">
              <Sparkles size={12} className="text-amber-300" />
              <span>BITEZ Extra Delights • ₹0 Delivery Fee</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Popular Dishes &amp; Extra Add-on Order
            </h1>
            <p className="text-xs sm:text-base text-red-100/90 font-medium mt-2 leading-relaxed">
              Craving extra hot butter rotis, special shahi paneer, creamy dal makhani, sweet lassi, or gulab jamun?
              Order add-ons packed directly inside your student tiffin meal container!
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-5 text-xs text-red-50">
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full backdrop-blur-xs font-semibold">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>Packed Inside Daily Tiffin</span>
              </span>
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full backdrop-blur-xs font-semibold">
                <ShieldCheck size={13} className="text-amber-300" />
                <span>5% Off for Active Subscribers</span>
              </span>
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full backdrop-blur-xs font-semibold">
                <Clock size={13} className="text-red-200" />
                <span>Cooked Fresh for Every Meal Shift</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── STICKY CONTROL BAR: SLOT SELECTOR & SEARCH ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20">
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xl border border-slate-200/90 space-y-4">
          
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Slot selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wide shrink-0 flex items-center gap-1">
                <span>Deliver with:</span>
              </span>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelectedSlot('Lunch')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    selectedSlot === 'Lunch'
                      ? 'bg-gradient-to-r from-[#991B1B] to-red-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ☀️ Lunch (12:30 PM)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSlot('Dinner')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    selectedSlot === 'Dinner'
                      ? 'bg-gradient-to-r from-[#991B1B] to-red-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🌙 Dinner (07:30 PM)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSlot('Next')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    selectedSlot === 'Next'
                      ? 'bg-gradient-to-r from-[#991B1B] to-red-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🚀 Next Tiffin
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search roti, shahi paneer, lassi, gulab jamun..."
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-red-500/20 focus:border-[#B91C1C] outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Category Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pt-1 border-t border-slate-100">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#B91C1C] text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* ── TOAST ALERT ── */}
      {successToast && (
        <div className="fixed bottom-20 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 z-[60] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-800 flex items-center justify-between sm:justify-start gap-3 animate-fade-in text-xs font-bold">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span className="truncate">{successToast}</span>
          </div>
          <Link to="/cart" className="text-amber-300 hover:underline ml-2 shrink-0">
            View Cart →
          </Link>
        </div>
      )}

      {/* ── MAIN DISHES GRID ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Popular Dishes &amp; Add-ons ({filteredDishes.length})
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Selected to pack with your <strong>{selectedSlot}</strong> meal
            </p>
          </div>

          <span className="text-[11px] font-bold text-[#991B1B] bg-red-50 border border-red-200/80 px-2.5 py-1 rounded-xl">
            ⚡ Direct Tiffin Bundle
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-10 h-10 border-3 border-[#B91C1C] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-500">Loading popular mess dishes &amp; sides...</p>
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-xs max-w-md mx-auto my-10">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl mx-auto mb-3">
              🔍
            </div>
            <h3 className="font-black text-slate-900 text-sm">No dishes found matching "{searchQuery}"</h3>
            <p className="text-xs text-slate-500 mt-1">Try searching for roti, paneer, lassi, or sweets.</p>
            <button
              onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
              className="mt-4 px-4 py-2 bg-[#B91C1C] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredDishes.map((item) => {
              const discountedPrice = Math.max(10, Math.round(item.price * 0.95));

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  {/* Top Badge */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-50 text-[#B91C1C] border border-red-200/60 tracking-wider">
                      {item.tag || 'Popular 🔥'}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      -5% Subscriber
                    </span>
                  </div>

                  <div>
                    {/* Dish Image */}
                    <div className="w-full h-36 rounded-xl overflow-hidden mb-3 bg-slate-100 relative group-hover:scale-[1.01] transition-transform">
                      <img
                        src={item.img}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=300';
                        }}
                      />
                    </div>

                    <h3 className="font-black text-slate-900 text-sm leading-snug line-clamp-1 mb-1">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Price & Action Buttons */}
                  <div className="pt-2.5 border-t border-slate-100 space-y-2">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-base font-black text-[#991B1B]">₹{discountedPrice}</span>
                        {item.originalPrice && item.originalPrice > discountedPrice && (
                          <span className="text-xs text-slate-400 line-through ml-1.5 font-medium">
                            ₹{item.originalPrice}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">
                        {item.category}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAddDirectToCart(item)}
                        className="py-2 px-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        title="Add to cart for this slot"
                      >
                        <Plus size={13} />
                        <span>Cart</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenPackModal(item)}
                        className="py-2 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white shadow-xs transition flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        title="1-Tap pack with your tiffin meal"
                      >
                        <Sparkles size={12} className="text-amber-300" />
                        <span>Pack Meal</span>
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ── MODAL: 1-CLICK PACK WITH MEAL ── */}
      {selectedExtraModal && (
        <OrderExtraModal
          isOpen={!!selectedExtraModal}
          onClose={() => setSelectedExtraModal(null)}
          item={selectedExtraModal}
          subscription={subscription}
          user={user}
          onSuccess={(order) => {
            setSuccessToast(`Order #${order?.orderId || 'CONFIRMED'} scheduled to pack with your ${selectedSlot} tiffin!`);
            setSelectedExtraModal(null);
          }}
        />
      )}

    </div>
  );
}
