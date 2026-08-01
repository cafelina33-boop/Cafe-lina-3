import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CareLandLogo } from './CareLandLogo';
import { 
  Utensils, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  ChevronRight, 
  Facebook, 
  Instagram, 
  Send,
  Sparkles,
  MessageSquare
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings } = useApp();
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const brandName = settings?.restaurantName || 'Cafe Lina';
  const aboutText = settings?.aboutExcerpt || 'Welcome to Cafe Lina. We blend artisan specialty coffee, freshly baked delicacies, organic gourmet meals, and an exquisite dining atmosphere to bring you an unforgettable culinary escape.';
  const phoneNo = settings?.phone || '+1 (555) 333-4444';
  const emailAddr = settings?.restaurantEmail || 'hello@cafelina.com';
  const streetAddr = settings?.address || '101 Cafe Lina Way, London';
  const hours = settings?.businessHours || '7:00 AM - 11:00 PM';

  return (
    <footer className="bg-slate-900 text-slate-300 dark:bg-black pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center">
              <CareLandLogo size={42} isDark={true} />
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed pt-2">
              {aboutText}
            </p>
            <div className="flex space-x-3 pt-2">
              {settings?.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-[#7A1A1E] text-white flex items-center justify-center transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings?.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-[#7A1A1E] text-white flex items-center justify-center transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings?.telegramUrl && (
                <a href={settings.telegramUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-[#7A1A1E] text-white flex items-center justify-center transition-colors">
                  <MessageSquare className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Opening Hours */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg text-white relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-12 after:h-0.5 after:bg-[#7A1A1E] pb-2">
              Opening Hours
            </h3>
            <ul className="space-y-3 text-sm pt-2">
              <li className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <span className="text-slate-400">Daily Service:</span>
                <span className="text-white font-medium">{hours}</span>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <span className="text-slate-400">Breakfast & Coffee:</span>
                <span className="text-white font-medium">07:00 AM - 11:30 AM</span>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <span className="text-slate-400">Gourmet Lunch & Dinner:</span>
                <span className="text-white font-medium">12:00 PM - 11:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg text-white relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-12 after:h-0.5 after:bg-[#7A1A1E] pb-2">
              Useful Links
            </h3>
            <ul className="space-y-2.5 text-sm pt-2">
              {[
                { name: 'Our Full Menu', path: '/menu' },
                { name: 'Book a Table', path: '/reservation' },
                { name: 'Order Food Online', path: '/order' },
                { name: 'Interactive Gallery', path: '/gallery' },
                { name: 'About Our Chefs', path: '/about' },
                { name: 'Contact & Support', path: '/contact' }
              ].map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path} 
                    className="flex items-center text-slate-400 hover:text-amber-400 transition-colors group text-sm"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-amber-400 transition-colors mr-1" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg text-white relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-12 after:h-0.5 after:bg-[#7A1A1E] pb-2">
              Culinary Dispatch
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed pt-2">
              Subscribe to unlock seasonal recipes, priority reservations, and secret culinary workshop invitations.
            </p>
            
            <form onSubmit={handleSubscribe} className="pt-2">
              <div className="relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email" 
                  className="w-full bg-slate-800 text-white rounded-xl py-3 px-4 pr-12 focus:outline-none focus:ring-2 focus:ring-[#7A1A1E] border border-slate-700 text-sm placeholder:text-slate-500 transition-all"
                  required
                />
                <button 
                  type="submit" 
                  className="absolute right-1.5 top-1.5 w-9 h-9 rounded-lg bg-[#7A1A1E] text-white flex items-center justify-center hover:bg-[#5C1316] transition-all shadow-md shadow-[#7A1A1E]/20 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>

            {subscribed && (
              <div className="flex items-center space-x-1.5 text-xs text-amber-400 bg-amber-400/10 p-2 rounded-lg animate-fade-in border border-amber-400/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>You are on the VIP club mailing list!</span>
              </div>
            )}
          </div>
        </div>

        {/* Contact Info Footer Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-8 border-t border-b border-slate-800/80 mb-8 text-sm">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Find Us</p>
              <p className="text-xs text-slate-400">{streetAddr}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Call Us</p>
              <p className="text-xs text-slate-400">{phoneNo}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Email Us</p>
              <p className="text-xs text-slate-400">{emailAddr}</p>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 space-y-4 sm:space-y-0">
          <p>© 2026 {brandName}. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-amber-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-amber-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-amber-400 transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
