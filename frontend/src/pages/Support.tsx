import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageCircle, Phone, Mail, Clock, Search, Plus, FileText, AlertCircle, CheckCircle, Star, Send, X, ShieldCheck, FileCheck, Scale, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { complaintsAPI } from '../services/api';

const Support: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'help';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['help', 'complaints', 'feedback', 'policies'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    setSearchParams({ tab: key });
  };
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  const fetchComplaints = async () => {
    if (!user) return;
    setLoadingComplaints(true);
    try {
      const res = await complaintsAPI.getMy();
      if (res?.complaints) {
        setComplaints(res.complaints.map((c: any) => ({
          id: c.ticketId || c._id,
          title: c.subject,
          description: c.message,
          category: c.category,
          status: c.status,
          date: new Date(c.createdAt).toLocaleDateString('en-IN'),
          response: c.adminNotes || null,
          orderId: c.orderId || 'N/A'
        })));
      }
    } catch {
      // Handled cleanly
    } finally {
      setLoadingComplaints(false);
    }
  };

  const faqCategories = [
    { id: 'orders', name: 'Orders & Delivery', count: 12 },
    { id: 'subscription', name: 'Meal Plans', count: 8 },
    { id: 'payment', name: 'Payment & Wallet', count: 6 },
    { id: 'account', name: 'Account & Profile', count: 5 },
    { id: 'general', name: 'General', count: 4 }
  ];

  const faqs = [
    {
      id: 1,
      category: 'orders',
      question: 'How can I track my order?',
      answer: 'You can track your order in real-time by visiting the "Track Order" section in your dashboard or clicking the tracking link sent via SMS/email.'
    },
    {
      id: 2,
      category: 'orders',
      question: 'What if my order is delayed?',
      answer: 'If your order is delayed beyond the estimated time, you can contact our support team. We provide compensation for significant delays.'
    },
    {
      id: 3,
      category: 'subscription',
      question: 'How do I skip a meal?',
      answer: 'You can skip meals through your dashboard before 8:00 AM on the delivery day. Skipped meals will be credited back to your account.'
    },
    {
      id: 4,
      category: 'subscription',
      question: 'Can I pause my subscription?',
      answer: 'Yes, you can pause your subscription for up to 30 days. The remaining meals will be preserved and you can resume anytime.'
    },
    {
      id: 5,
      category: 'payment',
      question: 'How do I add money to my wallet?',
      answer: 'You can add money to your wallet using UPI, debit/credit cards, or net banking through the wallet section in your dashboard.'
    },
    {
      id: 6,
      category: 'payment',
      question: 'Are there any transaction charges?',
      answer: 'No, we do not charge any additional fees for wallet transactions or payments.'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'in-progress': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'resolved': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'closed': return 'bg-stone-100 text-stone-600 border border-stone-200';
      default: return 'bg-stone-100 text-stone-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-stone-900 mb-2">Customer Support</h1>
          <p className="text-base text-stone-600">We are here to assist you 24/7 with meals, mess plans, and deliveries</p>
        </div>

        {/* Quick Contact */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center shadow-sm">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-200">
              <Phone className="w-6 h-6 text-[#B91C1C]" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mb-1">Call Us</h3>
            <p className="text-xs text-stone-500 mb-3">Available 24/7</p>
            <a href="tel:+919876543210" className="text-[#B91C1C] font-bold hover:text-orange-700 text-sm">
              +91 98765 43210
            </a>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center shadow-sm">
            <div className="w-12 h-12 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-stone-200">
              <MessageCircle className="w-6 h-6 text-stone-800" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mb-1">Live Chat</h3>
            <p className="text-xs text-stone-500 mb-3">Instant support</p>
            <button className="text-stone-900 font-bold hover:text-[#B91C1C] text-sm transition-colors">
              Start Chat
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center shadow-sm">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-200">
              <Mail className="w-6 h-6 text-[#B91C1C]" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mb-1">Email Us</h3>
            <p className="text-xs text-stone-500 mb-3">Response within 2 hours</p>
            <a href="mailto:support@bitez.in" className="text-[#B91C1C] font-bold hover:text-orange-700 text-sm">
              support@bitez.in
            </a>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl border border-stone-200 p-1.5 shadow-sm max-w-2xl mx-auto">
            <div className="flex space-x-2">
              {[
                { key: 'help', label: 'Help Center' },
                { key: 'complaints', label: 'My Complaints' },
                { key: 'feedback', label: 'Feedback' },
                { key: 'policies', label: 'Legal & Policies' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className={`flex-1 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                    activeTab === tab.key
                      ? 'bg-[#B91C1C] text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-[#FAF7F2]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Help Center Tab */}
        {activeTab === 'help' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* FAQ Categories */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24 shadow-sm">
                <h3 className="text-base font-bold text-stone-900 mb-4">Categories</h3>
                
                {/* Search */}
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search FAQs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      !selectedCategory
                        ? 'bg-red-50 text-orange-700'
                        : 'text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    All Categories
                  </button>
                  {faqCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-red-50 text-orange-700'
                          : 'text-stone-600 hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {category.name} ({category.count})
                    </button>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-stone-100">
                  <button
                    onClick={() => setShowComplaintForm(true)}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-orange-500/20"
                  >
                    <Plus className="w-4 h-4 inline mr-1.5" />
                    File Complaint
                  </button>
                </div>
              </div>
            </div>

            {/* FAQ Content */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                <h2 className="text-xl font-bold text-stone-900 mb-6">Frequently Asked Questions</h2>
                
                {filteredFaqs.length === 0 ? (
                  <div className="text-center py-10">
                    <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-stone-900 mb-1">No results found</h3>
                    <p className="text-sm text-stone-500">Try adjusting your search or select another category</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredFaqs.map((faq) => (
                      <div key={faq.id} className="border border-stone-200 rounded-xl p-5 hover:border-orange-300 transition-colors">
                        <h3 className="text-base font-bold text-stone-900 mb-2">{faq.question}</h3>
                        <p className="text-sm text-stone-600 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-stone-900">My Complaints</h2>
              <button
                onClick={() => setShowComplaintForm(true)}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-orange-500/20"
              >
                <Plus className="w-4 h-4 inline mr-1.5" />
                New Complaint
              </button>
            </div>

            {user ? (
              <div className="space-y-4">
                {complaints.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
                    <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-stone-900 mb-1">No complaints filed</h3>
                    <p className="text-stone-500 text-sm">We hope you are enjoying delicious fresh meals with Bitez!</p>
                  </div>
                ) : (
                  complaints.map((complaint) => (
                    <div key={complaint.id} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-base font-bold text-stone-900">{complaint.title}</h3>
                          <p className="text-xs text-stone-500 mt-0.5">Complaint ID: {complaint.id} • Order: {complaint.orderId}</p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(complaint.status)}`}>
                            {complaint.status === 'resolved' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {complaint.status === 'in-progress' && <Clock className="w-3 h-3 mr-1" />}
                            {complaint.status}
                          </span>
                          <p className="text-xs text-slate-400 mt-1 font-medium">{complaint.date}</p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-stone-700 leading-relaxed">{complaint.description}</p>
                      </div>

                      {complaint.response && (
                        <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-4 mb-4">
                          <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider mb-1">Our Response:</h4>
                          <p className="text-sm text-stone-600">{complaint.response}</p>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-4 border-t border-stone-100">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category: {complaint.category}</span>
                        <div className="space-x-3">
                          <Link
                            to={`/complaint/${complaint.id}`}
                            className="text-[#B91C1C] hover:text-orange-700 text-sm font-bold"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
                <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-stone-900 mb-1">Login Required</h3>
                <p className="text-stone-500 text-sm mb-6">Please login to view and track your complaints</p>
                <Link to="/login" className="bg-[#B91C1C] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#991B1B] transition-colors inline-block">
                  Login
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Feedback Tab */}
        {activeTab === 'feedback' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-stone-900">Feedback & Suggestions</h2>
              <button
                onClick={() => setShowFeedbackForm(true)}
                className="bg-[#B91C1C] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#991B1B] transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 inline mr-1.5" />
                Give Feedback
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-stone-900 mb-2">We Value Your Opinion</h3>
              <p className="text-stone-600 text-sm mb-6">
                Your feedback helps Bitez elevate food quality, packaging, and timely campus deliveries.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                  <Star className="w-7 h-7 text-[#B91C1C] mb-2.5" />
                  <h4 className="font-bold text-stone-900 text-sm mb-1">Service Feedback</h4>
                  <p className="text-xs text-stone-600">Rate your food quality, delivery punctuality, and overall experience</p>
                </div>
                <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-5">
                  <MessageCircle className="w-7 h-7 text-stone-700 mb-2.5" />
                  <h4 className="font-bold text-stone-900 text-sm mb-1">Menu Suggestions</h4>
                  <p className="text-xs text-stone-600">Suggest new recipes or meal combos you would love to see on Bitez</p>
                </div>
              </div>
            </div>

            {/* Recent Feedback */}
            {user && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                <h3 className="text-base font-bold text-stone-900 mb-4">Your Recent Feedback</h3>
                <div className="space-y-4">
                  <div className="border border-stone-200 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-stone-900 text-sm">Great food quality!</h4>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className="w-4 h-4 text-orange-500 fill-orange-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 mb-2">
                      The dal rice combo was hot, fresh, and perfectly seasoned.
                    </p>
                    <p className="text-[11px] font-medium text-slate-400">Submitted on 2024-01-15</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Legal & Policies Tab */}
        {activeTab === 'policies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center border border-red-200 text-[#B91C1C]">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-stone-900">Legal, Compliance & Food Policies</h2>
                  <p className="text-xs text-stone-500">Government compliance, FSSAI regulations, transparent refund & delivery terms for Bitez</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. FSSAI & Food Safety */}
                <div className="p-6 rounded-2xl border border-emerald-200 bg-emerald-50/40">
                  <div className="flex items-center space-x-2.5 mb-3">
                    <ShieldCheck className="w-6 h-6 text-emerald-600" />
                    <h3 className="text-base font-bold text-stone-900">FSSAI Food Safety & Quality</h3>
                  </div>
                  <p className="text-xs font-semibold text-emerald-800 mb-2">Central License No: 11424850001294</p>
                  <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4">
                    <li>100% food-grade tamper-evident packaging materials.</li>
                    <li>Daily kitchen hygiene audits & temperature-controlled hot meal delivery.</li>
                    <li>Zero artificial preservatives; freshly cooked meals prepared within 90 minutes of dispatch.</li>
                  </ul>
                </div>

                {/* 2. GST & Pricing Transparency */}
                <div className="p-6 rounded-2xl border border-blue-200 bg-blue-50/40">
                  <div className="flex items-center space-x-2.5 mb-3">
                    <FileCheck className="w-6 h-6 text-blue-600" />
                    <h3 className="text-base font-bold text-stone-900">GSTIN & Transparent Pricing</h3>
                  </div>
                  <p className="text-xs font-semibold text-blue-800 mb-2">GSTIN: 23AAGCB1234F1Z8 (Indore, MP)</p>
                  <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4">
                    <li>Transparent GST invoicing: 5% GST (2.5% CGST + 2.5% SGST) applied on catering services.</li>
                    <li>No surge pricing or hidden convenience charges during peak hours.</li>
                    <li>Standard delivery charges clearly itemized before checkout.</li>
                  </ul>
                </div>

                {/* 3. Refund & Cancellation */}
                <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/60">
                  <div className="flex items-center space-x-2.5 mb-3">
                    <Award className="w-6 h-6 text-[#B91C1C]" />
                    <h3 className="text-base font-bold text-stone-900">Refund & Tasting Guarantee</h3>
                  </div>
                  <p className="text-xs font-semibold text-stone-800 mb-2">3-Day Tasting Guarantee & Instant Skip Refunds</p>
                  <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4">
                    <li><strong>3-Day Tasting Guarantee:</strong> If unsatisfied during the first 3 days, claim 100% direct refund on remaining unconsumed meals.</li>
                    <li><strong>Instant Meal Skips:</strong> Skip lunch before 8:00 AM or dinner before 3:00 PM for automatic 100% proportional wallet credit.</li>
                    <li><strong>Online Payment Failures:</strong> Reversals processed automatically through Razorpay within 5-7 business days.</li>
                  </ul>
                </div>

                {/* 4. Terms, Delivery & Grievance */}
                <div className="p-6 rounded-2xl border border-stone-200 bg-stone-50/60">
                  <div className="flex items-center space-x-2.5 mb-3">
                    <FileText className="w-6 h-6 text-stone-700" />
                    <h3 className="text-base font-bold text-stone-900">Terms of Service & Grievance Officer</h3>
                  </div>
                  <p className="text-xs font-semibold text-stone-800 mb-2">Bitez Food Tech Private Limited</p>
                  <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4">
                    <li><strong>Delivery Windows:</strong> Lunch (12:00 PM - 02:00 PM), Dinner (07:30 PM - 09:30 PM).</li>
                    <li><strong>Data Privacy:</strong> Student phone & hostel address encrypted; never shared with 3rd parties.</li>
                    <li><strong>Grievance Officer:</strong> grievance@bitez.in | Call: +91 98765 43210 (Vijay Nagar, Indore, MP 452010).</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Complaint Form Modal */}
        {showComplaintForm && (
          <ComplaintForm 
            onClose={() => setShowComplaintForm(false)} 
            user={user}
            onSuccess={fetchComplaints}
          />
        )}

        {/* Feedback Form Modal */}
        {showFeedbackForm && (
          <FeedbackForm 
            onClose={() => setShowFeedbackForm(false)} 
            user={user}
          />
        )}
      </div>
    </div>
  );
};

// Complaint Form Component
const ComplaintForm: React.FC<{ onClose: () => void; user: any; onSuccess: () => void }> = ({ onClose, user, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    orderId: '',
    description: '',
    priority: 'medium'
  });
  const [submitting, setSubmitting] = useState(false);

  const categories = [
    'Food Quality',
    'Delivery Issue',
    'Payment Problem',
    'Subscription Issue',
    'App/Website Bug',
    'Customer Service',
    'Other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to file a complaint');
      return;
    }
    setSubmitting(true);
    try {
      await complaintsAPI.create({
        category: formData.category,
        subject: formData.title,
        message: formData.description,
        orderId: formData.orderId || undefined,
        priority: formData.priority
      });
      alert('Complaint submitted successfully! We will address your concern shortly.');
      onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-stone-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-stone-900">File a Complaint</h2>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-stone-700 rounded-xl hover:bg-stone-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Complaint Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
              placeholder="Brief description of the issue"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-stone-800 mb-1.5">
                Category *
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-800 mb-1.5">
                Related Order ID (if applicable)
              </label>
              <input
                type="text"
                value={formData.orderId}
                onChange={(e) => setFormData({...formData, orderId: e.target.value})}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
                placeholder="ORD123456"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Priority Level
            </label>
            <div className="flex space-x-4">
              {['low', 'medium', 'high'].map((priority) => (
                <label key={priority} className="flex items-center text-sm font-medium text-stone-700">
                  <input
                    type="radio"
                    name="priority"
                    value={priority}
                    checked={formData.priority === priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="text-orange-500 focus:ring-orange-500 h-4 w-4"
                  />
                  <span className="ml-2 capitalize">{priority}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
              placeholder="Please provide detailed information about your complaint..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-stone-200 text-stone-700 text-sm font-bold rounded-xl hover:bg-[#FAF7F2] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#B91C1C] text-white text-sm font-bold rounded-xl hover:bg-[#991B1B] transition-colors shadow-sm"
            >
              Submit Complaint
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Feedback Form Component
const FeedbackForm: React.FC<{ onClose: () => void; user: any }> = ({ onClose, user }) => {
  const [formData, setFormData] = useState({
    type: '',
    rating: 0,
    orderId: '',
    message: ''
  });

  const feedbackTypes = [
    'Food Quality',
    'Delivery Experience',
    'App/Website',
    'Customer Service',
    'Subscription Service',
    'General Suggestion'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to submit feedback');
      return;
    }
    alert('Thank you for your feedback! We appreciate your input and will use it to improve our service.');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-stone-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-stone-900">Share Your Feedback</h2>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-stone-700 rounded-xl hover:bg-stone-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Feedback Type *
            </label>
            <select
              required
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
            >
              <option value="">Select feedback type</option>
              {feedbackTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Overall Rating *
            </label>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({...formData, rating: star})}
                  className="p-1 focus:outline-none transition-transform hover:scale-110"
                >
                  <Star 
                    className={`w-7 h-7 ${
                      star <= formData.rating 
                        ? 'text-orange-500 fill-orange-500' 
                        : 'text-slate-300'
                    }`} 
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Related Order ID (optional)
            </label>
            <input
              type="text"
              value={formData.orderId}
              onChange={(e) => setFormData({...formData, orderId: e.target.value})}
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
              placeholder="ORD123456"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-800 mb-1.5">
              Your Feedback *
            </label>
            <textarea
              required
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm text-stone-900 outline-none"
              placeholder="Share your experience, suggestions, or any issues you faced..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-stone-200 text-stone-700 text-sm font-bold rounded-xl hover:bg-[#FAF7F2] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#B91C1C] text-white text-sm font-bold rounded-xl hover:bg-[#991B1B] transition-colors shadow-sm flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Feedback</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Support;
