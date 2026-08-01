import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  ShoppingCart, 
  Flame, 
  Clock, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle,
  Sparkles,
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const OnlineOrder: React.FC = () => {
  const { foods, cart, addToCart, updateCartQuantity, removeFromCart, updateCartItemInstructions, settings } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search and Category filters
  const activeCategory = searchParams.get('category') || 'All';
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    'All',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Fast Food',
    'Traditional Food',
    'Healthy Food',
    'Desserts',
    'Drinks'
  ] as const;

  const filteredFoods = foods.filter((food) => {
    if (activeCategory !== 'All' && food.category !== activeCategory) {
      return false;
    }
    if (
      searchQuery && 
      !(food.name || '').toLowerCase().includes(searchQuery.toLowerCase()) && 
      !(food.description || '').toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Calculate cart metrics using general settings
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

  const handleCategoryChange = (category: string) => {
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Page Info Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50 dark:bg-slate-900/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div>
          <h1 className="font-display font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white flex items-center space-x-2">
            <ShoppingBag className="w-6 h-6 text-primary-green" />
            <span>Care Land Express Delivery</span>
          </h1>
          <p className="text-xs text-slate-500 pt-0.5">
            Sourced locally, prepared freshly, dispatched instantly. Standard free delivery on orders over ETB 40.00!
          </p>
        </div>
        
        {/* Quick Delivery Promotion Badge */}
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-primary-green/20 p-3 rounded-xl text-xs flex items-center space-x-2 shrink-0">
          <span className="text-lg">🚚</span>
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-200">Express Delivery</p>
            <p className="text-[10px] text-slate-400">Guaranteed within 35 minutes</p>
          </div>
        </div>
      </div>

      {/* Main Order Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* LEFT WORKSPACE: PRODUCTS LAYOUT (col-span-8) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Search bar & Categories Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            {/* Search */}
            <div className="sm:col-span-1 relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search food item..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200/60 dark:border-slate-700/60 text-sm"
              />
            </div>

            {/* Categories scroll selection */}
            <div className="sm:col-span-2 flex overflow-x-auto space-x-2 pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`py-2.5 px-4 rounded-xl font-bold text-xs shrink-0 cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-primary-green text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid */}
          {filteredFoods.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredFoods.map((food) => {
                const cartItem = cart.find(item => item.food.id === food.id);
                return (
                  <div 
                    key={food.id}
                    className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700/60 flex space-x-4 hover:shadow-md transition-shadow"
                  >
                    {/* Image Area */}
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-50 shrink-0 relative">
                      <img 
                        src={food.image} 
                        alt={food.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {!food.available && (
                        <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                          Sold Out
                        </div>
                      )}
                    </div>

                    {/* Desc Area */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display font-bold text-slate-800 dark:text-slate-200 text-sm sm:text-base line-clamp-1">
                            {food.name}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-2 leading-tight">
                          {food.description}
                        </p>
                        
                        {/* Calories details */}
                        <div className="flex items-center space-x-3 text-[10px] text-slate-400 uppercase font-semibold">
                          <span className="flex items-center space-x-1">
                            <Flame className="w-3 h-3 text-orange-500" />
                            <span>{food.calories} kcal</span>
                          </span>
                        </div>
                      </div>

                      {/* Buy action bar */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-50 dark:border-slate-700/40 mt-1">
                        <span className="font-display font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                          ETB {food.price.toFixed(2)}
                        </span>

                        {cartItem ? (
                          /* Quantity controls */
                          <div className="flex items-center space-x-1.5">
                            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-xl">
                              <button
                                onClick={() => updateCartQuantity(food.id, cartItem.quantity - 1)}
                                className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs shadow-sm hover:scale-105 active:scale-95 transition-all"
                              >
                                -
                              </button>
                              <span className="text-xs font-bold text-slate-800 dark:text-white w-3 text-center font-mono">
                                {cartItem.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQuantity(food.id, cartItem.quantity + 1)}
                                className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs shadow-sm hover:scale-105 active:scale-95 transition-all"
                              >
                                +
                              </button>
                            </div>
                            <Link
                              to="/cart"
                              className="inline-flex items-center space-x-1 px-2 py-1.5 rounded-lg bg-primary-blue hover:bg-primary-blue/90 text-white font-bold text-[10px] shadow-sm transition-all hover:scale-102 active:scale-95"
                            >
                              <ShoppingCart className="w-3 h-3" />
                              <span>Wede Cart</span>
                            </Link>
                          </div>
                        ) : (
                          /* Add action */
                          <div className="flex items-center space-x-1.5">
                            <button
                              onClick={() => {
                                if (food.available) addToCart(food);
                              }}
                              disabled={!food.available}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 shadow-sm transition-all ${
                                food.available
                                  ? 'bg-primary-green hover:bg-primary-green/90 text-white hover:scale-102 active:scale-95'
                                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/50'
                              }`}
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add</span>
                            </button>
                            {cart.length > 0 && (
                              <Link
                                to="/cart"
                                className="inline-flex items-center space-x-1 px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[10px] shadow-xs border border-slate-200/60 dark:border-slate-700/60"
                              >
                                <ShoppingCart className="w-3 h-3" />
                                <span>Cart</span>
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <span className="text-2xl block mb-2">🔍</span>
              <p className="text-slate-500 font-medium text-sm">No dishes matched search</p>
            </div>
          )}

        </div>

        {/* RIGHT WORKSPACE: FLOATING ORDER PREVIEW SIDEBAR (col-span-4) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-md border border-slate-200/50 dark:border-slate-700/50 sticky top-24 space-y-6">
          <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-primary-green" />
            <span>Order Summary</span>
            {cart.length > 0 && (
              <span className="bg-primary-green/10 text-primary-green text-xs font-bold px-2 py-0.5 rounded-full">
                {cart.reduce((a, b) => a + b.quantity, 0)} Items
              </span>
            )}
          </h2>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            <AnimatePresence mode="popLayout">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <motion.div
                    key={`${item.food.id}-${item.customInstructions || ''}`}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-1.5 pb-3.5 border-b border-slate-100 dark:border-slate-700/60"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <div className="space-y-0.5 max-w-[150px]">
                        <p className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{item.food.name}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">ETB {item.food.price.toFixed(2)} x {item.quantity}</p>
                      </div>

                      <div className="flex items-center space-x-2.5">
                        <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900 p-1 rounded-lg">
                          <button
                            onClick={() => updateCartQuantity(item.food.id, item.quantity - 1, item.customInstructions)}
                            className="w-5 h-5 rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-white flex items-center justify-center text-[10px] font-extrabold hover:bg-slate-100"
                          >
                            -
                          </button>
                          <span className="font-bold text-slate-800 dark:text-slate-100 w-3 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.food.id, item.quantity + 1, item.customInstructions)}
                            className="w-5 h-5 rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-white flex items-center justify-center text-[10px] font-extrabold hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.food.id, item.customInstructions)}
                          className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                          title="Delete order item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Custom Instructions Input on Sidebar */}
                    <div className="w-full">
                      <input
                        type="text"
                        value={item.customInstructions || ''}
                        onChange={(e) => updateCartItemInstructions(item.food.id, e.target.value, item.customInstructions || '')}
                        placeholder="Diet Customization (ምግብ ላይ እንዲጨመር/እንዲቀንስ የሚፈልጉትን ይጻፉ)"
                        className="w-full bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 rounded-lg py-1 px-2 border border-slate-200/40 dark:border-slate-700/40 text-[10px] focus:outline-none focus:ring-1 focus:ring-primary-green"
                      />
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <p className="text-2xl">🛒</p>
                  <p className="text-xs font-semibold">Your express bag is empty</p>
                  <p className="text-[10px] text-slate-400 px-4">Choose from the catalog on the left to add items to your cart.</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Pricing Summary */}
          {cart.length > 0 && (
            <div className="border-t border-slate-100 dark:border-slate-700/60 pt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">ETB {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Local Tax ({taxPercent}%)</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">ETB {estTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {deliveryFee === 0 ? <span className="text-primary-green">FREE</span> : `ETB ${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              {serviceCharge > 0 && (
                <div className="flex justify-between">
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
              <div className="flex justify-between text-sm text-slate-800 dark:text-slate-100 font-extrabold pt-2 border-t border-slate-100 dark:border-slate-700">
                <span>Grand Total</span>
                <span className="text-primary-blue text-base font-black">ETB {total.toFixed(2)}</span>
              </div>

              {/* Shipping Promo indicator */}
              {subtotal < freeThreshold && (
                <p className="text-[10px] text-amber-500 font-semibold bg-amber-50 dark:bg-amber-950/20 p-2 rounded-lg border border-amber-500/10 text-center animate-pulse">
                  Add ETB {(freeThreshold - subtotal).toFixed(2)} more for FREE SHIPPING!
                </p>
              )}

              {/* Checkout Trigger */}
              <button
                onClick={() => navigate('/checkout')}
                className="w-full inline-flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-lg shadow-primary-green/10 hover:scale-[1.01] active:scale-95 transition-all mt-4 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
