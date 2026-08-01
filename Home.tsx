import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CareLandLogo } from '../components/CareLandLogo';
import { 
  ArrowRight, 
  Star, 
  Clock, 
  Flame, 
  Calendar, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Sparkles,
  Heart,
  ShoppingCart,
  Percent,
  Plus,
  Minus
} from 'lucide-react';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const { foods, reviews, gallery, addToCart, wishlist, toggleWishlist, cart, updateCartQuantity, settings } = useApp();
  const navigate = useNavigate();

  // Filter foods for popular, special, and discounted items
  const popularFoods = foods.filter(food => food.featured).slice(0, 4);
  const todaysSpecial = foods.find(food => food.isSpecial) || foods[1]; // Eggs Benedict or Lamb Shank
  const todaysSpecialCartItem = cart.find(item => item.food.id === todaysSpecial.id);
  const specialOffers = foods.filter(food => food.discount && food.discount > 0).slice(0, 3);

  // Categories list with beautiful colors and descriptions
  const categories = [
    { name: 'Breakfast', icon: '🍳', color: 'bg-amber-100 dark:bg-amber-950/40 text-amber-600', count: '3 Items' },
    { name: 'Lunch', icon: '🥗', color: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600', count: '3 Items' },
    { name: 'Dinner', icon: '🥩', color: 'bg-rose-100 dark:bg-rose-950/40 text-rose-600', count: '3 Items' },
    { name: 'Fast Food', icon: '🍕', color: 'bg-orange-100 dark:bg-orange-950/40 text-orange-600', count: '2 Items' },
    { name: 'Traditional Food', icon: '🍲', color: 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-600', count: '2 Items' },
    { name: 'Healthy Food', icon: '🥑', color: 'bg-green-100 dark:bg-green-950/40 text-green-600', count: '2 Items' },
    { name: 'Desserts', icon: '🍰', color: 'bg-pink-100 dark:bg-pink-950/40 text-pink-600', count: '2 Items' },
    { name: 'Drinks', icon: '🍹', color: 'bg-blue-100 dark:bg-blue-950/40 text-blue-600', count: '3 Items' }
  ];

  const chefs = [
    {
      name: 'Sophia Rossi',
      role: 'Executive Culinary Artist',
      image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=300',
      description: 'Bringing 15 years of Michelin-star kitchen experience to Cafe Lina with a focus on seasonal Mediterranean gastronomy and specialty espresso crafts.'
    },
    {
      name: 'Kenji Takahashi',
      role: 'Head Pastry Chef',
      image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&q=80&w=300',
      description: 'Crafting delicate Japanese-French fusion desserts that balance subtle sweetness with intricate culinary design.'
    },
    {
      name: 'Marco Delgado',
      role: 'Master of Roasts & Traditional',
      image: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&q=80&w=300',
      description: 'Specializes in low-and-slow wood-fired roasts and traditional herb extractions to deliver bold, memorable profiles.'
    }
  ];

  return (
    <div className="space-y-24 pb-20 overflow-x-hidden">
      
      {/* SECTION 1: HERO BANNER */}
      <section className="relative min-h-[90vh] flex items-center bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-100 via-slate-50 to-emerald-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 overflow-hidden px-4 sm:px-6 lg:px-8">
        {/* Background Decorative Rings */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-primary-green/10 rounded-full blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-primary-blue/10 rounded-full blur-3xl animate-pulse" />
        
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 pt-8">
          
          {/* Hero Left Content */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="pb-4">
              <CareLandLogo size={68} />
            </div>

            <div className="inline-flex items-center space-x-2 bg-[#7A1A1E]/10 dark:bg-[#7A1A1E]/25 text-[#7A1A1E] dark:text-amber-300 px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase border border-[#7A1A1E]/20">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{settings?.tagline || 'Artisan Coffee & Fine Culinary Craft'}</span>
            </div>
            
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
              {settings?.heroTitle ? (
                <span>{settings.heroTitle}</span>
              ) : (
                <>Welcome to <span className="text-[#7A1A1E] dark:text-amber-400">Cafe Lina</span></>
              )}
            </h1>
            
            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-lg leading-relaxed">
              {settings?.heroSubtitle || (
                <>At <span className="font-semibold text-[#7A1A1E] dark:text-amber-400">{settings?.restaurantName || 'Cafe Lina'}</span>, we pair handcrafted specialty coffees, warm fresh pastries, and gourmet chef-curated plates in an inviting, stylish atmosphere.</>
              )}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                to="/reservation"
                className="inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl bg-[#7A1A1E] hover:bg-[#5C1316] text-white font-bold text-sm shadow-lg shadow-[#7A1A1E]/20 hover:scale-[1.02] transition-all duration-300"
              >
                <Calendar className="w-4 h-4" />
                <span>Reserve a Table</span>
              </Link>
              
              <Link
                to="/order"
                className="inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-[#7A1A1E]/20 dark:border-slate-700 font-bold text-sm shadow-sm hover:bg-amber-500/10 dark:hover:bg-slate-700/50 hover:scale-[1.02] transition-all duration-300"
              >
                <span>Order Online</span>
                <ArrowRight className="w-4 h-4 text-[#7A1A1E] dark:text-amber-400" />
              </Link>
            </div>
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">4.9<span className="text-[#7A1A1E] dark:text-amber-400 text-xl">*</span></p>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Google Rating</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">100%</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Organic Produce</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">12+</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Award-Winning Chefs</p>
              </div>
            </div>
          </motion.div>
          
          {/* Hero Right Media */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative flex justify-center items-center"
          >
            {/* Round Decorative Halo */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-green/20 to-primary-blue/20 rounded-full blur-2xl -z-10" />
            
            <div className="relative w-72 sm:w-96 h-72 sm:h-96 rounded-full border-4 border-white dark:border-slate-800 shadow-2xl overflow-hidden animate-spin-slow-custom">
              <img 
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800" 
                alt="Seared Steak Signature Dish"
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Micro floating info bubbles */}
            <div className="absolute top-1/4 -left-6 sm:-left-12 glass dark:glass-dark p-4 rounded-2xl shadow-xl flex items-center space-x-3 border border-white/40 max-w-[180px]">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 text-lg shrink-0">🍳</div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Fresh Daily</p>
                <p className="text-[10px] text-slate-500">Baked Artisan Bread</p>
              </div>
            </div>

            <div className="absolute bottom-1/4 -right-6 sm:-right-12 glass dark:glass-dark p-4 rounded-2xl shadow-xl flex items-center space-x-3 border border-white/40 max-w-[180px]">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-lg shrink-0">🥑</div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Pure Organic</p>
                <p className="text-[10px] text-slate-500">100% Sourced Locally</p>
              </div>
            </div>
          </motion.div>
          
        </div>
      </section>

      {/* SECTION 2: INTRODUCTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Images Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <img 
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=500" 
                alt="Modern Interior Ambiance" 
                className="rounded-2xl shadow-lg h-64 w-full object-cover"
              />
              <img 
                src="https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&q=80&w=500" 
                alt="Chef preparing raw salad" 
                className="rounded-2xl shadow-md h-44 w-full object-cover"
              />
            </div>
            <div className="space-y-4 pt-12">
              <img 
                src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=500" 
                alt="Chef plating dish" 
                className="rounded-2xl shadow-md h-44 w-full object-cover"
              />
              <img 
                src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=500" 
                alt="Tasting Event" 
                className="rounded-2xl shadow-lg h-64 w-full object-cover"
              />
            </div>
          </div>

          {/* Text Story */}
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-1.5 text-primary-green bg-primary-green/10 dark:bg-primary-green/20 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Our Legacy & Commitment</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
              A Symphony of Organic Flavors Crafted with Absolute Passion
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Care Land Restaurant was established with a singular, unyielding vision: to create a sanctuary where culinary precision meets environmental integrity. We believe that true hospitality begins with the soil.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Our culinary team coordinates directly with ethical local farmers, dairy houses, and deep-sea fishermen to compile resources of flawless freshness. From hand-kneaded sourdough breads to premium rosemary-braised lamb, every plate tells a story of care.
            </p>
            
            {/* Brand benefits badge rows */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-slate-800 dark:text-slate-200">
              <div className="flex items-center space-x-3 font-medium text-sm">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-primary-green flex items-center justify-center shrink-0">✓</div>
                <span>100% Organic & Non-GMO Sourced</span>
              </div>
              <div className="flex items-center space-x-3 font-medium text-sm">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-primary-green flex items-center justify-center shrink-0">✓</div>
                <span>Zero Artificial Preservatives</span>
              </div>
              <div className="flex items-center space-x-3 font-medium text-sm">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-primary-green flex items-center justify-center shrink-0">✓</div>
                <span>Curated Fine Gluten-Free Selection</span>
              </div>
              <div className="flex items-center space-x-3 font-medium text-sm">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-primary-green flex items-center justify-center shrink-0">✓</div>
                <span>Interactive Zero-Waste Kitchen</span>
              </div>
            </div>

            <div className="pt-4">
              <Link 
                to="/about"
                className="inline-flex items-center space-x-1.5 font-bold text-sm text-primary-green hover:text-primary-green/80 group"
              >
                <span>Read Our Full Story</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: FOOD CATEGORIES */}
      <section className="bg-slate-50 dark:bg-slate-900/40 py-20 px-4 sm:px-6 lg:px-8 border-t border-b border-slate-100 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section Header */}
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Explore Our Culinary Categories
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Sift through our tailored gastronomic directories. Every single menu item has been meticulously calculated for flavor density and nutritional value.
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.name}
                whileHover={{ y: -5, scale: 1.02 }}
                onClick={() => navigate(`/menu?category=${cat.name}`)}
                className="cursor-pointer bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700/60 flex flex-col items-center text-center space-y-3 transition-shadow hover:shadow-md"
              >
                <div className={`w-14 h-14 rounded-2xl ${cat.color} flex items-center justify-center text-2xl shadow-inner`}>
                  {cat.icon}
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium pt-0.5">
                    {cat.count}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: POPULAR FOODS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div className="space-y-3 max-w-lg">
            <div className="inline-flex items-center space-x-1.5 text-primary-blue bg-primary-blue/10 dark:bg-primary-blue/20 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Star className="w-3.5 h-3.5 fill-current text-primary-blue" />
              <span>Highly Requested Masterpieces</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Our Most Popular Dishes
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Discover the absolute darlings of our local patrons. Hand-curated, visually stunning, and packed with deep, robust flavors.
            </p>
          </div>
          
          <Link
            to="/menu"
            className="inline-flex items-center space-x-1 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-sm transition-colors shrink-0"
          >
            <span>View Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Popular Foods Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularFoods.map((food) => {
            const isFav = wishlist.includes(food.id);
            const cartItem = cart.find(item => item.food.id === food.id);
            return (
              <motion.div
                key={food.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/60 overflow-hidden group flex flex-col h-full"
              >
                {/* Image Section */}
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  <img 
                    src={food.image} 
                    alt={food.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Rating Badge */}
                  <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1 shadow-sm">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                    <span>{food.rating}</span>
                  </div>

                  {/* Favorite button */}
                  <button
                    onClick={() => toggleWishlist(food.id)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm flex items-center justify-center text-slate-500 hover:text-rose-500 hover:scale-110 active:scale-95 transition-all shadow-sm"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                  </button>
                  
                  {/* Category Pill */}
                  <div className="absolute bottom-3 left-3 bg-primary-green text-white text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-md">
                    {food.category}
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-base group-hover:text-primary-green transition-colors line-clamp-1">
                      {food.name}
                    </h3>
                    <p className="text-slate-400 dark:text-slate-500 text-xs line-clamp-2 leading-relaxed">
                      {food.description}
                    </p>
                    
                    {/* Calories & Prep Time info */}
                    <div className="flex items-center space-x-4 pt-1.5 text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
                      <span className="flex items-center space-x-1">
                        <Flame className="w-3.5 h-3.5 text-orange-500" />
                        <span>{food.calories} kcal</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-primary-blue" />
                        <span>{food.prepTime}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-700/60 mt-4">
                    <div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold block uppercase leading-tight">Price</span>
                      <span className="font-display font-extrabold text-slate-900 dark:text-white text-lg sm:text-xl">
                        ETB {food.price.toFixed(2)}
                      </span>
                    </div>
                    
                    {cartItem ? (
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700/60 px-2.5 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-600/30">
                          <button
                            onClick={() => updateCartQuantity(food.id, cartItem.quantity - 1)}
                            className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-xs font-black text-slate-800 dark:text-white w-3 text-center font-mono">
                            {cartItem.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(food.id, cartItem.quantity + 1)}
                            className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                        <Link
                          to="/cart"
                          className="inline-flex items-center space-x-1 px-3 py-2 rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold text-xs shadow-md shadow-primary-blue/15 hover:scale-102 active:scale-95 transition-all"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span className="hidden xs:inline">Wede Cart</span>
                          <span className="xs:hidden">Cart</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => addToCart(food)}
                          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-xs shadow-md shadow-primary-green/10 hover:scale-[1.02] active:scale-95 transition-all"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                        {cart.length > 0 && (
                          <Link
                            to="/cart"
                            className="inline-flex items-center space-x-1 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs shadow-sm hover:scale-102 active:scale-95 transition-all border border-slate-200/60 dark:border-slate-700/60"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Cart</span>
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: TODAY'S SPECIAL */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 text-white py-20 px-4 sm:px-6 lg:px-8 border-t border-b border-emerald-900/20 relative overflow-hidden">
        {/* Abstract lights background */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary-green/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 left-12 w-64 h-64 bg-primary-blue/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          
          {/* Left Special image showcase */}
          <div className="relative group flex justify-center lg:justify-start">
            <div className="relative max-w-md rounded-2xl overflow-hidden shadow-2xl border border-white/10">
              <img 
                src={todaysSpecial.image} 
                alt={todaysSpecial.name} 
                className="w-full h-96 object-cover group-hover:scale-102 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              {/* Premium Special Ribbon */}
              <div className="absolute top-4 right-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-display font-black text-xs uppercase tracking-widest px-4 py-2 rounded-full shadow-lg flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 animate-bounce" />
                <span>Today's Special</span>
              </div>
            </div>
          </div>

          {/* Right text panel */}
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-1.5 text-primary-green bg-primary-green/20 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-primary-green/30">
              <Sparkles className="w-4 h-4 text-primary-green animate-pulse" />
              <span>Culinary Selection of the Day</span>
            </div>
            
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
              {todaysSpecial.name}
            </h2>
            
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-lg">
              {todaysSpecial.description}
            </p>

            {/* Quick Metrics details */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 text-slate-300">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500 uppercase font-bold">Preparation</p>
                <p className="text-sm font-bold text-white pt-1">{todaysSpecial.prepTime}</p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500 uppercase font-bold">Calories</p>
                <p className="text-sm font-bold text-white pt-1">{todaysSpecial.calories} kcal</p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500 uppercase font-bold">Rating</p>
                <p className="text-sm font-bold text-white pt-1 flex items-center space-x-1">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-current inline" />
                  <span>{todaysSpecial.rating} / 5</span>
                </p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500 uppercase font-bold">Availability</p>
                <p className="text-sm font-bold text-primary-green pt-1">Freshly Plated</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-800 max-w-lg">
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Special Dining Pricing</p>
                <p className="font-display text-3xl font-black text-white">ETB {todaysSpecial.price.toFixed(2)}</p>
              </div>
              
              {todaysSpecialCartItem ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-3 bg-white/10 px-4 py-2.5 rounded-xl border border-white/20">
                    <button
                      onClick={() => updateCartQuantity(todaysSpecial.id, todaysSpecialCartItem.quantity - 1)}
                      className="w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center text-sm font-bold shadow-xs active:scale-95 transition-all"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-base font-black text-white w-6 text-center">
                      {todaysSpecialCartItem.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(todaysSpecial.id, todaysSpecialCartItem.quantity + 1)}
                      className="w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center text-sm font-bold shadow-xs active:scale-95 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <Link
                    to="/cart"
                    className="px-6 py-3.5 rounded-xl bg-primary-green hover:bg-primary-green/90 text-slate-950 font-bold text-xs shadow-md transition-all active:scale-95"
                  >
                    Wede Cart 🛒
                  </Link>
                </div>
              ) : (
                <button
                  onClick={() => addToCart(todaysSpecial)}
                  className="px-8 py-4 rounded-xl bg-primary-green text-slate-950 font-bold text-sm shadow-xl shadow-primary-green/20 hover:bg-primary-green/90 transition-all duration-300 hover:scale-102"
                >
                  Order Chef Special
                </button>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 6: SPECIAL OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-1.5 text-primary-green bg-primary-green/10 dark:bg-primary-green/20 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Percent className="w-3.5 h-3.5" />
            <span>Limited Culinary Treats</span>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Special Promotional Offers
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Save premium costs while experiencing high culinary art. Check in daily for our limited rotating recipe promotions.
          </p>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {specialOffers.map((food) => {
            const discPrice = food.price * (1 - (food.discount || 0) / 100);
            return (
              <div 
                key={food.id}
                className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/60 p-6 flex flex-col justify-between relative group"
              >
                {/* Discount Badge */}
                <div className="absolute top-4 left-4 bg-rose-500 text-white font-display font-black text-xs px-3.5 py-1.5 rounded-full shadow-md z-10 flex items-center space-x-1">
                  <Percent className="w-3 h-3" />
                  <span>Save {food.discount}%</span>
                </div>

                <div className="space-y-4">
                  {/* Food Image Circular/Rounded Preview */}
                  <div className="h-44 w-full rounded-xl overflow-hidden bg-slate-50 relative">
                    <img 
                      src={food.image} 
                      alt={food.name} 
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-primary-blue font-extrabold uppercase tracking-widest block">{food.category}</span>
                    <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-base">
                      {food.name}
                    </h3>
                    <p className="text-slate-400 dark:text-slate-500 text-xs line-clamp-2 leading-relaxed">
                      {food.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-end justify-between mt-6 pt-4 border-t border-slate-50 dark:border-slate-700/50">
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold line-through block">Regular ETB {food.price.toFixed(2)}</span>
                    <span className="font-display font-black text-primary-green text-xl">ETB {discPrice.toFixed(2)}</span>
                  </div>

                  {cart.find(c => c.id === food.id) ? (
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-700/60 px-2.5 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-600/30">
                        <button
                          onClick={() => updateCartQuantity(food.id, cart.find(c => c.id === food.id)!.quantity - 1)}
                          className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="text-xs font-black text-slate-800 dark:text-white w-3 text-center font-mono">
                          {cart.find(c => c.id === food.id)!.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(food.id, cart.find(c => c.id === food.id)!.quantity + 1)}
                          className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <Link
                        to="/cart"
                        className="inline-flex items-center space-x-1 px-3 py-2 rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold text-xs shadow-md shadow-primary-blue/15 hover:scale-102 active:scale-95 transition-all"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Wede Cart</span>
                      </Link>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart({ ...food, price: discPrice })}
                      className="p-3 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-primary-green dark:hover:bg-primary-green text-slate-700 dark:text-slate-200 hover:text-white transition-all active:scale-95"
                      title="Add Promotional Offer to Cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 7: CUSTOMER REVIEWS */}
      <section className="bg-slate-50 dark:bg-slate-900/40 py-20 px-4 sm:px-6 lg:px-8 border-t border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Praise From Our VIP Dining Patrons
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              We operate on critical feedback. Read what our regular patrons, lifestyle curators, and acclaimed food bloggers have written about us.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((rev) => (
              <div 
                key={rev.id}
                className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700/60 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Stars Rating */}
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        className={`w-4 h-4 ${idx < rev.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} 
                      />
                    ))}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>

                {/* Profile row */}
                <div className="flex items-center space-x-3 pt-6 border-t border-slate-50 dark:border-slate-700/40 mt-6">
                  <img 
                    src={rev.avatar} 
                    alt={rev.name} 
                    className="w-11 h-11 rounded-full object-cover shadow-sm border border-slate-100"
                  />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{rev.name}</h4>
                    <p className="text-xs text-slate-400 font-semibold">{rev.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: CHEF SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-1.5 text-primary-green bg-primary-green/10 dark:bg-primary-green/20 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Master Craftsmen of Care Land</span>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Meet Our Acclaimed Culinary Artists
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Our kitchen operates like a finely tuned orchestra. Led by culinary masterminds dedicated to pushing the boundaries of gastronomy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {chefs.map((chef) => (
            <div 
              key={chef.name}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/60 overflow-hidden group"
            >
              <div className="relative h-72 overflow-hidden bg-slate-50">
                <img 
                  src={chef.image} 
                  alt={chef.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
              </div>

              <div className="p-6 space-y-2">
                <h3 className="font-display font-bold text-slate-900 dark:text-white text-lg">
                  Chef {chef.name}
                </h3>
                <p className="text-xs text-primary-green font-extrabold uppercase tracking-widest">
                  {chef.role}
                </p>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed pt-1">
                  {chef.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 9: GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div className="space-y-3 max-w-lg">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Visual Highlights of Care Land
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Savor the view. An look into our luxury interior dining halls, high tasting workshops, and beautifully dressed plates.
            </p>
          </div>
          
          <Link
            to="/gallery"
            className="inline-flex items-center space-x-1 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-sm transition-colors shrink-0"
          >
            <span>Launch Galleries</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Gallery grid collage preview */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {gallery.slice(0, 3).map((item, index) => (
            <div 
              key={item.id}
              className={`relative overflow-hidden rounded-2xl group bg-slate-100 ${
                index === 0 ? 'col-span-2 md:col-span-1 h-80' : 'h-80'
              }`}
            >
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                <div>
                  <span className="text-[10px] text-primary-green uppercase font-black tracking-widest">{item.category}</span>
                  <h4 className="font-display font-bold text-white text-base mt-1">{item.title}</h4>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 10: RESERVATION CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-primary-blue to-emerald-600 rounded-3xl p-8 sm:p-12 md:p-16 text-white text-center sm:text-left relative overflow-hidden shadow-xl shadow-primary-blue/10">
          {/* Lights */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <span className="bg-white/20 text-white font-semibold text-xs px-3.5 py-1.5 rounded-full uppercase tracking-wider">
                VIP Private Booking
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                Secure a Premium Dining Reservation
              </h2>
              <p className="text-slate-100 text-sm sm:text-base max-w-lg leading-relaxed">
                Planning a celebration dinner, a corporate business tasting, or a romantic date night? Reserve your spot now to unlock personalized menu offerings.
              </p>
            </div>

            <div className="flex justify-center lg:justify-end">
              <Link
                to="/reservation"
                className="inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl bg-white text-slate-900 hover:bg-slate-50 font-display font-bold text-base shadow-lg hover:scale-105 transition-all duration-300 shrink-0"
              >
                <Calendar className="w-5 h-5 text-primary-green" />
                <span>Book Table Now</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: GOOGLE MAP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Our Boutique Venue Location</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Come visit us! Care Land is situated in the premium dining boulevard of London, with complimentary valet parking available.
          </p>
        </div>

        {/* Premium Map Container Mockup */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden h-[400px] relative group">
          {/* Real styled map rendering placeholder containing actual interactive marker details */}
          <iframe 
            src="https://www.google.com/maps/embed?pb=!11m18!1m12!1m3!1d2483.540423056448!2d-0.1298485233792074!3d51.50330067181057!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487604c38c8cd1d9%3A0xb78f2474b9a45aa9!2sLondon%20Eye!5e0!3m2!1sen!2suk!4v1700000000000!5m2!1sen!2suk"
            width="100%" 
            height="100%" 
            style={{ border: 0, filter: 'grayscale(0.2) contrast(1.1)' }} 
            allowFullScreen={true} 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Care Land Google Map Location"
          ></iframe>
          
          <div className="absolute bottom-6 left-6 right-6 md:right-auto bg-slate-950/90 text-white backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white/10 max-w-sm space-y-3 transition-transform group-hover:scale-[1.01] duration-300">
            <h4 className="font-display font-bold text-base text-primary-green flex items-center space-x-1.5">
              <MapPin className="w-4 h-4" />
              <span>Care Land Flagship Venue</span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              101 Care Land Boulevard, Westminster, London, SW1A 2JR
            </p>
            <div className="flex space-x-4 text-[11px] text-slate-400 font-semibold pt-1 border-t border-slate-800 uppercase">
              <span className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-primary-blue" />
                <span>Open 7:00 AM - 11:00 PM</span>
              </span>
              <span className="flex items-center space-x-1">
                <Phone className="w-3 h-3 text-primary-green" />
                <span>+1 (555) 789-3210</span>
              </span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
