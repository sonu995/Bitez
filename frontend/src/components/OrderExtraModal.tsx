import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
  Wallet,
  CreditCard,
  Banknote,
  Clock,
  ShieldCheck,
  Utensils,
  MapPin,
  Lock,
  ArrowRight,
  ShoppingCart,
  Check,
  Info,
  ChevronRight
} from 'lucide-react';
import { ordersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

interface OrderExtraModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: any;
  subscription: any;
  user: any;
  onSuccess: (order: any) => void;
}

export default function OrderExtraModal({
  isOpen,
  onClose,
  item,
  subscription,
  user,
  onSuccess
}: OrderExtraModalProps) {
  const { hasActiveSub, user: authUser } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const effectiveUser = user || authUser;

  // Determine smart default slot based on local time and live eligibility
  const getSmartDefaultSlot = (meals?: any): 'Breakfast' | 'Lunch' | 'Dinner' => {
    if (meals) {
      if (meals.breakfast?.canAddExtra) return 'Breakfast';
      if (meals.lunch?.canAddExtra) return 'Lunch';
      if (meals.dinner?.canAddExtra) return 'Dinner';
    }
    const hours = new Date().getHours();
    if (hours < 9) return 'Breakfast';
    if (hours < 14) return 'Lunch';
    return 'Dinner';
  };

  const getInitialSlot = (): 'Breakfast' | 'Lunch' | 'Dinner' => {
    const now = new Date();
    const utcMins = now.getUTCHours() * 60 + now.getUTCMinutes();
    const istMins = (utcMins + 330) % 1440;
    if (istMins < 570) return 'Breakfast'; // before 09:30 AM
    if (istMins < 840) return 'Lunch';     // before 02:00 PM
    return 'Dinner';
  };

  const [quantity, setQuantity] = useState(1);
  const [deliverySlot, setDeliverySlot] = useState<'Breakfast' | 'Lunch' | 'Dinner'>(getInitialSlot());
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'cod' | 'upi'>('wallet');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState<any | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [mealDeliveryStatus, setMealDeliveryStatus] = useState<any>(null);
  const [mealTimings, setMealTimings] = useState<any>(null);

  // Check if current user is an active subscriber
  const isSubscriber = Boolean(
    hasActiveSub ||
    (subscription && (subscription.status === 'active' || subscription.status === 'trial'))
  );

  const walletBalance = Number(effectiveUser?.walletBalance ?? 0);
  const unitPrice = Number(item?.price) || 20;
  const totalPrice = unitPrice * quantity;
  const canUseWallet = walletBalance >= totalPrice;

  // Fetch live meal status to enforce Extra Food With Meal Only Policy
  useEffect(() => {
    if (isOpen) {
      ordersAPI.getMealDeliveryStatus?.().then((res: any) => {
        if (res?.success) {
          if (res.meals) setMealDeliveryStatus(res.meals);
          if (res.timings) setMealTimings(res.timings);
          if (res.meals?.breakfast?.canAddExtra) {
            setDeliverySlot('Breakfast');
          } else if (res.meals?.lunch?.canAddExtra) {
            setDeliverySlot('Lunch');
          } else if (res.meals?.dinner?.canAddExtra) {
            setDeliverySlot('Dinner');
          }
        }
      }).catch(() => {});
    }
  }, [isOpen]);

  // Reset modal state on open or item change
  useEffect(() => {
    if (isOpen && item) {
      if (!orderConfirmed && !addedToCart) {
        setQuantity(1);
        setError(null);
        setLoading(false);
        setAddedToCart(false);
        const initialPrice = Number(item.price) || 20;
        setPaymentMethod(walletBalance >= initialPrice ? 'wallet' : 'cod');
      }
    } else if (!isOpen) {
      setOrderConfirmed(null);
      setAddedToCart(false);
      setError(null);
      setLoading(false);
    }
  }, [isOpen, item?._id || item?.id || item?.name]);

  // Adjust payment if user selected wallet but balance became insufficient
  useEffect(() => {
    if (paymentMethod === 'wallet' && !canUseWallet) {
      setPaymentMethod('cod');
    }
  }, [canUseWallet, paymentMethod]);

  const currentSlotMeal = mealDeliveryStatus ? mealDeliveryStatus[deliverySlot.toLowerCase()] : null;
  const isSlotEligible = Boolean(currentSlotMeal?.canAddExtra);

  const handleAddToCart = () => {
    setError(null);
    if (!isSubscriber) {
      setError('Active subscription required to bundle extra items with tiffin meals.');
      return;
    }

    if (!currentSlotMeal?.hasValidMeal) {
      setError(`No active ${deliverySlot} mess meal scheduled for today.`);
      return;
    }

    if (!isSlotEligible) {
      setError(currentSlotMeal?.message || `Extra food cannot be added to ${deliverySlot} meal at this time.`);
      return;
    }

    addToCart({
      id: 'extra-' + String(item._id || item.id || item.name).toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: `${item.name} (Extra Add-on)`,
      price: unitPrice,
      quantity,
      image: item.image || item.imageUrl || item.img || '',
      restaurant: `Bitez Mess (${deliverySlot} Tiffin)`,
      isVeg: true,
      isExtra: true,
      mealSlot: deliverySlot,
      mealId: currentSlotMeal.mealId,
      deliverWithMeal: true
    });

    setAddedToCart(true);
  };

  if (!isOpen || !item) return null;

  const handlePlaceOrder = async () => {
    setError(null);

    if (!isSubscriber) {
      setError('Active subscription required to order extra items packed with tiffin.');
      return;
    }

    const slotKey = deliverySlot.toLowerCase();
    const targetMealInfo = mealDeliveryStatus?.[slotKey];

    if (!targetMealInfo?.hasValidMeal || !targetMealInfo?.mealId) {
      setError(`No active mess meal found for ${deliverySlot} today. Extra food can only be ordered with an active mess meal.`);
      return;
    }

    if (targetMealInfo.isDelivered) {
      setError(`This meal has already been delivered. Extra food cannot be added after delivery. Please choose your next eligible meal.`);
      return;
    }

    if (targetMealInfo.isOutForDelivery) {
      setError(`This meal is out for delivery. Extra food cannot be added once dispatched.`);
      return;
    }

    if (targetMealInfo.isLocked) {
      setError(targetMealInfo.message || `This meal is locked and cannot accept additional items.`);
      return;
    }

    if (!targetMealInfo.canAddExtra) {
      setError(targetMealInfo.message || 'Cannot add extra items to this meal.');
      return;
    }

    setLoading(true);

    try {
      const orderPayload = {
        items: [
          {
            id: String(item._id || item.id || Date.now()),
            name: item.name,
            price: unitPrice,
            quantity,
            image: item.image || item.imageUrl || item.img || '',
            isVeg: true
          }
        ],
        totalAmount: totalPrice,
        deliveryAddress: subscription?.hostelAddress || user?.deliveryAddress || 'Tagore Hostel, Room 204 (NC-01)',
        paymentMethod:
          paymentMethod === 'wallet'
            ? 'Bitez Campus Wallet'
            : paymentMethod === 'upi'
            ? 'Online UPI'
            : 'Cash on Delivery',
        isExtraOrder: true,
        orderType: 'extra_addon',
        deliverWithMeal: true,
        mealId: targetMealInfo.mealId,
        attachedMealSlot: deliverySlot,
        mealSlot: deliverySlot,
        notes: `🍱 Extra Food packed with ${deliverySlot} Meal (Meal #${targetMealInfo.mealId})`,
        customerName: user?.name || 'Customer',
        customerPhone: user?.phone || ''
      };

      const res = await ordersAPI.create(orderPayload);
      if (res?.success) {
        setOrderConfirmed(res.order || orderPayload);
        if (typeof onSuccess === 'function') {
          onSuccess(res.order || orderPayload);
        }
      } else {
        throw new Error(res?.message || 'Failed to place order');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong while placing order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[92vh] animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        
        {/* ── BITEZ SIGNATURE CRIMSON HEADER ── */}
        <div className="px-5 sm:px-6 py-4.5 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 text-white flex items-center justify-between shrink-0 shadow-sm relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-xl shrink-0 shadow-inner">
              🍱
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                  Order Extra Add-on
                </h3>
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/25 tracking-wider">
                  ₹0 Delivery Fee
                </span>
              </div>
              <p className="text-[11px] text-red-100 font-medium mt-0.5">
                Freshly cooked &amp; packed inside your daily student tiffin container
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 flex items-center justify-center text-white transition cursor-pointer border border-white/20"
            title="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── CONTENT BODY ── */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1 text-slate-800">
          
          {!isSubscriber ? (
            /* NON-SUBSCRIBER LOCK VIEW */
            <div className="text-center py-6 space-y-4">
              <div className="relative mx-auto w-16 h-16 sm:w-20 sm:h-20">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-[#991B1B] via-[#B91C1C] to-red-600 flex items-center justify-center text-white shadow-xl shadow-red-950/20 mx-auto">
                  <Lock size={32} />
                </div>
                <span className="absolute -bottom-1 -right-1 p-1.5 bg-[#B91C1C] text-white rounded-full shadow-md border-2 border-white">
                  <Sparkles size={13} className="text-amber-300" />
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-red-50 text-[#B91C1C] border border-red-200">
                  👑 Active Mess Subscribers Only
                </span>
                <h4 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  Subscription Required for Extra Food
                </h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Extra add-on items (<strong>{item?.name}</strong>, hot rotis, desserts, sides) are delivered directly inside your mess tiffin box with <strong>₹0 Delivery Fee</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-red-50/50 border border-red-200/70 text-left text-xs space-y-2">
                <p className="font-black text-slate-900 flex items-center gap-1.5 text-xs">
                  <Utensils size={14} className="text-[#B91C1C]" />
                  Why subscribe to Bitez mess?
                </p>
                <ul className="space-y-1.5 text-slate-700 font-semibold text-[11px]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>Daily homestyle lunch &amp; dinner doorstep delivery</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>Add extra rotis, shahi paneer &amp; sweets directly inside tiffin</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>₹0 Delivery Fee on all extra add-on orders</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Link
                  to="/subscriptions"
                  onClick={onClose}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-black text-xs rounded-2xl shadow-lg shadow-red-950/20 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                >
                  <span>🍱 View Mess Plans &amp; Subscribe</span>
                  <ArrowRight size={14} />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : addedToCart ? (
            /* ADDED TO CART CONFIRMATION */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 size={36} className="animate-bounce-gentle" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  🛒 Added to Meal Cart
                </span>
                <h4 className="text-xl font-black text-slate-900 mt-2">Added to Cart!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto mt-1 leading-relaxed">
                  Your <strong>{quantity}x {item.name}</strong> will be prepared fresh and bundled with your{' '}
                  <strong className="text-[#B91C1C]">{deliverySlot} Meal</strong>!
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-left text-xs space-y-2">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Selected Item:</span>
                  <span className="text-slate-900 font-black">{quantity}x {item.name}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Packed With:</span>
                  <span className="text-[#991B1B] font-black flex items-center gap-1">
                    <Truck size={13} /> {deliverySlot} Tiffin Box
                  </span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Delivery Fee:</span>
                  <span className="text-emerald-700 font-extrabold">₹0 (Free with Meal)</span>
                </div>
                <div className="flex justify-between font-black text-slate-900 pt-2 border-t border-slate-200">
                  <span>Subtotal:</span>
                  <span className="text-[#B91C1C] text-base">₹{totalPrice}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  onClick={() => {
                    onClose();
                    navigate('/cart');
                  }}
                  className="flex-1 py-3.5 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-black text-xs rounded-2xl shadow-lg shadow-red-950/20 transition cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                >
                  <ShoppingCart size={15} />
                  <span>Go to Cart &amp; Checkout (₹{totalPrice})</span>
                </button>
                <button
                  onClick={() => setAddedToCart(false)}
                  className="py-3 px-5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-2xl border border-slate-300 transition cursor-pointer"
                >
                  + Add More
                </button>
              </div>
            </div>
          ) : orderConfirmed ? (
            /* SUCCESS CONFIRMATION CARD */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 size={36} className="animate-bounce-gentle" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Confirmed #{String(orderConfirmed.orderId || 'PLACED').slice(-6).toUpperCase()}
                </span>
                <h4 className="text-xl font-black text-slate-900 mt-2">Packed with Your Tiffin!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto mt-1 leading-relaxed">
                  Your <strong>{quantity}x {item.name}</strong> will be prepared fresh and packed inside your{' '}
                  <strong className="text-[#B91C1C]">{deliverySlot} Tiffin Box</strong> for delivery to{' '}
                  <span className="text-slate-800 font-bold">{subscription?.room ? `Room ${subscription.room}` : 'your room'}</span>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200/80 text-left text-xs space-y-2">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Item Ordered:</span>
                  <span className="text-slate-900 font-black">{quantity}x {item.name}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Delivery Schedule:</span>
                  <span className="text-[#991B1B] font-extrabold flex items-center gap-1">
                    <Truck size={13} /> Packed with {deliverySlot} Meal
                  </span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Delivery Fee:</span>
                  <span className="text-emerald-700 font-extrabold">₹0 (Free with Meal)</span>
                </div>
                <div className="flex justify-between font-black text-slate-900 pt-2 border-t border-red-200/60">
                  <span>Total Amount Paid:</span>
                  <span className="text-[#B91C1C] text-base">₹{totalPrice}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-black text-sm rounded-2xl shadow-md shadow-red-950/20 transition cursor-pointer active:scale-98"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* ── 1. ITEM CARD WITH QUANTITY STEPPER ── */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-white shadow-2xs border border-slate-200 shrink-0">
                    <img
                      src={item.image || item.imageUrl || item.img || 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=200'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={e => {
                        (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/10860591/pexels-photo-10860591.jpeg?auto=compress&cs=tinysrgb&w=200';
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">{item.name}</h4>
                    </div>
                    <p className="text-xs font-black text-[#B91C1C] mt-0.5">
                      ₹{unitPrice} <span className="text-[10px] text-slate-400 font-semibold">per portion</span>
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                      Freshly cooked &amp; packed inside your tiffin
                    </p>
                  </div>
                </div>

                {/* Quantity Stepper */}
                <div className="flex items-center gap-1.5 sm:gap-2 bg-white px-2 py-1.5 rounded-2xl border border-slate-200 shadow-2xs shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-7 h-7 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center font-black text-slate-700 transition cursor-pointer"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-5 text-center font-black text-xs sm:text-sm text-slate-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                    className="w-7 h-7 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white flex items-center justify-center font-black transition cursor-pointer shadow-xs"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>

              {/* ── 2. POLICY NOTICE BANNER ── */}
              <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200/80 text-xs text-slate-800 flex items-start gap-3 shadow-2xs">
                <span className="w-7 h-7 rounded-xl bg-red-100 text-[#B91C1C] flex items-center justify-center text-sm shrink-0 mt-0.5">
                  🍱
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#B91C1C] text-white shadow-2xs">
                      Tiffin Policy
                    </span>
                    <span className="font-black text-xs text-slate-900">
                      Delivered with Your Daily Meal
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium mt-1 leading-snug">
                    Extra sides are bundled inside your scheduled meal container with <strong className="text-emerald-700 font-bold">₹0 Delivery Fee</strong>. Add before dispatch cutoff.
                  </p>
                </div>
              </div>

              {/* ── 3. DELIVERY SLOT SELECTOR ── */}
              <div>
                <label className="text-xs font-black text-slate-900 uppercase tracking-wide block mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-[#B91C1C]" />
                    <span>Pack with Eligible Meal:</span>
                  </span>
                  <span className="text-[10px] text-emerald-800 font-black bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    FREE Delivery (₹0)
                  </span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
                  {/* Option 1: Breakfast */}
                  {(() => {
                    const bInfo = mealDeliveryStatus?.breakfast;
                    const isEligible = Boolean(bInfo?.canAddExtra);
                    const isSelected = deliverySlot === 'Breakfast';
                    return (
                      <div
                        onClick={() => {
                          if (isEligible) setDeliverySlot('Breakfast');
                        }}
                        className={`p-3 rounded-2xl border-2 transition-all relative flex flex-col justify-between ${
                          !isEligible
                            ? 'opacity-60 cursor-not-allowed bg-slate-50 border-slate-200'
                            : isSelected
                            ? 'border-[#B91C1C] bg-red-50/70 shadow-sm ring-2 ring-red-500/20 cursor-pointer'
                            : 'border-slate-200 bg-white hover:border-slate-300 cursor-pointer shadow-2xs'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-xs font-black text-slate-900 flex items-center gap-1">
                              <span>🌅 Breakfast</span>
                            </span>
                            {isEligible ? (
                              <span className="text-[9px] font-black uppercase text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                                FREE
                              </span>
                            ) : (
                              <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">
                                {bInfo?.isDelivered ? 'Delivered' : bInfo?.isOutForDelivery ? 'Out' : bInfo?.isLocked ? 'Locked' : 'Unavailable'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium">
                            {mealTimings?.breakfast?.deliveryTimeStr || '08:00 AM – 09:30 AM'}
                          </p>
                        </div>

                        <p className={`text-[10px] font-bold mt-2 pt-1.5 border-t border-slate-100 truncate ${!isEligible ? 'text-slate-400' : 'text-[#991B1B]'}`}>
                          {isEligible ? 'Packed in Breakfast' : bInfo?.message || 'Slot closed'}
                        </p>

                        {isSelected && isEligible && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  {/* Option 2: Lunch */}
                  {(() => {
                    const lInfo = mealDeliveryStatus?.lunch;
                    const isEligible = Boolean(lInfo?.canAddExtra);
                    const isSelected = deliverySlot === 'Lunch';
                    return (
                      <div
                        onClick={() => {
                          if (isEligible) setDeliverySlot('Lunch');
                        }}
                        className={`p-3 rounded-2xl border-2 transition-all relative flex flex-col justify-between ${
                          !isEligible
                            ? 'opacity-60 cursor-not-allowed bg-slate-50 border-slate-200'
                            : isSelected
                            ? 'border-[#B91C1C] bg-red-50/70 shadow-sm ring-2 ring-red-500/20 cursor-pointer'
                            : 'border-slate-200 bg-white hover:border-slate-300 cursor-pointer shadow-2xs'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-xs font-black text-slate-900 flex items-center gap-1">
                              <span>☀️ Lunch</span>
                            </span>
                            {isEligible ? (
                              <span className="text-[9px] font-black uppercase text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                                FREE
                              </span>
                            ) : (
                              <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">
                                {lInfo?.isDelivered ? 'Delivered' : lInfo?.isOutForDelivery ? 'Out' : lInfo?.isLocked ? 'Locked' : 'Unavailable'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium">
                            {mealTimings?.lunch?.deliveryTimeStr || '12:30 PM – 02:00 PM'}
                          </p>
                        </div>

                        <p className={`text-[10px] font-bold mt-2 pt-1.5 border-t border-slate-100 truncate ${!isEligible ? 'text-slate-400' : 'text-[#991B1B]'}`}>
                          {isEligible ? 'Packed in Lunch' : lInfo?.message || 'Slot closed'}
                        </p>

                        {isSelected && isEligible && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  {/* Option 3: Dinner */}
                  {(() => {
                    const dInfo = mealDeliveryStatus?.dinner;
                    const isEligible = Boolean(dInfo?.canAddExtra);
                    const isSelected = deliverySlot === 'Dinner';
                    return (
                      <div
                        onClick={() => {
                          if (isEligible) setDeliverySlot('Dinner');
                        }}
                        className={`p-3 rounded-2xl border-2 transition-all relative flex flex-col justify-between ${
                          !isEligible
                            ? 'opacity-60 cursor-not-allowed bg-slate-50 border-slate-200'
                            : isSelected
                            ? 'border-[#B91C1C] bg-red-50/70 shadow-sm ring-2 ring-red-500/20 cursor-pointer'
                            : 'border-slate-200 bg-white hover:border-slate-300 cursor-pointer shadow-2xs'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-xs font-black text-slate-900 flex items-center gap-1">
                              <span>🌙 Dinner</span>
                            </span>
                            {isEligible ? (
                              <span className="text-[9px] font-black uppercase text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                                FREE
                              </span>
                            ) : (
                              <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">
                                {dInfo?.isDelivered ? 'Delivered' : dInfo?.isOutForDelivery ? 'Out' : dInfo?.isLocked ? 'Locked' : 'Unavailable'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium">
                            {mealTimings?.dinner?.deliveryTimeStr || '07:30 PM – 09:15 PM'}
                          </p>
                        </div>

                        <p className={`text-[10px] font-bold mt-2 pt-1.5 border-t border-slate-100 truncate ${!isEligible ? 'text-slate-400' : 'text-[#991B1B]'}`}>
                          {isEligible ? 'Packed in Dinner' : dInfo?.message || 'Slot closed'}
                        </p>

                        {isSelected && isEligible && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* ── 4. DESTINATION ADDRESS BAR ── */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/90 text-xs flex items-center gap-2.5 text-slate-700">
                <span className="p-1.5 rounded-xl bg-red-100 text-[#B91C1C] shrink-0">
                  <MapPin size={14} />
                </span>
                <div className="min-w-0">
                  <span className="font-black text-slate-900">Delivering to: </span>
                  <span className="truncate text-slate-600 font-medium">
                    {subscription?.hostelAddress || user?.deliveryAddress || 'Tagore Hostel, Room 204 (NC-01)'}
                  </span>
                </div>
              </div>

              {/* ── 5. PAYMENT METHOD SELECTOR ── */}
              <div>
                <label className="text-xs font-black text-slate-900 uppercase tracking-wide block mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {/* Campus Wallet */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wallet')}
                    className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'wallet'
                        ? 'border-[#B91C1C] bg-red-50/70 text-[#991B1B] font-black shadow-xs ring-2 ring-red-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Wallet size={15} className="text-[#B91C1C]" />
                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-md bg-red-100 text-[#991B1B] font-black">1-Tap</span>
                    </div>
                    <span className="text-xs mt-1.5 leading-tight font-black">Campus Wallet</span>
                    <span className="text-[10px] text-slate-400 font-medium truncate mt-0.5">₹{walletBalance.toFixed(0)} bal</span>
                  </button>

                  {/* Cash on Delivery */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'cod'
                        ? 'border-[#B91C1C] bg-red-50/70 text-[#991B1B] font-black shadow-xs ring-2 ring-red-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Banknote size={15} className="text-[#B91C1C]" />
                    </div>
                    <span className="text-xs mt-1.5 leading-tight font-black">Pay on Tiffin</span>
                    <span className="text-[10px] text-slate-400 font-medium truncate mt-0.5">Cash with meal</span>
                  </button>

                  {/* UPI */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'upi'
                        ? 'border-[#B91C1C] bg-red-50/70 text-[#991B1B] font-black shadow-xs ring-2 ring-red-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <CreditCard size={15} className="text-[#B91C1C]" />
                    </div>
                    <span className="text-xs mt-1.5 leading-tight font-black">Online UPI</span>
                    <span className="text-[10px] text-slate-400 font-medium truncate mt-0.5">GPay / PhonePe</span>
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <span className="shrink-0 text-base">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Ineligible Slot Warning */}
              {!isSlotEligible && currentSlotMeal && (
                <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200 text-red-900 text-xs font-bold flex items-start gap-2.5 shadow-2xs">
                  <AlertCircle size={16} className="text-[#B91C1C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black text-slate-900">
                      {currentSlotMeal.isTimeEnded
                        ? `${deliverySlot} Delivery Window Ended`
                        : currentSlotMeal.isDelivered
                        ? `${deliverySlot} Meal Already Delivered`
                        : currentSlotMeal.isOutForDelivery
                        ? `${deliverySlot} Meal Out for Delivery`
                        : currentSlotMeal.isLocked
                        ? `${deliverySlot} Meal Order Locked`
                        : `No Active ${deliverySlot} Meal Scheduled`}
                    </p>
                    <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                      {currentSlotMeal.isDelivered
                        ? 'This meal has already been delivered to your room. Please choose your next scheduled meal.'
                        : currentSlotMeal.isOutForDelivery
                        ? 'This meal is already out for delivery with the rider. Extras can no longer be packed.'
                        : (currentSlotMeal.message || 'Please select another eligible meal slot to order extras.')}
                    </p>
                  </div>
                </div>
              )}

              {/* ── 6. ACTION BUTTONS ── */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={!isSlotEligible || loading}
                  className="w-full py-3.5 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-red-950/25 transition transform active:scale-98 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span>Scheduling Extra Item...</span>
                  ) : (
                    <>
                      <Sparkles size={15} className="text-amber-300" />
                      <span>
                        {isSlotEligible
                          ? `1-Tap Order with ${deliverySlot} Meal (₹${totalPrice})`
                          : `Cannot Order (${deliverySlot} Ineligible)`}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!isSlotEligible || loading}
                  className="w-full py-2.5 sm:py-3 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-2xl border border-slate-300 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-98"
                >
                  <ShoppingCart size={14} className="text-slate-700" />
                  <span>
                    {isSlotEligible
                      ? `Add to Cart & Bundle with ${deliverySlot} Meal`
                      : 'Add to Cart (Slot Ineligible)'}
                  </span>
                </button>

                <p className="text-center text-[10px] text-slate-400 font-medium">
                  {isSlotEligible
                    ? `Extra food will be packed inside your ${deliverySlot} tiffin container with ₹0 delivery fee.`
                    : 'Please wait for your next scheduled meal to bundle extra items.'}
                </p>
              </div>

            </>
          )}

        </div>

      </div>
    </div>
  );
}
