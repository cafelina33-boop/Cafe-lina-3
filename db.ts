import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { 
  getAuth as getClientAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { uploadImage, deleteImage, uploadImageDetailed, deleteImageByPublicId } from './cloudinaryService.js';
import { 
  FoodItem, Category, Order, Reservation, User, InventoryItem, Promotion, 
  ActivityLog, RestaurantSettings, Review, GalleryItem,
  RawMaterial, RawMaterialCategory, Store, Supplier, CustomerERP, 
  StockInVoucher, StoreTransferVoucher, PaymentTransaction, 
  DamageVoucher, StaffFood, StoreRequest, Recipe, BinCardEntry 
} from '../src/types';

// Lazy-initialize Firebase Client SDK on server-side using environment variables with default workspace fallbacks
let dbInstance: any = null;
let authInstance: any = null;

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyC7giG8KernwVLfyAwUHo51PHJITB5iOck",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "praxis-energy-l5xj8.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "praxis-energy-l5xj8",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "praxis-energy-l5xj8.firebasestorage.app",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "163295383821",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:163295383821:web:4fcc57b5a66ad89117e044"
};

function getFirestoreDb() {
  if (!dbInstance) {
    try {
      let app;
      if (getApps().length === 0) {
        app = initializeApp(firebaseConfig);
      } else {
        app = getApp();
      }
      // Target the dedicated custom database using the Web API Key which bypasses IAM limits through firestore.rules
      dbInstance = getFirestore(app, "ai-studio-carelanddigitalr-fb56c914-b864-419a-9866-cfd78a8b69c1");
      console.log('Firebase Client SDK initialized on server successfully.');
    } catch (err) {
      console.error('Failed to initialize Firebase Client SDK on server, using local fallback:', err);
      dbInstance = 'fallback';
    }
  }
  return dbInstance;
}

function getFirebaseAuth() {
  if (!authInstance) {
    try {
      getFirestoreDb(); // Ensure app initialized
      const app = getApp();
      authInstance = getClientAuth(app);
      console.log('Firebase Auth initialized successfully.');
    } catch (err) {
      console.error('Failed to initialize Firebase Auth:', err);
    }
  }
  return authInstance;
}

// In-Memory Fallback Stores (Seeded with standard Care Land defaults)
let localFoods: FoodItem[] = [
  {
    id: 'b1',
    name: 'Smashed Avocado Toast',
    description: 'Freshly smashed Haas avocado on organic sourdough toast, topped with cherry tomatoes, feta cheese, pumpkin seeds, and a poached egg.',
    price: 14.50,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=600',
    calories: 450,
    prepTime: '10 mins',
    available: true,
    rating: 4.8,
    featured: true,
    ingredients: ['Sourdough', 'Avocado', 'Cherry Tomato', 'Feta Cheese', 'Egg'],
    stockQuantity: 45
  },
  {
    id: 'b2',
    name: 'Classic Eggs Benedict',
    description: 'Two poached eggs, smoked English ham on toasted muffins, draped with house-made lemon hollandaise.',
    price: 16.00,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&q=80&w=600',
    calories: 620,
    prepTime: '12 mins',
    available: true,
    rating: 4.9,
    isSpecial: true,
    todaysSpecial: true,
    ingredients: ['Muffin', 'Egg', 'Ham', 'Hollandaise sauce'],
    stockQuantity: 30
  },
  {
    id: 'l1',
    name: 'Care Land Signature Burger',
    description: 'Prime Angus beef patty, melted cheddar cheese, caramelized onions, heirloom tomato, arugula, and secret sauce on a brioche bun.',
    price: 18.50,
    category: 'Lunch',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600',
    calories: 850,
    prepTime: '15 mins',
    available: true,
    rating: 4.9,
    featured: true,
    ingredients: ['Angus beef', 'Brioche bun', 'Cheddar cheese', 'Tomato', 'Arugula'],
    stockQuantity: 55
  },
  {
    id: 'd1',
    name: 'Premium Ribeye Steak',
    description: '12oz USDA Prime dry-aged ribeye, pan-seared with garlic-herb butter, truffle mashed potatoes and asparagus.',
    price: 38.00,
    category: 'Dinner',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600',
    calories: 980,
    prepTime: '20 mins',
    available: true,
    rating: 4.9,
    featured: true,
    ingredients: ['Ribeye beef', 'Garlic', 'Truffle mashed potatoes', 'Asparagus'],
    stockQuantity: 18
  }
];

let localCategories: Category[] = [
  { id: 'cat1', name: 'Breakfast', description: 'Fresh morning meals', icon: '🥞', displayOrder: 1, enabled: true },
  { id: 'cat2', name: 'Lunch', description: 'Satiating afternoon bites', icon: '🍔', displayOrder: 2, enabled: true },
  { id: 'cat3', name: 'Dinner', description: 'Gourmet evening cuisine', icon: '🥩', displayOrder: 3, enabled: true },
  { id: 'cat4', name: 'Desserts', description: 'Sweet culinary notes', icon: '🍰', displayOrder: 4, enabled: true },
  { id: 'cat5', name: 'Drinks', description: 'Artisanal cocktails & juices', icon: '🍷', displayOrder: 5, enabled: true }
];

let localOrders: Order[] = [
  {
    id: 'ord-394',
    customerName: 'Meymuna Mohammed',
    customerEmail: 'meymunamohammed853@gmail.com',
    items: [{ food: localFoods[0], quantity: 2 }],
    totalAmount: 29.00,
    paymentMethod: 'Bank Transfer / Slip',
    status: 'Pending',
    date: '2026-07-11 11:32',
    address: 'Suite 404, Tech Park Highrise, London',
    phone: '+1 (555) 333-4444',
    timeline: [{ status: 'Placed', timestamp: '2026-07-11 11:32', note: 'Order created via checkout' }]
  },
  {
    id: 'ord-102',
    customerName: 'Abebe Bekele',
    customerEmail: 'abebe@example.com',
    items: [{ food: localFoods[2], quantity: 1 }],
    totalAmount: 18.50,
    paymentMethod: 'Cash on Delivery',
    status: 'Preparing',
    date: '2026-07-11 10:15',
    address: 'Bole Medhanialem, Addis Ababa',
    phone: '+251 911 223344',
    timeline: [
      { status: 'Placed', timestamp: '2026-07-11 10:15' },
      { status: 'Accepted', timestamp: '2026-07-11 10:20', note: 'Confirmed by kitchen chef' }
    ]
  }
];

let localReservations: Reservation[] = [
  {
    id: 'res-822',
    name: 'Hilina Alene',
    email: 'hilina@example.com',
    phone: '0912345678',
    date: '2026-07-12',
    time: '07:30',
    guests: 4,
    status: 'Pending',
    specialRequests: 'Window side seat if possible.'
  },
  {
    id: 'res-910',
    name: 'Samuel Tesfaye',
    email: 'samuel@example.com',
    phone: '0911223344',
    date: '2026-07-13',
    time: '20:00',
    guests: 2,
    status: 'Confirmed',
    tableId: 'Table 14',
    staffId: 'staff-waiter1'
  }
];

