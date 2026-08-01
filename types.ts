export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  cloudinarySecureUrl?: string;
  cloudinaryPublicId?: string;
  calories: number;
  prepTime: string; // e.g., "15 mins"
  available: boolean;
  rating: number;
  featured?: boolean;
  isSpecial?: boolean; // Todays Special legacy field
  todaysSpecial?: boolean; // Today's special field
  discount?: number; // percentage discount (e.g., 10 for 10%)
  ingredients?: string[];
  stockQuantity?: number;
  packagingPrice?: number;
  recipe?: Recipe;
  productionCost?: number;
  ingredientCost?: number;
  profitMargin?: number; // Profit margin percentage (e.g., 50 for 50%)
}

export interface CartItem {
  food: FoodItem;
  quantity: number;
  customInstructions?: string;
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  specialRequests?: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Rescheduled';
  tableId?: string;
  staffId?: string;
}

export interface Order {
  id: string;
  voucherId?: string;
  tableNumber?: string;
  customerName: string;
  customerEmail: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: 'Cash on Delivery' | 'Credit Card' | 'PayPal' | 'Bank Transfer / Slip';
  status: 'Pending' | 'Preparing' | 'On the Way' | 'Delivered' | 'Cancelled' | 'Accepted' | 'Rejected' | 'Ready for Pickup';
  date: string;
  address: string;
  phone: string;
  comment?: string;
  staffId?: string;
  receiptFileUrl?: string;
  timeline?: { status: string; timestamp: string; note?: string }[];
  orderType?: 'delivery' | 'pickup';
  deliveryOption?: string;
  packagingFee?: number;
  acceptedByWaiter?: string;
  preparedByChef?: string;
  paymentCollectedByWaiter?: string;
  approvedByCashier?: string;
  dispatchedByWaiter?: string;
}

export interface Review {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  comment: string;
  foodName?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  category: 'Interiors' | 'Dishes' | 'Events' | 'Chef';
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  image?: string;
  displayOrder?: number;
  enabled: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: 'admin' | 'manager' | 'cashier' | 'chef' | 'waiter' | 'delivery' | 'customer';
  password?: string;
  department?: string;
  shift?: 'Morning' | 'Afternoon' | 'Night';
  workingHours?: string;
  workDaysPerMonth?: number;
  restDaysPerMonth?: number;
  weeklySchedule?: {
    Mon: boolean;
    Tue: boolean;
    Wed: boolean;
    Thu: boolean;
    Fri: boolean;
    Sat: boolean;
    Sun: boolean;
  };
  salary?: number;
  performanceScore?: number;
  blocked?: boolean;
  loyaltyPoints?: number;
  attendance?: { 
    date: string; 
    status: 'Present' | 'Absent' | 'Late' | 'Rest Day' | 'In Duty' | 'Half Day';
    clockInTime?: string;
    clockOutTime?: string;
    hoursWorked?: number;
    overtimeHours?: number;
    note?: string;
  }[];
}

export interface InventoryItem {
  id: string;
  itemName: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  supplier: string;
  expiryDate?: string;
  purchaseHistory?: { date: string; qty: number; cost: number; supplier: string }[];
}

export interface Promotion {
  id: string;
  type: 'coupon' | 'flash_sale' | 'special_offer' | 'banner';
  code?: string;
  discountAmount?: number;
  title: string;
  description: string;
  bannerImage?: string;
  active: boolean;
  expiry?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  details?: string;
}

export interface DeliveryOption {
  id: string;
  name: string;
  fee: number;
  desc: string;
  freeThresholdEnabled?: boolean;
}

export interface RestaurantSettings {
  restaurantName: string;
  restaurantEmail: string;
  phone?: string;
  address?: string;
  tagline?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  aboutExcerpt?: string;
  headerNotice?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  telegramUrl?: string;
  tiktokUrl?: string;
  taxPercent: number;
  deliveryFee: number;
  serviceCharge: number;
  currency: string;
  businessHours: string;
  paymentSettings: {
    cbeAccount: string;
    telebirrMobile: string;
    enableCard: boolean;
    enablePaypal: boolean;
  };
  deliveryOptions?: DeliveryOption[];
}

