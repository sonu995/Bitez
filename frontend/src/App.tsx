import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { LocationProvider } from './contexts/LocationContext';
import LocationModal from './components/LocationModal';
import Header from './components/Header';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import ErrorBoundary from './components/ErrorBoundary';

// Core critical pages
import Home from './pages/Home';

// Code-split pages for high performance & ultra-fast initial load
const Menu = lazy(() => import('./pages/Menu'));
const Cart = lazy(() => import('./pages/Cart'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const OrderTracking = lazy(() => import('./pages/OrderTracking'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AdminTiffinPlans = lazy(() => import('./pages/AdminTiffinPlans'));
const InstantAdminPanel = lazy(() => import('./pages/InstantAdminPanel'));
const Subscriptions = lazy(() => import('./pages/Subscriptions'));
const Orders = lazy(() => import('./pages/Orders'));
const Support = lazy(() => import('./pages/Support'));
const ComplaintTracking = lazy(() => import('./pages/ComplaintTracking'));
const WeeklyTimetable = lazy(() => import('./pages/WeeklyTimetable'));
const RiderApp = lazy(() => import('./pages/RiderApp'));
const KitchenPanel = lazy(() => import('./pages/KitchenPanel'));
const PopularExtraOrders = lazy(() => import('./pages/PopularExtraOrders'));
const NotFound = lazy(() => import('./pages/NotFound'));

const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
    <div className="w-10 h-10 border-3 border-stone-200 border-t-[#B91C1C] rounded-full animate-spin mb-3" />
    <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Loading BITEZ...</p>
  </div>
);

function AppLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isRider = location.pathname.startsWith('/rider');
  const isKitchen = location.pathname.startsWith('/kitchen');
  const isDedicatedApp = isAdmin || isRider || isKitchen;

  return (
    <div className={`min-h-screen flex flex-col relative ${isAdmin ? 'bg-slate-50' : (isRider || isKitchen) ? 'bg-slate-950' : 'bg-[#FAF7F2]'}`}>
      {!isDedicatedApp && <Header />}
      <LocationModal />
      <main className={`flex-1 ${!isDedicatedApp ? 'pb-20 sm:pb-0' : ''}`}>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu/:restaurantId" element={<Menu />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/timetable" element={<WeeklyTimetable />} />
            <Route path="/weekly-menu" element={<Navigate to="/timetable" replace />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/track" element={<OrderTracking />} />
            <Route path="/track/:orderId" element={<OrderTracking />} />
            <Route path="/rider" element={<RiderApp />} />
            <Route path="/rider-app" element={<RiderApp />} />
            <Route path="/rider/*" element={<RiderApp />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/admin/customers" element={<AdminPanel />} />
            <Route path="/admin/users" element={<AdminPanel />} />
            <Route path="/admin/mess" element={<AdminPanel />} />
            <Route path="/admin/instant" element={<InstantAdminPanel />} />
            <Route path="/admin/instant-orders" element={<InstantAdminPanel />} />
            <Route path="/admin/tiffin-plans" element={<AdminTiffinPlans />} />
            <Route path="/admin/kitchen" element={<KitchenPanel />} />
            <Route path="/kitchen" element={<KitchenPanel />} />
            <Route path="/mess" element={<Subscriptions />} />
            <Route path="/plans" element={<Subscriptions />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/contact" element={<Subscriptions />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/extra-orders" element={<PopularExtraOrders />} />
            <Route path="/popular-extras" element={<PopularExtraOrders />} />
            <Route path="/order-extra" element={<PopularExtraOrders />} />
            <Route path="/support" element={<Support />} />
            <Route path="/complaint/:complaintId" element={<ComplaintTracking />} />
            <Route path="/terms" element={<Navigate to="/support?tab=policies" replace />} />
            <Route path="/privacy" element={<Navigate to="/support?tab=policies" replace />} />
            <Route path="/privacy-policy" element={<Navigate to="/support?tab=policies" replace />} />
            <Route path="/refund" element={<Navigate to="/support?tab=policies" replace />} />
            <Route path="/refund-policy" element={<Navigate to="/support?tab=policies" replace />} />
            <Route path="/policies" element={<Navigate to="/support?tab=policies" replace />} />
            {/* Catch-all 404 Not Found Page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </main>
      {!isDedicatedApp && <Footer />}
      {/* Native Mobile App-Style Bottom Navigation for customers */}
      {!isDedicatedApp && <MobileBottomNav />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <LocationProvider>
          <CartProvider>
            <AppLayout />
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;