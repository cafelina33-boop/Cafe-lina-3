import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CareLandLogo } from './CareLandLogo';
import { 
  Utensils, 
  ShoppingCart, 
  Heart, 
  User, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  LogOut, 
  LayoutDashboard, 
  ShieldAlert,
  ShoppingBag,
  Phone,
  Clock,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const { cart, wishlist, currentUser, darkMode, toggleDarkMode, logoutUser, settings } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Menu', path: '/menu' },
    { name: 'Online Order', path: '/order' },
    { name: 'Track Order', path: '/track' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Reservation', path: '/reservation' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <div className="sticky top-0 z-50">
      {/* Top Announcement & Header Contact Bar */}
      <div className="bg-[#7A1A1E] text-amber-100 text-[11px] sm:text-xs py-1.5 px-4 font-medium border-b border-amber-900/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1 sm:gap-4 text-center sm:text-left">
          <div className="flex items-center space-x-2 truncate">
            <span className="font-bold tracking-wide uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded text-[10px]">
              Announcements
            </span>
            <span className="truncate">
              {settings?.headerNotice || "⚡ Enjoy 15% OFF your first online order with code CAFELINA15!"}
            </span>
          </div>
          <div className="hidden md:flex items-center space-x-4 shrink-0 text-[11px]">
            {settings?.phone && (
              <a href={`tel:${settings.phone}`} className="flex items-center space-x-1 hover:text-white transition-colors">
                <Phone className="w-3 h-3 text-amber-400" />
                <span>{settings.phone}</span>
              </a>
            )}
            {settings?.businessHours && (
              <span className="flex items-center space-x-1 text-amber-200/80">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>{settings.businessHours}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <nav className="glass dark:glass-dark transition-all duration-300 shadow-sm border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center group">
              <CareLandLogo size={44} isDark={darkMode} />
            </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative py-2 font-medium text-sm transition-all duration-200 hover:text-[#7A1A1E] dark:hover:text-amber-400 ${
                  isActive(link.path) 
                    ? 'text-[#7A1A1E] dark:text-amber-400 font-bold' 
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {link.name}
                {isActive(link.path) && (
                  <motion.div 
                    layoutId="activeNavIndicator" 
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7A1A1E] dark:bg-amber-400 rounded-full" 
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Action Icons */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </button>

            {/* Wishlist Link */}
            <Link
              to="/menu?favorites=true"
              className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Heart className="w-5 h-5 hover:fill-rose-500 hover:text-rose-500 transition-colors" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Link */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary-blue text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                  {totalCartItems}
                </span>
              )}
            </Link>

            {/* Auth / Dashboard */}
            {currentUser ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                <Link
                  to={
                    currentUser.role === 'admin' || currentUser.role === 'manager' ? '/admin' :
                    currentUser.role === 'waiter' ? '/waiter' :
                    currentUser.role === 'chef' ? '/chef' :
                    currentUser.role === 'cashier' ? '/cashier' :
                    '/dashboard'
                  }
                  className="flex items-center space-x-2 p-1.5 pr-3 rounded-xl bg-[#7A1A1E]/10 hover:bg-[#7A1A1E]/20 text-[#7A1A1E] dark:text-amber-300 font-medium text-xs transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#7A1A1E] text-white flex items-center justify-center font-bold">
                    {currentUser.role === 'admin' || currentUser.role === 'manager' ? <ShieldAlert className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className="text-left hidden xl:block">
                    <p className="font-bold text-slate-700 dark:text-slate-200 max-w-[100px] truncate leading-tight">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase font-semibold">
                      {currentUser.role}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={logoutUser}
                  className="p-2.5 text-slate-400 hover:text-rose-500 transition-colors rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-1 px-5 py-2.5 rounded-xl bg-[#7A1A1E] hover:bg-[#5C1316] text-white font-medium text-sm shadow-md shadow-[#7A1A1E]/20 hover:shadow-lg transition-all"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile Actions and Hamburger */}
          <div className="flex items-center space-x-3 lg:hidden">
            {/* Theme Toggle (Mobile) */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Cart Link (Mobile) */}
            <Link
              to="/cart"
              className="relative p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              <ShoppingCart className="w-4 h-4" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-primary-blue text-white text-[9px] font-bold flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </Link>

            {/* Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2.5 rounded-xl font-medium text-base ${
                    isActive(link.path)
                      ? 'bg-primary-green/10 text-primary-green'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <Link
                  to="/menu?favorites=true"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-300"
                >
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  <span>Favorites ({wishlist.length})</span>
                </Link>

                {currentUser ? (
                  <div className="space-y-2">
                    <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/50">
                      <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                        {currentUser.name}
                      </p>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">
                        {currentUser.role}
                      </p>
                    </div>
                    
                     <Link
                      to={
                        currentUser.role === 'admin' || currentUser.role === 'manager' ? '/admin' :
                        currentUser.role === 'waiter' ? '/waiter' :
                        currentUser.role === 'chef' ? '/chef' :
                        currentUser.role === 'cashier' ? '/cashier' :
                        '/dashboard'
                      }
                      onClick={() => setIsOpen(false)}
                      className="flex items-center space-x-2 px-3 py-2.5 rounded-xl bg-primary-green text-white font-medium text-sm justify-center"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>
                        View {
                          currentUser.role === 'admin' || currentUser.role === 'manager' ? 'Admin Panel' :
                          currentUser.role === 'waiter' ? 'Waiter Dashboard' :
                          currentUser.role === 'chef' ? 'Chef Dashboard' :
                          currentUser.role === 'cashier' ? 'Cashier Dashboard' :
                          'My Dashboard'
                        }
                      </span>
                    </Link>

                    <button
                      onClick={() => {
                        logoutUser();
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2.5 rounded-xl border border-rose-200 dark:border-rose-950 text-rose-500 font-medium text-sm justify-center"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-2 px-3 py-3 rounded-xl bg-primary-blue text-white font-medium justify-center shadow-md shadow-primary-blue/20"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign In to Account</span>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
    </div>
  );
};