export interface RawMaterial {
  id: string;
  name: string;
  code: string;
  barcode?: string;
  category: string;
  brand?: string;
  unit: 'Liter' | 'Milliliter' | 'Gram' | 'Kilogram' | 'Piece' | 'Bottle' | 'Can' | 'Box' | 'Packet';
  unitOfMeasure?: string;
  openingQuantity: number;
  currentQuantity: number;
  purchasePrice: number;
  lastPurchasePrice?: number;
  averageCost?: number;
  movingAverageCost?: number;
  supplier: string;
  store: string;
  minStock: number;
  minStockLevel?: number;
  maxStock: number;
  salesPrice?: number;
  isBatchItem?: boolean;
  expiryDate?: string;
  remark?: string;
  enabled: boolean;
  image?: string;
}

export interface RawMaterialCategory {
  id: string;
  name: string;
  description?: string;
  image?: string;
  enabled: boolean;
}

export interface Store {
  id: string;
  name: string;
  code: string;
  manager: string;
  location: string;
  status: 'Active' | 'Inactive';
}

export interface Supplier {
  id: string;
  name: string;
  image?: string;
  contactPerson?: string;
  phone: string;
  address: string;
  email: string;
  TIN: string;
  remark?: string;
  balance?: number;
  balanceOwed?: number;
  statement?: { date: string; desc: string; amount: number; balance: number; voucherId?: string; }[];
  payments?: { date: string; amount: number; method: string; voucherId: string; }[];
}

export interface CustomerERP {
  id: string;
  name: string;
  image?: string;
  phone: string;
  address: string;
  TIN?: string;
  creditLimit: number;
  currentCredit: number;
  outstandingBalance: number;
  statement?: { date: string; desc: string; amount: number; balance: number; voucherId?: string; }[];
  payments?: { date: string; amount: number; method: string; voucherId: string; }[];
}

export interface StockInVoucher {
  id: string;
  voucherId: string;
  date: string;
  supplier: string;
  supplierId?: string;
  supplierName?: string;
  store?: string;
  storeId?: string;
  storeName?: string;
  fsNumber?: string;
  invoiceRef?: string;
  remark?: string;
  items: {
    materialId: string;
    rawMaterialId?: string;
    materialName: string;
    rawMaterialName?: string;
    quantity: number;
    quantityReceived?: number;
    unitPrice: number;
    unitCostPrice?: number;
    unitOfMeasure?: string;
    hasExpiry?: boolean;
    expiryDate?: string;
  }[];
  totalAmount: number;
}

export interface StoreTransferVoucher {
  id: string;
  voucherId: string;
  date: string;
  fromStore: string;
  toStore: string;
  items: {
    materialId: string;
    materialName: string;
    quantity: number;
  }[];
  remark?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  approvedDate?: string;
}

export type StoreTransfer = StoreTransferVoucher;

export interface PaymentTransaction {
  id: string;
  voucherId: string;
  date: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'Telebirr' | 'CBE Birr';
  screenshotUrl?: string;
  remark?: string;
}

export interface DamageVoucher {
  id: string;
  voucherId: string;
  date: string;
  materialId: string;
  materialName: string;
  quantity: number;
  store: string;
  reason: string;
  totalLossAmount: number;
}

export interface StaffFood {
  id: string;
  voucherId: string;
  employeeName: string;
  department: string;
  foodId: string;
  foodName: string;
  quantity: number;
  date: string;
}

export interface StoreRequest {
  id: string;
  voucherId: string;
  requestDate: string;
  store: string;
  fromStore?: string; // Requesting Store (e.g. Kitchen Store)
  toStore?: string;   // Fulfilling Store (e.g. Main Central Store)
  transferId?: string; // Linked Store Transfer Voucher ID
  materialId: string;
  materialName: string;
  quantity: number;
  remark?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface RecipeIngredient {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  isMain?: boolean; // Primary ingredient flag (Wana Gbat)
}

export interface Recipe {
  ingredients: RecipeIngredient[];
  ingredientCost: number;
  productionCost: number;
}

export interface BinCardEntry {
  id: string;
  materialId: string;
  date: string;
  type: 'Opening' | 'Stock In' | 'Transfer In' | 'Transfer Out' | 'Damage' | 'Production' | 'Sales' | 'Staff Meal' | 'Correction';
  qtyChange: number; // positive or negative
  balanceBefore: number;
  balanceAfter: number;
  referenceNo: string; // voucher id or order id or transaction id
  remark?: string;
}


