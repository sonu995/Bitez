import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit,
  Eye,
  Trash2,
  Download,
  UserCheck,
  UserX,
  CheckCircle2,
  Clock,
  AlertTriangle,
  AlertCircle,
  X,
  ChevronRight,
  Calendar,
  DollarSign,
  Wallet,
  CreditCard,
  ShoppingBag,
  Utensils,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  MessageCircle,
  FileText,
  RefreshCw,
  ShieldCheck,
  Check,
  Send,
  Receipt,
  History,
  Tag,
  Lock,
  Unlock,
  Bell,
  Award,
  Sparkles,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

// ─── INTERFACES ─────────────────────────────────────────────────────────────

export interface CustomerAddress {
  id: string;
  type: 'Hostel' | 'Home' | 'Office' | 'Other';
  title: string;
  fullAddress: string;
  roomOrFlat: string;
  zone: string;
  deliveryInstructions: string;
  isDefault: boolean;
}

export interface CustomerOrder {
  orderId: string;
  foodItems: { name: string; qty: number; price: number }[];
  orderDate: string;
  amount: number;
  paymentMethod: 'UPI' | 'Wallet' | 'Cash on Delivery' | 'Card';
  deliveryMode: 'Room Delivery' | 'Hostel Gate' | 'Office Desk';
  assignedRider: string;
  orderStatus: 'Pending' | 'Accepted' | 'Preparing' | 'Ready' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  refundStatus?: 'None' | 'Requested' | 'Refunded';
}

export interface CustomerSubscription {
  planName: string;
  planType: 'Monthly' | 'Weekly' | 'Custom';
  planPrice: number;
  startDate: string;
  expiryDate: string;
  remainingDays: number;
  remainingMeals: number;
  mealSchedule: ('Breakfast' | 'Lunch' | 'Dinner')[];
  status: 'active' | 'paused' | 'expired';
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  skipHistory: { date: string; meal: string; reason: string; creditAdded: number }[];
  pauseHistory: { from: string; to: string; reason: string }[];
}

export interface CustomerPayment {
  txnId: string;
  gatewayRef: string;
  type: 'Mess Subscription' | 'Instant Food' | 'Wallet Topup' | 'Refund';
  amount: number;
  method: string;
  status: 'Success' | 'Pending' | 'Failed' | 'Refunded';
  date: string;
  invoiceNo: string;
}

export interface CustomerTicket {
  ticketId: string;
  category: 'Delivery Issue' | 'Food Quality' | 'Missing Item' | 'Payment Problem' | 'Subscription Issue' | 'Refund Request' | 'General Support';
  subject: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  assignedStaff: string;
  adminNotes?: string;
}

export interface CustomerActivityLog {
  id: string;
  timestamp: string;
  action: string;
  detail: string;
  performedBy: string;
}

export interface CustomerInternalNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface BitezCustomer {
  id: string;
  customerId: string; // e.g. BZ-CUS-00125
  name: string;
  avatar?: string;
  phone: string;
  email: string;
  gender?: 'Male' | 'Female' | 'Other';
  customerType: 'Mess' | 'Food' | 'Both';
  segment: 'mess_subscribers' | 'food_only' | 'both' | 'new' | 'vip' | 'inactive' | 'expired';
  status: 'Active' | 'Inactive' | 'Blocked';
  subscriptionStatus: 'Active' | 'Expired' | 'None';
  joinedDate: string;
  lastOrderDate: string;
  totalOrders: number;
  messOrdersCount: number;
  foodOrdersCount: number;
  totalSpent: number;
  avgOrderValue: number;
  cancelledOrders: number;
  refundAmount: number;
  walletBalance: number;
  dietPreference: string;
  addresses: CustomerAddress[];
  subscription?: CustomerSubscription;
  orders: CustomerOrder[];
  payments: CustomerPayment[];
  supportTickets: CustomerTicket[];
  activityLogs: CustomerActivityLog[];
  internalNotes: CustomerInternalNote[];
}

// ─── COMPREHENSIVE INITIAL SEED DATA ────────────────────────────────────────

