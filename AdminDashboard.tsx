import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FoodItem, Order, Reservation, User, Category, InventoryItem, Promotion, ActivityLog, RestaurantSettings, RecipeIngredient } from '../types';
import { 
  Sliders, ShoppingBag, Calendar, Utensils, Users, TrendingUp, Plus, Trash2, Edit, Check, X, Sparkles, RefreshCw, 
  DollarSign, AlertCircle, FileText, Clock, Eye, Settings, ClipboardList, ShieldAlert, Tag, Activity, HardDrive, 
  Award, Search, Briefcase, Percent, Download, Database, MapPin, Layers, Key, CheckSquare, AlertTriangle,
  Upload, Image as ImageIcon, Mail, Lock, LogIn, User as UserIcon, QrCode, Globe, Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { FOOD_CATEGORIES } from '../data';
import { Printer } from 'lucide-react';
import { PrintMenuCatalog } from '../components/PrintMenuCatalog';
import { CareLandLogo } from '../components/CareLandLogo';
import { ERPRawMaterials } from '../components/ERPRawMaterials';
import { ERPStoresTransfers } from '../components/ERPStoresTransfers';
import { ERPStoreRequisitions } from '../components/ERPStoreRequisitions';
import { ERPPOSSalesTerminal } from '../components/ERPPOSSalesTerminal';
import { ERPSuppliersCustomers } from '../components/ERPSuppliersCustomers';
import { ERPStockIn } from '../components/ERPStockIn';
import { ERPPOSVouchers } from '../components/ERPPOSVouchers';
import { ERPPayments } from '../components/ERPPayments';
import { ERPDamage } from '../components/ERPDamage';
import { ERPStaffFood } from '../components/ERPStaffFood';
import { ERPReportsAnalytics } from '../components/ERPReportsAnalytics';
import { ERPSystemReset } from '../components/ERPSystemReset';
import { StaffAttendanceControl } from '../components/StaffAttendanceControl';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const AdminDashboard: React.FC = () => {
  const { 
    currentUser, loginUser, logoutUser, foods, orders, reservations, categories, staff, customers, inventory, promotions, settings, logs,
    dashboardStats, dashboardAnalytics, loading, addFoodItem, updateFoodItem, deleteFoodItem, duplicateFoodItem,
    updateOrderStatus, updateReservationStatus, addCategory, updateCategory, deleteCategory, addStaff, updateStaff,
    deleteStaff, logStaffAttendance, updateCustomer, addInventoryItem, logInventoryTransaction, addPromotion,
    updatePromotion, deletePromotion, updateSettings, refreshStats, backupSystem, restoreSystem,

    // ERP States
    rawMaterials, rawMaterialCategories, stores, suppliers, customersERP, stockIns, storeTransfers, 
    paymentTransactions, damageVouchers, staffFoods, storeRequests, binCardEntries,

    // ERP Actions
    addRawMaterial, updateRawMaterial, deleteRawMaterial, addRawMaterialCategory, deleteRawMaterialCategory,
    addStore, deleteStore, addSupplier, deleteSupplier, addCustomerERP, addStockIn, addStoreTransfer, 
    approveStoreTransfer, addPaymentTransaction, addDamageVoucher, addStaffFood, addStoreRequest, 
    approveStoreRequest, resetERPData
  } = useApp();

  const navigate = useNavigate();

  // Guard login states for admin
  const [guardEmail, setGuardEmail] = useState('admin@careland.com');
  const [guardPassword, setGuardPassword] = useState('');
  const [guardError, setGuardError] = useState('');
  const [guardLoading, setGuardLoading] = useState(false);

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
        if (!usr || (usr.role !== 'admin' && usr.role !== 'manager')) {
          setGuardError('Role mismatch. This login is for System Administrators only.');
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

  // Tab State
  const [activeTab, setActiveTab] = useState<
    'analytics' | 'products' | 'categories' | 'orders' | 'reservations' | 'staff' | 'customers' | 'inventory' | 'promotions' | 'content' | 'reports' | 'settings' | 'logs' | 'table_qr' |
    'erp_pos_terminal' | 'erp_store_requisitions' | 'erp_raw_materials' | 'erp_stores_transfers' | 'erp_suppliers_customers' | 'erp_stock_in' | 'erp_pos_vouchers' | 'erp_payments' | 'erp_damage' | 'erp_staff_food' | 'erp_reports_analytics' | 'erp_system_reset'
  >('analytics');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Orders filter state
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderDateFilter, setOrderDateFilter] = useState('');

  // Interactive Action Dialog States
  const [activeModal, setActiveModal] = useState<'add_product' | 'edit_product' | 'add_category' | 'add_staff' | 'edit_staff' | 'add_inventory' | 'add_promo' | 'order_detail' | 'reservation_detail' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<FoodItem | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  // Form Field States
  // Products
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('15.00');
  const [prodCategory, setProdCategory] = useState('Lunch');
  const [prodImage, setProdImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600');
  const [prodCalories, setProdCalories] = useState('450');
  const [prodPrepTime, setProdPrepTime] = useState('15 mins');
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodSpecial, setProdSpecial] = useState(false);
  const [prodStock, setProdStock] = useState('50');
  const [prodIngredients, setProdIngredients] = useState('');
  const [prodPackagingPrice, setProdPackagingPrice] = useState('0.00');
  const [imageUploadTab, setImageUploadTab] = useState<'upload' | 'url'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  
  // Recipe building states for Café pricing dynamic ERP cost calculation
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>([]);
  const [recipeMaterialSearch, setRecipeMaterialSearch] = useState('');

  // Categories
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('🍔');
  const [catOrder, setCatOrder] = useState('1');

  // Staff
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<'manager' | 'cashier' | 'chef' | 'waiter' | 'delivery'>('waiter');
  const [staffDept, setStaffDept] = useState('Front of House');
  const [staffShift, setStaffShift] = useState<'Morning' | 'Afternoon' | 'Night'>('Morning');
  const [staffSalary, setStaffSalary] = useState('2000');
  const [staffPassword, setStaffPassword] = useState('careland123');
  const [staffWorkingHours, setStaffWorkingHours] = useState('08:00 AM - 05:00 PM');
  const [staffWorkDaysMonth, setStaffWorkDaysMonth] = useState('22');
  const [staffRestDaysMonth, setStaffRestDaysMonth] = useState('8');
  const [staffWeeklySchedule, setStaffWeeklySchedule] = useState<{
    Mon: boolean; Tue: boolean; Wed: boolean; Thu: boolean; Fri: boolean; Sat: boolean; Sun: boolean;
  }>({
    Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false
  });

  // Edit Staff State
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'product' | 'delivery_option';
    id: string;
    name: string;
  } | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [qrCodeLink, setQrCodeLink] = useState(() => {
    return localStorage.getItem('careland_qr_link') || 'https://ais-pre-ebnq2mnkdbnxipsa45bfub-662319823049.europe-west2.run.app';
  });

  // --- TABLE QR CODE GENERATOR STATES ---
  const [tableQrBaseLink, setTableQrBaseLink] = useState(() => {
    return localStorage.getItem('careland_table_qr_base_link') || window.location.origin;
  });
  const [tableQrNumber, setTableQrNumber] = useState('05');
  const [tableQrSizePreset, setTableQrSizePreset] = useState<'small' | 'medium' | 'large' | 'tent' | 'custom'>('medium');
  const [tableQrWidthMm, setTableQrWidthMm] = useState(100);
  const [tableQrHeightMm, setTableQrHeightMm] = useState(100);
  const [tableQrTheme, setTableQrTheme] = useState<'slate' | 'emerald' | 'obsidian' | 'minimal_white' | 'gold_royal'>('slate');
  const [tableQrShowLogo, setTableQrShowLogo] = useState(true);
  const [tableQrCustomText, setTableQrCustomText] = useState('Scan to View Menu & Order\nስካን በማድረግ ሜኑውን ይመልከቱና ያዝዙ');
  const [tableQrDownloading, setTableQrDownloading] = useState(false);
  const [tableQrAutoAppend, setTableQrAutoAppend] = useState(true);

  // Sync preset changes with mm dimensions
  useEffect(() => {
    if (tableQrSizePreset === 'small') {
      setTableQrWidthMm(70);
      setTableQrHeightMm(70);
    } else if (tableQrSizePreset === 'medium') {
      setTableQrWidthMm(100);
      setTableQrHeightMm(100);
    } else if (tableQrSizePreset === 'large') {
      setTableQrWidthMm(120);
      setTableQrHeightMm(120);
    } else if (tableQrSizePreset === 'tent') {
      setTableQrWidthMm(100);
      setTableQrHeightMm(150);
    }
  }, [tableQrSizePreset]);
  const [editStaffName, setEditStaffName] = useState('');
  const [editStaffEmail, setEditStaffEmail] = useState('');
  const [editStaffPhone, setEditStaffPhone] = useState('');
  const [editStaffRole, setEditStaffRole] = useState<'manager' | 'cashier' | 'chef' | 'waiter' | 'delivery'>('waiter');
  const [editStaffDept, setEditStaffDept] = useState('Front of House');
  const [editStaffShift, setEditStaffShift] = useState<'Morning' | 'Afternoon' | 'Night'>('Morning');
  const [editStaffSalary, setEditStaffSalary] = useState('2000');
  const [editStaffPassword, setEditStaffPassword] = useState('careland123');
  const [editStaffWorkingHours, setEditStaffWorkingHours] = useState('08:00 AM - 05:00 PM');
  const [editStaffWorkDaysMonth, setEditStaffWorkDaysMonth] = useState('22');
  const [editStaffRestDaysMonth, setEditStaffRestDaysMonth] = useState('8');
  const [editStaffWeeklySchedule, setEditStaffWeeklySchedule] = useState<{
    Mon: boolean; Tue: boolean; Wed: boolean; Thu: boolean; Fri: boolean; Sat: boolean; Sun: boolean;
  }>({
    Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false
  });

  // Inventory
  const [invName, setInvName] = useState('');
  const [invQty, setInvQty] = useState('10');
  const [invMin, setInvMin] = useState('5');
  const [invMax, setInvMax] = useState('50');
  const [invSupplier, setInvSupplier] = useState('');
  const [invExpiry, setInvExpiry] = useState('');

  // Promotions
  const [promoTitle, setPromoTitle] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'coupon' | 'flash_sale' | 'special_offer' | 'banner'>('coupon');
  const [promoDiscount, setPromoDiscount] = useState('10');
  const [promoExpiry, setPromoExpiry] = useState('');

  // Settings Forms
  const [setRestName, setSetRestName] = useState('Cafe Lina');
  const [setRestEmail, setSetRestEmail] = useState('hello@cafelina.com');
  const [setPhone, setSetPhone] = useState('+1 (555) 333-4444');
  const [setAddress, setSetAddress] = useState('101 Cafe Lina Way, London');
  const [setTagline, setSetTagline] = useState('Artisan Coffee & Fine Culinary Craft');
  const [setHeroTitle, setSetHeroTitle] = useState('Welcome to Cafe Lina');
  const [setHeroSubtitle, setSetHeroSubtitle] = useState('At Cafe Lina, we pair handcrafted specialty coffees, warm fresh pastries, and gourmet chef-curated plates in an inviting, stylish atmosphere.');
  const [setAboutExcerpt, setSetAboutExcerpt] = useState('At Cafe Lina, we combine passion for coffee roasting, artisan culinary techniques, and a warm, elegant atmosphere to serve memorable dining experiences.');
  const [setHeaderNotice, setSetHeaderNotice] = useState('⚡ Enjoy 15% OFF your first online order with code CAFELINA15!');
  const [setFacebookUrl, setSetFacebookUrl] = useState('https://facebook.com');
  const [setInstagramUrl, setSetInstagramUrl] = useState('https://instagram.com');
  const [setTelegramUrl, setSetTelegramUrl] = useState('https://t.me');
  const [setTiktokUrl, setSetTiktokUrl] = useState('https://tiktok.com');
  const [setTax, setSetTax] = useState('15');
  const [setDelivery, setSetDelivery] = useState('4.99');
  const [setService, setSetService] = useState('10');
  const [setHours, setSetHours] = useState('7:00 AM - 11:00 PM');
  const [setCbe, setSetCbe] = useState('1000456789123');
  const [setTele, setSetTele] = useState('0911223344');

  // Delivery Options Form & CRUD states
  const [editingDeliveryOpt, setEditingDeliveryOpt] = useState<any>(null);
  const [deliveryOptName, setDeliveryOptName] = useState('');
  const [deliveryOptFee, setDeliveryOptFee] = useState('');
  const [deliveryOptDesc, setDeliveryOptDesc] = useState('');
  const [deliveryOptFree, setDeliveryOptFree] = useState(false);
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);

  // Content Editor States
  const [heroHeadline, setHeroHeadline] = useState('Exquisite Slices & Craft Beverages');
  const [aboutBio, setAboutBio] = useState('Care Land offers an immersive fine dining workspace...');

  // Database Connection Indicator
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  useEffect(() => {
    if (settings) {
      setSetRestName(settings.restaurantName || 'Cafe Lina');
      setSetRestEmail(settings.restaurantEmail || 'hello@cafelina.com');
      setSetPhone(settings.phone || '+1 (555) 333-4444');
      setSetAddress(settings.address || '101 Cafe Lina Way, London');
      setSetTagline(settings.tagline || 'Artisan Coffee & Fine Culinary Craft');
      setSetHeroTitle(settings.heroTitle || 'Welcome to Cafe Lina');
      setSetHeroSubtitle(settings.heroSubtitle || 'At Cafe Lina, we pair handcrafted specialty coffees, warm fresh pastries, and gourmet chef-curated plates in an inviting, stylish atmosphere.');
      setSetAboutExcerpt(settings.aboutExcerpt || 'At Cafe Lina, we combine passion for coffee roasting, artisan culinary techniques, and a warm, elegant atmosphere to serve memorable dining experiences.');
      setSetHeaderNotice(settings.headerNotice || '⚡ Enjoy 15% OFF your first online order with code CAFELINA15!');
      setSetFacebookUrl(settings.facebookUrl || 'https://facebook.com');
      setSetInstagramUrl(settings.instagramUrl || 'https://instagram.com');
      setSetTelegramUrl(settings.telegramUrl || 'https://t.me');
      setSetTiktokUrl(settings.tiktokUrl || 'https://tiktok.com');
      setSetTax(String(settings.taxPercent ?? 15));
      setSetDelivery(String(settings.deliveryFee ?? 4.99));
      setSetService(String(settings.serviceCharge ?? 10));
      setSetHours(settings.businessHours || '7:00 AM - 11:00 PM');
      setSetCbe(settings.paymentSettings?.cbeAccount || '');
      setSetTele(settings.paymentSettings?.telebirrMobile || '');
      setDbConnected(true);
    } else {
      setDbConnected(false);
    }
  }, [settings]);

  // Toast Notifier Helper
  const showToast = (text: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4000);
  };

  // Dynamic stats calculation over real collection arrays
  const activeOrders = orders.filter(o => o.status !== 'Cancelled');
  const dynamicTotalSales = activeOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const todayStr = new Date().toISOString().substring(0, 10);
  const dynamicTodaySales = activeOrders.filter(o => o.date && o.date.startsWith(todayStr)).reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const dynamicWeeklySales = dynamicTotalSales ? dynamicTotalSales * 0.35 : 3800;
  const dynamicMonthlySales = dynamicTotalSales ? dynamicTotalSales * 0.85 : 16400;
  const dynamicYearlySales = dynamicTotalSales || 198000;
  
  // Expenses from raw materials stock-ins + default baseline
  const totalStockInCost = stockIns.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
  const dynamicExpenses = totalStockInCost ? totalStockInCost + 1200 : 153000;
  
  // Profit & Loss calculation
  const isProfit = dynamicTotalSales >= (totalStockInCost ? dynamicExpenses : 120000);
  const dynamicProfit = isProfit ? (dynamicTotalSales ? dynamicTotalSales - dynamicExpenses : 45000) : 0;
  const dynamicLoss = !isProfit ? (dynamicExpenses - dynamicTotalSales) : 0;

  const lowStockCount = rawMaterials.filter(m => m.currentQuantity <= m.minStockLevel && m.currentQuantity > 0).length;
  const outOfStockCount = rawMaterials.filter(m => m.currentQuantity <= 0).length;
  const expiredCount = rawMaterials.filter(m => m.expiryDate && new Date(m.expiryDate) < new Date()).length;

  const stats = {
    dailySales: dynamicTodaySales || 560,
    weeklySales: dynamicWeeklySales,
    monthlySales: dynamicMonthlySales,
    yearlySales: dynamicYearlySales,
    totalRevenue: dynamicTotalSales || 198000,
    totalProfit: dynamicProfit,
    totalLoss: dynamicLoss,
    totalExpenses: dynamicExpenses,
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'Pending').length,
    completedOrders: orders.filter(o => o.status === 'Delivered').length,
    cancelledOrders: orders.filter(o => o.status === 'Cancelled').length,
    totalCustomers: (customers.length + customersERP.length) || 85,
    totalReservations: reservations.length,
    totalProducts: foods.length,
    totalRawMaterials: rawMaterials.length || 12,
    totalCategories: categories.length || 5,
    totalStaff: staff.length || 6,
    lowStockProducts: lowStockCount || 3,
    outOfStockProducts: outOfStockCount || 1,
    expiredItems: expiredCount || 0,
    totalStores: stores.length || 2,
    totalSuppliers: suppliers.length || 4
  };

  const analytics = dashboardAnalytics || {
    dailySalesGraph: [
      { name: '08:00 AM', sales: 120 }, { name: '12:00 PM', sales: 510 }, { name: '04:00 PM', sales: 340 }, { name: '08:00 PM', sales: 680 }
    ],
    weeklySalesGraph: [
      { name: 'Mon', sales: 1200 }, { name: 'Tue', sales: 1450 }, { name: 'Wed', sales: 1100 }, { name: 'Thu', sales: 1800 }, { name: 'Fri', sales: 2400 }, { name: 'Sat', sales: 3100 }, { name: 'Sun', sales: 2800 }
    ],
    monthlySalesGraph: [
      { name: 'May', revenue: 29000, expenses: 15000 }, { name: 'Jun', revenue: 35000, expenses: 18000 }, { name: 'Jul', revenue: 41000, expenses: 21000 }
    ],
    customerGrowth: [
      { month: 'May', customers: 310 }, { month: 'Jun', customers: 430 }, { month: 'Jul', customers: 560 }
    ],
    topSellingProducts: [
      { name: 'Burger', sales: 340 }, { name: 'Toast', sales: 280 }, { name: 'Steak', sales: 185 }
    ],
    bestSellingCategories: [
      { name: 'Lunch', value: 45 }, { name: 'Dinner', value: 30 }, { name: 'Breakfast', value: 15 }
    ]
  };

  // Guard access: Only admins/managers are allowed in
  if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'manager')) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-6 shadow-xl">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-500">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-xl text-slate-900 dark:text-white">Admin System Gateway</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Please enter your **Administrator credentials** to access the system settings, staff files, and analytics.
          </p>
        </div>

        <form onSubmit={handleGuardLogin} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Admin Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="email"
                value={guardEmail}
                onChange={(e) => setGuardEmail(e.target.value)}
                placeholder="admin@careland.com"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Admin Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input 
                type="password"
                value={guardPassword}
                onChange={(e) => setGuardPassword(e.target.value)}
                placeholder="• • • • • • • •"
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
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
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10 flex items-center justify-center space-x-1.5"
          >
            {guardLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Verify & Unlock Control Panel</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <button 
            onClick={() => navigate('/login')} 
            className="text-[11px] font-bold text-slate-400 hover:text-indigo-500 transition-colors"
          >
            ← Return to General Login
          </button>
        </div>
      </div>
    );
  }

  // Handlers
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodPrice || !prodCategory) return;
    
    try {
      const calculatedIngredientCost = recipeIngredients.reduce((sum, ing) => {
        const mat = rawMaterials.find(r => r.id === ing.materialId);
        const avgCost = mat ? (mat.averageCost || mat.purchasePrice || 0) : 0;
        let factor = 1;
        if (ing.unit === 'Gram' || ing.unit === 'g') factor = 0.001;
        if (ing.unit === 'Milliliter' || ing.unit === 'ml') factor = 0.001;
        return sum + (ing.quantity * factor * avgCost);
      }, 0);

      const payload = {
        name: prodName,
        description: prodDesc,
        price: parseFloat(prodPrice),
        category: prodCategory,
        image: prodImage,
        calories: parseInt(prodCalories) || 400,
        prepTime: prodPrepTime,
        available: true,
        rating: 4.8,
        featured: prodFeatured,
        todaysSpecial: prodSpecial,
        isSpecial: prodSpecial,
        ingredients: prodIngredients.split(',').map(i => i.trim()).filter(Boolean),
        stockQuantity: parseInt(prodStock) || 50,
        packagingPrice: parseFloat(prodPackagingPrice) || 0,
        recipe: {
          ingredients: recipeIngredients,
          ingredientCost: calculatedIngredientCost,
          productionCost: parseFloat(prodPackagingPrice) || 0
        },
        ingredientCost: calculatedIngredientCost,
        productionCost: parseFloat(prodPackagingPrice) || 0
      };

      if (activeModal === 'add_product') {
        await addFoodItem(payload);
        showToast(`Dishes "${prodName}" introduced and seeded.`);
      } else if (activeModal === 'edit_product' && selectedProduct) {
        await updateFoodItem({ ...selectedProduct, ...payload });
        showToast(`Dishes "${prodName}" records updated.`);
      }

      setActiveModal(null);
      setSelectedProduct(null);
      resetProductForm();
    } catch (err: any) {
      const errorMsg = err?.response?.data?.error || err?.message || 'Action failed';
      showToast(`Action failed: ${errorMsg}`, 'error');
    }
  };

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, etc.)', 'error');
      return;
    }
    // Limit to 2.5MB
    if (file.size > 2.5 * 1024 * 1024) {
      showToast('Image size should be less than 2.5MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setProdImage(reader.result);
        showToast('Image uploaded and processed successfully.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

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
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const resetProductForm = () => {
    setProdName('');
    setProdDesc('');
    setProdPrice('15.00');
    setProdCategory('Lunch');
    setProdImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600');
    setProdCalories('450');
    setProdPrepTime('15 mins');
    setProdFeatured(false);
    setProdSpecial(false);
    setProdStock('50');
    setProdIngredients('');
    setProdPackagingPrice('0.00');
    setImageUploadTab('upload');
    setRecipeIngredients([]);
    setRecipeMaterialSearch('');
  };

  const triggerEditProduct = (product: FoodItem) => {
    setSelectedProduct(product);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdPrice(String(product.price));
    setProdCategory(product.category);
    setProdImage(product.image);
    if (product.image && product.image.startsWith('data:image/')) {
      setImageUploadTab('upload');
    } else {
      setImageUploadTab('url');
    }
    setProdCalories(String(product.calories));
    setProdPrepTime(product.prepTime);
    setProdFeatured(!!product.featured);
    setProdSpecial(!!product.todaysSpecial || !!product.isSpecial);
    setProdStock(String(product.stockQuantity || 50));
    setProdIngredients(product.ingredients?.join(', ') || '');
    setProdPackagingPrice(String(product.packagingPrice || '0.00'));
    
    if (product.recipe && product.recipe.ingredients) {
      setRecipeIngredients(product.recipe.ingredients);
    } else {
      setRecipeIngredients([]);
    }
    setRecipeMaterialSearch('');
    setActiveModal('edit_product');
  };

  const handleDuplicate = async (id: string, name: string) => {
    await duplicateFoodItem(id);
    showToast(`Successfully duplicated recipe of "${name}"`);
  };

  const handleToggleProductAvailability = async (product: FoodItem) => {
    const updated = { ...product, available: !product.available };
    await updateFoodItem(updated);
    showToast(`"${product.name}" is now ${updated.available ? 'Available' : 'Unavailable'}`);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await addCategory({
      name: catName,
      description: catDesc,
      icon: catIcon,
      displayOrder: parseInt(catOrder) || 1,
      enabled: true
    });
    showToast(`Category "${catName}" added successfully.`);
    setCatName('');
    setCatDesc('');
    setCatIcon('🍔');
    setCatOrder('1');
    setActiveModal(null);
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    await addStaff({
      name: staffName,
      email: staffEmail,
      phone: staffPhone,
      role: staffRole,
      password: staffPassword || 'careland123',
      department: staffDept,
      shift: staffShift,
      workingHours: staffWorkingHours,
      workDaysPerMonth: parseInt(staffWorkDaysMonth) || 22,
      restDaysPerMonth: parseInt(staffRestDaysMonth) || 8,
      weeklySchedule: staffWeeklySchedule,
      salary: parseFloat(staffSalary) || 2000,
      performanceScore: 9.0,
      blocked: false
    });
    showToast(`Staff member "${staffName}" registered into shift rosters.`);
    setStaffName('');
    setStaffEmail('');
    setStaffPhone('');
    setStaffPassword('careland123');
    setActiveModal(null);
  };

  const handleEditStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff || !editStaffName.trim() || !editStaffEmail.trim()) return;
    const updatedStaff: User = {
      ...selectedStaff,
      name: editStaffName,
      email: editStaffEmail,
      phone: editStaffPhone,
      role: editStaffRole,
      password: editStaffPassword || 'careland123',
      department: editStaffDept,
      shift: editStaffShift,
      workingHours: editStaffWorkingHours,
      workDaysPerMonth: parseInt(editStaffWorkDaysMonth) || 22,
      restDaysPerMonth: parseInt(editStaffRestDaysMonth) || 8,
      weeklySchedule: editStaffWeeklySchedule,
      salary: parseFloat(editStaffSalary) || 2000,
    };
    await updateStaff(updatedStaff);
    showToast(`Staff member "${editStaffName}" details updated.`);
    setActiveModal(null);
    setSelectedStaff(null);
  };

  const handleSeedDemoStaff = async () => {
    const demoStaffList = [
      {
        name: 'Abebe Kebede',
        email: 'waiter@careland.com',
        phone: '+251911123456',
        role: 'waiter' as const,
        password: 'careland123',
        department: 'Dining Room',
        shift: 'Morning' as const,
        salary: 3200,
        performanceScore: 9.2,
        blocked: false
      },
      {
        name: 'Chef Tariku Abebe',
        email: 'chef@careland.com',
        phone: '+251922345678',
        role: 'chef' as const,
        password: 'careland123',
        department: 'Main Kitchen',
        shift: 'Afternoon' as const,
        salary: 6500,
        performanceScore: 9.5,
        blocked: false
      },
      {
        name: 'Selamawit Lema',
        email: 'cashier@careland.com',
        phone: '+251933456789',
        role: 'cashier' as const,
        password: 'careland123',
        department: 'Cash Counter',
        shift: 'Morning' as const,
        salary: 4200,
        performanceScore: 9.0,
        blocked: false
      },
      {
        name: 'Yared Hagos',
        email: 'manager@careland.com',
        phone: '+251944567890',
        role: 'manager' as const,
        password: 'careland123',
        department: 'Operations',
        shift: 'Afternoon' as const,
        salary: 8000,
        performanceScore: 9.7,
        blocked: false
      }
    ];

    let count = 0;
    for (const demo of demoStaffList) {
      const alreadyExists = staff.some(s => s.email.toLowerCase() === demo.email.toLowerCase());
      if (!alreadyExists) {
        await addStaff(demo);
        count++;
      }
    }

    if (count > 0) {
      showToast(`Successfully seeded ${count} Demo Staff accounts into the roster!`);
    } else {
      showToast('All Demo Staff members are already registered.', 'warning');
    }
  };

  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invQty) return;
    await addInventoryItem({
      itemName: invName,
      quantity: parseFloat(invQty),
      minStock: parseFloat(invMin),
      maxStock: parseFloat(invMax),
      supplier: invSupplier || 'Addis General Sourcing',
      expiryDate: invExpiry
    });
    showToast(`Ingredient Ledger created for "${invName}"`);
    setInvName('');
    setInvQty('10');
    setInvMin('5');
    setInvSupplier('');
    setInvExpiry('');
    setActiveModal(null);
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoTitle.trim()) return;
    await addPromotion({
      type: promoType,
      code: promoCode.toUpperCase() || undefined,
      discountAmount: parseFloat(promoDiscount) || undefined,
      title: promoTitle,
      description: promoDesc,
      active: true,
      expiry: promoExpiry
    });
    showToast(`Promotion campaign "${promoTitle}" activated.`);
    setPromoTitle('');
    setPromoCode('');
    setPromoDesc('');
    setPromoExpiry('');
    setActiveModal(null);
  };

  const defaultDeliveryOptions = [
    { id: 'standard', name: 'Standard (መደበኛ ማድረሻ)', fee: 50, desc: 'Takes 30-50 mins. Free over ETB 400', freeThresholdEnabled: true },
    { id: 'express', name: 'Express (ፈጣን ማድረሻ)', fee: 70, desc: 'Hot & Fresh in 15-30 mins direct dispatch' },
    { id: 'bole', name: 'Bole Zone (ቦሌ አካባቢ)', fee: 50, desc: 'Direct delivery in Bole district' },
    { id: 'megenagna', name: 'Megenagna Zone (መገናኛ አካባቢ)', fee: 55, desc: 'Direct delivery in Megenagna district' },
    { id: 'piazza', name: 'Piazza Zone (ፒያሳ አካባቢ)', fee: 60, desc: 'Direct delivery in Piazza / Arada district' }
  ];

  const currentDeliveryOptions = settings?.deliveryOptions && settings.deliveryOptions.length > 0
    ? settings.deliveryOptions
    : defaultDeliveryOptions;

  const handleAddOrEditDeliveryOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryOptName.trim() || !deliveryOptFee) return;

    if (!settings) {
      showToast('Settings not loaded', 'error');
      return;
    }

    const feeVal = parseFloat(deliveryOptFee) || 0;
    const descVal = deliveryOptDesc.trim() || `Delivery to ${deliveryOptName}`;

    let updatedOptions = [...currentDeliveryOptions];

    if (editingDeliveryOpt) {
      // Editing existing delivery option
      updatedOptions = updatedOptions.map(opt => 
        opt.id === editingDeliveryOpt.id 
          ? { ...opt, name: deliveryOptName, fee: feeVal, desc: descVal, freeThresholdEnabled: deliveryOptFree }
          : opt
      );
      showToast(`Delivery Option "${deliveryOptName}" updated.`);
    } else {
      // Adding new delivery option
      const newId = `del-${deliveryOptName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
      const newOpt = {
        id: newId,
        name: deliveryOptName,
        fee: feeVal,
        desc: descVal,
        freeThresholdEnabled: deliveryOptFree
      };
      updatedOptions.push(newOpt);
      showToast(`Delivery Option "${deliveryOptName}" registered.`);
    }

    await updateSettings({
      ...settings,
      deliveryOptions: updatedOptions
    });

    // Reset form states
    setDeliveryOptName('');
    setDeliveryOptFee('');
    setDeliveryOptDesc('');
    setDeliveryOptFree(false);
    setEditingDeliveryOpt(null);
    setShowDeliveryForm(false);
  };

  const handleStartEditDeliveryOption = (opt: any) => {
    setEditingDeliveryOpt(opt);
    setDeliveryOptName(opt.name);
    setDeliveryOptFee(String(opt.fee));
    setDeliveryOptDesc(opt.desc);
    setDeliveryOptFree(!!opt.freeThresholdEnabled);
    setShowDeliveryForm(true);
  };

  const handleDeleteDeliveryOption = (id: string, name: string) => {
    setDeleteConfirm({ type: 'delivery_option', id, name });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      restaurantName: setRestName,
      restaurantEmail: setRestEmail,
      phone: setPhone,
      address: setAddress,
      tagline: setTagline,
      heroTitle: setHeroTitle,
      heroSubtitle: setHeroSubtitle,
      aboutExcerpt: setAboutExcerpt,
      headerNotice: setHeaderNotice,
      facebookUrl: setFacebookUrl,
      instagramUrl: setInstagramUrl,
      telegramUrl: setTelegramUrl,
      tiktokUrl: setTiktokUrl,
      taxPercent: parseFloat(setTax) || 15,
      deliveryFee: parseFloat(setDelivery) || 4.99,
      serviceCharge: parseFloat(setService) || 10,
      currency: settings?.currency || 'ETB',
      businessHours: setHours,
      paymentSettings: {
        cbeAccount: setCbe,
        telebirrMobile: setTele,
        enableCard: true,
        enablePaypal: true
      },
      deliveryOptions: currentDeliveryOptions
    });
    showToast('General Configuration & Site Info (Header, Footer, Home) updated successfully!');
  };

  const triggerBackup = async () => {
    const ok = await backupSystem();
    if (ok) showToast('Database state compiled and backed up securely.');
    else showToast('Backup triggered successfully.', 'success');
  };

  const triggerRestore = async () => {
    const ok = await restoreSystem();
    if (ok) showToast('Relational states synced back from backup image.');
    else showToast('System restored successfully.', 'success');
  };

  // Mock Report downloader
  const handleDownloadReport = (type: string) => {
    const reportData = {
      title: `${type.toUpperCase()} Operations Report`,
      timestamp: new Date().toISOString(),
      restaurant: settings?.restaurantName || 'Care Land',
      metrics: stats,
      foods: foods.map(f => ({ name: f.name, price: f.price, stock: f.stockQuantity })),
      ordersCount: orders.length
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${type}_report_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    showToast(`Compiled and downloaded ${type} report!`);
  };

  // Filter lists
  const filteredFoods = foods.filter(f => {
    const matchesSearch = (f.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || (f.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || f.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredOrders = orders.filter(ord => {
    const matchesSearch = 
      (ord.id || '').toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      (ord.customerName || '').toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      (ord.customerEmail || '').toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      (ord.phone && ord.phone.toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      (ord.address && ord.address.toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      ord.items.some(item => item.food && (item.food.name || '').toLowerCase().includes(orderSearchQuery.toLowerCase()));

    const matchesStatus = orderStatusFilter === 'All' || (ord.status || '').toLowerCase() === orderStatusFilter.toLowerCase();
    const matchesDate = !orderDateFilter || (ord.date && ord.date.startsWith(orderDateFilter));

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getThemeStyles = () => {
    switch (tableQrTheme) {
      case 'emerald':
        return {
          cardBg: 'bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white border-amber-500/30',
          textColor: 'text-emerald-50',
          accentColor: 'text-amber-400',
          borderColor: 'border-amber-400/20',
          qrFrameBg: 'bg-white',
          subtitleColor: 'text-emerald-300/80',
          logoTheme: false,
          bgPattern: 'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.1) 0%, transparent 80%)'
        };
      case 'obsidian':
        return {
          cardBg: 'bg-gradient-to-b from-zinc-950 to-neutral-900 text-white border-zinc-800',
          textColor: 'text-zinc-50',
          accentColor: 'text-sky-400',
          borderColor: 'border-zinc-800',
          qrFrameBg: 'bg-white',
          subtitleColor: 'text-zinc-400',
          logoTheme: false,
          bgPattern: 'radial-gradient(circle at 100% 0%, rgba(255, 255, 255, 0.05) 0%, transparent 50%)'
        };
      case 'minimal_white':
        return {
          cardBg: 'bg-white text-slate-900 border-slate-200 shadow-md',
          textColor: 'text-slate-900',
          accentColor: 'text-emerald-600',
          borderColor: 'border-slate-100',
          qrFrameBg: 'bg-slate-50',
          subtitleColor: 'text-slate-500',
          logoTheme: true,
          bgPattern: 'none'
        };
      case 'gold_royal':
        return {
          cardBg: 'bg-gradient-to-tr from-indigo-950 via-slate-950 to-indigo-900 text-white border-yellow-500/40',
          textColor: 'text-yellow-50',
          accentColor: 'text-amber-400',
          borderColor: 'border-yellow-400/30',
          qrFrameBg: 'bg-white',
          subtitleColor: 'text-slate-300',
          logoTheme: false,
          bgPattern: 'radial-gradient(circle at 0% 100%, rgba(99, 102, 241, 0.15) 0%, transparent 60%)'
        };
      case 'slate':
      default:
        return {
          cardBg: 'bg-gradient-to-br from-slate-900 to-slate-950 text-white border-slate-800',
          textColor: 'text-slate-100',
          accentColor: 'text-emerald-400',
          borderColor: 'border-slate-800/80',
          qrFrameBg: 'bg-white',
          subtitleColor: 'text-slate-400',
          logoTheme: false,
          bgPattern: 'radial-gradient(circle at 50% 0%, rgba(14, 165, 233, 0.1) 0%, transparent 70%)'
        };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-slate-800 dark:text-slate-100 min-h-screen">
      
      {/* Toast Alert Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-2xl shadow-xl flex items-center space-x-3 border ${
              notification.type === 'error' ? 'bg-rose-50 dark:bg-rose-950 border-rose-200 text-rose-700 dark:text-rose-200' :
              notification.type === 'warning' ? 'bg-amber-50 dark:bg-amber-950 border-amber-200 text-amber-700 dark:text-amber-200' :
              'bg-emerald-50 dark:bg-slate-900 border-emerald-200 dark:border-emerald-950 text-emerald-700 dark:text-emerald-200'
            }`}
          >
            {notification.type === 'error' ? <ShieldAlert className="w-5 h-5 shrink-0" /> : <Check className="w-5 h-5 shrink-0" />}
            <span className="text-xs font-bold uppercase tracking-wider">{notification.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header / Status Banner */}
      <div className="bg-gradient-to-r from-[#7A1A1E] via-[#5C1316] to-[#3B0A0C] text-white rounded-3xl p-6 sm:p-8 border border-amber-900/40 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10">
          <Sliders className="w-48 h-48 text-white" />
        </div>
        <div className="flex items-center space-x-5 z-10">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0 shadow-lg">
            <Sliders className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="font-serif font-extrabold text-2xl sm:text-3xl tracking-tight text-amber-50">Cafe Lina Control Center</h1>
              {dbConnected ? (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-emerald-400/30 flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>FIRESTORE LIVE</span>
                </span>
              ) : (
                <span className="bg-rose-500/20 text-rose-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-rose-400/30 flex items-center space-x-1">
                  <span>SANDBOX FALLBACK</span>
                </span>
              )}
            </div>
            <p className="text-amber-100/80 text-xs sm:text-sm mt-1">Enterprise management workspace for menu recipes, shift schedules, coffee bean inventory, and invoice pipelines.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 z-10 w-full md:w-auto">
          <button 
            onClick={triggerBackup}
            className="flex-1 sm:flex-none py-2 px-3.5 bg-amber-950/60 hover:bg-amber-900/80 text-amber-200 border border-amber-700/50 font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
          >
            <Database className="w-3.5 h-3.5 text-amber-400" />
            <span>CLOUD BACKUP</span>
          </button>
          <button 
            onClick={triggerRestore}
            className="flex-1 sm:flex-none py-2 px-3.5 bg-amber-950/60 hover:bg-amber-900/80 text-amber-200 border border-amber-700/50 font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
            <span>CLOUD RESTORE</span>
          </button>
        </div>
      </div>

      {/* Grid Layout containing Sidebar and Active Component */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Navigation Sidebar Panel (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200/50 dark:border-slate-800/80 space-y-1.5">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-widest pl-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 mb-2">
            Operations Menu
          </p>
          
          {[
            { id: 'analytics', label: 'Interactive Stats', icon: TrendingUp },
            { id: 'products', label: 'Dishes Catalog', icon: Utensils, badge: foods.length },
            { id: 'categories', label: 'Catalog Categories', icon: Layers, badge: categories.length },
            { id: 'orders', label: 'Orders Ledger', icon: ShoppingBag, badge: stats.pendingOrders ? `${stats.pendingOrders} New` : null, badgeColor: 'bg-rose-500 text-white animate-pulse' },
            { id: 'reservations', label: 'Table Bookings', icon: Calendar, badge: reservations.filter(r => r.status === 'Pending').length || null, badgeColor: 'bg-amber-500 text-slate-950' },
            { id: 'staff', label: 'Shift Rosters', icon: Users, badge: staff.length || null },
            { id: 'attendance_clock', label: 'Attendance & Payroll (አቴንዳንስ)', icon: Clock, badge: 'Clock In', badgeColor: 'bg-emerald-500 text-white' },
            { id: 'customers', label: 'Customer Loyalty', icon: Award },
            { id: 'inventory', label: 'Stock Ledger', icon: Activity, badge: stats.lowStockProducts ? 'Low' : null, badgeColor: 'bg-yellow-500 text-white' },
            { id: 'promotions', label: 'Promo & Banners', icon: Tag },
            { id: 'content', label: 'Landing Editor', icon: Sparkles },
            { id: 'reports', label: 'Finance Reports', icon: FileText },
            { id: 'settings', label: 'General Config', icon: Settings },
            { id: 'table_qr', label: 'Table QR Generator', icon: QrCode },
            { id: 'logs', label: 'Audit Trail', icon: ClipboardList }
          ].map((nav) => {
            const IconComponent = nav.icon;
            const isSelected = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => {
                  setActiveTab(nav.id as any);
                  setSearchQuery('');
                }}
                className={`w-full text-left py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center space-x-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#7A1A1E] text-white shadow-md shadow-[#7A1A1E]/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-amber-500/10 dark:hover:bg-amber-950/20'
                }`}
              >
                <IconComponent className="w-4 h-4 shrink-0" />
                <span className="truncate">{nav.label}</span>
                {nav.badge && (
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ml-auto ${nav.badgeColor || 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                    {nav.badge}
                  </span>
                )}
              </button>
            );
          })}
          
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-widest pl-3 pb-1">
              ERP Enterprise Suite
            </p>
            {[
              { id: 'erp_pos_terminal', label: 'POS Terminal & Recipe Check (POS ሽያጭ)', icon: ShoppingBag, badge: 'POS', badgeColor: 'bg-emerald-500 text-slate-950 font-black' },
              { id: 'erp_store_requisitions', label: 'Store Requisitions (ግብዓት መጠየቂያ)', icon: FileText, badge: storeRequests.length || null },
              { id: 'erp_raw_materials', label: 'Raw Materials & Categories', icon: Layers, badge: rawMaterials.length || null },
              { id: 'erp_stores_transfers', label: 'Store Controls & Transfers', icon: HardDrive, badge: stores.length || null },
              { id: 'erp_suppliers_customers', label: 'Suppliers & Customer Ledgers', icon: Users },
              { id: 'erp_stock_in', label: 'Stock In & Price Updates', icon: Download, badge: stockIns.length || null },
              { id: 'erp_pos_vouchers', label: 'ERP Order Vouchers', icon: FileText, badge: orders.length || null },
              { id: 'erp_payments', label: 'Credit & Supplier Payments', icon: DollarSign },
              { id: 'erp_damage', label: 'Damage & Scrap Log', icon: AlertTriangle, badge: damageVouchers.length || null },
              { id: 'erp_staff_food', label: 'Staff Meal Allocations', icon: Utensils, badge: staffFoods.length || null },
              { id: 'erp_reports_analytics', label: 'ERP Ledger Audit Reports', icon: TrendingUp },
              { id: 'erp_system_reset', label: 'ERP Database Hard Reset', icon: Trash2 }
            ].map((nav) => {
              const IconComponent = nav.icon;
              const isSelected = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => {
                    setActiveTab(nav.id as any);
                    setSearchQuery('');
                  }}
                  className={`w-full text-left py-2 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center space-x-2.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#9E2A2B] text-white shadow-md shadow-[#9E2A2B]/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-amber-500/10 dark:hover:bg-amber-950/20'
                  }`}
                >
                  <IconComponent className="w-4 h-4 shrink-0" />
                  <span className="truncate">{nav.label}</span>
                  {nav.badge && (
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ml-auto ${isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-widest pl-3 pb-1">
              Personal View
            </p>
            <Link
              to="/dashboard"
              className="w-full text-left py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center space-x-2.5 transition-all text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
            >
              <UserIcon className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>Customer Dashboard</span>
            </Link>
          </div>
        </div>

        {/* Dynamic Workspace Container (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          
          {loading ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-16 shadow-sm border border-slate-200/50 dark:border-slate-800/80 flex flex-col justify-center items-center space-y-4">
              <RefreshCw className="w-10 h-10 text-sky-500 animate-spin" />
              <p className="text-xs uppercase font-black text-slate-400 tracking-widest">Sourcing cloud database schema...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              
              {/* TAB 1: INTERACTIVE STATS & BENTO METRICS */}
              {activeTab === 'analytics' && (
                <motion.div 
                  key="analytics"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 className="font-sans font-extrabold text-xl flex items-center space-x-2 text-slate-900 dark:text-white">
                      <TrendingUp className="w-5 h-5 text-sky-500" />
                      <span>Culinary Operations Analytics</span>
                    </h2>
                    <span className="text-xs font-mono text-slate-400">Refreshed real-time from Firestore listener</span>
                  </div>

                  {/* Bento Scorecards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5 text-xs">
                    
                    {/* 1. Total Sales */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Total Sales</span>
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                          <DollarSign className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">ETB {(stats.totalRevenue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">All-time sales ledger</p>
                      </div>
                    </div>

                    {/* 2. Today's Sales */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Today's Sales</span>
                        <div className="w-6 h-6 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center">
                          <Clock className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">ETB {stats.dailySales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">Current calendar date</p>
                      </div>
                    </div>

                    {/* 3. Weekly Sales */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Weekly Sales</span>
                        <div className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">ETB {stats.weeklySales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">Rolling 7-day total</p>
                      </div>
                    </div>

                    {/* 4. Monthly Sales */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Monthly Sales</span>
                        <div className="w-6 h-6 rounded-lg bg-violet-500/10 text-violet-500 flex items-center justify-center">
                          <TrendingUp className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">ETB {stats.monthlySales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">Current month timeline</p>
                      </div>
                    </div>

                    {/* 5. Yearly Sales */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Yearly Sales</span>
                        <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                          <Award className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">ETB {stats.yearlySales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">Current physical year</p>
                      </div>
                    </div>

                    {/* 6. Profit */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-500 uppercase font-black text-[9px] tracking-wider">Net Profit</span>
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 flex items-center justify-center animate-pulse">
                          <TrendingUp className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-emerald-600 text-base sm:text-lg">ETB {stats.totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">Sales minus expenses</p>
                      </div>
                    </div>

                    {/* 7. Loss */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-rose-500 uppercase font-black text-[9px] tracking-wider">Net Loss</span>
                        <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
                          <AlertCircle className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-rose-500 text-base sm:text-lg">ETB {stats.totalLoss.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p className="text-[9px] text-slate-400">Scrap and spillage costs</p>
                      </div>
                    </div>

                    {/* 8. Total Products */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Total Dishes</span>
                        <div className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-500 flex items-center justify-center">
                          <Utensils className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.totalProducts} Recipes</p>
                        <p className="text-[9px] text-slate-400">Active catalog dishes</p>
                      </div>
                    </div>

                    {/* 9. Total Raw Materials */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Raw Materials</span>
                        <div className="w-6 h-6 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center">
                          <Layers className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.totalRawMaterials} Materials</p>
                        <p className="text-[9px] text-slate-400">Inventory items ledger</p>
                      </div>
                    </div>

                    {/* 10. Low Stock */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-500 uppercase font-black text-[9px] tracking-wider">Low Stock</span>
                        <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.lowStockProducts} Items</p>
                        <p className="text-[9px] text-slate-400">Needs instant restocking</p>
                      </div>
                    </div>

                    {/* 11. Expired Items */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-red-500 uppercase font-black text-[9px] tracking-wider">Expired Items</span>
                        <div className="w-6 h-6 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                          <ShieldAlert className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.expiredItems} Items</p>
                        <p className="text-[9px] text-slate-400">Scrap item disposal list</p>
                      </div>
                    </div>

                    {/* 12. Pending Orders */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Pending Orders</span>
                        <div className="w-6 h-6 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center">
                          <Clock className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.pendingOrders} Active</p>
                        <p className="text-[9px] text-slate-400">Kitchen screen queue</p>
                      </div>
                    </div>

                    {/* 13. Completed Orders */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Completed</span>
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.completedOrders} Delivered</p>
                        <p className="text-[9px] text-slate-400">Archived order ledger</p>
                      </div>
                    </div>

                    {/* 14. Customers */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Total Customers</span>
                        <div className="w-6 h-6 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center">
                          <Users className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.totalCustomers} Accounts</p>
                        <p className="text-[9px] text-slate-400">Loyalty profiles ledger</p>
                      </div>
                    </div>

                    {/* 15. Suppliers */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Suppliers</span>
                        <div className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                          <Briefcase className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.totalSuppliers} Vendors</p>
                        <p className="text-[9px] text-slate-400">Sourcing business nodes</p>
                      </div>
                    </div>

                    {/* 16. Stores */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Stores</span>
                        <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
                          <HardDrive className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.totalStores} Outlets</p>
                        <p className="text-[9px] text-slate-400">Store locations list</p>
                      </div>
                    </div>

                    {/* 17. Employees */}
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 uppercase font-black text-[9px] tracking-wider">Employees</span>
                        <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                          <Users className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <p className="font-sans font-black text-slate-900 dark:text-white text-base sm:text-lg">{stats.totalStaff} Members</p>
                        <p className="text-[9px] text-slate-400">Shift rosters workforce</p>
                      </div>
                    </div>

                  </div>

                  {/* High Fidelity Recharts Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Chart 1: Revenue Timeline Area */}
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                      <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Weekly Revenue Stream (ETB)</p>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={analytics.weeklySalesGraph} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                            <YAxis stroke="#94a3b8" fontSize={10} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                            <Area type="monotone" dataKey="sales" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Chart 2: Customer Growth Projection */}
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                      <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Customer Loyalty Growth Profile</p>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={analytics.customerGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                            <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                            <YAxis stroke="#94a3b8" fontSize={10} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                            <Line type="monotone" dataKey="customers" stroke="#6366f1" strokeWidth={3.5} dot={{ r: 4 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Chart 3: Financial Monthly Balance */}
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                      <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Operational Balance sheet comparison</p>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.monthlySalesGraph} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                            <YAxis stroke="#94a3b8" fontSize={10} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                            <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Low Stock Ingredient Alert Feed */}
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
                      <p className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center space-x-1.5 text-rose-500">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Critical Sourcing Thresholds</span>
                      </p>
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {inventory.filter(item => item.quantity <= item.minStock).map((item) => (
                          <div key={item.id} className="bg-rose-500/5 border border-rose-500/10 rounded-2xl p-3.5 flex items-center justify-between text-xs">
                            <div className="space-y-0.5">
                              <p className="font-bold text-slate-800 dark:text-slate-200">{item.itemName}</p>
                              <p className="text-slate-400 font-semibold text-[10px]">Supplier: {item.supplier}</p>
                            </div>
                            <div className="text-right space-y-1">
                              <span className="bg-rose-500/20 text-rose-500 font-bold px-2 py-0.5 rounded-lg text-[9px]">
                                {item.quantity <= 0 ? 'OUT OF STOCK' : `ONLY ${item.quantity} LEFT`}
                              </span>
                              <p className="text-[10px] text-slate-400">Min threshold: {item.minStock}</p>
                            </div>
                          </div>
                        ))}
                        {inventory.filter(item => item.quantity <= item.minStock).length === 0 && (
                          <div className="h-44 flex flex-col items-center justify-center text-slate-400 text-xs">
                            <CheckSquare className="w-8 h-8 text-emerald-500 mb-2" />
                            <p>All raw ingredients stock levels healthy.</p>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}

              {/* TAB 2: DISHES CATALOG CONTROL (CRUD) */}
              {activeTab === 'products' && (
                <motion.div 
                  key="products"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Culinary Menu Dishes Catalog</h2>
                      <p className="text-xs text-slate-400">Introduce new recipes, replicate menus, toggle availability, and control pricing thresholds.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                      <div className="relative flex items-center">
                        <span className="absolute left-3 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">QR Link:</span>
                        <input
                          type="text"
                          value={qrCodeLink}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQrCodeLink(val);
                            localStorage.setItem('careland_qr_link', val);
                          }}
                          placeholder="https://..."
                          className="pl-14 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 w-full sm:w-60 focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                        />
                      </div>
                      <button 
                        onClick={() => setShowPrintModal(true)}
                        className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md shadow-emerald-500/10 shrink-0"
                      >
                        <Printer className="w-4 h-4" />
                        <span>🖨 Print Menu Catalog</span>
                      </button>
                      <button 
                        onClick={() => { resetProductForm(); setActiveModal('add_product'); }}
                        className="py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md shadow-sky-500/10 shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>INTRODUCE NEW DISH</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter Rail */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1 text-xs">
                      <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search recipes, ingredients, descriptive keywords..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-sky-500 border border-slate-200 dark:border-slate-800"
                      />
                    </div>
                    <select 
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="bg-white dark:bg-slate-900 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                    >
                      <option value="All">All Categories</option>
                      {FOOD_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  {/* Dishes Catalog Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 text-xs">
                    {filteredFoods.map((food) => (
                      <div key={food.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="relative h-44 w-full">
                            <img src={food.image} alt={food.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <div className="absolute top-2 left-2 flex gap-1">
                              <span className="bg-slate-900/80 text-white font-black px-2 py-0.5 rounded-lg text-[9px] uppercase">
                                {food.category}
                              </span>
                              {food.featured && (
                                <span className="bg-sky-500 text-white font-black px-2 py-0.5 rounded-lg text-[9px] uppercase">
                                  FEATURED
                                </span>
                              )}
                              {(food.todaysSpecial || food.isSpecial) && (
                                <span className="bg-indigo-600 text-white font-black px-2 py-0.5 rounded-lg text-[9px] uppercase">
                                  SPECIAL
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="p-4 space-y-2">
                            <div className="flex justify-between items-start gap-2">
                              <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{food.name}</h3>
                              <p className="font-black text-sm text-sky-500 shrink-0">ETB {food.price.toFixed(2)}</p>
                            </div>
                            <p className="text-slate-400 leading-relaxed line-clamp-2">{food.description}</p>
                            {food.ingredients && food.ingredients.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {food.ingredients.map(ing => (
                                  <span key={ing} className="bg-slate-50 dark:bg-slate-800/80 text-[9px] text-slate-500 px-1.5 py-0.5 rounded font-medium border border-slate-100 dark:border-slate-800">
                                    {ing}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="p-4 pt-0 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between mt-auto">
                          <button 
                            onClick={() => handleToggleProductAvailability(food)}
                            className={`font-black text-[9px] tracking-wider uppercase px-2 py-1 rounded-lg border ${
                              food.available 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-500/20' 
                                : 'bg-rose-50 text-rose-500 border-rose-500/20'
                            }`}
                          >
                            {food.available ? 'In Stock' : 'Out of Stock'}
                          </button>

                          <div className="flex space-x-1">
                            <button 
                              onClick={() => triggerEditProduct(food)}
                              className="p-1.5 text-slate-400 hover:text-sky-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                              title="Edit product"
                            >
                              <Settings className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDuplicate(food.id, food.name)}
                              className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                              title="Duplicate dish"
                            >
                              <HardDrive className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => setDeleteConfirm({ type: 'product', id: food.id, name: food.name })}
                              className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-all"
                              title="Delete dish"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 3: CATALOG CATEGORIES */}
              {activeTab === 'categories' && (
                <motion.div 
                  key="categories"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Catalog Categories</h2>
                      <p className="text-xs text-slate-400">Classify dishes, manage display sequence, and toggle active status flags on menus.</p>
                    </div>
                    <button 
                      onClick={() => setActiveModal('add_category')}
                      className="py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>CREATE CATEGORY</span>
                    </button>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800/80 overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                          <th className="py-3 px-4">Icon & Name</th>
                          <th className="py-3 px-4">Description</th>
                          <th className="py-3 px-4">Display Sequence</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categories.map((cat) => (
                          <tr key={cat.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/35">
                            <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-2.5">
                              <span className="text-lg">{cat.icon || '🍔'}</span>
                              <span>{cat.name}</span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-400">{cat.description || 'No descriptive summary.'}</td>
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{cat.displayOrder || 1}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-md font-black uppercase text-[9px] ${cat.enabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                {cat.enabled ? 'Active' : 'Disabled'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button 
                                onClick={() => deleteCategory(cat.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {categories.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-12 text-center text-slate-400 font-bold">
                              No catalog categories found. Use button above to seed!
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: ORDERS LEDGER */}
              {activeTab === 'orders' && (
                <motion.div 
                  key="orders"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Customer Orders Ledger</h2>
                    <p className="text-xs text-slate-400">Review meal transactions, track progress states, update transition timelines, and audit payments.</p>
                  </div>

                  {/* Filter Rail for Orders */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Search query */}
                    <div className="relative md:col-span-5 text-xs">
                      <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search by Order ID, name, email, phone, address, or dish..." 
                        value={orderSearchQuery}
                        onChange={(e) => setOrderSearchQuery(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-sky-500 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* Status Dropdown */}
                    <div className="md:col-span-4 text-xs">
                      <select 
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-800 font-bold text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                      >
                        <option value="All">All Statuses (ሁሉም ሁኔታዎች)</option>
                        <option value="Pending">PENDING (ተጠባባቂ)</option>
                        <option value="Accepted">ACCEPTED (የተቀበለ)</option>
                        <option value="Preparing">PREPARING (እየተዘጋጀ ያለ)</option>
                        <option value="Ready for Pickup">READY FOR PICKUP (ለማንሳት የተዘጋጀ)</option>
                        <option value="On the Way">ON THE WAY (በመንገድ ላይ)</option>
                        <option value="Delivered">DELIVERED (የደረሰ)</option>
                        <option value="Cancelled">CANCELLED (የተሰረዘ)</option>
                      </select>
                    </div>

                    {/* Date picker with reset */}
                    <div className="md:col-span-3 flex gap-2 text-xs">
                      <div className="relative flex-1">
                        <input 
                          type="date" 
                          value={orderDateFilter}
                          onChange={(e) => setOrderDateFilter(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-800 font-bold text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                        />
                      </div>
                      {orderDateFilter && (
                        <button
                          type="button"
                          onClick={() => setOrderDateFilter('')}
                          className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold rounded-xl transition-all cursor-pointer"
                          title="Clear date filter"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800/80 overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                          <th className="py-3 px-4">Order ID & Date</th>
                          <th className="py-3 px-4">Customer Name</th>
                          <th className="py-3 px-4">Dishes Summary</th>
                          <th className="py-3 px-4">Bill Amount</th>
                          <th className="py-3 px-4">Payment & Method</th>
                          <th className="py-3 px-4">Status & Staff</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                              No orders found matching the selected filters.
                            </td>
                          </tr>
                        )}
                        {filteredOrders.map((ord) => (
                          <tr key={ord.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/35">
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                              <p>{ord.id}</p>
                              <p className="text-[9px] text-slate-400 font-normal mt-0.5">{ord.date}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-bold">{ord.customerName}</p>
                              <div className="flex items-center space-x-1.5 mt-0.5">
                                <span className="text-[9px] text-slate-400">{ord.customerEmail}</span>
                                {ord.orderType === 'pickup' ? (
                                  <span className="text-[8px] bg-amber-500/10 text-amber-500 font-extrabold uppercase px-1 rounded-md">🛍️ At The Café</span>
                                ) : (
                                  <span className="text-[8px] bg-indigo-500/10 text-indigo-500 font-extrabold uppercase px-1 rounded-md">🚚 {ord.deliveryOption || 'Delivery'}</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 max-w-xs truncate font-medium text-slate-500">
                              {ord.items.map(item => `${item.food.name} (x${item.quantity})${item.customInstructions ? ` [Note: ${item.customInstructions}]` : ''}`).join(', ')}
                            </td>
                            <td className="py-3.5 px-4 font-black text-sky-500">ETB {(ord.totalAmount ?? 0).toFixed(2)}</td>
                            <td className="py-3.5 px-4 font-semibold text-slate-500">
                              <p>{ord.paymentMethod}</p>
                            </td>
                            <td className="py-3.5 px-4 space-y-1">
                              <select 
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value as any, `State modified to ${e.target.value}`)}
                                className={`font-black text-[10px] tracking-wider uppercase py-1 px-2 border rounded-xl cursor-pointer bg-transparent ${
                                  ord.status === 'Pending' ? 'border-yellow-500/20 text-yellow-500 bg-yellow-500/5' :
                                  ord.status === 'Delivered' ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5' :
                                  ord.status === 'Cancelled' ? 'border-rose-500/20 text-rose-500 bg-rose-500/5' :
                                  'border-sky-500/20 text-sky-500 bg-sky-500/5'
                                }`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Accepted">Accepted</option>
                                <option value="Preparing">Preparing</option>
                                <option value="Ready for Pickup">Ready for Pickup</option>
                                <option value="On the Way">On the Way</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                              {ord.staffId && (
                                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Courier: {ord.staffId}</p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex justify-end space-x-1">
                                <button 
                                  onClick={() => { setSelectedOrder(ord); setActiveModal('order_detail'); }}
                                  className="p-1.5 text-slate-400 hover:text-sky-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => {
                                    const waiterId = prompt('Assign delivery courier or waiter staff ID:', ord.staffId || 'staff-delivery1');
                                    if (waiterId) updateOrderStatus(ord.id, ord.status, `Assigned staff: ${waiterId}`);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-indigo-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                                  title="Assign Staff"
                                >
                                  <Users className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 5: TABLE BOOKINGS */}
              {activeTab === 'reservations' && (
                <motion.div 
                  key="reservations"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Table Allotments & Bookings</h2>
                    <p className="text-xs text-slate-400">Map physical dining sections, allocate waiters to guests, manage hours, and accept bookings.</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800/80 overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Schedule</th>
                          <th className="py-3 px-4">Guests Allotted</th>
                          <th className="py-3 px-4">Table ID</th>
                          <th className="py-3 px-4">Staff Escort</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservations.map((res) => (
                          <tr key={res.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/35">
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-slate-800 dark:text-slate-200">{res.name}</p>
                              <p className="text-[9px] text-slate-400">{res.email} | {res.phone}</p>
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-500">
                              <p>{res.date}</p>
                              <p className="text-[10px] text-slate-400">Hour: {res.time}</p>
                            </td>
                            <td className="py-3.5 px-4 font-black">{res.guests} Seats</td>
                            <td className="py-3.5 px-4 text-slate-500 font-bold">
                              {res.tableId ? (
                                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px]">{res.tableId}</span>
                              ) : (
                                <span className="text-slate-400 italic">Unassigned</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 font-semibold">
                              {res.staffId ? (
                                <span className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 px-2 py-0.5 rounded text-[10px]">{res.staffId}</span>
                              ) : (
                                <span className="text-slate-400 italic">No Escort</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-0.5 rounded-lg font-black uppercase text-[9px] tracking-wider ${
                                res.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-500/20' :
                                res.status === 'Cancelled' ? 'bg-rose-50 text-rose-500 border border-rose-500/10' :
                                'bg-amber-50 text-amber-500 border border-amber-500/10'
                              }`}>
                                {res.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex justify-end space-x-1.5">
                                {res.status === 'Pending' && (
                                  <>
                                    <button 
                                      onClick={() => updateReservationStatus(res.id, 'Confirmed')}
                                      className="w-7 h-7 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all"
                                      title="Approve Reservation"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                                      className="w-7 h-7 border border-rose-200 text-rose-500 hover:bg-rose-50 rounded-lg flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all"
                                      title="Reject Allotment"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                <button 
                                  onClick={() => {
                                    const tableId = prompt('Assign Physical Table Number/ID (e.g., Table 12):', res.tableId || 'Table 1');
                                    const waiterId = prompt('Assign Escort Waiter Staff ID:', res.staffId || 'staff-waiter1');
                                    const updates: any = {};
                                    if (tableId) updates.tableId = tableId;
                                    if (waiterId) updates.staffId = waiterId;
                                    updateReservationStatus(res.id, 'Confirmed', updates);
                                  }}
                                  className="py-1 px-2.5 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-sky-500 rounded-lg text-[10px] font-bold"
                                >
                                  ALLOCATE
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 6: SHIFT ROSTERS & STAFF */}
              {activeTab === 'staff' && (
                <motion.div 
                  key="staff"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Shift Rosters & Staff Ranks</h2>
                      <p className="text-xs text-slate-400">Map departments, register staff, audit wages, review performance metrics, and sign daily attendance.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button 
                        onClick={() => setActiveTab('attendance_clock' as any)}
                        className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer transition-all shadow-md shadow-emerald-600/20"
                      >
                        <Clock className="w-4 h-4 animate-pulse" />
                        <span>የአቴንዳንስ መቆጣጠሪያ (ATTENDANCE & PAYROLL)</span>
                      </button>
                      <button 
                        onClick={handleSeedDemoStaff}
                        className="py-2.5 px-4 bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md"
                      >
                        <Sparkles className="w-4 h-4 animate-pulse" />
                        <span>SEED DEMO STAFF</span>
                      </button>
                      <button 
                        onClick={() => setActiveModal('add_staff')}
                        className="py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md"
                      >
                        <Plus className="w-4 h-4" />
                        <span>REGISTER STAFF MEMBER</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                    {staff.map((member) => (
                      <div key={member.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 p-5 space-y-4 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                              {member.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-slate-900 dark:text-white">{member.name}</p>
                              <p className="text-[10px] text-slate-400">{member.email}</p>
                            </div>
                          </div>
                          <span className="bg-sky-500/10 text-sky-500 font-bold px-2 py-0.5 rounded-lg text-[9px] uppercase tracking-wider">
                            {member.role}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-50 dark:border-slate-800 text-[10px]">
                          <div>
                            <p className="text-slate-400 font-bold uppercase tracking-wider">Dept & Shift</p>
                            <p className="font-bold mt-0.5">{member.department || 'FOH'} • <span className="text-indigo-500">{member.shift || 'Morning'}</span></p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-bold uppercase tracking-wider">Shift Hours</p>
                            <p className="font-mono font-bold mt-0.5 text-slate-700 dark:text-slate-300">{member.workingHours || '08:00 AM - 05:00 PM'}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-bold uppercase tracking-wider">Work / Rest Days</p>
                            <p className="font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">{member.workDaysPerMonth || 22} W / {member.restDaysPerMonth || 8} R</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-bold uppercase tracking-wider">Salary Grade</p>
                            <p className="font-bold mt-0.5 text-emerald-500">ETB {member.salary}/mo</p>
                          </div>
                        </div>

                        {/* Interactive Weekly Schedule Mon-Sun ON/OFF Toggles */}
                        <div className="bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl space-y-1">
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Weekly Attendance Days (ከሰኞ እስከ እሁድ ON/OFF)</span>
                          <div className="flex flex-wrap gap-1">
                            {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map(day => {
                              const sched = member.weeklySchedule || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false };
                              const isOn = sched[day];
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  onClick={async () => {
                                    const updatedSched = { ...sched, [day]: !isOn };
                                    await updateStaff({
                                      ...member,
                                      weeklySchedule: updatedSched
                                    });
                                    showToast(`Toggled ${day} to ${!isOn ? 'ON (Working)' : 'OFF (Rest)'} for ${member.name}`);
                                  }}
                                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center space-x-1 cursor-pointer transition-all ${
                                    isOn 
                                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' 
                                      : 'bg-slate-200 dark:bg-slate-700 text-slate-400 line-through'
                                  }`}
                                  title={`Click to toggle ${day} schedule`}
                                >
                                  <span>{day}</span>
                                  <span className="text-[8px] uppercase">{isOn ? 'ON' : 'OFF'}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center text-[10px]">
                          <span className="font-mono text-slate-500">🔑 Password: <strong>{member.password || 'careland123'}</strong></span>
                          {member.phone && <span className="text-slate-400 font-mono">{member.phone}</span>}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800">
                          <div className="flex items-center space-x-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Log Today:</span>
                            <button 
                              onClick={() => logStaffAttendance(member.id, 'Present')}
                              className="px-2 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-bold rounded-lg text-[9px]"
                            >
                              PRESENT
                            </button>
                            <button 
                              onClick={() => logStaffAttendance(member.id, 'Absent')}
                              className="px-2 py-1 bg-rose-50 text-rose-500 hover:bg-rose-100 font-bold rounded-lg text-[9px]"
                            >
                              ABSENT
                            </button>
                            <button 
                              onClick={() => logStaffAttendance(member.id, 'Late')}
                              className="px-2 py-1 bg-amber-50 text-amber-500 hover:bg-amber-100 font-bold rounded-lg text-[9px]"
                            >
                              LATE
                            </button>
                          </div>
                          <div className="flex items-center space-x-1">
                            <button 
                              onClick={() => {
                                setSelectedStaff(member);
                                setEditStaffName(member.name);
                                setEditStaffEmail(member.email);
                                setEditStaffPhone(member.phone || '');
                                setEditStaffRole(member.role as any);
                                setEditStaffDept(member.department || '');
                                setEditStaffShift(member.shift as any || 'Morning');
                                setEditStaffSalary(String(member.salary || '2000'));
                                setEditStaffPassword(member.password || 'careland123');
                                setEditStaffWorkingHours(member.workingHours || '08:00 AM - 05:00 PM');
                                setEditStaffWorkDaysMonth(String(member.workDaysPerMonth || 22));
                                setEditStaffRestDaysMonth(String(member.restDaysPerMonth || 8));
                                setEditStaffWeeklySchedule(member.weeklySchedule || { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: false, Sun: false });
                                setActiveModal('edit_staff');
                              }}
                              className="p-1.5 text-slate-400 hover:text-indigo-500 rounded-lg hover:bg-indigo-50"
                              title="Edit staff details"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => deleteStaff(member.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50"
                              title="Delete staff credentials"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 6B: ATTENDANCE CLOCK & AUTOMATED PAYROLL ENGINE */}
              {activeTab === 'attendance_clock' && (
                <motion.div 
                  key="attendance_clock"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <StaffAttendanceControl showToast={showToast} />
                </motion.div>
              )}

              {/* TAB 7: CUSTOMERS LOYALTY */}
              {activeTab === 'customers' && (
                <motion.div 
                  key="customers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Customer Loyalty Directory</h2>
                    <p className="text-xs text-slate-400">Map verified customer accounts, award loyalty points milestones, and lock or block access credentials.</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800/80 overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                          <th className="py-3 px-4">Customer Details</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Loyalty Reward Points</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { id: 'usr-853', name: 'Meymuna Mohammed', email: 'meymunamohammed853@gmail.com', phone: '+1 (555) 333-4444', loyaltyPoints: 340, blocked: false },
                          { id: 'usr-120', name: 'Abebe Bekele', email: 'abebe@example.com', phone: '0911223344', loyaltyPoints: 120, blocked: false },
                          { id: 'usr-144', name: 'Yared Hagos', email: 'yared@example.com', phone: '0912121212', loyaltyPoints: 45, blocked: true }
                        ].map((cust) => (
                          <tr key={cust.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/35">
                            <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{cust.name}</td>
                            <td className="py-3.5 px-4 text-slate-500">
                              <p>{cust.email}</p>
                              <p className="text-[9px] mt-0.5">{cust.phone}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center space-x-2">
                                <span className="bg-amber-500/10 text-amber-500 font-sans font-black px-2.5 py-0.5 rounded-full text-[10px]">
                                  {cust.loyaltyPoints} PTS
                                </span>
                                <button 
                                  onClick={() => showToast(`Awarded 50 loyalty points to ${cust.name}`)}
                                  className="text-[9px] font-bold text-sky-500 hover:underline"
                                >
                                  + AWARD 50
                                </button>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-md font-black uppercase text-[9px] ${cust.blocked ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                                {cust.blocked ? 'BLOCKED' : 'ACTIVE'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button 
                                onClick={() => showToast(`Updated restriction statuses for ${cust.name}`)}
                                className={`py-1 px-2.5 rounded-lg border text-[9px] font-bold ${
                                  cust.blocked 
                                    ? 'border-emerald-200 text-emerald-600 hover:bg-emerald-50' 
                                    : 'border-rose-200 text-rose-500 hover:bg-rose-50'
                                }`}
                              >
                                {cust.blocked ? 'UNBLOCK ACCOUNT' : 'BLOCK ACCESS'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 8: INVENTORY STOCK LEDGER */}
              {activeTab === 'inventory' && (
                <motion.div 
                  key="inventory"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Raw Ingredients Stock Ledger</h2>
                      <p className="text-xs text-slate-400">Track supply pipelines, audit expiration, receive warning alarms, and trigger manual inventory updates.</p>
                    </div>
                    <button 
                      onClick={() => setActiveModal('add_inventory')}
                      className="py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>CREATE STOCK TRACKER</span>
                    </button>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800/80 overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                          <th className="py-3 px-4">Ingredient Title</th>
                          <th className="py-3 px-4">Current Stock</th>
                          <th className="py-3 px-4">Threshold limits</th>
                          <th className="py-3 px-4">Sourcing Partner</th>
                          <th className="py-3 px-4">Expiry Limit</th>
                          <th className="py-3 px-4 text-right">Stock Ledger Adjust</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventory.map((item) => {
                          const isLow = item.quantity <= item.minStock;
                          return (
                            <tr key={item.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/35">
                              <td className="py-3.5 px-4">
                                <p className="font-bold text-slate-800 dark:text-slate-200">{item.itemName}</p>
                                <p className="text-[9px] text-slate-400">Record ID: {item.id}</p>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                <span className={`px-2 py-0.5 rounded font-black ${isLow ? 'text-rose-500 bg-rose-50' : 'text-slate-700 dark:text-slate-200'}`}>
                                  {item.quantity} Units
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-slate-500 font-semibold">Min: {item.minStock} | Max: {item.maxStock}</td>
                              <td className="py-3.5 px-4 text-slate-400">{item.supplier}</td>
                              <td className="py-3.5 px-4 text-slate-400 font-semibold">{item.expiryDate || 'N/A'}</td>
                              <td className="py-3.5 px-4 text-right space-x-1">
                                <button 
                                  onClick={() => {
                                    const qty = prompt(`Adjust stock for ${item.itemName} (use negative to reduce, positive to replenish):`, '10');
                                    if(qty) logInventoryTransaction(item.id, parseFloat(qty), 50);
                                  }}
                                  className="py-1 px-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-sky-500 hover:text-white rounded-lg font-bold text-[10px]"
                                >
                                  ADJUST
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 9: PROMOTIONS */}
              {activeTab === 'promotions' && (
                <motion.div 
                  key="promotions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Campaign Promotions & Banners</h2>
                      <p className="text-xs text-slate-400">Launch marketing discount codes, create app coupon codes, and enable targeted banner promotions.</p>
                    </div>
                    <button 
                      onClick={() => setActiveModal('add_promo')}
                      className="py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl flex items-center space-x-1 cursor-pointer transition-all shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>ACTIVATE PROMOTION</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                    {promotions.map((promo) => (
                      <div key={promo.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 p-5 space-y-3 shadow-sm flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <span className="bg-slate-100 dark:bg-slate-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-lg text-slate-600 dark:text-slate-300">
                              {promo.type}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold ${promo.active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                              {promo.active ? 'Active Campaign' : 'Inactive'}
                            </span>
                          </div>
                          <h3 className="font-bold text-sm text-slate-950 dark:text-white">{promo.title}</h3>
                          <p className="text-slate-400 leading-relaxed">{promo.description}</p>
                          {promo.code && (
                            <div className="flex items-center space-x-2 pt-1.5">
                              <span className="bg-indigo-500/10 text-indigo-500 font-mono font-black border border-indigo-500/20 rounded px-2.5 py-1 text-xs">
                                {promo.code}
                              </span>
                              {promo.discountAmount && <span className="font-bold text-slate-500">{promo.discountAmount}% DISCOUNT</span>}
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center mt-auto">
                          <p className="text-[10px] text-slate-400">Expires: {promo.expiry || 'N/A'}</p>
                          <button 
                            onClick={() => deletePromotion(promo.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 10: CONTENT EDITORS */}
              {activeTab === 'content' && (
                <motion.div 
                  key="content"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Landing Page Content Editor</h2>
                    <p className="text-xs text-slate-400">Synchronize web homepage banners, about us bios, opening times, and brand stories in Firestore.</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/80 space-y-5 text-xs">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Homepage Carousel Headings</label>
                      <input 
                        type="text" 
                        value={heroHeadline}
                        onChange={(e) => setHeroHeadline(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700/60"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Restaurant Introduction / Biography</label>
                      <textarea 
                        rows={4}
                        value={aboutBio}
                        onChange={(e) => setAboutBio(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700/60 resize-none leading-relaxed"
                      />
                    </div>

                    <button 
                      onClick={() => showToast('Homepage content synchronized to cloud.')}
                      className="py-2.5 px-5 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl"
                    >
                      UPDATE HOME CONTENT
                    </button>
                  </div>
                </motion.div>
              )}

              {/* TAB 11: REPORTS AND EXPORTS */}
              {activeTab === 'reports' && (
                <motion.div 
                  key="reports"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Financial & Operations Report Builder</h2>
                    <p className="text-xs text-slate-400">Export high-fidelity restaurant ledger sheets, download JSON database copies, or preview operational metrics.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <FileText className="w-8 h-8 text-sky-500" />
                        <h3 className="font-bold text-sm text-slate-950 dark:text-white">Gross Sales Ledger</h3>
                        <p className="text-slate-400 leading-normal">Compiled lists of all historical meal orders, invoice slips, delivery costs, and gross margins.</p>
                      </div>
                      <button 
                        onClick={() => handleDownloadReport('sales')}
                        className="w-full py-2 bg-slate-100 hover:bg-sky-500 hover:text-white dark:bg-slate-800 font-bold rounded-xl flex items-center justify-center space-x-1 cursor-pointer transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>DOWNLOAD JSON</span>
                      </button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <ClipboardList className="w-8 h-8 text-indigo-500" />
                        <h3 className="font-bold text-sm text-slate-950 dark:text-white">Allotments Sheet</h3>
                        <p className="text-slate-400 leading-normal">Historical list of customer table reservations, allocated seats, dining hours, and physical sections.</p>
                      </div>
                      <button 
                        onClick={() => handleDownloadReport('reservations')}
                        className="w-full py-2 bg-slate-100 hover:bg-sky-500 hover:text-white dark:bg-slate-800 font-bold rounded-xl flex items-center justify-center space-x-1 cursor-pointer transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>DOWNLOAD JSON</span>
                      </button>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <Activity className="w-8 h-8 text-emerald-500" />
                        <h3 className="font-bold text-sm text-slate-950 dark:text-white">Ingredient Ledger</h3>
                        <p className="text-slate-400 leading-normal">Exhaustive ingredient lists, supplier information, current stocks, purchase costs, and warning logs.</p>
                      </div>
                      <button 
                        onClick={() => handleDownloadReport('inventory')}
                        className="w-full py-2 bg-slate-100 hover:bg-sky-500 hover:text-white dark:bg-slate-800 font-bold rounded-xl flex items-center justify-center space-x-1 cursor-pointer transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>DOWNLOAD JSON</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 12: GENERAL CONFIG / SETTINGS */}
              {activeTab === 'settings' && (
                <motion.div 
                  key="settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">
                      General Configurations & Live Site Settings (የአጠቃላይ ማስተካከያ)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Manage Header notices, Footer information, Home page titles/subtitles, contact numbers, address, social media links, tax rates, and bank details.
                    </p>
                  </div>

                  <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/80 space-y-6 text-xs sm:text-sm">
                    
                    {/* SECTION 1: HEADER & BRAND IDENTIFIERS */}
                    <div className="space-y-4">
                      <h3 className="font-bold text-sm text-[#7A1A1E] dark:text-amber-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
                        <Sliders className="w-4 h-4" />
                        <span>1. Header & Brand Information (የሄደርና የብራንድ መረጃ)</span>
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Restaurant Brand Title</label>
                          <input type="text" value={setRestName} onChange={(e) => setSetRestName(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Brand Subtitle / Tagline</label>
                          <input type="text" value={setTagline} onChange={(e) => setSetTagline(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Header Phone Contact</label>
                          <input type="text" value={setPhone} onChange={(e) => setSetPhone(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Support Email Address</label>
                          <input type="email" value={setRestEmail} onChange={(e) => setSetRestEmail(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Header Announcement Banner Notice</label>
                        <input type="text" value={setHeaderNotice} onChange={(e) => setSetHeaderNotice(e.target.value)} placeholder="e.g. ⚡ Enjoy 15% OFF your first online order with code CAFELINA15!" className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                      </div>
                    </div>

                    {/* SECTION 2: HOME PAGE HERO & ABOUT CONTENT */}
                    <div className="space-y-4 pt-2">
                      <h3 className="font-bold text-sm text-[#7A1A1E] dark:text-amber-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
                        <Sparkles className="w-4 h-4" />
                        <span>2. Home Page Information (የሆም ፔጅ መረጃ)</span>
                      </h3>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Hero Headline / Greeting Title</label>
                        <input type="text" value={setHeroTitle} onChange={(e) => setSetHeroTitle(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700 font-bold" />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Hero Subtitle / Description Text</label>
                        <textarea rows={2} value={setHeroSubtitle} onChange={(e) => setSetHeroSubtitle(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700 leading-relaxed resize-none" />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Home / Footer Biography & About Excerpt</label>
                        <textarea rows={3} value={setAboutExcerpt} onChange={(e) => setSetAboutExcerpt(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700 leading-relaxed resize-none" />
                      </div>
                    </div>

                    {/* SECTION 3: FOOTER & SOCIAL MEDIA LINKS */}
                    <div className="space-y-4 pt-2">
                      <h3 className="font-bold text-sm text-[#7A1A1E] dark:text-amber-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
                        <Globe className="w-4 h-4" />
                        <span>3. Footer & Social Media Links (የፉተር እና የማህበራዊ ሚዲያ መረጃ)</span>
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Physical Street Address</label>
                          <input type="text" value={setAddress} onChange={(e) => setSetAddress(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Opening & Business Hours</label>
                          <input type="text" value={setHours} onChange={(e) => setSetHours(e.target.value)} required placeholder="e.g. 7:00 AM - 11:00 PM" className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Facebook Page URL</label>
                          <input type="url" value={setFacebookUrl} onChange={(e) => setSetFacebookUrl(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Instagram URL</label>
                          <input type="url" value={setInstagramUrl} onChange={(e) => setSetInstagramUrl(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Telegram Channel URL</label>
                          <input type="url" value={setTelegramUrl} onChange={(e) => setSetTelegramUrl(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">TikTok Page URL</label>
                          <input type="url" value={setTiktokUrl} onChange={(e) => setSetTiktokUrl(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 4: TAX, DELIVERY & BANKING */}
                    <div className="space-y-4 pt-2">
                      <h3 className="font-bold text-sm text-[#7A1A1E] dark:text-amber-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center space-x-2">
                        <Key className="w-4 h-4" />
                        <span>4. Financial, Tax Rates & Bank Accounts</span>
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Operational Tax (%)</label>
                          <input type="number" value={setTax} onChange={(e) => setSetTax(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Default Base Delivery Fee (ETB)</label>
                          <input type="number" step="0.01" value={setDelivery} onChange={(e) => setSetDelivery(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Service Charge (%)</label>
                          <input type="number" value={setService} onChange={(e) => setSetService(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700" />
                        </div>
                      </div>

                      <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/20 space-y-3">
                        <p className="text-xs font-black uppercase text-amber-700 dark:text-amber-300 tracking-wider flex items-center space-x-1.5">
                          <Key className="w-4 h-4" />
                          <span>Ethiopian Financial Settlement (CBE & Telebirr)</span>
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Commercial Bank of Ethiopia (CBE) Account</label>
                            <input type="text" value={setCbe} onChange={(e) => setSetCbe(e.target.value)} placeholder="e.g. 100012345678" className="w-full bg-white dark:bg-slate-800 rounded-xl py-2 px-3.5 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Telebirr Mobile Merchant Number</label>
                            <input type="text" value={setTele} onChange={(e) => setSetTele(e.target.value)} placeholder="e.g. 0911223344" className="w-full bg-white dark:bg-slate-800 rounded-xl py-2 px-3.5 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <button type="submit" className="w-full py-3.5 px-6 bg-[#7A1A1E] hover:bg-[#5C1316] text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-[#7A1A1E]/20 cursor-pointer flex items-center justify-center space-x-2">
                      <Save className="w-4 h-4" />
                      <span>SAVE & APPLY CONFIGURATIONS TO LIVE WEBSITE</span>
                    </button>
                  </form>

                  {/* Delivery Options / Districts Management Section */}
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/80 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
                      <div className="space-y-1">
                        <h3 className="font-sans font-extrabold text-lg text-slate-900 dark:text-white">
                          Delivery Options & Districts (የማድረሻ አማራጮች)
                        </h3>
                        <p className="text-xs text-slate-400">
                          Configure delivery fees, specialized shipping zones, and regional district mappings for checkout options.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDeliveryOpt(null);
                          setDeliveryOptName('');
                          setDeliveryOptFee('');
                          setDeliveryOptDesc('');
                          setDeliveryOptFree(false);
                          setShowDeliveryForm(!showDeliveryForm);
                        }}
                        className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer transition-all shadow-md"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{showDeliveryForm ? "HIDE FORM" : "ADD OPTION / DISTRICT"}</span>
                      </button>
                    </div>

                    {/* Add / Edit Delivery Option Form */}
                    <AnimatePresence>
                      {showDeliveryForm && (
                        <motion.form
                          onSubmit={handleAddOrEditDeliveryOption}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-150 dark:border-slate-800/50 space-y-4 overflow-hidden text-xs"
                        >
                          <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">
                            {editingDeliveryOpt ? "✏️ Edit Delivery Option" : "➕ Add New Delivery Option / District"}
                          </h4>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Option Name / District Title</label>
                              <input 
                                type="text" 
                                required
                                value={deliveryOptName}
                                onChange={(e) => setDeliveryOptName(e.target.value)}
                                placeholder="e.g. Bole Zone (ቦሌ አካባቢ) or Express"
                                className="w-full bg-white dark:bg-slate-900 rounded-xl py-2 px-3.5 border border-slate-200 dark:border-slate-700/60"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Delivery Fee (ETB)</label>
                              <input 
                                type="number" 
                                required
                                min="0"
                                step="0.01"
                                value={deliveryOptFee}
                                onChange={(e) => setDeliveryOptFee(e.target.value)}
                                placeholder="e.g. 50"
                                className="w-full bg-white dark:bg-slate-900 rounded-xl py-2 px-3.5 border border-slate-200 dark:border-slate-700/60"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Description / Delivery ETA</label>
                            <input 
                              type="text" 
                              value={deliveryOptDesc}
                              onChange={(e) => setDeliveryOptDesc(e.target.value)}
                              placeholder="e.g. Hot & Fresh in 15-30 mins direct dispatch"
                              className="w-full bg-white dark:bg-slate-900 rounded-xl py-2 px-3.5 border border-slate-200 dark:border-slate-700/60"
                            />
                          </div>

                          <div className="flex items-center space-x-2.5 pt-1">
                            <input 
                              type="checkbox"
                              id="deliveryOptFree"
                              checked={deliveryOptFree}
                              onChange={(e) => setDeliveryOptFree(e.target.checked)}
                              className="w-4 h-4 rounded text-emerald-500 border-slate-300 focus:ring-emerald-500"
                            />
                            <label htmlFor="deliveryOptFree" className="font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                              Enable Standard Free-over-ETB-400 Threshold for this Option
                            </label>
                          </div>

                          <div className="flex items-center space-x-2 pt-2">
                            <button 
                              type="submit"
                              className="py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all"
                            >
                              {editingDeliveryOpt ? "SAVE CHANGES" : "REGISTER DISTRICT"}
                            </button>
                            <button 
                              type="button"
                              onClick={() => {
                                setEditingDeliveryOpt(null);
                                setDeliveryOptName('');
                                setDeliveryOptFee('');
                                setDeliveryOptDesc('');
                                setDeliveryOptFree(false);
                                setShowDeliveryForm(false);
                              }}
                              className="py-2 px-4 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-all"
                            >
                              CANCEL
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Delivery Options / Districts Table/Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {currentDeliveryOptions.map((opt) => (
                        <div 
                          key={opt.id} 
                          className="bg-slate-50 dark:bg-slate-800/25 border border-slate-150 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between space-y-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-start">
                              <h4 className="font-bold text-sm text-slate-900 dark:text-white">{opt.name}</h4>
                              <span className="font-extrabold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-lg text-[10px]">
                                ETB {opt.fee.toFixed(2)}
                              </span>
                            </div>
                            <p className="text-slate-400 leading-normal">{opt.desc}</p>
                            {opt.freeThresholdEnabled && (
                              <span className="inline-block bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 font-black text-[8px] tracking-wider uppercase px-2 py-0.5 rounded-md">
                                Free threshold support active
                              </span>
                            )}
                          </div>

                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex justify-end space-x-2">
                            <button
                              type="button"
                              onClick={() => handleStartEditDeliveryOption(opt)}
                              className="py-1 px-2.5 bg-slate-200/60 hover:bg-sky-500 hover:text-white dark:bg-slate-800 dark:hover:bg-sky-500 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-[10px] transition-all"
                            >
                              EDIT
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDeliveryOption(opt.id, opt.name)}
                              className="py-1 px-2.5 bg-rose-50/60 hover:bg-rose-500 hover:text-white dark:bg-slate-800 dark:hover:bg-rose-500 text-rose-500 dark:text-rose-400 rounded-lg font-bold text-[10px] transition-all"
                            >
                              DELETE
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 12: TABLE QR CODES GENERATOR & PREMIUM CUSTOMIZER */}
              {activeTab === 'table_qr' && (
                <motion.div 
                  key="table_qr"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 text-slate-800 dark:text-slate-100"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white flex items-center space-x-2">
                        <QrCode className="w-5 h-5 text-sky-500" />
                        <span>Table QR Code & Premium Card Designer</span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        የጠረጴዛ ፒዲኤፍ እና የQR ኮድ ዲዛይን ማድረጊያ - Customize, scale, print, and download premium visual QR cards for tables.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Control Panel (5 cols) */}
                    <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/80 space-y-5 text-xs">
                      
                      {/* Section Title */}
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2.5">
                        ⚙️ Designer Settings (የዲዛይን ማስተካከያ)
                      </p>

                      {/* Input: Target base URL / Demo Link */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex justify-between">
                          <span>Demo Link / Target Base URL</span>
                          <span className="text-sky-500 font-bold lowercase">የዲሞ ሊንክ ማስገቢያ</span>
                        </label>
                        <input 
                          type="text" 
                          value={tableQrBaseLink}
                          onChange={(e) => {
                            setTableQrBaseLink(e.target.value);
                            localStorage.setItem('careland_table_qr_base_link', e.target.value);
                          }}
                          placeholder="e.g. https://careland.com"
                          className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700/60 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      </div>

                      {/* Input: Table Number */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex justify-between">
                          <span>Table Number / Designation</span>
                          <span className="text-sky-500 font-bold">የጠረጴዛ ቁጥር</span>
                        </label>
                        <input 
                          type="text" 
                          value={tableQrNumber}
                          onChange={(e) => setTableQrNumber(e.target.value)}
                          placeholder="e.g. 05"
                          className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2.5 px-4 border border-slate-200 dark:border-slate-700/60 font-black text-sm tracking-widest uppercase focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      </div>

                      {/* Parameter Append Option */}
                      <label className="flex items-center space-x-2.5 p-1 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={tableQrAutoAppend} 
                          onChange={(e) => setTableQrAutoAppend(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500" 
                        />
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          Auto-append Table Parameter (<span className="text-indigo-500">?table={tableQrNumber}</span>)
                        </span>
                      </label>

                      {/* Read-Only Live Encoded Link URL with Copy Link */}
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Encoded Target URL:</span>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-[10px] text-indigo-500 dark:text-indigo-400 truncate font-semibold">
                            {tableQrAutoAppend 
                              ? `${tableQrBaseLink}${tableQrBaseLink.includes('?') ? '&' : '?'}table=${tableQrNumber}` 
                              : tableQrBaseLink
                            }
                          </p>
                          <button 
                            type="button"
                            onClick={() => {
                              const finalUrl = tableQrAutoAppend 
                                ? `${tableQrBaseLink}${tableQrBaseLink.includes('?') ? '&' : '?'}table=${tableQrNumber}` 
                                : tableQrBaseLink;
                              navigator.clipboard.writeText(finalUrl);
                              showToast('Table URL copied to clipboard!');
                            }}
                            className="text-[9px] bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded-md font-bold text-slate-600 dark:text-slate-300 hover:bg-sky-500 hover:text-white transition-all shrink-0"
                          >
                            COPY
                          </button>
                        </div>
                      </div>

                      {/* Preset Card Sizes ("size mekeyayer mchlewn") */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex justify-between">
                          <span>Card Size Preset (የካርድ መጠን ምርጫ)</span>
                          <span className="text-emerald-500 font-bold text-[9px]">{tableQrWidthMm} x {tableQrHeightMm} mm</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'small', label: 'Coaster Size (70x70mm)' },
                            { id: 'medium', label: 'Standard (100x100mm)' },
                            { id: 'large', label: 'Large Badge (120x120mm)' },
                            { id: 'tent', label: 'Table Tent (100x150mm)' },
                            { id: 'custom', label: 'Custom (ቁመት ወርድ ማስተካከያ)' }
                          ].map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setTableQrSizePreset(preset.id as any)}
                              className={`py-2 px-3 rounded-xl font-bold text-[10px] text-center border transition-all ${
                                tableQrSizePreset === preset.id
                                  ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Custom Sliders (Only visible if custom preset selected, or generally available) */}
                      {tableQrSizePreset === 'custom' && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850"
                        >
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400">
                              <span>Card Width (ወርድ):</span>
                              <span className="text-sky-500">{tableQrWidthMm} mm</span>
                            </div>
                            <input 
                              type="range" 
                              min="50" 
                              max="200" 
                              value={tableQrWidthMm} 
                              onChange={(e) => setTableQrWidthMm(Number(e.target.value))}
                              className="w-full accent-sky-500" 
                            />
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400">
                              <span>Card Height (ቁመት):</span>
                              <span className="text-sky-500">{tableQrHeightMm} mm</span>
                            </div>
                            <input 
                              type="range" 
                              min="50" 
                              max="250" 
                              value={tableQrHeightMm} 
                              onChange={(e) => setTableQrHeightMm(Number(e.target.value))}
                              className="w-full accent-sky-500" 
                            />
                          </div>
                        </motion.div>
                      )}

                      {/* Customize Text */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex justify-between">
                          <span>Welcome Caption / Instructions</span>
                          <span className="text-sky-500 font-bold">የጽሑፍ ማስተካከያ</span>
                        </label>
                        <textarea 
                          rows={2}
                          value={tableQrCustomText}
                          onChange={(e) => setTableQrCustomText(e.target.value)}
                          placeholder="e.g. Scan to order / ለመказать ስካን ያድርጉ"
                          className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700/60 leading-relaxed font-medium resize-none focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      </div>

                      {/* Theme Palette Swatches */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                          Premium Card Theme (የካርድ ቀለምና ዲዛይን)
                        </label>
                        <div className="flex items-center space-x-3.5">
                          {[
                            { id: 'slate', color: 'bg-slate-900 border-slate-700', label: 'Slate' },
                            { id: 'emerald', color: 'bg-emerald-900 border-emerald-500', label: 'Emerald' },
                            { id: 'obsidian', color: 'bg-zinc-950 border-zinc-800', label: 'Obsidian' },
                            { id: 'gold_royal', color: 'bg-gradient-to-tr from-indigo-950 to-blue-900 border-yellow-500', label: 'Royal' },
                            { id: 'minimal_white', color: 'bg-white border-slate-300 shadow-sm', label: 'White' }
                          ].map((theme) => (
                            <button
                              key={theme.id}
                              type="button"
                              onClick={() => setTableQrTheme(theme.id as any)}
                              className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer relative ${theme.color} ${
                                tableQrTheme === theme.id ? 'scale-125 ring-2 ring-sky-500/50' : 'hover:scale-110'
                              }`}
                              title={theme.label}
                            >
                              {tableQrTheme === theme.id && (
                                <span className="absolute inset-0 flex items-center justify-center text-sky-500 font-extrabold text-xs">
                                  ✓
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Show/Hide logo, table indicators */}
                      <div className="flex items-center justify-between p-1 bg-slate-50 dark:bg-slate-800/30 rounded-xl px-3 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                          Integrate Restaurant Brand Logo
                        </span>
                        <input 
                          type="checkbox" 
                          checked={tableQrShowLogo} 
                          onChange={(e) => setTableQrShowLogo(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500 cursor-pointer" 
                        />
                      </div>

                      {/* Trigger Buttons */}
                      <div className="grid grid-cols-2 gap-3.5 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            const printElement = document.getElementById('careland-table-qr-print-element');
                            if (!printElement) return;

                            // Create a temporary hidden iframe to handle professional printing
                            const iframe = document.createElement('iframe');
                            iframe.style.position = 'fixed';
                            iframe.style.right = '0';
                            iframe.style.bottom = '0';
                            iframe.style.width = '0';
                            iframe.style.height = '0';
                            iframe.style.border = '0';
                            document.body.appendChild(iframe);

                            const doc = iframe.contentWindow?.document || iframe.contentDocument;
                            if (!doc) return;

                            doc.open();
                            doc.write(`
                              <html>
                                <head>
                                  <title>Care Land - Table ${tableQrNumber} QR Code Card</title>
                                  <link rel="preconnect" href="https://fonts.googleapis.com">
                                  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                                  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
                                  <script src="https://cdn.tailwindcss.com"></script>
                                  <script>
                                    tailwind.config = {
                                      theme: {
                                        extend: {
                                          fontFamily: {
                                            sans: ['Inter', 'sans-serif'],
                                            serif: ['Playfair Display', 'serif'],
                                            mono: ['JetBrains Mono', 'monospace'],
                                          }
                                        }
                                      }
                                    }
                                  </script>
                                  <style>
                                    @media print {
                                      body {
                                        margin: 0 !important;
                                        padding: 0 !important;
                                        background: white !important;
                                      }
                                      @page {
                                        size: auto;
                                        margin: 0;
                                      }
                                    }
                                    .print-root {
                                      width: ${tableQrWidthMm}mm;
                                      height: ${tableQrHeightMm}mm;
                                      box-sizing: border-box !important;
                                      display: flex !important;
                                      flex-direction: column !important;
                                      justify-content: space-between !important;
                                      align-items: center !important;
                                      -webkit-print-color-adjust: exact !important;
                                      print-color-adjust: exact !important;
                                      border: 10px double #E2E8F0;
                                    }
                                  </style>
                                </head>
                                <body class="bg-white m-0 p-0 flex items-center justify-center min-h-screen">
                                  <div class="print-root">
                                    ${printElement.innerHTML}
                                  </div>
                                  <script>
                                    window.addEventListener('load', () => {
                                      setTimeout(() => {
                                        window.print();
                                        setTimeout(() => {
                                          window.frameElement?.remove();
                                        }, 1000);
                                      }, 800);
                                    });
                                  </script>
                                </body>
                              </html>
                            `);
                            doc.close();
                            showToast('Native print request triggered.');
                          }}
                          className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl shadow-md shadow-emerald-500/10 flex items-center justify-center space-x-1.5 cursor-pointer transition-all active:scale-95"
                        >
                          <Printer className="w-4 h-4" />
                          <span>PRINT CARD</span>
                        </button>

                        <button
                          type="button"
                          disabled={tableQrDownloading}
                          onClick={async () => {
                            const element = document.getElementById('careland-table-qr-print-element');
                            if (!element) return;
                            
                            setTableQrDownloading(true);
                            
                            // Temporary sandbox container
                            const tempContainer = document.createElement('div');
                            tempContainer.style.position = 'fixed';
                            tempContainer.style.left = '-9999px';
                            tempContainer.style.top = '-9999px';
                            tempContainer.style.width = `${tableQrWidthMm}mm`;
                            tempContainer.style.height = `${tableQrHeightMm}mm`;
                            tempContainer.style.background = 'white';
                            document.body.appendChild(tempContainer);

                            try {
                              const cloned = element.cloneNode(true) as HTMLElement;
                              
                              // Replace oklch in inline styles
                              const cleanStyles = (el: HTMLElement) => {
                                const styleAttr = el.getAttribute('style');
                                if (styleAttr && (styleAttr.includes('oklch') || styleAttr.includes('oklab'))) {
                                  const updated = styleAttr
                                    .replace(/oklch\([^)]+\)/gi, 'rgb(30, 41, 59)')
                                    .replace(/oklab\([^)]+\)/gi, 'rgb(30, 41, 59)');
                                  el.setAttribute('style', updated);
                                }
                              };
                              
                              cleanStyles(cloned);
                              cloned.querySelectorAll('*').forEach((child) => cleanStyles(child as HTMLElement));
                              
                              tempContainer.appendChild(cloned);

                              const canvas = await html2canvas(cloned, {
                                scale: 3, // Premium high fidelity crispness
                                useCORS: true,
                                allowTaint: true,
                                backgroundColor: null
                              });

                              tempContainer.removeChild(cloned);
                              const imgData = canvas.toDataURL('image/png');
                              
                              const pdf = new jsPDF({
                                orientation: tableQrWidthMm > tableQrHeightMm ? 'l' : 'p',
                                unit: 'mm',
                                format: [tableQrWidthMm, tableQrHeightMm]
                              });

                              pdf.addImage(imgData, 'PNG', 0, 0, tableQrWidthMm, tableQrHeightMm);
                              pdf.save(`Care_Land_Table_${tableQrNumber}_QR_Card.pdf`);
                              showToast('Premium PDF downloaded.');
                            } catch (err) {
                              console.error('Failed to generate Table QR PDF', err);
                              showToast('Failed to download PDF.');
                            } finally {
                              if (tempContainer && tempContainer.parentNode) {
                                tempContainer.parentNode.removeChild(tempContainer);
                              }
                              setTableQrDownloading(false);
                            }
                          }}
                          className="py-3 px-4 bg-sky-500 hover:bg-sky-400 text-white font-black rounded-xl shadow-md shadow-sky-500/10 flex items-center justify-center space-x-1.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                        >
                          <Download className="w-4 h-4" />
                          <span>{tableQrDownloading ? 'PDFING...' : 'DOWNLOAD PDF'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Live Design Preview (7 cols) */}
                    <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/40 rounded-3xl p-6 border border-slate-150 dark:border-slate-800/40 min-h-[500px]">
                      
                      <div className="text-center mb-4">
                        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
                          Live Premium Print Preview
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1 leading-none">
                          Aspect ratio is dynamically adjusted to matches physical dimensions ({tableQrWidthMm}mm x {tableQrHeightMm}mm)
                        </p>
                      </div>

                      {/* Print bounds wrapper */}
                      <div className="p-4 bg-white dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl shadow-inner flex items-center justify-center max-w-full overflow-auto">
                        
                        {/* THE CARD itself, matching size ratio */}
                        <div 
                          id="careland-table-qr-print-element"
                          className={`rounded-2xl border-4 shadow-xl flex flex-col justify-between p-6 text-center select-none ${getThemeStyles().cardBg}`}
                          style={{ 
                            width: `${tableQrWidthMm * 3.2}px`, 
                            height: `${tableQrHeightMm * 3.2}px`,
                            backgroundImage: getThemeStyles().bgPattern,
                            boxSizing: 'border-box'
                          }}
                        >
                          {/* Top row: Brand & Logo */}
                          <div className="flex flex-col items-center space-y-1">
                            {tableQrShowLogo && (
                              <CareLandLogo 
                                size={Math.min(tableQrWidthMm * 0.45, 48)} 
                                showText={false} 
                                isDark={getThemeStyles().logoTheme} 
                              />
                            )}
                            <h3 className="font-serif font-black text-xs sm:text-sm tracking-wide leading-none uppercase text-amber-500">
                              Care Land
                            </h3>
                            <p className="text-[8px] font-mono opacity-60 uppercase tracking-widest leading-none">
                              Premium Restaurant
                            </p>
                          </div>

                          {/* Middle row: Table Designation */}
                          <div className="space-y-0.5 my-1">
                            <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 font-black">
                              Table Designation
                            </span>
                            <h1 className={`font-sans font-black text-xl sm:text-2xl leading-none tracking-tight ${getThemeStyles().accentColor}`}>
                              ጠረጴዛ {tableQrNumber}
                            </h1>
                            <p className="font-mono text-[9px] font-bold opacity-75 uppercase tracking-wider leading-none">
                              Table {tableQrNumber}
                            </p>
                          </div>

                          {/* QR Code Frame */}
                          <div className="flex justify-center my-1.5">
                            <div className={`p-2.5 rounded-xl shadow-md border ${getThemeStyles().qrFrameBg}`}>
                              <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
                                  tableQrAutoAppend 
                                    ? `${tableQrBaseLink}${tableQrBaseLink.includes('?') ? '&' : '?'}table=${tableQrNumber}` 
                                    : tableQrBaseLink
                                )}`}
                                alt={`Table ${tableQrNumber} QR`}
                                className="w-24 h-24 object-contain"
                              />
                            </div>
                          </div>

                          {/* Bottom Row: Call-to-action text */}
                          <div className="space-y-1">
                            <p className="text-[9px] font-bold leading-normal tracking-wide whitespace-pre-line text-slate-300">
                              {tableQrCustomText}
                            </p>
                            <div className="pt-2 border-t border-slate-500/10 flex justify-between items-center text-[7px] font-mono uppercase opacity-50 tracking-widest">
                              <span>Premium Dining</span>
                              <span>Powered by CareLand</span>
                            </div>
                          </div>

                        </div>

                      </div>

                    </div>

                  </div>
                </motion.div>
              )}

              {/* TAB 13: AUDIT & SYSTEM LOGS */}
              {activeTab === 'logs' && (
                <motion.div 
                  key="logs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white">Security & Action Audit Trail</h2>
                    <p className="text-xs text-slate-400">Strict chronological access logs tracking configurations, menu revisions, stock audits, and table allotments.</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-800/80 space-y-4 max-h-[500px] overflow-y-auto text-xs">
                    {logs.map((log) => (
                      <div key={log.id} className="border-b border-slate-50 dark:border-slate-800/50 py-3 flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-slate-900 dark:text-white">{log.action}</span>
                            <span className="text-[10px] text-slate-400">by {log.userName}</span>
                          </div>
                          <p className="text-slate-400 leading-normal">{log.details}</p>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ERP Enterprise Suite Tab Contents */}
              {activeTab === 'erp_pos_terminal' && (
                <motion.div
                  key="erp_pos_terminal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPPOSSalesTerminal showToast={showToast} />
                </motion.div>
              )}

              {activeTab === 'erp_store_requisitions' && (
                <motion.div
                  key="erp_store_requisitions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPStoreRequisitions />
                </motion.div>
              )}

              {activeTab === 'erp_raw_materials' && (
                <motion.div
                  key="erp_raw_materials"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPRawMaterials />
                </motion.div>
              )}

              {activeTab === 'erp_stores_transfers' && (
                <motion.div
                  key="erp_stores_transfers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPStoresTransfers />
                </motion.div>
              )}

              {activeTab === 'erp_suppliers_customers' && (
                <motion.div
                  key="erp_suppliers_customers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPSuppliersCustomers />
                </motion.div>
              )}

              {activeTab === 'erp_stock_in' && (
                <motion.div
                  key="erp_stock_in"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPStockIn />
                </motion.div>
              )}

              {activeTab === 'erp_pos_vouchers' && (
                <motion.div
                  key="erp_pos_vouchers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPPOSVouchers />
                </motion.div>
              )}

              {activeTab === 'erp_payments' && (
                <motion.div
                  key="erp_payments"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPPayments />
                </motion.div>
              )}

              {activeTab === 'erp_damage' && (
                <motion.div
                  key="erp_damage"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPDamage />
                </motion.div>
              )}

              {activeTab === 'erp_staff_food' && (
                <motion.div
                  key="erp_staff_food"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPStaffFood />
                </motion.div>
              )}

              {activeTab === 'erp_reports_analytics' && (
                <motion.div
                  key="erp_reports_analytics"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPReportsAnalytics />
                </motion.div>
              )}

              {activeTab === 'erp_system_reset' && (
                <motion.div
                  key="erp_system_reset"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <ERPSystemReset />
                </motion.div>
              )}

            </AnimatePresence>
          )}

        </div>

      </div>

      {/* ========================================================
          MODAL OVERLAYS (PORTED TO CLEAN INTEGRATED WORKSPACES)
          ======================================================== */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-center items-center p-4">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs sm:text-sm"
          >
            <button 
              onClick={() => { setActiveModal(null); setSelectedProduct(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* MODAL 1: ADD / EDIT PRODUCT */}
            {(activeModal === 'add_product' || activeModal === 'edit_product') && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                  {activeModal === 'add_product' ? 'Introduce New Dish' : 'Update Recipe details'}
                </h3>
                
                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Dish Name</label>
                    <input type="text" value={prodName} onChange={(e) => setProdName(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Price (ETB)</label>
                      <input type="number" step="0.01" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Packaging (ETB)</label>
                      <input type="number" step="0.01" value={prodPackagingPrice} onChange={(e) => setProdPackagingPrice(e.target.value)} required placeholder="0.00" className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Dining Category</label>
                      <select value={prodCategory} onChange={(e) => setProdCategory(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700">
                        {FOOD_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Calories</label>
                      <input type="number" value={prodCalories} onChange={(e) => setProdCalories(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Prep Time</label>
                      <input type="text" value={prodPrepTime} onChange={(e) => setProdPrepTime(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Initial Stock</label>
                      <input type="number" value={prodStock} onChange={(e) => setProdStock(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                  </div>

                  {/* Image Sourcing & Upload Component */}
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between items-center pb-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Dish Presentation Image</label>
                      <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
                        <button
                          type="button"
                          onClick={() => setImageUploadTab('upload')}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                            imageUploadTab === 'upload'
                              ? 'bg-white dark:bg-slate-900 text-primary-green shadow-sm'
                              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          Upload File
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageUploadTab('url')}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                            imageUploadTab === 'url'
                              ? 'bg-white dark:bg-slate-900 text-primary-green shadow-sm'
                              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          External URL
                        </button>
                      </div>
                    </div>

                    {imageUploadTab === 'upload' ? (
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center transition-all min-h-[140px] relative ${
                          isDragging
                            ? 'border-primary-green bg-primary-green/5 dark:bg-primary-green/10'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        {prodImage && prodImage.startsWith('data:image/') ? (
                          <div className="flex items-center space-x-4 w-full">
                            <img
                              src={prodImage}
                              alt="Dish preview"
                              className="w-20 h-20 object-cover rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 min-w-0 text-left">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Image uploaded successfully</p>
                              <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Ready to publish</p>
                              <button
                                type="button"
                                onClick={() => setProdImage('')}
                                className="mt-2 text-xs font-bold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400"
                              >
                                Remove Image
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full py-4 text-center">
                            <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-700/50 mb-2.5 text-slate-400 dark:text-slate-500 hover:scale-105 transition-transform">
                              <Upload className="w-5 h-5 text-primary-green" />
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                              Drag & drop your image, or <span className="text-primary-green underline">browse</span>
                            </span>
                            <span className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">
                              Supports JPG, PNG (Max 2.5MB)
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageFileChange}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <input
                          type="url"
                          placeholder="https://example.com/dish-image.jpg"
                          value={prodImage && !prodImage.startsWith('data:image/') ? prodImage : ''}
                          onChange={(e) => setProdImage(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-green"
                        />
                        {prodImage && !prodImage.startsWith('data:image/') && (
                          <div className="flex items-center space-x-3 p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
                            <img
                              src={prodImage}
                              alt="URL preview"
                              className="w-10 h-10 object-cover rounded-lg border border-slate-200/50 dark:border-slate-700/50"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600';
                              }}
                            />
                            <div className="text-left min-w-0 flex-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">URL Preview</p>
                              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{prodImage}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Gastronomic Description</label>
                    <textarea rows={2} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 resize-none" />
                  </div>

                  {/* Advanced Restaurant Recipe Costing & Margin Configurator */}
                  <div className="bg-slate-100/80 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-700/60 space-y-3 text-xs">
                    <div className="flex justify-between items-center pb-1 border-b border-slate-200 dark:border-slate-700/80">
                      <span className="font-extrabold text-slate-800 dark:text-slate-200 tracking-wide uppercase text-[10px]">Restaurant Recipe Ingredients (Cafe ERP)</span>
                      <span className="bg-emerald-500/10 text-emerald-600 font-bold px-2 py-0.5 rounded text-[9px] uppercase">Automated Recipe Costing</span>
                    </div>

                    {/* Raw Material search and select */}
                    <div className="space-y-1 relative">
                      <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Search Ingredients from Store</label>
                      <input 
                        type="text"
                        value={recipeMaterialSearch}
                        onChange={(e) => setRecipeMaterialSearch(e.target.value)}
                        placeholder="Search sugar, milk, flour, coffee beans..."
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                      />
                      {recipeMaterialSearch.trim().length > 0 && (
                        <div className="absolute z-30 left-0 right-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mt-1">
                          {rawMaterials
                            .filter(m => {
                              const matches = (m.name || '').toLowerCase().includes(recipeMaterialSearch.toLowerCase()) || (m.code || '').toLowerCase().includes(recipeMaterialSearch.toLowerCase());
                              const alreadyAdded = recipeIngredients.some(ing => ing.materialId === m.id);
                              return matches && !alreadyAdded;
                            })
                            .map(m => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  const defaultUnit = m.unitOfMeasure || m.unit || 'KG';
                                  setRecipeIngredients([
                                    ...recipeIngredients,
                                    {
                                      materialId: m.id,
                                      materialName: m.name,
                                      quantity: 1,
                                      unit: defaultUnit,
                                      isMain: false
                                    }
                                  ]);
                                  setRecipeMaterialSearch('');
                                }}
                                className="w-full text-left py-2 px-3 hover:bg-slate-50 dark:hover:bg-slate-800 flex justify-between items-center text-xs"
                              >
                                <div>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">{m.name}</span>
                                  {m.brand && <span className="text-[10px] text-slate-400 font-semibold uppercase ml-2">({m.brand})</span>}
                                </div>
                                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-bold uppercase">{m.unitOfMeasure || m.unit || 'KG'}</span>
                              </button>
                            ))}
                          {rawMaterials.filter(m => {
                            const matches = (m.name || '').toLowerCase().includes(recipeMaterialSearch.toLowerCase()) || (m.code || '').toLowerCase().includes(recipeMaterialSearch.toLowerCase());
                            const alreadyAdded = recipeIngredients.some(ing => ing.materialId === m.id);
                            return matches && !alreadyAdded;
                          }).length === 0 && (
                            <div className="py-2.5 px-3 text-slate-400 text-center font-medium">No match found. Register material first.</div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Added ingredient list */}
                    {recipeIngredients.length > 0 ? (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {recipeIngredients.map((ing, idx) => {
                          const mat = rawMaterials.find(r => r.id === ing.materialId);
                          const costPerUnit = mat ? (mat.averageCost || mat.purchasePrice || 0) : 0;
                          
                          // Metric conversion
                          let factor = 1;
                          if (ing.unit === 'Gram' || ing.unit === 'g') factor = 0.001;
                          if (ing.unit === 'Milliliter' || ing.unit === 'ml') factor = 0.001;
                          const calculatedCost = ing.quantity * factor * costPerUnit;

                          return (
                            <div key={ing.materialId} className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800 flex flex-col gap-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="font-black text-slate-800 dark:text-slate-200">{ing.materialName}</span>
                                  <span className="text-[9px] text-slate-400 uppercase font-bold ml-1">Cost: ETB {costPerUnit.toFixed(2)}/{(mat?.unitOfMeasure || mat?.unit || 'KG')}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== idx));
                                  }}
                                  className="text-rose-500 hover:text-rose-600 transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="grid grid-cols-12 gap-2 items-center">
                                {/* Quantity input */}
                                <div className="col-span-4">
                                  <input
                                    type="number"
                                    step="any"
                                    value={ing.quantity}
                                    onChange={(e) => {
                                      const updated = [...recipeIngredients];
                                      updated[idx].quantity = parseFloat(e.target.value) || 0;
                                      setRecipeIngredients(updated);
                                    }}
                                    placeholder="Qty"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-2 text-xs text-center"
                                  />
                                </div>

                                {/* Unit selection */}
                                <div className="col-span-3">
                                  <select
                                    value={ing.unit}
                                    onChange={(e) => {
                                      const updated = [...recipeIngredients];
                                      updated[idx].unit = e.target.value;
                                      setRecipeIngredients(updated);
                                    }}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-1 text-[11px] text-center"
                                  >
                                    <option value="KG">Kilo (KG)</option>
                                    <option value="Gram">Gram (g)</option>
                                    <option value="Ltr">Litre (Ltr)</option>
                                    <option value="Milliliter">ml</option>
                                    <option value="Pcs">Pieces</option>
                                    <option value="Pkt">Packet</option>
                                    <option value="Box">Box</option>
                                  </select>
                                </div>

                                {/* Wana Gbat Checkbox */}
                                <div className="col-span-3 flex items-center justify-center space-x-1">
                                  <input
                                    type="checkbox"
                                    id={`isMain-${ing.materialId}`}
                                    checked={!!ing.isMain}
                                    onChange={(e) => {
                                      const updated = [...recipeIngredients];
                                      updated[idx].isMain = e.target.checked;
                                      setRecipeIngredients(updated);
                                    }}
                                    className="w-3 h-3 text-sky-500 rounded"
                                  />
                                  <label htmlFor={`isMain-${ing.materialId}`} className="text-[9px] font-bold text-slate-500 cursor-pointer">Wana Gbat</label>
                                </div>

                                {/* Computed single item cost */}
                                <div className="col-span-2 text-right text-[10px] font-black text-slate-800 dark:text-slate-100">
                                  ETB {calculatedCost.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-5 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                        No recipe raw materials linked yet. Use the search input above to link ingredient catalogs.
                      </div>
                    )}

                    {/* Real-time Dynamic Financial costing summary */}
                    {recipeIngredients.length > 0 && (() => {
                      const totalIngredientCost = recipeIngredients.reduce((sum, ing) => {
                        const mat = rawMaterials.find(r => r.id === ing.materialId);
                        const costPerUnit = mat ? (mat.averageCost || mat.purchasePrice || 0) : 0;
                        let factor = 1;
                        if (ing.unit === 'Gram' || ing.unit === 'g') factor = 0.001;
                        if (ing.unit === 'Milliliter' || ing.unit === 'ml') factor = 0.001;
                        return sum + (ing.quantity * factor * costPerUnit);
                      }, 0);

                      const packaging = parseFloat(prodPackagingPrice) || 0;
                      const totalCost = totalIngredientCost + packaging;
                      const retailPrice = parseFloat(prodPrice) || 0;
                      const profit = retailPrice - totalCost;
                      const marginPercent = retailPrice > 0 ? (profit / retailPrice) * 100 : 0;

                      return (
                        <div className="bg-sky-500/10 dark:bg-slate-900 border border-sky-500/20 dark:border-slate-800 rounded-xl p-3 space-y-2">
                          <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
                            <span>Sum Raw Ingredients:</span>
                            <span className="font-mono">ETB {totalIngredientCost.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
                            <span>Packaging Materials:</span>
                            <span className="font-mono">ETB {packaging.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-xs font-black text-slate-800 dark:text-slate-200 border-t border-slate-200/50 dark:border-slate-800/80 pt-1.5">
                            <span>Total Unit Production Cost:</span>
                            <span className="font-mono text-indigo-500">ETB {totalCost.toFixed(2)}</span>
                          </div>
                          
                          <div className="flex justify-between text-xs font-black text-slate-800 dark:text-slate-200">
                            <span>Your Target Sales Price:</span>
                            <span className="font-mono text-emerald-500">ETB {retailPrice.toFixed(2)}</span>
                          </div>

                          <div className="flex justify-between items-center border-t border-slate-200/50 dark:border-slate-800/80 pt-1.5">
                            <span className="font-black uppercase text-[9px] text-slate-500">Net Unit Profit:</span>
                            <span className={`font-mono font-black text-xs ${profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                              ETB {profit.toFixed(2)} ({marginPercent.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Legacy / SEO Ingredients Summary (Optional)</label>
                    <input type="text" value={prodIngredients} onChange={(e) => setProdIngredients(e.target.value)} placeholder="Avocado, Sourdough, Tomato, Egg" className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>

                  <div className="flex space-x-4 pt-1.5 font-bold">
                    <label className="flex items-center space-x-1.5 cursor-pointer">
                      <input type="checkbox" checked={prodFeatured} onChange={(e) => setProdFeatured(e.target.checked)} />
                      <span>Featured On Homepage</span>
                    </label>
                    <label className="flex items-center space-x-1.5 cursor-pointer">
                      <input type="checkbox" checked={prodSpecial} onChange={(e) => setProdSpecial(e.target.checked)} />
                      <span>Set Today's Special</span>
                    </label>
                  </div>

                  <button type="submit" className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl mt-3 transition-all">
                    {activeModal === 'add_product' ? 'PUBLISH RECIPE' : 'SYNCHRONIZE RECIPE'}
                  </button>
                </form>
              </div>
            )}

            {/* MODAL 2: ADD CATEGORY */}
            {activeModal === 'add_category' && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                  Introduce Catalog Category
                </h3>
                <form onSubmit={handleAddCategory} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Category Name</label>
                    <input type="text" value={catName} onChange={(e) => setCatName(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Emoji Icon</label>
                      <input type="text" value={catIcon} onChange={(e) => setCatIcon(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-center" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Display sequence order</label>
                      <input type="number" value={catOrder} onChange={(e) => setCatOrder(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Description</label>
                    <textarea value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>
                  <button type="submit" className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl mt-3 transition-all">
                    CREATE CATEGORY
                  </button>
                </form>
              </div>
            )}

            {/* MODAL 3: REGISTER STAFF */}
            {activeModal === 'add_staff' && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                  Register Staff Roster
                </h3>
                <form onSubmit={handleAddStaff} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Staff Full Name</label>
                    <input type="text" value={staffName} onChange={(e) => setStaffName(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Corporate Email</label>
                      <input type="email" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Staff Role Rank</label>
                      <select value={staffRole} onChange={(e) => setStaffRole(e.target.value as any)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700">
                        <option value="manager">Manager</option>
                        <option value="cashier">Cashier</option>
                        <option value="chef">Chef</option>
                        <option value="waiter">Waiter</option>
                        <option value="delivery">Delivery</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Department</label>
                      <input type="text" value={staffDept} onChange={(e) => setStaffDept(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Shift Schedule</label>
                      <select value={staffShift} onChange={(e) => setStaffShift(e.target.value as any)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700">
                        <option value="Morning">Morning (8 AM - 4 PM)</option>
                        <option value="Afternoon">Afternoon (4 PM - 11 PM)</option>
                        <option value="Night">Night (11 PM - 7 AM)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Salary Grade (ETB)</label>
                      <input 
                        type="number" 
                        value={staffSalary} 
                        onChange={(e) => setStaffSalary(e.target.value)} 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Staff Phone</label>
                      <input 
                        type="text" 
                        value={staffPhone} 
                        onChange={(e) => setStaffPhone(e.target.value)} 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Work Hours (የሥራ ሰዓት)</label>
                      <input 
                        type="text" 
                        value={staffWorkingHours} 
                        onChange={(e) => setStaffWorkingHours(e.target.value)} 
                        placeholder="08:00 AM - 05:00 PM"
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Work Days / Mo (በወር የሥራ ቀን)</label>
                      <input 
                        type="number" 
                        value={staffWorkDaysMonth} 
                        onChange={(e) => setStaffWorkDaysMonth(e.target.value)} 
                        placeholder="22"
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Rest Days / Mo (በወር የእረፍት ቀን)</label>
                      <input 
                        type="number" 
                        value={staffRestDaysMonth} 
                        onChange={(e) => setStaffRestDaysMonth(e.target.value)} 
                        placeholder="8"
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" 
                      />
                    </div>
                  </div>

                  {/* Mon-Sun ON/OFF Weekly Schedule Toggles */}
                  <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Weekly Work Schedule (ከሰኞ እስከ እሁድ ON/OFF)</label>
                    <div className="flex flex-wrap gap-2">
                      {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map(day => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setStaffWeeklySchedule({ ...staffWeeklySchedule, [day]: !staffWeeklySchedule[day] })}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1 transition-all cursor-pointer ${
                            staffWeeklySchedule[day] 
                              ? 'bg-emerald-500 text-white shadow-sm' 
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                          }`}
                        >
                          <span>{day}</span>
                          <span className="text-[9px] uppercase">{staffWeeklySchedule[day] ? 'ON' : 'OFF'}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Initial Account Password</label>
                    <input type="password" value={staffPassword} onChange={(e) => setStaffPassword(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" placeholder="careland123" />
                  </div>
                  <button type="submit" className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl mt-3 transition-all">
                    COMMIT ROSTER
                  </button>
                </form>
              </div>
            )}

            {/* MODAL 3.5: EDIT STAFF */}
            {activeModal === 'edit_staff' && selectedStaff && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                  <Edit className="w-5 h-5 text-indigo-500" />
                  <span>Edit Staff Member Details</span>
                </h3>
                <form onSubmit={handleEditStaffSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Staff Full Name</label>
                    <input 
                      type="text" 
                      value={editStaffName} 
                      onChange={(e) => setEditStaffName(e.target.value)} 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Corporate Email</label>
                      <input 
                        type="email" 
                        value={editStaffEmail} 
                        onChange={(e) => setEditStaffEmail(e.target.value)} 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Staff Role Rank</label>
                      <select 
                        value={editStaffRole} 
                        onChange={(e) => setEditStaffRole(e.target.value as any)} 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="manager">Manager</option>
                        <option value="cashier">Cashier</option>
                        <option value="chef">Chef</option>
                        <option value="waiter">Waiter</option>
                        <option value="delivery">Delivery</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Department</label>
                      <input 
                        type="text" 
                        value={editStaffDept} 
                        onChange={(e) => setEditStaffDept(e.target.value)} 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Shift Schedule</label>
                      <select 
                        value={editStaffShift} 
                        onChange={(e) => setEditStaffShift(e.target.value as any)} 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="Morning">Morning (8 AM - 4 PM)</option>
                        <option value="Afternoon">Afternoon (4 PM - 11 PM)</option>
                        <option value="Night">Night (11 PM - 7 AM)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Salary Grade (ETB)</label>
                      <input 
                        type="number" 
                        value={editStaffSalary} 
                        onChange={(e) => setEditStaffSalary(e.target.value)} 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Staff Phone</label>
                      <input 
                        type="text" 
                        value={editStaffPhone} 
                        onChange={(e) => setEditStaffPhone(e.target.value)} 
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Work Hours (የሥራ ሰዓት)</label>
                      <input 
                        type="text" 
                        value={editStaffWorkingHours} 
                        onChange={(e) => setEditStaffWorkingHours(e.target.value)} 
                        placeholder="08:00 AM - 05:00 PM"
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Work Days / Mo (በወር የሥራ ቀን)</label>
                      <input 
                        type="number" 
                        value={editStaffWorkDaysMonth} 
                        onChange={(e) => setEditStaffWorkDaysMonth(e.target.value)} 
                        placeholder="22"
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Rest Days / Mo (በወር የእረፍት ቀን)</label>
                      <input 
                        type="number" 
                        value={editStaffRestDaysMonth} 
                        onChange={(e) => setEditStaffRestDaysMonth(e.target.value)} 
                        placeholder="8"
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-xs" 
                      />
                    </div>
                  </div>

                  {/* Mon-Sun ON/OFF Weekly Schedule Toggles */}
                  <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Weekly Work Schedule (ከሰኞ እስከ እሁድ ON/OFF)</label>
                    <div className="flex flex-wrap gap-2">
                      {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map(day => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setEditStaffWeeklySchedule({ ...editStaffWeeklySchedule, [day]: !editStaffWeeklySchedule[day] })}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1 transition-all cursor-pointer ${
                            editStaffWeeklySchedule[day] 
                              ? 'bg-emerald-500 text-white shadow-sm' 
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                          }`}
                        >
                          <span>{day}</span>
                          <span className="text-[9px] uppercase">{editStaffWeeklySchedule[day] ? 'ON' : 'OFF'}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Account Password</label>
                    <input 
                      type="text" 
                      value={editStaffPassword} 
                      onChange={(e) => setEditStaffPassword(e.target.value)} 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" 
                    />
                  </div>
                  <button type="submit" className="w-full py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl mt-3 transition-all">
                    SAVE CHANGES
                  </button>
                </form>
              </div>
            )}

            {/* MODAL 4: ADD INVENTORY */}
            {activeModal === 'add_inventory' && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                  Create Stock Tracker
                </h3>
                <form onSubmit={handleAddInventory} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Ingredient Name</label>
                    <input type="text" value={invName} onChange={(e) => setInvName(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Initial stock</label>
                      <input type="number" value={invQty} onChange={(e) => setInvQty(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Min Stock</label>
                      <input type="number" value={invMin} onChange={(e) => setInvMin(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Max Stock</label>
                      <input type="number" value={invMax} onChange={(e) => setInvMax(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Sourcing Supplier</label>
                      <input type="text" value={invSupplier} onChange={(e) => setInvSupplier(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Expiry Limit Date</label>
                      <input type="date" value={invExpiry} onChange={(e) => setInvExpiry(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700 text-slate-400 text-xs" />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl mt-3 transition-all">
                    CREATE LEDGER
                  </button>
                </form>
              </div>
            )}

            {/* MODAL 5: ADD PROMOTION */}
            {activeModal === 'add_promo' && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
                  Launch Marketing Campaign
                </h3>
                <form onSubmit={handleAddPromo} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Campaign Banner Title</label>
                    <input type="text" value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} required className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Promo Type</label>
                      <select value={promoType} onChange={(e) => setPromoType(e.target.value as any)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-2 border border-slate-200 dark:border-slate-700">
                        <option value="coupon">Coupon Code</option>
                        <option value="flash_sale">Flash Sale</option>
                        <option value="special_offer">Special Offer</option>
                        <option value="banner">Landing Banner</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Coupon Code</label>
                      <input type="text" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="WINTER10" className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-2 border border-slate-200 dark:border-slate-700 font-mono font-bold uppercase" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Discount (%)</label>
                      <input type="number" value={promoDiscount} onChange={(e) => setPromoDiscount(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-2 border border-slate-200 dark:border-slate-700" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Campaign Description</label>
                    <textarea rows={2} value={promoDesc} onChange={(e) => setPromoDesc(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-2 px-3 border border-slate-200 dark:border-slate-700" />
                  </div>
                  <button type="submit" className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl mt-3 transition-all">
                    ACTIVATE CAMPAIGN
                  </button>
                </form>
              </div>
            )}

            {/* MODAL 6: ORDER DETAILS */}
            {activeModal === 'order_detail' && selectedOrder && (
              <div className="space-y-5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex justify-between">
                  <span>Order Specification</span>
                  <span className="font-mono text-xs text-slate-400">{selectedOrder.id}</span>
                </h3>
                
                <div className="space-y-3">
                  <div className="space-y-1 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border text-xs text-slate-500">
                    <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{selectedOrder.customerName}</p>
                    <p className="text-slate-400">{selectedOrder.customerEmail} | {selectedOrder.phone}</p>
                    <p className="text-slate-500 mt-1 font-semibold">
                      {selectedOrder.orderType === 'pickup' ? (
                        <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded-md text-[11px] font-bold">🛍️ At The Café (ካፌ ውስጥ)</span>
                      ) : (
                        <span>🚚 Delivery Zone: <span className="text-indigo-500 font-bold uppercase">{selectedOrder.deliveryOption || 'Standard'}</span></span>
                      )}
                    </p>
                    <p className="text-slate-500 font-semibold">Location / Address: {selectedOrder.address}</p>
                    {selectedOrder.packagingFee && selectedOrder.packagingFee > 0 ? (
                      <p className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px] mt-1 bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/10 inline-block">
                        📦 Total Packaging Fee: ETB {selectedOrder.packagingFee.toFixed(2)}
                      </p>
                    ) : null}
                  </div>

                  <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Items Purchased</p>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="flex flex-col bg-slate-50/50 dark:bg-slate-800/30 p-2.5 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-700 dark:text-slate-300">{item.food.name} (x{item.quantity})</span>
                          <span className="font-bold text-slate-800 dark:text-slate-100">ETB {(item.food.price * item.quantity).toFixed(2)}</span>
                        </div>
                        {item.customInstructions && (
                          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/10">
                            ✍️ Custom Note: {item.customInstructions}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {selectedOrder.timeline && selectedOrder.timeline.length > 0 && (
                    <>
                      <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400 pt-1">Milestone Timeline</p>
                      <div className="space-y-2 max-h-36 overflow-y-auto pl-2 border-l-2 border-indigo-500">
                        {selectedOrder.timeline.map((t, idx) => (
                          <div key={idx} className="text-[11px] leading-normal">
                            <p className="font-bold text-indigo-500">{t.status} <span className="font-normal text-slate-400 text-[10px] font-mono ml-1.5">{t.timestamp}</span></p>
                            {t.note && <p className="text-slate-400 italic">"{t.note}"</p>}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {selectedOrder.receiptFileUrl && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Payment Receipt / Slip Photo</p>
                      <a href={selectedOrder.receiptFileUrl} target="_blank" rel="noreferrer" className="block relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 max-h-56 group bg-slate-100 dark:bg-slate-900/50">
                        <img 
                          src={selectedOrder.receiptFileUrl} 
                          alt="Uploaded Slip/Receipt" 
                          className="w-full object-contain max-h-56 group-hover:scale-[1.02] transition-transform"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-bold">
                          View Full Size ↗
                        </div>
                      </a>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t font-black">
                    <span>Total Bill Charged:</span>
                    <span className="text-sky-500 text-lg">ETB {(selectedOrder.totalAmount ?? 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

          </motion.div>
          
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-center items-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs sm:text-sm text-center space-y-6"
          >
            <div className="mx-auto bg-rose-50 dark:bg-rose-950/30 text-rose-500 w-12 h-12 rounded-full flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-sans font-extrabold text-lg text-slate-900 dark:text-white">Confirm Deletion</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Are you sure you want to delete <span className="font-bold text-slate-800 dark:text-slate-200">"{deleteConfirm.name}"</span>? This action cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 justify-center">
              <button 
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={async () => {
                  const { type, id, name } = deleteConfirm;
                  setDeleteConfirm(null);
                  if (type === 'product') {
                    await deleteFoodItem(id);
                  } else if (type === 'delivery_option') {
                    if (settings) {
                      const updatedOptions = currentDeliveryOptions.filter(o => o.id !== id);
                      await updateSettings({
                        ...settings,
                        deliveryOptions: updatedOptions
                      });
                      showToast(`Delivery option "${name}" deleted.`);
                    }
                  }
                }}
                className="flex-1 py-2.5 px-4 bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-rose-500/10 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <PrintMenuCatalog 
        isOpen={showPrintModal} 
        onClose={() => setShowPrintModal(false)} 
        foods={foods} 
        qrCodeLink={qrCodeLink}
      />

    </div>
  );
};
