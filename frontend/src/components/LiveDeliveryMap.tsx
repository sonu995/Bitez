import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  MapPin, 
  Phone, 
  Compass, 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  Crosshair, 
  ShieldCheck, 
  Clock, 
  Bike, 
  Store,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface LiveDeliveryMapProps {
  status: string;
  estimatedMinutes?: number;
  deliveryAddress?: string;
  restaurantName?: string;
  riderName?: string;
  riderPhone?: string;
  riderVehicle?: string;
  orderId?: string;
}

export const LiveDeliveryMap: React.FC<LiveDeliveryMapProps> = ({
  status = 'on-the-way',
  estimatedMinutes = 18,
  deliveryAddress = 'Campus Hostel Room 204, North Campus',
  restaurantName = 'BITEZ Central Campus Kitchen',
  riderName = 'Vikram Singh',
  riderPhone = '+91 98765 43210',
  riderVehicle = 'Ather 450X (DL-01-EV-4412)',
  orderId = 'ORD-2024'
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [mapTheme, setMapTheme] = useState<'campus' | 'satellite'>('campus');
  const [riderProgress, setRiderProgress] = useState<number>(() => {
    if (status === 'delivered') return 1;
    if (status === 'preparing') return 0.2;
    if (status === 'confirmed') return 0.08;
    return 0.58; // on-the-way default
  });

  // Smoothly animate rider marker along the delivery route when on the way
  useEffect(() => {
    if (status === 'delivered') {
      setRiderProgress(1);
      return;
    }
    if (status === 'confirmed') {
      setRiderProgress(0.08);
      return;
    }
    if (status === 'preparing') {
      setRiderProgress(0.2);
      return;
    }

    // When on-the-way, create realistic micro-movement along the path
    let current = 0.45;
    const interval = setInterval(() => {
      current += 0.015;
      if (current > 0.94) current = 0.45;
      setRiderProgress(current);
    }, 2500);

    return () => clearInterval(interval);
  }, [status]);

  // Cubic Bezier curve calculation for realistic road traversal
  // Route coordinates: Start (Kitchen) -> Waypoint 1 -> Waypoint 2 -> Destination (Hostel)
  const p0 = { x: 70, y: 310 };   // Central Kitchen
  const p1 = { x: 190, y: 160 };  // Campus Avenue Crossroad
  const p2 = { x: 380, y: 220 };  // Academic Ring Road
  const p3 = { x: 530, y: 90 };   // Student Hostel

  // Calculate rider coordinate along Bezier curve
  const t = riderProgress;
  const riderX = Math.round(
    Math.pow(1 - t, 3) * p0.x +
    3 * Math.pow(1 - t, 2) * t * p1.x +
    3 * (1 - t) * Math.pow(t, 2) * p2.x +
    Math.pow(t, 3) * p3.x
  );
  const riderY = Math.round(
    Math.pow(1 - t, 3) * p0.y +
    3 * Math.pow(1 - t, 2) * t * p1.y +
    3 * (1 - t) * Math.pow(t, 2) * p2.y +
    Math.pow(t, 3) * p3.y
  );

  const remainingKm = status === 'delivered' ? 0 : Math.max(0.1, Number(((1 - riderProgress) * 2.2).toFixed(1)));
  const dynamicEta = status === 'delivered' ? 0 : Math.max(1, Math.round(remainingKm * 4.5));

  const handleZoom = (delta: number) => {
    setZoomLevel(prev => Math.min(1.4, Math.max(0.8, Number((prev + delta).toFixed(1)))));
  };

  const handleRecenter = () => {
    setZoomLevel(1);
  };

  return (
    <div className="bg-white rounded-3xl shadow-md border border-stone-200 overflow-hidden mb-8 transition-all">
      {/* ── MAP HEADER & LIVE TELEMETRY ── */}
      <div className="bg-stone-900 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3 border-b border-stone-800">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block animate-ping absolute" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block relative z-10" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                {status === 'delivered' ? 'Delivery Completed' : 'Live Campus GPS Tracking'}
              </span>
              <span className="text-[10px] bg-stone-800 text-stone-300 px-2 py-0.5 rounded-full font-mono">
                Order #{orderId}
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-medium">
              {status === 'delivered' 
                ? 'Package handed over at customer doorstep.'
                : status === 'on-the-way'
                ? `Rider is ${remainingKm} km away • Speed: ~22 km/h`
                : status === 'preparing'
                ? 'Central Kitchen is packing hot insulated meal box.'
                : 'Kitchen confirmed order. Preparing dispatch.'}
            </p>
          </div>
        </div>

        {/* Live ETA Pill */}
        {status !== 'delivered' && (
          <div className="flex items-center gap-2 bg-gradient-to-r from-red-950 to-stone-900 border border-red-500/40 px-3.5 py-1.5 rounded-2xl shadow-inner">
            <Clock className="w-4 h-4 text-red-400 animate-spin" style={{ animationDuration: '6s' }} />
            <div>
              <span className="text-[10px] text-red-300 font-bold uppercase block leading-none">Est. Arrival</span>
              <span className="text-sm font-black text-white font-mono leading-none">
                ~{dynamicEta} mins
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ── INTERACTIVE VECTOR MAP CONTAINER ── */}
      <div className="relative w-full h-[360px] sm:h-[420px] bg-[#E9E5DD] overflow-hidden select-none">
        {/* Background Campus Terrain & Road Grid */}
        <div 
          className="absolute inset-0 transition-transform duration-300 ease-out origin-center"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {mapTheme === 'campus' ? (
            /* Styled Vector Campus Map */
            <svg 
              className="w-full h-full" 
              viewBox="0 0 600 400" 
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Patterns */}
                <pattern id="campusGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2DDD5" strokeWidth="0.8" />
                </pattern>
                
                {/* Radial glow for rider */}
                <radialGradient id="riderGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#B91C1C" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#B91C1C" stopOpacity="0" />
                </radialGradient>

                {/* Animated dash line for active delivery */}
                <linearGradient id="routeGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ea580c" />
                  <stop offset="50%" stopColor="#B91C1C" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>

              {/* Ground & Campus Grass Zones */}
              <rect width="600" height="400" fill="#F4F1EA" />
              <rect width="600" height="400" fill="url(#campusGrid)" />

              {/* Campus Botanical Park & Lawns */}
              <path d="M 10 20 Q 90 40 140 10 T 260 40 L 250 140 Q 150 160 30 110 Z" fill="#DCECD7" opacity="0.8" />
              <text x="80" y="70" fill="#4b7c4b" fontSize="11" fontWeight="600" letterSpacing="0.5">Central Garden & Lawns</text>

              <path d="M 340 260 Q 420 240 520 270 T 590 380 L 330 390 Z" fill="#DCECD7" opacity="0.8" />
              <text x="420" y="340" fill="#4b7c4b" fontSize="11" fontWeight="600">Sports Complex & Ground</text>

              {/* Campus Lake / Water Reservoir */}
              <path d="M 270 90 Q 320 60 350 110 T 320 180 Q 250 160 270 90 Z" fill="#CFE2FE" opacity="0.85" />
              <text x="290" y="130" fill="#2563eb" fontSize="9" fontWeight="bold">Eco Lake</text>

              {/* Secondary Campus Streets & Alleyways */}
              <path d="M 0 120 L 600 120" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
              <path d="M 0 120 L 600 120" stroke="#DBD5CA" strokeWidth="1" strokeDasharray="6,6" />

              <path d="M 180 0 L 180 400" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
              <path d="M 180 0 L 180 400" stroke="#DBD5CA" strokeWidth="1" strokeDasharray="6,6" />

              <path d="M 400 0 L 400 400" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
              <path d="M 400 0 L 400 400" stroke="#DBD5CA" strokeWidth="1" strokeDasharray="6,6" />

              <path d="M 0 280 L 600 280" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
              <path d="M 0 280 L 600 280" stroke="#DBD5CA" strokeWidth="1" strokeDasharray="6,6" />

              {/* Campus Academic Blocks (Buildings) */}
              <rect x="50" y="140" width="70" height="50" rx="6" fill="#E6DFD5" stroke="#D1C7B7" strokeWidth="1.5" />
              <text x="85" y="168" fill="#78716c" fontSize="8" fontWeight="bold" textAnchor="middle">Library</text>

              <rect x="210" y="210" width="85" height="55" rx="6" fill="#E6DFD5" stroke="#D1C7B7" strokeWidth="1.5" />
              <text x="252" y="240" fill="#78716c" fontSize="8" fontWeight="bold" textAnchor="middle">Tech Center</text>

              <rect x="420" y="140" width="80" height="60" rx="6" fill="#E6DFD5" stroke="#D1C7B7" strokeWidth="1.5" />
              <text x="460" y="172" fill="#78716c" fontSize="8" fontWeight="bold" textAnchor="middle">Admin Block</text>

              {/* ── PRIMARY DELIVERY HIGHWAY / MAIN ARTERY ── */}
              {/* Road Casing */}
              <path 
                d="M 70 310 Q 190 160 380 220 T 530 90" 
                fill="none" 
                stroke="#CBD5E1" 
                strokeWidth="22" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
              {/* Inner Road Surface */}
              <path 
                d="M 70 310 Q 190 160 380 220 T 530 90" 
                fill="none" 
                stroke="#FFFFFF" 
                strokeWidth="16" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />

              {/* Active Delivery Flow Path (Animated Glowing Dashes) */}
              <path 
                d="M 70 310 Q 190 160 380 220 T 530 90" 
                fill="none" 
                stroke="url(#routeGradient)" 
                strokeWidth="5" 
                strokeLinecap="round"
                strokeDasharray="10, 8"
                className="animate-pulse"
              >
                <animate 
                  attributeName="stroke-dashoffset" 
                  from="100" 
                  to="0" 
                  dur="3s" 
                  repeatCount="indefinite" 
                />
              </path>

              {/* Traveled portion highlight */}
              <path 
                d={`M 70 310 Q 190 160 ${riderX} ${riderY}`} 
                fill="none" 
                stroke="#10B981" 
                strokeWidth="3.5" 
                strokeLinecap="round" 
                opacity="0.8"
              />

              {/* ── 1. KITCHEN HUB MARKER (START) ── */}
              <g transform="translate(70, 310)">
                <circle r="22" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1.5" />
                <circle r="14" fill="#B91C1C" />
                <text x="0" y="4" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">🍴</text>
                
                {/* Kitchen Label Callout */}
                <rect x="-65" y="24" width="130" height="20" rx="10" fill="#1C1917" opacity="0.9" />
                <text x="0" y="37" fill="#FFFFFF" fontSize="8.5" fontWeight="bold" textAnchor="middle">
                  BITEZ Central Kitchen
                </text>
              </g>

              {/* ── 2. DESTINATION HOSTEL MARKER (END) ── */}
              <g transform="translate(530, 90)">
                <circle r="24" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.5" />
                <circle r="15" fill="#059669" />
                <text x="0" y="4" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">🏠</text>

                {/* Destination Label Callout */}
                <rect x="-60" y="-36" width="120" height="22" rx="11" fill="#047857" opacity="0.95" />
                <text x="0" y="-22" fill="#FFFFFF" fontSize="9" fontWeight="bold" textAnchor="middle">
                  Student Hostel Drop
                </text>
              </g>

              {/* ── 3. LIVE MOVING RIDER BEACON (CURRENT LOCATION) ── */}
              <g transform={`translate(${riderX}, ${riderY})`}>
                {/* Pulsing Radar Aura */}
                <circle r="36" fill="url(#riderGlow)" />
                <circle r="24" fill="none" stroke="#B91C1C" strokeWidth="1.5" className="animate-ping" opacity="0.6" />
                <circle r="18" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="2.5" shadow="0 4px 6px rgba(0,0,0,0.15)" />
                <circle r="13" fill="#B91C1C" />
                
                {/* Rider Bike Icon */}
                <text x="0" y="4" fill="#FFFFFF" fontSize="9" fontWeight="black" textAnchor="middle">⚡</text>

                {/* Floating Rider Status Callout */}
                <g transform="translate(0, -32)">
                  <rect x="-55" y="-12" width="110" height="22" rx="11" fill="#1C1917" stroke="#44403C" strokeWidth="1" />
                  <text x="0" y="2" fill="#FACC15" fontSize="8.5" fontWeight="black" textAnchor="middle">
                    🛵 {riderName.split(' ')[0]} • {status === 'delivered' ? 'Arrived' : `${remainingKm} km`}
                  </text>
                </g>
              </g>
            </svg>
          ) : (
            /* Night / Dark Satellite Map Mode */
            <div className="w-full h-full bg-slate-950 flex items-center justify-center relative">
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: 'radial-gradient(circle, #38bdf8 1px, transparent 1px)',
                  backgroundSize: '24px 24px'
                }}
              />
              <svg className="w-full h-full" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
                <path d="M 70 310 Q 190 160 380 220 T 530 90" fill="none" stroke="#1e293b" strokeWidth="20" strokeLinecap="round" />
                <path d="M 70 310 Q 190 160 380 220 T 530 90" fill="none" stroke="#38bdf8" strokeWidth="4" strokeDasharray="8,6" className="animate-pulse" />
                <circle cx="70" cy="310" r="14" fill="#ef4444" />
                <circle cx="530" cy="90" r="14" fill="#10b981" />
                <circle cx={riderX} cy={riderY} r="16" fill="#38bdf8" />
                <circle cx={riderX} cy={riderY} r="26" fill="none" stroke="#38bdf8" strokeWidth="1.5" className="animate-ping" />
              </svg>
            </div>
          )}
        </div>

        {/* ── FLOATING MAP CONTROLS OVERLAY ── */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
          <button
            onClick={() => handleZoom(0.15)}
            className="w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md border border-stone-300 shadow-md text-stone-700 hover:text-stone-900 flex items-center justify-center transition hover:bg-white"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleZoom(-0.15)}
            className="w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md border border-stone-300 shadow-md text-stone-700 hover:text-stone-900 flex items-center justify-center transition hover:bg-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleRecenter}
            className="w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md border border-stone-300 shadow-md text-stone-700 hover:text-stone-900 flex items-center justify-center transition hover:bg-white"
            title="Center on Rider"
          >
            <Crosshair className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMapTheme(prev => prev === 'campus' ? 'satellite' : 'campus')}
            className={`w-9 h-9 rounded-xl backdrop-blur-md border shadow-md flex items-center justify-center transition ${
              mapTheme === 'satellite' 
                ? 'bg-stone-900 text-yellow-400 border-stone-700' 
                : 'bg-white/90 text-stone-700 border-stone-300 hover:bg-white'
            }`}
            title="Toggle Map Style"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>

        {/* ── FLOATING BOTTOM ROUTE PROGRESS PILL ── */}
        <div className="absolute bottom-4 left-4 right-4 z-20">
          <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-stone-200 shadow-lg flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#B91C1C] shrink-0">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-black text-stone-900">{riderName}</h4>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-md">
                    4.9 ★ Verified
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-medium">{riderVehicle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${riderPhone}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold transition shadow-xs"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Rider</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── ROUTE WAYPOINTS STEPPER ── */}
      <div className="p-4 bg-stone-50/70 border-t border-stone-200 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-stone-600">
            <Store className="w-4 h-4 text-[#B91C1C] shrink-0" />
            <span className="font-semibold text-stone-800">{restaurantName}</span>
          </div>

          <div className="flex items-center gap-1 text-stone-400 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          </div>

          <div className="flex items-center gap-2 text-stone-600">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold text-stone-800 truncate max-w-[280px]">
              {deliveryAddress}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveDeliveryMap;
