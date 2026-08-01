import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FoodItem, CartItem, Order, Reservation, User, Review, GalleryItem,
  Category, InventoryItem, Promotion, ActivityLog, RestaurantSettings,
  RawMaterial, RawMaterialCategory, Store, Supplier, CustomerERP, 
  StockInVoucher, StoreTransferVoucher, PaymentTransaction, 
  DamageVoucher, StaffFood, StoreRequest, Recipe, BinCardEntry
} from '../types';
import { 
  INITIAL_FOOD_ITEMS, INITIAL_ORDERS, INITIAL_RESERVATIONS, 
  INITIAL_REVIEWS, INITIAL_GALLERY, FOOD_CATEGORIES 
} from '../data';

interface AppContextType {
  // Existing States
  foods: FoodItem[];
  cart: CartItem[];
  wishlist: string[]; // array of foodIds
  orders: Order[];
  reservations: Reservation[];
  reviews: Review[];
  gallery: GalleryItem[];
  currentUser: User | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  darkMode: boolean;

  // New Enterprise Admin States
  categories: Category[];
  staff: User[];
  customers: User[];
  inventory: InventoryItem[];
  promotions: Promotion[];
  settings: RestaurantSettings | null;
  logs: ActivityLog[];
  dashboardStats: any;
  dashboardAnalytics: any;
  loading: boolean;
  
