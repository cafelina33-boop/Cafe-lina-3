import React, { useState } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle, 
  Sparkles,
  Users,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Contact: React.FC = () => {
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');

  // Submit Feedback
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValidate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Please provide your name.';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Please provide a valid email.';
    if (!message.trim()) errs.message = 'Please input your message body.';
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleValidate()) return;

    // Simulate sending
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-primary-green font-extrabold text-xs uppercase tracking-widest bg-primary-green/15 px-3 py-1.5 rounded-full">
          Get In Touch
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
          Contact Care Land Hosts
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
          Have a wedding celebration to plan? Want to reserve our private wine tasting room, or need assistance with your online order? Reach our staff today.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* LEFT PANEL: CONTACT CARDS & INFO (col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg pb-2 border-b border-slate-100 dark:border-slate-800">
            Support Coordinates
          </h2>

          <div className="grid grid-cols-1 gap-4">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 text-primary-green flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-bold text-slate-800 dark:text-slate-200">Flagship Restaurant Venue</h4>
                <p className="text-slate-500 dark:text-slate-400 text-xs pt-1 leading-relaxed">
                  101 Care Land Boulevard, Westminster, London, SW1A 2JR
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 text-primary-blue flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-bold text-slate-800 dark:text-slate-200">Direct Telephone</h4>
                <p className="text-slate-500 dark:text-slate-400 text-xs pt-1 leading-relaxed">
                  Front Desk: +1 (555) 789-3210 <br />
                  VIP Events Catering: +1 (555) 321-9870
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 text-amber-500 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-bold text-slate-800 dark:text-slate-200">Electronic Mail</h4>
                <p className="text-slate-500 dark:text-slate-400 text-xs pt-1 leading-relaxed">
                  General inquiries: hello@carelandrestaurant.com <br />
                  Chef Partnerships: culinary@carelandrestaurant.com
                </p>
              </div>
            </div>

            {/* Timings */}
            <div className="bg-slate-950 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
              <h4 className="font-display font-bold text-sm text-primary-green flex items-center space-x-1.5 border-b border-slate-800 pb-2">
                <Clock className="w-4 h-4" />
                <span>Service Schedule</span>
              </h4>
              <div className="text-xs space-y-2 text-slate-300">
                <div className="flex justify-between">
                  <span>Weekdays (Mon - Fri)</span>
                  <span className="font-semibold text-white">07:00 AM - 11:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturdays</span>
                  <span className="font-semibold text-white">08:00 AM - 11:30 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sundays & Holidays</span>
                  <span className="font-semibold text-white">08:00 AM - 10:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: INTERACTIVE FORM (col-span-7) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-5">
          <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg pb-2 border-b border-slate-100 dark:border-slate-700/60 flex items-center space-x-2">
            <Mail className="w-5 h-5 text-primary-green" />
            <span>Send An Electronic Message</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-sm relative">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Your Name</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Robert Downey"
                  className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700"
                />
                {errors.name && <p className="text-xs text-rose-500 font-semibold">{errors.name}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Your Email</label>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. robert@example.com"
                  className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700"
                />
                {errors.email && <p className="text-xs text-rose-500 font-semibold">{errors.email}</p>}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Subject Topic</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 cursor-pointer text-slate-600 dark:text-slate-300"
              >
                <option value="General Inquiry">General Dining Inquiry</option>
                <option value="VIP Private Events">VIP Private Chambers & Events</option>
                <option value="Chef Sourcing Collaboration">Supplier / Culinary Sourcing Partnership</option>
                <option value="Order Feedback">Online Order Feedback & Issues</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Detailed Message</label>
              <textarea 
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can our culinary host team accommodate your schedules today?"
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 resize-none"
              />
              {errors.message && <p className="text-xs text-rose-500 font-semibold">{errors.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-md shadow-primary-green/10 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer mt-1 flex items-center justify-center space-x-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Dispatch Message</span>
            </button>

            {/* Success floating notification */}
            <AnimatePresence>
              {sent && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-emerald-50 dark:bg-slate-900 border border-primary-green/30 p-4 rounded-xl flex items-center space-x-3 text-xs text-slate-700 dark:text-slate-300 mt-4 animate-fade-in"
                >
                  <CheckCircle className="w-5 h-5 text-primary-green shrink-0 animate-bounce" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-white block">Message Dispatched Successfully!</span>
                    Our events and dining coordinators will email a response within 12 hours.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

      </div>
    </div>
  );
};
