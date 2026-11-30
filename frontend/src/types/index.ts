// Centralized TypeScript Type Definitions for BITEZ Platform

export type UserRole = 'customer' | 'admin' | 'delivery' | 'rider';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  walletBalance: number;
  deliveryAddress?: string;
  deliveryNotes?: string;
  hostel?: string;
  room?: string;
  dietPreference?: string;
  activeSubscription?: string | null | any;
  subscription?: {
    id: string;
    plan: string;
    remainingMeals: number;
    expiryDate: string;
    status?: string;
  };
}

export type DietType = 'veg' | 'non-veg' | 'all';
export type MealSlot = 'breakfast' | 'lunch' | 'snacks' | 'dinner' | 'latenight';

export interface Plan {
  id: string;
  _id?: string;
  name: string;
  dietType?: 'veg' | 'non-veg';
  isVeg?: boolean;
  mealsPerDay: number;
  mealType?: 'lunch' | 'dinner' | 'both';
  description: string;
  monthlyPrice: number;
  weeklyPrice?: number;
  totalMeals?: number;
  semesterDiscount?: number;
  features: string[];
  isPopular?: boolean;
  isActive?: boolean;
  activeSubscribers?: number;
}

export interface Dish {
  id: string;
  _id?: string;
  name: string;
  category: string;
  description?: string;
  price: number;
  originalPrice?: number;
  image?: string;
  fallback?: string;
  video?: string;
  isVeg: boolean;
  rating?: number;
  reviews?: number;
  reviewsCount?: string;
  tag?: string;
  tagBg?: string;
  prepTime?: string;
  calories?: string | number;
  protein?: string;
  spiceLevel?: 'Mild' | 'Medium' | 'Spicy';
  serves?: string;
  ingredients?: string[] | string;
  isAvailable?: boolean;
  restaurant?: string;
  items?: string[];
  messOffer?: string;
  slot?: string;
}

export interface DayMenu {
  breakfast?: string | { items?: string; title?: string };
  lunch?: string | { items?: string; title?: string };
  dinner?: string | { items?: string; title?: string };
}

export interface ExtraItem {
  id: string;
  _id?: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  description?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  restaurant?: string;
  isVeg?: boolean;
  category?: string;
  mealId?: string;
  deliverWithMeal?: boolean;
  isExtra?: boolean;
  isExtraOrder?: boolean;
  mealSlot?: string;
}

export interface Subscription {
  id: string;
  _id?: string;
  userId?: any;
  planId?: any;
  startDate?: string;
  endDate?: string;
  status: 'active' | 'paused' | 'expired' | 'cancelled';
  remainingMeals: number;
  totalMeals: number;
  billingCycle: 'monthly' | 'weekly' | 'semester';
  hostelAddress?: string;
  room?: string;
  zoneCode?: string;
  dietPreference?: string;
  skipHistory?: Array<{
    date: string;
    mealType: string;
    reason?: string;
    walletRefund?: number;
  }>;
}

export interface VideoReview {
  id: string;
  _id?: string;
  name: string;
  role: string;
  campus: string;
  avatar: string;
  rating: number;
  videoUrl: string;
  poster: string;
  mealType: string;
  highlight: string;
  fullQuote: string;
  duration: string;
}

export interface CustomerReview {
  id?: string;
  _id?: string;
  name: string;
  role: string;
  campus?: string;
  avatar: string;
  rating: number;
  text: string;
  tag?: string;
}

export interface DeliveryZone {
  id: string;
  _id?: string;
  name: string;
  code: string;
  zoneCode?: string;
  hostels: string[];
  areas?: string[];
  assignedRider?: string;
  isActive: boolean;
  assignedRidersCount?: number;
}

export interface Rider {
  id: string;
  _id?: string;
  name: string;
  phone: string;
  email?: string;
  vehicleType?: string;
  vehicleNo?: string;
  status: 'available' | 'on_delivery' | 'offline';
  assignedZone?: string;
  perDeliveryRate?: number;
  messDeliveryRate?: number;
  instantDeliveryRate?: number;
  rating?: number;
  totalDeliveries?: number;
  walletBalance?: number;
}