let localUsers: User[] = [
  {
    id: 'usr-admin',
    name: 'Care Land Director',
    email: 'admin@careland.com',
    role: 'admin',
    password: 'careland123',
    department: 'Management',
    salary: 5500,
    performanceScore: 9.8,
    blocked: false
  },
  {
    id: 'staff-mgr1',
    name: 'Meymuna Mohammed (Director)',
    email: 'meymunamohammed853@gmail.com',
    role: 'admin',
    password: 'careland123',
    department: 'Management',
    shift: 'Morning',
    workingHours: '8:00 AM - 5:00 PM',
    salary: 4500,
    performanceScore: 10.0,
    attendance: [{ date: '2026-07-11', status: 'Present' }]
  },
  {
    id: 'staff-mgr2',
    name: 'Abebe Kebede (Manager)',
    email: 'manager@careland.com',
    role: 'manager',
    password: 'careland123',
    department: 'Management',
    shift: 'Morning',
    workingHours: '8:00 AM - 5:00 PM',
    salary: 3500,
    performanceScore: 9.5,
    attendance: [{ date: '2026-07-11', status: 'Present' }]
  },
  {
    id: 'staff-chef1',
    name: 'Chef Marcus Samuelsson',
    email: 'marcus@careland.com',
    role: 'chef',
    password: 'careland123',
    department: 'Kitchen',
    shift: 'Morning',
    workingHours: '7:00 AM - 4:00 PM',
    salary: 3800,
    performanceScore: 9.6,
    attendance: [{ date: '2026-07-11', status: 'Present' }]
  },
  {
    id: 'staff-cashier1',
    name: 'Helen Kebede',
    email: 'helen@careland.com',
    role: 'cashier',
    password: 'careland123',
    department: 'Front of House',
    shift: 'Afternoon',
    workingHours: '2:00 PM - 10:00 PM',
    salary: 2200,
    performanceScore: 9.1,
    attendance: [{ date: '2026-07-11', status: 'Present' }]
  },
  {
    id: 'staff-waiter1',
    name: 'Yonas Alemu',
    email: 'waiter@careland.com',
    role: 'waiter',
    password: 'careland123',
    department: 'Front of House',
    shift: 'Morning',
    workingHours: '8:00 AM - 4:00 PM',
    salary: 1900,
    performanceScore: 9.3,
    attendance: [{ date: '2026-07-11', status: 'Present' }]
  },
  {
    id: 'staff-delivery1',
    name: 'Dawit Mulatu',
    email: 'dawit@careland.com',
    role: 'delivery',
    password: 'careland123',
    department: 'Logistics',
    shift: 'Night',
    workingHours: '5:00 PM - 12:00 AM',
    salary: 1800,
    performanceScore: 9.4,
    attendance: [{ date: '2026-07-11', status: 'Late' }]
  }
];

let localInventory: InventoryItem[] = [
  { id: 'inv1', itemName: 'USDA Angus Beef Ribeye', quantity: 24, minStock: 10, maxStock: 100, supplier: 'Addis Butcher Co.', expiryDate: '2026-07-25', purchaseHistory: [{ date: '2026-07-10', qty: 30, cost: 450, supplier: 'Addis Butcher Co.' }] },
  { id: 'inv2', itemName: 'Fresh Haas Avocados', quantity: 8, minStock: 15, maxStock: 80, supplier: 'Zway Farms', expiryDate: '2026-07-16', purchaseHistory: [{ date: '2026-07-09', qty: 40, cost: 120, supplier: 'Zway Farms' }] },
  { id: 'inv3', itemName: 'Organic Sourdough Loaves', quantity: 3, minStock: 5, maxStock: 30, supplier: 'Bole Bakery', expiryDate: '2026-07-13' },
  { id: 'inv4', itemName: 'Fresh Blueberries', quantity: 18, minStock: 5, maxStock: 50, supplier: 'Debre Zeit Orchards', expiryDate: '2026-07-15' }
];

let localPromotions: Promotion[] = [
  { id: 'p1', type: 'coupon', code: 'CARELAND20', discountAmount: 20, title: 'Summer Feast Discount', description: 'Get 20% off all orders over $30.', active: true, expiry: '2026-08-31' },
  { id: 'p2', type: 'flash_sale', title: 'Avocado Splash Hour', description: 'Avocado toasts 30% off from 3 PM to 5 PM today.', active: true }
];

let localSettings: RestaurantSettings = {
  restaurantName: 'Cafe Lina',
  restaurantEmail: 'hello@cafelina.com',
  phone: '+1 (555) 333-4444',
  address: '101 Cafe Lina Way, London',
  tagline: 'Artisan Coffee & Fine Culinary Craft',
  heroTitle: 'Welcome to Cafe Lina',
  heroSubtitle: 'At Cafe Lina, we pair handcrafted specialty coffees, warm fresh pastries, and gourmet chef-curated plates in an inviting, stylish atmosphere.',
  aboutExcerpt: 'At Cafe Lina, we combine passion for coffee roasting, artisan culinary techniques, and a warm, elegant atmosphere to serve memorable dining experiences.',
  headerNotice: '⚡ Enjoy 15% OFF your first online order with code CAFELINA15!',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  telegramUrl: 'https://t.me',
  tiktokUrl: 'https://tiktok.com',
  taxPercent: 15,
  deliveryFee: 4.99,
  serviceCharge: 10,
  currency: 'ETB',
  businessHours: '7:00 AM - 11:00 PM',
  paymentSettings: {
    cbeAccount: '1000456789123',
    telebirrMobile: '0911223344',
    enableCard: true,
    enablePaypal: true
  },
  deliveryOptions: [
    { id: 'standard', name: 'Standard (መደበኛ ማድረሻ)', fee: 50, desc: 'Takes 30-50 mins. Free over ETB 400', freeThresholdEnabled: true },
    { id: 'express', name: 'Express (ፈጣን ማድረሻ)', fee: 70, desc: 'Hot & Fresh in 15-30 mins direct dispatch' },
    { id: 'bole', name: 'Bole Zone (ቦሌ አካባቢ)', fee: 50, desc: 'Direct delivery in Bole district' },
    { id: 'megenagna', name: 'Megenagna Zone (መገናኛ አካባቢ)', fee: 55, desc: 'Direct delivery in Megenagna district' },
    { id: 'piazza', name: 'Piazza Zone (ፒያሳ አካባቢ)', fee: 60, desc: 'Direct delivery in Piazza / Arada district' }
  ]
};

let localLogs: ActivityLog[] = [
  { id: 'log1', userId: 'usr-admin', userName: 'Care Land Director', action: 'System Setup', timestamp: '2026-07-11 07:10', details: 'Initialized enterprise schema and loaded baseline catalogs.' }
];

let localReviews: Review[] = [
  {
    id: 'r1',
    name: 'Sarah Jenkins',
    role: 'Food Blogger & Critic',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    rating: 5,
    comment: 'Care Land Restaurant represents the absolute pinnacle of premium dining. The Lamb Shank is incredibly tender, and the staff operates with unparalleled grace. An absolute 10/10 dining experience!'
  },
  {
    id: 'r2',
    name: 'Dr. Aaron Chen',
    role: 'Local Patron',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    rating: 5,
    comment: 'The interior glassmorphism design is gorgeous, but the food is the real hero. Their Ceremonial Matcha Latte is perfectly whisked, and the avocado toast is easily the best in town. Highly recommended!'
  },
  {
    id: 'r3',
    name: 'Elena Rostova',
    role: 'Lifestyle Influencer',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    rating: 4,
    comment: 'Stunning ambiance paired with incredibly delicious, presentation-perfect dishes. The Saffron Biryani is an aromatic masterpiece. Perfect for celebration dinners!'
  }
];

