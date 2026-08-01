import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FoodItem } from '../types';
import { 
  Search, 
  Heart, 
  ShoppingCart, 
  Flame, 
  Clock, 
  SlidersHorizontal, 
  Star, 
  X, 
  Sparkles, 
  AlertCircle,
  Plus,
  Minus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Menu: React.FC = () => {
  const { foods, wishlist, toggleWishlist, addToCart, cart, updateCartQuantity } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Category filter state
  const activeCategory = searchParams.get('category') || 'All';
  const showFavoritesOnly = searchParams.get('favorites') === 'true';

  // Search and Sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'rating' | 'calories'>('default');

  // Selected Food for Details Modal
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [customInstructions, setCustomInstructions] = useState('');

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

  // Filter & Sort Logic
  const filteredFoods = foods
    .filter((food) => {
      // Category filter
      if (activeCategory !== 'All' && food.category !== activeCategory) {
        return false;
      }
      // Favorites filter
      if (showFavoritesOnly && !wishlist.includes(food.id)) {
        return false;
      }
      // Search query filter
      if (
        searchQuery && 
        !(food.name || '').toLowerCase().includes(searchQuery.toLowerCase()) && 
        !(food.description || '').toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'calories') return a.calories - b.calories;
      return 0; // default order
    });

  const handleCategorySelect = (category: string) => {
    // Clear favorites filter when switching categories
    const params: Record<string, string> = {};
    if (category !== 'All') {
      params.category = category;
    }
    setSearchParams(params);
  };

  const handleToggleFavoritesFilter = () => {
    const params: Record<string, string> = {};
    if (activeCategory !== 'All') {
      params.category = activeCategory;
    }
    if (!showFavoritesOnly) {
      params.favorites = 'true';
    }
    setSearchParams(params);
  };

  // Reset detail quantity and instructions on modal open
  const openDetails = (food: FoodItem) => {
    setSelectedFood(food);
    setDetailQuantity(1);
    setCustomInstructions('');
  };

  const addDetailedToCart = () => {
    if (selectedFood) {
      addToCart(selectedFood, detailQuantity, customInstructions);
      setSelectedFood(null);
      setCustomInstructions('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Page Header banner */}
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-green/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-xl space-y-3">
          <span className="text-primary-green font-extrabold text-xs tracking-wider uppercase bg-primary-green/20 px-3 py-1 rounded-full border border-primary-green/20 inline-block">
            Our Digital Menu
          </span>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            The Culinary Catalogue
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Fresh ingredients, balanced macronutrients, and pristine presentation. Click on any item to view details, allergens, and nutritional specs.
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTER TOOLS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search our delicious creations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-2xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-green border border-slate-200/60 dark:border-slate-700/60 shadow-sm text-sm"
          />
        </div>

        {/* Sorting option */}
        <div className="flex items-center space-x-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-200/60 dark:border-slate-700/60 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary-green shadow-sm text-sm"
          >
            <option value="default">Sort: Recommended</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Patron Rating: Highest</option>
            <option value="calories">Calories: Lightest</option>
          </select>
        </div>

        {/* Favorites toggle button */}
        <div>
          <button
            onClick={handleToggleFavoritesFilter}
            className={`w-full py-3 px-6 rounded-2xl border font-bold text-sm flex items-center justify-center space-x-2 shadow-sm transition-all ${
              showFavoritesOnly 
                ? 'bg-rose-500 text-white border-rose-500' 
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : 'text-rose-500'}`} />
            <span>{showFavoritesOnly ? 'Showing Favorites Only' : 'Filter by Wishlist'}</span>
            <span className="text-[11px] font-black opacity-80 px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white ml-1">
              {wishlist.length}
            </span>
          </button>
        </div>
      </div>

      {/* CATEGORY SWIPER/TABS LIST */}
      <div className="flex overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 space-x-3 scrollbar-none scroll-smooth">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => handleCategorySelect(category)}
            className={`py-3 px-6 rounded-2xl font-bold text-sm tracking-tight transition-all shrink-0 border cursor-pointer ${
              activeCategory === category && !showFavoritesOnly
                ? 'bg-primary-green border-primary-green text-white shadow-md shadow-primary-green/10'
                : 'bg-white dark:bg-slate-800 border-slate-200/60 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* FOOD CARDS GRID */}
      {filteredFoods.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredFoods.map((food) => {
            const isFav = wishlist.includes(food.id);
            const cartItem = cart.find(item => item.food.id === food.id);
            return (
              <motion.div
                key={food.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-700/50 overflow-hidden group flex flex-col h-full cursor-pointer hover:shadow-md hover:border-slate-200/80 dark:hover:border-slate-700/80 transition-all"
                onClick={() => openDetails(food)}
              >
                {/* Food Image */}
                <div className="relative h-44 sm:h-48 bg-slate-100 overflow-hidden">
                  <img 
                    src={food.image} 
                    alt={food.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Rating badge */}
                  <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-1 shadow-sm">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                    <span>{food.rating}</span>
                  </div>

                  {/* Favorite toggle button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(food.id);
                    }}
                    className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm flex items-center justify-center text-slate-400 hover:text-rose-500 hover:scale-110 active:scale-95 transition-all shadow-sm"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>

                  {/* Discount / Special Ribbons */}
                  {food.discount && food.discount > 0 ? (
                    <div className="absolute bottom-3 right-3 bg-rose-500 text-white font-display font-black text-[10px] px-2 py-1 rounded-md shadow-sm">
                      -{food.discount}% OFF
                    </div>
                  ) : food.isSpecial ? (
                    <div className="absolute bottom-3 right-3 bg-amber-500 text-slate-950 font-display font-black text-[10px] px-2 py-1 rounded-md shadow-sm">
                      CHEF CHOICE
                    </div>
                  ) : null}

                  {/* Availability Badge */}
                  {!food.available && (
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center">
                      <span className="bg-red-500 text-white font-display font-bold text-xs uppercase px-3.5 py-1.5 rounded-lg shadow-md flex items-center space-x-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Sold Out</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] text-primary-blue font-extrabold uppercase tracking-widest block">
                      {food.category}
                    </span>
                    <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 text-base leading-tight group-hover:text-primary-green transition-colors line-clamp-1">
                      {food.name}
                    </h3>
                    <p className="text-slate-400 dark:text-slate-500 text-xs line-clamp-2 leading-relaxed">
                      {food.description}
                    </p>

                    {/* Calorie & Prep info */}
                    <div className="flex items-center space-x-4 pt-1 text-[11px] text-slate-500 font-semibold uppercase">
                      <span className="flex items-center space-x-1 shrink-0">
                        <Flame className="w-3.5 h-3.5 text-orange-500" />
                        <span>{food.calories} kcal</span>
                      </span>
                      <span className="flex items-center space-x-1 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-primary-blue" />
                        <span>{food.prepTime}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-700/50 mt-5">
                    <div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block uppercase leading-tight">Price</span>
                      <span className="font-display font-extrabold text-slate-900 dark:text-white text-base sm:text-lg">
                        ETB {food.price.toFixed(2)}
                      </span>
                    </div>

                    {cartItem ? (
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700/60 px-2.5 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-600/30">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateCartQuantity(food.id, cartItem.quantity - 1);
                            }}
                            className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-xs font-black text-slate-800 dark:text-white w-3 text-center font-mono">
                            {cartItem.quantity}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateCartQuantity(food.id, cartItem.quantity + 1);
                            }}
                            className="w-5 h-5 rounded-md bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-100 flex items-center justify-center text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                        <Link
                          to="/cart"
                          onClick={(e) => e.stopPropagation()}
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
                          onClick={(e) => {
                            e.stopPropagation();
                            if (food.available) addToCart(food);
                          }}
                          disabled={!food.available}
                          className={`inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all ${
                            food.available
                              ? 'bg-primary-green hover:bg-primary-green/90 text-white shadow-primary-green/10 active:scale-95'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-slate-200'
                          }`}
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{food.available ? 'Add to Cart' : 'Sold Out'}</span>
                        </button>
                        {cart.length > 0 && (
                          <Link
                            to="/cart"
                            onClick={(e) => e.stopPropagation()}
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
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 text-2xl mx-auto">
            🍽️
          </div>
          <h3 className="font-display font-bold text-slate-900 dark:text-white text-lg">No culinary items found</h3>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            We couldn't find matches matching your criteria. Try adjusting your category select or clear the search filters.
          </p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setSearchParams({});
            }}
            className="text-primary-green font-bold text-sm hover:underline"
          >
            Clear All Filters & Reset Menu
          </button>
        </div>
      )}

      {/* FOOD DETAILS MODAL (GLASSMORPHISM OVERLAY) */}
      <AnimatePresence>
        {selectedFood && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFood(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl max-h-[92vh] md:max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-white/20 dark:border-slate-800 z-10 grid grid-cols-1 md:grid-cols-2"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedFood(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/80 hover:bg-slate-950 text-white flex items-center justify-center shadow-md z-20 hover:scale-110 active:scale-95 transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Column: Image */}
              <div className="h-48 sm:h-56 md:h-full relative bg-slate-50 shrink-0">
                <img 
                  src={selectedFood.image} 
                  alt={selectedFood.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                <div className="absolute top-4 left-4 bg-primary-green text-white font-display font-black text-xs px-3.5 py-1.5 rounded-xl shadow-md uppercase">
                  {selectedFood.category}
                </div>
              </div>

              {/* Right Column: Descriptions */}
              <div className="p-5 md:p-8 flex flex-col justify-between space-y-5 md:space-y-6">
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display font-extrabold text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight">
                      {selectedFood.name}
                    </h2>
                    
                    {/* Rating and Price row */}
                    <div className="flex items-center space-x-4 pt-1">
                      <div className="flex items-center space-x-1 text-amber-500 font-bold text-sm">
                        <Star className="w-4 h-4 fill-current" />
                        <span>{selectedFood.rating} / 5</span>
                      </div>
                      <span className="text-slate-300">|</span>
                      <span className="text-primary-blue font-extrabold text-sm uppercase tracking-wider">
                        Active Harvest
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    {selectedFood.description}
                  </p>

                  {/* Dietary Specs */}
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Culinary Specs</h4>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                        <Flame className="w-4 h-4 text-orange-500" />
                        <span>{selectedFood.calories} kcal</span>
                      </div>
                      <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                        <Clock className="w-4 h-4 text-primary-blue" />
                        <span>Prep: {selectedFood.prepTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* Custom Dietary Instructions */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider block">
                      Custom Nutrition & Preparation Notes (Add/Remove Ingredients)
                    </label>
                    <textarea
                      rows={2}
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      placeholder="ምግቡ ላይ እንዲጨመር ወይም እንዲቀነስ የሚፈልጉት ነገር ካለ እዚህ ይጻፉ... (ለምሳሌ፦ ያለ ሽንኩርት፣ ያለ ጨው፣ ተጨማሪ አይብ...)"
                      className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-green text-xs"
                    />
                  </div>

                  {/* Allergens warning */}
                  <div className="flex items-start space-x-2 text-[11px] text-slate-400 dark:text-slate-500">
                    <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>May contain trace organic allergens: seeds, nuts, soy, gluten, dairy. Please alert table host of dietary requirements.</span>
                  </div>
                </div>

                {/* Purchase Panel */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">Subtotal</p>
                      <p className="font-display font-black text-slate-900 dark:text-white text-xl">
                        ETB {(selectedFood.price * detailQuantity).toFixed(2)}
                      </p>
                    </div>

                    {/* Quantity selectors */}
                    {selectedFood.available && (
                      <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
                        <button
                          onClick={() => setDetailQuantity(Math.max(1, detailQuantity - 1))}
                          className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 hover:scale-105 active:scale-95 transition-all shadow-sm"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-100 px-1 w-4 text-center">
                          {detailQuantity}
                        </span>
                        <button
                          onClick={() => setDetailQuantity(detailQuantity + 1)}
                          className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 hover:scale-105 active:scale-95 transition-all shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Add action */}
                  <button
                    onClick={addDetailedToCart}
                    disabled={!selectedFood.available}
                    className="w-full inline-flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-primary-green hover:bg-primary-green/90 text-white font-bold text-sm shadow-lg shadow-primary-green/20 hover:scale-[1.01] active:scale-95 transition-all"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add {detailQuantity} to Order</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