  // Existing Actions
  addToCart: (food: FoodItem, quantity?: number, customInstructions?: string) => void;
  removeFromCart: (foodId: string, customInstructions?: string) => void;
  updateCartQuantity: (foodId: string, quantity: number, customInstructions?: string) => void;
  updateCartItemInstructions: (foodId: string, instructions: string, currentInstructions?: string) => void;
  clearCart: () => void;
  toggleWishlist: (foodId: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => Promise<Order>;
  addReservation: (reservation: Omit<Reservation, 'id' | 'status'>) => Promise<Reservation>;
  loginUser: (email: string, password?: string) => Promise<boolean>;
  registerUser: (name: string, email: string, phone: string, password?: string) => Promise<boolean>;
  logoutUser: () => void;
  toggleDarkMode: () => void;
  addReview: (review: Omit<Review, 'id'>) => Promise<Review>;
  
  // Admin Actions
  addFoodItem: (food: Omit<FoodItem, 'id'>) => Promise<void>;
  updateFoodItem: (food: FoodItem) => Promise<void>;
  deleteFoodItem: (foodId: string) => Promise<void>;
  duplicateFoodItem: (foodId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status'], timelineNote?: string) => Promise<void>;
  updateOrderFields: (orderId: string, updates: Partial<Order>, timelineNote?: string) => Promise<void>;
  updateReservationStatus: (resId: string, status: Reservation['status'], updates?: Partial<Reservation>) => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  deleteGalleryItem: (id: string) => void;

  // Extended Enterprise Admin Actions
  addCategory: (cat: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (cat: Category) => Promise<void>;
  deleteCategory: (catId: string) => Promise<void>;
  addStaff: (staff: Omit<User, 'id'>) => Promise<void>;
  updateStaff: (staff: User) => Promise<void>;
  deleteStaff: (staffId: string) => Promise<void>;
  logStaffAttendance: (
    staffId: string, 
    statusOrPayload: 'Present' | 'Absent' | 'Late' | 'Rest Day' | 'In Duty' | 'Half Day' | {
      status?: 'Present' | 'Absent' | 'Late' | 'Rest Day' | 'In Duty' | 'Half Day';
      date?: string;
      clockInTime?: string;
      clockOutTime?: string;
      hoursWorked?: number;
      note?: string;
    }
  ) => Promise<void>;
  updateCustomer: (customer: User) => Promise<void>;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
  logInventoryTransaction: (itemId: string, quantity: number, cost: number, supplier?: string) => Promise<void>;
  addPromotion: (promo: Omit<Promotion, 'id'>) => Promise<void>;
  updatePromotion: (promo: Promotion) => Promise<void>;
  deletePromotion: (promoId: string) => Promise<void>;
  updateSettings: (settings: RestaurantSettings) => Promise<void>;
  refreshStats: () => Promise<void>;
  backupSystem: () => Promise<boolean>;
  restoreSystem: () => Promise<boolean>;

  // Enterprise ERP States
  rawMaterials: RawMaterial[];
  rawMaterialCategories: RawMaterialCategory[];
  stores: Store[];
  suppliers: Supplier[];
  customersERP: CustomerERP[];
  stockIns: StockInVoucher[];
  storeTransfers: StoreTransferVoucher[];
  paymentTransactions: PaymentTransaction[];
  damageVouchers: DamageVoucher[];
  staffFoods: StaffFood[];
  storeRequests: StoreRequest[];
  binCardEntries: BinCardEntry[];

  // Enterprise ERP Actions
  addRawMaterial: (item: Omit<RawMaterial, 'id'>) => Promise<void>;
  updateRawMaterial: (item: RawMaterial) => Promise<void>;
  deleteRawMaterial: (id: string) => Promise<void>;
  addRawMaterialCategory: (cat: Omit<RawMaterialCategory, 'id'>) => Promise<void>;
  deleteRawMaterialCategory: (id: string) => Promise<void>;
  addStore: (store: Omit<Store, 'id'>) => Promise<void>;
  deleteStore: (id: string) => Promise<void>;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Promise<void>;
  deleteSupplier: (id: string) => Promise<void>;
  addCustomerERP: (cust: Omit<CustomerERP, 'id'>) => Promise<void>;
  addStockIn: (stockIn: Omit<StockInVoucher, 'id'>) => Promise<void>;
  addStoreTransfer: (transfer: Omit<StoreTransferVoucher, 'id'>) => Promise<void>;
  approveStoreTransfer: (id: string, status: 'Approved' | 'Rejected', managerName: string) => Promise<void>;
  addPaymentTransaction: (tx: Omit<PaymentTransaction, 'id'>) => Promise<void>;
  addDamageVoucher: (voucher: Omit<DamageVoucher, 'id'>) => Promise<void>;
  addStaffFood: (food: Omit<StaffFood, 'id'>) => Promise<void>;
  addStoreRequest: (request: Omit<StoreRequest, 'id'>) => Promise<void>;
  approveStoreRequest: (id: string, status: 'Approved' | 'Rejected') => Promise<void>;
  resetERPData: (password: string) => Promise<boolean>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Base state managers
  const [foods, setFoods] = useState<FoodItem[]>(INITIAL_FOOD_ITEMS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('careland_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('careland_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('careland_user');
    return saved ? JSON.parse(saved) : {
      id: 'usr-853',
      name: 'Meymuna Mohammed',
      email: 'meymunamohammed853@gmail.com',
      phone: '+1 (555) 333-4444',
      address: 'Suite 404, Tech Park Highrise, London',
      role: 'admin' // Enable admin by default for the Meymuna Mohammed login experience
    };
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('careland_dark');
    return saved ? saved === 'true' : false;
  });

  // Enterprise Admin States
  const [categories, setCategories] = useState<Category[]>([]);
  const [staff, setStaff] = useState<User[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [dashboardAnalytics, setDashboardAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Enterprise ERP States
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [rawMaterialCategories, setRawMaterialCategories] = useState<RawMaterialCategory[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customersERP, setCustomersERP] = useState<CustomerERP[]>([]);
  const [stockIns, setStockIns] = useState<StockInVoucher[]>([]);
  const [storeTransfers, setStoreTransfers] = useState<StoreTransferVoucher[]>([]);
  const [paymentTransactions, setPaymentTransactions] = useState<PaymentTransaction[]>([]);
  const [damageVouchers, setDamageVouchers] = useState<DamageVoucher[]>([]);
  const [staffFoods, setStaffFoods] = useState<StaffFood[]>([]);
  const [storeRequests, setStoreRequests] = useState<StoreRequest[]>([]);
  const [binCardEntries, setBinCardEntries] = useState<BinCardEntry[]>([]);

  // Sync basic storage
  useEffect(() => {
    localStorage.setItem('careland_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('careland_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('careland_user', currentUser ? JSON.stringify(currentUser) : '');
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('careland_dark', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch all administrative data from express backend on load
  const loadBackendData = async () => {
    try {
      setLoading(true);
      const [
        foodsRes, catsRes, ordersRes, resRes, staffRes, custRes, invRes, promoRes, setRes, statsRes, analRes, logsRes, reviewsRes, galleryRes,
        rawMatsRes, rawCatsRes, storesRes, supsRes, custsErpRes, stockInsRes, transfersRes, payTxRes, damagesRes, staffMRes, reqsRes, binRes
      ] = await Promise.all([
        axios.get('/api/products').catch(() => ({ data: INITIAL_FOOD_ITEMS })),
        axios.get('/api/categories').catch(() => ({ data: [] })),
        axios.get('/api/orders').catch(() => ({ data: INITIAL_ORDERS })),
        axios.get('/api/reservations').catch(() => ({ data: INITIAL_RESERVATIONS })),
        axios.get('/api/staff').catch(() => ({ data: [] })),
        axios.get('/api/customers').catch(() => ({ data: [] })),
        axios.get('/api/inventory').catch(() => ({ data: [] })),
        axios.get('/api/promotions').catch(() => ({ data: [] })),
        axios.get('/api/settings').catch(() => ({ data: null })),
        axios.get('/api/dashboard/stats').catch(() => ({ data: null })),
        axios.get('/api/dashboard/analytics').catch(() => ({ data: null })),
        axios.get('/api/logs').catch(() => ({ data: [] })),
        axios.get('/api/reviews').catch(() => ({ data: INITIAL_REVIEWS })),
        axios.get('/api/gallery').catch(() => ({ data: INITIAL_GALLERY })),
        
        // ERP Endpoints
        axios.get('/api/erp/raw-materials').catch(() => ({ data: [] })),
        axios.get('/api/erp/raw-material-categories').catch(() => ({ data: [] })),
        axios.get('/api/erp/stores').catch(() => ({ data: [] })),
        axios.get('/api/erp/suppliers').catch(() => ({ data: [] })),
        axios.get('/api/erp/customers').catch(() => ({ data: [] })),
        axios.get('/api/erp/stock-ins').catch(() => ({ data: [] })),
        axios.get('/api/erp/store-transfers').catch(() => ({ data: [] })),
        axios.get('/api/erp/payment-transactions').catch(() => ({ data: [] })),
        axios.get('/api/erp/damage-vouchers').catch(() => ({ data: [] })),
        axios.get('/api/erp/staff-foods').catch(() => ({ data: [] })),
        axios.get('/api/erp/store-requests').catch(() => ({ data: [] })),
        axios.get('/api/erp/bin-cards').catch(() => ({ data: [] }))
      ]);

      setFoods(foodsRes.data);
      setCategories(catsRes.data);
      setOrders(ordersRes.data);
      setReservations(resRes.data);
      setStaff(staffRes.data);
      setCustomers(custRes.data);
      setInventory(invRes.data);
      setPromotions(promoRes.data);
      setSettings(setRes.data);
      setDashboardStats(statsRes.data);
      setDashboardAnalytics(analRes.data);
      setLogs(logsRes.data);
      setReviews(reviewsRes.data);
      setGallery(galleryRes.data);

      // ERP State setters
      setRawMaterials(rawMatsRes.data);
      setRawMaterialCategories(rawCatsRes.data);
      setStores(storesRes.data);
      setSuppliers(supsRes.data);
      setCustomersERP(custsErpRes.data);
      setStockIns(stockInsRes.data);
      setStoreTransfers(transfersRes.data);
      setPaymentTransactions(payTxRes.data);
      setDamageVouchers(damagesRes.data);
      setStaffFoods(staffMRes.data);
      setStoreRequests(reqsRes.data);
      setBinCardEntries(binRes.data);
    } catch (err) {
      console.error('Failed to load administrative backend, using initial states:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackendData();
  }, []);

  const refreshStats = async () => {
    try {
      const [statsRes, analRes, logsRes, ordersRes, resRes, custRes] = await Promise.all([
        axios.get('/api/dashboard/stats'),
        axios.get('/api/dashboard/analytics'),
        axios.get('/api/logs'),
        axios.get('/api/orders'),
        axios.get('/api/reservations'),
        axios.get('/api/customers').catch(() => ({ data: [] }))
      ]);
      setDashboardStats(statsRes.data);
      setDashboardAnalytics(analRes.data);
      setLogs(logsRes.data);
      setOrders(ordersRes.data);
      setReservations(resRes.data);
      setCustomers(custRes.data);
    } catch (err) {
      console.warn('Could not refresh stats from server:', err);
    }
  };

  // Core Actions
  const addToCart = (food: FoodItem, quantity: number = 1, customInstructions: string = '') => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.food.id === food.id && (item.customInstructions || '') === customInstructions
      );
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingIndex].quantity += quantity;
        return newCart;
      }
      return [...prevCart, { food, quantity, customInstructions }];
    });
  };

  const removeFromCart = (foodId: string, customInstructions?: string) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) =>
          !(
            item.food.id === foodId &&
            (customInstructions === undefined || (item.customInstructions || '') === customInstructions)
          )
      )
    );
  };

