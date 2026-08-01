import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Reservation as ReservationType } from '../types';
import { 
  Calendar, 
  Clock, 
  Users, 
  Sparkles, 
  Phone, 
  Mail, 
  User, 
  CheckCircle, 
  FileText, 
  ShieldCheck, 
  BookmarkCheck,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

export const Reservation: React.FC = () => {
  const { addReservation, currentUser } = useApp();

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('2026-07-12');
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Submit Feedback State
  const [confirmedReservation, setConfirmedReservation] = useState<ReservationType | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate logged in user details by default
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      if (currentUser.phone) {
        setPhone(currentUser.phone);
      }
    }
  }, [currentUser]);

  const handleValidate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Please provide your full name.';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Please provide a valid email address.';
    if (!phone.trim()) errs.phone = 'Please provide a telephone number.';
    if (!date) errs.date = 'Please select a dining date.';
    if (!time) errs.time = 'Please select a timing window.';
    if (guests < 1 || guests > 20) errs.guests = 'Reservations must be between 1 and 20 guests.';
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleValidate()) return;

    const newRes = addReservation({
      name,
      email,
      phone,
      date,
      time,
      guests,
      specialRequests,
    });

    setConfirmedReservation(newRes);
  };

  const handleResetForm = () => {
    setConfirmedReservation(null);
    if (!currentUser) {
      setName('');
      setEmail('');
      setPhone('');
    }
    setSpecialRequests('');
  };

  const timeslots = [
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <AnimatePresence mode="wait">
        {!confirmedReservation ? (
          <motion.div
            key="booking-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
          >
            {/* Form Left intro details */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <span className="text-primary-green font-extrabold text-xs uppercase tracking-widest bg-primary-green/15 px-3 py-1.5 rounded-full inline-block">
                  Premium Placement
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                  Reserve Your Saffron Table
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                  Avoid long waiting queues. Securing a reservation at Care Land guarantees immediate seating, custom visual selections, and seasonal menu guides.
                </p>
              </div>

              {/* Informational Cards */}
              <div className="space-y-4 text-slate-700 dark:text-slate-300">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-3 shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-primary-green shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No Booking Fees</h4>
                    <p className="text-xs text-slate-500 pt-0.5">We do not charge tables in advance. Pay solely for what is ordered on your table.</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-3 shadow-sm">
                  <Clock className="w-5 h-5 text-primary-blue shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Flexible Cancellations</h4>
                    <p className="text-xs text-slate-500 pt-0.5">Cancellations or changes can be submitted easily via dashboard up to 2 hours before booking.</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-3 shadow-sm">
                  <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">VIP Events Coordination</h4>
                    <p className="text-xs text-slate-500 pt-0.5">Planning a celebration for over 20 guests? Reach our hosts directly via our Contact page.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Right actual inputs panel */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200/50 dark:border-slate-700/50 p-6 sm:p-8 space-y-6">
              <h2 className="font-display font-bold text-slate-900 dark:text-white text-xl border-b border-slate-100 dark:border-slate-700/60 pb-3 flex items-center space-x-2">
                <BookmarkCheck className="w-5 h-5 text-primary-green" />
                <span>Table Specifications Form</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5 text-sm">
                
                {/* Name & Email Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Marcus Aurelius"
                        className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    {errors.name && <p className="text-xs text-rose-500 font-semibold">{errors.name}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. marcus@example.com"
                        className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    {errors.email && <p className="text-xs text-rose-500 font-semibold">{errors.email}</p>}
                  </div>
                </div>

                {/* Phone & Guests Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Contact Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +1 (555) 789-3210"
                        className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-rose-500 font-semibold">{errors.phone}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Number of Guests</label>
                    <div className="relative">
                      <Users className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="number"
                        min="1"
                        max="20"
                        value={guests}
                        onChange={(e) => setGuests(parseInt(e.target.value) || 2)}
                        className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm font-bold"
                      />
                    </div>
                    {errors.guests && <p className="text-xs text-rose-500 font-semibold">{errors.guests}</p>}
                  </div>
                </div>

                {/* Date & Time Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Dining Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm"
                      />
                    </div>
                    {errors.date && <p className="text-xs text-rose-500 font-semibold">{errors.date}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Preferred Timing Slot</label>
                    <div className="relative">
                      <Clock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400 z-10" />
                      <select
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm cursor-pointer"
                      >
                        {timeslots.map((slot) => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                    {errors.time && <p className="text-xs text-rose-500 font-semibold">{errors.time}</p>}
                  </div>
                </div>

                {/* Special Requests */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Special Requests (Optional)</label>
                  <textarea 
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Birthday anniversary, request wheelchair accessibility, window seat if available, require baby high-chair, allergen safety directives."
                    className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-sm resize-none"
                  />
                </div>

                {/* Submit Trigger */}
                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-lg shadow-primary-green/10 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer mt-2"
                >
                  Secure Table Placement
                </button>
              </form>
            </div>
          </motion.div>
        ) : (
          /* SUCCESS CONFIRMATION RECEIPT */
          <motion.div
            key="success-receipt"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 text-center"
          >
            {/* Header Success Ring */}
            <div className="bg-primary-green py-8 text-white space-y-2 relative">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto text-white">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="font-display font-extrabold text-lg">Table Placement Secured!</h2>
              <p className="text-xs text-slate-100 uppercase tracking-wider">Reference Code: {confirmedReservation.id}</p>
            </div>

            {/* Receipt Body */}
            <div className="p-6 space-y-6 text-sm">
              <p className="text-slate-500 dark:text-slate-400 text-xs">
                Greetings, <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedReservation.name}</span>. Your table allocation has been recorded on our registers. An invitation card has been dispatched to <span className="font-bold">{confirmedReservation.email}</span>.
              </p>

              <div className="border-t border-b border-slate-100 dark:border-slate-800 py-4 space-y-3.5 text-left text-xs text-slate-600 dark:text-slate-400">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-400 uppercase">Dining Date</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedReservation.date}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="font-medium text-slate-400 uppercase">Timing window</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedReservation.time} PM</span>
                </div>

                <div className="flex justify-between">
                  <span className="font-medium text-slate-400 uppercase">Guests Allocated</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedReservation.guests} Persons</span>
                </div>

                <div className="flex justify-between">
                  <span className="font-medium text-slate-400 uppercase">Contact Telephone</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedReservation.phone}</span>
                </div>

                {confirmedReservation.specialRequests && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    <span className="font-medium text-slate-400 uppercase">Special Directives</span>
                    <p className="text-[11px] text-slate-500 italic leading-relaxed">{confirmedReservation.specialRequests}</p>
                  </div>
                )}
              </div>

              {/* Action Rows */}
              <div className="space-y-3">
                <Link
                  to="/dashboard"
                  className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center space-x-2 transition-all"
                >
                  <FileText className="w-4 h-4 text-primary-blue" />
                  <span>Track Booking in Dashboard</span>
                </Link>

                <button
                  onClick={handleResetForm}
                  className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-500 font-bold text-xs transition-all"
                >
                  Book Another Table
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