export const INITIAL_CUSTOMERS: BitezCustomer[] = [
  {
    id: 'c1',
    customerId: 'BZ-CUS-00125',
    name: 'Rahul Kumar',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    phone: '+91 98765 43210',
    email: 'rahul.kumar@gmail.com',
    gender: 'Male',
    customerType: 'Both',
    segment: 'vip',
    status: 'Active',
    subscriptionStatus: 'Active',
    joinedDate: '2026-08-14',
    lastOrderDate: '2026-11-26',
    totalOrders: 42,
    messOrdersCount: 26,
    foodOrdersCount: 16,
    totalSpent: 8450,
    avgOrderValue: 201,
    cancelledOrders: 1,
    refundAmount: 70,
    walletBalance: 480,
    dietPreference: 'Standard Homestyle (Low Spicy)',
    addresses: [
      {
        id: 'a1',
        type: 'Hostel',
        title: 'Tagore Hostel (Default)',
        fullAddress: 'Tagore Boys Hostel, North Campus, Gate 2',
        roomOrFlat: 'Room 204',
        zone: 'NC-01 (Campus North)',
        deliveryInstructions: 'Call upon arrival; leave at reception guard if in class.',
        isDefault: true
      },
      {
        id: 'a2',
        type: 'Office',
        title: 'Robotics Lab',
        fullAddress: 'Engineering Faculty Block C, 3rd Floor',
        roomOrFlat: 'Lab 312',
        zone: 'NC-02 (Tech Park)',
        deliveryInstructions: 'Hand over to student desk.',
        isDefault: false
      }
    ],
    subscription: {
      planName: 'Campus Pro 2-Meal Pass (Lunch + Dinner)',
      planType: 'Monthly',
      planPrice: 4200,
      startDate: '2026-11-01',
      expiryDate: '2026-11-30',
      remainingDays: 5,
      remainingMeals: 9,
      mealSchedule: ['Lunch', 'Dinner'],
      status: 'active',
      paymentStatus: 'Paid',
      skipHistory: [
        { date: '2026-11-15', meal: 'Dinner', reason: 'College Fest', creditAdded: 70 },
        { date: '2026-11-22', meal: 'Lunch', reason: 'Exam Revision Outing', creditAdded: 70 }
      ],
      pauseHistory: [
        { from: '2026-11-05', to: '2026-11-07', reason: 'Diwali Home Visit' }
      ]
    },
    orders: [
      {
        orderId: 'BZ-ORD-9841',
        foodItems: [{ name: 'Campus Special Thali (Paneer Butter + 4 Rotis)', qty: 1, price: 140 }, { name: 'Gulab Jamun (2pcs)', qty: 1, price: 30 }],
        orderDate: '2026-11-25 13:10',
        amount: 170,
        paymentMethod: 'Wallet',
        deliveryMode: 'Room Delivery',
        assignedRider: 'Vikram Singh (Rider #4)',
        orderStatus: 'Delivered',
        refundStatus: 'None'
      },
      {
        orderId: 'BZ-ORD-9790',
        foodItems: [{ name: 'Extra Butter Roti', qty: 2, price: 30 }, { name: 'Fresh Curd Bowl', qty: 1, price: 25 }],
        orderDate: '2026-11-24 20:15',
        amount: 55,
        paymentMethod: 'UPI',
        deliveryMode: 'Room Delivery',
        assignedRider: 'Suresh Das',
        orderStatus: 'Delivered',
        refundStatus: 'None'
      },
      {
        orderId: 'BZ-ORD-9610',
        foodItems: [{ name: 'Midnight Egg Maggi & Cold Coffee', qty: 1, price: 110 }],
        orderDate: '2026-11-20 23:45',
        amount: 110,
        paymentMethod: 'UPI',
        deliveryMode: 'Hostel Gate',
        assignedRider: 'Ramesh Patel',
        orderStatus: 'Delivered',
        refundStatus: 'None'
      }
    ],
    payments: [
      {
        txnId: 'TXN-882910',
        gatewayRef: 'pay_rzp_9841289',
        type: 'Mess Subscription',
        amount: 4200,
        method: 'UPI (Google Pay)',
        status: 'Success',
        date: '2026-11-01 10:14',
        invoiceNo: 'INV-2026-1101'
      },
      {
        txnId: 'TXN-874512',
        gatewayRef: 'pay_rzp_8745123',
        type: 'Wallet Topup',
        amount: 500,
        method: 'UPI (PhonePe)',
        status: 'Success',
        date: '2026-11-12 18:20',
        invoiceNo: 'INV-2026-1142'
      }
    ],
    supportTickets: [
      {
        ticketId: 'TCK-2091',
        category: 'Food Quality',
        subject: 'Rotis were slightly hard on Tuesday dinner',
        description: 'Tiffin was delivered cold at 9:30 PM and rotis were dry.',
        priority: 'Medium',
        status: 'Resolved',
        createdAt: '2026-11-18 22:00',
        assignedStaff: 'Kitchen Incharge Manoj',
        adminNotes: 'Apologized over call, credited ₹40 wallet compensation, informed head chef.'
      }
    ],
    activityLogs: [
      { id: 'l1', timestamp: '2026-11-26 10:15', action: 'Daily Tiffin Dispatched', detail: 'Lunch tiffin packed and assigned to Rider Vikram Singh', performedBy: 'Dispatch System' },
      { id: 'l2', timestamp: '2026-11-22 09:00', action: 'Meal Skipped', detail: 'Customer skipped lunch via app (₹70 credited to wallet)', performedBy: 'Rahul Kumar (Self)' },
      { id: 'l3', timestamp: '2026-11-01 10:14', action: 'Plan Renewed', detail: 'Renewed Campus Pro 2-Meal plan for 30 days', performedBy: 'Payment Gateway' }
    ],
    internalNotes: [
      { id: 'n1', text: 'Prefers non-spicy dal. Always rings before leaving at Tagore room 204.', author: 'Admin Incharge', createdAt: '2026-10-15' }
    ]
  },
  {
    id: 'c2',
    customerId: 'BZ-CUS-00126',
    name: 'Sneha Sharma',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    phone: '+91 98123 45678',
    email: 'sneha.sharma@collegemail.edu',
    gender: 'Female',
    customerType: 'Mess',
    segment: 'mess_subscribers',
    status: 'Active',
    subscriptionStatus: 'Active',
    joinedDate: '2026-09-02',
    lastOrderDate: '2026-11-26',
    totalOrders: 36,
    messOrdersCount: 34,
    foodOrdersCount: 2,
    totalSpent: 6200,
    avgOrderValue: 172,
    cancelledOrders: 0,
    refundAmount: 0,
    walletBalance: 250,
    dietPreference: 'Low Oil / Healthy Veg',
    addresses: [
      {
        id: 'a3',
        type: 'Hostel',
        title: 'Sarojini Girls Hostel',
        fullAddress: 'Sarojini Girls Hostel, South Campus Avenue',
        roomOrFlat: 'Room 112',
        zone: 'SC-02 (South Campus)',
        deliveryInstructions: 'Security check at main girls hostel gate; leave at guard room counter.',
        isDefault: true
      }
    ],
    subscription: {
      planName: 'Healthy Diet Thali Pass (Lunch Only)',
      planType: 'Monthly',
      planPrice: 2800,
      startDate: '2026-11-05',
      expiryDate: '2026-12-05',
      remainingDays: 9,
      remainingMeals: 9,
      mealSchedule: ['Lunch'],
      status: 'active',
      paymentStatus: 'Paid',
      skipHistory: [],
      pauseHistory: []
    },
    orders: [
      {
        orderId: 'BZ-ORD-9832',
        foodItems: [{ name: 'Low Oil Green Salad & Dal Khichdi Thali', qty: 1, price: 120 }],
        orderDate: '2026-11-26 12:45',
        amount: 120,
        paymentMethod: 'UPI',
        deliveryMode: 'Hostel Gate',
        assignedRider: 'Ajay Verma',
        orderStatus: 'Out for Delivery',
        refundStatus: 'None'
      }
    ],
    payments: [
      {
        txnId: 'TXN-880192',
        gatewayRef: 'pay_rzp_4490192',
        type: 'Mess Subscription',
        amount: 2800,
        method: 'UPI (Paytm)',
        status: 'Success',
        date: '2026-11-05 11:30',
        invoiceNo: 'INV-2026-1105'
      }
    ],
    supportTickets: [],
    activityLogs: [
      { id: 'l4', timestamp: '2026-11-26 11:30', action: 'Out for Delivery', detail: 'Lunch tiffin picked up by Ajay Verma', performedBy: 'Dispatch Hub' }
    ],
    internalNotes: []
  },
  {
    id: 'c3',
    customerId: 'BZ-CUS-00127',
    name: 'Rohan Mehra',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    phone: '+91 98456 12345',
    email: 'rohan.mehra@corporate.in',
    gender: 'Male',
    customerType: 'Food',
    segment: 'food_only',
    status: 'Active',
    subscriptionStatus: 'None',
    joinedDate: '2026-10-10',
    lastOrderDate: '2026-11-25',
    totalOrders: 18,
    messOrdersCount: 0,
    foodOrdersCount: 18,
    totalSpent: 4350,
    avgOrderValue: 241,
    cancelledOrders: 0,
    refundAmount: 0,
    walletBalance: 120,
    dietPreference: 'Non-Veg Friendly',
    addresses: [
      {
        id: 'a4',
        type: 'Office',
        title: 'Cyber Towers Office',
        fullAddress: 'Cyber Tower 4, 5th Floor, Suite 502',
        roomOrFlat: 'Suite 502',
        zone: 'Tech Park Zone',
        deliveryInstructions: 'Call before coming up; deliver at office lobby.',
        isDefault: true
      }
    ],
    orders: [
      {
        orderId: 'BZ-ORD-9755',
        foodItems: [{ name: 'Chicken Biryani Meal Box', qty: 1, price: 210 }, { name: 'Diet Coke Can', qty: 1, price: 40 }],
        orderDate: '2026-11-25 13:40',
        amount: 250,
        paymentMethod: 'UPI',
        deliveryMode: 'Office Desk',
        assignedRider: 'Ramesh Patel',
        orderStatus: 'Delivered',
        refundStatus: 'None'
      }
    ],
    payments: [
      {
        txnId: 'TXN-876123',
        gatewayRef: 'pay_rzp_9812456',
        type: 'Instant Food',
        amount: 250,
        method: 'Credit Card',
        status: 'Success',
        date: '2026-11-25 13:40',
        invoiceNo: 'INV-2026-9755'
      }
    ],
    supportTickets: [],
    activityLogs: [],
    internalNotes: []
  },
  {
    id: 'c4',
    customerId: 'BZ-CUS-00128',
    name: 'Priya Mukherjee',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    phone: '+91 98321 65498',
    email: 'priya.mukherjee@home.org',
    gender: 'Female',
    customerType: 'Mess',
    segment: 'expired',
    status: 'Inactive',
    subscriptionStatus: 'Expired',
    joinedDate: '2026-09-15',
    lastOrderDate: '2026-11-14',
    totalOrders: 45,
    messOrdersCount: 45,
    foodOrdersCount: 0,
    totalSpent: 9100,
    avgOrderValue: 202,
    cancelledOrders: 0,
    refundAmount: 0,
    walletBalance: 0,
    dietPreference: 'Pure Homestyle Veg (No Onion / Garlic)',
    addresses: [
      {
        id: 'a5',
        type: 'Home',
        title: 'Sector 4 Residence',
        fullAddress: 'Sector 4, Green Park Enclave, Block C',
        roomOrFlat: 'Flat 12B',
        zone: 'Sector 4 Zone',
        deliveryInstructions: 'Ring doorbell twice. Deliver before 8:30 PM.',
        isDefault: true
      }
    ],
    subscription: {
      planName: 'Family Dinner Plan (4 Dabbas)',
      planType: 'Monthly',
      planPrice: 7200,
      startDate: '2026-10-15',
      expiryDate: '2026-11-15',
      remainingDays: 0,
      remainingMeals: 0,
      mealSchedule: ['Dinner'],
      status: 'expired',
      paymentStatus: 'Paid',
      skipHistory: [],
      pauseHistory: []
    },
    orders: [],
    payments: [],
    supportTickets: [],
    activityLogs: [
      { id: 'l5', timestamp: '2026-11-15 00:00', action: 'Subscription Expired', detail: 'Family Dinner Plan expired; renewal reminder dispatched via WhatsApp', performedBy: 'Cron Service' }
    ],
    internalNotes: [
      { id: 'n2', text: 'Good client; call for special festive discount to renew.', author: 'Admin Incharge', createdAt: '2026-11-16' }
    ]
  },
  {
    id: 'c5',
    customerId: 'BZ-CUS-00129',
    name: 'Amit Verma',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    phone: '+91 98210 98765',
    email: 'amit.verma@bachelorhub.in',
    gender: 'Male',
    customerType: 'Both',
    segment: 'new',
    status: 'Active',
    subscriptionStatus: 'Active',
    joinedDate: '2026-11-20',
    lastOrderDate: '2026-11-26',
    totalOrders: 6,
    messOrdersCount: 4,
    foodOrdersCount: 2,
    totalSpent: 1850,
    avgOrderValue: 308,
    cancelledOrders: 0,
    refundAmount: 0,
    walletBalance: 320,
    dietPreference: 'Non-Veg Friendly (Loves Chicken Masala)',
    addresses: [
      {
        id: 'a6',
        type: 'Home',
        title: 'City Residency PG',
        fullAddress: 'City Centre Residency, 2nd Cross, Near Metro Gate 3',
        roomOrFlat: 'Room 3A',
        zone: 'Metro Corridor',
        deliveryInstructions: 'Call upon gate entry; gate lock opens from phone.',
        isDefault: true
      }
    ],
    subscription: {
      planName: 'Bachelor Dinner Pack (Weekly Trial)',
      planType: 'Weekly',
      planPrice: 950,
      startDate: '2026-11-20',
      expiryDate: '2026-11-27',
      remainingDays: 1,
      remainingMeals: 2,
      mealSchedule: ['Dinner'],
      status: 'active',
      paymentStatus: 'Paid',
      skipHistory: [],
      pauseHistory: []
    },
    orders: [],
    payments: [],
    supportTickets: [],
    activityLogs: [],
    internalNotes: []
  },
  {
    id: 'c6',
    customerId: 'BZ-CUS-00130',
    name: 'Vikram Rajput',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80',
    phone: '+91 98999 11223',
    email: 'vikram.rajput99@gmail.com',
    gender: 'Male',
    customerType: 'Food',
    segment: 'inactive',
    status: 'Blocked',
    subscriptionStatus: 'None',
    joinedDate: '2026-07-10',
    lastOrderDate: '2026-09-01',
    totalOrders: 8,
    messOrdersCount: 0,
    foodOrdersCount: 8,
    totalSpent: 1200,
    avgOrderValue: 150,
    cancelledOrders: 4,
    refundAmount: 300,
    walletBalance: -150,
    dietPreference: 'Standard',
    addresses: [
      {
        id: 'a7',
        type: 'Hostel',
        title: 'Shastri Bhavan',
        fullAddress: 'Shastri Bhavan Hostel, Block B',
        roomOrFlat: 'Room 401',
        zone: 'Campus East',
        deliveryInstructions: 'None',
        isDefault: true
      }
    ],
    orders: [],
    payments: [],
    supportTickets: [
      {
        ticketId: 'TCK-1811',
        category: 'Payment Problem',
        subject: 'COD Refusal at hostel door',
        description: 'Customer refused COD delivery twice after ordering late night.',
        priority: 'High',
        status: 'Closed',
        createdAt: '2026-09-01 23:30',
        assignedStaff: 'Admin Desk',
        adminNotes: 'Account blocked due to repeated fake COD orders. Outstanding ₹150 due.'
      }
    ],
    activityLogs: [
      { id: 'l6', timestamp: '2026-09-02 10:00', action: 'Account Blocked', detail: 'Blocked by Admin due to repeated COD cancellations', performedBy: 'Admin Incharge' }
    ],
    internalNotes: [
      { id: 'n3', text: 'Do not unblock without collecting ₹150 previous COD loss.', author: 'Admin Incharge', createdAt: '2026-09-02' }
    ]
  }
];

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

