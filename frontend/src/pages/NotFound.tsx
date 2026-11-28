import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, UtensilsCrossed, MapPin, ArrowLeft, HelpCircle, Compass } from 'lucide-react';

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="max-w-xl w-full text-center">
        
        {/* Visual 404 Illustration Badge */}
        <div className="relative inline-block mb-6">
          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-red-50 border-2 border-red-200 flex items-center justify-center mx-auto shadow-sm">
            <span className="text-6xl sm:text-7xl">🍱</span>
          </div>
          <span className="absolute -bottom-2 -right-2 px-3 py-1 rounded-full bg-[#B91C1C] text-white text-xs font-black tracking-wider uppercase shadow-md">
            Error 404
          </span>
        </div>

        {/* Headings */}
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight mb-3">
          Plate Khaali Hai! (Page Not Found)
        </h1>
        <p className="text-stone-600 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
          The page or tiffin you are looking for seems to have wandered off campus. Don't stay hungry — head back to hot homestyle meals!
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm transition shadow-md hover:shadow-lg"
          >
            <Home className="w-4 h-4" />
            <span>Go to Home Page</span>
          </Link>

          <Link
            to="/menu"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 font-bold text-sm border border-stone-300 transition shadow-xs"
          >
            <UtensilsCrossed className="w-4 h-4 text-[#B91C1C]" />
            <span>Explore Food Menu</span>
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-transparent hover:bg-stone-200/50 text-stone-600 font-semibold text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>

        {/* Quick Help Navigation Links */}
        <div className="pt-8 border-t border-stone-200/80">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">
            Popular Quick Links
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-stone-600">
            <Link to="/subscriptions" className="hover:text-[#B91C1C] transition">
              Mess Tiffin Plans
            </Link>
            <span className="text-stone-300">•</span>
            <Link to="/track" className="hover:text-[#B91C1C] transition inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span>Track Live Delivery</span>
            </Link>
            <span className="text-stone-300">•</span>
            <Link to="/orders" className="hover:text-[#B91C1C] transition">
              My Orders
            </Link>
            <span className="text-stone-300">•</span>
            <Link to="/support" className="hover:text-[#B91C1C] transition inline-flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Support Desk</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default NotFound;
