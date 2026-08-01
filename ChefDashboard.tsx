import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, Utensils, CheckCircle, RefreshCw, LogOut, Clock, Layers, ShieldAlert,
  Mail, Lock, LogIn
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ChefDashboard: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderFields, currentUser, logoutUser, loginUser } = useApp();
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Guard login states
  const [guardEmail, setGuardEmail] = useState('marcus@careland.com');
  const [guardPassword, setGuardPassword] = useState('');
  const [guardError, setGuardError] = useState('');
  const [guardLoading, setGuardLoading] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const handleGuardLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardError('');
    setGuardLoading(true);
    try {
      const success = await loginUser(guardEmail, guardPassword);
      if (success) {
        // Fetch saved user role to verify
        const saved = localStorage.getItem('careland_user');
        const usr = saved ? JSON.parse(saved) : null;
        if (!usr || usr.role !== 'chef') {
          setGuardError('Role mismatch. This login is for Chefs only.');
          logoutUser();
        }
      } else {
        setGuardError('Authentication failed. Check your email and password.');
      }
    } catch (err: any) {
      setGuardError(err.message || 'Authentication failed.');
    } finally {
      setGuardLoading(false);
    }
  };

  // Guard access: Only chefs, admins, and managers are allowed in
  if (!currentUser || (currentUser.role !== 'chef' && currentUser.role !== 'admin' && currentUser.role !== 'manager')) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-6 shadow-xl">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center text-orange-500">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">Chef Staff Gateway</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Please enter your **Chef credentials** to access the kitchen preparation and recipe list.
          </p>
        </div>

        <form onSubmit={handleGuardLogin} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Chef Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="email"
                value={guardEmail}
                onChange={(e) => setGuardEmail(e.target.value)}
                placeholder="marcus@careland.com"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-orange-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Chef Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="password"
                value={guardPassword}
                onChange={(e) => setGuardPassword(e.target.value)}
                placeholder="• • • • • • • •"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-orange-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>

          {guardError && (
            <p className="text-xs text-rose-500 font-semibold text-center bg-rose-500/10 py-2 rounded-xl">
              ⚠️ {guardError}
            </p>
          )}

          <button
            type="submit"
            disabled={guardLoading}
            className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-orange-500/10 flex items-center justify-center space-x-1.5"
          >
            {guardLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Verify & Unlock Kitchen</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <button 
            onClick={() => navigate('/login')} 
            className="text-[11px] font-bold text-slate-400 hover:text-orange-500 transition-colors"
          >
            ← Return to General Login
          </button>
        </div>
      </div>
    );
  }

  // Filter orders in preparing status
  const preparingOrders = orders.filter(o => o.status === 'Preparing');
  const allChefOrders = orders.filter(o => o.status === 'Preparing' || o.status === 'Ready for Pickup');

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleCompletePrep = async (orderId: string) => {
    const chefName = currentUser?.name || 'Chef Marcus Samuelsson';
    await updateOrderFields(orderId, {
      status: 'Ready for Pickup',
      preparedByChef: chefName
    }, `Chef ${chefName} finished cooking all items. Sent back to waiters.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="chef-dashboard">
      {currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager') && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-xs py-2.5 px-4 rounded-2xl flex items-center justify-between font-semibold">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>👑 <strong>Admin Supervisor View</strong>: You are viewing this Chef dashboard with supervisory bypass permissions.</span>
          </div>
        </div>
      )}
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulse"></span>
            <span className="text-[10px] font-black uppercase text-orange-500 tracking-wider">Kitchen Production Control</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight flex items-center">
            <Flame className="w-6 h-6 text-orange-500 mr-2" />
            <span>Chef Kitchen Dashboard</span>
          </h1>
          <p className="text-xs text-slate-400">
            Station: <span className="font-bold text-slate-600 dark:text-slate-200">Main Grill & Prep Counter</span> | Chef: <span className="font-bold text-slate-600 dark:text-slate-200">{currentUser?.name || 'Chef Marcus'}</span>
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={handleRefresh}
            className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100 dark:border-rose-900/30 hover:bg-rose-100 dark:hover:bg-rose-950/40 transition-all font-bold text-xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Active Prep Load</span>
          <p className="text-xl font-black text-slate-900 dark:text-white">{preparingOrders.length} orders</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Average Prep Pace</span>
          <p className="text-xl font-black text-slate-900 dark:text-white">12 minutes</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Kitchen Heat Index</span>
          <p className="text-xl font-black text-emerald-500">Perfect 🟢</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Finished Today</span>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {orders.filter(o => o.status === 'Ready for Pickup' || o.status === 'Delivered').length} meals
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="space-y-6">
        <h2 className="font-display font-extrabold text-lg text-slate-900 dark:text-white flex items-center space-x-2">
          <Utensils className="w-5 h-5 text-orange-500" />
          <span>Active Cooking Board ({preparingOrders.length} Pending Cook)</span>
        </h2>

        {preparingOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-16 text-center border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center text-orange-500">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="font-display font-extrabold text-slate-800 dark:text-white">All Clear! No Active Tickets</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Any order accepted and submitted by the Waiters will instantly flash onto your board. Keep those pans warm!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {preparingOrders.map((order) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-l-4 border-l-orange-500 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-black text-orange-500 uppercase tracking-wider flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          <span>Preparing Ticket</span>
                        </span>
                        <h3 className="font-display font-black text-lg text-slate-900 dark:text-white mt-1">
                          {order.id}
                        </h3>
                        <p className="text-[10px] text-slate-400">Placed: {order.date}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md font-mono text-[10px] font-bold">
                        {order.orderType === 'delivery' ? '🚗 DEL' : '🍽️ DINE'}
                      </span>
                    </div>

                    {/* Customer Notes */}
                    {order.comment && (
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 rounded-xl">
                        <p className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-wider">⚠️ Special Preparation Note:</p>
                        <p className="text-xs text-amber-950 dark:text-amber-100 font-black italic mt-1 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                          "{order.comment}"
                        </p>
                      </div>
                    )}

                    {/* Customer Payment Receipt for Verification */}
                    {order.receiptFileUrl && (
                      <div className="p-3 bg-sky-50 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/20 rounded-xl space-y-1.5">
                        <p className="text-[10px] font-black text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center gap-1">
                          📄 Customer Payment Receipt (የደረሰኝ ፎቶ)
                        </p>
                        <a href={order.receiptFileUrl} target="_blank" rel="noreferrer" className="block relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 max-h-36 group bg-slate-100 dark:bg-slate-900/50">
                          <img 
                            src={order.receiptFileUrl} 
                            alt="Payment Receipt" 
                            className="w-full object-contain max-h-36 group-hover:scale-[1.02] transition-transform"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                            View Full Size ↗
                          </div>
                        </a>
                      </div>
                    )}

                    {/* Items */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center">
                        <Layers className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        <span>Ingredients List & Photos</span>
                      </p>
                      <div className="space-y-2 divide-y divide-slate-100 dark:divide-slate-800/40">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex flex-col space-y-2 pt-2 first:pt-0">
                            <div className="flex items-center space-x-3">
                              {item.food?.image ? (
                                <img 
                                  src={item.food.image} 
                                  alt={item.food.name} 
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-800 shrink-0" 
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-400 font-bold">
                                  🍽️
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-slate-900 dark:text-white truncate">
                                  {item.food?.name}
                                </p>
                                {item.food?.prepTime && (
                                  <p className="text-[10px] text-slate-400">Prep Pace: {item.food.prepTime}</p>
                                )}
                              </div>
                              <span className="bg-orange-500/10 text-orange-500 px-2.5 py-1 rounded-lg text-xs font-black shrink-0">
                                × {item.quantity}
                              </span>
                            </div>

                            {/* Diet Customizations (Additions / Removals) */}
                            {item.customInstructions && (
                              <div className="ml-1 md:ml-2 pl-3 border-l-2 border-red-500 bg-red-50/50 dark:bg-red-950/10 py-1.5 px-2 rounded-r-lg">
                                <p className="text-[10px] font-black text-red-500 uppercase tracking-wide">
                                  🚨 DIET CUSTOMIZATION (ማስተካከያ):
                                </p>
                                <p className="text-xs font-black text-red-700 dark:text-red-400 tracking-tight leading-snug mt-0.5">
                                  {item.customInstructions}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Staff Audit Tracking */}
                    {(order.acceptedByWaiter || order.preparedByChef || order.paymentCollectedByWaiter || order.approvedByCashier) && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] text-left">
                        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">Order Logs & Ownership</p>
                        {order.acceptedByWaiter && (
                          <div className="flex justify-between items-center text-slate-500">
                            <span>Accepted By Waiter:</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">👤 {order.acceptedByWaiter}</span>
                          </div>
                        )}
                        {order.preparedByChef && (
                          <div className="flex justify-between items-center text-slate-500">
                            <span>Prepared By Chef:</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">🍳 {order.preparedByChef}</span>
                          </div>
                        )}
                        {order.paymentCollectedByWaiter && (
                          <div className="flex justify-between items-center text-slate-500">
                            <span>Collected By Waiter:</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">💵 {order.paymentCollectedByWaiter}</span>
                          </div>
                        )}
                        {order.approvedByCashier && (
                          <div className="flex justify-between items-center text-slate-500">
                            <span>Approved By Cashier:</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">🛡️ {order.approvedByCashier}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Ready to Service Button */}
                  <button
                    onClick={() => handleCompletePrep(order.id)}
                    className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-orange-500/10 mt-4 cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Prep Finished: Send back</span>
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Kitchen Order log */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden mt-8">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-sans font-black text-sm text-slate-900 dark:text-white uppercase tracking-wider">
            Station History & Active Batches
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-500">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-4">Ticket</th>
                <th className="px-6 py-4">Dishes</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Time Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {allChefOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                  <td className="px-6 py-4 font-black text-slate-900 dark:text-white">{order.id}</td>
                  <td className="px-6 py-4 max-w-xs truncate font-medium">
                    {order.items.map(i => `${i.quantity}x ${i.food?.name}`).join(', ')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                      order.status === 'Preparing' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400' :
                      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 capitalize">{order.orderType || 'dine-in'}</td>
                  <td className="px-6 py-4 text-slate-400">{order.date}</td>
                </tr>
              ))}
              {allChefOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No kitchen records loaded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