  const updateCartQuantity = (foodId: string, quantity: number, customInstructions?: string) => {
    if (quantity <= 0) {
      removeFromCart(foodId, customInstructions);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.food.id === foodId &&
        (customInstructions === undefined || (item.customInstructions || '') === customInstructions)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const updateCartItemInstructions = (foodId: string, instructions: string, currentInstructions: string = '') => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.food.id === foodId && (item.customInstructions || '') === currentInstructions
          ? { ...item, customInstructions: instructions }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (foodId: string) => {
    setWishlist((prev) =>
      prev.includes(foodId) ? prev.filter((id) => id !== foodId) : [...prev, foodId]
    );
  };

  // REST-backed additions
  const addOrder = async (orderData: Omit<Order, 'id' | 'date' | 'status'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `ord-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Pending',
    };
    
    // Optimistic UI Update
    setOrders((prev) => [newOrder, ...prev]);
    try {
      await axios.post('/api/orders', newOrder);
      refreshStats();
    } catch (err) {
      console.warn('Could not post order to backend:', err);
    }
    return newOrder;
  };

  const addReservation = async (reservationData: Omit<Reservation, 'id' | 'status'>) => {
    const newReservation: Reservation = {
      ...reservationData,
      id: `res-${Math.floor(100 + Math.random() * 900)}`,
      status: 'Pending',
    };

    setReservations((prev) => [newReservation, ...prev]);
    try {
      await axios.post('/api/reservations', newReservation);
      refreshStats();
    } catch (err) {
      console.warn('Could not post reservation to backend:', err);
    }
    return newReservation;
  };

  const loginUser = async (email: string, password?: string): Promise<boolean> => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      if (response.data.success) {
        setCurrentUser(response.data.user);
        localStorage.setItem('careland_user', JSON.stringify(response.data.user));
        return true;
      }
      return false;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Login failed. Please check credentials.';
      console.warn('Authentication failed:', msg);
      throw new Error(msg);
    }
  };

  const registerUser = async (name: string, email: string, phone: string, password?: string): Promise<boolean> => {
    try {
      const response = await axios.post('/api/auth/login', { name, email, phone, password });
      if (response.data.success) {
        setCurrentUser(response.data.user);
        localStorage.setItem('careland_user', JSON.stringify(response.data.user));
        return true;
      }
      return false;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Registration failed.';
      console.warn('Registration failed:', msg);
      throw new Error(msg);
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setCart([]);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  // REST Menu Management
  const addFoodItem = async (food: Omit<FoodItem, 'id'>) => {
    const id = `food-${Math.floor(100 + Math.random() * 900)}`;
    const newItem: FoodItem = { ...food, id };

    setFoods((prev) => [newItem, ...prev]);
    try {
      const response = await axios.post('/api/products', newItem);
      const savedItem = response.data;
      // Replace the optimistic item with the server's processed item (containing secure_url and public_id)
      setFoods((prev) => prev.map((item) => (item.id === id ? savedItem : item)));
      refreshStats();
    } catch (err) {
      console.warn('Backend update failed:', err);
      // Revert optimistic update on failure
      setFoods((prev) => prev.filter((item) => item.id !== id));
      throw err;
    }
  };

  const updateFoodItem = async (updatedFood: FoodItem) => {
    let originalFoods: FoodItem[] = [];
    setFoods((prev) => {
      originalFoods = prev;
      return prev.map((item) => (item.id === updatedFood.id ? updatedFood : item));
    });
    try {
      const response = await axios.put(`/api/products/${updatedFood.id}`, updatedFood);
      const savedItem = response.data;
      // Replace with the server's processed item (containing secure_url and public_id)
      setFoods((prev) => prev.map((item) => (item.id === updatedFood.id ? savedItem : item)));
      refreshStats();
    } catch (err) {
      console.warn('Backend update failed:', err);
      if (originalFoods.length > 0) {
        setFoods(originalFoods);
      }
      throw err;
    }
  };

  const deleteFoodItem = async (foodId: string) => {
    let originalFoods: FoodItem[] = [];
    setFoods((prev) => {
      originalFoods = prev;
      return prev.filter((item) => item.id !== foodId);
    });
    try {
      await axios.delete(`/api/products/${foodId}`);
      refreshStats();
    } catch (err) {
      console.warn('Backend update failed:', err);
      if (originalFoods.length > 0) {
        setFoods(originalFoods);
      }
      throw err;
    }
  };

  const duplicateFoodItem = async (foodId: string) => {
    try {
      const res = await axios.post(`/api/products/duplicate/${foodId}`);
      setFoods((prev) => [res.data, ...prev]);
      refreshStats();
    } catch (err) {
      console.warn('Duplication failed:', err);
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status'], timelineNote?: string) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
    try {
      await axios.put(`/api/orders/${orderId}`, { status, timelineNote });
      refreshStats();
    } catch (err) {
      console.warn('Backend order update failed:', err);
    }
  };

  const updateOrderFields = async (orderId: string, updates: Partial<Order>, timelineNote?: string) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, ...updates } : ord))
    );
    try {
      await axios.put(`/api/orders/${orderId}`, { ...updates, timelineNote });
      refreshStats();
    } catch (err) {
      console.warn('Backend order fields update failed:', err);
    }
  };

  const updateReservationStatus = async (resId: string, status: Reservation['status'], updates?: Partial<Reservation>) => {
    setReservations((prev) =>
      prev.map((res) => (res.id === resId ? { ...res, status, ...updates } : res))
    );
    try {
      await axios.put(`/api/reservations/${resId}`, { status, ...updates });
      refreshStats();
    } catch (err) {
      console.warn('Backend reservation update failed:', err);
    }
  };

  // Categories API Actions
  const addCategory = async (cat: Omit<Category, 'id'>) => {
    const id = `cat-${Math.floor(100 + Math.random() * 900)}`;
    const newCat: Category = { ...cat, id };
    setCategories(prev => [...prev, newCat]);
    try {
      await axios.post('/api/categories', newCat);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const updateCategory = async (cat: Category) => {
    setCategories(prev => prev.map(c => c.id === cat.id ? cat : c));
    try {
      await axios.put(`/api/categories/${cat.id}`, cat);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const deleteCategory = async (catId: string) => {
    setCategories(prev => prev.filter(c => c.id !== catId));
    try {
      await axios.delete(`/api/categories/${catId}`);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  // Staff API Actions
  const addStaff = async (staffMember: Omit<User, 'id'>) => {
    const id = `staff-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStaff: User = { ...staffMember, id, attendance: [] };
    setStaff(prev => [...prev, newStaff]);
    try {
      await axios.post('/api/staff', newStaff);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const updateStaff = async (staffMember: User) => {
    setStaff(prev => prev.map(s => s.id === staffMember.id ? staffMember : s));
    try {
      await axios.put(`/api/staff/${staffMember.id}`, staffMember);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const deleteStaff = async (staffId: string) => {
    setStaff(prev => prev.filter(s => s.id !== staffId));
    try {
      await axios.delete(`/api/staff/${staffId}`);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const logStaffAttendance = async (
    staffId: string, 
    statusOrPayload: 'Present' | 'Absent' | 'Late' | 'Rest Day' | 'In Duty' | 'Half Day' | {
      status?: 'Present' | 'Absent' | 'Late' | 'Rest Day' | 'In Duty' | 'Half Day';
      date?: string;
      clockInTime?: string;
      clockOutTime?: string;
      hoursWorked?: number;
      note?: string;
    }
  ) => {
    try {
      const payload = typeof statusOrPayload === 'string' ? { status: statusOrPayload } : statusOrPayload;
      const res = await axios.post(`/api/staff/attendance/${staffId}`, payload);
      setStaff(prev => prev.map(s => s.id === staffId ? res.data : s));
      refreshStats();
    } catch (err) {
      console.warn('Attendance logging error:', err);
    }
  };

  // Customers actions
  const updateCustomer = async (cust: User) => {
    setCustomers(prev => prev.map(c => c.id === cust.id ? cust : c));
    try {
      await axios.put(`/api/customers/${cust.id}`, cust);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  // Inventory API Actions
  const addInventoryItem = async (item: Omit<InventoryItem, 'id'>) => {
    const id = `inv-${Math.floor(1000 + Math.random() * 9000)}`;
    const newItem: InventoryItem = { ...item, id, purchaseHistory: [] };
    setInventory(prev => [...prev, newItem]);
    try {
      await axios.post('/api/inventory', newItem);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const logInventoryTransaction = async (itemId: string, quantity: number, cost: number, supplier?: string) => {
    try {
      const res = await axios.post(`/api/inventory/transaction/${itemId}`, { quantity, cost, supplier });
      setInventory(prev => prev.map(i => i.id === itemId ? res.data : i));
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  // Promotions API Actions
  const addPromotion = async (promo: Omit<Promotion, 'id'>) => {
    const id = `promo-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPromo: Promotion = { ...promo, id };
    setPromotions(prev => [...prev, newPromo]);
    try {
      await axios.post('/api/promotions', newPromo);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const updatePromotion = async (promo: Promotion) => {
    setPromotions(prev => prev.map(p => p.id === promo.id ? promo : p));
    try {
      await axios.put(`/api/promotions/${promo.id}`, promo);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  const deletePromotion = async (promoId: string) => {
    setPromotions(prev => prev.filter(p => p.id !== promoId));
    try {
      await axios.delete(`/api/promotions/${promoId}`);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  // General Settings API Actions
  const updateSettings = async (newSettings: RestaurantSettings) => {
    setSettings(newSettings);
    try {
      await axios.put('/api/settings', newSettings);
      refreshStats();
    } catch (err) {
      console.warn(err);
    }
  };

  // System backup and restore Actions
  const backupSystem = async () => {
    try {
      await axios.post('/api/system/backup');
      refreshStats();
      return true;
    } catch (err) {
      return false;
    }
  };

  const restoreSystem = async () => {
    try {
      await axios.post('/api/system/restore');
      loadBackendData();
      return true;
    } catch (err) {
      return false;
    }
  };

  const addReview = async (reviewData: Omit<Review, 'id'>) => {
    const id = `r-${Math.floor(100 + Math.random() * 900)}`;
    const newReview: Review = { ...reviewData, id };
    setReviews(prev => [newReview, ...prev]);
    try {
      await axios.post('/api/reviews', newReview);
    } catch (err) {
      console.warn('Backend update failed:', err);
    }
    return newReview;
  };

  const addGalleryItem = async (item: Omit<GalleryItem, 'id'>) => {
    try {
      const newItem = {
        ...item,
        id: `gal-${Math.floor(100 + Math.random() * 900)}`
      };
      const res = await axios.post('/api/gallery', newItem);
      setGallery((prev) => [res.data, ...prev]);
    } catch (err) {
      console.warn('Failed to add gallery item on backend:', err);
      const newItem: GalleryItem = {
        ...item,
        id: `gal-${Math.floor(100 + Math.random() * 900)}`,
      };
      setGallery((prev) => [newItem, ...prev]);
    }
  };

  const deleteGalleryItem = async (id: string) => {
    try {
      await axios.delete(`/api/gallery/${id}`);
      setGallery((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.warn('Failed to delete gallery item on backend:', err);
      setGallery((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // ============================================================================
  // ENTERPRISE ERP SUITE CLIENT ACTIONS
  // ============================================================================

  const addRawMaterial = async (itemData: Omit<RawMaterial, 'id'>) => {
    const id = `rm-${Math.floor(1000 + Math.random() * 9000)}`;
    const newItem: RawMaterial = { ...itemData, id };
    setRawMaterials(prev => [...prev, newItem]);
    try {
      await axios.post('/api/erp/raw-materials', newItem);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to add raw material:', err);
    }
  };

  const updateRawMaterial = async (item: RawMaterial) => {
    setRawMaterials(prev => prev.map(m => m.id === item.id ? item : m));
    try {
      await axios.put(`/api/erp/raw-materials/${item.id}`, item);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to update raw material:', err);
    }
  };

  const deleteRawMaterial = async (id: string) => {
    setRawMaterials(prev => prev.filter(m => m.id !== id));
    try {
      await axios.delete(`/api/erp/raw-materials/${id}`);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to delete raw material:', err);
    }
  };

  const addRawMaterialCategory = async (catData: Omit<RawMaterialCategory, 'id'>) => {
    const id = `rmcat-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCat: RawMaterialCategory = { ...catData, id };
    setRawMaterialCategories(prev => [...prev, newCat]);
    try {
      await axios.post('/api/erp/raw-material-categories', newCat);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to add raw material category:', err);
    }
  };

  const deleteRawMaterialCategory = async (id: string) => {
    setRawMaterialCategories(prev => prev.filter(c => c.id !== id));
    try {
      await axios.delete(`/api/erp/raw-material-categories/${id}`);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to delete raw material category:', err);
    }
  };

  const addStore = async (storeData: Omit<Store, 'id'>) => {
    const id = `st-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStore: Store = { ...storeData, id };
    setStores(prev => [...prev, newStore]);
    try {
      await axios.post('/api/erp/stores', newStore);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to add store:', err);
    }
  };

  const deleteStore = async (id: string) => {
    setStores(prev => prev.filter(s => s.id !== id));
    try {
      await axios.delete(`/api/erp/stores/${id}`);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to delete store:', err);
    }
  };

  const addSupplier = async (supplierData: Omit<Supplier, 'id'>) => {
    const id = `sup-${Math.floor(1000 + Math.random() * 9000)}`;
    const newSupplier: Supplier = { ...supplierData, id };
    setSuppliers(prev => [...prev, newSupplier]);
    try {
      await axios.post('/api/erp/suppliers', newSupplier);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to add supplier:', err);
    }
  };

  const deleteSupplier = async (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
    try {
      await axios.delete(`/api/erp/suppliers/${id}`);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to delete supplier:', err);
    }
  };

  const addCustomerERP = async (custData: Omit<CustomerERP, 'id'>) => {
    const id = `cust-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCust: CustomerERP = { ...custData, id };
    setCustomersERP(prev => [...prev, newCust]);
    try {
      await axios.post('/api/erp/customers', newCust);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to add customer ERP:', err);
    }
  };

  const addStockIn = async (stockInData: Omit<StockInVoucher, 'id'>) => {
    const id = `stkin-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStockIn: StockInVoucher = { ...stockInData, id };
    setStockIns(prev => [newStockIn, ...prev]);
    try {
      await axios.post('/api/erp/stock-ins', newStockIn);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to log Stock In voucher:', err);
    }
  };

  const addStoreTransfer = async (transferData: Omit<StoreTransferVoucher, 'id'>) => {
    const id = `trans-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTransfer: StoreTransferVoucher = { ...transferData, id };
    setStoreTransfers(prev => [newTransfer, ...prev]);
    try {
      await axios.post('/api/erp/store-transfers', newTransfer);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to log store transfer:', err);
    }
  };

  const approveStoreTransfer = async (id: string, status: 'Approved' | 'Rejected', managerName: string) => {
    const transfer = storeTransfers.find(t => t.id === id);
    if (transfer) {
      const updated = {
        ...transfer,
        status,
        approvedBy: managerName,
        approvedDate: new Date().toISOString().replace('T', ' ').substring(0, 16)
      };
      setStoreTransfers(prev => prev.map(t => t.id === id ? updated : t));
      try {
        await axios.post('/api/erp/store-transfers', updated);
        loadBackendData();
      } catch (err) {
        console.warn('ERP: failed to approve transfer:', err);
      }
    }
  };

  const addPaymentTransaction = async (txData: Omit<PaymentTransaction, 'id'>) => {
    const id = `tx-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTx: PaymentTransaction = { ...txData, id };
    setPaymentTransactions(prev => [newTx, ...prev]);
    try {
      await axios.post('/api/erp/payment-transactions', newTx);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to log payment transaction:', err);
    }
  };

  const addDamageVoucher = async (voucherData: Omit<DamageVoucher, 'id'>) => {
    const id = `dmg-${Math.floor(1000 + Math.random() * 9000)}`;
    const newVoucher: DamageVoucher = { ...voucherData, id };
    setDamageVouchers(prev => [newVoucher, ...prev]);
    try {
      await axios.post('/api/erp/damage-vouchers', newVoucher);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to log damage voucher:', err);
    }
  };

  const addStaffFood = async (foodData: Omit<StaffFood, 'id'>) => {
    const id = `stfm-${Math.floor(1000 + Math.random() * 9000)}`;
    const newFood: StaffFood = { ...foodData, id };
    setStaffFoods(prev => [newFood, ...prev]);
    try {
      await axios.post('/api/erp/staff-foods', newFood);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to log staff food:', err);
    }
  };

  const addStoreRequest = async (requestData: Omit<StoreRequest, 'id'>) => {
    const id = `req-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReq: StoreRequest = { ...requestData, id };
    setStoreRequests(prev => [newReq, ...prev]);
    try {
      await axios.post('/api/erp/store-requests', newReq);
      loadBackendData();
    } catch (err) {
      console.warn('ERP: failed to create store request:', err);
    }
  };

  const approveStoreRequest = async (id: string, status: 'Approved' | 'Rejected') => {
    const req = storeRequests.find(r => r.id === id);
    if (req) {
      const updated = { ...req, status };
      setStoreRequests(prev => prev.map(r => r.id === id ? updated : r));
      try {
        await axios.post('/api/erp/store-requests', updated);
        loadBackendData();
      } catch (err) {
        console.warn('ERP: failed to approve store request:', err);
      }
    }
  };

  const resetERPData = async (password: string): Promise<boolean> => {
    try {
      const res = await axios.post('/api/erp/system/reset', { password });
      if (res.data.success) {
        loadBackendData();
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        foods,
        cart,
        wishlist,
        orders,
        reservations,
        reviews,
        gallery,
        currentUser,
        setCurrentUser,
        darkMode,

        // Extended States
        categories,
        staff,
        customers,
        inventory,
        promotions,
        settings,
        logs,
        dashboardStats,
        dashboardAnalytics,
        loading,

        // Enterprise ERP States
        rawMaterials,
        rawMaterialCategories,
        stores,
        suppliers,
        customersERP,
        stockIns,
        storeTransfers,
        paymentTransactions,
        damageVouchers,
        staffFoods,
        storeRequests,
        binCardEntries,

        addToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartItemInstructions,
        clearCart,
        toggleWishlist,
        addOrder,
        addReservation,
        loginUser,
        registerUser,
        logoutUser,
        toggleDarkMode,
        addReview,
        
        // Admin Actions
        addFoodItem,
        updateFoodItem,
        deleteFoodItem,
        duplicateFoodItem,
        updateOrderStatus,
        updateOrderFields,
        updateReservationStatus,
        addGalleryItem,
        deleteGalleryItem,

        // New Admin API Actions
        addCategory,
        updateCategory,
        deleteCategory,
        addStaff,
        updateStaff,
        deleteStaff,
        logStaffAttendance,
        updateCustomer,
        addInventoryItem,
        logInventoryTransaction,
        addPromotion,
        updatePromotion,
        deletePromotion,
        updateSettings,
        refreshStats,
        backupSystem,
        restoreSystem,

        // Enterprise ERP Actions
        addRawMaterial,
        updateRawMaterial,
        deleteRawMaterial,
        addRawMaterialCategory,
        deleteRawMaterialCategory,
        addStore,
        deleteStore,
        addSupplier,
        deleteSupplier,
        addCustomerERP,
        addStockIn,
        addStoreTransfer,
        approveStoreTransfer,
        addPaymentTransaction,
        addDamageVoucher,
        addStaffFood,
        addStoreRequest,
        approveStoreRequest,
        resetERPData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