export default function CustomerManagementSuite() {
  const [customers, setCustomers] = useState<BitezCustomer[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSegmentTab, setActiveSegmentTab] = useState<'all' | 'mess' | 'food' | 'both' | 'new' | 'vip' | 'inactive' | 'expired'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'Active' | 'Inactive' | 'Blocked'>('all');
  const [filterSubscription, setFilterSubscription] = useState<'all' | 'Active' | 'Expired' | 'None'>('all');
  const [filterSpending, setFilterSpending] = useState<'all' | 'high' | 'mid' | 'low'>('all');

  // Modals & Drawers state
  const [selectedCustomer, setSelectedCustomer] = useState<BitezCustomer | null>(null);
  const [profileActiveTab, setProfileActiveTab] = useState<'overview' | 'personal' | 'orders' | 'subscription' | 'payments' | 'addresses' | 'support' | 'activity'>('overview');
  
  const [addCustomerModalOpen, setAddCustomerModalOpen] = useState(false);
  const [editCustomerModalOpen, setEditCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<BitezCustomer | null>(null);

  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [notifTargetCustomer, setNotifTargetCustomer] = useState<BitezCustomer | null>(null);
  const [notifTemplate, setNotifTemplate] = useState<string>('order_confirmed');
  const [notifCustomText, setNotifCustomText] = useState<string>('');
  const [notifChannel, setNotifChannel] = useState<'whatsapp' | 'push' | 'sms' | 'email'>('whatsapp');

  const [walletCreditModalOpen, setWalletCreditModalOpen] = useState(false);
  const [walletTargetCustomer, setWalletTargetCustomer] = useState<BitezCustomer | null>(null);
  const [walletAmount, setWalletAmount] = useState<number>(200);
  const [walletReason, setWalletReason] = useState<string>('Cash received at mess desk');

  const [newNoteText, setNewNoteText] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ─── KPI CALCULATIONS ───────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter(c => c.status === 'Active').length;
    const messSubs = customers.filter(c => c.customerType === 'Mess' || c.customerType === 'Both').length;
    const foodOnly = customers.filter(c => c.customerType === 'Food').length;
    const newToday = 3;
    const newThisMonth = customers.filter(c => c.joinedDate.startsWith('2026-11')).length;
    const inactive = customers.filter(c => c.status === 'Inactive').length;
    const blocked = customers.filter(c => c.status === 'Blocked').length;
    const repeatCount = customers.filter(c => c.totalOrders > 1).length;
    const retentionRate = total > 0 ? Math.round((repeatCount / total) * 100) : 0;

    return {
      total,
      active,
      messSubs,
      foodOnly,
      newToday,
      newThisMonth,
      inactive,
      blocked,
      repeatCount,
      retentionRate
    };
  }, [customers]);

  // ─── FILTERED CUSTOMERS ───────────────────────────────────────────────────
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        c.customerId.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.addresses[0]?.roomOrFlat || '').toLowerCase().includes(q) ||
        (c.addresses[0]?.fullAddress || '').toLowerCase().includes(q);

      if (!matchSearch) return false;

      // Segment Tabs
      if (activeSegmentTab === 'mess' && c.customerType !== 'Mess' && c.customerType !== 'Both') return false;
      if (activeSegmentTab === 'food' && c.customerType !== 'Food') return false;
      if (activeSegmentTab === 'both' && c.customerType !== 'Both') return false;
      if (activeSegmentTab === 'new' && c.segment !== 'new') return false;
      if (activeSegmentTab === 'vip' && c.totalSpent < 5000) return false;
      if (activeSegmentTab === 'inactive' && c.status !== 'Inactive') return false;
      if (activeSegmentTab === 'expired' && c.subscriptionStatus !== 'Expired') return false;

      // Filter Status
      if (filterStatus !== 'all' && c.status !== filterStatus) return false;

      // Filter Subscription
      if (filterSubscription !== 'all' && c.subscriptionStatus !== filterSubscription) return false;

      // Filter Spending
      if (filterSpending === 'high' && c.totalSpent < 5000) return false;
      if (filterSpending === 'mid' && (c.totalSpent < 2000 || c.totalSpent >= 5000)) return false;
      if (filterSpending === 'low' && c.totalSpent >= 2000) return false;

      return true;
    });
  }, [customers, searchQuery, activeSegmentTab, filterStatus, filterSubscription, filterSpending]);

  // ─── ACTIONS ──────────────────────────────────────────────────────────────

  const handleToggleBlock = (c: BitezCustomer) => {
    const newStatus = c.status === 'Blocked' ? 'Active' : 'Blocked';
    setCustomers(prev =>
      prev.map(item => {
        if (item.id === c.id) {
          const newLog: CustomerActivityLog = {
            id: 'l_' + Date.now(),
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            action: newStatus === 'Blocked' ? 'Account Blocked' : 'Account Unblocked',
            detail: `Admin updated customer status to ${newStatus}`,
            performedBy: 'Admin Incharge'
          };
          return {
            ...item,
            status: newStatus,
            activityLogs: [newLog, ...item.activityLogs]
          };
        }
        return item;
      })
    );
    showToast(`Customer ${c.name} is now ${newStatus}`);
    if (selectedCustomer && selectedCustomer.id === c.id) {
      setSelectedCustomer(prev => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleCreditWallet = () => {
    if (!walletTargetCustomer || walletAmount <= 0) return;
    const amt = Number(walletAmount);
    setCustomers(prev =>
      prev.map(item => {
        if (item.id === walletTargetCustomer.id) {
          const newPayment: CustomerPayment = {
            txnId: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
            gatewayRef: 'MANUAL_CREDIT_ADMIN',
            type: 'Wallet Topup',
            amount: amt,
            method: 'Admin Manual Credit',
            status: 'Success',
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            invoiceNo: 'INV-' + Date.now().toString().slice(-6)
          };
          const newLog: CustomerActivityLog = {
            id: 'l_' + Date.now(),
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            action: 'Wallet Credited',
            detail: `₹${amt} credited. Reason: ${walletReason}`,
            performedBy: 'Admin Desk'
          };
          return {
            ...item,
            walletBalance: item.walletBalance + amt,
            payments: [newPayment, ...item.payments],
            activityLogs: [newLog, ...item.activityLogs]
          };
        }
        return item;
      })
    );
    showToast(`₹${amt} credited to ${walletTargetCustomer.name}'s wallet!`);
    setWalletCreditModalOpen(false);
  };

  const handleAddNote = (customerId: string) => {
    if (!newNoteText.trim()) return;
    const noteObj: CustomerInternalNote = {
      id: 'n_' + Date.now(),
      text: newNoteText.trim(),
      author: 'Admin Desk',
      createdAt: new Date().toISOString().substring(0, 10)
    };
    setCustomers(prev =>
      prev.map(item => {
        if (item.id === customerId) {
          return {
            ...item,
            internalNotes: [noteObj, ...item.internalNotes]
          };
        }
        return item;
      })
    );
    if (selectedCustomer && selectedCustomer.id === customerId) {
      setSelectedCustomer(prev => prev ? { ...prev, internalNotes: [noteObj, ...prev.internalNotes] } : null);
    }
    setNewNoteText('');
    showToast('Internal note saved.');
  };

  const handleExportCSV = () => {
    const headers = ['Customer ID', 'Name', 'Phone', 'Email', 'Type', 'Status', 'Subscription', 'Orders', 'Total Spent', 'Wallet', 'Joined Date'];
    const rows = filteredCustomers.map(c => [
      c.customerId,
      `"${c.name}"`,
      c.phone,
      c.email,
      c.customerType,
      c.status,
      c.subscriptionStatus,
      c.totalOrders,
      c.totalSpent,
      c.walletBalance,
      c.joinedDate
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BITEZ_Customers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Customer CSV exported successfully.');
  };

  // Notification Templates
  const NOTIFICATION_TEMPLATES: Record<string, string> = {
    order_confirmed: 'Your BITEZ meal order has been confirmed and is being freshly prepared in our campus kitchen!',
    subscription_expiring: 'Your BITEZ daily tiffin subscription expires in 3 days. Renew now to enjoy uninterrupted hot meals.',
    next_meal_scheduled: 'Your next meal (Lunch Thali) is scheduled for delivery today between 12:30 PM - 01:30 PM.',
    out_for_delivery: 'Your hot tiffin is out for delivery with our rider partner. Keep your phone handy for gate drop.',
    payment_successful: 'Thank you! Your payment to BITEZ dining was successfully processed. Invoice is available in your profile.'
  };

  const handleSendNotification = () => {
    if (!notifTargetCustomer) return;
    const finalMsg = notifCustomText.trim() || NOTIFICATION_TEMPLATES[notifTemplate] || 'Message from BITEZ Admin';

    if (notifChannel === 'whatsapp') {
      const cleanPhone = notifTargetCustomer.phone.replace(/[^0-9]/g, '');
      const fullPhone = cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;
      const url = `https://wa.me/${fullPhone}?text=${encodeURIComponent(finalMsg)}`;
      window.open(url, '_blank');
      showToast('Opening WhatsApp with pre-filled notification...');
    } else {
      showToast(`Notification dispatched via ${notifChannel.toUpperCase()} to ${notifTargetCustomer.name}`);
    }
    setNotificationModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs shadow-2xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          1. CUSTOMER OVERVIEW DASHBOARD (KPIS)
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="space-y-3">
        {/* Top 4 Primary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Customers</span>
              <div className="w-8 h-8 rounded-xl bg-red-50 text-[#B91C1C] flex items-center justify-center">
                <Users size={16} />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900">{stats.total.toLocaleString()}</p>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <span className="text-emerald-600 font-bold">+{stats.newToday} today</span> • Registered users
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Customers</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheck size={16} />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700">{stats.active.toLocaleString()}</p>
            <p className="text-[11px] text-emerald-600 mt-1 font-medium">
              {Math.round((stats.active / stats.total) * 100 || 0)}% of total customer base
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Mess Subscribers</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Utensils size={16} />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-blue-700">{stats.messSubs.toLocaleString()}</p>
            <p className="text-[11px] text-slate-500 mt-1">Daily tiffin pass holders</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Food Only Customers</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <ShoppingBag size={16} />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-black text-amber-700">{stats.foodOnly.toLocaleString()}</p>
            <p className="text-[11px] text-slate-500 mt-1">Instant delivery / On-demand</p>
          </div>
        </div>

        {/* Secondary Micro-Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-slate-50/80 p-3 rounded-2xl border border-slate-200/80 text-xs">
          <div className="px-3 py-1.5 border-r border-slate-200/70 last:border-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase">New Today</p>
            <p className="text-sm font-black text-slate-800 mt-0.5">+{stats.newToday}</p>
          </div>
          <div className="px-3 py-1.5 border-r border-slate-200/70 last:border-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase">New This Month</p>
            <p className="text-sm font-black text-slate-800 mt-0.5">+{stats.newThisMonth}</p>
          </div>
          <div className="px-3 py-1.5 border-r border-slate-200/70 last:border-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Inactive</p>
            <p className="text-sm font-black text-slate-600 mt-0.5">{stats.inactive}</p>
          </div>
          <div className="px-3 py-1.5 border-r border-slate-200/70 last:border-0">
            <p className="text-[10px] font-bold text-rose-500 uppercase">Blocked</p>
            <p className="text-sm font-black text-rose-600 mt-0.5">{stats.blocked}</p>
          </div>
          <div className="px-3 py-1.5 border-r border-slate-200/70 last:border-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Repeat Customers</p>
            <p className="text-sm font-black text-emerald-700 mt-0.5">{stats.repeatCount}</p>
          </div>
          <div className="px-3 py-1.5 last:border-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Retention Rate</p>
            <p className="text-sm font-black text-emerald-700 mt-0.5">{stats.retentionRate}%</p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          2. CUSTOMER LIST MANAGEMENT & CONTROLS
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200">
                CRM Directory
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-slate-500">{filteredCustomers.length} displayed</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">Customer List Management</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition"
              title="Download customer list as CSV"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setAddCustomerModalOpen(true)}
              className="px-4 py-1.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition"
            >
              <Plus size={14} />
              <span>+ Add Customer</span>
            </button>
          </div>
        </div>

        {/* ── Segment Filter Pills ── */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
          {[
            { key: 'all', label: 'All Customers', count: customers.length },
            { key: 'mess', label: 'Mess Subscribers', count: customers.filter(c => c.customerType === 'Mess' || c.customerType === 'Both').length },
            { key: 'food', label: 'Food Only', count: customers.filter(c => c.customerType === 'Food').length },
            { key: 'both', label: 'Both Services', count: customers.filter(c => c.customerType === 'Both').length },
            { key: 'new', label: 'New Registered', count: customers.filter(c => c.segment === 'new').length },
            { key: 'vip', label: 'VIP (>₹5k)', count: customers.filter(c => c.totalSpent >= 5000).length },
            { key: 'expired', label: 'Expired Plan', count: customers.filter(c => c.subscriptionStatus === 'Expired').length },
            { key: 'inactive', label: 'Inactive / Blocked', count: customers.filter(c => c.status !== 'Active').length }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveSegmentTab(tab.key as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                activeSegmentTab === tab.key
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                activeSegmentTab === tab.key ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Search & Dropdown Filters Bar ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative sm:col-span-2">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by Name, Phone, Email, Customer ID..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C] focus:bg-white transition"
            />
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C] cursor-pointer"
            >
              <option value="all">Status: All</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>

          <div>
            <select
              value={filterSubscription}
              onChange={e => setFilterSubscription(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C] cursor-pointer"
            >
              <option value="all">Subscription: All</option>
              <option value="Active">Active Plan</option>
              <option value="Expired">Expired</option>
              <option value="None">No Plan (Guest)</option>
            </select>
          </div>

          <div>
            <select
              value={filterSpending}
              onChange={e => setFilterSpending(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C] cursor-pointer"
            >
              <option value="all">Spending: All</option>
              <option value="high">VIP (&gt; ₹5,000)</option>
              <option value="mid">Mid (₹2k - ₹5k)</option>
              <option value="low">Starter (&lt; ₹2k)</option>
            </select>
          </div>
        </div>

        {/* ── CUSTOMERS TABLE ── */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 text-slate-500 uppercase text-[10px] font-black tracking-wider border-b border-slate-200/80">
              <tr>
                <th className="py-3 px-3.5">Customer ID</th>
                <th className="py-3 px-3.5">Customer</th>
                <th className="py-3 px-3.5">Contact</th>
                <th className="py-3 px-3.5">Type</th>
                <th className="py-3 px-3.5">Orders</th>
                <th className="py-3 px-3.5">Subscription</th>
                <th className="py-3 px-3.5">Total Spent</th>
                <th className="py-3 px-3.5">Joined</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <Users size={32} className="mx-auto text-slate-300 mb-2" />
                    <p className="font-bold text-slate-600 text-sm">No customers found</p>
                    <p className="text-xs text-slate-400 mt-0.5">Try adjusting your search keywords or clearing filters.</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(customer => {
                  const cleanPhone = customer.phone.replace(/[^0-9]/g, '');

                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/80 transition group">
                      {/* Customer ID */}
                      <td className="py-3 px-3.5 font-mono font-black text-slate-700">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] text-slate-800">
                          {customer.customerId}
                        </span>
                      </td>

                      {/* Customer Name & Avatar */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2.5">
                          {customer.avatar ? (
                            <img
                              src={customer.avatar}
                              alt={customer.name}
                              className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-slate-200"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#991B1B] via-[#B91C1C] to-red-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                              {customer.name.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                              <span>{customer.name}</span>
                              {customer.totalSpent >= 5000 && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-1 rounded flex items-center gap-0.5">
                                  <Sparkles size={8} /> VIP
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">{customer.dietPreference}</p>
                          </div>
                        </div>
                      </td>

                      {/* Phone & Email */}
                      <td className="py-3 px-3.5">
                        <p className="font-semibold text-slate-800 text-[11px]">{customer.phone}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[130px]">{customer.email}</p>
                      </td>

                      {/* Customer Type */}
                      <td className="py-3 px-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-md font-black text-[10px] uppercase tracking-wider ${
                            customer.customerType === 'Both'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : customer.customerType === 'Mess'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {customer.customerType}
                        </span>
                      </td>

                      {/* Orders Count */}
                      <td className="py-3 px-3.5 font-bold text-slate-800">
                        <span>{customer.totalOrders}</span>
                        <span className="text-[10px] text-slate-400 block font-normal">
                          {customer.messOrdersCount}m / {customer.foodOrdersCount}f
                        </span>
                      </td>

                      {/* Subscription Status */}
                      <td className="py-3 px-3.5">
                        {customer.subscriptionStatus === 'Active' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 size={10} className="text-emerald-600" />
                            <span>Active</span>
                          </span>
                        ) : customer.subscriptionStatus === 'Expired' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <Clock size={10} />
                            <span>Expired</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-medium">None (Guest)</span>
                        )}
                      </td>

                      {/* Total Spent */}
                      <td className="py-3 px-3.5 font-black text-slate-900">
                        ₹{customer.totalSpent.toLocaleString('en-IN')}
                      </td>

                      {/* Joined Date */}
                      <td className="py-3 px-3.5 text-slate-500 font-medium text-[11px]">
                        {customer.joinedDate}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            customer.status === 'Active'
                              ? 'bg-emerald-100/70 text-emerald-800'
                              : customer.status === 'Blocked'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {customer.status === 'Blocked' && <Lock size={9} />}
                          {customer.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* View Profile */}
                          <button
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setProfileActiveTab('overview');
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                            title="View full customer profile"
                          >
                            <Eye size={13} />
                          </button>

                          {/* Quick Notify */}
                          <button
                            onClick={() => {
                              setNotifTargetCustomer(customer);
                              setNotificationModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                            title="Send WhatsApp or Push notification"
                          >
                            <MessageCircle size={13} />
                          </button>

                          {/* Wallet Credit */}
                          <button
                            onClick={() => {
                              setWalletTargetCustomer(customer);
                              setWalletCreditModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            title="Credit wallet balance"
                          >
                            <Wallet size={13} />
                          </button>

                          {/* Edit Details */}
                          <button
                            onClick={() => {
                              setEditingCustomer(customer);
                              setEditCustomerModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                            title="Edit customer details"
                          >
                            <Edit size={13} />
                          </button>

                          {/* Block / Unblock */}
                          <button
                            onClick={() => handleToggleBlock(customer)}
                            className={`p-1.5 rounded-lg transition cursor-pointer ${
                              customer.status === 'Blocked'
                                ? 'text-rose-600 hover:bg-rose-50'
                                : 'text-slate-400 hover:text-rose-600 hover:bg-slate-100'
                            }`}
                            title={customer.status === 'Blocked' ? 'Unblock customer account' : 'Block account'}
                          >
                            {customer.status === 'Blocked' ? <Unlock size={13} /> : <Lock size={13} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          3. CUSTOMER PROFILE — DETAILED VIEW (8-TAB DRAWER MODAL)
      ══════════════════════════════════════════════════════════════════════ */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full my-6 flex flex-col max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200/80 bg-slate-50/70 shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                {selectedCustomer.avatar ? (
                  <img
                    src={selectedCustomer.avatar}
                    alt={selectedCustomer.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-xs"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#991B1B] via-[#B91C1C] to-red-600 text-white font-black text-lg flex items-center justify-center shadow-xs">
                    {selectedCustomer.name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900">{selectedCustomer.name}</h3>
                    <span className="font-mono text-[10px] font-bold bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded">
                      {selectedCustomer.customerId}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                        selectedCustomer.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedCustomer.status === 'Blocked'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {selectedCustomer.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedCustomer.phone} • {selectedCustomer.email}
                  </p>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <a
                  href={`https://wa.me/${selectedCustomer.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs"
                >
                  <MessageCircle size={12} /> WhatsApp
                </a>
                <a
                  href={`tel:${selectedCustomer.phone}`}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs"
                >
                  <Phone size={12} /> Call
                </a>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer transition"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* 8 Profile Tabs Bar */}
            <div className="px-5 border-b border-slate-200 bg-white shrink-0 flex items-center gap-1 overflow-x-auto scrollbar-none">
              {[
                { key: 'overview', label: 'Overview' },
                { key: 'personal', label: 'Personal Details' },
                { key: 'orders', label: `Orders (${selectedCustomer.orders.length})` },
                { key: 'subscription', label: 'Subscription' },
                { key: 'payments', label: `Payments (${selectedCustomer.payments.length})` },
                { key: 'addresses', label: `Addresses (${selectedCustomer.addresses.length})` },
                { key: 'support', label: `Support (${selectedCustomer.supportTickets.length})` },
                { key: 'activity', label: 'Activity Log' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setProfileActiveTab(tab.key as any)}
                  className={`py-3 px-3 text-xs font-bold border-b-2 transition shrink-0 cursor-pointer ${
                    profileActiveTab === tab.key
                      ? 'border-[#B91C1C] text-[#B91C1C]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body / Tab Content (Scrollable) */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {/* TAB 1: OVERVIEW */}
              {profileActiveTab === 'overview' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Total Orders</p>
                      <p className="text-xl font-black text-slate-900 mt-0.5">{selectedCustomer.totalOrders}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Total Spent</p>
                      <p className="text-xl font-black text-slate-900 mt-0.5">₹{selectedCustomer.totalSpent.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Mess Plan</p>
                      <p className="text-sm font-black text-emerald-700 mt-1">
                        {selectedCustomer.subscription?.planName ? 'Active' : 'No Active Plan'}
                      </p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Wallet Balance</p>
                      <p className="text-xl font-black text-slate-900 mt-0.5">₹{selectedCustomer.walletBalance}</p>
                    </div>
                  </div>

                  {/* Active Plan Snapshot */}
                  {selectedCustomer.subscription && (
                    <div className="p-4 bg-red-50/70 border border-red-200 rounded-2xl">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-black uppercase text-[#991B1B] bg-red-100 px-2 py-0.5 rounded">
                            Active Subscription
                          </span>
                          <h4 className="text-sm font-black text-slate-900 mt-1">{selectedCustomer.subscription.planName}</h4>
                          <p className="text-slate-600 mt-0.5">
                            Valid until {selectedCustomer.subscription.expiryDate} • {selectedCustomer.subscription.remainingDays} days remaining
                          </p>
                        </div>
                        <span className="text-base font-black text-orange-900">
                          ₹{selectedCustomer.subscription.planPrice}/mo
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Primary Address */}
                  {selectedCustomer.addresses[0] && (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                      <p className="font-bold text-slate-700 flex items-center gap-1.5">
                        <MapPin size={13} className="text-[#B91C1C]" />
                        <span>Default Address: {selectedCustomer.addresses[0].title}</span>
                      </p>
                      <p className="text-slate-600">{selectedCustomer.addresses[0].fullAddress}</p>
                      <p className="text-slate-500 font-semibold">Room/Flat: {selectedCustomer.addresses[0].roomOrFlat} • Zone: {selectedCustomer.addresses[0].zone}</p>
                      {selectedCustomer.addresses[0].deliveryInstructions && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200 mt-1">
                          Instruction: {selectedCustomer.addresses[0].deliveryInstructions}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PERSONAL DETAILS */}
              {profileActiveTab === 'personal' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Customer ID</span>
                      <p className="font-mono font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.customerId}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Full Name</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.name}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Mobile Number</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.phone}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Email Address</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.email}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Gender</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.gender || 'Not specified'}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Registration Date</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.joinedDate}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Diet Preference</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.dietPreference}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Account Status</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{selectedCustomer.status}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCustomer(selectedCustomer);
                        setEditCustomerModalOpen(true);
                      }}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition"
                    >
                      <Edit size={13} />
                      <span>Edit Customer Profile</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: ORDERS */}
              {profileActiveTab === 'orders' && (
                <div className="space-y-3">
                  <h4 className="font-black text-slate-900">Food & Tiffin Order History</h4>
                  {selectedCustomer.orders.length === 0 ? (
                    <p className="text-slate-400 italic py-6 text-center">No orders logged yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                      {selectedCustomer.orders.map(ord => (
                        <div key={ord.orderId} className="p-3.5 bg-white hover:bg-slate-50/70 transition flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900">{ord.orderId}</span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-500 font-medium">{ord.orderDate}</span>
                              <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-bold">{ord.paymentMethod}</span>
                            </div>
                            <p className="text-slate-700 font-semibold mt-1">
                              {ord.foodItems.map(i => `${i.name} (x${i.qty})`).join(', ')}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Mode: {ord.deliveryMode} • Rider: {ord.assignedRider}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-black text-slate-900 text-sm">₹{ord.amount}</p>
                            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {ord.orderStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SUBSCRIPTION */}
              {profileActiveTab === 'subscription' && (
                <div className="space-y-4">
                  {selectedCustomer.subscription ? (
                    <>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Plan</span>
                          <p className="font-bold text-slate-900 mt-0.5">{selectedCustomer.subscription.planName}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Price</span>
                          <p className="font-bold text-slate-900 mt-0.5">₹{selectedCustomer.subscription.planPrice}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Remaining Days</span>
                          <p className="font-bold text-emerald-700 mt-0.5">{selectedCustomer.subscription.remainingDays} Days</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Remaining Meals</span>
                          <p className="font-bold text-slate-900 mt-0.5">{selectedCustomer.subscription.remainingMeals} Meals</p>
                        </div>
                      </div>

                      <div className="p-4 border border-slate-200 rounded-2xl space-y-2">
                        <p className="font-bold text-slate-800">Meal Schedule & Slots</p>
                        <div className="flex gap-2">
                          {selectedCustomer.subscription.mealSchedule.map(slot => (
                            <span key={slot} className="px-2.5 py-1 bg-red-100 text-[#7f1d1d] rounded-lg font-black text-xs">
                              🍱 {slot}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Skips & Pauses */}
                      <div className="border border-slate-200 rounded-2xl p-4 space-y-2">
                        <p className="font-bold text-slate-800">Skip History ({selectedCustomer.subscription.skipHistory.length})</p>
                        {selectedCustomer.subscription.skipHistory.length === 0 ? (
                          <p className="text-slate-400 italic">No skips recorded.</p>
                        ) : (
                          <div className="space-y-1">
                            {selectedCustomer.subscription.skipHistory.map((s, idx) => (
                              <div key={idx} className="flex justify-between items-center bg-slate-50 p-2 rounded-xl text-[11px]">
                                <span>{s.date} ({s.meal}) — {s.reason}</span>
                                <span className="font-bold text-emerald-600">+₹{s.creditAdded} credited</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-500">
                      <Utensils size={28} className="mx-auto text-slate-300 mb-2" />
                      <p className="font-bold text-slate-700">No active meal subscription</p>
                      <p className="text-xs text-slate-400 mt-0.5">This customer is currently ordering on-demand (guest pass).</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: PAYMENTS */}
              {profileActiveTab === 'payments' && (
                <div className="space-y-3">
                  <h4 className="font-black text-slate-900">Financial Ledger & Invoices</h4>
                  {selectedCustomer.payments.length === 0 ? (
                    <p className="text-slate-400 italic py-6 text-center">No payment transactions recorded.</p>
                  ) : (
                    <div className="border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                      {selectedCustomer.payments.map(p => (
                        <div key={p.txnId} className="p-3.5 bg-white flex justify-between items-center">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900">{p.txnId}</span>
                              <span className="text-slate-400">•</span>
                              <span className="text-[11px] text-slate-500 font-medium">{p.date}</span>
                            </div>
                            <p className="text-slate-600 font-semibold mt-0.5">{p.type} via {p.method}</p>
                            <p className="text-[10px] text-slate-400">Gateway Ref: {p.gatewayRef} • Inv: {p.invoiceNo}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-slate-900 text-sm">₹{p.amount}</p>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.2 rounded">
                              {p.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: ADDRESSES */}
              {profileActiveTab === 'addresses' && (
                <div className="space-y-3">
                  <h4 className="font-black text-slate-900">Saved Addresses & Drop Instructions</h4>
                  <div className="space-y-2">
                    {selectedCustomer.addresses.map(a => (
                      <div key={a.id} className="p-4 border border-slate-200 rounded-2xl bg-white space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-black text-slate-900 flex items-center gap-1.5">
                            <MapPin size={13} className="text-[#B91C1C]" />
                            {a.title}
                          </span>
                          {a.isDefault && (
                            <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600">{a.fullAddress}</p>
                        <p className="text-slate-500 font-semibold">Room/Flat: {a.roomOrFlat} • Zone: {a.zone}</p>
                        {a.deliveryInstructions && (
                          <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200 mt-1">
                            Note: {a.deliveryInstructions}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: SUPPORT */}
              {profileActiveTab === 'support' && (
                <div className="space-y-3">
                  <h4 className="font-black text-slate-900">Support Tickets & Complaints</h4>
                  {selectedCustomer.supportTickets.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-400">
                      <ShieldCheck size={28} className="mx-auto text-emerald-500 mb-2" />
                      <p className="font-bold text-slate-700">No complaints or open tickets</p>
                      <p className="text-xs text-slate-400 mt-0.5">Customer has an excellent track record with zero active disputes.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedCustomer.supportTickets.map(t => (
                        <div key={t.ticketId} className="p-4 border border-slate-200 rounded-2xl bg-white space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-bold text-slate-800">{t.ticketId} — {t.subject}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              {t.status}
                            </span>
                          </div>
                          <p className="text-slate-600">{t.description}</p>
                          {t.adminNotes && (
                            <p className="text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200 mt-1 font-medium">
                              <strong>Admin Note:</strong> {t.adminNotes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: ACTIVITY LOG & INTERNAL NOTES */}
              {profileActiveTab === 'activity' && (
                <div className="space-y-5">
                  {/* Internal Notes */}
                  <div className="space-y-2">
                    <h4 className="font-black text-slate-900">Staff Internal Notes (Confidential)</h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newNoteText}
                        onChange={e => setNewNoteText(e.target.value)}
                        placeholder="Add internal note (e.g. prefers low chili, verified hostel id)..."
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C]"
                      />
                      <button
                        onClick={() => handleAddNote(selectedCustomer.id)}
                        className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition cursor-pointer"
                      >
                        Add Note
                      </button>
                    </div>

                    <div className="space-y-1.5 pt-2">
                      {selectedCustomer.internalNotes.length === 0 ? (
                        <p className="text-slate-400 italic text-[11px]">No internal notes yet.</p>
                      ) : (
                        selectedCustomer.internalNotes.map(n => (
                          <div key={n.id} className="p-2.5 bg-amber-50/60 border border-amber-200 rounded-xl">
                            <p className="text-slate-800 font-semibold">{n.text}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{n.author} • {n.createdAt}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Audit Trail */}
                  <div className="space-y-2 pt-3 border-t border-slate-200">
                    <h4 className="font-black text-slate-900">System Activity & Audit Log</h4>
                    {selectedCustomer.activityLogs.length === 0 ? (
                      <p className="text-slate-400 italic text-[11px]">No recent audit logs.</p>
                    ) : (
                      <div className="space-y-1">
                        {selectedCustomer.activityLogs.map(l => (
                          <div key={l.id} className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-[11px]">
                            <div>
                              <span className="font-bold text-slate-800">{l.action}: </span>
                              <span className="text-slate-600">{l.detail}</span>
                            </div>
                            <span className="text-slate-400 text-[10px] shrink-0 font-mono">{l.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          4. NOTIFICATION & WHATSAPP MODAL
      ══════════════════════════════════════════════════════════════════════ */}
      {notificationModalOpen && notifTargetCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900">Send Notification to Customer</h3>
                <p className="text-xs text-slate-400">{notifTargetCustomer.name} ({notifTargetCustomer.phone})</p>
              </div>
              <button
                onClick={() => setNotificationModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Channel Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Channel</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
                  { id: 'push', label: 'Push App', icon: Bell },
                  { id: 'sms', label: 'SMS', icon: MessageSquare },
                  { id: 'email', label: 'Email', icon: Mail }
                ].map(ch => {
                  const Icon = ch.icon;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setNotifChannel(ch.id as any)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition ${
                        notifChannel === ch.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon size={16} />
                      <span className="text-[10px]">{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Template Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pre-built Business Template</label>
              <select
                value={notifTemplate}
                onChange={e => {
                  setNotifTemplate(e.target.value);
                  setNotifCustomText(NOTIFICATION_TEMPLATES[e.target.value] || '');
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C]"
              >
                <option value="order_confirmed">Your order has been confirmed</option>
                <option value="subscription_expiring">Your subscription expires soon</option>
                <option value="next_meal_scheduled">Your next meal is scheduled</option>
                <option value="out_for_delivery">Your order is out for delivery</option>
                <option value="payment_successful">Your payment was successful</option>
              </select>
            </div>

            {/* Custom Message preview / edit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Message Preview</label>
              <textarea
                rows={3}
                value={notifCustomText || NOTIFICATION_TEMPLATES[notifTemplate]}
                onChange={e => setNotifCustomText(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#B91C1C]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNotificationModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendNotification}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Send size={13} />
                <span>Dispatch Notification</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          5. WALLET CREDIT MODAL
      ══════════════════════════════════════════════════════════════════════ */}
      {walletCreditModalOpen && walletTargetCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900">+Credit Wallet Balance</h3>
                <p className="text-xs text-slate-400">{walletTargetCustomer.name}</p>
              </div>
              <button onClick={() => setWalletCreditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1">Current Balance</p>
              <p className="text-2xl font-black text-slate-900">₹{walletTargetCustomer.walletBalance}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Credit Amount (₹)</label>
              <input
                type="number"
                min="10"
                step="50"
                value={walletAmount}
                onChange={e => setWalletAmount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-base font-black text-emerald-700 focus:outline-none focus:border-[#B91C1C]"
              />
              <div className="flex gap-2 mt-2">
                {[100, 200, 500, 1000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setWalletAmount(val)}
                    className="flex-1 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                  >
                    +₹{val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason / Reference</label>
              <input
                type="text"
                value={walletReason}
                onChange={e => setWalletReason(e.target.value)}
                placeholder="e.g. Cash collected at mess desk"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#B91C1C]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setWalletCreditModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreditWallet}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Wallet size={13} />
                <span>Credit Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          6. ADD NEW CUSTOMER MODAL
      ══════════════════════════════════════════════════════════════════════ */}
      {addCustomerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 my-8">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">+ Register New Customer</h3>
              <button onClick={() => setAddCustomerModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newCus: BitezCustomer = {
                  id: 'c_' + Date.now(),
                  customerId: 'BZ-CUS-' + Math.floor(10000 + Math.random() * 90000),
                  name: String(formData.get('name')),
                  phone: String(formData.get('phone')),
                  email: String(formData.get('email')),
                  gender: (formData.get('gender') as any) || 'Male',
                  customerType: (formData.get('customerType') as any) || 'Both',
                  segment: 'new',
                  status: 'Active',
                  subscriptionStatus: formData.get('plan') ? 'Active' : 'None',
                  joinedDate: new Date().toISOString().substring(0, 10),
                  lastOrderDate: new Date().toISOString().substring(0, 10),
                  totalOrders: 0,
                  messOrdersCount: 0,
                  foodOrdersCount: 0,
                  totalSpent: 0,
                  avgOrderValue: 0,
                  cancelledOrders: 0,
                  refundAmount: 0,
                  walletBalance: Number(formData.get('walletBalance')) || 0,
                  dietPreference: String(formData.get('dietPreference')) || 'Standard Homestyle',
                  addresses: [
                    {
                      id: 'a_' + Date.now(),
                      type: 'Hostel',
                      title: 'Primary Address',
                      fullAddress: String(formData.get('address')),
                      roomOrFlat: String(formData.get('room')),
                      zone: 'Campus North',
                      deliveryInstructions: 'Deliver to student desk.',
                      isDefault: true
                    }
                  ],
                  orders: [],
                  payments: [],
                  supportTickets: [],
                  activityLogs: [
                    { id: 'l_' + Date.now(), timestamp: new Date().toISOString().slice(0, 16), action: 'Account Created', detail: 'Customer registered by Admin', performedBy: 'Admin Incharge' }
                  ],
                  internalNotes: []
                };

                setCustomers(prev => [newCus, ...prev]);
                setAddCustomerModalOpen(false);
                showToast(`Customer ${newCus.name} registered successfully!`);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input required name="name" type="text" placeholder="e.g. Vikram Sharma" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input required name="phone" type="text" placeholder="+91 98765 00000" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input required name="email" type="email" placeholder="student@college.edu" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Customer Service Type</label>
                  <select name="customerType" className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    <option value="Both">Both (Mess + Instant Food)</option>
                    <option value="Mess">Mess Only</option>
                    <option value="Food">Instant Food Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Delivery Address *</label>
                <input required name="address" type="text" placeholder="Hostel/PG/Society Name" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Room / Flat Number *</label>
                  <input required name="room" type="text" placeholder="Room 204" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Wallet Credit (₹)</label>
                  <input name="walletBalance" type="number" defaultValue="0" min="0" className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold text-emerald-700" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Diet Style</label>
                <select name="dietPreference" className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                  <option value="Standard Homestyle">Standard Homestyle</option>
                  <option value="Low Oil / Healthy Veg">Low Oil / Healthy Veg</option>
                  <option value="Pure Homestyle (No Onion Garlic)">Pure Homestyle (No Onion Garlic)</option>
                  <option value="Non-Veg Friendly">Non-Veg Friendly</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setAddCustomerModalOpen(false)} className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold rounded-xl shadow cursor-pointer">
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          7. EDIT CUSTOMER DETAILS MODAL
      ══════════════════════════════════════════════════════════════════════ */}
      {editCustomerModalOpen && editingCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 my-8">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900">Edit Customer Details</h3>
                <p className="text-xs text-slate-400">{editingCustomer.customerId} • {editingCustomer.name}</p>
              </div>
              <button onClick={() => setEditCustomerModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const updatedName = String(formData.get('name'));
                const updatedPhone = String(formData.get('phone'));
                const updatedEmail = String(formData.get('email'));
                const updatedStatus = (formData.get('status') as any) || editingCustomer.status;
                const updatedType = (formData.get('customerType') as any) || editingCustomer.customerType;
                const updatedDiet = String(formData.get('dietPreference')) || editingCustomer.dietPreference;
                const updatedAddress = String(formData.get('address')) || editingCustomer.addresses[0]?.fullAddress || '';
                const updatedRoom = String(formData.get('room')) || editingCustomer.addresses[0]?.roomOrFlat || '';

                const updatedAddresses = editingCustomer.addresses.length > 0 ? [
                  {
                    ...editingCustomer.addresses[0],
                    fullAddress: updatedAddress,
                    roomOrFlat: updatedRoom
                  },
                  ...editingCustomer.addresses.slice(1)
                ] : [
                  {
                    id: 'a_' + Date.now(),
                    type: 'Hostel' as const,
                    title: 'Primary Address',
                    fullAddress: updatedAddress,
                    roomOrFlat: updatedRoom,
                    zone: 'Campus North',
                    deliveryInstructions: 'Deliver to student desk.',
                    isDefault: true
                  }
                ];

                const newLog: CustomerActivityLog = {
                  id: 'l_' + Date.now(),
                  timestamp: new Date().toISOString().slice(0, 16),
                  action: 'Profile Updated',
                  detail: 'Admin modified contact or address details',
                  performedBy: 'Admin Desk'
                };

                const updatedCustomer: BitezCustomer = {
                  ...editingCustomer,
                  name: updatedName,
                  phone: updatedPhone,
                  email: updatedEmail,
                  status: updatedStatus,
                  customerType: updatedType,
                  dietPreference: updatedDiet,
                  addresses: updatedAddresses,
                  activityLogs: [newLog, ...editingCustomer.activityLogs]
                };

                setCustomers(prev => prev.map(c => c.id === editingCustomer.id ? updatedCustomer : c));
                if (selectedCustomer && selectedCustomer.id === editingCustomer.id) {
                  setSelectedCustomer(updatedCustomer);
                }
                setEditCustomerModalOpen(false);
                showToast(`Customer ${updatedName} updated successfully!`);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input required name="name" type="text" defaultValue={editingCustomer.name} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input required name="phone" type="text" defaultValue={editingCustomer.phone} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input required name="email" type="email" defaultValue={editingCustomer.email} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Customer Service Type</label>
                  <select name="customerType" defaultValue={editingCustomer.customerType} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    <option value="Both">Both (Mess + Instant Food)</option>
                    <option value="Mess">Mess Only</option>
                    <option value="Food">Instant Food Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Account Status</label>
                  <select name="status" defaultValue={editingCustomer.status} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Diet Style</label>
                  <select name="dietPreference" defaultValue={editingCustomer.dietPreference} className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    <option value="Standard Homestyle">Standard Homestyle</option>
                    <option value="Low Oil / Healthy Veg">Low Oil / Healthy Veg</option>
                    <option value="Pure Homestyle (No Onion Garlic)">Pure Homestyle (No Onion Garlic)</option>
                    <option value="Non-Veg Friendly">Non-Veg Friendly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Delivery Address *</label>
                <input required name="address" type="text" defaultValue={editingCustomer.addresses[0]?.fullAddress || ''} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Room / Flat Number *</label>
                <input required name="room" type="text" defaultValue={editingCustomer.addresses[0]?.roomOrFlat || ''} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to remove customer ${editingCustomer.name}?`)) {
                      setCustomers(prev => prev.filter(c => c.id !== editingCustomer.id));
                      if (selectedCustomer?.id === editingCustomer.id) setSelectedCustomer(null);
                      setEditCustomerModalOpen(false);
                      showToast(`Customer ${editingCustomer.name} removed.`);
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>Delete Customer</span>
                </button>

                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditCustomerModalOpen(false)} className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold rounded-xl shadow cursor-pointer">
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
