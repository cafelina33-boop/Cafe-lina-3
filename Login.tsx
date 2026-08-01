import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CareLandLogo } from '../components/CareLandLogo';
import { 
  Mail, 
  Lock, 
  LogIn, 
  ShieldAlert, 
  User, 
  Sparkles, 
  Key, 
  ClipboardList, 
  ChefHat, 
  Banknote, 
  Shield, 
  Users,
  Truck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Login: React.FC = () => {
  const { loginUser, staff } = useApp();
  const navigate = useNavigate();

  // Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<'customer' | 'waiter' | 'chef' | 'cashier' | 'admin' | 'manager' | 'delivery'>('customer');

  const roleConfigs = {
    customer: {
      title: 'Customer Sign In',
      amharicTitle: 'የደንበኛ መግቢያ',
      description: 'Order delicious meals, track delivery, and explore local Ethiopian recipes.',
      icon: <User className="w-8 h-8 text-indigo-500" />,
      themeColor: 'indigo',
      focusRing: 'focus:ring-indigo-500',
      submitBg: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
      presetEmail: 'meymunamohammed853@gmail.com',
      badgeBg: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
    },
    waiter: {
      title: 'Waiter Sign In',
      amharicTitle: 'የአስተናጋጅ መግቢያ',
      description: 'Manage active dine-in tables, send instant orders, and handle cash collects.',
      icon: <ClipboardList className="w-8 h-8 text-rose-500" />,
      themeColor: 'rose',
      focusRing: 'focus:ring-rose-500',
      submitBg: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500',
      presetEmail: 'waiter@careland.com',
      badgeBg: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
    },
    chef: {
      title: 'Chef Sign In',
      amharicTitle: 'የሼፍ መግቢያ',
      description: 'Monitor kitchen order queue, update preparation state, and track pantry inventory.',
      icon: <ChefHat className="w-8 h-8 text-amber-500" />,
      themeColor: 'amber',
      focusRing: 'focus:ring-amber-500',
      submitBg: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
      presetEmail: 'marcus@careland.com',
      badgeBg: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    },
    cashier: {
      title: 'Cashier Sign In',
      amharicTitle: 'የካሺር መግቢያ',
      description: 'Process customer payments, print digital receipts, and view settlement totals.',
      icon: <Banknote className="w-8 h-8 text-emerald-500" />,
      themeColor: 'emerald',
      focusRing: 'focus:ring-emerald-500',
      submitBg: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500',
      presetEmail: 'helen@careland.com',
      badgeBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    },
    admin: {
      title: 'Admin Director Sign In',
      amharicTitle: 'የአስተዳዳሪ መግቢያ',
      description: 'Manage staff directory, review sales analytics, update products, and configure settings.',
      icon: <Shield className="w-8 h-8 text-sky-500" />,
      themeColor: 'sky',
      focusRing: 'focus:ring-sky-500',
      submitBg: 'bg-sky-600 hover:bg-sky-700 focus:ring-sky-500',
      presetEmail: 'admin@careland.com',
      badgeBg: 'bg-sky-500/10 text-sky-500 border-sky-500/20'
    },
    manager: {
      title: 'Store Manager Sign In',
      amharicTitle: 'የማናጀር መግቢያ',
      description: 'Review restaurant performance, manage active staff, and coordinate store operations.',
      icon: <Users className="w-8 h-8 text-teal-500" />,
      themeColor: 'teal',
      focusRing: 'focus:ring-teal-500',
      submitBg: 'bg-teal-600 hover:bg-teal-700 focus:ring-teal-500',
      presetEmail: 'manager@careland.com',
      badgeBg: 'bg-teal-500/10 text-teal-500 border-teal-500/20'
    },
    delivery: {
      title: 'Delivery Driver Sign In',
      amharicTitle: 'የአቅርቦት ሰራተኛ መግቢያ',
      description: 'Review dispatch routes, manage customer drops, and complete food delivery logistics.',
      icon: <Truck className="w-8 h-8 text-purple-500" />,
      themeColor: 'purple',
      focusRing: 'focus:ring-purple-500',
      submitBg: 'bg-purple-600 hover:bg-purple-700 focus:ring-purple-500',
      presetEmail: 'delivery@careland.com',
      badgeBg: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please provide your Room/Table Number or Email.');
      return;
    }

    if (selectedRole !== 'customer' && !/\S+@\S+\.\S+/.test(email)) {
      setError('Provide a valid email address.');
      return;
    }

    try {
      const success = await loginUser(email, password);
      if (success) {
        const saved = localStorage.getItem('careland_user');
        const usr = saved ? JSON.parse(saved) : null;
        
        if (usr) {
          if (usr.role === 'admin' || usr.role === 'manager') {
            navigate('/admin');
          } else if (usr.role === 'waiter') {
            navigate('/waiter');
          } else if (usr.role === 'chef') {
            navigate('/chef');
          } else if (usr.role === 'cashier') {
            navigate('/cashier');
          } else {
            navigate('/dashboard');
          }
        } else {
          navigate('/dashboard');
        }
      } else {
        setError('Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  // Role selector handler - switches the visual role layout without erasing what the user typed!
  const handleRoleTabClick = (roleKey: 'customer' | 'waiter' | 'chef' | 'cashier' | 'admin' | 'manager') => {
    setSelectedRole(roleKey);
    setError('');
  };

  // Explicitly autofill the default credentials for the current role if desired
  const handleAutofillDemo = () => {
    let emailVal = 'meymunamohammed853@gmail.com';
    let passVal = 'careland123';
    let presetLabel = 'Customer';

    if (selectedRole === 'waiter') {
      emailVal = 'waiter@careland.com';
      presetLabel = 'Waiter';
    } else if (selectedRole === 'chef') {
      emailVal = 'marcus@careland.com';
      presetLabel = 'Chef';
    } else if (selectedRole === 'cashier') {
      emailVal = 'helen@careland.com';
      presetLabel = 'Cashier';
    } else if (selectedRole === 'admin') {
      emailVal = 'admin@careland.com';
      presetLabel = 'Admin Director';
    } else if (selectedRole === 'manager') {
      emailVal = 'manager@careland.com';
      presetLabel = 'Store Manager';
    }

    setEmail(emailVal);
    setPassword(passVal);
    setActivePreset(presetLabel);
    setError('');
  };

  const isAdminOrManagerActive = selectedRole === 'admin' || selectedRole === 'manager';

  return (
    <div className="max-w-5xl mx-auto my-12 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Sign In Form Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-6"
        >
        {/* Dynamic Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedRole}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="p-3.5 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-700/50 shadow-sm mb-2"
              >
                {roleConfigs[selectedRole].icon}
              </motion.div>
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedRole + '_texts'}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="space-y-1"
            >
              <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider block">
                {roleConfigs[selectedRole].amharicTitle}
              </span>
              <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">
                {roleConfigs[selectedRole].title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed pt-1">
                {roleConfigs[selectedRole].description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Choose Sign-In Role Form Layout */}
        <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center flex items-center justify-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Choose Sign-In Role</span>
          </p>
          
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <button
              onClick={() => handleRoleTabClick('customer')}
              className={`py-2 px-2.5 rounded-xl font-bold transition-all cursor-pointer text-center border text-xs flex items-center justify-center space-x-1 ${
                selectedRole === 'customer'
                  ? 'bg-indigo-500 text-white border-indigo-600 shadow-sm'
                  : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-transparent'
              }`}
              type="button"
            >
              <span>👩‍🍳 Customer</span>
            </button>
            <button
              onClick={() => handleRoleTabClick('waiter')}
              className={`py-2 px-2.5 rounded-xl font-bold transition-all cursor-pointer text-center border text-xs flex items-center justify-center space-x-1 ${
                selectedRole === 'waiter'
                  ? 'bg-rose-500 text-white border-rose-600 shadow-sm'
                  : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 border-transparent'
              }`}
              type="button"
            >
              <span>🤵 Waiter</span>
            </button>
            <button
              onClick={() => handleRoleTabClick('chef')}
              className={`py-2 px-2.5 rounded-xl font-bold transition-all cursor-pointer text-center border text-xs flex items-center justify-center space-x-1 ${
                selectedRole === 'chef'
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 dark:text-amber-400 border-transparent'
              }`}
              type="button"
            >
              <span>🍳 Chef</span>
            </button>
            <button
              onClick={() => handleRoleTabClick('cashier')}
              className={`py-2 px-2.5 rounded-xl font-bold transition-all cursor-pointer text-center border text-xs flex items-center justify-center space-x-1 ${
                selectedRole === 'cashier'
                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border-transparent'
              }`}
              type="button"
            >
              <span>💵 Cashier</span>
            </button>
            <button
              onClick={() => handleRoleTabClick('admin')}
              className={`col-span-2 py-2.5 px-2.5 rounded-xl font-bold transition-all cursor-pointer text-center border text-xs flex items-center justify-center space-x-1 ${
                isAdminOrManagerActive
                  ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
                  : 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 dark:text-sky-400 border-transparent'
              }`}
              type="button"
            >
              <span>🛡️ Admin / Manager</span>
            </button>
          </div>
        </div>

        {/* Main Sign In Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
          <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs">
            <span className="text-slate-500">Need the default testing account?</span>
            <button
              type="button"
              onClick={handleAutofillDemo}
              className="font-bold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 flex items-center space-x-1 cursor-pointer bg-slate-100 dark:bg-slate-800 py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Autofill Demo</span>
            </button>
          </div>

          {activePreset && (
            <div className={`border ${roleConfigs[selectedRole].badgeBg} text-xs py-2 px-3 rounded-xl flex items-center space-x-1.5 font-medium animate-pulse`}>
              <Key className="w-3.5 h-3.5 flex-shrink-0 text-amber-500" />
              <span>Selected <strong>{activePreset}</strong> preset! Password autofilled (careland123). Click <strong>Sign In</strong> below.</span>
            </div>
          )}

          {/* Nested Selector for Admin / Manager inside Admin Sign In Form */}
          {isAdminOrManagerActive && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Select Admin Role Profile</label>
              <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('admin');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                    selectedRole === 'admin' 
                      ? 'bg-white dark:bg-slate-800 text-sky-500 shadow-sm' 
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Director</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('manager');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                    selectedRole === 'manager' 
                      ? 'bg-white dark:bg-slate-800 text-teal-500 shadow-sm' 
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Store Manager</span>
                </button>
              </div>
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">
              {selectedRole === 'customer' ? 'Room / Table Number (የክፍል/ጠረጴዛ ቁጥር)' : 'Email Address'}
            </label>
            <div className="relative">
              {selectedRole === 'customer' ? (
                <Key className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              ) : (
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              )}
              <input 
                type={selectedRole === 'customer' ? 'text' : 'email'}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setActivePreset(null);
                }}
                placeholder={selectedRole === 'customer' ? 'e.g. Room 204 or Table 12' : 'meymunamohammed853@gmail.com'}
                className={`w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 ${roleConfigs[selectedRole].focusRing} border border-slate-200 dark:border-slate-700 transition-all`}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Secure Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setActivePreset(null);
                }}
                placeholder="• • • • • • • •"
                className={`w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 ${roleConfigs[selectedRole].focusRing} border border-slate-200 dark:border-slate-700 transition-all`}
                required
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-500 font-semibold">{error}</p>}

          <button
            type="submit"
            className={`w-full py-3 rounded-xl ${roleConfigs[selectedRole].submitBg} text-white font-bold text-sm shadow-md flex items-center justify-center space-x-1.5 cursor-pointer mt-1 transition-all duration-200`}
          >
            <LogIn className="w-4 h-4" />
            <span>Securely Sign In</span>
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700">
          <span>Don't have a profile yet? </span>
          <Link to="/register" className="text-indigo-500 dark:text-indigo-400 font-bold hover:underline">Register now</Link>
        </div>
      </motion.div>

      {/* Right side: Registered Staff Directory */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-500" />
            <h2 className="font-sans font-extrabold text-base text-slate-900 dark:text-white">
              የተመዘገቡ ሰራተኞች (Staff Directory)
            </h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Registered staff members can log in using their email and password below.
          </p>
        </div>

        <div className="space-y-3 overflow-y-auto max-h-[440px] pr-1">
          {staff && staff.filter(m => m.role !== 'customer').length > 0 ? (
            staff.filter(m => m.role !== 'customer').map((member) => {
              const isWaiter = member.role === 'waiter';
              const isChef = member.role === 'chef';
              const isCashier = member.role === 'cashier';
              const isManager = member.role === 'manager';
              const isDocAdmin = member.role === 'admin';

              let roleBadgeColor = 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300';
              let roleIcon = '👤';
              let amharicRoleName = 'ሰራተኛ';
              if (isWaiter) { 
                roleBadgeColor = 'bg-rose-500/10 text-rose-500 border border-rose-500/20'; 
                roleIcon = '🤵'; 
                amharicRoleName = 'አስተናጋጅ (Waiter)';
              } else if (isChef) { 
                roleBadgeColor = 'bg-amber-500/10 text-amber-500 border border-amber-500/20'; 
                roleIcon = '🍳'; 
                amharicRoleName = 'ሼፍ (Chef)';
              } else if (isCashier) { 
                roleBadgeColor = 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'; 
                roleIcon = '💵'; 
                amharicRoleName = 'ካሺር (Cashier)';
              } else if (isManager) { 
                roleBadgeColor = 'bg-teal-500/10 text-teal-500 border border-teal-500/20'; 
                roleIcon = '👥'; 
                amharicRoleName = 'ማናጀር (Manager)';
              } else if (isDocAdmin) { 
                roleBadgeColor = 'bg-sky-500/10 text-sky-500 border border-sky-500/20'; 
                roleIcon = '🛡️'; 
                amharicRoleName = 'አድሚን (Admin)';
              }

              return (
                <div key={member.id} className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col space-y-2.5 text-xs transition-all hover:border-slate-300 dark:hover:border-slate-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white flex items-center space-x-1">
                        <span>{member.name}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{member.email}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase flex items-center space-x-1 ${roleBadgeColor}`}>
                      <span>{roleIcon}</span>
                      <span>{member.role}</span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700/60 text-[11px]">
                    <div className="font-mono text-slate-500 dark:text-slate-400">
                      <p className="truncate max-w-[170px]">
                        🔑 Pass: <span className="font-bold text-slate-800 dark:text-slate-200">{member.password || 'careland123'}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(member.email);
                        setPassword(member.password || 'careland123');
                        setSelectedRole(member.role as any);
                        setActivePreset(member.name);
                        setError('');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="py-1 px-2.5 bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg font-black text-[10px] transition-all cursor-pointer shadow-sm flex items-center space-x-1"
                    >
                      <Key className="w-3 h-3" />
                      <span>Use Account</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
              <p className="font-bold text-xs">No Custom Staff Ranks Registered</p>
              <p className="text-[10px] max-w-xs mx-auto leading-relaxed">
                Go to <strong>Admin Dashboard &gt; Shift Rosters</strong> and click <strong>REGISTER STAFF MEMBER</strong> to populate your restaurant roster database.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
};
