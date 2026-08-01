import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingCart, 
  ArrowLeft, 
  ArrowRight, 
  Flame, 
  Clock, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Cart: React.FC = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart, updateCartItemInstructions, settings } = useApp();
  const navigate = useNavigate();

  // Calculate prices using general settings
  const itemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.food.price * item.quantity, 0);

  const taxPercent = settings ? settings.taxPercent : 8;
  const taxRate = taxPercent / 100;
  const estTax = subtotal * taxRate;

  const standardDeliveryFee = settings ? settings.deliveryFee : 50;
  const freeThreshold = settings ? 400 : 40;
  const deliveryFee = subtotal > freeThreshold || subtotal === 0 ? 0 : standardDeliveryFee;

  const serviceChargePercent = settings ? settings.serviceCharge : 0;
  const serviceChargeRate = serviceChargePercent / 100;
  const serviceCharge = subtotal * serviceChargeRate;

  const totalPackagingFee = cart.reduce((acc, item) => acc + (item.food.packagingPrice || 0) * item.quantity, 0);
  const total = subtotal + estTax + deliveryFee + serviceCharge + totalPackagingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Page Title */}
      <div className="space-y-2">
        <h1 className="font-display font-extrabold text-3xl text-slate-900 dark:text-white tracking-tight">
          Shopping Basket
        </h1>
        <p className="text-sm text-slate-500">
          Review your organic culinary selections before submitting your dining credentials.
        </p>
      </div>

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Cart Item Cards List (col-span-8) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-400 font-bold uppercase pb-2 border-b border-slate-100 dark:border-slate-800">
              <span>Culinary Recipe</span>
              <span>Subtotal & Quantity</span>
            </div>

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {cart.map((item) => (
                  <motion.div
                    key={item.food.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200/50 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow"
                  >
                    {/* Food Info Row */}
                    <div className="flex space-x-4 items-center">
                      <img 
                        src={item.food.image} 
                        alt={item.food.name} 
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 bg-slate-50 border"
                        referrerPolicy="no-referrer"
                      />
                      
                      <div className="space-y-1">
                        <span className="text-[10px] text-primary-green uppercase font-black tracking-widest">{item.food.category}</span>
                        <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                          {item.food.name}
                        </h3>
                        <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                          <span className="flex items-center space-x-1">
                            <Flame className="w-3 h-3 text-orange-500" />
                            <span>{item.food.calories} kcal</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3 h-3 text-primary-blue" />
                            <span>{item.food.prepTime}</span>
                          </span>
                          {item.food.packagingPrice && item.food.packagingPrice > 0 ? (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/5 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                              📦 Package: ETB {item.food.packagingPrice.toFixed(2)}
                            </span>
                          ) : null}
                        </div>

                        {/* Custom Instruction Box */}
                        <div className="pt-2 w-full max-w-xs sm:max-w-md">
                          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                            Diet Customization (Additions / Removals):
                          </label>
                          <input
                            type="text"
                            value={item.customInstructions || ''}
                            onChange={(e) => updateCartItemInstructions(item.food.id, e.target.value, item.customInstructions || '')}
                            placeholder="E.g., No onions, extra garlic, diabetic-friendly... (ምግብ ላይ እንዲጨመር/እንዲቀንስ የሚፈልጉትን ይጻፉ)"
                            className="mt-1 w-full bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-lg py-1 px-2 border border-slate-200/60 dark:border-slate-700/60 text-xs focus:outline-none focus:ring-1 focus:ring-primary-green"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Adjust Panel Row */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-6 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100 dark:border-slate-700">
                      {/* Price info */}
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase leading-none">Recipe Total</span>
                        <span className="font-display font-black text-slate-900 dark:text-white text-base">
                          ETB {(item.food.price * item.quantity).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-400 block">ETB {item.food.price.toFixed(2)} each</span>
                      </div>

                      {/* Quantity Incrementor */}
                      <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700/60 p-1 rounded-xl shadow-inner border border-slate-200/50 dark:border-slate-700/50">
                        <button
                          onClick={() => updateCartQuantity(item.food.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-200 flex items-center justify-center text-sm shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-100 px-1 w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.food.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-200 flex items-center justify-center text-sm shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Trash action */}
                      <button
                        onClick={() => removeFromCart(item.food.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl cursor-pointer"
                        title="Delete recipe from basket"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Clear and Keep shopping CTAs */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 pt-4">
              <Link
                to="/menu"
                className="inline-flex items-center justify-center space-x-1.5 px-6 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 hover:bg-slate-200 hover:text-slate-800 font-bold text-xs sm:text-sm transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Keep Adding Dishes</span>
              </Link>

              <button
                onClick={clearCart}
                className="inline-flex items-center justify-center space-x-1.5 px-6 py-3 rounded-xl border border-rose-200 dark:border-rose-950/40 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-bold text-xs sm:text-sm transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Empty Shopping Basket</span>
              </button>
            </div>
          </div>

          {/* Checkout Checkout Receipts Summary (col-span-4) */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/50 dark:border-slate-700/50 space-y-6">
            <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg border-b border-slate-100 dark:border-slate-700/60 pb-3">
              Order Receipt
            </h2>

            <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">ETB {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Local Tax ({taxPercent}%)</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">ETB {estTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Delivery Fee</span>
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
                  <span>Packaging Cost (የማሸጊያ ዋጋ)</span>
                  <span className="font-bold">ETB {totalPackagingFee.toFixed(2)}</span>
                </div>
              )}
              
              <div className="border-t border-slate-100 dark:border-slate-700 pt-3.5 flex justify-between text-sm font-black text-slate-900 dark:text-white">
                <span>Grand Total</span>
                <span className="text-primary-blue text-lg sm:text-xl font-black">ETB {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Sourcing credentials safety badge */}
            <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-primary-green shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <span className="font-bold block text-slate-800 dark:text-slate-200">Premium Checkout Guarantee</span>
                Our payment portals utilize high end SSL encryption standards. Sourced organic goods are packed with thermodynamic security layers.
              </div>
            </div>

            {/* Check out buttons */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full inline-flex items-center justify-center space-x-2 py-4 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-lg shadow-primary-green/10 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      ) : (
        /* Empty Basket panel */
        <div className="text-center py-24 bg-white dark:bg-slate-800/40 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700/60 max-w-xl mx-auto space-y-6">
          <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 text-3xl mx-auto">
            🛒
          </div>
          <div className="space-y-2">
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-lg">Your shopping basket is empty</h3>
            <p className="text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">
              Explore Care Land's award-winning modern organic recipes and add delicacies to your table sequence.
            </p>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center space-x-1.5 px-6 py-3 rounded-xl bg-primary-green text-white font-bold text-sm shadow-md"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Launch Digital Menu</span>
          </Link>
        </div>
      )}

    </div>
  );
};
