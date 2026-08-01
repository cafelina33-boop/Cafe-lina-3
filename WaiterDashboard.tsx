import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, Check, X, Clock, MapPin, Phone, MessageSquare, 
  CreditCard, DollarSign, ArrowRight, ShieldCheck, RefreshCw, LogOut, ShieldAlert, Users,
  Mail, Lock, LogIn, Upload, Image as ImageIcon, Trash2, Truck, Navigation
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const WaiterDashboard: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderFields, currentUser, logoutUser, loginUser } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'incoming' | 'prepared' | 'transit' | 'all'>('incoming');
  const [recordingPaymentOrderId, setRecordingPaymentOrderId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'Credit Card' | 'PayPal' | 'Bank Transfer / Slip'>('Cash on Delivery');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [customerFeedback, setCustomerFeedback] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Receipt File Attachment States
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptUploaded, setReceiptUploaded] = useState<boolean>(false);
  const [receiptError, setReceiptError] = useState<string>('');

  // Guard login states
  const [guardEmail, setGuardEmail] = useState('waiter@careland.com');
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
        if (!usr || usr.role !== 'waiter') {
          setGuardError('Role mismatch. This login is for Waiters only.');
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

  // Guard access: Only waiters, admins, and managers are allowed in
  if (!currentUser || (currentUser.role !== 'waiter' && currentUser.role !== 'admin' && currentUser.role !== 'manager')) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-6 shadow-xl">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/20 flex items-center justify-center text-rose-500">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">Waiter Staff Gateway</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Please enter your **Waiter credentials** to access the live ordering and service system.
          </p>
        </div>

        <form onSubmit={handleGuardLogin} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Waiter Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="email"
                value={guardEmail}
                onChange={(e) => setGuardEmail(e.target.value)}
                placeholder="waiter@careland.com"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-rose-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Waiter Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="password"
                value={guardPassword}
                onChange={(e) => setGuardPassword(e.target.value)}
                placeholder="• • • • • • • •"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-rose-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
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
            className="w-full py-3 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-500/10 flex items-center justify-center space-x-1.5"
          >
            {guardLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Verify & Unlock Hub</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <button 
            onClick={() => navigate('/login')} 
            className="text-[11px] font-bold text-slate-400 hover:text-rose-500 transition-colors"
          >
            ← Return to General Login
          </button>
        </div>
      </div>
    );
  }

  // Filter orders
  const pendingOrders = orders.filter(o => o.status === 'Pending');
  const preparedOrders = orders.filter(o => o.status === 'Ready for Pickup');
  const transitOrders = orders.filter(o => o.status === 'On the Way' && o.orderType === 'delivery' && !o.paymentCollectedByWaiter);
  const activeWaiterOrders = orders.filter(o => 
    o.status === 'Pending' || o.status === 'Ready for Pickup' || o.status === 'Preparing' || o.status === 'On the Way'
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleAcceptOrder = async (orderId: string) => {
    const waiterName = currentUser?.name || 'Staff Waiter';
    await updateOrderFields(orderId, {
      status: 'Preparing',
      acceptedByWaiter: waiterName
    }, `Order accepted by waiter ${waiterName} and sent to the kitchen.`);
  };

  const handleDeclineOrder = async (orderId: string) => {
    await updateOrderStatus(orderId, 'Cancelled', `Order declined by waiter ${currentUser?.name || 'Staff Waiter'}.`);
  };

  const handleDispatchDelivery = async (orderId: string) => {
    const waiterName = currentUser?.name || 'Staff Waiter';
    await updateOrderFields(orderId, {
      status: 'On the Way',
      dispatchedByWaiter: waiterName
    }, `Delivery order dispatched by Waiter/Driver ${waiterName}. Currently in transit.`);
  };

  const handleOpenPaymentModal = (orderId: string, total: number) => {
    const order = orders.find(o => o.id === orderId);
    setRecordingPaymentOrderId(orderId);
    setPaymentAmount(total.toFixed(2));
    setCustomerFeedback('');
    
    if (order?.receiptFileUrl) {
      setPaymentMethod('Bank Transfer / Slip');
      setReceiptPreview(order.receiptFileUrl);
      setReceiptUploaded(true);
    } else {
      setPaymentMethod('Cash on Delivery');
      setReceiptPreview(null);
      setReceiptUploaded(false);
    }
    setReceiptFile(null);
    setReceiptError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setReceiptError('Please upload an image file (PNG, JPG, JPEG).');
      return;
    }
    
    setReceiptFile(file);
    setReceiptUploaded(true);
    setReceiptError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      setReceiptPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview(null);
    setReceiptUploaded(false);
    setReceiptError('');
  };

  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordingPaymentOrderId) return;

    if (paymentMethod === 'Bank Transfer / Slip' && !receiptUploaded) {
      setReceiptError('Please upload/attach a photo of your payment receipt or bank slip first.');
      return;
    }

    const waiterName = currentUser?.name || 'Staff Waiter';
    const currentOrder = orders.find(o => o.id === recordingPaymentOrderId);
    const feedbackText = customerFeedback.trim();
    let finalComment = currentOrder?.comment || '';
    if (feedbackText) {
      finalComment = finalComment 
        ? `${finalComment} | Customer Feedback: "${feedbackText}"`
        : `Customer Feedback: "${feedbackText}"`;
    } else {
      finalComment = finalComment || `Waiter logged payment via ${paymentMethod}. Amount collected: ${paymentAmount}`;
    }

    const updatePayload: any = {
      paymentMethod: paymentMethod,
      status: 'On the Way',
      comment: finalComment,
      paymentCollectedByWaiter: waiterName
    };

    if (paymentMethod === 'Bank Transfer / Slip' && receiptPreview) {
      updatePayload.receiptFileUrl = receiptPreview;
    }

    // Save the waiter name who collects the payment
    await updateOrderFields(recordingPaymentOrderId, updatePayload, `Payment collected by Waiter ${waiterName} (${paymentMethod}). Sent to Cashier.`);

    setRecordingPaymentOrderId(null);
    setCustomerFeedback('');
    setReceiptFile(null);
    setReceiptPreview(null);
    setReceiptUploaded(false);
    setReceiptError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="waiter-dashboard">
      {currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager') && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 text-xs py-2.5 px-4 rounded-2xl flex items-center justify-between font-semibold">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>👑 <strong>Admin Supervisor View</strong>: You are viewing this Waiter dashboard with supervisory bypass permissions.</span>
          </div>
        </div>
      )}
      
      {/* Header coordinates */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-black uppercase text-emerald-500 tracking-wider">Waiter Service Hub</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">
            Waiter Dashboard
          </h1>
          <p className="text-xs text-slate-400">
            Logged in as <span className="font-bold text-slate-600 dark:text-slate-200">{currentUser?.name || 'Staff Waiter'}</span>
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

      {/* Tabs */}
      <div className="flex space-x-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl max-w-lg">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`flex-1 py-3 text-center rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'incoming' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>New ({pendingOrders.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('prepared')}
          className={`flex-1 py-3 text-center rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'prepared' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>Prepared ({preparedOrders.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('transit')}
          className={`flex-1 py-3 text-center rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'transit' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Transit ({transitOrders.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 py-3 text-center rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'all' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>All ({activeWaiterOrders.length})</span>
        </button>
      </div>

      {/* Dashboard Body */}
      <div>
        <AnimatePresence mode="wait">
          {activeTab === 'incoming' && (
            <motion.div
              key="incoming"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {pendingOrders.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                    <Bell className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-extrabold text-slate-800 dark:text-white">No Pending Orders</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    All customer checkout carts have been assigned or accepted. New notifications will sound automatically.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {pendingOrders.map((order) => (
                    <motion.div
                      key={order.id}
                      layout
                      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Order Meta Header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold text-[10px] uppercase">
                              {order.orderType === 'delivery' ? '🚗 Delivery' : '🍽️ Dine-In / Pickup'}
                            </span>
                            <h2 className="font-display font-black text-lg text-slate-900 dark:text-white mt-2">
                              {order.id}
                            </h2>
                            <p className="text-[11px] text-slate-400">Ordered {order.date}</p>
                          </div>
                          <span className="text-xl font-black text-slate-900 dark:text-white">
                            ETB {order.totalAmount.toFixed(2)}
                          </span>
                        </div>

                        {/* Customer Info */}
                        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs space-y-2">
                          <p className="font-bold text-slate-700 dark:text-slate-200">{order.customerName}</p>
                          <div className="grid grid-cols-2 gap-2 text-slate-400 text-[11px]">
                            <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1" /> {order.phone}</span>
                            <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1 truncate" /> {order.address || 'Dining Room'}</span>
                          </div>
                          {order.comment && (
                            <p className="text-amber-600 dark:text-amber-400 font-semibold mt-1 flex items-start">
                              <MessageSquare className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0" />
                              <span>"{order.comment}"</span>
                            </p>
                          )}
                        </div>

                        {/* Customer Payment Receipt for Verification */}
                        {order.receiptFileUrl && (
                          <div className="p-3 bg-sky-50 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/20 rounded-2xl space-y-1.5">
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

                        {/* Order Items with Photos */}
                        <div className="space-y-2.5">
                          <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Ordered Food Items</p>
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
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px]">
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

                      {/* Waiter Actions: Accept or Reject */}
                      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => handleDeclineOrder(order.id)}
                          className="py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-500 font-black text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer border border-rose-100 dark:border-rose-900/10 dark:bg-rose-950/20"
                        >
                          <X className="w-4 h-4" />
                          <span>Decline Order</span>
                        </button>
                        <button
                          onClick={() => handleAcceptOrder(order.id)}
                          className="py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-md shadow-emerald-500/10"
                        >
                          <Check className="w-4 h-4" />
                          <span>Accept & Send</span>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'prepared' && (
            <motion.div
              key="prepared"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {preparedOrders.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-extrabold text-slate-800 dark:text-white">No Prepared Meals</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Meals currently being prepped by the chefs will appear here once ready for dispatch and billing.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {preparedOrders.map((order) => (
                    <motion.div
                      key={order.id}
                      layout
                      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 font-bold text-[10px] uppercase">
                              🍲 Ready to Serve
                            </span>
                            <h2 className="font-display font-black text-lg text-slate-900 dark:text-white mt-2">
                              {order.id}
                            </h2>
                            <p className="text-[11px] text-slate-400">{order.orderType === 'delivery' ? 'For Delivery Dispatch' : 'Dine-In Table service'}</p>
                          </div>
                          <span className="text-xl font-black text-slate-900 dark:text-white">
                            ETB {order.totalAmount.toFixed(2)}
                          </span>
                        </div>

                        {/* Customer detail */}
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs">
                          <p className="font-bold text-slate-800 dark:text-slate-100">{order.customerName}</p>
                          <p className="text-slate-400 text-[11px] mt-0.5">{order.phone} | {order.address || 'Table Dining'}</p>
                        </div>

                        {/* Customer Payment Receipt for Verification */}
                        {order.receiptFileUrl && (
                          <div className="p-3 bg-sky-50 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/20 rounded-2xl space-y-1.5">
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

                        {/* Order Items with Photos */}
                        <div className="space-y-2.5">
                          <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Prepared Food Items</p>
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
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px]">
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

                      {/* Collect Payment / Dispatch Buttons */}
                      {order.orderType === 'delivery' ? (
                        <div className="flex flex-col sm:flex-row gap-2 w-full mt-4">
                          <button
                            onClick={() => handleDispatchDelivery(order.id)}
                            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-indigo-500/10 cursor-pointer"
                          >
                            <Truck className="w-4 h-4" />
                            <span>Dispatch Delivery (በመንገድ ላይ)</span>
                          </button>
                          <button
                            onClick={() => handleOpenPaymentModal(order.id, order.totalAmount)}
                            className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                          >
                            <DollarSign className="w-4 h-4 text-emerald-500" />
                            <span>Pre-pay</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleOpenPaymentModal(order.id, order.totalAmount)}
                          className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-sky-500/10 cursor-pointer"
                        >
                          <DollarSign className="w-4 h-4" />
                          <span>Log Customer Payment</span>
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'transit' && (
            <motion.div
              key="transit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {transitOrders.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-500">
                    <Truck className="w-6 h-6 text-indigo-500" />
                  </div>
                  <h3 className="font-display font-extrabold text-slate-800 dark:text-white">No Active Deliveries</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Orders currently in transit (On the Way) will appear here. Once delivered to the customer, confirm delivery to record and forward payment to the Cashier.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {transitOrders.map((order) => (
                    <motion.div
                      key={order.id}
                      layout
                      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold text-[10px] uppercase flex items-center gap-1 w-fit">
                              <Truck className="w-3.5 h-3.5 text-indigo-500" />
                              <span>In Transit (በመንገድ ላይ)</span>
                            </span>
                            <h2 className="font-display font-black text-lg text-slate-900 dark:text-white mt-2">
                              {order.id}
                            </h2>
                            <p className="text-[11px] text-slate-400">Dispatched: {order.date}</p>
                          </div>
                          <span className="text-xl font-black text-slate-900 dark:text-white">
                            ETB {order.totalAmount.toFixed(2)}
                          </span>
                        </div>

                        {/* Customer detail */}
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs space-y-1.5">
                          <p className="font-bold text-slate-850 dark:text-slate-100">{order.customerName}</p>
                          <p className="text-slate-400 text-[11px]">{order.phone}</p>
                          <p className="text-slate-500 text-xs font-semibold bg-indigo-500/5 p-2 rounded-lg border border-indigo-500/15">
                            📍 <strong>Delivery Address:</strong> {order.address || 'N/A'}
                          </p>
                          {order.comment && (
                            <p className="text-amber-650 dark:text-amber-400 font-semibold mt-1 flex items-start">
                              <MessageSquare className="w-3.5 h-3.5 mr-1 mt-0.5 shrink-0" />
                              <span>"{order.comment}"</span>
                            </p>
                          )}
                        </div>

                        {/* Customer Payment Receipt for Verification */}
                        {order.receiptFileUrl && (
                          <div className="p-3 bg-sky-50 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/20 rounded-2xl space-y-1.5">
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

                        {/* Order Items with Photos */}
                        <div className="space-y-2.5">
                          <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Ordered Items</p>
                          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex items-center space-x-3 p-1.5 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl">
                                {item.food?.image ? (
                                  <img 
                                    src={item.food.image} 
                                    alt={item.food.name} 
                                    referrerPolicy="no-referrer"
                                    className="w-10 h-10 rounded-xl object-cover shrink-0" 
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-400 font-bold">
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
                      </div>

                      {/* Confirm Delivered & Log Payment Button */}
                      <button
                        onClick={() => handleOpenPaymentModal(order.id, order.totalAmount)}
                        className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-500/10 cursor-pointer mt-4"
                      >
                        <Check className="w-4 h-4" />
                        <span>Confirm Delivered & Submit Cashier (Acssubt)</span>
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'all' && (
            <motion.div
              key="all"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-sans font-black text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                  Active Shifts Orders Log
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-500">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-6 py-4">Order ID</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Amt</th>
                      <th className="px-6 py-4">Timeline</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activeWaiterOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                        <td className="px-6 py-4 font-black text-slate-900 dark:text-white">{order.id}</td>
                        <td className="px-6 py-4 font-medium">{order.customerName}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            order.status === 'Pending' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' :
                            order.status === 'Preparing' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                            order.status === 'Ready for Pickup' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 capitalize">{order.orderType || 'dine-in'}</td>
                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">ETB {order.totalAmount.toFixed(2)}</td>
                        <td className="px-6 py-4 text-[10px] text-slate-400">{order.date}</td>
                      </tr>
                    ))}
                    {activeWaiterOrders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                          No active shift records for today.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Payment collection modal */}
      <AnimatePresence>
        {recordingPaymentOrderId && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto border border-slate-100 dark:border-slate-800 space-y-6 shadow-2xl scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-white">
                  Record Payment: {recordingPaymentOrderId}
                </h3>
                <button
                  onClick={() => setRecordingPaymentOrderId(null)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 text-xs">
                {/* Method selector */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'Cash on Delivery', label: '💵 Cash' },
                      { id: 'Bank Transfer / Slip', label: '🏦 Bank/Slip' }
                    ].map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(method.id as any);
                          setReceiptError('');
                        }}
                        className={`py-2 px-3 rounded-xl border text-left font-bold transition-all ${
                          paymentMethod === method.id
                            ? 'bg-sky-500/10 border-sky-500 text-sky-500'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conditional receipt upload for Bank Transfer / Slip */}
                {paymentMethod === 'Bank Transfer / Slip' && (
                  <div className="space-y-2 border border-dashed border-slate-200 dark:border-slate-700 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 transition-all">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                      Upload Bank Slip / Receipt Photo (የደረሰኝ ፎቶ)
                    </label>
                    
                    {!receiptUploaded ? (
                      <div className="flex flex-col items-center justify-center py-4 px-2 text-center">
                        <Upload className="w-8 h-8 text-slate-300 mb-2" />
                        <p className="text-[10px] text-slate-400 mb-2">PNG, JPG, or JPEG image files only</p>
                        <button
                          type="button"
                          onClick={() => document.getElementById('waiter-receipt-file-input')?.click()}
                          className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Choose Receipt Photo
                        </button>
                        <input
                          type="file"
                          id="waiter-receipt-file-input"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {receiptPreview && (
                          <div className="relative rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 h-32 bg-slate-100">
                            <img
                              src={receiptPreview}
                              alt="Receipt preview"
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                            <button
                              type="button"
                              onClick={removeReceipt}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20 cursor-pointer animate-fade-in"
                              title="Remove receipt"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="truncate pr-2 font-mono font-bold text-slate-600 dark:text-slate-300">
                            {receiptFile?.name || 'receipt_image.jpg'}
                          </span>
                          <span className="shrink-0 text-emerald-500 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                            Attached
                          </span>
                        </div>
                      </div>
                    )}

                    {receiptError && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">{receiptError}</p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Amount Collected (ETB)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-[10px] font-black text-slate-400">ETB</span>
                    <input 
                      type="number"
                      step="0.01"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-sky-500 border border-slate-200 dark:border-slate-700 font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Customer Feedback / Comment (ከመክፈልዎ በፊት የሚሰጡት አስተያየት)
                  </label>
                  <textarea 
                    value={customerFeedback}
                    onChange={(e) => setCustomerFeedback(e.target.value)}
                    placeholder="Enter any customer feedback, comments, or review about the food/service..."
                    rows={3}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-sky-500 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/50 flex items-start space-x-2">
                  <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Once registered, the customer invoice status will automatically forward to the **Cashier Desk** for final check and balancing.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRecordingPaymentOrderId(null)}
                    className="py-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-center border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-center shadow-lg shadow-sky-500/10 cursor-pointer"
                  >
                    Confirm Payment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