let localGallery: GalleryItem[] = [
  { id: 'gal-1', title: 'Our Premium Dining Area', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800', category: 'Interiors' },
  { id: 'gal-2', title: 'Ceremonial Matcha Latte', image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=800', category: 'Dishes' },
  { id: 'gal-3', title: 'VIP Launch Event', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800', category: 'Events' }
];

let localNotifications: any[] = [
  { id: 'notif-1', title: 'Welcome to Care Land', message: 'You have successfully logged into your Care Land enterprise workspace.', timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16), read: false }
];

// Helper to check if using Firestore or Fallback
function isFallback(db: any): boolean {
  return !db || db === 'fallback';
}

// REST database hooks mapped to real Firestore collections

/**
 * PRODUCTS (previously foods)
 */
export async function getFoods(): Promise<FoodItem[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localFoods;
  try {
    const snapshot = await getDocs(collection(db, 'products'));
    if (snapshot.empty) {
      // Seed initial products
      for (const food of localFoods) {
        await setDoc(doc(db, 'products', food.id), food);
      }
      return localFoods;
    }
    const foods: FoodItem[] = [];
    snapshot.forEach((d: any) => foods.push(d.data() as FoodItem));
    return foods;
  } catch (err) {
    console.error('Firestore getFoods failed, using local fallback:', err);
    return localFoods;
  }
}

export async function saveFood(food: FoodItem): Promise<void> {
  const db = getFirestoreDb();
  const isFallbackMode = isFallback(db);

  let oldImage: string | undefined;
  let oldPublicId: string | undefined;

  // Retrieve existing product details to determine if we need to clean up old images
  if (isFallbackMode) {
    const existing = localFoods.find(f => f.id === food.id);
    if (existing) {
      oldImage = existing.image;
      oldPublicId = existing.cloudinaryPublicId;
    }
  } else {
    try {
      const oldDoc = await getDoc(doc(db, 'products', food.id));
      if (oldDoc.exists()) {
        const oldData = oldDoc.data();
        oldImage = oldData.image;
        oldPublicId = oldData.cloudinaryPublicId;
      }
    } catch (e) {
      // ignore
    }
  }

  // If a new base64 image has been selected, upload to Cloudinary and clean up old media
  if (food.image && food.image.startsWith('data:image/')) {
    try {
      // Performs automatic MIME type & file size validation, returning secure_url & public_id
      const uploadResult = await uploadImageDetailed(food.image, 'careland-products');
      food.image = uploadResult.secure_url;
      food.cloudinarySecureUrl = uploadResult.secure_url;
      food.cloudinaryPublicId = uploadResult.public_id;

      // Delete old Cloudinary image if it exists and has been replaced
      if (oldPublicId) {
        await deleteImageByPublicId(oldPublicId);
      } else if (oldImage && oldImage !== uploadResult.secure_url && oldImage.includes('cloudinary.com')) {
        await deleteImage(oldImage);
      }
    } catch (err: any) {
      console.error('Cloudinary upload failed for product image:', err);
      throw err; // Bubble error up to server router for user display
    }
  } else {
    // If the image is not a base64 string, retain any existing Cloudinary attributes
    if (oldPublicId && !food.cloudinaryPublicId) {
      food.cloudinaryPublicId = oldPublicId;
    }
    if (oldImage && !food.cloudinarySecureUrl && oldImage.includes('cloudinary.com')) {
      food.cloudinarySecureUrl = oldImage;
    }
  }

  if (isFallbackMode) {
    const idx = localFoods.findIndex(f => f.id === food.id);
    if (idx > -1) localFoods[idx] = food;
    else localFoods.push(food);
    return;
  }

  await setDoc(doc(db, 'products', food.id), food, { merge: true });
}

export async function deleteFood(id: string): Promise<void> {
  const db = getFirestoreDb();
  const isFallbackMode = isFallback(db);

  let oldImage: string | undefined;
  let oldPublicId: string | undefined;

  // Retrieve existing product details to delete associated Cloudinary asset
  if (isFallbackMode) {
    const existing = localFoods.find(f => f.id === id);
    if (existing) {
      oldImage = existing.image;
      oldPublicId = existing.cloudinaryPublicId;
    }
  } else {
    try {
      const oldDoc = await getDoc(doc(db, 'products', id));
      if (oldDoc.exists()) {
        const oldData = oldDoc.data();
        oldImage = oldData.image;
        oldPublicId = oldData.cloudinaryPublicId;
      }
    } catch (e) {
      // ignore
    }
  }

  // Delete the image from Cloudinary using the public_id or fallback URL
  try {
    if (oldPublicId) {
      await deleteImageByPublicId(oldPublicId);
    } else if (oldImage && oldImage.includes('cloudinary.com')) {
      await deleteImage(oldImage);
    }
  } catch (e) {
    console.error('Failed to clean up Cloudinary asset on product deletion:', e);
  }

  if (isFallbackMode) {
    localFoods = localFoods.filter(f => f.id !== id);
    return;
  }

  await deleteDoc(doc(db, 'products', id));
}

/**
 * CATEGORIES
 */
export async function getCategories(): Promise<Category[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localCategories;
  try {
    const snapshot = await getDocs(collection(db, 'categories'));
    if (snapshot.empty) {
      for (const cat of localCategories) {
        await setDoc(doc(db, 'categories', cat.id), cat);
      }
      return localCategories;
    }
    const categories: Category[] = [];
    snapshot.forEach((d: any) => categories.push(d.data() as Category));
    return categories;
  } catch (err) {
    return localCategories;
  }
}

export async function saveCategory(cat: Category): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localCategories.findIndex(c => c.id === cat.id);
    if (idx > -1) localCategories[idx] = cat;
    else localCategories.push(cat);
    return;
  }

  // Intercept and upload base64 images to Cloudinary
  let oldImage: string | undefined;
  try {
    const oldDoc = await getDoc(doc(db, 'categories', cat.id));
    if (oldDoc.exists()) {
      oldImage = oldDoc.data().image;
    }
  } catch (e) {
    // ignore
  }

  if (cat.image && cat.image.startsWith('data:image/')) {
    try {
      const cloudinaryUrl = await uploadImage(cat.image, 'careland-categories');
      cat.image = cloudinaryUrl;

      if (oldImage && oldImage !== cloudinaryUrl && oldImage.includes('cloudinary.com')) {
        await deleteImage(oldImage);
      }
    } catch (err) {
      console.error('Cloudinary upload failed for category image:', err);
    }
  }

  await setDoc(doc(db, 'categories', cat.id), cat, { merge: true });
}

export async function deleteCategory(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localCategories = localCategories.filter(c => c.id !== id);
    return;
  }

  // Delete associated Cloudinary image
  try {
    const oldDoc = await getDoc(doc(db, 'categories', id));
    if (oldDoc.exists()) {
      const oldImage = oldDoc.data().image;
      if (oldImage && oldImage.includes('cloudinary.com')) {
        await deleteImage(oldImage);
      }
    }
  } catch (e) {
    // ignore
  }

  await deleteDoc(doc(db, 'categories', id));
}

/**
 * ORDERS
 */
export async function getOrders(): Promise<Order[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localOrders;
  try {
    const q = query(collection(db, 'orders'), orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      for (const ord of localOrders) {
        await setDoc(doc(db, 'orders', ord.id), ord);
      }
      return localOrders;
    }
    const orders: Order[] = [];
    snapshot.forEach((d: any) => orders.push(d.data() as Order));
    return orders;
  } catch (err) {
    return localOrders;
  }
}

export async function saveOrder(order: Order): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localOrders.findIndex(o => o.id === order.id);
    if (idx > -1) localOrders[idx] = order;
    else localOrders.unshift(order);
    return;
  }

  // Intercept and upload receipt slips to Cloudinary
  let oldReceipt: string | undefined;
  try {
    const oldDoc = await getDoc(doc(db, 'orders', order.id));
    if (oldDoc.exists()) {
      oldReceipt = oldDoc.data().receiptFileUrl;
    }
  } catch (e) {
    // ignore
  }

  if (order.receiptFileUrl && order.receiptFileUrl.startsWith('data:image/')) {
    try {
      const cloudinaryUrl = await uploadImage(order.receiptFileUrl, 'careland-receipts');
      order.receiptFileUrl = cloudinaryUrl;

      if (oldReceipt && oldReceipt !== cloudinaryUrl && oldReceipt.includes('cloudinary.com')) {
        await deleteImage(oldReceipt);
      }
    } catch (err) {
      console.error('Cloudinary upload failed for receipt image:', err);
    }
  }

  await setDoc(doc(db, 'orders', order.id), order, { merge: true });
}

/**
 * RESERVATIONS
 */
export async function getReservations(): Promise<Reservation[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localReservations;
  try {
    const snapshot = await getDocs(collection(db, 'reservations'));
    if (snapshot.empty) {
      for (const res of localReservations) {
        await setDoc(doc(db, 'reservations', res.id), res);
      }
      return localReservations;
    }
    const reservations: Reservation[] = [];
    snapshot.forEach((d: any) => reservations.push(d.data() as Reservation));
    return reservations;
  } catch (err) {
    return localReservations;
  }
}

