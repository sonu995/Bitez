import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { plansAPI } from '../services/api';

export interface MessPlanItem {
  id?: string;
  _id?: string;
  name: string;
  dietType?: 'veg' | 'non-veg' | string;
  isVeg?: boolean;
  monthlyPrice?: number | string;
  price?: number;
  semesterDiscount?: number | string;
  isPopular?: boolean;
  popular?: boolean;
  mealsPerDay?: number;
  meals?: string;
  description?: string;
  features?: string[] | string;
  [key: string]: any;
}

interface MessPlansSectionProps {
  id?: string;
  className?: string;
  plans?: MessPlanItem[];
  loading?: boolean;
  onSelectPlan?: (planData: { name: string; price: number; meals: string; planId: string }) => void;
  userRole?: string;
}

const MessPlansSection: React.FC<MessPlansSectionProps> = ({
  id = 'pricing',
  className = '',
  plans: propPlans,
  loading: propLoading,
  onSelectPlan,
  userRole
}) => {
  const navigate = useNavigate();
  const [internalPlans, setInternalPlans] = useState<MessPlanItem[]>([]);
  const [internalLoading, setInternalLoading] = useState<boolean>(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'semester'>('monthly');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');

  // Carousel scroll state
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activePlanIndex, setActivePlanIndex] = useState(0);

  // If plans not passed via props, fetch from API
  useEffect(() => {
    if (propPlans && propPlans.length > 0) {
      setInternalPlans(propPlans);
      setInternalLoading(false);
      return;
    }

    setInternalLoading(true);
    plansAPI
      .getAll()
      .then((res: any) => {
        if (res?.plans && res.plans.length > 0) {
          const active = res.plans.filter((p: any) => p.isActive !== false);
          setInternalPlans(active.length > 0 ? active : res.plans);
        }
      })
      .catch((err) => console.error('Error fetching mess plans:', err))
      .finally(() => setInternalLoading(false));
  }, [propPlans]);

  const activePlans = propPlans && propPlans.length > 0 ? propPlans : internalPlans;
  const isLoading = propLoading !== undefined ? propLoading : internalLoading;

  // Helper to determine if a plan is Pure Veg
  const isPlanVeg = (plan: MessPlanItem) => {
    if (plan.dietType === 'non-veg' || plan.isVeg === false) return false;
    if (plan.dietType === 'veg' || plan.isVeg === true) return true;
    return !/non-veg|egg|chicken|meat|fish|biryani/i.test(plan.name || '');
  };

  // Filtered plans based on diet selection
  const filteredPlans = activePlans.filter((plan) => {
    const veg = isPlanVeg(plan);
    if (dietFilter === 'veg') return veg;
    if (dietFilter === 'non-veg') return !veg;
    return true;
  });

  const vegCount = activePlans.filter((p) => isPlanVeg(p)).length;
  const nonVegCount = activePlans.filter((p) => !isPlanVeg(p)).length;

  // Reset scroll and index when diet filter changes
  useEffect(() => {
    setActivePlanIndex(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [dietFilter]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 15);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 15);

      const cardWidth = 340;
      const index = Math.round(scrollLeft / cardWidth);
      setActivePlanIndex(Math.min(Math.max(index, 0), Math.max(0, filteredPlans.length - 1)));
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 350;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handlePlanClick = (plan: MessPlanItem, currentPrice: number, planId: string) => {
    const mealsDesc = plan.description || (plan.mealsPerDay ? `${plan.mealsPerDay} Meals / Day` : 'Wholesome Student Meal');
    if (onSelectPlan) {
      onSelectPlan({
        name: plan.name,
        price: currentPrice,
        meals: mealsDesc,
        planId
      });
    } else {
      // Navigate to /mess or /plans with pre-selected plan
      navigate('/mess#pricing', {
        state: {
          selectedPlan: plan.name,
          planId,
          cycle: billingCycle
        }
      });
    }
  };

  return (
    <section id={id} className={`py-16 lg:py-24 bg-[#FAF7F2] border-b border-stone-200/60 scroll-mt-12 select-none ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-200 text-[#B91C1C] text-xs font-bold mb-3.5 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>PICK A PACK • TRANSPARENT PRICING</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 mb-3 tracking-tight">
            Explore All <span className="text-[#B91C1C]">Meal Passes.</span>
          </h2>
          <p className="text-stone-600 text-sm sm:text-base lg:text-lg mb-8 leading-relaxed font-medium">
            Pick a pack that fits your daily schedule. Single trial, monthly student flex, or full semester pass with 100% skip wallet protection.
          </p>

          {/* Monthly vs Semester Switcher & Carousel Arrows */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-3">
            <div className="inline-flex items-center bg-stone-100 p-1.5 rounded-full border border-stone-200/90 shadow-inner">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 sm:px-7 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Monthly Subscription
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('semester')}
                className={`px-6 sm:px-7 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  billingCycle === 'semester'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Semester Pass</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-[#B91C1C] font-extrabold uppercase tracking-wider">
                  Save 15%
                </span>
              </button>
            </div>

            {/* Scroll Arrow Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                aria-label="Scroll plans left"
                className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                  canScrollLeft
                    ? 'bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md shadow-amber-500/20 active:scale-95 border-amber-500'
                    : 'bg-stone-200/70 border-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                aria-label="Scroll plans right"
                className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                  canScrollRight
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white shadow-md active:scale-95 border-[#B91C1C]'
                    : 'bg-stone-200/70 border-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Diet Filter Bar (Veg / Non-Veg Toggle) */}
          <div className="flex items-center justify-center gap-2.5 mt-3 flex-wrap">
            <button
              type="button"
              onClick={() => setDietFilter('all')}
              className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 border ${
                dietFilter === 'all'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900 shadow-2xs'
              }`}
            >
              <span>🍽️ All Plans</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                  dietFilter === 'all' ? 'bg-stone-700 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                {activePlans.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDietFilter('veg')}
              className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 border ${
                dietFilter === 'veg'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                  : 'bg-white text-emerald-800 border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50/50 shadow-2xs'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block border border-white" />
              <span>Pure Veg Only</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                  dietFilter === 'veg' ? 'bg-emerald-800 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {vegCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDietFilter('non-veg')}
              className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 border ${
                dietFilter === 'non-veg'
                  ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-md shadow-red-700/20'
                  : 'bg-white text-red-800 border-red-200 hover:border-red-300 hover:bg-red-50/50 shadow-2xs'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block border border-white" />
              <span>Non-Veg & Egg</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                  dietFilter === 'non-veg' ? 'bg-red-900 text-white' : 'bg-red-100 text-red-800'
                }`}
              >
                {nonVegCount}
              </span>
            </button>
          </div>

          {/* Mobile Swipe Hint */}
          <p className="text-xs text-stone-400 font-semibold sm:hidden mt-3">
            👈 Swipe left/right to view meal passes 👉
          </p>
        </div>

        {/* Pricing Cards Horizontal Scroll Carousel (3D Tactile Elevation) */}
        {isLoading && activePlans.length === 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-8 pt-4 px-2 max-w-7xl mx-auto scrollbar-hide">
            {[1, 2, 3].map((sk) => (
              <div key={sk} className="w-[310px] shrink-0 bg-white border-2 border-stone-200 border-b-[5px] border-b-stone-300 rounded-[1.75rem] p-8 animate-pulse space-y-4">
                <div className="h-6 bg-stone-200 rounded w-1/2"></div>
                <div className="h-4 bg-stone-200 rounded w-3/4"></div>
                <div className="h-10 bg-stone-200 rounded w-1/3"></div>
                <div className="h-32 bg-stone-100 rounded"></div>
                <div className="h-12 bg-stone-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-12 px-6 bg-white rounded-3xl border-2 border-stone-200 shadow-sm mb-6">
            <div className="text-4xl mb-3">🥗</div>
            <h4 className="text-lg font-bold text-stone-900 mb-1">
              No {dietFilter === 'veg' ? 'Pure Veg' : 'Non-Veg'} plans found
            </h4>
            <p className="text-xs text-stone-500 mb-4">
              Try switching your diet filter to view all available mess subscription options.
            </p>
            <button
              type="button"
              onClick={() => setDietFilter('all')}
              className="px-5 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              Show All Plans
            </button>
          </div>
        ) : (
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex gap-6 items-stretch overflow-x-auto pb-8 pt-5 px-2 max-w-7xl mx-auto mb-4 scrollbar-hide snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {filteredPlans.map((plan, i) => {
              const basePrice = Number(plan.monthlyPrice || plan.price) || 2499;
              const discountPct = Number(plan.semesterDiscount) || 15;
              const semesterMonthly = Math.round(basePrice * (1 - discountPct / 100));
              const currentPrice = billingCycle === 'semester' ? semesterMonthly : basePrice;
              const savings = basePrice - semesterMonthly;
              const isPopular = Boolean(plan.isPopular || plan.popular);
              const mealsPerDay = plan.mealsPerDay || (parseInt(plan.meals || '2') || 2);
              const perMeal = Math.max(5, Math.round(currentPrice / (mealsPerDay * 30)));
              const planVeg = isPlanVeg(plan);

              const features = Array.isArray(plan.features)
                ? plan.features
                : typeof plan.features === 'string'
                ? plan.features.split('\n').filter(Boolean)
                : ['Full rotating homestyle menu access', 'Hot insulated tiffin packaging', 'Skip meal wallet credit protection'];

              const planId = String(plan._id || plan.id || i);
              const lowerName = (plan.name || '').toLowerCase();
              const isTrial = lowerName.includes('trial');
              const isPremium = lowerName.includes('premium') || lowerName.includes('vip');

              return (
                <motion.div
                  key={planId || i}
                  whileHover={{ y: -6, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                  className={`w-[295px] sm:w-[325px] lg:w-[340px] shrink-0 snap-start relative rounded-[1.75rem] p-6 sm:p-7 transition-all duration-300 flex flex-col justify-between bg-white border-2 border-stone-200 border-b-[6px] border-b-stone-300 shadow-xl hover:border-amber-400 hover:border-b-amber-500 hover:shadow-2xl ${
                    isPopular ? 'ring-2 ring-[#B91C1C]/30' : ''
                  }`}
                >
                  {/* Top Tag Ribbon */}
                  <div className="absolute -top-3.5 left-6">
                    {isPopular ? (
                      <span className="bg-[#B91C1C] text-white px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-white text-white" /> Most Popular
                      </span>
                    ) : isTrial ? (
                      <span className="bg-emerald-600 text-white px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> 1-Day Trial Pass
                      </span>
                    ) : isPremium ? (
                      <span className="bg-amber-500 text-stone-950 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
                        👑 VIP Feast Pass
                      </span>
                    ) : (
                      <span className="bg-stone-800 text-white px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
                        🌱 Budget Friendly
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-start justify-between mt-2 mb-2">
                      <div className="pr-2">
                        <h3 className="font-display text-2xl font-black text-stone-900 tracking-tight leading-snug">
                          {plan.name}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          <span className="text-[#B91C1C] font-bold text-xs">
                            {plan.mealsPerDay ? `${plan.mealsPerDay} Meal${plan.mealsPerDay > 1 ? 's' : ''} / Day` : 'Wholesome Student Meal'}
                          </span>
                          <span className="text-stone-300">•</span>
                          {planVeg ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase tracking-wide">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Pure Veg
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-[10px] font-extrabold uppercase tracking-wide">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                              Non-Veg / Egg
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-10 h-10 shrink-0 rounded-2xl bg-amber-50 border border-amber-200/70 flex items-center justify-center text-lg shadow-2xs">
                        {isPopular ? (planVeg ? '🍱' : '🍗') : isTrial ? '✨' : isPremium ? '👑' : planVeg ? '🥗' : '🍳'}
                      </div>
                    </div>

                    {/* Pricing Block */}
                    <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-stone-200/80 my-4">
                      <div className="flex items-baseline gap-1.5">
                        <span className={`font-display text-3xl sm:text-4xl font-black tracking-tight ${isPopular ? 'text-[#B91C1C]' : 'text-stone-900'}`}>
                          ₹{currentPrice}
                        </span>
                        <span className="text-xs font-bold text-stone-400">/mo</span>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-200/80">
                        <span className="text-[11px] font-semibold text-stone-500">Effective Cost:</span>
                        <span className="text-xs font-black text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-md">
                          ~₹{perMeal} / meal
                        </span>
                      </div>

                      {billingCycle === 'semester' && savings > 0 && (
                        <div className="mt-2 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          <span>Save ₹{savings}/mo ({discountPct}% OFF applied)</span>
                        </div>
                      )}
                    </div>

                    {/* Features List */}
                    <div className="mb-6">
                      <p className="text-[10px] font-black uppercase tracking-wider text-stone-400 mb-2.5">
                        Plan Highlights:
                      </p>
                      <ul className="space-y-2.5">
                        {features.map((f: string, j: number) => (
                          <li key={j} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-600 leading-snug">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlanClick(plan, currentPrice, planId)}
                    className={`w-full py-3.5 sm:py-4 rounded-2xl font-bold text-sm tracking-wide transition-all cursor-pointer active:translate-y-0.5 ${
                      isPopular
                        ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white shadow-md hover:shadow-lg'
                        : 'bg-stone-900 hover:bg-stone-800 text-white shadow-xs'
                    }`}
                  >
                    {isPopular ? `Choose ${plan.name} Plan →` : `Select ${plan.name} →`}
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Dots Indicator for Plans */}
        {filteredPlans.length > 1 && (
          <div className="flex justify-center items-center gap-2 mb-10">
            {filteredPlans.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={() => {
                  if (scrollRef.current) {
                    scrollRef.current.scrollTo({
                      left: dotIdx * 350,
                      behavior: 'smooth'
                    });
                  }
                }}
                aria-label={`Go to plan ${dotIdx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activePlanIndex === dotIdx
                    ? 'w-7 bg-[#B91C1C]'
                    : 'w-2 bg-stone-300 hover:bg-stone-400'
                }`}
              />
            ))}
          </div>
        )}

        {/* 3-Day Tasting Guarantee Banner + Weekly Timetable */}
        <div className="max-w-3xl mx-auto p-4 sm:p-5 rounded-2xl bg-white border-2 border-stone-200 border-b-[4px] border-b-stone-300 text-stone-800 text-xs sm:text-sm font-semibold flex flex-col sm:flex-row items-center justify-between gap-3.5 shadow-sm">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span><strong className="text-stone-900 font-bold">3-Day Tasting Guarantee:</strong> If you don't love the food in your first 3 days, get a 100% direct refund on unconsumed meals!</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/timetable')}
            className="text-xs font-bold text-stone-800 hover:text-[#B91C1C] bg-stone-50 hover:bg-stone-100 border border-stone-200 px-4 py-2 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
          >
            <span>Weekly Timetable</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </section>
  );
};

export default MessPlansSection;
