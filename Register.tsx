import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CareLandLogo } from '../components/CareLandLogo';
import { UserPlus, Mail, Lock, Phone, User, CheckCircle, Key } from 'lucide-react';
import { motion } from 'motion/react';

export const Register: React.FC = () => {
  const { registerUser } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValidate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Please provide your name.';
    if (!email.trim()) {
      errs.email = 'Please provide your Room or Table Number.';
    }
    if (!phone.trim()) errs.phone = 'Phone number is required.';
    if (password.length < 6) errs.password = 'Password must be at least 6 characters.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleValidate()) return;

    setLoading(true);
    setErrors({});
    try {
      const success = await registerUser(name, email, phone, password);
      if (success) {
        navigate('/dashboard'); // Route directly to customer dashboard
      } else {
        setErrors({ form: 'Registration failed. Please check your credentials.' });
      }
    } catch (err: any) {
      setErrors({ form: err.message || 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4 text-sm">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-6"
      >
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <CareLandLogo size={56} showText={false} />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">
            Create Free Profile
          </h1>
          <p className="text-xs text-slate-400">
            Securely register your contact details for speedier checkouts and table placements.
          </p>
        </div>

        {errors.form && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-500 font-bold">
            {errors.form}
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Full Name (ሙሉ ስም)</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Abebe Kebede"
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                required
              />
            </div>
            {errors.name && <p className="text-xs text-rose-500 font-semibold">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Room / Table Number (የክፍል / ጠረጴዛ ቁጥር)</label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. Room 204 or Table 12"
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                required
              />
            </div>
            {errors.email && <p className="text-xs text-rose-500 font-semibold">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Contact Telephone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 789-3210"
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                required
              />
            </div>
            {errors.phone && <p className="text-xs text-rose-500 font-semibold">{errors.phone}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Password (Min 6 chars)</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="• • • • • •"
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                required
              />
            </div>
            {errors.password && <p className="text-xs text-rose-500 font-semibold">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-md flex items-center justify-center space-x-1.5 cursor-pointer mt-1 disabled:opacity-50"
          >
            {loading ? (
              <span>Registering Profile...</span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Register & Log In</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700">
          <span>Already registered? </span>
          <Link to="/login" className="text-primary-green font-bold hover:underline">Sign in instead</Link>
        </div>
      </motion.div>
    </div>
  );
};