export async function saveReservation(res: Reservation): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localReservations.findIndex(r => r.id === res.id);
    if (idx > -1) localReservations[idx] = res;
    else localReservations.unshift(res);
    return;
  }
  await setDoc(doc(db, 'reservations', res.id), res, { merge: true });
}

/**
 * USERS & ROLE-BASED ACCESS
 */
export async function getUsers(): Promise<User[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localUsers;
  try {
    const snapshot = await getDocs(collection(db, 'users'));
    const users: User[] = [];
    snapshot.forEach((d: any) => users.push(d.data() as User));

    // Ensure all localUsers exist in the returned list. If a localUser's email is not in the Firestore list, we add it.
    for (const localUser of localUsers) {
      if (!users.some(u => u.email.toLowerCase() === localUser.email.toLowerCase())) {
        users.push(localUser);
        try {
          await setDoc(doc(db, 'users', localUser.id), localUser);
        } catch (writeErr) {
          console.warn(`Could not sync local user ${localUser.email} to Firestore:`, writeErr);
        }
      }
    }
    return users;
  } catch (err) {
    console.error('getUsers failed:', err);
    return localUsers;
  }
}

export async function saveUser(user: User): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localUsers.findIndex(u => u.id === user.id);
    if (idx > -1) localUsers[idx] = user;
    else localUsers.push(user);
    return;
  }
  await setDoc(doc(db, 'users', user.id), user, { merge: true });

  // Sync customer records to the 'customers' collection
  if (user.role === 'customer') {
    try {
      const customerObj = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        loyaltyPoints: user.loyaltyPoints || 0
      };
      await setDoc(doc(db, 'customers', user.id), customerObj, { merge: true });
    } catch (custErr) {
      console.error('Failed to sync customer profile to customers collection:', custErr);
    }
  }
}

export async function deleteUser(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localUsers = localUsers.filter(u => u.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'users', id));
  
  // Delete from customers collection if synchronized
  try {
    await deleteDoc(doc(db, 'customers', id));
  } catch (e) {
    // ignore
  }
}

/**
 * FALLBACK DATABASE-ONLY AUTHENTICATION (Used when Firebase Auth has Email/Password disabled or is unavailable)
 */
export async function authenticateDatabaseOnly(
  email: string, 
  password?: string, 
  name?: string, 
  phone?: string
): Promise<User> {
  const inputEmail = email.trim().toLowerCase();
  const inputPassword = password ? password.trim() : 'careland123';
  
  const users = await getUsers();
  let user = users.find(u => u.email.toLowerCase() === inputEmail);
  
  if (user) {
    // If the user already exists, verify the password
    if (user.password && user.password !== inputPassword) {
      throw new Error('Incorrect email or password.');
    }
    return user;
  }
  
  // If the user does not exist, register them as a new user directly in Firestore
  if (inputEmail === 'meymunamohammed853@gmail.com' || inputEmail === 'admin@careland.com' || inputEmail === 'manager@careland.com') {
    const isManager = inputEmail === 'manager@careland.com';
    user = {
      id: isManager ? 'staff-mgr2' : 'staff-mgr1',
      name: inputEmail === 'admin@careland.com' ? 'Care Land Director' : isManager ? 'Abebe Kebede' : 'Meymuna Mohammed',
      email: inputEmail,
      role: isManager ? 'manager' : 'admin',
      password: inputPassword,
      department: 'Management'
    };
  } else {
    user = {
      id: `usr-${Math.floor(100 + Math.random() * 900)}`,
      name: name ? name.trim() : inputEmail.split('@')[0],
      email: inputEmail,
      role: 'customer',
      phone: phone ? phone.trim() : '',
      password: inputPassword
    };
  }
  await saveUser(user);
  return user;
}

/**
 * FIREBASE AUTHENTICATION MANAGER (Handles Email/Password credentials and registers users in Firebase Auth)
 */
export async function authenticateUserWithFirebase(
  email: string, 
  password?: string, 
  name?: string, 
  phone?: string
): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) {
    // If Auth initialization failed, fall back to Firestore user checking
    const users = await getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) throw new Error('User not found.');
    return user;
  }

  const inputEmail = email.trim().toLowerCase();
  const inputPassword = password ? password.trim() : 'careland123';

  let firebaseUserUid: string | null = null;

  try {
    // Try to login via Firebase Auth
    const userCred = await signInWithEmailAndPassword(auth, inputEmail, inputPassword);
    firebaseUserUid = userCred.user.uid;
    console.log(`Successfully authenticated via Firebase Auth: ${inputEmail} (${firebaseUserUid})`);
  } catch (authErr: any) {
    if (
      authErr.code === 'auth/operation-not-allowed' || 
      authErr.message?.includes('operation-not-allowed') || 
      authErr.message?.includes('OPERATION_NOT_ALLOWED')
    ) {
      console.warn(`Firebase Auth has Email/Password provider disabled (auth/operation-not-allowed). Falling back to database-only authentication/registration.`);
      return await authenticateDatabaseOnly(inputEmail, inputPassword, name, phone);
    }
    // If the user does not exist in Firebase Auth yet, try creating them
    if (
      authErr.code === 'auth/user-not-found' || 
      authErr.code === 'auth/invalid-credential' || 
      authErr.code === 'auth/cannot-find-user' ||
      authErr.message?.includes('user-not-found') ||
      authErr.message?.includes('INVALID_LOGIN_CREDENTIALS')
    ) {
      try {
        console.log(`User not found in Firebase Auth, registering a new account: ${inputEmail}`);
        const userCred = await createUserWithEmailAndPassword(auth, inputEmail, inputPassword);
        firebaseUserUid = userCred.user.uid;
      } catch (createErr: any) {
        if (
          createErr.code === 'auth/operation-not-allowed' || 
          createErr.message?.includes('operation-not-allowed') || 
          createErr.message?.includes('OPERATION_NOT_ALLOWED')
        ) {
          console.warn(`Firebase Auth operation-not-allowed during sign up. Falling back to database-only authentication/registration.`);
          return await authenticateDatabaseOnly(inputEmail, inputPassword, name, phone);
        }
        // If password is too short or something, return nice messages
        if (createErr.code === 'auth/weak-password') {
          throw new Error('Password should be at least 6 characters.');
        }
        // If they just typed an incorrect password for an already existing auth user
        if (authErr.code === 'auth/invalid-credential' || authErr.message?.includes('INVALID_LOGIN_CREDENTIALS')) {
          throw new Error('Incorrect email or password.');
        }
        throw createErr;
      }
    } else {
      throw authErr;
    }
  }

  // Fetch or sync the profile in Firestore using the Firebase UID as the document ID
  const db = getFirestoreDb();
  const users = await getUsers();
  let user = users.find(u => u.email.toLowerCase() === inputEmail);

  if (!user) {
    if (inputEmail === 'meymunamohammed853@gmail.com' || inputEmail === 'admin@careland.com' || inputEmail === 'manager@careland.com') {
      const isManager = inputEmail === 'manager@careland.com';
      user = {
        id: firebaseUserUid || (isManager ? 'staff-mgr2' : 'staff-mgr1'),
        name: inputEmail === 'admin@careland.com' ? 'Care Land Director' : isManager ? 'Abebe Kebede' : 'Meymuna Mohammed',
        email: inputEmail,
        role: isManager ? 'manager' : 'admin',
        password: inputPassword,
        department: 'Management'
      };
    } else {
      user = {
        id: firebaseUserUid || `usr-${Math.floor(100 + Math.random() * 900)}`,
        name: name ? name.trim() : inputEmail.split('@')[0],
        email: inputEmail,
        role: 'customer',
        phone: phone ? phone.trim() : '',
        password: inputPassword
      };
    }
    await saveUser(user);
  } else if (firebaseUserUid && user.id !== firebaseUserUid) {
    // Migrate the old profile document to have the exact Firebase UID
    const oldId = user.id;
    user.id = firebaseUserUid;
    user.password = inputPassword; // Update cached password
    await saveUser(user);

    // Clean up old document
    if (!isFallback(db)) {
      try {
        await deleteDoc(doc(db, 'users', oldId));
        console.log(`Successfully migrated Firestore document key from ${oldId} to ${firebaseUserUid}`);
      } catch (e) {
        // ignore
      }
    }
  }

  return user;
}

