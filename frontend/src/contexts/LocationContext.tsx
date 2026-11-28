import React, { createContext, useContext, useState, useEffect } from 'react';

export interface LocationItem {
  id: string;
  name: string;
  area: string;
  city: string;
  pincode?: string;
  eta: string;
  isDelivering: boolean;
  type: 'hostel' | 'campus' | 'sector' | 'area';
}

export const POPULAR_LOCATIONS: LocationItem[] = [
  {
    id: 'hostel-a',
    name: 'Hostel Block A',
    area: 'Boys Hostel Campus Gate',
    city: 'Main Zone',
    pincode: '827001',
    eta: '15-18 mins',
    isDelivering: true,
    type: 'hostel',
  },
  {
    id: 'hostel-b',
    name: 'Hostel Block B',
    area: 'Engineering Hostels',
    city: 'Main Zone',
    pincode: '827001',
    eta: '15-20 mins',
    isDelivering: true,
    type: 'hostel',
  },
  {
    id: 'girls-hostel',
    name: 'Girls Hostel Gate',
    area: 'Campus Safe Gate #2',
    city: 'Main Zone',
    pincode: '827001',
    eta: '18-22 mins',
    isDelivering: true,
    type: 'hostel',
  },
  {
    id: 'sec-4',
    name: 'Sector 4, City Centre',
    area: 'Coaching Hub & Commercial Zone',
    city: 'Main Zone',
    pincode: '827004',
    eta: '20-25 mins',
    isDelivering: true,
    type: 'sector',
  },
  {
    id: 'bit-mesra',
    name: 'BIT Mesra Ext. Campus',
    area: 'Student Hostels & Quarters',
    city: 'Main Zone',
    pincode: '827004',
    eta: '15-20 mins',
    isDelivering: true,
    type: 'campus',
  },
  {
    id: 'sec-1',
    name: 'Sector 1 (Ram Mandir)',
    area: 'Market & Residential Area',
    city: 'Main Zone',
    pincode: '827001',
    eta: '22-28 mins',
    isDelivering: true,
    type: 'sector',
  },
  {
    id: 'sec-3',
    name: 'Sector 3',
    area: 'Thana Chowk & Residence',
    city: 'Main Zone',
    pincode: '827003',
    eta: '20-25 mins',
    isDelivering: true,
    type: 'sector',
  },
  {
    id: 'sec-6',
    name: 'Sector 6',
    area: 'Residential & Stadium Area',
    city: 'Main Zone',
    pincode: '827006',
    eta: '25-30 mins',
    isDelivering: true,
    type: 'sector',
  },
  {
    id: 'sec-9',
    name: 'Sector 9',
    area: 'Koyla Nagar Road',
    city: 'Main Zone',
    pincode: '827009',
    eta: '25-32 mins',
    isDelivering: true,
    type: 'sector',
  },
  {
    id: 'chas',
    name: 'Chas Main Market',
    area: 'Bypass Road & Checkpost',
    city: 'Main Zone',
    pincode: '827013',
    eta: '30-35 mins',
    isDelivering: true,
    type: 'area',
  },
];

interface LocationContextType {
  selectedLocation: LocationItem;
  setSelectedLocation: (loc: LocationItem) => void;
  isLocationModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  detectingGPS: boolean;
  detectGPSLocation: () => Promise<LocationItem | null>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filteredLocations: LocationItem[];
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedLocation, setSelectedLocationState] = useState<LocationItem>(() => {
    try {
      const saved = localStorage.getItem('bitez_delivery_location');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      // ignore
    }
    return POPULAR_LOCATIONS[0]; // Default: Hostel Block A
  });

  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [detectingGPS, setDetectingGPS] = useState(false);

  const setSelectedLocation = (loc: LocationItem) => {
    setSelectedLocationState(loc);
    try {
      localStorage.setItem('bitez_delivery_location', JSON.stringify(loc));
    } catch (e) {
      // ignore
    }
  };

  const openLocationModal = () => setIsLocationModalOpen(true);
  const closeLocationModal = () => {
    setIsLocationModalOpen(false);
    setSearchQuery('');
  };

  const detectGPSLocation = async (): Promise<LocationItem | null> => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return null;
    }

    setDetectingGPS(true);
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDetectingGPS(false);
          // Matched to closest campus/city delivery hub
          const detected: LocationItem = {
            id: 'gps-current',
            name: 'Current Location (GPS)',
            area: `Lat: ${position.coords.latitude.toFixed(2)}, Lng: ${position.coords.longitude.toFixed(2)}`,
            city: 'Main Zone',
            eta: '18-22 mins',
            isDelivering: true,
            type: 'campus',
          };
          setSelectedLocation(detected);
          resolve(detected);
        },
        (error) => {
          setDetectingGPS(false);
          console.warn('Geolocation error:', error.message);
          // Fallback to Sector 4 default if permission denied or error
          const fallback = POPULAR_LOCATIONS[3];
          setSelectedLocation(fallback);
          resolve(fallback);
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    });
  };

  const filteredLocations = POPULAR_LOCATIONS.filter((loc) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.area.toLowerCase().includes(q) ||
      loc.city.toLowerCase().includes(q) ||
      (loc.pincode && loc.pincode.includes(q))
    );
  });

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        setSelectedLocation,
        isLocationModalOpen,
        openLocationModal,
        closeLocationModal,
        detectingGPS,
        detectGPSLocation,
        searchQuery,
        setSearchQuery,
        filteredLocations,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};

