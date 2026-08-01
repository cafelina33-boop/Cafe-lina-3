import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Menu } from './pages/Menu';
import { Gallery } from './pages/Gallery';
import { Reservation } from './pages/Reservation';
import { OnlineOrder } from './pages/OnlineOrder';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Contact } from './pages/Contact';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { TrackOrder } from './pages/TrackOrder';
import { AdminDashboard } from './pages/AdminDashboard';
import { WaiterDashboard } from './pages/WaiterDashboard';
import { ChefDashboard } from './pages/ChefDashboard';
import { CashierDashboard } from './pages/CashierDashboard';
import { NotFound } from './pages/NotFound';

// Premium Scroll to Top helper on route changes
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <AppProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
          
          {/* Main Global Navigation */}
          <Navbar />

          {/* Core Content Views Grid */}
          <main className="flex-1 pb-16">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/reservation" element={<Reservation />} />
              <Route path="/order" element={<OnlineOrder />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<CustomerDashboard />} />
              <Route path="/track" element={<TrackOrder />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/waiter" element={<WaiterDashboard />} />
              <Route path="/chef" element={<ChefDashboard />} />
              <Route path="/cashier" element={<CashierDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          {/* Footer Coordinates */}
          <Footer />
          
        </div>
      </Router>
    </AppProvider>
  );
}
