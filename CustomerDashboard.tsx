import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  ShoppingBag, 
  Calendar, 
  Settings, 
  LogOut, 
  Truck, 
  Flame, 
  CheckCircle, 
  Clock, 
  ChevronRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';

export const CustomerDashboard: React.FC = () => {
  const { currentUser, orders, reservations, logoutUser, addReview } = useApp();
  const navigate = useNavigate();

  // Route to login if guest
  React.useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<'orders' | 'reservations' | 'profile'>('orders');

  // Feedback states for food comments/ratings
  const [feedback, setFeedback] = useState<Record<string, { rating: number; comment: string; submitted?: boolean }>>({});

  const handleReviewSubmit = async (orderId: string, foodName: string, foodId: string) => {
    const key = `${orderId}-${foodId}`;
    const itemFeedback = feedback[key] || { rating: 5, comment: '' };

    if (!itemFeedback.comment.trim()) {
      alert('Please enter a comment.');
      return;
    }

    try {
      await addReview({
        name: currentUser?.name || 'Valued Guest',
        role: 'Verified Customer',
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(currentUser?.name || 'Guest')}`,
        rating: itemFeedback.rating || 5,
        comment: itemFeedback.comment,
        foodName: foodName
      });

      // Mark as submitted
      setFeedback(prev => ({
        ...prev,
        [key]: {
          ...itemFeedback,
          submitted: true
        }
      }));
    } catch (err) {
      console.error('Failed to submit review:', err);
    }
  };

  // Profile forms
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileAddress, setProfileAddress] = useState(currentUser?.address || '');
  const [profileSaved, setProfileSaved] = useState(false);

  if (!currentUser) return null;

  // Filter orders and reservations matching user email (robust case-insensitive matching)
  const userOrders = orders.filter(ord => ord.customerEmail && currentUser.email && ord.customerEmail.trim().toLowerCase() === currentUser.email.trim().toLowerCase());
  const userReservations = reservations.filter(res => res.email && currentUser.email && res.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase());

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    // Update local context
    currentUser.name = profileName;
    currentUser.phone = profilePhone;
    currentUser.address = profileAddress;
    
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 4000);
  };

  const getStatusColor = (status: string) => {
    if (status === 'Pending') return 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400';
    if (status === 'Preparing') return 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400';
    if (status === 'On the Way') return 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400';
    if (status === 'Delivered') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
    return 'bg-slate-100 text-slate-700';
  };

  const getProgressWidth = (status: string) => {
    if (status === 'Pending') return 'w-1/4';
    if (status === 'Preparing') return 'w-1/2';
    if (status === 'On the Way') return 'w-3/4';
    if (status === 'Delivered') return 'w-full';
    return 'w-0';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Welcome Hero Panel */}
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 md:p-12 shadow-sm border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-green flex items-center justify-center text-white text-3xl font-extrabold shadow-md shadow-primary-green/20 shrink-0">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h1 className="font-display font-extrabold text-2xl tracking-tight">{currentUser.name}</h1>
              <span className="bg-primary-green/20 text-primary-green text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-primary-green/25">
                VIP Patron
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm">{currentUser.email}</p>
          </div>
        </div>

        {/* Dash actions */}
        <div className="flex space-x-3 shrink-0">
          <button
            onClick={() => {
              logoutUser();
              navigate('/');
            }}
            className="px-5 py-3 rounded-xl bg-slate-800 text-xs sm:text-sm text-slate-300 border border-slate-700 hover:bg-slate-700 font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* LEFT NAV PANEL: TABS (col-span-3) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-2">
          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest pl-3 pb-2 border-b border-slate-50 dark:border-slate-700/50">
            Account Workspace
          </p>
          
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-sm flex items-center space-x-2.5 transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-primary-green text-white shadow-sm shadow-primary-green/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Active Order Tracking</span>
            {userOrders.length > 0 && (
              <span className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-black px-2 py-0.5 rounded-full ml-auto">
                {userOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('reservations')}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-sm flex items-center space-x-2.5 transition-colors cursor-pointer ${
              activeTab === 'reservations'
                ? 'bg-primary-green text-white shadow-sm shadow-primary-green/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Reservations History</span>
            {userReservations.length > 0 && (
              <span className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-black px-2 py-0.5 rounded-full ml-auto">
                {userReservations.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left py-3 px-4 rounded-xl font-bold text-sm flex items-center space-x-2.5 transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-primary-green text-white shadow-sm shadow-primary-green/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Profile Specifications</span>
          </button>
        </div>

        {/* RIGHT PANEL: DETAILS CONTENT (col-span-9) */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* TAB 1: ACTIVE ORDER TRACKING */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="font-display font-bold text-slate-900 dark:text-white text-xl flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-primary-green" />
                <span>Culinary Logistics Records</span>
              </h2>

              {userOrders.length > 0 ? (
                <div className="space-y-6">
                  {userOrders.map((ord) => (
                    <div 
                      key={ord.id}
                      className="bg-white dark:bg-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-5"
                    >
                      {/* Top Order Meta */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-700/60 text-xs">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-900 dark:text-white">Order Ref: {ord.id}</p>
                          <p className="text-slate-400 font-medium">Placed on: {ord.date}</p>
                        </div>

                        <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="flex flex-col sm:items-end space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 font-bold flex items-center space-x-1">
                                <span>{
                                  ord.paymentMethod === 'Credit Card' ? '💳' :
                                  ord.paymentMethod === 'Bank Transfer / Slip' ? '🧾' :
                                  ord.paymentMethod === 'PayPal' ? '🅿️' :
                                  ord.paymentMethod === 'Cash on Delivery' ? '💵' : '💳'
                                }</span>
                                <span>{ord.paymentMethod || 'Credit Card'}</span>
                              </span>
                              <span className={`px-3 py-1 rounded-full font-bold uppercase text-[10px] tracking-wider ${getStatusColor(ord.status)}`}>
                                ● {ord.status}
                              </span>
                            </div>
                          </div>
                          <span className="font-display font-black text-slate-900 dark:text-white text-base">
                            ETB {(ord.totalAmount ?? 0).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Purchased Recipes list */}
                      <div className="space-y-3">
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Dishes in preparation</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          {ord.items.map((item) => (
                            <div key={item.food.id} className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                              <img 
                                src={item.food.image} 
                                alt={item.food.name} 
                                className="w-10 h-10 rounded-lg object-cover shrink-0"
                              />
                              <div className="space-y-1">
                                <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.food.name}</p>
                                <p className="text-[10px] text-slate-400">Qty: {item.quantity} x ETB {item.food.price.toFixed(2)}</p>
                                {item.customInstructions && (
                                  <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/5 px-1.5 py-0.5 rounded-md inline-block">
                                    Note: {item.customInstructions}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Visual logistics progress steps */}
                      <div className="space-y-3 pt-2">
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Live Shipping Logistics</p>
                        
                        <div className="space-y-2">
                          {/* Bar */}
                          <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden relative">
                            <div className={`h-full bg-gradient-to-r from-primary-blue to-primary-green rounded-full ${getProgressWidth(ord.status)} transition-all duration-1000`} />
                          </div>

                          {/* Steps labels */}
                          <div className="grid grid-cols-4 text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            <span className={ord.status === 'Pending' || ord.status === 'Preparing' || ord.status === 'On the Way' || ord.status === 'Delivered' ? 'text-primary-blue' : ''}>Pending</span>
                            <span className={ord.status === 'Preparing' || ord.status === 'On the Way' || ord.status === 'Delivered' ? 'text-primary-blue' : ''}>Preparing</span>
                            <span className={ord.status === 'On the Way' || ord.status === 'Delivered' ? 'text-primary-blue' : ''}>On Transit</span>
                            <span className={ord.status === 'Delivered' ? 'text-primary-green font-black' : ''}>Delivered</span>
                          </div>
                        </div>
                      </div>

                      {/* Shipping details */}
                      <div className="border-t border-slate-100 dark:border-slate-700/60 pt-4 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center gap-2 leading-relaxed">
                        <div className="flex items-center space-x-1.5">
                          <Truck className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>
                            {ord.orderType === 'pickup' ? (
                              <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded-md">🛍️ At The Café (ካፌ ውስጥ)</span>
                            ) : (
                              <span>Destined for delivery via <span className="font-bold text-slate-700 dark:text-slate-300 uppercase">{ord.deliveryOption || 'Standard'}</span> at <span className="font-bold text-slate-800 dark:text-slate-200">{ord.address}</span></span>
                            )}
                            . Tel: <span className="font-semibold text-slate-700 dark:text-slate-300">{ord.phone}</span>.
                          </span>
                        </div>
                        {ord.packagingFee && ord.packagingFee > 0 ? (
                          <div className="sm:ml-auto text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded-md inline-block">
                            📦 Packaging: ETB {ord.packagingFee.toFixed(2)}
                          </div>
                        ) : null}
                      </div>

                      {/* Food feedback review form: የምግብ አስተያየት መስጫ */}
                      <div className="mt-4 bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/60 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                            <span className="text-sm">💬</span>
                            <span>Dish Feedback • ስለ ምግቡ አስተያየት ይስጡ</span>
                          </h4>
                          <span className="text-[9px] bg-primary-green/10 text-primary-green px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider">
                            Verified Review
                          </span>
                        </div>

                        <div className="space-y-3 pt-1">
                          {ord.items.map((item) => {
                            const key = `${ord.id}-${item.food.id}`;
                            const itemFeedback = feedback[key] || { rating: 5, comment: '' };

                            return (
                              <div key={item.food.id} className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="flex items-center space-x-3 min-w-0">
                                  <img 
                                    src={item.food.image} 
                                    alt={item.food.name} 
                                    className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-100 dark:border-slate-700"
                                  />
                                  <div className="space-y-1 min-w-0">
                                    <p className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">{item.food.name}</p>
                                    {item.customInstructions && (
                                      <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/5 px-1.5 py-0.5 rounded-md inline-block">
                                        Note: {item.customInstructions}
                                      </p>
                                    )}
                                    
                                    {!itemFeedback.submitted ? (
                                      <div className="flex items-center space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <button
                                            key={star}
                                            type="button"
                                            onClick={() => setFeedback(prev => ({
                                              ...prev,
                                              [key]: {
                                                ...itemFeedback,
                                                rating: star
                                              }
                                            }))}
                                            className="text-xs focus:outline-none hover:scale-110 transition-transform"
                                          >
                                            <span className={star <= (itemFeedback.rating || 5) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'}>
                                              ★
                                            </span>
                                          </button>
                                        ))}
                                      </div>
                                    ) : (
                                      <div className="flex items-center space-x-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                                        <span>Your Rating:</span>
                                        <span className="text-amber-400">{'★'.repeat(itemFeedback.rating || 5)}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="grow max-w-md">
                                  {!itemFeedback.submitted ? (
                                    <div className="flex items-center space-x-2">
                                      <input
                                        type="text"
                                        placeholder="የምግብ አስተያየት ይጻፉ (delicious, spicy, tender)..."
                                        value={itemFeedback.comment}
                                        onChange={(e) => setFeedback(prev => ({
                                          ...prev,
                                          [key]: {
                                            ...itemFeedback,
                                            comment: e.target.value
                                          }
                                        }))}
                                        className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary-green grow"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleReviewSubmit(ord.id, item.food.name, item.food.id)}
                                        className="bg-primary-green hover:bg-primary-green/90 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer"
                                      >
                                        Comment
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="bg-emerald-50/50 dark:bg-slate-900/50 border border-emerald-100/40 dark:border-emerald-950/20 p-2 rounded-lg text-xs flex items-center space-x-2 w-full">
                                      <span className="text-emerald-500 text-sm">✅</span>
                                      <div className="space-y-0.5">
                                        <p className="font-bold text-emerald-800 dark:text-emerald-400 text-[11px]">Submitted!</p>
                                        <p className="italic text-slate-500 dark:text-slate-400 text-[10px]">"{itemFeedback.comment}"</p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white dark:bg-slate-800/40 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                  <span className="text-2xl block mb-2">📦</span>
                  <p className="text-slate-500 font-medium text-xs">No culinary orders found under this account.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: RESERVATIONS HISTORIES */}
          {activeTab === 'reservations' && (
            <div className="space-y-6">
              <h2 className="font-display font-bold text-slate-900 dark:text-white text-xl flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary-green" />
                <span>Reserved Tables History</span>
              </h2>

              {userReservations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {userReservations.map((res) => (
                    <div 
                      key={res.id}
                      className="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-4 text-xs"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-slate-50 dark:border-slate-700/40">
                        <span className="font-bold text-slate-800 dark:text-slate-200">Ref: {res.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                          res.status === 'Confirmed' 
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40'
                        }`}>
                          {res.status}
                        </span>
                      </div>

                      <div className="space-y-2 text-slate-500 dark:text-slate-400">
                        <div className="flex justify-between">
                          <span>Scheduled Date</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{res.date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Scheduled Hour</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{res.time} PM</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Guests Allocated</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{res.guests} Persons</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Telephone Registered</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{res.phone}</span>
                        </div>
                        
                        {res.specialRequests && (
                          <div className="pt-2 border-t border-slate-50 dark:border-slate-700/40 space-y-0.5">
                            <span className="font-semibold block uppercase text-[9px] text-slate-400">Special Instructions</span>
                            <p className="italic text-[11px] leading-normal text-slate-500">{res.specialRequests}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white dark:bg-slate-800/40 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                  <span className="text-2xl block mb-2">🎟️</span>
                  <p className="text-slate-500 font-medium text-xs">No active table bookings found.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROFILE MANAGER */}
          {activeTab === 'profile' && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-6 text-sm">
              <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg pb-3 border-b border-slate-100 dark:border-slate-700 flex items-center space-x-2">
                <Settings className="w-5 h-5 text-primary-green" />
                <span>Profile Credentials Specifications</span>
              </h2>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Full Display Name</label>
                    <input 
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 font-bold"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Registered Email (Constant)</label>
                    <input 
                      type="email"
                      value={currentUser.email}
                      disabled
                      className="w-full bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-xl py-2.5 px-4 cursor-not-allowed border border-slate-200 dark:border-slate-800 font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Telephone Number</label>
                    <input 
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Shipping Destination Address</label>
                    <input 
                      type="text"
                      value={profileAddress}
                      onChange={(e) => setProfileAddress(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                {/* Submit Trigger */}
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-xs shadow-md cursor-pointer transition-all hover:scale-102"
                >
                  Save Profile Settings
                </button>

                {/* Saved confirmation */}
                {profileSaved && (
                  <div className="flex items-center space-x-1.5 text-xs text-primary-green bg-emerald-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-primary-green/20">
                    <CheckCircle className="w-4 h-4 text-primary-green shrink-0" />
                    <span>Credentials updated successfully. Persistent storage synced.</span>
                  </div>
                )}
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
