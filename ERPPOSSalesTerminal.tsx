import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FoodItem, CartItem, Order, RawMaterial } from '../types';
import { 
  ShoppingBag, Search, CheckCircle2, AlertTriangle, RefreshCw, 
  CreditCard, DollarSign, Smartphone, Upload, Trash2, Eye, Edit, 
  Printer, FileText, Plus, Minus, X, Check, ArrowRightLeft, Sparkles, Image 
} from 'lucide-react';

interface ERPPOSSalesTerminalProps {
  showToast?: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const ERPPOSSalesTerminal: React.FC<ERPPOSSalesTerminalProps> = ({ showToast }) => {
  const { 
    foods, categories, rawMaterials, orders, placeOrder, updateOrder, deleteOrder, settings 
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // POS Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');

  // Ingredient availability check modal / state
  const [activeItemForCheck, setActiveItemForCheck] = useState<{
    food: FoodItem;
    missingIngredients: { name: string; requiredQty: number; currentQty: number; unit: string }[];
    isComplete: boolean;
  } | null>(null);

  // Ingredient Substitute Replacement map (e.g., { "Fresh Milk": "Evaporated Milk ID" })
  const [substituteMap, setSubstituteMap] = useState<Record<string, string>>({});

  // Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Transfer' | 'Card'>('Cash');
  const [transferAmount, setTransferAmount] = useState('');
  const [slipPhotoUrl, setSlipPhotoUrl] = useState('');
  const [paymentRemark, setPaymentRemark] = useState('');

  // Created Receipt Voucher Modal
  const [createdVoucher, setCreatedVoucher] = useState<Order | null>(null);

  // Selected Voucher for Viewing from Ledger
  const [viewVoucher, setViewVoucher] = useState<Order | null>(null);
  const [editingVoucher, setEditingVoucher] = useState<Order | null>(null);

  // Bank & Telebirr details from restaurant settings or defaults
  const cbeAccount = settings.paymentSettings?.cbeAccount || '1000123456789 (CareLand ERP)';
  const telebirrMobile = settings.paymentSettings?.telebirrMobile || '0911002233 (CareLand Digital)';

  // Calculate cart subtotal
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.food.price * item.quantity), 0);
  const taxAmount = (cartSubtotal * (settings.taxPercent || 0)) / 100;
  const grandTotal = cartSubtotal + taxAmount;

  // Function to inspect Kitchen Store ingredients for a food product
  const inspectIngredients = (food: FoodItem) => {
    // Check required recipe ingredients
    const missing: { name: string; requiredQty: number; currentQty: number; unit: string }[] = [];
    
    if (food.recipe && food.recipe.ingredients) {
      food.recipe.ingredients.forEach(ing => {
        // Find matching raw material in kitchen store
        const mat = rawMaterials.find(m => m.name.toLowerCase().includes(ing.materialName.toLowerCase()) || m.id === ing.materialId);
        const currentQty = mat ? mat.currentQuantity : 0;
        if (currentQty < ing.quantity) {
          missing.push({
            name: ing.materialName,
            requiredQty: ing.quantity,
            currentQty: currentQty,
            unit: ing.unit || 'units'
          });
        }
      });
    }

    const isComplete = missing.length === 0;

    setActiveItemForCheck({
      food,
      missingIngredients: missing,
      isComplete
    });
  };

