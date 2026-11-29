import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sunrise, Sun, Moon, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import { menuAPI } from '../services/api';

interface TodaysMessMenuProps {
  id?: string;
  className?: string;
  menuData?: any;
  mealTimings?: any;
  showSubscribeButton?: boolean;
}

const TodaysMessMenu: React.FC<TodaysMessMenuProps> = ({
  id = 'todays-menu',
  className = '',
  menuData: propMenuData,
  mealTimings: propMealTimings,
  showSubscribeButton = true
}) => {
  const navigate = useNavigate();
  const [internalMenu, setInternalMenu] = useState<any>(propMenuData || null);
  const [internalTimings, setInternalTimings] = useState<any>(propMealTimings || null);
  const [currentDay, setCurrentDay] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Sync prop changes
  useEffect(() => {
    if (propMenuData && (propMenuData.breakfast || propMenuData.lunch || propMenuData.dinner)) {
      setInternalMenu(propMenuData);
      setLoading(false);
    }
  }, [propMenuData]);

  useEffect(() => {
    if (propMealTimings) {
      setInternalTimings(propMealTimings);
    }
  }, [propMealTimings]);

  // Fetch live today's mess menu directly from backend API
  useEffect(() => {
    let isMounted = true;

    menuAPI
      .getToday()
      .then((res: any) => {
        if (!isMounted) return;
        if (res) {
          if (res.day) setCurrentDay(res.day);
          const menuPayload = res.menu || {
            breakfast: res.breakfast?.items || res.breakfast,
            lunch: res.lunch?.items || res.lunch,
            dinner: res.dinner?.items || res.dinner
          };
          setInternalMenu(menuPayload);
        }
      })
      .catch((err) => {
        console.warn('Notice: Backend today menu fetch:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    menuAPI
      .getMealTimings?.()
      .then((res: any) => {
        if (!isMounted) return;
        if (res?.timings) {
          setInternalTimings(res.timings);
        }
      })
      .catch(() => {});

    return () => { isMounted = false; };
  }, []);

  const menu = internalMenu || propMenuData || {};
  const timings = internalTimings || propMealTimings || {};

  const getMealString = (val: any) => {
    if (!val) return '';
    const str = typeof val === 'string' ? val : val.items || '';
    if (!str || str.toLowerCase().includes('loading')) return '';
    return str;
  };

  const dayFullName: Record<string, string> = {
    Sun: 'Sunday',
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday'
  };
  const displayDay = currentDay ? (dayFullName[currentDay] || currentDay) : 'Today';

  const mealsData = [
    {
      title: timings?.breakfast?.label || 'Breakfast',
      icon: <Sunrise className="w-4 h-4 text-[#B91C1C]" />,
      time: timings?.breakfast?.deliveryTimeStr || '08:00 AM – 09:30 AM',
      items: getMealString(menu.breakfast),
      tag: 'Morning Slot',
      video: '/hero-animated-delivery.mp4',
      img: 'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=600',
      fallback: '/categories/south-indian.png'
    },
    {
      title: timings?.lunch?.label || 'Lunch Thali',
      icon: <Sun className="w-4 h-4 text-[#B91C1C]" />,
      time: timings?.lunch?.deliveryTimeStr || '12:30 PM – 02:00 PM',
      items: getMealString(menu.lunch),
      tag: 'Lunch Slot',
      video: '/food-prep-loop.mp4',
      img: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=600',
      fallback: '/categories/thali.png'
    },
    {
      title: timings?.dinner?.label || 'Dinner',
      icon: <Moon className="w-4 h-4 text-[#B91C1C]" />,
      time: timings?.dinner?.deliveryTimeStr || '07:30 PM – 09:00 PM',
      items: getMealString(menu.dinner),
      tag: 'Dinner Slot',
      video: '/bitez-food-delivery-animation.mp4',
      img: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=600',
      fallback: '/categories/curries.png'
    }
  ];

  const hasAnyItems = mealsData.some(m => Boolean(m.items));

  return (
    <section id={id} className={`py-14 sm:py-20 bg-[#FAF7F2] border-b border-stone-200/60 select-none ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-12 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-3.5 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
            <span className="tracking-wider uppercase text-[11px] font-bold">
              {displayDay.toUpperCase()} KITCHEN SCHEDULE • 100% LIVE
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-stone-900 tracking-tight mb-3">
            {displayDay}&apos;s Mess Menu
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Freshly prepared homestyle meals cooked daily. View the complete rotating 7-day schedule in the weekly timetable.
          </p>
        </div>

        {/* 3 Today Meal Cards with Food Visuals OR Skeleton when loading */}
        {loading && !hasAnyItems ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {[1, 2, 3].map((sk) => (
              <div
                key={sk}
                className="bg-white rounded-[2rem] overflow-hidden border-2 border-stone-200 border-b-[6px] border-b-stone-300 shadow-md p-6 animate-pulse space-y-4"
              >
                <div className="h-44 bg-stone-200/80 rounded-2xl w-full"></div>
                <div className="h-6 bg-stone-200 rounded w-1/3"></div>
                <div className="h-16 bg-amber-50 rounded-2xl border border-amber-100"></div>
                <div className="h-6 bg-stone-100 rounded-xl w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {mealsData.map((m) => (
              <motion.div
                key={m.title}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                className="bg-white rounded-[2rem] overflow-hidden border-2 border-stone-200 border-b-[6px] border-b-stone-300 shadow-lg hover:border-amber-400 hover:border-b-amber-500 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div>
                  {/* Food Video / Visual Banner */}
                  <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-stone-900 shadow-inner">
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      poster={m.img}
                      className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-106 transition-transform duration-500"
                    >
                      <source src={m.video} type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

                    {/* Top Badges */}
                    <span className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md text-stone-800 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5 pointer-events-none">
                      {m.icon}
                      <span>{m.tag}</span>
                    </span>

                    <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 pointer-events-none">
                      <span className="bg-red-600/95 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm uppercase tracking-wider backdrop-blur-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                        Live
                      </span>
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                        Pure Veg
                      </span>
                    </div>

                    {/* Timing Badge */}
                    <span className="absolute bottom-3.5 left-3.5 bg-stone-900/90 backdrop-blur-md text-white text-[11px] font-mono font-medium px-3 py-1 rounded-full border border-white/10 flex items-center gap-1.5 tabular-nums pointer-events-none">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{m.time}</span>
                    </span>
                  </div>

                  <div className="p-6 text-left">
                    <h3 className="font-display text-xl font-bold text-stone-900 mb-2.5">
                      {m.title}
                    </h3>
                    <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/60 min-h-[70px] flex items-center">
                      <p className="text-stone-700 text-xs sm:text-sm font-medium leading-relaxed">
                        {m.items || 'Homestyle chef special freshly prepared for students'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-5 pt-3 border-t border-stone-100 text-xs text-stone-500 font-medium flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Insulated Stainless Tiffin</span>
                  </span>
                  <span className="text-stone-800 font-bold">100% Homestyle</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Action Buttons to Weekly Timetable & Mess Plans */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-8 pt-2">
          <Link
            to="/timetable"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold rounded-full transition-all shadow-[0_4px_0_0_#7f1d1d] active:translate-y-1 active:shadow-none text-sm cursor-pointer group"
          >
            <span>Weekly Mess Timetable 🍱</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
          {showSubscribeButton && (
            <button
              type="button"
              onClick={() => {
                const pricingEl = document.getElementById('pricing') || document.getElementById('mess-plans');
                if (pricingEl) {
                  pricingEl.scrollIntoView({ behavior: 'smooth' });
                } else {
                  navigate('/mess#pricing');
                }
              }}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-amber-500 hover:bg-amber-400 text-white font-extrabold rounded-full transition-all shadow-[0_4px_0_0_#b45309] active:translate-y-1 active:shadow-none text-sm cursor-pointer group"
            >
              <span>Subscribe Mess Plan</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </div>

      </div>
    </section>
  );
};

export default TodaysMessMenu;
