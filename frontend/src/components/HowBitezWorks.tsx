import React from 'react';

interface HowBitezWorksProps {
  className?: string;
  id?: string;
}

const HowBitezWorks: React.FC<HowBitezWorksProps> = ({ className = '', id = 'how-it-works' }) => {
  return (
    <section id={id} className={`bg-white border-b border-stone-200/60 py-6 sm:py-8 select-none ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Compact Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 sm:pb-5 border-b border-stone-100 gap-2 mb-4 sm:mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
            <h2 className="font-display font-bold text-base sm:text-lg text-stone-900 tracking-tight">
              How Bitez Works in 3 Steps
            </h2>
          </div>
          <p className="text-stone-400 text-xs">
            Simple everyday meals with zero cooking headache
          </p>
        </div>

        {/* 3 Compact Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">

          {/* Step 1 */}
          <div className="group relative rounded-2xl p-4 sm:p-5 bg-stone-50/70 hover:bg-red-50/30 border border-stone-200/70 hover:border-red-200/80 transition-all duration-200 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-100/80 text-[#B91C1C] flex items-center justify-center font-display font-black text-sm shrink-0 mt-0.5 shadow-2xs group-hover:scale-105 transition-transform">
              01
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <h3 className="font-display font-bold text-stone-900 text-sm sm:text-base group-hover:text-[#B91C1C] transition-colors truncate">
                  1. Choose Plan
                </h3>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0 border border-emerald-200/50">
                  From ₹40/meal
                </span>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Subscribe to monthly/weekly thalis or order instant food in 25 mins.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="group relative rounded-2xl p-4 sm:p-5 bg-stone-50/70 hover:bg-amber-50/30 border border-stone-200/70 hover:border-amber-200/80 transition-all duration-200 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-display font-black text-sm shrink-0 mt-0.5 shadow-2xs group-hover:scale-105 transition-transform">
              02
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <h3 className="font-display font-bold text-stone-900 text-sm sm:text-base group-hover:text-amber-800 transition-colors truncate">
                  2. Skip or Pause
                </h3>
                <span className="text-[10px] font-bold text-white bg-amber-500 px-2 py-0.5 rounded-full shrink-0 shadow-2xs">
                  100% Refund
                </span>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Eating out? Skip upcoming meals with 1 tap. Get instant wallet credit.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="group relative rounded-2xl p-4 sm:p-5 bg-stone-50/70 hover:bg-emerald-50/30 border border-stone-200/70 hover:border-emerald-200/80 transition-all duration-200 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center font-display font-black text-sm shrink-0 mt-0.5 shadow-2xs group-hover:scale-105 transition-transform">
              03
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <h3 className="font-display font-bold text-stone-900 text-sm sm:text-base group-hover:text-emerald-800 transition-colors truncate">
                  3. Gate Delivery
                </h3>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0 border border-emerald-200/60">
                  Insulated Steel
                </span>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed">
                Piping hot food delivered on time directly to your hostel gate with live GPS.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default HowBitezWorks;
