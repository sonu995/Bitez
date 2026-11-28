import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  Clock,
  TrendingUp,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  Download,
  RefreshCw,
  Edit,
  Trash2,
  Copy,
  FileText,
  Sparkles,
  Send,
  ShieldCheck,
  Utensils,
  RotateCcw,
  DollarSign,
  CreditCard,
  ArrowRight,
  Check,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ChevronDown,
  Layers,
  Archive,
  Eye,
  AlertTriangle,
  History,
  Lock,
  Pause,
  Play
} from 'lucide-react';

interface Subscriber {
  _id?: string;
  id?: string;
  userId?: {
    _id?: string;
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    walletBalance?: number;
  };
  planId?: {
    _id?: string;
    id?: string;
    name?: string;
    monthlyPrice?: number;
    mealsPerDay?: number;
    description?: string;
    features?: string[];
  };
  planSnapshot?: {
    name?: string;
    monthlyPrice?: number;
    mealsPerDay?: number;
    mealType?: string;
    features?: string[];
  };
  billingCycle?: string;
  startDate?: string;
  endDate?: string;
  status?: 'active' | 'paused' | 'expired' | 'cancelled' | 'replaced';
  remainingMeals?: number;
  totalMeals?: number;
  amountPaid?: number;
  hostelAddress?: string;
  room?: string;
  zoneCode?: string;
  dietPreference?: string;
  mealType?: string;
  extensionHistory?: any[];
  renewalHistory?: any[];
  mealLedger?: any[];
  skipHistory?: any[];
  pausedAt?: string;
  createdAt?: string;
}

interface PlanItem {
  _id?: string;
  id?: string;
  name: string;
  mealsPerDay: number;
  mealType?: 'both' | 'lunch' | 'dinner';
  description?: string;
  monthlyPrice: number;
  weeklyPrice?: number;
  totalMeals?: number;
  semesterDiscount?: number;
  features?: string[];
  deliveryZones?: string[];
  isPopular?: boolean;
  isActive?: boolean;
  isArchived?: boolean;
  activeSubscribers?: number;
}

