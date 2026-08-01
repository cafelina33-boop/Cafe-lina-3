import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  MapPin, 
  Phone, 
  ShoppingBag, 
  Clock, 
  Truck, 
  CheckCircle, 
  Calendar, 
  ChevronRight, 
  ArrowLeft,
  XCircle,
  HelpCircle,
  Hash,
  AlertCircle,
  CreditCard,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const TrackOrder: React.FC = () => {
  const { orders } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryOrderId = searchParams.get('id') || '';

  const [searchId, setSearchId] = useState(queryOrderId);
  const [trackedOrder, setTrackedOrder] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Auto-track if ID is provided in query params
  useEffect(() => {
    if (queryOrderId) {
      const match = orders.find(
        o => (o.id || '').trim().toLowerCase() === queryOrderId.trim().toLowerCase()
      );
      if (match) {
        setTrackedOrder(match);
        setErrorMsg(null);
        setSearchId(queryOrderId);
      } else {
        setTrackedOrder(null);
        setErrorMsg('Order reference code not found. Please double-check your code. (የትዕዛዝ ቁጥሩ አልተገኘም፡፡ እባክዎ በትክክል መፃፍዎን ያረጋግጡ።)');
      }
    } else {
      setTrackedOrder(null);
      setErrorMsg(null);
    }
  }, [queryOrderId, orders]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) {
      setErrorMsg('Please enter an order reference code. (እባክዎ የትዕዛዝ ቁጥር ያስገቡ።)');
      return;
    }
    setSearchParams({ id: searchId.trim() });
  };

  const getStatusColor = (status: string) => {
    if (status === 'Pending') return 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30';
    if (status === 'Preparing') return 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/30';
    if (status === 'On the Way' || status === 'On Transit') return 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200/50 dark:border-purple-900/30';
    if (status === 'Delivered') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getProgressWidth = (status: string) => {
    if (status === 'Pending') return 'w-1/4';
    if (status === 'Preparing') return 'w-1/2';
    if (status === 'On the Way' || status === 'On Transit') return 'w-3/4';
    if (status === 'Delivered') return 'w-full';
    return 'w-0';
  };

  const getStepStatus = (status: string, step: 'Pending' | 'Preparing' | 'Transit' | 'Delivered') => {
    const sequence = ['Pending', 'Preparing', 'On the Way', 'On Transit', 'Delivered'];
    const currentIdx = sequence.indexOf(status === 'On Transit' ? 'On the Way' : status);
    
    let targetIdx = 0;
    if (step === 'Pending') targetIdx = 0;
    if (step === 'Preparing') targetIdx = 1;
    if (step === 'Transit') targetIdx = 2; // "On the Way" or "On Transit"
    if (step === 'Delivered') targetIdx = 4;

    if (currentIdx >= targetIdx) {
      return 'completed';
    }
    return 'pending';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-3xl p-8 sm:p-10 shadow-md relative overflow-hidden border border-slate-800/40">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-green/10 rounded-full blur-3xl" />
        <div className="relative z-10 space-y-3">
          <Link 
            to="/menu" 
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-primary-green hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Catalogue</span>
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Live Order Tracking
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-lg">
            Monitor your delicious culinary package from our premium kitchen directly to your table or residence.
            (የእርስዎን ትዕዛዝ የቀጥታ ሁኔታ እዚህ ይከታተሉ፡፡)
          </p>
        </div>
      </div>

      {/* Lookup Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-md border border-slate-100 dark:border-slate-800 space-y-6">
        <h2 className="font-display font-extrabold text-slate-900 dark:text-white text-lg flex items-center space-x-2">
          <Hash className="w-5 h-5 text-primary-green" />
          <span>Track Order Status (የእርስዎን ትዕዛዝ መከታተያ)</span>
        </h2>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input 
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="e.g. ord-744, ord-123"
              className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200 dark:border-slate-800 font-mono text-sm uppercase placeholder:normal-case"
            />
          </div>
          <button 
            type="submit"
            className="bg-primary-green hover:bg-primary-green/90 text-white font-bold px-8 py-3.5 rounded-xl shadow-md shadow-primary-green/10 active:scale-95 transition-transform shrink-0"
          >
            Locate Package
          </button>
        </form>

        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 rounded-2xl border border-rose-100 dark:border-rose-900/30 text-xs flex items-start space-x-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tracking Results */}
      <AnimatePresence mode="wait">
        {trackedOrder ? (
          <motion.div
            key={trackedOrder.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Main status tracking layout */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-md border border-slate-100 dark:border-slate-800 space-y-8">
              {/* Top Order info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-primary-blue font-extrabold uppercase tracking-widest bg-primary-blue/10 px-2.5 py-1 rounded-full">
                    Order Registered
                  </span>
                  <h3 className="font-display font-black text-slate-900 dark:text-white text-xl pt-1">
                    Order Ref: {trackedOrder.id}
                  </h3>
                  <p className="text-slate-400 text-xs font-semibold">
                    Received: {trackedOrder.date}
                  </p>
                </div>

                <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="text-left text-xs space-y-0.5">
                    <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Order Status</p>
                    <span className={`px-3 py-1 rounded-full font-bold text-[11px] tracking-wider border inline-block ${getStatusColor(trackedOrder.status)}`}>
                      ● {trackedOrder.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress bar visual */}
              <div className="space-y-4">
                <div className="relative">
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r from-primary-blue to-primary-green rounded-full ${getProgressWidth(trackedOrder.status)} transition-all duration-1000`} />
                  </div>

                  {/* Node Pins overlaying the bar */}
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-1 pointer-events-none">
                    <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center bg-white dark:bg-slate-900 ${
                      getStepStatus(trackedOrder.status, 'Pending') === 'completed' ? 'border-primary-blue' : 'border-slate-200 dark:border-slate-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${getStepStatus(trackedOrder.status, 'Pending') === 'completed' ? 'bg-primary-blue animate-ping' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    </div>
                    <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center bg-white dark:bg-slate-900 ${
                      getStepStatus(trackedOrder.status, 'Preparing') === 'completed' ? 'border-primary-blue' : 'border-slate-200 dark:border-slate-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${getStepStatus(trackedOrder.status, 'Preparing') === 'completed' ? 'bg-primary-blue' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    </div>
                    <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center bg-white dark:bg-slate-900 ${
                      getStepStatus(trackedOrder.status, 'Transit') === 'completed' ? 'border-primary-blue' : 'border-slate-200 dark:border-slate-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${getStepStatus(trackedOrder.status, 'Transit') === 'completed' ? 'bg-primary-blue' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    </div>
                    <div className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center bg-white dark:bg-slate-900 ${
                      getStepStatus(trackedOrder.status, 'Delivered') === 'completed' ? 'border-primary-green' : 'border-slate-200 dark:border-slate-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${getStepStatus(trackedOrder.status, 'Delivered') === 'completed' ? 'bg-primary-green' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    </div>
                  </div>
                </div>

                {/* Progress labels */}
                <div className="grid grid-cols-4 text-center text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
                  <div className="space-y-1">
                    <p className={getStepStatus(trackedOrder.status, 'Pending') === 'completed' ? 'text-primary-blue' : 'text-slate-400 dark:text-slate-600'}>Pending</p>
                    <p className="text-[9px] text-slate-400 font-medium normal-case hidden sm:block">Confirmed</p>
                  </div>
                  <div className="space-y-1">
                    <p className={getStepStatus(trackedOrder.status, 'Preparing') === 'completed' ? 'text-primary-blue' : 'text-slate-400 dark:text-slate-600'}>Preparing</p>
                    <p className="text-[9px] text-slate-400 font-medium normal-case hidden sm:block">Kitchen Station</p>
                  </div>
                  <div className="space-y-1">
                    <p className={getStepStatus(trackedOrder.status, 'Transit') === 'completed' ? 'text-primary-blue' : 'text-slate-400 dark:text-slate-600'}>On Transit</p>
                    <p className="text-[9px] text-slate-400 font-medium normal-case hidden sm:block">Out with Courier</p>
                  </div>
                  <div className="space-y-1">
                    <p className={getStepStatus(trackedOrder.status, 'Delivered') === 'completed' ? 'text-primary-green font-black' : 'text-slate-400 dark:text-slate-600'}>Delivered</p>
                    <p className="text-[9px] text-slate-400 font-medium normal-case hidden sm:block">Arrived!</p>
                  </div>
                </div>
              </div>

              {/* Order Specifics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                {/* Logistics details */}
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                    Logistics Specifications
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <Truck className="w-5 h-5 text-primary-green shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-700 dark:text-slate-300">
                          {trackedOrder.orderType === 'pickup' ? 'At The Café (ካፌ ውስጥ)' : 'Delivery Courier'}
                        </p>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          {trackedOrder.orderType === 'pickup' ? 'Your order will be served directly at our café tables.' : 'Our courier will bring this directly to your specified address.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <MapPin className="w-5 h-5 text-primary-blue shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-700 dark:text-slate-300">Shipping Destination</p>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                          {trackedOrder.address || 'At The Café (ካፌ ውስጥ)'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <Phone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-700 dark:text-slate-300">Customer Details</p>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{trackedOrder.customerName}</span> (Contact: {trackedOrder.phone})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <CreditCard className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-700 dark:text-slate-300">Payment Method (የክፍያ ዘዴ)</p>
                        <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold uppercase tracking-wider">
                          {trackedOrder.paymentMethod || 'Cash on Delivery (በእጅ መክፈያ)'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 bg-emerald-500/5 dark:bg-emerald-950/20 p-3 rounded-2xl border border-emerald-500/10">
                      <FileText className="w-5 h-5 text-primary-green shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-bold text-emerald-800 dark:text-emerald-400">Special Instructions / Comments (አስተያየት ካልዎት)</p>
                        <p className="text-[10px] text-slate-600 dark:text-slate-300 italic leading-relaxed">
                          {trackedOrder.comment ? `"${trackedOrder.comment}"` : 'No special comments provided (ምንም አስተያየት አልተሰጠም)'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dishes list */}
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                    Culinary Package Items
                  </h4>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                    {trackedOrder.items?.map((item: any) => (
                      <div key={item.food.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center space-x-2.5">
                          <img 
                            src={item.food.image} 
                            alt={item.food.name} 
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-700 dark:text-slate-300 line-clamp-1">
                              {item.food.name}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              Qty: {item.quantity} x ETB {item.food.price.toFixed(2)}
                            </p>
                            {item.customInstructions && (
                              <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold italic bg-emerald-500/5 px-1.5 py-0.5 rounded">
                                "{item.customInstructions}"
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">
                          ETB {(item.food.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-600 dark:text-slate-400">Amount Cleared ({trackedOrder.paymentMethod})</span>
                    <span className="font-black text-primary-green text-sm font-mono">
                      ETB {(trackedOrder.totalAmount ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Navigation Help banner */}
            <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-5 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
              <div className="flex items-center space-x-3">
                <HelpCircle className="w-5 h-5 text-primary-blue shrink-0" />
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-center sm:text-left">
                  Need any assistance regarding this package? Our hospitality helpdesk is open 24/7.
                  (ስለዚህ ትዕዛዝ ድጋፍ ከፈለጉ እባክዎን የእንግዳ አገልግሎታችንን ያግኙ።)
                </p>
              </div>
              <Link 
                to="/contact" 
                className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 transition-colors shrink-0 text-center"
              >
                Get Support
              </Link>
            </div>
          </motion.div>
        ) : (
          /* Placeholder search hint */
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-12 px-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4"
          >
            <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center mx-auto text-slate-400">
              <Truck className="w-7 h-7 animate-pulse text-primary-green" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-slate-800 dark:text-slate-200">
                Ready to Track?
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto">
                Enter your unique order reference code in the input form above to monitor the progress of your culinary package in real-time.
                (የትዕዛዝዎን ቁጥር ከላይ በማስገባት የእርስዎን ምግብ በቀጥታ ይከታተሉ፡፡)
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