/**
 * INVENTORY
 */
export async function getInventory(): Promise<InventoryItem[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localInventory;
  try {
    const snapshot = await getDocs(collection(db, 'inventory'));
    if (snapshot.empty) {
      for (const item of localInventory) {
        await setDoc(doc(db, 'inventory', item.id), item);
      }
      return localInventory;
    }
    const items: InventoryItem[] = [];
    snapshot.forEach((d: any) => items.push(d.data() as InventoryItem));
    return items;
  } catch (err) {
    return localInventory;
  }
}

export async function saveInventoryItem(item: InventoryItem): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localInventory.findIndex(i => i.id === item.id);
    if (idx > -1) localInventory[idx] = item;
    else localInventory.push(item);
    return;
  }
  await setDoc(doc(db, 'inventory', item.id), item, { merge: true });
}

/**
 * PROMOTIONS
 */
export async function getPromotions(): Promise<Promotion[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localPromotions;
  try {
    const snapshot = await getDocs(collection(db, 'promotions'));
    if (snapshot.empty) {
      for (const p of localPromotions) {
        await setDoc(doc(db, 'promotions', p.id), p);
      }
      return localPromotions;
    }
    const promos: Promotion[] = [];
    snapshot.forEach((d: any) => promos.push(d.data() as Promotion));
    return promos;
  } catch (err) {
    return localPromotions;
  }
}

export async function savePromotion(promo: Promotion): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localPromotions.findIndex(p => p.id === promo.id);
    if (idx > -1) localPromotions[idx] = promo;
    else localPromotions.push(promo);
    return;
  }
  await setDoc(doc(db, 'promotions', promo.id), promo, { merge: true });
}

export async function deletePromotion(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localPromotions = localPromotions.filter(p => p.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'promotions', id));
}

/**
 * SETTINGS
 */
export async function getSettings(): Promise<RestaurantSettings> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localSettings;
  try {
    const docRef = doc(db, 'settings', 'restaurant');
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) {
      await setDoc(docRef, localSettings);
      return localSettings;
    }
    return snapshot.data() as RestaurantSettings;
  } catch (err) {
    return localSettings;
  }
}

export async function saveSettings(settings: RestaurantSettings): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localSettings = settings;
    return;
  }
  await setDoc(doc(db, 'settings', 'restaurant'), settings, { merge: true });
}

/**
 * SYSTEM AUDIT LOGS
 */