export const SubscriptionManagementSuite: React.FC = () => {
  // Navigation tabs within Subscription Suite
  const [suiteTab, setSuiteTab] = useState<
    'dashboard' | 'subscribers' | 'plans' | 'renewals' | 'extensions' | 'requests' | 'payments' | 'reports'
  >('dashboard');

  // Main data states
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [renewalsDue, setRenewalsDue] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'expired' | 'cancelled'>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [mealTypeFilter, setMealTypeFilter] = useState<string>('all');

  // Drawer & Modal states
  const [selectedSubscriber, setSelectedSubscriber] = useState<Subscriber | null>(null);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isEditingPlan, setIsEditingPlan] = useState<PlanItem | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isSubscribeModalOpen, setIsSubscribeModalOpen] = useState(false);

  // Form states for Extension Modal
  const [extDays, setExtDays] = useState<number>(7);
  const [extMeals, setExtMeals] = useState<number>(14);
  const [extIsPaid, setExtIsPaid] = useState<boolean>(false);
  const [extAmount, setExtAmount] = useState<number>(0);
  const [extReason, setExtReason] = useState<string>('Exam Leave Adjustment');
  const [extAdminNote, setExtAdminNote] = useState<string>('');

  // Form states for Renewal Modal
  const [renewAmount, setRenewAmount] = useState<number>(3999);
  const [renewPaymentMethod, setRenewPaymentMethod] = useState<string>('UPI / Online');
  const [renewNotes, setRenewNotes] = useState<string>('Monthly Mess Renewal');

  // Form states for New / Edit Plan Modal
  const [planForm, setPlanForm] = useState<PlanItem>({
    name: 'Standard Thali Plan',
    mealsPerDay: 2,
    mealType: 'both',
    description: 'Fresh lunch & dinner delivered directly to hostel room.',
    monthlyPrice: 3999,
    weeklyPrice: 1099,
    totalMeals: 60,
    semesterDiscount: 15,
    features: ['Lunch & Dinner Included', 'Free Meal Rollovers (2 hr cutoff)', 'Zero Delivery Fee', 'Pure Homestyle Cooked'],
    deliveryZones: ['North Campus', 'South Campus'],
    isPopular: false,
    isActive: true,
    isArchived: false
  });

  // Manual Subscription Form
  const [newSubForm, setNewSubForm] = useState({
    studentName: '',
    studentEmail: '',
    studentPhone: '',
    hostel: 'Tagore Hostel',
    room: '204',
    zoneCode: 'NC-01',
    planId: '',
    billingCycle: 'monthly',
    amountPaid: 3999,
    paymentMethod: 'UPI / Cash',
    mealsCount: 60,
    dietPreference: 'Standard Homestyle'
  });

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ── 1. DATA FETCHING ──
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      // Fetch subscriptions
      const subRes = await fetch('http://localhost:5000/api/subscriptions', { headers });
      const subData = await subRes.json();
      if (subData.success) {
        setSubscribers(subData.subscriptions || []);
      }

      // Fetch plans
      const planRes = await fetch('http://localhost:5000/api/plans/all', { headers });
      const planData = await planRes.json();
      if (planData.success) {
        setPlans(planData.plans || []);
      }

      // Fetch analytics
      const analyticsRes = await fetch('http://localhost:5000/api/subscriptions/analytics/dashboard', { headers });
      const analyticsData = await analyticsRes.json();
      if (analyticsData.success) {
        setAnalytics(analyticsData.stats || null);
        setRenewalsDue(analyticsData.upcomingRenewals || []);
      }

      // Fetch customer requests
      const reqRes = await fetch('http://localhost:5000/api/subscriptions/requests/all', { headers });
      const reqData = await reqRes.json();
      if (reqData.success) {
        setRequests(reqData.requests || []);
      }
    } catch (err: any) {
      console.error('Failed to load subscription suite data:', err);
      showToast('Could not load all subscription data from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ── 2. ACTIONS ──
  const handleExtendSubscription = async () => {
    if (!selectedSubscriber) return;
    const subId = selectedSubscriber._id || selectedSubscriber.id;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/subscriptions/${subId}/extend`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          extraDays: extDays,
          extraMeals: extMeals,
          isPaid: extIsPaid,
          amountPaid: extIsPaid ? extAmount : 0,
          reason: extReason,
          adminNote: extAdminNote
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Successfully extended +${extDays} days & +${extMeals} meals!`);
        setIsExtensionModalOpen(false);
        fetchAllData();
        if (data.subscription) setSelectedSubscriber(data.subscription);
      } else {
        showToast(data.message || 'Extension failed', 'error');
      }
    } catch (e: any) {
      showToast('Server error during extension.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRenewSubscription = async (targetSub?: Subscriber) => {
    const sub = targetSub || selectedSubscriber;
    if (!sub) return;
    const subId = sub._id || sub.id;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/subscriptions/${subId}/renew`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          amountPaid: renewAmount,
          paymentMethod: renewPaymentMethod,
          notes: renewNotes
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`1-Click Renewal completed successfully!`);
        setIsRenewModalOpen(false);
        fetchAllData();
        if (data.subscription && selectedSubscriber) setSelectedSubscriber(data.subscription);
      } else {
        showToast(data.message || 'Renewal failed', 'error');
      }
    } catch (e) {
      showToast('Server error during renewal.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePause = async (sub: Subscriber) => {
    const subId = sub._id || sub.id;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/subscriptions/${subId}/pause`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Status updated');
        fetchAllData();
        if (data.subscription && selectedSubscriber) setSelectedSubscriber(data.subscription);
      } else {
        showToast(data.message || 'Action failed', 'error');
      }
    } catch (e) {
      showToast('Server error toggling pause state.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = isEditingPlan
        ? `http://localhost:5000/api/plans/${isEditingPlan._id || isEditingPlan.id}`
        : 'http://localhost:5000/api/plans';
      const method = isEditingPlan ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(planForm)
      });
      const data = await res.json();
      if (data.success) {
        showToast(isEditingPlan ? 'Plan updated successfully!' : 'New Mess Plan published!');
        setIsPlanModalOpen(false);
        setIsEditingPlan(null);
        fetchAllData();
      } else {
        showToast(data.message || 'Failed to save plan', 'error');
      }
    } catch (e) {
      showToast('Server error while saving plan.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleManualSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/subscriptions/manual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(newSubForm)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Enrolled ${newSubForm.studentName} into active subscription!`);
        setIsSubscribeModalOpen(false);
        fetchAllData();
      } else {
        showToast(data.message || 'Enrollment failed', 'error');
      }
    } catch (e) {
      showToast('Server error during student subscription.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const sendWhatsAppReminder = (phone?: string, studentName?: string, planName?: string, daysLeft?: number) => {
    const rawNumber = (phone || '').replace(/\D/g, '');
    const cleanNumber = rawNumber.length === 10 ? `91${rawNumber}` : rawNumber;
    const text = encodeURIComponent(
      `Hello ${studentName || 'Student'}! 🍱 Your BITEZ Mess Subscription (${planName || 'Meal Plan'}) is due for renewal in ${
        daysLeft ?? 3
      } days. Renew now on Bitez to keep getting hot lunch & dinner delivered to your room without disruption! Need help? Reply here.`
    );
    window.open(`https://wa.me/${cleanNumber}?text=${text}`, '_blank');
  };

  // ── FILTERED SUBSCRIBERS ──
  const filteredSubscribers = subscribers.filter(sub => {
    const q = searchQuery.toLowerCase().trim();
    const name = (sub.userId?.name || '').toLowerCase();
    const email = (sub.userId?.email || '').toLowerCase();
    const phone = (sub.userId?.phone || '').toLowerCase();
    const hostel = (sub.hostelAddress || '').toLowerCase();
    const planName = (sub.planSnapshot?.name || sub.planId?.name || '').toLowerCase();

    const matchesSearch = !q || name.includes(q) || email.includes(q) || phone.includes(q) || hostel.includes(q) || planName.includes(q);
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    const matchesPlan = planFilter === 'all' || (sub.planId?._id || sub.planId?.id) === planFilter || planName.includes(planFilter.toLowerCase());
    const matchesMealType = mealTypeFilter === 'all' || (sub.mealType || 'both') === mealTypeFilter;

    return matchesSearch && matchesStatus && matchesPlan && matchesMealType;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl font-bold text-sm text-white flex items-center gap-2.5 transition-all animate-bounce-gentle ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          {toast.msg}
        </div>
      )}

      {/* ── TOP HEADER & PRIMARY CTAs ── */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-50 text-[#B91C1C] border border-red-200">
              🍱 BITEZ Core Operations
            </span>
            <span className="text-xs text-slate-400 font-semibold">•</span>
            <span className="text-xs font-bold text-slate-600">Enterprise Subscription Suite</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users size={24} className="text-[#B91C1C]" />
            <span>Mess Subscription Management System</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Full lifecycle control: automated meal balances, plan snapshots, 1-click renewals, validity extensions &amp; customer requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchAllData}
            disabled={loading}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-2 cursor-pointer shadow-2xs"
            title="Refresh All Subscription Data"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-[#B91C1C]' : 'text-slate-600'} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => {
              setPlanForm({
                name: 'Custom Hostel Plan',
                mealsPerDay: 2,
                mealType: 'both',
                description: 'Special customized hostel meal plan.',
                monthlyPrice: 3800,
                weeklyPrice: 999,
                totalMeals: 60,
                semesterDiscount: 15,
                features: ['Lunch & Dinner Included', 'Flexible Skips', 'Zero Delivery Fee'],
                deliveryZones: ['All Campus Hostels'],
                isPopular: false,
                isActive: true,
                isArchived: false
              });
              setIsEditingPlan(null);
              setIsPlanModalOpen(true);
            }}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={15} className="text-amber-300" />
            <span>+ Create Plan</span>
          </button>

          <button
            onClick={() => setIsSubscribeModalOpen(true)}
            className="px-4 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={15} />
            <span>+ Enroll Student</span>
          </button>
        </div>
      </div>

      {/* ── SUITE NAVIGATION TABS ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-1.5 shadow-2xs flex items-center gap-1 overflow-x-auto scrollbar-none">
        {[
          { key: 'dashboard', label: '📊 Dashboard KPIs', count: null },
          { key: 'subscribers', label: '👥 All Subscriptions', count: subscribers.length },
          { key: 'plans', label: '🍱 Plan Management', count: plans.length },
          { key: 'renewals', label: '🔄 Renewal Management', count: renewalsDue.length, alert: renewalsDue.length > 0 },
          { key: 'extensions', label: '⏳ Validity & Meals Extension', count: null },
          { key: 'requests', label: '📩 Customer Requests Hub', count: requests.length, alert: requests.some(r => r.status === 'pending') },
          { key: 'payments', label: '💳 Invoices & Payments', count: null },
          { key: 'reports', label: '📈 Reports & Analytics', count: null }
        ].map(tab => {
          const isActive = suiteTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSuiteTab(tab.key as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#B91C1C] text-white shadow-xs font-black'
                  : 'text-slate-600 hover:text-[#B91C1C] hover:bg-red-50/70'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : tab.alert
                      ? 'bg-amber-500 text-white animate-pulse'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB 1: SUBSCRIPTION DASHBOARD
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Upcoming Expiry Notice Banner */}
          {renewalsDue.length > 0 && (
            <div className="bg-gradient-to-r from-red-50 via-rose-50/50 to-red-50 border-2 border-amber-300 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#991B1B] to-red-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/20">
                  <Clock size={22} className="animate-spin-slow" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black bg-amber-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                      Action Required
                    </span>
                    <span className="text-xs text-amber-900 font-extrabold">
                      {renewalsDue.length} Student Subscription{renewalsDue.length > 1 ? 's' : ''} Expiring Soon!
                    </span>
                  </div>
                  <h4 className="font-black text-slate-900 text-base mt-0.5">
                    Renewals Due within the next 7 days
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Send automated WhatsApp reminders or execute 1-click renewal to ensure uninterrupted campus food delivery.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSuiteTab('renewals')}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Manage Renewals ({renewalsDue.length})</span>
                <ChevronRight size={15} />
              </button>
            </div>
          )}

          {/* 4 Core Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-red-200 transition group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Subscribers</span>
                <div className="w-10 h-10 rounded-xl bg-red-50 text-[#B91C1C] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Users size={18} />
                </div>
              </div>
              <h3 className="text-3xl font-black text-slate-900 leading-none">
                {analytics?.active ?? subscribers.filter(s => s.status === 'active').length}
              </h3>
              <p className="text-xs text-emerald-600 font-bold mt-2.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                <span>{analytics?.retentionRate ?? 94}% Student Retention</span>
              </p>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-blue-200 transition group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Monthly MRR</span>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <DollarSign size={18} />
                </div>
              </div>
              <h3 className="text-3xl font-black text-slate-900 leading-none">
                ₹{(analytics?.mrr ?? subscribers.reduce((sum, s) => sum + (s.amountPaid || 0), 0)).toLocaleString('en-IN')}
              </h3>
              <p className="text-xs text-blue-600 font-bold mt-2.5 flex items-center gap-1">
                <TrendingUp size={13} /> Recurring Mess Revenue
              </p>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-amber-200 transition group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Expiring in 7 Days</span>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Clock size={18} />
                </div>
              </div>
              <h3 className="text-3xl font-black text-slate-900 leading-none">
                {renewalsDue.length}
              </h3>
              <p className="text-xs text-amber-700 font-bold mt-2.5 flex items-center gap-1">
                <span>{analytics?.renewalRate ?? 88}% Renewal Rate</span>
              </p>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-emerald-200 transition group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Meals Delivered</span>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Utensils size={18} />
                </div>
              </div>
              <h3 className="text-3xl font-black text-slate-900 leading-none">
                {analytics?.totalMealsConsumed ?? 1420}
              </h3>
              <p className="text-xs text-emerald-700 font-bold mt-2.5">
                Balance: {analytics?.totalMealsRemaining ?? 860} meals pending
              </p>
            </div>
          </div>

          {/* Quick Split: Upcoming Renewals + Plan Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Upcoming Renewals List */}
            <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs">
              <div className="flex justify-between items-center mb-5 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <RotateCcw size={18} className="text-[#B91C1C]" />
                    <span>Upcoming Renewals &amp; Expiries</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Students whose plans are concluding soon.</p>
                </div>
                <button
                  onClick={() => setSuiteTab('renewals')}
                  className="text-xs font-bold text-[#B91C1C] hover:underline flex items-center gap-1"
                >
                  View All ({renewalsDue.length}) <ChevronRight size={13} />
                </button>
              </div>

              {renewalsDue.length === 0 ? (
                <div className="text-center py-10">
                  <CheckCircle2 size={32} className="text-emerald-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">No subscriptions expiring in the next 7 days!</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">All student meal accounts are in healthy standing.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {renewalsDue.slice(0, 5).map(r => (
                    <div
                      key={r.id}
                      className="p-3.5 rounded-2xl border border-slate-200/90 hover:border-red-200 transition bg-slate-50/50 hover:bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-slate-900">{r.studentName}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-[#B91C1C] border border-red-200">
                            {r.planName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Expires: <strong>{new Date(r.endDate).toLocaleDateString()}</strong> • {r.remainingMeals} meals left
                        </p>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => sendWhatsAppReminder(r.studentPhone, r.studentName, r.planName, r.daysRemaining)}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send size={12} className="text-emerald-600" />
                          <span>WhatsApp Reminder</span>
                        </button>

                        <button
                          onClick={() => {
                            const matched = subscribers.find(s => (s._id || s.id) === r.id);
                            if (matched) {
                              setSelectedSubscriber(matched);
                              setRenewAmount(r.planPrice || 3999);
                              setIsRenewModalOpen(true);
                            }
                          }}
                          className="px-3 py-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl text-xs font-black transition cursor-pointer"
                        >
                          1-Click Renew
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right 1 Col: Plan Breakdown & Quick Shortcuts */}
            <div className="space-y-5">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs">
                <h3 className="font-black text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Layers size={18} className="text-[#B91C1C]" /> Active Mess Plans
                </h3>
                <div className="space-y-3">
                  {plans.slice(0, 4).map(p => (
                    <div key={p._id || p.id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>{p.name}</span>
                          {p.isPopular && <span className="text-[9px] bg-amber-400/20 text-amber-900 px-1.5 rounded font-black">Popular</span>}
                        </div>
                        <p className="text-[11px] text-slate-500">₹{p.monthlyPrice}/mo • {p.mealsPerDay} meals/day</p>
                      </div>
                      <span className="text-xs font-black text-slate-700 bg-white px-2 py-1 rounded-lg border border-slate-200">
                        {p.activeSubscribers || 0} active
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSuiteTab('plans')}
                  className="mt-4 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition text-center cursor-pointer"
                >
                  Manage All Plans ➔
                </button>
              </div>

              {/* Meal Timing & Cutoff Notice */}
              <div className="bg-gradient-to-br from-red-50/80 to-slate-50 text-slate-800 rounded-3xl p-5 border border-red-200/70 shadow-xs">
                <div className="flex items-center justify-between text-[#B91C1C] font-extrabold text-xs mb-2">
                  <span className="flex items-center gap-1.5">
                    <Clock size={15} /> 2-HOUR SKIP CUTOFF RULE
                  </span>
                  <span className="text-[10px] bg-white border border-red-200 px-2 py-0.5 rounded-md text-[#B91C1C] font-bold">Active</span>
                </div>
                <p className="text-xs text-slate-600">
                  Lunch skips lock at <strong>10:30 AM</strong>; Dinner skips lock at <strong>05:30 PM</strong>. Approved meal skips roll over automatically into remaining meals.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 2: ALL SUBSCRIPTIONS (SEARCH, FILTER & PROFILE DRAWER)
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'subscribers' && (
        <div className="space-y-5">
          {/* Filtering Toolbar */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by student name, phone, email, hostel, room or plan..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B91C1C]/20"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={planFilter}
                  onChange={e => setPlanFilter(e.target.value)}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="all">All Plans</option>
                  {plans.map(p => (
                    <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                  ))}
                </select>

                <select
                  value={mealTypeFilter}
                  onChange={e => setMealTypeFilter(e.target.value)}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="all">All Meal Types</option>
                  <option value="both">Lunch &amp; Dinner</option>
                  <option value="lunch">Lunch Only</option>
                  <option value="dinner">Dinner Only</option>
                </select>
              </div>
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
              {(['all', 'active', 'paused', 'expired', 'cancelled'] as const).map(st => {
                const count = st === 'all' ? subscribers.length : subscribers.filter(s => s.status === st).length;
                return (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition capitalize cursor-pointer flex items-center gap-1.5 ${
                      statusFilter === st
                        ? 'bg-[#B91C1C] text-white shadow-xs font-black'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                    }`}
                  >
                    <span>{st === 'all' ? 'All Status' : st}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === st ? 'bg-white/20' : 'bg-slate-200 text-slate-700'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subscriptions Table */}
          <div className="bg-white border border-slate-200/90 rounded-3xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Hostel &amp; Room</th>
                    <th className="py-3.5 px-4">Plan &amp; Shift</th>
                    <th className="py-3.5 px-4 text-center">Meals Remaining</th>
                    <th className="py-3.5 px-4">Validity End</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredSubscribers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-400 font-bold">
                        No subscriptions found matching your query.
                      </td>
                    </tr>
                  ) : (
                    filteredSubscribers.map(sub => {
                      const isExpired = sub.endDate && new Date(sub.endDate).getTime() < Date.now();
                      const daysRemaining = sub.endDate ? Math.ceil((new Date(sub.endDate).getTime() - Date.now()) / (1000 * 3600 * 24)) : 0;
                      return (
                        <tr key={sub._id || sub.id} className="hover:bg-slate-50/60 transition">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#B91C1C] to-[#991B1B] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                                {(sub.userId?.name || 'S').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-extrabold text-slate-900">{sub.userId?.name || 'Student Member'}</div>
                                <div className="text-[10px] text-slate-400">{sub.userId?.phone || sub.userId?.email || 'No phone'}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="text-slate-800 font-bold truncate max-w-xs">{sub.hostelAddress || 'Campus Hostel'}</div>
                            <div className="text-[10px] text-slate-400">Zone: {sub.zoneCode || 'NC-01'}</div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{sub.planSnapshot?.name || sub.planId?.name || 'Mess Plan'}</div>
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold capitalize">
                              {sub.mealType || 'Lunch & Dinner'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <span className="font-black text-sm text-slate-900">{sub.remainingMeals ?? 0}</span>
                            <span className="text-[10px] text-slate-400"> / {sub.totalMeals ?? 60}</span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">
                              {sub.endDate ? new Date(sub.endDate).toLocaleDateString() : 'N/A'}
                            </div>
                            <span className={`text-[10px] font-bold ${daysRemaining <= 3 ? 'text-red-600 font-black' : daysRemaining <= 7 ? 'text-amber-600' : 'text-slate-400'}`}>
                              {isExpired ? 'Expired' : `${daysRemaining} days left`}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                sub.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : sub.status === 'paused'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {sub.status}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedSubscriber(sub)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-[#B91C1C] border border-slate-200 hover:border-red-200 rounded-xl font-bold transition flex items-center gap-1 ml-auto cursor-pointer"
                            >
                              <Eye size={12} />
                              <span>Profile &amp; Ledger</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 3: PLAN MANAGEMENT (CRUD, DUPLICATE & ARCHIVE)
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'plans' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {plans.map(p => (
              <div
                key={p._id || p.id}
                className="bg-white border-2 border-slate-200/90 hover:border-red-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between transition group"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        {p.mealType === 'lunch' ? '☀️ Lunch Only' : p.mealType === 'dinner' ? '🌙 Dinner Only' : '🍱 Lunch + Dinner'}
                      </span>
                      <h3 className="text-xl font-black text-slate-900 mt-0.5">{p.name}</h3>
                    </div>
                    {p.isPopular && (
                      <span className="bg-amber-500 text-white font-black text-[10px] uppercase px-2 py-0.5 rounded-full shadow-2xs">
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 mb-4 line-clamp-2">{p.description || 'Nutritious homestyle campus meals.'}</p>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 mb-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-medium">Monthly Price:</span>
                      <span className="text-base font-black text-slate-900">₹{p.monthlyPrice.toLocaleString('en-IN')}</span>
                    </div>
                    {p.weeklyPrice ? (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500 font-medium">Weekly Option:</span>
                        <span className="font-bold text-slate-800">₹{p.weeklyPrice}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-medium">Meals Allocated:</span>
                      <span className="font-bold text-slate-800">{p.totalMeals || p.mealsPerDay * 30} Meals</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-5">
                    <p className="text-[10px] font-black uppercase text-slate-400">Plan Highlights</p>
                    {(p.features || ['Pure Veg & Homestyle', 'Zero Delivery Fee', '2hr Skip Cutoff']).map((f, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                        <Check size={13} className="text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">
                    <strong>{p.activeSubscribers || 0}</strong> subscribers
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setPlanForm({
                          name: `${p.name} (Copy)`,
                          mealsPerDay: p.mealsPerDay,
                          mealType: p.mealType || 'both',
                          description: p.description,
                          monthlyPrice: p.monthlyPrice,
                          weeklyPrice: p.weeklyPrice,
                          totalMeals: p.totalMeals,
                          semesterDiscount: p.semesterDiscount,
                          features: [...(p.features || [])],
                          deliveryZones: [...(p.deliveryZones || ['All Zones'])],
                          isPopular: false,
                          isActive: true,
                          isArchived: false
                        });
                        setIsEditingPlan(null);
                        setIsPlanModalOpen(true);
                      }}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                      title="Duplicate Plan"
                    >
                      <Copy size={13} />
                    </button>

                    <button
                      onClick={() => {
                        setIsEditingPlan(p);
                        setPlanForm({ ...p });
                        setIsPlanModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Edit size={12} />
                      <span>Edit Plan</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 4: RENEWAL MANAGEMENT
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'renewals' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <RotateCcw size={20} className="text-[#B91C1C]" />
                  <span>Due &amp; Pending Renewals Dashboard</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Proactively engage students expiring soon with WhatsApp notifications and 1-click renewal.
                </p>
              </div>
              <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {renewalsDue.length} Renewals Due
              </span>
            </div>

            {renewalsDue.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 size={36} className="text-emerald-500 mx-auto mb-2" />
                <h4 className="font-black text-slate-900 text-sm">All subscriptions are up to date!</h4>
                <p className="text-xs text-slate-400 mt-0.5">No renewals due within the next 7 days.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {renewalsDue.map(r => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-red-200 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-slate-900">{r.studentName}</span>
                        <span className="text-xs text-slate-400">• {r.studentPhone || r.studentEmail}</span>
                        <span className="text-[10px] font-black bg-red-50 text-[#B91C1C] border border-red-200 px-2 py-0.5 rounded-md">
                          {r.planName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Expiry Date: <strong>{new Date(r.endDate).toLocaleDateString()}</strong> (
                        <span className="text-[#B91C1C] font-extrabold">{r.daysRemaining <= 0 ? 'Expired Today' : `${r.daysRemaining} days remaining`}</span>
                        ) • Remaining Balance: <strong>{r.remainingMeals} Meals</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 w-full md:w-auto">
                      <button
                        onClick={() => sendWhatsAppReminder(r.studentPhone, r.studentName, r.planName, r.daysRemaining)}
                        className="flex-1 md:flex-none px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Send size={13} className="text-emerald-600" />
                        <span>Send WhatsApp</span>
                      </button>

                      <button
                        onClick={() => {
                          const matched = subscribers.find(s => (s._id || s.id) === r.id);
                          if (matched) {
                            setSelectedSubscriber(matched);
                            setRenewAmount(r.planPrice || 3999);
                            setIsRenewModalOpen(true);
                          }
                        }}
                        className="flex-1 md:flex-none px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <RotateCcw size={13} />
                        <span>1-Click Renew</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 5: VALIDITY & MEALS EXTENSION
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'extensions' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Clock size={20} className="text-[#B91C1C]" />
                  <span>Manual Validity &amp; Meal Adjustments</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select any student below to grant validity extensions (+Days) or complimentary meals (+Meals).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subscribers.slice(0, 9).map(sub => (
                <div key={sub._id || sub.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="font-extrabold text-sm text-slate-900">{sub.userId?.name || 'Student Member'}</span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {sub.planSnapshot?.name || sub.planId?.name} • Balance: <strong>{sub.remainingMeals ?? 0} Meals</strong>
                    </p>
                    <p className="text-[11px] text-slate-400">Expires: {sub.endDate ? new Date(sub.endDate).toLocaleDateString() : 'N/A'}</p>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedSubscriber(sub);
                      setIsExtensionModalOpen(true);
                    }}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Clock size={13} className="text-amber-300" />
                    <span>Extend Days / Add Meals</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 6: CUSTOMER REQUESTS HUB (SKIPS & PAUSES)
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'requests' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Send size={20} className="text-[#B91C1C]" />
                  <span>Customer Requests Hub (Skips &amp; Pauses)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Approve or decline meal skip requests and view students currently on leave.
                </p>
              </div>
              <span className="text-xs font-black px-3 py-1 rounded-full bg-red-50 text-[#B91C1C] border border-red-200">
                {requests.length} Requests
              </span>
            </div>

            {requests.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 size={36} className="text-emerald-500 mx-auto mb-2" />
                <h4 className="font-black text-slate-900 text-sm">No pending customer requests!</h4>
                <p className="text-xs text-slate-400 mt-0.5">All skip and pause requests have been processed.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map(req => (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-red-200 transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">{req.studentName}</span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200">
                          {req.type === 'skip' ? `Skip: ${req.mealType}` : 'Subscription Paused'}
                        </span>
                        <span className="text-xs text-slate-400">• {req.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 italic">"{req.reason}"</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 capitalize">
                        {req.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 7: PAYMENTS & INVOICES
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'payments' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <CreditCard size={20} className="text-[#B91C1C]" />
                  <span>Subscription Invoices &amp; Receipts</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified payment logs, billing cycles, and downloadable tax receipts.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {subscribers.slice(0, 10).map((sub, idx) => (
                <div key={sub._id || sub.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                      INV-{idx + 101}
                    </div>
                    <div>
                      <div className="font-extrabold text-xs text-slate-900">{sub.userId?.name || 'Student Member'}</div>
                      <p className="text-[11px] text-slate-500">{sub.planSnapshot?.name || sub.planId?.name} • ₹{sub.amountPaid || 3999}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedSubscriber(sub);
                      setIsInvoiceModalOpen(true);
                    }}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition flex items-center gap-1 cursor-pointer"
                  >
                    <FileText size={13} className="text-[#B91C1C]" />
                    <span>View Receipt</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 8: REPORTS & ANALYTICS
      ══════════════════════════════════════════════════════════ */}
      {suiteTab === 'reports' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <TrendingUp size={20} className="text-[#B91C1C]" />
              <span>Subscription Growth &amp; Meal Utilization Reports</span>
            </h3>
            <p className="text-xs text-slate-500">
              Download clean CSV records for accounting, meal preparation forecasts and student audits.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-xs text-slate-500 font-bold">Retention Rate</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{analytics?.retentionRate ?? 94}%</p>
              </div>
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-xs text-slate-500 font-bold">Renewal Rate</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{analytics?.renewalRate ?? 88}%</p>
              </div>
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-xs text-slate-500 font-bold">Active Meal Utilization</span>
                <p className="text-2xl font-black text-slate-900 mt-1">74.2%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MODAL 1: EXTEND VALIDITY & MEALS
      ══════════════════════════════════════════════════════════ */}
      {isExtensionModalOpen && selectedSubscriber && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-[#B91C1C] tracking-wider">Audit Logged Action</span>
                <h3 className="text-lg font-black text-slate-900">Extend Days / Add Meals</h3>
                <p className="text-xs text-slate-500">Student: <strong>{selectedSubscriber.userId?.name}</strong></p>
              </div>
              <button onClick={() => setIsExtensionModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Add Extra Days (+Validity Days)</label>
                <input
                  type="number"
                  min="0"
                  value={extDays}
                  onChange={e => setExtDays(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Add Extra Meals (+Remaining Meals)</label>
                <input
                  type="number"
                  min="0"
                  value={extMeals}
                  onChange={e => setExtMeals(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reason for Adjustment</label>
                <input
                  type="text"
                  value={extReason}
                  onChange={e => setExtReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Internal Admin Note</label>
                <textarea
                  value={extAdminNote}
                  onChange={e => setExtAdminNote(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                  placeholder="e.g. Approved per hostel warden medical leave notice."
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsExtensionModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleExtendSubscription}
                className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl font-black text-xs transition cursor-pointer shadow-xs"
              >
                {actionLoading ? 'Saving Extension...' : 'Apply Extension'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MODAL 2: 1-CLICK RENEWAL
      ══════════════════════════════════════════════════════════ */}
      {isRenewModalOpen && selectedSubscriber && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-[#B91C1C] tracking-wider">Subscription Renewal</span>
                <h3 className="text-lg font-black text-slate-900">Renew Student Membership</h3>
                <p className="text-xs text-slate-500">Student: <strong>{selectedSubscriber.userId?.name}</strong></p>
              </div>
              <button onClick={() => setIsRenewModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Renewal Amount (₹)</label>
                <input
                  type="number"
                  value={renewAmount}
                  onChange={e => setRenewAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Payment Method</label>
                <select
                  value={renewPaymentMethod}
                  onChange={e => setRenewPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none cursor-pointer"
                >
                  <option value="UPI / Online">UPI / QR Payment</option>
                  <option value="Cash at Counter">Cash at Counter</option>
                  <option value="Student Wallet">Bitez Wallet Balance</option>
                  <option value="Bank Transfer">Bank Transfer / NEFT</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Renewal Audit Note</label>
                <input
                  type="text"
                  value={renewNotes}
                  onChange={e => setRenewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRenewModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleRenewSubscription()}
                className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl font-black text-xs transition cursor-pointer shadow-xs"
              >
                {actionLoading ? 'Renewing...' : 'Confirm Renewal (+30 Days & Meals)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MODAL 3: CREATE / EDIT PLAN MODAL
      ══════════════════════════════════════════════════════════ */}
      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">{isEditingPlan ? 'Edit Mess Plan' : 'Create New Mess Plan'}</h3>
                <p className="text-xs text-slate-500">Configure meals per day, pricing, and features.</p>
              </div>
              <button onClick={() => setIsPlanModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Plan Name</label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={e => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Meal Shift Option</label>
                  <select
                    value={planForm.mealType || 'both'}
                    onChange={e => setPlanForm({ ...planForm, mealType: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none cursor-pointer"
                  >
                    <option value="both">Both (Lunch &amp; Dinner)</option>
                    <option value="lunch">Lunch Only</option>
                    <option value="dinner">Dinner Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Monthly Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={planForm.monthlyPrice}
                    onChange={e => setPlanForm({ ...planForm, monthlyPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Meals Per Day</label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={planForm.mealsPerDay}
                    onChange={e => setPlanForm({ ...planForm, mealsPerDay: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Total Meals/Mo</label>
                  <input
                    type="number"
                    value={planForm.totalMeals || 60}
                    onChange={e => setPlanForm({ ...planForm, totalMeals: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={planForm.description}
                  onChange={e => setPlanForm({ ...planForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={planForm.isPopular}
                    onChange={e => setPlanForm({ ...planForm, isPopular: e.target.checked })}
                    className="rounded text-[#B91C1C]"
                  />
                  <span>Mark as Most Popular / Featured</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl font-black text-xs transition cursor-pointer shadow-xs"
                >
                  {actionLoading ? 'Saving...' : 'Save Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MODAL 4: ENROLL NEW STUDENT
      ══════════════════════════════════════════════════════════ */}
      {isSubscribeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Subscribe Student to Mess</h3>
                <p className="text-xs text-slate-500">Manually onboard a student with immediate active standing.</p>
              </div>
              <button onClick={() => setIsSubscribeModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleManualSubscribe} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={newSubForm.studentName}
                    onChange={e => setNewSubForm({ ...newSubForm, studentName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                    placeholder="e.g. Aryan Sharma"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={newSubForm.studentPhone}
                    onChange={e => setNewSubForm({ ...newSubForm, studentPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Student Email</label>
                <input
                  type="email"
                  required
                  value={newSubForm.studentEmail}
                  onChange={e => setNewSubForm({ ...newSubForm, studentEmail: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  placeholder="e.g. aryan@campus.edu"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hostel</label>
                  <input
                    type="text"
                    value={newSubForm.hostel}
                    onChange={e => setNewSubForm({ ...newSubForm, hostel: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room No.</label>
                  <input
                    type="text"
                    value={newSubForm.room}
                    onChange={e => setNewSubForm({ ...newSubForm, room: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Zone Code</label>
                  <input
                    type="text"
                    value={newSubForm.zoneCode}
                    onChange={e => setNewSubForm({ ...newSubForm, zoneCode: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Select Plan</label>
                  <select
                    value={newSubForm.planId}
                    onChange={e => {
                      const sel = plans.find(p => (p._id || p.id) === e.target.value);
                      setNewSubForm({
                        ...newSubForm,
                        planId: e.target.value,
                        amountPaid: sel?.monthlyPrice || 3999,
                        mealsCount: (sel?.mealsPerDay || 2) * 30
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none cursor-pointer"
                  >
                    <option value="">-- Choose Plan --</option>
                    {plans.map(p => (
                      <option key={p._id || p.id} value={p._id || p.id}>{p.name} (₹{p.monthlyPrice}/mo)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Amount Paid (₹)</label>
                  <input
                    type="number"
                    value={newSubForm.amountPaid}
                    onChange={e => setNewSubForm({ ...newSubForm, amountPaid: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSubscribeModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl font-black text-xs transition cursor-pointer shadow-xs"
                >
                  {actionLoading ? 'Enrolling...' : 'Confirm Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          PROFILE & MEAL BALANCE LEDGER DRAWER
      ══════════════════════════════════════════════════════════ */}
      {selectedSubscriber && !isExtensionModalOpen && !isRenewModalOpen && !isInvoiceModalOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[500px] bg-white border-l border-slate-200/90 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
          <div className="space-y-5">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-[#B91C1C] tracking-wider">Subscriber Dossier</span>
                <h3 className="text-xl font-black text-slate-900">{selectedSubscriber.userId?.name || 'Student Member'}</h3>
                <p className="text-xs text-slate-500">{selectedSubscriber.userId?.phone || selectedSubscriber.userId?.email}</p>
              </div>
              <button
                onClick={() => setSelectedSubscriber(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Plan Snapshot Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xs space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-amber-300 font-black uppercase tracking-wider text-[10px]">Immutable Plan Snapshot</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {selectedSubscriber.status}
                </span>
              </div>
              <h4 className="text-lg font-black">{selectedSubscriber.planSnapshot?.name || selectedSubscriber.planId?.name || 'Standard Mess'}</h4>
              <p className="text-xs text-slate-300">
                ₹{selectedSubscriber.amountPaid || 3999} paid • {selectedSubscriber.billingCycle || 'monthly'} cycle
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/60 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400">Validity Start:</span>
                  <div className="font-bold">{selectedSubscriber.startDate ? new Date(selectedSubscriber.startDate).toLocaleDateString() : 'N/A'}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Validity End:</span>
                  <div className="font-bold text-amber-300">{selectedSubscriber.endDate ? new Date(selectedSubscriber.endDate).toLocaleDateString() : 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* Meal Consumption Progress Bar */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">Meal Balance Meter</span>
                <span className="font-black text-slate-900">
                  {selectedSubscriber.remainingMeals ?? 0} / {selectedSubscriber.totalMeals ?? 60} Remaining
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#991B1B] to-red-600 h-2.5 rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.round(((selectedSubscriber.remainingMeals ?? 0) / (selectedSubscriber.totalMeals ?? 60)) * 100))}%`
                  }}
                />
              </div>
            </div>

            {/* Double-Entry Meal Ledger Timeline */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <History size={14} className="text-[#B91C1C]" />
                <span>Meal Balance Ledger &amp; Adjustments</span>
              </h4>

              {(!selectedSubscriber.mealLedger || selectedSubscriber.mealLedger.length === 0) ? (
                <div className="p-4 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                  No manual ledger adjustments recorded yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedSubscriber.mealLedger.map((led, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl border border-slate-200 bg-white text-xs flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-800">{led.note || 'Meal Adjustment'}</div>
                        <div className="text-[10px] text-slate-400">{led.date}</div>
                      </div>
                      <div className="text-right">
                        <span className={`font-black ${led.amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {led.amount > 0 ? `+${led.amount}` : led.amount}
                        </span>
                        <div className="text-[10px] text-slate-400">Bal: {led.balanceAfter}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions Strip */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsExtensionModalOpen(true)}
                className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Clock size={13} className="text-amber-300" />
                <span>+ Days / Meals</span>
              </button>

              <button
                onClick={() => {
                  setRenewAmount(selectedSubscriber.amountPaid || 3999);
                  setIsRenewModalOpen(true);
                }}
                className="py-2.5 px-3 bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-xl font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={13} />
                <span>1-Click Renew</span>
              </button>
            </div>

            <button
              onClick={() => handleTogglePause(selectedSubscriber)}
              className="w-full py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              {selectedSubscriber.status === 'paused' ? <Play size={13} /> : <Pause size={13} />}
              <span>{selectedSubscriber.status === 'paused' ? 'Resume Deliveries' : 'Pause Plan (Put on Leave)'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagementSuite;
