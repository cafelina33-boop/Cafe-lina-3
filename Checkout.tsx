import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  CreditCard, 
  Truck, 
  CheckCircle, 
  ShoppingBag,
  FileText,
  ChevronRight,
  Sparkles,
  Hash,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Checkout: React.FC = () => {
  const { cart, addOrder, clearCart, currentUser, settings, updateCustomer } = useApp();
  const navigate = useNavigate();

  // If cart is empty and not checked out, go to cart
  useEffect(() => {
    if (cart.length === 0 && !completedOrder) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  // Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'Credit Card' | 'PayPal' | 'Bank Transfer / Slip'>('Cash on Delivery');
  
  // Card Details States
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Receipt File Attachment States
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptUploaded, setReceiptUploaded] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedText, setCopiedText] = useState<'cbe' | 'telebirr' | null>(null);

  // Submit states
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Reminder Modal States
  const [showReminderPopup, setShowReminderPopup] = useState(false);
  const [reminderName, setReminderName] = useState('');
  const [reminderTable, setReminderTable] = useState('');
  const [reminderPhone, setReminderPhone] = useState('');

  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryOption, setDeliveryOption] = useState<string>('standard');

  // Auto populate
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      if (currentUser.phone) setPhone(currentUser.phone);
      if (currentUser.address) setAddress(currentUser.address);
    }
  }, [currentUser]);

  // Price calculations using settings
  const subtotal = cart.reduce((acc, item) => acc + item.food.price * item.quantity, 0);

  const taxPercent = settings ? settings.taxPercent : 8;
  const taxRate = taxPercent / 100;
  const estTax = subtotal * taxRate;

  const standardDeliveryFee = settings ? settings.deliveryFee : 50;
  const expressFee = settings ? settings.deliveryFee + 20 : 70;
  const boleFee = settings ? settings.deliveryFee : 50;
  const megenagnaFee = settings ? settings.deliveryFee + 5 : 55;
  const piazzaFee = settings ? settings.deliveryFee + 10 : 60;
  const freeThreshold = settings ? 400 : 40;

  const defaultDeliveryOptions = [
    { id: 'standard', name: 'Standard (መደበኛ ማድረሻ)', fee: standardDeliveryFee, desc: `Takes 30-50 mins. Free over ETB ${freeThreshold}`, freeThresholdEnabled: true },
    { id: 'express', name: 'Express (ፈጣን ማድረሻ)', fee: expressFee, desc: 'Hot & Fresh in 15-30 mins direct dispatch' },
    { id: 'bole', name: 'Bole Zone (ቦሌ አካባቢ)', fee: boleFee, desc: 'Direct delivery in Bole district' },
    { id: 'megenagna', name: 'Megenagna Zone (መገናኛ አካባቢ)', fee: megenagnaFee, desc: 'Direct delivery in Megenagna district' },
    { id: 'piazza', name: 'Piazza Zone (ፒያሳ አካባቢ)', fee: piazzaFee, desc: 'Direct delivery in Piazza / Arada district' }
  ];

  const deliveryOptionsList = settings?.deliveryOptions && settings.deliveryOptions.length > 0
    ? settings.deliveryOptions
    : defaultDeliveryOptions;

  const getDeliveryFee = () => {
    if (orderType === 'pickup') return 0;
    const selected = deliveryOptionsList.find(o => o.id === deliveryOption);
    if (!selected) {
      const standardOpt = deliveryOptionsList.find(o => o.id === 'standard') || deliveryOptionsList[0];
      if (!standardOpt) return 0;
      return (standardOpt.freeThresholdEnabled && subtotal > freeThreshold) ? 0 : standardOpt.fee;
    }
    return (selected.freeThresholdEnabled && subtotal > freeThreshold) ? 0 : selected.fee;
  };

  const deliveryFee = getDeliveryFee();

  const serviceChargePercent = settings ? settings.serviceCharge : 0;
  const serviceChargeRate = serviceChargePercent / 100;
  const serviceCharge = subtotal * serviceChargeRate;

  const totalPackagingFee = orderType === 'delivery'
    ? cart.reduce((acc, item) => acc + (item.food.packagingPrice || 0) * item.quantity, 0)
    : 0;
  const total = subtotal + estTax + deliveryFee + serviceCharge + totalPackagingFee;

  // Clipboard Copier
  const handleCopy = (text: string, type: 'cbe' | 'telebirr') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setErrors(prev => ({ ...prev, receipt: 'Please upload an image (PNG, JPG, JPEG) or PDF receipt.' }));
      return;
    }
    
    setReceiptFile(file);
    setReceiptUploaded(true);
    setErrors(prev => {
      const updated = { ...prev };
      delete updated.receipt;
      return updated;
    });

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReceiptPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setReceiptPreview('pdf');
    }
  };

  const removeReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview(null);
    setReceiptUploaded(false);
  };

  const handleValidate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Full name is required.';
    if (!email.trim()) errs.email = 'Table Number / Room Number is required.';
    if (!phone.trim()) errs.phone = 'Phone number is required.';
    if (orderType === 'delivery' && !address.trim()) errs.address = 'Delivery destination address is required.';
    
    if (orderType === 'delivery') {
      if (paymentMethod === 'Bank Transfer / Slip') {
        if (!receiptUploaded) {
          errs.receipt = 'Please attach/upload a photo of your payment receipt (CBE or Telebirr slip).';
        }
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConfirmReminder = async () => {
    if (!reminderName.trim() || !reminderTable.trim() || !reminderPhone.trim()) {
      alert('Please fill out all mandatory fields: Full Name, Table/Room Number, and Phone Number.');
      return;
    }

    // Set the main checkout state fields
    setName(reminderName);
    setEmail(reminderTable);
    setPhone(reminderPhone);
    setShowReminderPopup(false);

    // If signed in, update user in local storage and backend
    if (currentUser) {
      try {
        const updatedUser = { ...currentUser, name: reminderName, email: reminderTable, phone: reminderPhone };
        localStorage.setItem('careland_user', JSON.stringify(updatedUser));
        await updateCustomer(updatedUser);
      } catch (err) {
        console.warn('Could not update customer on backend:', err);
      }
    }

    // Process the order placing directly using the confirmed values
    const finalFee = getDeliveryFee();
    const finalPackagingFee = orderType === 'delivery'
      ? cart.reduce((acc, item) => acc + (item.food.packagingPrice || 0) * item.quantity, 0)
      : 0;
    const finalTotal = subtotal + estTax + finalFee + serviceCharge + finalPackagingFee;

    const newOrd = await addOrder({
      customerName: reminderName,
      customerEmail: reminderTable,
      items: cart,
      totalAmount: finalTotal,
      paymentMethod,
      address: orderType === 'pickup' ? 'At The Café (ካፌ ውስጥ)' : address,
      phone: reminderPhone,
      comment: specialInstructions,
      orderType,
      deliveryOption: orderType === 'delivery' ? deliveryOption : undefined,
      packagingFee: finalPackagingFee,
      receiptFileUrl: receiptPreview || undefined,
    });

    setCompletedOrder(newOrd);
    clearCart();
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Intercept order placing if any critical details are missing to trigger popup
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setReminderName(name);
      setReminderTable(email);
      setReminderPhone(phone);
      setShowReminderPopup(true);
      return;
    }

    if (!handleValidate()) return;

    const newOrd = await addOrder({
      customerName: name,
      customerEmail: email,
      items: cart,
      totalAmount: total,
      paymentMethod,
      address: orderType === 'pickup' ? 'At The Café (ካፌ ውስጥ)' : address,
      phone,
      comment: specialInstructions,
      orderType,
      deliveryOption: orderType === 'delivery' ? deliveryOption : undefined,
      packagingFee: totalPackagingFee,
      receiptFileUrl: receiptPreview || undefined,
    });

    setCompletedOrder(newOrd);
    clearCart(); // Clear active basket
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <AnimatePresence mode="wait">
        {!completedOrder ? (
          <motion.div
            key="checkout-workspace"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            {/* LEFT COLUMN: CONTACT DETAILS & PAYMENTS (col-span-7) */}
            <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6 text-sm">
              {/* Contact Credentials */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-5">
                <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center space-x-2">
                  <User className="w-5 h-5 text-[#7A1A1E] dark:text-amber-400" />
                  <span>1. Order Type & Contact Credentials</span>
                </h2>

                {/* Order Type Toggle */}
                <div className="space-y-2.5 pb-2 border-b border-slate-100 dark:border-slate-700/50">
                  <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider block">
                    Order Type (የማዘዣ ዓይነት)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer border ${
                        orderType === 'delivery'
                          ? 'bg-[#7A1A1E]/10 text-[#7A1A1E] dark:text-amber-300 border-[#7A1A1E]/30 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200/60 dark:border-slate-700/40'
                      }`}
                    >
                      <Truck className="w-4 h-4 text-[#7A1A1E] dark:text-amber-400" />
                      <span>Delivery (ማድረሻ)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderType('pickup');
                        setPaymentMethod('Cash on Delivery');
                        setErrors(prev => {
                          const updated = { ...prev };
                          delete updated.address;
                          return updated;
                        });
                      }}
                      className={`py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer border ${
                        orderType === 'pickup'
                          ? 'bg-[#7A1A1E]/10 text-[#7A1A1E] dark:text-amber-300 border-[#7A1A1E]/30 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200/60 dark:border-slate-700/40'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4 text-[#7A1A1E] dark:text-amber-400" />
                      <span>At The Café (ካፌ ውስጥ)</span>
                    </button>
                  </div>
                </div>

                {/* Localized Delivery Options / Zones */}
                {orderType === 'delivery' && (
                  <div className="space-y-2.5 pb-4 border-b border-slate-100 dark:border-slate-700/50">
                    <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider block">
                      Choose Delivery Option / District (የማድረሻ አማራጮች)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {deliveryOptionsList.map((opt) => {
                        const finalFee = (opt.freeThresholdEnabled && subtotal > freeThreshold) ? 0 : opt.fee;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => setDeliveryOption(opt.id)}
                            className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                              deliveryOption === opt.id
                                ? 'bg-[#7A1A1E]/5 dark:bg-amber-500/10 border-[#7A1A1E] dark:border-amber-400 ring-1 ring-[#7A1A1E] dark:ring-amber-400'
                                : 'bg-slate-50/60 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100/50 dark:hover:bg-slate-800/30'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-[11px] text-slate-800 dark:text-slate-100">{opt.name}</span>
                              <span className="font-extrabold text-[11px] text-[#7A1A1E] dark:text-amber-400">
                                {finalFee === 0 ? 'FREE' : `ETB ${finalFee.toFixed(2)}`}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight">{opt.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Marcus Aurelius"
                        className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-[#7A1A1E] dark:focus:ring-amber-400 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                      />
                    </div>
                    {errors.name && <p className="text-xs text-rose-500 font-semibold">{errors.name}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Table Number / Room Number (የጠረጴዛ / የክፍል ቁጥር)</label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. Table 5, Room 204"
                        className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-[#7A1A1E] dark:focus:ring-amber-400 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                      />
                    </div>
                    {errors.email && <p className="text-xs text-rose-500 font-semibold">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Contact Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 789-3210"
                        className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-[#7A1A1E] dark:focus:ring-amber-400 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-rose-500 font-semibold">{errors.phone}</p>}
                  </div>

                  {orderType === 'delivery' ? (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Detailed Shipping Address</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input 
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Flat 12, Tower B, Westminster, London"
                          className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-[#7A1A1E] dark:focus:ring-amber-400 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                        />
                      </div>
                      {errors.address && <p className="text-xs text-rose-500 font-semibold">{errors.address}</p>}
                    </div>
                  ) : (
                    <div className="bg-[#7A1A1E]/5 dark:bg-amber-500/10 border border-[#7A1A1E]/20 dark:border-amber-400/20 p-3.5 rounded-2xl flex items-start space-x-2.5">
                      <MapPin className="w-5 h-5 text-[#7A1A1E] dark:text-amber-400 shrink-0 mt-0.5" />
                      <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-normal">
                        <span className="font-bold block text-xs mb-0.5 text-[#7A1A1E] dark:text-amber-300">📍 Store Pick-up Location</span>
                        You can pick up your fresh order directly from our Cafe Lina main central kitchen.
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 pt-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Special Culinary Instructions / Comments (አስተያየት ካልዎት)</label>
                  <textarea 
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="E.g., extra spicy, no onions, gluten free, allergy alerts, gate code or delivery notes..."
                    rows={2}
                    className="w-full bg-slate-50 dark:bg-slate-900 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-700 resize-none text-xs"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              {orderType === 'delivery' ? (
                <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-5">
                  <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg border-b border-slate-50 dark:border-slate-700 pb-3 flex items-center space-x-2">
                    <CreditCard className="w-5 h-5 text-primary-green" />
                    <span>2. Payment Methods</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'Bank Transfer / Slip', label: 'Bank Slip', icon: '🧾' },
                      { id: 'Cash on Delivery', label: 'Cash / COD', icon: '💵' }
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(p.id as any);
                          setErrors(prev => {
                            const updated = { ...prev };
                            delete updated.receipt;
                            delete updated.cardNumber;
                            delete updated.cardExpiry;
                            delete updated.cardCvv;
                            return updated;
                          });
                        }}
                        className={`p-3.5 rounded-xl border flex flex-col items-center text-center space-y-1.5 cursor-pointer transition-all ${
                          paymentMethod === p.id
                            ? 'bg-[#7A1A1E]/10 border-[#7A1A1E] dark:border-amber-400 text-[#7A1A1E] dark:text-amber-300 font-bold shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="text-lg">{p.icon}</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider leading-none">{p.label}</span>
                      </button>
                    ))}
                  </div>

                  <AnimatePresence>
                    {paymentMethod === 'Bank Transfer / Slip' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4 pt-2 overflow-hidden"
                      >
                      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 p-4 rounded-2xl space-y-3">
                        <div className="flex items-center space-x-2 text-[#7A1A1E] dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                          <span>Bank Account Details (የባንክ ማስተላለፊያ)</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          Please pay first using Commercial Bank of Ethiopia (CBE) or Telebirr and then upload your payment screenshot/slip receipt below.
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1 relative">
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">CBE Bank</span>
                            <p className="font-mono text-[#7A1A1E] dark:text-amber-400 font-bold text-sm">{settings?.paymentSettings?.cbeAccount || '1000456789123'}</p>
                            <p className="text-[10px] text-slate-400 block">Cafe Lina PLC</p>
                            <button 
                              type="button" 
                              onClick={() => handleCopy(settings?.paymentSettings?.cbeAccount || '1000456789123', 'cbe')}
                              className="absolute right-3 top-3 text-[10px] px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                            >
                              {copiedText === 'cbe' ? 'Copied! ✅' : 'Copy'}
                            </button>
                          </div>

                          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1 relative">
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">Telebirr (ቴሌብር)</span>
                            <p className="font-mono text-amber-700 dark:text-amber-300 font-bold text-sm">{settings?.paymentSettings?.telebirrMobile || '0911223344'}</p>
                            <p className="text-[10px] text-slate-400 block">Cafe Lina PLC (Merchant ID)</p>
                            <button 
                              type="button" 
                              onClick={() => handleCopy(settings?.paymentSettings?.telebirrMobile || '0911223344', 'telebirr')}
                              className="absolute right-3 top-3 text-[10px] px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                            >
                              {copiedText === 'telebirr' ? 'Copied! ✅' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Drag and Drop Zone */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">
                          Attach Receipt Screenshot / Photo (የክፍያ ደረሰኝ ፎቶ ያያይዙ)
                        </label>
                        
                        {!receiptFile ? (
                          <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => document.getElementById('receipt-file-input')?.click()}
                            className={`border-2 border-dashed rounded-2xl p-6 text-center flex flex-col items-center justify-center space-y-2.5 cursor-pointer transition-all duration-200 ${
                              isDragging 
                                ? 'border-[#7A1A1E] bg-[#7A1A1E]/5 scale-[1.01]' 
                                : 'border-slate-200 dark:border-slate-700 hover:border-[#7A1A1E] dark:hover:border-amber-400 bg-slate-50 dark:bg-slate-900/40'
                            }`}
                          >
                            <input 
                              id="receipt-file-input"
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                            <div className="w-12 h-12 rounded-full bg-primary-green/10 flex items-center justify-center text-xl">
                              🧾
                            </div>
                            <div className="space-y-1">
                              <p className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                                Drag & Drop receipt photo here, or <span className="text-primary-green hover:underline">browse files</span>
                              </p>
                              <p className="text-[10px] text-slate-400">Supports PNG, JPG, JPEG, or PDF up to 10MB</p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-3.5 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 animate-fadeIn">
                            <div className="flex items-center space-x-3.5 min-w-0">
                              {receiptPreview && receiptPreview !== 'pdf' ? (
                                <img 
                                  src={receiptPreview} 
                                  alt="Receipt Screenshot Preview" 
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0" 
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-950/20 text-red-600 flex items-center justify-center text-xs font-black shrink-0">
                                  PDF
                                </div>
                              )}
                              <div className="space-y-0.5 min-w-0">
                                <p className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate pr-2">{receiptFile.name}</p>
                                <p className="text-[10px] text-slate-400">{(receiptFile.size / 1024 / 1024).toFixed(2)} MB • Slip Attached</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={removeReceipt}
                              className="px-3.5 py-1.5 rounded-xl text-xs bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold transition-all cursor-pointer shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                        {errors.receipt && <p className="text-xs text-rose-500 font-semibold">{errors.receipt}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              ) : (
                <div className="bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-lg shrink-0 mt-0.5">
                      🍽️
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm">
                        Pay After Dining (በልተው ሲጨርሱ ይክፈሉ)
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        Since this is an in-person or pick-up order, no payment is required right now. Enjoy your hot meal first! Waiters will serve you and process your bill when you finish eating or pick up.
                      </p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Important Note (አስፈላጊ ማሳሰቢያ)</span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      You can write any specific culinary requests or service instructions in the box above before submitting. Our kitchen will prepare it fresh and notify waiters when it is ready!
                    </p>
                  </div>
                </div>
              )}

              {/* Secure Place Button */}
              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-lg shadow-primary-green/10 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer mt-2"
              >
                Submit Secure Culinary Order (ETB {total.toFixed(2)})
              </button>
            </form>

            {/* RIGHT COLUMN: ORDER SUMMARY (col-span-5) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-6">
              <h2 className="font-display font-bold text-slate-900 dark:text-white text-base border-b border-slate-100 dark:border-slate-700 pb-3">
                Items Selected ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h2>

              {/* Checkout items scrolling */}
              <div className="space-y-3.5 max-h-[250px] overflow-y-auto pr-1 text-xs">
                {cart.map((item) => (
                  <div key={`${item.food.id}-${item.customInstructions || ''}`} className="flex justify-between items-start pb-3 border-b border-slate-50 dark:border-slate-700/40">
                    <div className="space-y-0.5 max-w-[180px]">
                      <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.food.name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">ETB {item.food.price.toFixed(2)} x {item.quantity}</p>
                      {item.customInstructions && (
                        <p className="text-[10px] text-primary-green font-medium bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-md inline-block mt-1">
                          ✍️ Notes: {item.customInstructions}
                        </p>
                      )}
                    </div>
                    <span className="font-display font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                      ETB {(item.food.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Financial Breakdown */}
              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 space-y-3 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">ETB {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Local Tax ({taxPercent}%)</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">ETB {estTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{orderType === 'pickup' ? 'At The Café (ካፌ ውስጥ)' : 'Shipping Cargo Fee'}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {deliveryFee === 0 ? <span className="text-primary-green">FREE</span> : `ETB ${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                {serviceCharge > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Service Charge ({serviceChargePercent}%)</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">ETB {serviceCharge.toFixed(2)}</span>
                  </div>
                )}
                {totalPackagingFee > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>Packaging Fee (የማሸጊያ ዋጋ)</span>
                    <span className="font-bold">ETB {totalPackagingFee.toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t border-slate-100 dark:border-slate-700 pt-3.5 flex justify-between text-sm font-black text-slate-900 dark:text-white">
                  <span>Grand Total</span>
                  <span className="text-primary-blue text-lg font-black">ETB {total.toFixed(2)}</span>
                </div>
              </div>

              {/* Delivery ETA banner */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl flex items-start space-x-3 text-xs border border-slate-100 dark:border-slate-800">
                <Truck className="w-5 h-5 text-primary-green shrink-0 mt-0.5 animate-bounce" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Estimated Delivery: 35 Mins</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed pt-0.5">
                    Our thermo-regulated shipping couriers are fully coordinated with transit paths to preserve recipe temperatures.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ORDER SUCCESS BILLING TICKETS */
          <motion.div
            key="checkout-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 text-center"
          >
            <div className="bg-gradient-to-br from-primary-blue to-emerald-600 py-10 text-white space-y-2 relative">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto text-white">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="font-display font-extrabold text-xl">Culinary Order Recorded!</h2>
              <p className="text-xs text-slate-100">Reference: {completedOrder.id}</p>
            </div>

            <div className="p-6 space-y-6 text-sm">
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                Thank you for choosing <span className="font-bold text-slate-800 dark:text-slate-200">Care Land Restaurant</span>, <span className="font-bold text-slate-800 dark:text-slate-100">{completedOrder.customerName}</span>. Your culinary package has been routed to our prep stations. Our kitchen courier will contact you at <span className="font-semibold">{completedOrder.phone}</span>.
              </p>

              {/* Order specifications summary */}
              <div className="border-t border-b border-slate-50 dark:border-slate-800 py-4 space-y-3 text-left text-xs text-slate-600 dark:text-slate-400">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase">Shipping Destination</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">{completedOrder.address}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase">Payment Mode</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{completedOrder.paymentMethod}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase">Amount Cleared</span>
                  <span className="font-bold text-primary-green text-sm">ETB {(completedOrder.totalAmount ?? 0).toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold uppercase">Estimated Timing</span>
                  <span className="font-bold text-primary-blue">35 Minutes (Express)</span>
                </div>

                {completedOrder.comment && (
                  <div className="border-t border-slate-50 dark:border-slate-800/40 pt-3 flex flex-col space-y-1 text-left">
                    <span className="text-slate-400 font-bold uppercase text-[10px]">Your Special Instructions</span>
                    <p className="text-slate-600 dark:text-slate-300 italic text-xs bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                      "{completedOrder.comment}"
                    </p>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="space-y-3">
                <Link
                  to={`/track?id=${completedOrder.id}`}
                  className="w-full py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center space-x-1.5 hover:bg-slate-200 transition-colors"
                >
                  <FileText className="w-4 h-4 text-primary-blue" />
                  <span>View Live Order Tracking</span>
                </Link>

                <Link
                  to="/menu"
                  className="w-full py-3.5 rounded-xl bg-primary-green hover:bg-primary-green/95 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-primary-green/10"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Launch Menu & Shop More</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reminder Popup Modal */}
      <AnimatePresence>
        {showReminderPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-800 space-y-6 text-sm text-left"
            >
              <div className="text-center space-y-3 animate-pulse-subtle">
                <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center mx-auto text-rose-500">
                  <AlertCircle className="w-6 h-6 animate-bounce" />
                </div>
                <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">
                  የጎደሉ መረጃዎችን ያሟሉ <br/>
                  <span className="text-sm font-semibold text-rose-500 dark:text-rose-400">Please Complete Your Details!</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  ትዕዛዝዎን ለመመዝገብ ሙሉ ስም፣ የጠረጴዛ/ክፍል ቁጥር እና ስልክ ቁጥር ማስገባት ግዴታ ነው። እባክዎ ከታች ያሟሉ፦
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Full Name (ሙሉ ስም)</label>
                  <input
                    type="text"
                    value={reminderName}
                    onChange={(e) => setReminderName(e.target.value)}
                    placeholder="e.g. Abebe Kebede"
                    className="w-full bg-slate-50 dark:bg-slate-950/40 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Table / Room Number (የጠረጴዛ / ክፍል ቁጥር)</label>
                  <input
                    type="text"
                    value={reminderTable}
                    onChange={(e) => setReminderTable(e.target.value)}
                    placeholder="e.g. Room 302 or Table 5"
                    className="w-full bg-slate-50 dark:bg-slate-950/40 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Phone Number (ስልክ ቁጥር)</label>
                  <input
                    type="tel"
                    value={reminderPhone}
                    onChange={(e) => setReminderPhone(e.target.value)}
                    placeholder="e.g. 0911223344"
                    className="w-full bg-slate-50 dark:bg-slate-950/40 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReminderPopup(false)}
                  className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReminder}
                  className="flex-1 py-3 bg-primary-green hover:bg-primary-green/90 text-white rounded-xl font-bold text-xs shadow-md shadow-primary-green/10 flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirm & Order</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