  // Add food to POS cart
  const addToCart = (food: FoodItem) => {
    const existingIndex = cart.findIndex(c => c.food.id === food.id);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { food, quantity: 1 }]);
    }
    if (showToast) showToast(`"${food.name}" ወደ ካርት ተጨምሯል`, 'info');
  };

  // Remove from cart
  const removeFromCart = (foodId: string) => {
    setCart(cart.filter(c => c.food.id !== foodId));
  };

  // Update cart qty
  const updateCartQty = (foodId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.food.id === foodId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  // Finalize Sale & Create POS Voucher
  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      alert('ካርቱ ባዶ ነው (Cart is empty).');
      return;
    }

    const voucherId = `POS-VOUCH-${Math.floor(100000 + Math.random() * 900000)}`;

    const newOrder: Partial<Order> = {
      voucherId: voucherId,
      customerName: customerName || 'Walk-in Customer',
      customerEmail: 'pos-sale@restaurant.local',
      items: cart,
      totalAmount: grandTotal,
      paymentMethod: paymentMethod === 'Bank Transfer' ? 'Bank Transfer / Slip' : paymentMethod === 'Card' ? 'Credit Card' : 'Cash on Delivery',
      status: 'Accepted',
      date: new Date().toISOString(),
      address: tableNumber ? `Table #${tableNumber}` : 'POS Dine-in / Takeaway',
      phone: customerPhone || 'N/A',
      receiptFileUrl: paymentMethod === 'Bank Transfer' ? slipPhotoUrl : undefined,
      comment: paymentRemark ? `POS Remark: ${paymentRemark}` : 'POS Sale Completed',
      orderType: 'pickup'
    };

    const created = await placeOrder(newOrder as Order);
    setCreatedVoucher(created || (newOrder as Order));

    if (showToast) showToast(`የሽያጭ ቮቸር #${voucherId} በተሳካ ሁኔታ ተመዝግቧል!`, 'success');

    // Reset POS form
    setCart([]);
    setCustomerName('Walk-in Customer');
    setCustomerPhone('');
    setTableNumber('');
    setSlipPhotoUrl('');
    setPaymentRemark('');
    setShowPaymentModal(false);
  };

  // Filter food items
  const filteredFoods = foods.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase()) || 
                        (f.category || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === 'All' || f.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>POS የሽያጭ እና ግብዓት ማረጋገጫ ተርሚናል (POS Sales & Recipe Verification)</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-emerald-500" />
            <span>POS Sales Terminal & Recipe Ingredient Inspector</span>
          </h2>
          <p className="text-xs text-slate-400">
            Select catalog products, inspect Kitchen Store raw materials, substitute missing ingredients, attach transfer slips, and issue clean vouchers.
          </p>
        </div>
      </div>

      {/* POS MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
        
        {/* LEFT 7 COLS: PRODUCTS CATALOG & SEARCH */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800 space-y-4">
          
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="ምግብ በስም ወይም በካቴጎሪ ፈልግ (Search product name)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>

            {/* Category selector */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-bold text-slate-800 dark:text-slate-200"
            >
              <option value="All">ሁሉም ካቴጎሪዎች (All Categories)</option>
              {categories.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* PRODUCTS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredFoods.map((food) => {
              // Check if food has missing ingredients
              let hasMissingIng = false;
              if (food.recipe && food.recipe.ingredients) {
                food.recipe.ingredients.forEach(ing => {
                  const mat = rawMaterials.find(m => m.name.toLowerCase().includes(ing.materialName.toLowerCase()) || m.id === ing.materialId);
                  if (!mat || mat.currentQuantity < ing.quantity) {
                    hasMissingIng = true;
                  }
                });
              }

              return (
                <div
                  key={food.id}
                  className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-3 border border-slate-200/60 dark:border-slate-700/60 hover:border-emerald-500/60 transition-all flex flex-col justify-between group space-y-2 relative"
                >
                  {/* Photo & Badge */}
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700">
                    <img
                      src={food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}
                      alt={food.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    {/* Wana Gbat Status Badge */}
                    <span className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase shadow-md ${
                      hasMissingIng 
                        ? 'bg-rose-600 text-white' 
                        : 'bg-emerald-600 text-white'
                    }`}>
                      {hasMissingIng ? 'ዋና ግባቱ ያልተሞላ' : 'ዋና ግባቱ የተሞላ'}
                    </span>
                  </div>

                  {/* Title & Price */}
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1 text-xs">{food.name}</h4>
                    <p className="text-[10px] text-slate-400 font-semibold">{food.category}</p>
                    <p className="font-mono font-black text-emerald-600 dark:text-emerald-400 mt-0.5 text-xs">
                      ETB {food.price.toLocaleString()}
                    </p>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => inspectIngredients(food)}
                      className="py-1.5 px-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 font-bold rounded-lg text-[10px] flex items-center justify-center space-x-1 cursor-pointer"
                      title="Inspect Kitchen Ingredients"
                    >
                      <Eye className="w-3 h-3 text-indigo-500" />
                      <span>ግብዓት እይ</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => addToCart(food)}
                      className="py-1.5 px-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg text-[10px] flex items-center justify-center space-x-1 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-3 h-3" />
                      <span>ምረጡ</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredFoods.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-400 font-semibold">
                ምንም ምግብ አልተገኘም (No products match your search query).
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 5 COLS: ACTIVE POS CART & CHECKOUT */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800 space-y-4 shadow-xl">
          
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-emerald-500" />
              <span>የተመረጡ ምግቦች (POS Order Basket)</span>
            </h3>
            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-black px-2.5 py-0.5 rounded-full text-[10px]">
              {cart.length} Items
            </span>
          </div>

          {/* Customer Details Form */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider block mb-0.5">የደንበኛ ስም (Customer)</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold"
              />
            </div>
            <div>
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider block mb-0.5">የጠረጴዛ ቁጥር / Table #</label>
              <input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. Table 04"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold"
              />
            </div>
          </div>

          {/* CART ITEMS LIST */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.food.id} className="bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <img src={item.food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'} alt={item.food.name} className="w-10 h-10 object-cover rounded-xl" referrerPolicy="no-referrer" />
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-xs">{item.food.name}</h5>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                      ETB {item.food.price} x {item.quantity} = ETB {(item.food.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Qty Controller */}
                <div className="flex items-center space-x-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-1">
                  <button onClick={() => updateCartQty(item.food.id, -1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"><Minus className="w-3 h-3" /></button>
                  <span className="font-mono font-bold text-xs px-2">{item.quantity}</span>
                  <button onClick={() => updateCartQty(item.food.id, 1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"><Plus className="w-3 h-3" /></button>
                  <button onClick={() => removeFromCart(item.food.id)} className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg ml-1"><Trash2 className="w-3 h-3" /></button>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="py-12 text-center text-slate-400 font-semibold border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                ምንም የተመረጠ ምግብ የለም (Cart is empty). Select products from catalog to start POS billing.
              </div>
            )}
          </div>

          {/* BILLING SUMMARY */}
          {cart.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
              <div className="flex justify-between text-slate-600 dark:text-slate-400 text-xs font-semibold">
                <span>Subtotal:</span>
                <span className="font-mono font-bold">ETB {cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400 text-xs font-semibold">
                <span>Tax ({settings.taxPercent || 0}%):</span>
                <span className="font-mono font-bold">ETB {taxAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-900 dark:text-white font-black text-sm pt-1 border-t border-slate-200 dark:border-slate-700">
                <span>ጠቅላላ ክፍያ (Grand Total):</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">ETB {grandTotal.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* PROCEED TO PAYMENT BUTTON */}
          <button
            disabled={cart.length === 0}
            onClick={() => setShowPaymentModal(true)}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 cursor-pointer transition-all flex items-center justify-center space-x-2"
          >
            <CreditCard className="w-4 h-4" />
            <span>ክፍያ ተቀበል (Proceed to Multi-Channel Payment)</span>
          </button>
        </div>

      </div>

      {/* 1. INGREDIENT INSPECTION & SUBSTITUTE MODAL */}
      {activeItemForCheck && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-5 shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <img src={activeItemForCheck.food.image} alt={activeItemForCheck.food.name} className="w-10 h-10 object-cover rounded-xl" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{activeItemForCheck.food.name}</h3>
                  <p className="text-[10px] text-slate-400">የወጥ ቤት ግብዓቶች ማረጋገጫ (Kitchen Store Material Inspection)</p>
                </div>
              </div>
              <button onClick={() => setActiveItemForCheck(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* STATUS BADGE */}
            <div className={`p-4 rounded-2xl border flex items-start space-x-3 ${
              activeItemForCheck.isComplete 
                ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200' 
                : 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}>
              {activeItemForCheck.isComplete ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <h4 className="font-black text-xs uppercase tracking-wider">
                  {activeItemForCheck.isComplete ? 'ዋና ግባቱ የተሞላ (Complete Ingredients Available)' : 'ዋና ግባቱ ያልተሞላ (Insufficient Ingredients in Kitchen Store)'}
                </h4>
                <p className="text-xs">
                  {activeItemForCheck.isComplete 
                    ? 'ሁሉም የሚያስፈልጉ የፊት ለፊት እና የወጥ ቤት ግብዓቶች በስቶር ውስጥ ዝግጁ ናቸው።'
                    : 'አንዳንድ ግብዓቶች ከሚያስፈልገው መጠን በታች ናቸው። ከታች በተዘረዘሩት አማራጭ ግብዓቶች መተካት ይችላሉ።'}
                </p>
              </div>
            </div>

            {/* INGREDIENTS LIST & SUBSTITUTE SWAPPING */}
            <div className="space-y-3">
              <h5 className="font-black uppercase text-[10px] text-slate-400 tracking-wider">የግብዓቶች ዝርዝር እና አማራጮች (Ingredient List & Substitutes)</h5>
              
              {activeItemForCheck.food.recipe?.ingredients && activeItemForCheck.food.recipe.ingredients.length > 0 ? (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {activeItemForCheck.food.recipe.ingredients.map((ing, i) => {
                    const mat = rawMaterials.find(m => m.name.toLowerCase().includes(ing.materialName.toLowerCase()) || m.id === ing.materialId);
                    const currentQty = mat ? mat.currentQuantity : 0;
                    const isDeficit = currentQty < ing.quantity;

                    return (
                      <div key={i} className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 dark:text-white">{ing.materialName}</span>
                          <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                            isDeficit ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}>
                            ያስፈልጋል: {ing.quantity} {ing.unit} | በስቶር ያለው: {currentQty}
                          </span>
                        </div>

                        {/* SUBSTITUTE SWAP SELECTOR IF DEFICIT */}
                        {isDeficit && (
                          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center space-x-2">
                            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span className="text-[10px] font-bold text-slate-500">በሌላ ግባት ቀይር (Swap with):</span>
                            <select
                              value={substituteMap[ing.materialName] || ''}
                              onChange={(e) => setSubstituteMap({ ...substituteMap, [ing.materialName]: e.target.value })}
                              className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-1 px-2 text-[11px] font-bold"
                            >
                              <option value="">-- ሌላ አማራጭ ግባት ይምረጡ --</option>
                              {rawMaterials.filter(m => m.currentQuantity > 0).map(subMat => (
                                <option key={subMat.id} value={subMat.id}>
                                  {subMat.name} (አለው: {subMat.currentQuantity} {subMat.unitOfMeasure})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-400 text-xs italic">ለዚህ ምግብ የተለየ የሬስፒ አሰራር ዝርዝር አልተመዘገበም።</p>
              )}
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveItemForCheck(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl"
              >
                ተመለስ (Close)
              </button>
              <button
                type="button"
                onClick={() => {
                  addToCart(activeItemForCheck.food);
                  setActiveItemForCheck(null);
                }}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-md cursor-pointer"
              >
                ወደ ካርት ጨምር (Add to POS Basket)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 2. MULTI-CHANNEL PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-5 shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-emerald-500" />
                <span>የክፍያ መቀበያ እና ስሊፕ መመዝገቢያ (Payment Options)</span>
              </h3>
              <button onClick={() => setShowPaymentModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* PAYMENT METHOD TABS */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash')}
                className={`py-3 px-3 rounded-2xl font-black flex flex-col items-center space-y-1 border cursor-pointer transition-all ${
                  paymentMethod === 'Cash' 
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md' 
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <DollarSign className="w-5 h-5" />
                <span>ካሽ (Cash)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Bank Transfer')}
                className={`py-3 px-3 rounded-2xl font-black flex flex-col items-center space-y-1 border cursor-pointer transition-all ${
                  paymentMethod === 'Bank Transfer' 
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md' 
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Smartphone className="w-5 h-5" />
                <span>ትራንስፈር (Bank / Telebirr)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Card')}
                className={`py-3 px-3 rounded-2xl font-black flex flex-col items-center space-y-1 border cursor-pointer transition-all ${
                  paymentMethod === 'Card' 
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-md' 
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span>ካርድ (POS Card)</span>
              </button>
            </div>

            {/* BANK TRANSFER & TELEBIRR DETAILS PANEL */}
            {paymentMethod === 'Bank Transfer' && (
              <div className="bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 p-4 rounded-2xl space-y-3 text-xs">
                <h4 className="font-black text-sky-900 dark:text-sky-200 uppercase tracking-wider text-[10px]">
                  የካፌ/ሬስቶራንቱ የሂሳብ ቁጥሮች (Restaurant Bank & Telebirr Account Info)
                </h4>
                
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-sky-100 dark:border-sky-800">
                    <span className="text-[9px] font-bold text-slate-400 block uppercase">CBE Bank Account</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{cbeAccount}</span>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-sky-100 dark:border-sky-800">
                    <span className="text-[9px] font-bold text-slate-400 block uppercase">Telebirr Mobile Number</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{telebirrMobile}</span>
                  </div>
                </div>

                {/* SLIP PHOTO UPLOAD / URL FIELD */}
                <div className="space-y-1 pt-1">
                  <label className="font-black uppercase text-[10px] text-slate-500 dark:text-slate-400 tracking-wider">
                    የተከፈለበት የትራንስፈር ስሊፕ ፎቶ (Payment Slip Photo URL) *
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={slipPhotoUrl}
                      onChange={(e) => setSlipPhotoUrl(e.target.value)}
                      placeholder="Paste image URL or attach receipt screenshot..."
                      className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 italic">
                    * ማስታወሻ: የገባው ስሊፕ ፎቶ በሲስተሙ ዲጂታል ቮቸር ላይ ይያዛል፤ ነገር ግን ወደ ደንበኛ በሚታተመው የወረቀት ሪሲት ላይ አይታተምም።
                  </p>
                </div>
              </div>
            )}

            {/* GRAND TOTAL CONFIRMATION */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300">የተቀበሉት ጠቅላላ ብር (Total Amount):</span>
              <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-base">
                ETB {grandTotal.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl"
              >
                ተመለስ (Cancel)
              </button>
              <button
                type="button"
                onClick={handleCompleteSale}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                ክፍያውን መዝግብ እና ቮቸር ፍጠር (Confirm Payment)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 3. GENERATED RECEIPT VOUCHER MODAL */}
      {createdVoucher && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>POS Sales Receipt Voucher #{createdVoucher.voucherId}</span>
              </h3>
              <button onClick={() => setCreatedVoucher(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* PRINTABLE RECEIPT CONTAINER */}
            <div id="printable-pos-receipt" className="bg-white p-5 rounded-2xl border border-slate-200 text-slate-900 space-y-3 font-mono text-xs">
              <div className="text-center space-y-0.5 border-b border-dashed border-slate-300 pb-3">
                <h2 className="font-extrabold text-base uppercase tracking-wider">{settings.restaurantName || 'CareLand Restaurant & Bar'}</h2>
                <p className="text-[10px] text-slate-500">{settings.address || 'Addis Ababa, Ethiopia'}</p>
                <p className="text-[10px] text-slate-500">Tel: {settings.phone || '+251 911 00 22 33'}</p>
                <div className="mt-2 inline-block bg-slate-100 px-3 py-1 rounded text-[10px] font-bold">
                  POS VOUCHER ID: #{createdVoucher.voucherId}
                </div>
              </div>

              <div className="text-[10px] space-y-1 border-b border-dashed border-slate-300 pb-2">
                <div className="flex justify-between">
                  <span>Customer: {createdVoucher.customerName}</span>
                  <span>Date: {new Date(createdVoucher.date).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Table: {createdVoucher.address}</span>
                  <span>Payment: {createdVoucher.paymentMethod}</span>
                </div>
              </div>

              {/* ITEMS TABLE */}
              <div className="space-y-1 border-b border-dashed border-slate-300 pb-3 text-xs">
                {createdVoucher.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{it.quantity}x {it.food.name}</span>
                    <span>ETB {(it.food.price * it.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* GRAND TOTAL */}
              <div className="space-y-1 text-xs font-bold pt-1">
                <div className="flex justify-between text-base font-extrabold">
                  <span>TOTAL PAID:</span>
                  <span>ETB {createdVoucher.totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <p className="text-center text-[10px] text-slate-400 pt-3 border-t border-dashed border-slate-200">
                Thank you for dining with us! / እናመሰግናለን!
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center space-x-1"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>

              <button
                onClick={() => setCreatedVoucher(null)}
                className="px-5 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl"
              >
                ጨርስ (Done)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* POS SALES VOUCHER LEDGER TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-4 text-xs">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            የተመዘገቡ የሽያጭ ቮቸሮች (POS Sales Vouchers Ledger)
          </h3>
          <span className="text-[10px] text-slate-400">View, Edit, or Delete previous sales records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                <th className="py-2.5 px-3">Voucher ID</th>
                <th className="py-2.5 px-3">ቀን (Date)</th>
                <th className="py-2.5 px-3">ደንበኛ (Customer)</th>
                <th className="py-2.5 px-3 text-right">ጠቅላላ ብር</th>
                <th className="py-2.5 px-3 text-center">የክፍያ አይነት</th>
                <th className="py-2.5 px-3 text-center">ስሊፕ (Slip)</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    #{ord.voucherId || `POS-${ord.id.substring(0, 6)}`}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-semibold">
                    {new Date(ord.date).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                    {ord.customerName}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-black text-slate-900 dark:text-white">
                    ETB {ord.totalAmount.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-600 dark:text-slate-300">
                    {ord.paymentMethod}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {ord.receiptFileUrl ? (
                      <a href={ord.receiptFileUrl} target="_blank" rel="noreferrer" className="text-sky-500 font-bold hover:underline flex items-center justify-center space-x-1 text-[10px]">
                        <Image className="w-3 h-3" />
                        <span>View Slip</span>
                      </a>
                    ) : (
                      <span className="text-slate-400 text-[10px]">No Slip</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right space-x-1">
                    <button
                      onClick={() => setViewVoucher(ord)}
                      className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-bold"
                    >
                      View
                    </button>

                    <button
                      onClick={() => {
                        if (confirm('የዚህን የሽያጭ ቮቸር ዳታ ለማጥፋት እርግጠኛ ነዎት? (Delete Sales Voucher?)')) {
                          deleteOrder(ord.id);
                          if (showToast) showToast('Sales voucher deleted', 'info');
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                      title="Delete Voucher"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
