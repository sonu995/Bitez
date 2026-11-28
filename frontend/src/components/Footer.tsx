import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Heart,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  UtensilsCrossed
} from 'lucide-react';

const Footer: React.FC = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
        setSubscribed(false);
      }, 4000);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-white text-stone-700 overflow-hidden border-t border-stone-200">
      {/* Main Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-28 sm:pb-8">
        
        {/* Upper Newsletter Promo Card — Bitez Crimson Theme */}
        <div className="relative bg-gradient-to-br from-[#831818] via-[#991B1B] to-[#7F1D1D] rounded-2xl p-6 sm:p-8 md:p-9 shadow-sm mb-12 overflow-hidden text-white border border-red-900/60">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-xl text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 bg-black/25 text-rose-100 border border-white/15 px-3 py-0.5 rounded-full text-[11px] font-medium mb-2.5">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>First-order welcome offer</span>
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight mb-1.5">
                Get 20% off on your first meal order
              </h3>
              <p className="text-rose-100/90 text-xs sm:text-sm leading-relaxed">
                Join 5,000+ daily subscribers. Receive weekly menu updates, chef specials, and exclusive discounts.
              </p>
            </div>

            {/* Newsletter input form */}
            <form onSubmit={handleSubscribe} className="w-full lg:w-auto max-w-md lg:max-w-none">
              {subscribed ? (
                <div className="bg-white text-emerald-800 px-5 py-3 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold shadow-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Welcome aboard! Code SAVE20 has been activated.</span>
                </div>
              ) : (
                <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-xl p-1.5 transition shadow-xs gap-1.5 sm:gap-0 border border-stone-200">
                  <div className="flex items-center flex-1 min-w-0">
                    <Mail className="w-4 h-4 text-stone-400 ml-2.5 sm:ml-3 flex-shrink-0" />
                    <input
                      type="email"
                      required
                      placeholder="Enter your email address..."
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#B91C1C] hover:bg-[#991B1B] text-white font-medium text-xs sm:text-sm px-5 py-2.5 rounded-lg transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 w-full sm:w-auto"
                  >
                    <span>Claim 20% off</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Middle: 4 Rich Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 pb-10 border-b border-stone-200">
          
          {/* Column 1: Brand & Bio (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] flex items-center justify-center font-bold text-base">
                <UtensilsCrossed className="w-4 h-4 text-[#B91C1C]" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold text-stone-900 tracking-tight leading-none">
                  Bite<span className="text-[#B91C1C]">z</span>
                </span>
                <span className="text-[10px] font-medium text-stone-500 tracking-normal mt-1">
                  Student mess & instant food delivery
                </span>
              </div>
            </Link>

            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-sm">
              Daily dining &amp; meal subscription platform. Delivering nutritious homestyle monthly mess tiffins and handcrafted instant food directly to your doorstep.
            </p>

            {/* Trust Highlights */}
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center gap-2 text-xs text-stone-700 font-medium">
                <ShieldCheck className="w-4 h-4 text-[#B91C1C] flex-shrink-0" />
                <span>100% hygienic kitchen standards</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-700 font-medium">
                <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Average delivery: 20–25 minutes</span>
              </div>
            </div>

            {/* Social Icons Row */}
            <div className="pt-2">
              <span className="text-xs font-semibold text-stone-500 block mb-2">
                Connect with us
              </span>
              <div className="flex items-center gap-2">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-stone-50 hover:bg-[#B91C1C] text-stone-600 hover:text-white border border-stone-200 flex items-center justify-center transition"
                  aria-label="Instagram"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-stone-50 hover:bg-[#B91C1C] text-stone-600 hover:text-white border border-stone-200 flex items-center justify-center transition"
                  aria-label="Facebook"
                >
                  <Facebook className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-stone-50 hover:bg-[#B91C1C] text-stone-600 hover:text-white border border-stone-200 flex items-center justify-center transition"
                  aria-label="Twitter"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://whatsapp.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg bg-stone-50 hover:bg-[#B91C1C] text-stone-600 hover:text-white border border-stone-200 flex items-center justify-center transition"
                  aria-label="WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Popular Categories (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-900 flex items-center gap-1.5">
              <span className="w-1.5 h-3.5 bg-[#B91C1C] rounded-full" />
              Popular categories
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/menu?category=thali" className="text-stone-600 hover:text-[#B91C1C] transition-colors flex items-center gap-1.5 group">
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B91C1C] transition-colors" />
                  <span>Homestyle thalis & combos</span>
                </Link>
              </li>
              <li>
                <Link to="/menu?category=biryani" className="text-stone-600 hover:text-[#B91C1C] transition-colors flex items-center gap-1.5 group">
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B91C1C] transition-colors" />
                  <span>Hyderabadi dum biryani</span>
                </Link>
              </li>
              <li>
                <Link to="/menu?category=burgers" className="text-stone-600 hover:text-[#B91C1C] transition-colors flex items-center gap-1.5 group">
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B91C1C] transition-colors" />
                  <span>Burgers & kathi rolls</span>
                </Link>
              </li>
              <li>
                <Link to="/menu?category=momos" className="text-stone-600 hover:text-[#B91C1C] transition-colors flex items-center gap-1.5 group">
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B91C1C] transition-colors" />
                  <span>Steamed momos & fries</span>
                </Link>
              </li>
              <li>
                <Link to="/menu?category=curries" className="text-stone-600 hover:text-[#B91C1C] transition-colors flex items-center gap-1.5 group">
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B91C1C] transition-colors" />
                  <span>Paneer butter masala & rotis</span>
                </Link>
              </li>
              <li>
                <Link to="/menu?category=desserts" className="text-stone-600 hover:text-[#B91C1C] transition-colors flex items-center gap-1.5 group">
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B91C1C] transition-colors" />
                  <span>Gulab jamun & beverages</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Quick Links (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-900 flex items-center gap-1.5">
              <span className="w-1.5 h-3.5 bg-amber-600 rounded-full" />
              Quick links
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li><Link to="/timetable" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Weekly mess timetable</Link></li>
              <li><Link to="/mess" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Mess plans & pricing</Link></li>
              <li><Link to="/menu" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Instant food menu</Link></li>
              <li><Link to="/orders" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Track live order</Link></li>
              <li><Link to="/dashboard" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Student dashboard</Link></li>
              <li><Link to="/support" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Help & support desk</Link></li>
              <li><Link to="/support?tab=policies" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Legal & Policies (FSSAI/GST)</Link></li>
              <li><Link to="/support?tab=policies" className="text-stone-600 hover:text-[#B91C1C] transition-colors">Terms & refund policy</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact & Hub (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-900 flex items-center gap-1.5">
              <span className="w-1.5 h-3.5 bg-stone-700 rounded-full" />
              Kitchen desk
            </h4>
            
            <div className="space-y-2.5 text-xs sm:text-sm text-stone-600">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-stone-500 flex-shrink-0 mt-0.5" />
                <span>Sector 4, City Centre, Central Kitchen Hub</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-stone-500 flex-shrink-0" />
                <a href="tel:+919876543210" className="hover:text-[#B91C1C] transition-colors font-medium">
                  +91 98765 43210
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-stone-500 flex-shrink-0" />
                <a href="mailto:support@bitez.in" className="hover:text-[#B91C1C] transition-colors font-medium">
                  support@bitez.in
                </a>
              </div>
            </div>

            {/* Quick WhatsApp Support */}
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center justify-between w-full bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl p-3 text-stone-800 transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-stone-900 leading-none">Instant WhatsApp help</p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online • Live dispatch desk
                  </p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
            </a>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
            <span>© 2026 Bitez Express Kitchen Pvt. Ltd. All rights reserved.</span>
            <span className="hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1 text-stone-600 font-medium">
              Cooked with fresh ingredients &amp; homestyle care.
            </span>
          </p>

          {/* Back to top button */}
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-stone-600 hover:text-[#B91C1C] transition-colors font-medium cursor-pointer"
          >
            <span>Back to top</span>
            <div className="w-6 h-6 rounded-full bg-stone-100 hover:bg-[#B91C1C] text-stone-600 hover:text-white border border-stone-200 flex items-center justify-center transition shadow-2xs">
              <ArrowUp className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>

      </div>
    </footer>
  );
};

export default Footer;