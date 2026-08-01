import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, Receipt, RefreshCw, LogOut, FileSpreadsheet, Sparkles, DollarSign, ShieldAlert,
  Mail, Lock, LogIn
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CashierDashboard: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderFields, currentUser, logoutUser, loginUser } = useApp();
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Guard login states
  const [guardEmail, setGuardEmail] = useState('helen@careland.com');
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
        if (!usr || usr.role !== 'cashier') {
          setGuardError('Role mismatch. This login is for Cashiers only.');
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

  // Guard access: Only cashiers, admins, and managers are allowed in
  if (!currentUser || (currentUser.role !== 'cashier' && currentUser.role !== 'admin' && currentUser.role !== 'manager')) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-6 shadow-xl">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-500">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">Cashier Ledger Gateway</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Please enter your **Cashier credentials** to access the system ledger and lock invoices.
          </p>
        </div>

        <form onSubmit={handleGuardLogin} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Cashier Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="email"
                value={guardEmail}
                onChange={(e) => setGuardEmail(e.target.value)}
                placeholder="helen@careland.com"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Cashier Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="password"
                value={guardPassword}
                onChange={(e) => setGuardPassword(e.target.value)}
                placeholder="• • • • • • • •"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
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
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center justify-center space-x-1.5"
          >
            {guardLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Verify & Unlock Ledger</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <button 
            onClick={() => navigate('/login')} 
            className="text-[11px] font-bold text-slate-400 hover:text-emerald-500 transition-colors"
          >
            ← Return to General Login
          </button>
        </div>
      </div>
    );
  }

  // Cashiers review orders that are 'On the Way' (since waiters forward there on payment) or 'Delivered' (archived)
  // For delivery orders, we only show them once the waiter/delivery staff has confirmed delivery and recorded the collected payment.
  const pendingClearance = orders.filter(o => 
    o.status === 'On the Way' && 
    (o.orderType !== 'delivery' || o.paymentCollectedByWaiter)
  );
  const finalizedToday = orders.filter(o => o.status === 'Delivered');

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleApproveClearance = async (orderId: string) => {
    const cashierName = currentUser?.name || 'Helen Kebede';
    await updateOrderFields(orderId, {
      status: 'Delivered',
      approvedByCashier: cashierName
    }, `Cashier ${cashierName} approved payment logs and finalized order checkout.`);
  };

  // Calculate total checkout cash handled today
  const totalClearedCash = finalizedToday.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="cashier-dashboard">
      {currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager') && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-xs py-2.5 px-4 rounded-2xl flex items-center justify-between font-semibold">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>👑 <strong>Admin Supervisor View</strong>: You are viewing this Cashier dashboard with supervisory bypass permissions.</span>
          </div>
        </div>
      )}
      
      {/* Header coordinates */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-black uppercase text-emerald-500 tracking-wider">Treasury & Ledger Desk</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight flex items-center">
            <Receipt className="w-6 h-6 text-emerald-500 mr-2" />
            <span>Cashier Ledger Panel</span>
          </h1>
          <p className="text-xs text-slate-400">
            Station: <span className="font-bold text-slate-600 dark:text-slate-200">Main POS Counter</span> | Cashier: <span className="font-bold text-slate-600 dark:text-slate-200">{currentUser?.name || 'Helen Kebede'}</span>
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

      {/* Cashier balances */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-1 relative overflow-hidden">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Payments Awaiting Clearance</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{pendingClearance.length} invoices</p>
          <span className="absolute right-4 bottom-4 text-slate-100 dark:text-slate-800 font-display font-black text-4xl select-none pointer-events-none">POS</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-1 relative overflow-hidden">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Cleared Receipts Today</span>
          <p className="text-2xl font-black text-emerald-500">ETB {totalClearedCash.toFixed(2)}</p>
          <span className="absolute right-4 bottom-4 text-emerald-500/5 font-display font-black text-4xl select-none pointer-events-none">ETB</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Treasury Clearance Rate</span>
          <p className="text-2xl font-black text-indigo-500">
            {finalizedToday.length > 0 
              ? `${Math.round((finalizedToday.length / (pendingClearance.length + finalizedToday.length)) * 100)}%` 
              : '100%'}
          </p>
        </div>
      </div>

      {/* Main Billing Boards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Ledger Desk Queue */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-display font-extrabold text-lg text-slate-900 dark:text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-emerald-500" />
            <span>Treasury Verification Queue ({pendingClearance.length} Pending)</span>
          </h2>

          {pendingClearance.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-16 text-center border border-slate-100 dark:border-slate-800 space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-500">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-display font-extrabold text-slate-800 dark:text-white">All Accounts Balanced</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No invoices are awaiting cashier confirmation. As soon as Waiters submit customer payments, they will flash here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence>
                {pendingClearance.map((order) => (
                  <motion.div
                    key={order.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-l-4 border-l-emerald-500 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      {/* Meta */}
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 font-bold text-[10px] uppercase">
                            Verify Cash/Card Log
                          </span>
                          <h3 className="font-display font-black text-lg text-slate-900 dark:text-white mt-2">
                            {order.id}
                          </h3>
                        </div>
                        <span className="text-lg font-black text-slate-900 dark:text-white">
                          ETB {order.totalAmount.toFixed(2)}
                        </span>
                      </div>

                      {/* Detail block */}
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs space-y-2">
                        <p className="font-bold text-slate-800 dark:text-slate-100">
                          Waiter logged: <span className="text-emerald-500">{order.paymentMethod}</span>
                        </p>
                        <p className="text-slate-400 text-[11px]">
                          Customer: <span className="font-bold text-slate-600 dark:text-slate-300">{order.customerName}</span>
                        </p>
                        {order.comment && (
                          <p className="text-[10px] font-medium text-slate-500 border-t border-slate-100 dark:border-slate-800/60 pt-2">
                            {order.comment}
                          </p>
                        )}
                        {order.receiptFileUrl && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/60">
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Payment Receipt / Slip:</p>
                            <a href={order.receiptFileUrl} target="_blank" rel="noreferrer" className="block relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 max-h-48 group bg-slate-100 dark:bg-slate-900/50">
                              <img 
                                src={order.receiptFileUrl} 
                                alt="Payment Receipt Slip" 
                                className="w-full object-contain max-h-48 group-hover:scale-[1.02] transition-transform"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                                View Full Size ↗
                              </div>
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Items with photos */}
                      <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/40 pt-3 text-left">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Receipt Breakdown & Photos</p>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-center space-x-3 p-1.5 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl">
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
                                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                  {item.food?.name}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  Qty: {item.quantity} × ETB {item.food?.price?.toFixed(2)}
                                </p>
                              </div>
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

                    {/* Approve button */}
                    <button
                      onClick={() => handleApproveClearance(order.id)}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-500/10 mt-4 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Approve & Lock Receipt</span>
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Clear Sheet History today */}
        <div className="space-y-6">
          <h2 className="font-display font-extrabold text-lg text-slate-900 dark:text-white flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-slate-400" />
            <span>Closed Audits Today</span>
          </h2>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {finalizedToday.map((order) => (
                <div key={order.id} className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl flex items-center justify-between border border-slate-100 dark:border-slate-800/40">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 dark:text-white">{order.id}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{order.customerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-slate-900 dark:text-white">ETB {order.totalAmount.toFixed(2)}</p>
                    <p className="text-[9px] text-emerald-500 font-bold">Approved 🟢</p>
                  </div>
                </div>
              ))}
              {finalizedToday.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-8">
                  No invoices locked or approved yet today.
                </p>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
