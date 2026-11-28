import React, { useEffect, useRef } from 'react';
import {
  MapPin,
  Search,
  Crosshair,
  X,
  Check,
  Building2,
  GraduationCap,
  Sparkles,
  Clock,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useLocationContext, LocationItem } from '../contexts/LocationContext';

export const LocationModal: React.FC = () => {
  const {
    isLocationModalOpen,
    closeLocationModal,
    selectedLocation,
    setSelectedLocation,
    searchQuery,
    setSearchQuery,
    filteredLocations,
    detectingGPS,
    detectGPSLocation,
  } = useLocationContext();

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLocationModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isLocationModalOpen]);

  // Press ESC to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLocationModal();
    };
    if (isLocationModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLocationModalOpen, closeLocationModal]);

  if (!isLocationModalOpen) return null;

  const handleSelect = (loc: LocationItem) => {
    setSelectedLocation(loc);
    closeLocationModal();
  };

  const handleDetectGPS = async () => {
    await detectGPSLocation();
    closeLocationModal();
  };

  const getIcon = (type: LocationItem['type']) => {
    switch (type) {
      case 'hostel':
        return <Building2 className="w-4 h-4 text-[#B91C1C]" />;
      case 'campus':
        return <GraduationCap className="w-4 h-4 text-[#B91C1C]" />;
      default:
        return <MapPin className="w-4 h-4 text-[#B91C1C]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
      {/* Dark frosted overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeLocationModal}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white sm:rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] sm:max-h-[85vh] animate-scale-in">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200/80 bg-stone-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-red-100/80 flex items-center justify-center text-[#B91C1C]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-stone-900 text-base sm:text-lg">
                Choose Delivery Location
              </h3>
              <p className="text-stone-500 text-xs">
                Hostel, society, office, or residential sector
              </p>
            </div>
          </div>
          <button
            onClick={closeLocationModal}
            className="w-8 h-8 rounded-full hover:bg-stone-200/80 text-stone-500 hover:text-stone-900 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Search Bar & GPS Button */}
        <div className="p-4 sm:p-5 space-y-3 bg-white border-b border-stone-100">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hostel, campus or sector (e.g. Sector 4, Block A)..."
              className="w-full pl-10 pr-9 py-2.5 bg-stone-50 hover:bg-stone-100/70 focus:bg-white border border-stone-200/90 focus:border-[#B91C1C] rounded-2xl text-xs sm:text-sm text-stone-900 placeholder-stone-400 outline-none transition-all focus:ring-2 focus:ring-red-100"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-stone-400 hover:text-stone-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Detect Location Button */}
          <button
            onClick={handleDetectGPS}
            disabled={detectingGPS}
            className="w-full flex items-center justify-between p-3 rounded-2xl border border-red-200/80 bg-red-50/60 hover:bg-red-100/70 text-[#B91C1C] transition-all cursor-pointer group text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                <Crosshair className={`w-4 h-4 text-[#B91C1C] ${detectingGPS ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold leading-tight">
                  {detectingGPS ? 'Detecting your GPS location...' : 'Use current location'}
                </p>
                <p className="text-[11px] text-red-700/80">Using device geolocation</p>
              </div>
            </div>
            <span className="text-xs font-semibold bg-white px-2.5 py-1 rounded-full text-[#B91C1C] shadow-2xs">
              GPS
            </span>
          </button>
        </div>

        {/* Location List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2 divide-y divide-stone-100">
          <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider pb-1">
            {searchQuery ? `Matching Results (${filteredLocations.length})` : 'Popular Campus & City Hubs'}
          </div>

          {filteredLocations.length === 0 ? (
            <div className="text-center py-8">
              <MapPin className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <p className="text-stone-600 font-semibold text-sm">No locations found</p>
              <p className="text-stone-400 text-xs mt-0.5">Try searching for &quot;Hostel&quot;, &quot;Sector 4&quot;, or &quot;Campus&quot;</p>
            </div>
          ) : (
            filteredLocations.map((loc) => {
              const isSelected = selectedLocation.id === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => handleSelect(loc)}
                  className={`pt-2 flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-red-50/80 border border-red-200/80 shadow-2xs'
                      : 'hover:bg-stone-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected ? 'bg-[#B91C1C] text-white' : 'bg-stone-100 text-stone-600'
                    }`}>
                      {getIcon(loc.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-xs sm:text-sm text-stone-900 leading-snug">
                          {loc.name}
                        </h4>
                        {loc.pincode && (
                          <span className="text-[10px] text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                            {loc.pincode}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5">{loc.area}</p>
                      
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Delivering</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                          <Clock className="w-2.5 h-2.5 text-stone-400" />
                          <span>{loc.eta}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 pl-2">
                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info badge */}
        <div className="p-3 bg-stone-50 border-t border-stone-200/80 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Active coverage across all residential sectors &amp; delivery hubs</span>
        </div>

      </div>
    </div>
  );
};

export default LocationModal;