export async function getActivityLogs(): Promise<ActivityLog[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localLogs;
  try {
    const q = query(collection(db, 'activity_logs'), orderBy('timestamp', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return localLogs;
    }
    const logs: ActivityLog[] = [];
    snapshot.forEach((d: any) => logs.push(d.data() as ActivityLog));
    return logs;
  } catch (err) {
    return localLogs;
  }
}

export async function addActivityLog(log: Omit<ActivityLog, 'id' | 'timestamp'>): Promise<void> {
  const newLog: ActivityLog = {
    ...log,
    id: `log-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
  };
  
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localLogs.unshift(newLog);
    if (localLogs.length > 100) localLogs.pop();
    return;
  }
  try {
    await setDoc(doc(db, 'activity_logs', newLog.id), newLog);
  } catch (err) {
    localLogs.unshift(newLog);
  }
}

/**
 * REVIEWS
 */
export async function getReviews(): Promise<Review[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localReviews;
  try {
    const snapshot = await getDocs(collection(db, 'reviews'));
    if (snapshot.empty) {
      for (const rev of localReviews) {
        await setDoc(doc(db, 'reviews', rev.id), rev);
      }
      return localReviews;
    }
    const reviews: Review[] = [];
    snapshot.forEach((d: any) => reviews.push(d.data() as Review));
    return reviews;
  } catch (err) {
    return localReviews;
  }
}

export async function saveReview(review: Review): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localReviews.findIndex(r => r.id === review.id);
    if (idx > -1) localReviews[idx] = review;
    else localReviews.unshift(review);
    return;
  }
  await setDoc(doc(db, 'reviews', review.id), review, { merge: true });
}

/**
 * GALLERY (Exposed Firestore collection)
 */
export async function getGallery(): Promise<GalleryItem[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localGallery;
  try {
    const snapshot = await getDocs(collection(db, 'gallery'));
    if (snapshot.empty) {
      for (const item of localGallery) {
        await setDoc(doc(db, 'gallery', item.id), item);
      }
      return localGallery;
    }
    const items: GalleryItem[] = [];
    snapshot.forEach((d: any) => items.push(d.data() as GalleryItem));
    return items;
  } catch (err) {
    return localGallery;
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localGallery.findIndex(g => g.id === item.id);
    if (idx > -1) localGallery[idx] = item;
    else localGallery.unshift(item);
    return;
  }

  // Intercept and upload base64 image to Cloudinary
  if (item.image && item.image.startsWith('data:image/')) {
    try {
      const cloudinaryUrl = await uploadImage(item.image, 'careland-gallery');
      item.image = cloudinaryUrl;
    } catch (err) {
      console.error('Gallery image Cloudinary upload failed:', err);
    }
  }

  await setDoc(doc(db, 'gallery', item.id), item, { merge: true });
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localGallery = localGallery.filter(g => g.id !== id);
    return;
  }

  try {
    const oldDoc = await getDoc(doc(db, 'gallery', id));
    if (oldDoc.exists()) {
      const oldImage = oldDoc.data().image;
      if (oldImage && oldImage.includes('cloudinary.com')) {
        await deleteImage(oldImage);
      }
    }
  } catch (e) {
    // ignore
  }

  await deleteDoc(doc(db, 'gallery', id));
}

/**
 * NOTIFICATIONS (Exposed Firestore collection)
 */
export async function getNotifications(): Promise<any[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localNotifications;
  try {
    const snapshot = await getDocs(collection(db, 'notifications'));
    if (snapshot.empty) {
      for (const notif of localNotifications) {
        await setDoc(doc(db, 'notifications', notif.id), notif);
      }
      return localNotifications;
    }
    const items: any[] = [];
    snapshot.forEach((d: any) => items.push(d.data()));
    return items;
  } catch (err) {
    return localNotifications;
  }
}

export async function saveNotification(notif: any): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localNotifications.findIndex(n => n.id === notif.id);
    if (idx > -1) localNotifications[idx] = notif;
    else localNotifications.unshift(notif);
    return;
  }
  await setDoc(doc(db, 'notifications', notif.id), notif, { merge: true });
}

export async function deleteNotification(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localNotifications = localNotifications.filter(n => n.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'notifications', id));
}

// ============================================================================
// ENTERPRISE ERP FALLBACK STORES & SEED DATA
// ============================================================================

let localRawMaterialCategories: RawMaterialCategory[] = [
  { id: 'rmcat-1', name: 'Produce', description: 'Fresh fruits and vegetables', enabled: true },
  { id: 'rmcat-2', name: 'Meat & Seafood', description: 'Premium meats and fresh cuts', enabled: true },
  { id: 'rmcat-3', name: 'Dairy & Eggs', description: 'Milk, cheese, butter and eggs', enabled: true },
  { id: 'rmcat-4', name: 'Pantry & Spices', description: 'Dry ingredients, oils and spices', enabled: true },
  { id: 'rmcat-5', name: 'Bakery & Flour', description: 'Fresh loaves, pastry ingredients and flours', enabled: true },
  { id: 'rmcat-6', name: 'Beverages & Syrups', description: 'Juices, soda, syrups and coffee beans', enabled: true },
  { id: 'rmcat-7', name: 'Packaging', description: 'Takeaway boxes, cups and bags', enabled: true }
];

let localRawMaterials: RawMaterial[] = [
  { id: 'rm-1', name: 'USDA Angus Beef Ribeye', code: 'RM-BEEF-01', barcode: '111222333', category: 'Meat & Seafood', brand: 'Angus Prime', unit: 'Kilogram', openingQuantity: 50, currentQuantity: 42, purchasePrice: 15.00, lastPurchasePrice: 15.00, averageCost: 15.00, movingAverageCost: 15.00, supplier: 'Addis Butcher Co.', store: 'Cold Room', minStock: 10, maxStock: 150, expiryDate: '2026-07-28', remark: 'Premium dry-aged', enabled: true },
  { id: 'rm-2', name: 'Fresh Haas Avocados', code: 'RM-AVOC-02', barcode: '222333444', category: 'Produce', brand: 'Zway organic', unit: 'Piece', openingQuantity: 100, currentQuantity: 85, purchasePrice: 1.50, lastPurchasePrice: 1.50, averageCost: 1.50, movingAverageCost: 1.50, supplier: 'Zway Farms', store: 'Cold Room', minStock: 15, maxStock: 200, expiryDate: '2026-07-21', remark: 'Check ripeness daily', enabled: true },
  { id: 'rm-3', name: 'Organic Sourdough Loaf', code: 'RM-SOUR-03', barcode: '333444555', category: 'Bakery & Flour', brand: 'Bole Bakery', unit: 'Piece', openingQuantity: 30, currentQuantity: 12, purchasePrice: 3.50, lastPurchasePrice: 3.50, averageCost: 3.50, movingAverageCost: 3.50, supplier: 'Bole Bakery', store: 'Bakery Store', minStock: 5, maxStock: 50, expiryDate: '2026-07-19', remark: 'Slices per loaf: ~12', enabled: true },
  { id: 'rm-4', name: 'Ceremonial Matcha Powder', code: 'RM-MATC-04', barcode: '444555666', category: 'Beverages & Syrups', brand: 'Uji Kyoto', unit: 'Gram', openingQuantity: 1000, currentQuantity: 800, purchasePrice: 0.12, lastPurchasePrice: 0.12, averageCost: 0.12, movingAverageCost: 0.12, supplier: 'Kaffa Roasters', store: 'Coffee Store', minStock: 200, maxStock: 5000, expiryDate: '2027-01-15', remark: 'Store in airtight tin', enabled: true },
  { id: 'rm-5', name: 'Whole Dairy Milk', code: 'RM-MILK-05', barcode: '555666777', category: 'Dairy & Eggs', brand: 'Shola Gold', unit: 'Liter', openingQuantity: 60, currentQuantity: 45, purchasePrice: 1.20, lastPurchasePrice: 1.20, averageCost: 1.20, movingAverageCost: 1.20, supplier: 'Shola Dairy', store: 'Coffee Store', minStock: 10, maxStock: 120, expiryDate: '2026-07-23', remark: 'Refrigerate immediately', enabled: true },
  { id: 'rm-6', name: 'Premium Coffee Beans', code: 'RM-COFF-06', barcode: '666777888', category: 'Beverages & Syrups', brand: 'Harar Grade 1', unit: 'Kilogram', openingQuantity: 40, currentQuantity: 32, purchasePrice: 12.00, lastPurchasePrice: 12.00, averageCost: 12.00, movingAverageCost: 12.00, supplier: 'Kaffa Roasters', store: 'Coffee Store', minStock: 5, maxStock: 100, expiryDate: '2026-12-31', remark: 'Medium roast', enabled: true },
  { id: 'rm-7', name: 'Takeaway Burger Box', code: 'RM-PACK-07', barcode: '777888999', category: 'Packaging', brand: 'EcoPack', unit: 'Piece', openingQuantity: 500, currentQuantity: 420, purchasePrice: 0.25, lastPurchasePrice: 0.25, averageCost: 0.25, movingAverageCost: 0.25, supplier: 'General Warehouse', store: 'Main Store', minStock: 50, maxStock: 2000, expiryDate: '', remark: 'Biodegradable sugarcane pulp', enabled: true }
];

let localStores: Store[] = [
  { id: 'st-1', name: 'Main Store', code: 'ST-MAIN', manager: 'Yared Selamu', location: 'Building A, Ground Floor', status: 'Active' },
  { id: 'st-2', name: 'Kitchen Store', code: 'ST-KITCH', manager: 'Chef Marcus', location: 'Kitchen Pantry Area', status: 'Active' },
  { id: 'st-3', name: 'Coffee Store', code: 'ST-COFF', manager: 'Helen Kebede', location: 'Espresso Counter', status: 'Active' },
  { id: 'st-4', name: 'Bakery Store', code: 'ST-BAKE', manager: 'Sophia Alene', location: 'Pastry Annex', status: 'Active' },
  { id: 'st-5', name: 'Warehouse', code: 'ST-WHSE', manager: 'Dawit Mulatu', location: 'Building B Depot', status: 'Active' },
  { id: 'st-6', name: 'Cold Room', code: 'ST-COLD', manager: 'Yared Selamu', location: 'Basement Refrigeration Walk-In', status: 'Active' }
];

let localSuppliers: Supplier[] = [
  { 
    id: 'sup-1', 
    name: 'Addis Butcher Co.', 
    phone: '0911223344', 
    address: 'Bole High Street, Addis Ababa', 
    email: 'orders@addisbutcher.com', 
    TIN: '100456789', 
    remark: 'Primary meat supplier, grade A certification', 
    balance: 1450,
    statement: [
      { date: '2026-07-10', desc: 'Stock In Beef Ribeye (Invoice F-9210)', amount: 450, balance: 450, voucherId: 'STK-019' },
      { date: '2026-07-15', desc: 'Stock In Beef Fillet (Invoice F-9345)', amount: 1000, balance: 1450, voucherId: 'STK-032' }
    ],
    payments: [
      { date: '2026-07-11', amount: 450, method: 'CBE Birr', voucherId: 'PAY-812' }
    ]
  },
  { 
    id: 'sup-2', 
    name: 'Zway Farms', 
    phone: '0911556677', 
    address: 'Bole Megenagna Zone, Addis Ababa', 
    email: 'fresh@zwayfarms.com', 
    TIN: '100789123', 
    remark: 'Organic avocados, tomatoes and salad greens', 
    balance: 0,
    statement: [
      { date: '2026-07-09', desc: 'Stock In Haas Avocados (Invoice F-3382)', amount: 120, balance: 120, voucherId: 'STK-011' }
    ],
    payments: [
      { date: '2026-07-10', amount: 120, method: 'Telebirr', voucherId: 'PAY-803' }
    ]
  },
  { 
    id: 'sup-3', 
    name: 'Shola Dairy', 
    phone: '0911443322', 
    address: 'Shola Road, Addis Ababa', 
    email: 'info@sholadairy.com', 
    TIN: '100223344', 
    remark: 'Milk, butter, whipping cream, cottage cheese', 
    balance: 240,
    statement: [
      { date: '2026-07-11', desc: 'Stock In Whole Milk (Invoice F-4412)', amount: 240, balance: 240, voucherId: 'STK-025' }
    ],
    payments: []
  },
  { 
    id: 'sup-4', 
    name: 'Kaffa Roasters', 
    phone: '0911887766', 
    address: 'Piazza Area, Addis Ababa', 
    email: 'roasts@kaffa.com', 
    TIN: '100998877', 
    remark: 'Artisanal micro-lot single origin beans', 
    balance: 620,
    statement: [
      { date: '2026-07-12', desc: 'Stock In Harar Grade 1 (Invoice F-1029)', amount: 620, balance: 620, voucherId: 'STK-028' }
    ],
    payments: []
  }
];

let localCustomersERP: CustomerERP[] = [
  {
    id: 'usr-853',
    name: 'Meymuna Mohammed',
    phone: '+1 (555) 333-4444',
    address: 'Suite 404, Tech Park Highrise, London',
    TIN: '882192019',
    creditLimit: 5000,
    currentCredit: 29.00,
    outstandingBalance: 29.00,
    statement: [
      { date: '2026-07-11 11:32', desc: 'Order ord-394 Purchase on Account', amount: 29.00, balance: 29.00, voucherId: 'ord-394' }
    ],
    payments: []
  },
  {
    id: 'usr-cust-2',
    name: 'Addis Ababa University VIP',
    phone: '0911223344',
    address: 'Sidist Kilo Campus, Addis Ababa',
    TIN: '992019312',
    creditLimit: 10000,
    currentCredit: 820.00,
    outstandingBalance: 820.00,
    statement: [
      { date: '2026-07-12 14:20', desc: 'Catering Buffet Order (Invoice AA-291)', amount: 1500.00, balance: 1500.00, voucherId: 'ord-v-401' }
    ],
    payments: [
      { date: '2026-07-13 10:00', amount: 680.00, method: 'Bank Transfer', voucherId: 'TXN-912' }
    ]
  }
];

let localStockIns: StockInVoucher[] = [
  {
    id: 'stk-v-1',
    voucherId: 'STK-V-019',
    date: '2026-07-10 09:15',
    supplier: 'Addis Butcher Co.',
    fsNumber: 'FS-202919',
    remark: 'Fresh beef restock',
    items: [
      { materialId: 'rm-1', materialName: 'USDA Angus Beef Ribeye', quantity: 30, unitPrice: 15.00, expiryDate: '2026-07-28' }
    ],
    totalAmount: 450.00
  },
  {
    id: 'stk-v-2',
    voucherId: 'STK-V-025',
    date: '2026-07-11 08:30',
    supplier: 'Shola Dairy',
    fsNumber: 'FS-202932',
    remark: 'Daily milk shipment',
    items: [
      { materialId: 'rm-5', materialName: 'Whole Dairy Milk', quantity: 200, unitPrice: 1.20, expiryDate: '2026-07-23' }
    ],
    totalAmount: 240.00
  }
];

let localStoreTransfers: StoreTransferVoucher[] = [
  {
    id: 'stf-v-1',
    voucherId: 'STF-V-812',
    date: '2026-07-11 15:45',
    fromStore: 'Cold Room',
    toStore: 'Kitchen Store',
    items: [
      { materialId: 'rm-1', materialName: 'USDA Angus Beef Ribeye', quantity: 5 }
    ],
    remark: 'Shift prep restock',
    status: 'Approved',
    approvedBy: 'Care Land Director',
    approvedDate: '2026-07-11 16:00'
  }
];

let localPaymentTransactions: PaymentTransaction[] = [
  {
    id: 'pay-tx-1',
    voucherId: 'TXN-PAY-812',
    date: '2026-07-11 12:00',
    customerId: 'usr-853',
    customerName: 'Meymuna Mohammed',
    amount: 150.00,
    paymentMethod: 'Telebirr',
    remark: 'Advance deposit on account'
  }
];

let localDamageVouchers: DamageVoucher[] = [
  {
    id: 'dmg-v-1',
    voucherId: 'DMG-V-304',
    date: '2026-07-12 11:30',
    materialId: 'rm-2',
    materialName: 'Fresh Haas Avocados',
    quantity: 5,
    store: 'Cold Room',
    reason: 'Spoiled due to chiller temperature fluctuation',
    totalLossAmount: 7.50
  }
];

let localStaffFoods: StaffFood[] = [
  {
    id: 'stf-m-1',
    voucherId: 'STF-MEAL-102',
    employeeName: 'Yonas Alemu',
    department: 'Front of House',
    foodId: 'b1',
    foodName: 'Smashed Avocado Toast',
    quantity: 1,
    date: '2026-07-12'
  }
];

let localStoreRequests: StoreRequest[] = [
  {
    id: 'req-v-1',
    voucherId: 'REQ-V-054',
    requestDate: '2026-07-13 14:10',
    store: 'Coffee Store',
    materialId: 'rm-5',
    materialName: 'Whole Dairy Milk',
    quantity: 20,
    remark: 'Running low before peak Sunday rush',
    status: 'Pending'
  }
];

let localBinCardEntries: BinCardEntry[] = [
  { id: 'bce-1', materialId: 'rm-1', date: '2026-07-10 09:15', type: 'Opening', qtyChange: 20, balanceBefore: 0, balanceAfter: 20, referenceNo: 'STK-V-019', remark: 'Opening Balance restock' },
  { id: 'bce-2', materialId: 'rm-1', date: '2026-07-11 15:45', type: 'Transfer Out', qtyChange: -5, balanceBefore: 20, balanceAfter: 15, referenceNo: 'STF-V-812', remark: 'Transfer to Kitchen Store' }
];

// ============================================================================
// FIRESTORE ERP SYNCHRONIZATION GETTERS & SAVERS
// ============================================================================

export async function getRawMaterials(): Promise<RawMaterial[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localRawMaterials;
  try {
    const snapshot = await getDocs(collection(db, 'raw_materials'));
    if (snapshot.empty) {
      for (const item of localRawMaterials) {
        await setDoc(doc(db, 'raw_materials', item.id), item);
      }
      return localRawMaterials;
    }
    const items: RawMaterial[] = [];
    snapshot.forEach((d: any) => items.push(d.data() as RawMaterial));
    return items;
  } catch (err) {
    return localRawMaterials;
  }
}

export async function saveRawMaterial(item: RawMaterial): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localRawMaterials.findIndex(r => r.id === item.id);
    if (idx > -1) localRawMaterials[idx] = item;
    else localRawMaterials.push(item);
    return;
  }
  await setDoc(doc(db, 'raw_materials', item.id), item, { merge: true });
}

export async function deleteRawMaterial(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localRawMaterials = localRawMaterials.filter(r => r.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'raw_materials', id));
}

export async function getRawMaterialCategories(): Promise<RawMaterialCategory[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localRawMaterialCategories;
  try {
    const snapshot = await getDocs(collection(db, 'raw_material_categories'));
    if (snapshot.empty) {
      for (const cat of localRawMaterialCategories) {
        await setDoc(doc(db, 'raw_material_categories', cat.id), cat);
      }
      return localRawMaterialCategories;
    }
    const categories: RawMaterialCategory[] = [];
    snapshot.forEach((d: any) => categories.push(d.data() as RawMaterialCategory));
    return categories;
  } catch (err) {
    return localRawMaterialCategories;
  }
}

export async function saveRawMaterialCategory(cat: RawMaterialCategory): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localRawMaterialCategories.findIndex(c => c.id === cat.id);
    if (idx > -1) localRawMaterialCategories[idx] = cat;
    else localRawMaterialCategories.push(cat);
    return;
  }
  await setDoc(doc(db, 'raw_material_categories', cat.id), cat, { merge: true });
}

export async function deleteRawMaterialCategory(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localRawMaterialCategories = localRawMaterialCategories.filter(c => c.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'raw_material_categories', id));
}

export async function getStores(): Promise<Store[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localStores;
  try {
    const snapshot = await getDocs(collection(db, 'stores'));
    if (snapshot.empty) {
      for (const st of localStores) {
        await setDoc(doc(db, 'stores', st.id), st);
      }
      return localStores;
    }
    const stores: Store[] = [];
    snapshot.forEach((d: any) => stores.push(d.data() as Store));
    return stores;
  } catch (err) {
    return localStores;
  }
}

export async function saveStore(store: Store): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localStores.findIndex(s => s.id === store.id);
    if (idx > -1) localStores[idx] = store;
    else localStores.push(store);
    return;
  }
  await setDoc(doc(db, 'stores', store.id), store, { merge: true });
}

export async function deleteStore(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localStores = localStores.filter(s => s.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'stores', id));
}

export async function getSuppliers(): Promise<Supplier[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localSuppliers;
  try {
    const snapshot = await getDocs(collection(db, 'suppliers'));
    if (snapshot.empty) {
      for (const sup of localSuppliers) {
        await setDoc(doc(db, 'suppliers', sup.id), sup);
      }
      return localSuppliers;
    }
    const suppliers: Supplier[] = [];
    snapshot.forEach((d: any) => suppliers.push(d.data() as Supplier));
    return suppliers;
  } catch (err) {
    return localSuppliers;
  }
}

export async function saveSupplier(supplier: Supplier): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localSuppliers.findIndex(s => s.id === supplier.id);
    if (idx > -1) localSuppliers[idx] = supplier;
    else localSuppliers.push(supplier);
    return;
  }
  await setDoc(doc(db, 'suppliers', supplier.id), supplier, { merge: true });
}

export async function deleteSupplier(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localSuppliers = localSuppliers.filter(s => s.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'suppliers', id));
}

export async function getCustomersERP(): Promise<CustomerERP[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localCustomersERP;
  try {
    const snapshot = await getDocs(collection(db, 'customers_erp'));
    if (snapshot.empty) {
      for (const cust of localCustomersERP) {
        await setDoc(doc(db, 'customers_erp', cust.id), cust);
      }
      return localCustomersERP;
    }
    const customers: CustomerERP[] = [];
    snapshot.forEach((d: any) => customers.push(d.data() as CustomerERP));
    return customers;
  } catch (err) {
    return localCustomersERP;
  }
}

export async function saveCustomerERP(customer: CustomerERP): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localCustomersERP.findIndex(c => c.id === customer.id);
    if (idx > -1) localCustomersERP[idx] = customer;
    else localCustomersERP.push(customer);
    return;
  }
  await setDoc(doc(db, 'customers_erp', customer.id), customer, { merge: true });
}

export async function deleteCustomerERP(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localCustomersERP = localCustomersERP.filter(c => c.id !== id);
    return;
  }
  await deleteDoc(doc(db, 'customers_erp', id));
}

export async function getStockIns(): Promise<StockInVoucher[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localStockIns;
  try {
    const snapshot = await getDocs(collection(db, 'stock_ins'));
    if (snapshot.empty) {
      for (const stk of localStockIns) {
        await setDoc(doc(db, 'stock_ins', stk.id), stk);
      }
      return localStockIns;
    }
    const stockins: StockInVoucher[] = [];
    snapshot.forEach((d: any) => stockins.push(d.data() as StockInVoucher));
    return stockins;
  } catch (err) {
    return localStockIns;
  }
}

export async function saveStockIn(stockIn: StockInVoucher): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localStockIns.unshift(stockIn);
    return;
  }
  await setDoc(doc(db, 'stock_ins', stockIn.id), stockIn, { merge: true });
}

export async function getStoreTransfers(): Promise<StoreTransferVoucher[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localStoreTransfers;
  try {
    const snapshot = await getDocs(collection(db, 'store_transfers'));
    if (snapshot.empty) {
      for (const stf of localStoreTransfers) {
        await setDoc(doc(db, 'store_transfers', stf.id), stf);
      }
      return localStoreTransfers;
    }
    const transfers: StoreTransferVoucher[] = [];
    snapshot.forEach((d: any) => transfers.push(d.data() as StoreTransferVoucher));
    return transfers;
  } catch (err) {
    return localStoreTransfers;
  }
}

export async function saveStoreTransfer(transfer: StoreTransferVoucher): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localStoreTransfers.findIndex(t => t.id === transfer.id);
    if (idx > -1) localStoreTransfers[idx] = transfer;
    else localStoreTransfers.unshift(transfer);
    return;
  }
  await setDoc(doc(db, 'store_transfers', transfer.id), transfer, { merge: true });
}

export async function getPaymentTransactions(): Promise<PaymentTransaction[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localPaymentTransactions;
  try {
    const snapshot = await getDocs(collection(db, 'payment_transactions'));
    if (snapshot.empty) {
      for (const tx of localPaymentTransactions) {
        await setDoc(doc(db, 'payment_transactions', tx.id), tx);
      }
      return localPaymentTransactions;
    }
    const txs: PaymentTransaction[] = [];
    snapshot.forEach((d: any) => txs.push(d.data() as PaymentTransaction));
    return txs;
  } catch (err) {
    return localPaymentTransactions;
  }
}

export async function savePaymentTransaction(tx: PaymentTransaction): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localPaymentTransactions.unshift(tx);
    return;
  }
  await setDoc(doc(db, 'payment_transactions', tx.id), tx, { merge: true });
}

export async function getDamageVouchers(): Promise<DamageVoucher[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localDamageVouchers;
  try {
    const snapshot = await getDocs(collection(db, 'damage_vouchers'));
    if (snapshot.empty) {
      for (const dmg of localDamageVouchers) {
        await setDoc(doc(db, 'damage_vouchers', dmg.id), dmg);
      }
      return localDamageVouchers;
    }
    const dmgs: DamageVoucher[] = [];
    snapshot.forEach((d: any) => dmgs.push(d.data() as DamageVoucher));
    return dmgs;
  } catch (err) {
    return localDamageVouchers;
  }
}

export async function saveDamageVoucher(voucher: DamageVoucher): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localDamageVouchers.unshift(voucher);
    return;
  }
  await setDoc(doc(db, 'damage_vouchers', voucher.id), voucher, { merge: true });
}

export async function getStaffFoods(): Promise<StaffFood[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localStaffFoods;
  try {
    const snapshot = await getDocs(collection(db, 'staff_foods'));
    if (snapshot.empty) {
      for (const stf of localStaffFoods) {
        await setDoc(doc(db, 'staff_foods', stf.id), stf);
      }
      return localStaffFoods;
    }
    const staffFoods: StaffFood[] = [];
    snapshot.forEach((d: any) => staffFoods.push(d.data() as StaffFood));
    return staffFoods;
  } catch (err) {
    return localStaffFoods;
  }
}

export async function saveStaffFood(food: StaffFood): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localStaffFoods.unshift(food);
    return;
  }
  await setDoc(doc(db, 'staff_foods', food.id), food, { merge: true });
}

export async function getStoreRequests(): Promise<StoreRequest[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localStoreRequests;
  try {
    const snapshot = await getDocs(collection(db, 'store_requests'));
    if (snapshot.empty) {
      for (const req of localStoreRequests) {
        await setDoc(doc(db, 'store_requests', req.id), req);
      }
      return localStoreRequests;
    }
    const requests: StoreRequest[] = [];
    snapshot.forEach((d: any) => requests.push(d.data() as StoreRequest));
    return requests;
  } catch (err) {
    return localStoreRequests;
  }
}

export async function saveStoreRequest(req: StoreRequest): Promise<void> {
  const db = getFirestoreDb();
  if (isFallback(db)) {
    const idx = localStoreRequests.findIndex(r => r.id === req.id);
    if (idx > -1) localStoreRequests[idx] = req;
    else localStoreRequests.unshift(req);
    return;
  }
  await setDoc(doc(db, 'store_requests', req.id), req, { merge: true });
}

export async function getBinCardEntries(): Promise<BinCardEntry[]> {
  const db = getFirestoreDb();
  if (isFallback(db)) return localBinCardEntries;
  try {
    const snapshot = await getDocs(collection(db, 'bin_cards'));
    if (snapshot.empty) {
      for (const entry of localBinCardEntries) {
        await setDoc(doc(db, 'bin_cards', entry.id), entry);
      }
      return localBinCardEntries;
    }
    const entries: BinCardEntry[] = [];
    snapshot.forEach((d: any) => entries.push(d.data() as BinCardEntry));
    return entries;
  } catch (err) {
    return localBinCardEntries;
  }
}

export async function addBinCardEntry(entry: Omit<BinCardEntry, 'id'>): Promise<void> {
  const newEntry: BinCardEntry = {
    ...entry,
    id: `bce-${Math.floor(100000 + Math.random() * 900000)}`
  };
  const db = getFirestoreDb();
  if (isFallback(db)) {
    localBinCardEntries.unshift(newEntry);
    return;
  }
  await setDoc(doc(db, 'bin_cards', newEntry.id), newEntry);
}

// Helper to wipe/reset local database mock caches
export function resetLocalCaches(): void {
  localRawMaterials = [];
  localRawMaterialCategories = [];
  localStores = [];
  localSuppliers = [];
  localCustomersERP = [];
  localStockIns = [];
  localStoreTransfers = [];
  localPaymentTransactions = [];
  localDamageVouchers = [];
  localStaffFoods = [];
  localStoreRequests = [];
  localBinCardEntries = [];
}

