import React, { useState, useEffect } from 'react';
import {
  X,
  Sun,
  Moon,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Utensils,
  Coffee,
  Check,
  CalendarDays,
  ShieldCheck,
  Info
} from 'lucide-react';
import { subscriptionsAPI } from '../services/api';

interface SkipMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  userWalletBalance?: number;
  onSuccess: (message: string, credit: number) => void;
}

export default function SkipMealModal({
  isOpen,
  onClose,
  subscription,
  userWalletBalance = 0,
  onSuccess
}: SkipMealModalProps) {
  // Helper to get formatted IST date and time
  const getTodayIST = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const utc = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    const ist = new Date(utc + istOffset);
    const year = ist.getFullYear();
    const month = String(ist.getMonth() + 1).padStart(2, '0');
    const day = String(ist.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const totalMinutes = ist.getHours() * 60 + ist.getMinutes();
    return { dateStr, totalMinutes, hours: ist.getHours(), minutes: ist.getMinutes() };
  };

  const { dateStr: todayStr, totalMinutes: currentMins } = getTodayIST();

  // Helper for future date strings
  const getFutureDateStr = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const tomorrowStr = getFutureDateStr(1);
  const dayAfterStr = getFutureDateStr(2);

  // Format date readable (e.g. "Wed, 27 Nov")
  const formatReadableDate = (dateString: string) => {
    try {
      const [y, m, d] = dateString.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    } catch {
      return dateString;
    }
  };

  const [mealTimings, setMealTimings] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      subscriptionsAPI.getCutoffStatus?.().then((res: any) => {
        if (res?.success && res.timings) {
          setMealTimings(res.timings);
        }
      }).catch(() => {});
    }
  }, [isOpen]);

  // Dynamic Cutoff timings configured by Admin
  const BREAKFAST_CUTOFF_MINS = mealTimings?.breakfast?.skipCutoffMinutes ?? (7 * 60);
  const LUNCH_CUTOFF_MINS = mealTimings?.lunch?.skipCutoffMinutes ?? (10 * 60 + 30);
  const DINNER_CUTOFF_MINS = mealTimings?.dinner?.skipCutoffMinutes ?? (17 * 60 + 30);

  const isTodayBreakfastCutoffPassed = mealTimings?.breakfast?.enabled === false || currentMins > BREAKFAST_CUTOFF_MINS;
  const isTodayLunchCutoffPassed = mealTimings?.lunch?.enabled === false || currentMins > LUNCH_CUTOFF_MINS;
  const isTodayDinnerCutoffPassed = mealTimings?.dinner?.enabled === false || currentMins > DINNER_CUTOFF_MINS;

  // Check if a specific meal on a date is already skipped in subscription history
  const isMealSkipped = (date: string, meal: 'breakfast' | 'lunch' | 'dinner') => {
    if (!Array.isArray(subscription?.skipHistory)) return false;
    return subscription.skipHistory.some((s: any) => {
      const sMeal = (s.mealType || s.meal || '').toLowerCase();
      return s.date === date && sMeal.includes(meal);
    });
  };

  const isMealCutoff = (date: string, meal: 'breakfast' | 'lunch' | 'dinner') => {
    if (date !== todayStr) return false;
    return meal === 'breakfast' ? isTodayBreakfastCutoffPassed : meal === 'lunch' ? isTodayLunchCutoffPassed : isTodayDinnerCutoffPassed;
  };

  const isMealAvailable = (date: string, meal: 'breakfast' | 'lunch' | 'dinner') => {
    return !isMealCutoff(date, meal) && !isMealSkipped(date, meal);
  };

  // Initial smart selection: If today has any meal available -> today; else tomorrow
  const getInitialDate = () => {
    if (isMealAvailable(todayStr, 'breakfast') || isMealAvailable(todayStr, 'lunch') || isMealAvailable(todayStr, 'dinner')) {
      return todayStr;
    }
    return tomorrowStr;
  };

  const getInitialMeal = (targetDate: string): 'breakfast' | 'lunch' | 'dinner' => {
    if (isMealAvailable(targetDate, 'breakfast')) return 'breakfast';
    if (isMealAvailable(targetDate, 'lunch')) return 'lunch';
    if (isMealAvailable(targetDate, 'dinner')) return 'dinner';
    return 'breakfast';
  };

  const [selectedDate, setSelectedDate] = useState<string>(getInitialDate());
  const [selectedMeal, setSelectedMeal] = useState<'breakfast' | 'lunch' | 'dinner'>(getInitialMeal(getInitialDate()));
  const [reason, setReason] = useState<string>('Eating out with friends / Zomato');
  const [customReason, setCustomReason] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [showPolicyDetails, setShowPolicyDetails] = useState(false);

  if (!isOpen || !subscription) return null;

  // Proportional refund calculation
  const monthlyPrice = subscription?.planSnapshot?.monthlyPrice || subscription?.planId?.monthlyPrice || subscription?.amountPaid || 2499;
  const mealsPerDay = subscription?.planSnapshot?.mealsPerDay || subscription?.planId?.mealsPerDay || 2;
  const refundPerMeal = Math.max(50, Math.round(monthlyPrice / (mealsPerDay * 30)));

  // Live status for the selected date
  const isSelectedDateToday = selectedDate === todayStr;
  const breakfastCutoff = isMealCutoff(selectedDate, 'breakfast');
  const breakfastSkipped = isMealSkipped(selectedDate, 'breakfast');
  const breakfastDisabled = breakfastCutoff || breakfastSkipped;

  const lunchCutoff = isMealCutoff(selectedDate, 'lunch');
  const lunchSkipped = isMealSkipped(selectedDate, 'lunch');
  const lunchDisabled = lunchCutoff || lunchSkipped;

  const dinnerCutoff = isMealCutoff(selectedDate, 'dinner');
  const dinnerSkipped = isMealSkipped(selectedDate, 'dinner');
  const dinnerDisabled = dinnerCutoff || dinnerSkipped;

  const bothDisabled = breakfastDisabled && lunchDisabled && dinnerDisabled;
  const currentSelectionDisabled = selectedMeal === 'breakfast' ? breakfastDisabled : selectedMeal === 'lunch' ? lunchDisabled : dinnerDisabled;
  const alreadySkipped = selectedMeal === 'breakfast' ? breakfastSkipped : selectedMeal === 'lunch' ? lunchSkipped : dinnerSkipped;

  // When date changes, adjust meal selection if current choice is disabled
  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    setErrorMsg('');
    if (!isMealAvailable(newDate, selectedMeal)) {
      if (isMealAvailable(newDate, 'breakfast')) {
        setSelectedMeal('breakfast');
      } else if (isMealAvailable(newDate, 'lunch')) {
        setSelectedMeal('lunch');
      } else if (isMealAvailable(newDate, 'dinner')) {
        setSelectedMeal('dinner');
      }
    }
  };

  const handleSelectMeal = (meal: 'breakfast' | 'lunch' | 'dinner') => {
    const isCutoff = isMealCutoff(selectedDate, meal);
    const isSkipped = isMealSkipped(selectedDate, meal);
    if (isCutoff) {
      const timeStr = meal === 'breakfast' 
        ? (mealTimings?.breakfast?.skipCutoffTimeStr || '07:00 AM') 
        : meal === 'lunch' 
        ? (mealTimings?.lunch?.skipCutoffTimeStr || '10:30 AM') 
        : (mealTimings?.dinner?.skipCutoffTimeStr || '05:30 PM');
      setErrorMsg(`Cutoff passed for Today's ${meal === 'breakfast' ? 'Breakfast' : meal === 'lunch' ? 'Lunch' : 'Dinner'} (${timeStr}). Please choose another meal or schedule for tomorrow.`);
      return;
    }
    if (isSkipped) {
      setErrorMsg(`You have already submitted a skip request for ${meal === 'breakfast' ? 'Breakfast' : meal === 'lunch' ? 'Lunch' : 'Dinner'} on ${selectedDate}.`);
      return;
    }
    setSelectedMeal(meal);
    setErrorMsg('');
  };

  // Remaining minutes display for today
  const getRemainingTimeText = (meal: 'breakfast' | 'lunch' | 'dinner') => {
    const isSkipped = isMealSkipped(selectedDate, meal);
    if (isSkipped) {
      return 'Already scheduled for skip & rollover';
    }
    if (!isSelectedDateToday) return 'Available for this date';
    const targetMins = meal === 'breakfast' ? BREAKFAST_CUTOFF_MINS : meal === 'lunch' ? LUNCH_CUTOFF_MINS : DINNER_CUTOFF_MINS;
    const timeStr = meal === 'breakfast' 
      ? (mealTimings?.breakfast?.skipCutoffTimeStr || '07:00 AM') 
      : meal === 'lunch' 
      ? (mealTimings?.lunch?.skipCutoffTimeStr || '10:30 AM') 
      : (mealTimings?.dinner?.skipCutoffTimeStr || '05:30 PM');
    if (currentMins > targetMins) {
      return `Cutoff passed (${timeStr} deadline elapsed)`;
    }
    const diff = targetMins - currentMins;
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return `Closes in ${h > 0 ? `${h}h ` : ''}${m}m (Cutoff: ${timeStr})`;
  };

  const QUICK_REASONS = [
    'Eating out with friends / Zomato',
    'Going home for the weekend',
    'Fast / Vrat (Navratri/Tuesday)',
    'Late classes & exam prep',
    'Traveling outside campus',
    'Other reason'
  ];

  const handleSubmit = async () => {
    setErrorMsg('');
    if (selectedMeal === 'breakfast' && breakfastCutoff) {
      setErrorMsg("Cutoff passed for Today's Breakfast! Must be requested before 07:00 AM.");
      return;
    }
    if (selectedMeal === 'lunch' && lunchCutoff) {
      setErrorMsg("Cutoff passed for Today's Lunch! Must be requested at least 2 hours before 12:30 PM delivery (before 10:30 AM).");
      return;
    }
    if (selectedMeal === 'dinner' && dinnerCutoff) {
      setErrorMsg("Cutoff passed for Today's Dinner! Must be requested at least 2 hours before 07:30 PM delivery (before 05:30 PM).");
      return;
    }
    if (alreadySkipped) {
      setErrorMsg(`You have already skipped ${selectedMeal === 'breakfast' ? 'Breakfast' : selectedMeal === 'lunch' ? 'Lunch' : 'Dinner'} for ${selectedDate}.`);
      return;
    }

    const subId = subscription._id || subscription.id;
    if (!subId) {
      setErrorMsg('Subscription not found.');
      return;
    }

    setLoading(true);
    try {
      const finalReason = reason === 'Other reason' && customReason.trim() ? customReason.trim() : reason;
      const res = await subscriptionsAPI.skipMeal(subId, {
        mealType: selectedMeal,
        date: selectedDate,
        reason: finalReason
      });

      if (res.success) {
        onSuccess(res.message || 'Meal skipped successfully!', res.creditAdded || refundPerMeal);
        onClose();
      } else {
        setErrorMsg(res.message || 'Failed to skip meal');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to skip meal. Please check cutoff policy.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden max-h-[92vh] flex flex-col animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* ── BITEZ SIGNATURE CRIMSON HEADER ── */}
        <div className="bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-700 p-5 sm:p-6 text-white relative shrink-0 shadow-sm">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white/90 hover:text-white transition cursor-pointer border border-white/10"
            title="Close dialog"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-red-50 border border-white/20">
              <Sparkles size={11} className="text-amber-300" />
              <span>Smart Mess Meal Management</span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
            <span>Request Meal Skip</span>
          </h2>
          <p className="text-xs text-red-100/90 mt-1 font-medium leading-relaxed max-w-sm">
            Skip breakfast, lunch, or dinner in advance • Your meal credit is automatically saved to your remaining balance.
          </p>
        </div>

        {/* ── SCROLLABLE BODY ── */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-800 flex-1">

          {/* ⏱️ Advance Cutoff Notice Card */}
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 shadow-2xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="p-1.5 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5 shadow-2xs">
                  <Clock size={16} />
                </span>
                <div>
                  <h4 className="text-xs font-black text-amber-950 uppercase tracking-wide">
                    2-Hour Advance Cutoff Policy
                  </h4>
                  <p className="text-[11px] text-amber-800 font-medium mt-0.5">
                    To prevent kitchen food wastage, please request skips prior to meal prep cutoff.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyDetails(!showPolicyDetails)}
                className="text-[10px] font-bold text-amber-800 hover:text-amber-950 underline shrink-0 cursor-pointer"
              >
                {showPolicyDetails ? 'Hide' : 'View Timings'}
              </button>
            </div>

            {/* Expanded / Default Timings Grid */}
            <div className={`mt-3 pt-3 border-t border-amber-200/70 grid grid-cols-3 gap-2 text-center ${showPolicyDetails ? 'block' : 'grid'}`}>
              <div className="bg-white/80 p-2 rounded-xl border border-amber-200/60 shadow-2xs">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Breakfast</span>
                <span className="text-xs font-black text-slate-900 mt-0.5 block">07:00 AM</span>
                <span className="text-[9px] text-slate-400">for 8:00 AM delivery</span>
              </div>
              <div className="bg-white/80 p-2 rounded-xl border border-amber-200/60 shadow-2xs">
                <span className="block text-[10px] font-bold text-amber-700 uppercase">Lunch</span>
                <span className="text-xs font-black text-slate-900 mt-0.5 block">10:30 AM</span>
                <span className="text-[9px] text-slate-400">for 12:30 PM delivery</span>
              </div>
              <div className="bg-white/80 p-2 rounded-xl border border-amber-200/60 shadow-2xs">
                <span className="block text-[10px] font-bold text-indigo-700 uppercase">Dinner</span>
                <span className="text-xs font-black text-slate-900 mt-0.5 block">05:30 PM</span>
                <span className="text-[9px] text-slate-400">for 07:30 PM delivery</span>
              </div>
            </div>
            
            <p className="text-[10px] text-amber-900/80 font-medium mt-2.5 flex items-center gap-1.5">
              <Info size={12} className="text-amber-600 shrink-0" />
              <span>Future dates (tomorrow and onwards) can be skipped anytime with 0 restrictions!</span>
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-rose-700 text-xs font-semibold animate-fade-in shadow-2xs">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ── 1. DATE SELECTOR ── */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-lg bg-red-100 text-[#B91C1C] flex items-center justify-center text-[10px] font-black">1</span>
                <span>Select Target Date</span>
              </label>
              <span className="text-[11px] text-slate-400 font-medium">Advance scheduling available</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {/* Today Tab */}
              <button
                type="button"
                onClick={() => handleDateChange(todayStr)}
                className={`p-3 rounded-2xl text-left border transition cursor-pointer relative ${
                  selectedDate === todayStr
                    ? 'bg-gradient-to-r from-[#B91C1C] to-red-600 text-white border-transparent shadow-md shadow-red-600/20'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/90 shadow-2xs'
                }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-wider block ${selectedDate === todayStr ? 'text-red-100' : 'text-slate-400'}`}>
                  Today
                </span>
                <span className="text-xs font-black block mt-0.5">
                  {formatReadableDate(todayStr)}
                </span>
                {selectedDate === todayStr && (
                  <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
                    <Check size={10} className="text-white" />
                  </span>
                )}
              </button>

              {/* Tomorrow Tab */}
              <button
                type="button"
                onClick={() => handleDateChange(tomorrowStr)}
                className={`p-3 rounded-2xl text-left border transition cursor-pointer relative ${
                  selectedDate === tomorrowStr
                    ? 'bg-gradient-to-r from-[#B91C1C] to-red-600 text-white border-transparent shadow-md shadow-red-600/20'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/90 shadow-2xs'
                }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-wider block ${selectedDate === tomorrowStr ? 'text-red-100' : 'text-slate-400'}`}>
                  Tomorrow
                </span>
                <span className="text-xs font-black block mt-0.5">
                  {formatReadableDate(tomorrowStr)}
                </span>
                {selectedDate === tomorrowStr && (
                  <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
                    <Check size={10} className="text-white" />
                  </span>
                )}
              </button>

              {/* Day After Tab */}
              <button
                type="button"
                onClick={() => handleDateChange(dayAfterStr)}
                className={`p-3 rounded-2xl text-left border transition cursor-pointer relative ${
                  selectedDate === dayAfterStr
                    ? 'bg-gradient-to-r from-[#B91C1C] to-red-600 text-white border-transparent shadow-md shadow-red-600/20'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/90 shadow-2xs'
                }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-wider block ${selectedDate === dayAfterStr ? 'text-red-100' : 'text-slate-400'}`}>
                  Day After
                </span>
                <span className="text-xs font-black block mt-0.5">
                  {formatReadableDate(dayAfterStr)}
                </span>
                {selectedDate === dayAfterStr && (
                  <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
                    <Check size={10} className="text-white" />
                  </span>
                )}
              </button>
            </div>

            {/* Custom Date Input Bar */}
            <div className="mt-2.5 flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2">
              <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                <CalendarDays size={14} className="text-[#B91C1C]" />
                <span>Or select custom future date:</span>
              </span>
              <input
                type="date"
                min={todayStr}
                value={selectedDate}
                onChange={e => handleDateChange(e.target.value)}
                className="text-xs py-1 px-3 border border-slate-200 rounded-xl bg-white text-slate-800 font-bold focus:ring-2 focus:ring-red-500/20 focus:border-[#B91C1C] outline-none shadow-2xs"
              />
            </div>
          </div>

          {/* ── 2. MEAL SHIFT CARDS ── */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-lg bg-red-100 text-[#B91C1C] flex items-center justify-center text-[10px] font-black">2</span>
                <span>Choose Meal Shift</span>
              </label>
              <span className="text-[11px] text-slate-400 font-medium">Select one meal per request</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">

              {/* 🌅 Breakfast Card */}
              <div
                onClick={() => handleSelectMeal('breakfast')}
                className={`relative p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  breakfastSkipped
                    ? 'border-amber-300 bg-amber-50/70 shadow-2xs cursor-pointer'
                    : breakfastCutoff
                    ? 'border-slate-200 bg-slate-100/70 opacity-60 cursor-not-allowed'
                    : selectedMeal === 'breakfast'
                    ? 'border-[#B91C1C] bg-red-50/50 shadow-md ring-2 ring-red-500/20 cursor-pointer'
                    : 'border-slate-200/90 hover:border-slate-300 bg-white cursor-pointer shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-100 text-[#B91C1C] flex items-center justify-center font-bold text-sm shadow-2xs">
                      🌅
                    </div>
                    {breakfastSkipped ? (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Skipped
                      </span>
                    ) : breakfastCutoff ? (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                        Cutoff Elapsed
                      </span>
                    ) : (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Available
                      </span>
                    )}
                  </div>
                  <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                    {mealTimings?.breakfast?.label || 'Morning Breakfast'}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    {mealTimings?.breakfast?.deliveryTimeStr || '08:00 AM – 09:30 AM'}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px]">
                  <span className={`font-bold ${breakfastSkipped ? 'text-amber-800' : breakfastCutoff ? 'text-rose-600' : 'text-[#991B1B]'}`}>
                    {breakfastSkipped ? 'Skip requested' : getRemainingTimeText('breakfast')}
                  </span>
                </div>

                {selectedMeal === 'breakfast' && !breakfastDisabled && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                    <Check size={11} strokeWidth={3} />
                  </div>
                )}
              </div>

              {/* ☀️ Lunch Card */}
              <div
                onClick={() => handleSelectMeal('lunch')}
                className={`relative p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  lunchSkipped
                    ? 'border-amber-300 bg-amber-50/70 shadow-2xs cursor-pointer'
                    : lunchCutoff
                    ? 'border-slate-200 bg-slate-100/70 opacity-60 cursor-not-allowed'
                    : selectedMeal === 'lunch'
                    ? 'border-[#B91C1C] bg-red-50/50 shadow-md ring-2 ring-red-500/20 cursor-pointer'
                    : 'border-slate-200/90 hover:border-slate-300 bg-white cursor-pointer shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm shadow-2xs">
                      <Sun size={17} />
                    </div>
                    {lunchSkipped ? (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Skipped
                      </span>
                    ) : lunchCutoff ? (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                        Cutoff Elapsed
                      </span>
                    ) : (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Available
                      </span>
                    )}
                  </div>
                  <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                    {mealTimings?.lunch?.label || 'Afternoon Lunch'}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    {mealTimings?.lunch?.deliveryTimeStr || '12:30 PM – 02:00 PM'}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px]">
                  <span className={`font-bold ${lunchSkipped ? 'text-amber-800' : lunchCutoff ? 'text-rose-600' : 'text-amber-800'}`}>
                    {lunchSkipped ? 'Skip requested' : getRemainingTimeText('lunch')}
                  </span>
                </div>

                {selectedMeal === 'lunch' && !lunchDisabled && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                    <Check size={11} strokeWidth={3} />
                  </div>
                )}
              </div>

              {/* 🌙 Dinner Card */}
              <div
                onClick={() => handleSelectMeal('dinner')}
                className={`relative p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  dinnerSkipped
                    ? 'border-amber-300 bg-amber-50/70 shadow-2xs cursor-pointer'
                    : dinnerCutoff
                    ? 'border-slate-200 bg-slate-100/70 opacity-60 cursor-not-allowed'
                    : selectedMeal === 'dinner'
                    ? 'border-[#B91C1C] bg-red-50/50 shadow-md ring-2 ring-red-500/20 cursor-pointer'
                    : 'border-slate-200/90 hover:border-slate-300 bg-white cursor-pointer shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shadow-2xs">
                      <Moon size={17} />
                    </div>
                    {dinnerSkipped ? (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Skipped
                      </span>
                    ) : dinnerCutoff ? (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                        Cutoff Elapsed
                      </span>
                    ) : (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Available
                      </span>
                    )}
                  </div>
                  <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                    {mealTimings?.dinner?.label || 'Evening Dinner'}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    {mealTimings?.dinner?.deliveryTimeStr || '07:30 PM – 09:15 PM'}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px]">
                  <span className={`font-bold ${dinnerSkipped ? 'text-amber-800' : dinnerCutoff ? 'text-rose-600' : 'text-indigo-800'}`}>
                    {dinnerSkipped ? 'Skip requested' : getRemainingTimeText('dinner')}
                  </span>
                </div>

                {selectedMeal === 'dinner' && !dinnerDisabled && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                    <Check size={11} strokeWidth={3} />
                  </div>
                )}
              </div>

            </div>

            {/* Banner if all meals on date are unavailable */}
            {bothDisabled && (
              <div className="mt-3 p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-amber-900 text-xs flex items-start gap-2.5 font-medium shadow-2xs">
                <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">All meals on {selectedDate === todayStr ? 'Today' : selectedDate} are unavailable or already requested.</span>
                  <span>Please choose <strong>Tomorrow ({formatReadableDate(tomorrowStr)})</strong> or select a future date above to schedule your skip!</span>
                </div>
              </div>
            )}
          </div>

          {/* ── 3. REASON CHIPS ── */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-lg bg-red-100 text-[#B91C1C] flex items-center justify-center text-[10px] font-black">3</span>
                <span>Reason for Skipping</span>
              </label>
              <span className="text-[11px] text-slate-400 font-medium">Helps kitchen forecast</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_REASONS.map(r => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setReason(r)}
                  className={`text-[11px] px-3 py-1.5 rounded-xl border transition cursor-pointer font-semibold ${
                    reason === r
                      ? 'bg-red-50 border-[#B91C1C] text-[#991B1B] font-bold shadow-2xs'
                      : 'bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {reason === 'Other reason' && (
              <input
                type="text"
                placeholder="Type your specific reason for skipping..."
                value={customReason}
                onChange={e => setCustomReason(e.target.value)}
                className="mt-2.5 w-full text-xs p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#B91C1C] text-slate-800 bg-white shadow-2xs font-medium"
              />
            )}
          </div>

          {/* ── 4. SMART MEAL BALANCE ROLLOVER PREVIEW ── */}
          <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl text-white shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-3 relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-lg">
                  🍽️
                </div>
                <div>
                  <span className="text-xs font-black text-white block">Meal Quota Preserved</span>
                  <span className="text-[10px] text-slate-300 font-medium">Added to your active plan balance</span>
                </div>
              </div>
              <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-3 py-1 rounded-xl shadow-xs">
                +1 Meal Added
              </span>
            </div>

            <div className="space-y-2 text-xs relative z-10 border-t border-white/10 pt-3">
              <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl border border-white/10">
                <span className="font-semibold text-slate-300">Remaining Meals Balance:</span>
                <span className="font-black text-emerald-400 text-sm">
                  {subscription.remainingMeals || 0} ➔ {(subscription.remainingMeals || 0) + 1} Meals
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 px-1">
                <span>Plan Expiry & Validity:</span>
                <span className="font-semibold text-slate-200">Saved without loss</span>
              </div>
            </div>
          </div>

          {/* Already skipped warning */}
          {alreadySkipped && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-2xl text-amber-800 text-xs flex items-center gap-2 font-medium">
              <AlertCircle size={16} className="text-amber-600 shrink-0" />
              <span>You have already scheduled a skip request for {selectedMeal.toUpperCase()} on this date.</span>
            </div>
          )}

        </div>

        {/* ── FOOTER ACTIONS ── */}
        <div className="p-4 sm:p-5 bg-slate-50/90 border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-2xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Keep My Meal
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || currentSelectionDisabled}
            className={`flex-1 py-3 px-4 text-xs font-black rounded-2xl shadow-md transition flex items-center justify-center gap-2 ${
              currentSelectionDisabled
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                : 'bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-red-600 hover:from-red-800 hover:to-[#B91C1C] text-white shadow-lg shadow-red-700/25 active:scale-[0.99] cursor-pointer'
            }`}
          >
            {loading ? (
              <span>Submitting Skip Request...</span>
            ) : currentSelectionDisabled ? (
              <span>
                {selectedMeal === 'breakfast'
                  ? (breakfastSkipped ? 'Breakfast Already Skipped' : 'Breakfast Cutoff Elapsed')
                  : selectedMeal === 'lunch'
                  ? (lunchSkipped ? 'Lunch Already Skipped' : 'Lunch Cutoff Elapsed')
                  : (dinnerSkipped ? 'Dinner Already Skipped' : 'Dinner Cutoff Elapsed')}
              </span>
            ) : (
              <>
                <span>
                  Skip {selectedMeal === 'breakfast' ? 'Breakfast' : selectedMeal === 'lunch' ? 'Lunch' : 'Dinner'} ({formatReadableDate(selectedDate)}) • +1 Meal Added
                </span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
