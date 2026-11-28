import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  MapPin,
  ChevronDown,
  Search,
  LogOut,
  LayoutDashboard,
  Package,
  HelpCircle,
  Calendar,
  Sparkles,
  CalendarDays,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocationContext } from '../contexts/LocationContext';
import NotificationSystem from './NotificationSystem';
import TiffinMateLogo from './TiffinMateLogo';

const Header: React.FC = () => {
  const { user, logout, hasActiveSub } = useAuth();
  const { selectedLocation, openLocationModal } = useLocationContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Both Home and Mess pages feature full-length cinematic video hero banners
  const isHeroVideoPage =
    location.pathname === '/' ||
    location.pathname === '/mess' ||
    location.pathname === '/plans' ||
    location.pathname === '/subscriptions';

  // Track page scroll to switch between transparent video overlay and frosted white header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isTransparent = isHeroVideoPage && !isScrolled;

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  // Close user dropdown on route change
  useEffect(() => {
    setShowUserMenu(false);
  }, [location.pathname]);

  // Press ESC to close open user menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowUserMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close user dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Nav links configuration
  const navLinks = [
    { name: 'Home', path: '/', isExact: true },
    {
      name: hasActiveSub ? 'Mess Dashboard' : 'Mess Plans',
      path: hasActiveSub ? '/dashboard' : '/mess',
      isExact: false,
      isActive:
        location.pathname === '/mess' ||
        location.pathname === '/plans' ||
        location.pathname === '/subscriptions' ||
        (hasActiveSub && location.pathname === '/dashboard'),
      badge: 'Daily',
    },
    {
      name: 'Food Delivery',
      path: '/menu',
      isExact: false,
      isActive: location.pathname.startsWith('/menu'),
      badge: 'Instant',
    },
    {
      name: 'Weekly Menu',
      path: '/timetable',
      isExact: false,
      isActive: location.pathname === '/timetable' || location.pathname === '/weekly-menu',
    },
    {
      name: 'Support',
      path: '/support',
      isExact: false,
      isActive: location.pathname === '/support',
    },
  ];

  return (
    <header
      className={`${
        isHeroVideoPage ? 'fixed top-0 inset-x-0 z-50' : 'sticky top-0 z-50'
      } transition-all duration-300 ${
        isTransparent
          ? 'bg-black/35 backdrop-blur-md border-b border-white/10 shadow-none'
          : 'bg-white/95 backdrop-blur-xl border-b border-stone-200/80 shadow-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          
          {/* Left: Brand Logo & Delivery Pill */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link to="/" className="flex items-center group shrink-0">
              <TiffinMateLogo
                size="sm"
                showSubtitle={false}
                inverted={isTransparent}
                className="sm:hidden"
              />
              <TiffinMateLogo
                size="md"
                inverted={isTransparent}
                className="hidden sm:flex"
              />
            </Link>

            {/* Location Pill with Live Delivery Pulse */}
            <div 
              onClick={openLocationModal}
              className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border text-[11px] sm:text-xs font-semibold transition-all cursor-pointer select-none max-w-[130px] sm:max-w-[200px] ${
                isTransparent
                  ? 'border-white/20 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md shadow-xs'
                  : 'border-stone-200/90 bg-stone-50 hover:bg-stone-100 text-stone-700 shadow-2xs'
              }`}
              title={`Delivery Location: ${selectedLocation.name} (${selectedLocation.area}) - Click to change`}
            >
              <div className="relative flex items-center justify-center shrink-0">
                <MapPin className={`w-3.5 h-3.5 flex-shrink-0 ${isTransparent ? 'text-red-400' : 'text-[#B91C1C]'}`} />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              </div>
              <span className="hidden sm:inline truncate">{selectedLocation.name}</span>
              <span className={`sm:hidden font-bold truncate ${isTransparent ? 'text-white' : 'text-stone-800'}`}>
                {selectedLocation.name.split(',')[0]}
              </span>
              <ChevronDown className={`w-3 h-3 shrink-0 ${isTransparent ? 'text-white/70' : 'text-stone-400'}`} />
            </div>
          </div>

          {/* Center: Modern Floating Capsule Navigation */}
          <nav
            className={`hidden lg:flex items-center p-1 rounded-full border transition-all ${
              isTransparent
                ? 'bg-white/10 backdrop-blur-md border-white/15 shadow-inner'
                : 'bg-stone-100/90 border-stone-200/80 shadow-2xs'
            }`}
          >
            {navLinks.map((item) => {
              const active = item.isActive !== undefined
                ? item.isActive
                : item.isExact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 select-none ${
                    active
                      ? 'bg-[#B91C1C] text-white shadow-sm'
                      : isTransparent
                      ? 'text-white/85 hover:text-white hover:bg-white/15'
                      : 'text-stone-600 hover:text-stone-950 hover:bg-white/70'
                  }`}
                >
                  <span>{item.name}</span>
                  {item.badge && !active && (
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full tracking-wider uppercase ${
                        isTransparent
                          ? 'bg-white/20 text-white/90'
                          : 'bg-amber-100 text-amber-800 border border-amber-200/60'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
            
            {/* Quick Search Button */}
            <Link
              to="/menu"
              className={`p-1.5 sm:p-2 rounded-full transition-all flex items-center justify-center ${
                isTransparent
                  ? 'text-white/90 hover:text-white hover:bg-white/15'
                  : 'text-stone-700 hover:text-[#B91C1C] hover:bg-stone-100'
              }`}
              title="Search food & mess items"
            >
              <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </Link>

            {/* User Profile / Login */}
            <div className="flex items-center space-x-1 sm:space-x-2">
              {user ? (
                <>
                  <div className="hidden sm:block">
                    <NotificationSystem />
                  </div>
                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center space-x-2 p-0.5 rounded-full hover:opacity-90 transition-opacity cursor-pointer ring-2 ring-transparent hover:ring-red-400"
                      aria-label="User menu"
                    >
                      <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#B91C1C] flex items-center justify-center text-white shadow-sm font-black text-xs sm:text-sm">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    </button>
                    {showUserMenu && (
                      <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden animate-scale-in">
                        <div className="px-4 py-2.5 border-b border-stone-100 bg-stone-50">
                          <p className="text-xs font-black text-stone-900 truncate">{user.name}</p>
                          <p className="text-[10px] text-stone-500 truncate">{user.email}</p>
                        </div>
                        {/* Student Mess Dashboard links */}
                        <Link
                          to="/dashboard"
                          className="block px-4 py-2 text-xs sm:text-sm text-stone-700 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-semibold flex items-center justify-between"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <span className="flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-stone-500 shrink-0" />
                            <span>Mess dashboard</span>
                          </span>
                        </Link>
                        {hasActiveSub ? (
                          <Link to="/plans" className="block px-4 py-2 text-xs sm:text-sm text-stone-600 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-normal flex items-center gap-2" onClick={() => setShowUserMenu(false)}>
                            <Sparkles className="w-4 h-4 text-stone-400 shrink-0" />
                            <span>Change plan</span>
                          </Link>
                        ) : (
                          <Link to="/mess" className="block px-4 py-2 text-xs sm:text-sm text-stone-600 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-normal flex items-center gap-2" onClick={() => setShowUserMenu(false)}>
                            <CalendarDays className="w-4 h-4 text-stone-400 shrink-0" />
                            <span>Mess plans and pricing</span>
                          </Link>
                        )}
                        <Link to="/timetable" className="block px-4 py-2 text-xs sm:text-sm text-stone-600 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-normal flex items-center gap-2" onClick={() => setShowUserMenu(false)}>
                          <Calendar className="w-4 h-4 text-stone-400 shrink-0" />
                          <span>Weekly timetable</span>
                        </Link>
                        <Link to="/extra-orders" className="block px-4 py-2 text-xs sm:text-sm text-stone-600 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-normal flex items-center gap-2" onClick={() => setShowUserMenu(false)}>
                          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>Popular Extra Dishes</span>
                        </Link>
                        <Link to="/orders" className="block px-4 py-2 text-xs sm:text-sm text-stone-600 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-normal flex items-center gap-2" onClick={() => setShowUserMenu(false)}>
                          <Package className="w-4 h-4 text-stone-400 shrink-0" />
                          <span>My orders</span>
                        </Link>
                        <Link to="/support" className="block px-4 py-2 text-xs sm:text-sm text-stone-600 hover:bg-red-50 hover:text-[#B91C1C] transition-colors font-normal flex items-center gap-2" onClick={() => setShowUserMenu(false)}>
                          <HelpCircle className="w-4 h-4 text-stone-400 shrink-0" />
                          <span>Support</span>
                        </Link>
                        <div className="border-t border-stone-100 mt-1 pt-1">
                          <button onClick={handleLogout} className="flex items-center gap-2 w-full text-left px-4 py-2 text-xs sm:text-sm text-red-600 hover:bg-red-50 transition-colors font-medium cursor-pointer">
                            <LogOut className="w-4 h-4 text-red-500 shrink-0" />
                            <span>Log out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-xs ${
                    isTransparent
                      ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white shadow-red-950/40'
                      : 'bg-[#B91C1C] hover:bg-[#991B1B] text-white'
                  }`}
                  title="Sign In / Register"
                >
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
