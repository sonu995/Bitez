// Centralized configuration and constants for BITEZ Platform

export const APP_CONFIG = {
  NAME: 'BITEZ',
  TAGLINE: 'Healthy & Hygienic Campus Tiffin Service',
  CURRENCY: '₹',
  DEFAULT_DELIVERY_TIME_MINS: 30,
  SUPPORT_PHONE: '+91 98765 43210',
  SUPPORT_EMAIL: 'support@bitez.campus.in',
  KITCHEN_HOTLINE: '+91 98765 43211',
  CAMPUS_NAME: 'Main University Campus',
  MAX_MEAL_SKIPS_PER_MONTH: 5,
  INSTANT_ORDER_CUTOFF_MINS: 45
} as const;

export const CAMPUS_HOSTELS = [
  'Tagore Hostel',
  'Sarojini Hall',
  'Bose Hostel',
  'Kasturba Hostel',
  'Shastri Hostel',
  'Patel Hall',
  'Ramanujan Hostel',
  'Aryabhata Hostel',
  'Gargi Hostel',
  'Vivekananda Hostel'
] as const;

export const MEAL_SLOTS = [
  { id: 'breakfast', name: 'Breakfast', time: '7:30 AM - 9:30 AM', icon: 'Sunrise' },
  { id: 'lunch', name: 'Lunch', time: '12:30 PM - 2:30 PM', icon: 'Sun' },
  { id: 'snacks', name: 'Snacks', time: '5:00 PM - 6:30 PM', icon: 'Coffee' },
  { id: 'dinner', name: 'Dinner', time: '7:30 PM - 9:30 PM', icon: 'Moon' }
] as const;

export const DIET_PREFERENCES = [
  { id: 'veg', label: 'Homestyle North Indian Veg', badge: 'Pure Veg', color: 'emerald' },
  { id: 'jain', label: 'Jain Special (No Onion / Garlic)', badge: 'Jain', color: 'amber' },
  { id: 'egg', label: 'Eggitarian / High Protein', badge: 'Egg', color: 'orange' },
  { id: 'non-veg', label: 'Standard Non-Veg', badge: 'Non-Veg', color: 'rose' }
] as const;

export const ORDER_STATUS_MAP: Record<string, { label: string; bg: string; text: string; border: string; pulse?: boolean }> = {
  confirmed: { label: 'Order Confirmed', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  preparing: { label: 'Being Prepared', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  'on-the-way': { label: 'Out for Delivery', bg: 'bg-orange-500', text: 'text-white', border: 'border-orange-500', pulse: true },
  out_for_delivery: { label: 'Out for Delivery', bg: 'bg-orange-500', text: 'text-white', border: 'border-orange-500', pulse: true },
  delivered: { label: 'Delivered', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  cancelled: { label: 'Cancelled', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  pending: { label: 'Pending', bg: 'bg-stone-50', text: 'text-stone-700', border: 'border-stone-200' }
};

export const SUBSCRIPTION_STATUS_MAP: Record<string, { label: string; bg: string; text: string; border: string }> = {
  active: { label: 'Active Subscription', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  paused: { label: 'Paused', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  expired: { label: 'Expired', bg: 'bg-stone-100', text: 'text-stone-600', border: 'border-stone-200' },
  cancelled: { label: 'Cancelled', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' }
};
