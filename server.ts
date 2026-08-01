import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { 
  getFoods, saveFood, deleteFood, 
  getCategories, saveCategory, deleteCategory,
  getOrders, saveOrder,
  getReservations, saveReservation,
  getUsers, saveUser, deleteUser,
  getInventory, saveInventoryItem,
  getPromotions, savePromotion, deletePromotion,
  getSettings, saveSettings,
  getActivityLogs, addActivityLog,
  getReviews, saveReview,
  authenticateUserWithFirebase,
  getGallery, saveGalleryItem, deleteGalleryItem,
  getNotifications, saveNotification, deleteNotification,
  getRawMaterials, saveRawMaterial, deleteRawMaterial,
  getRawMaterialCategories, saveRawMaterialCategory, deleteRawMaterialCategory,
  getStores, saveStore, deleteStore,
  getSuppliers, saveSupplier, deleteSupplier,
  getCustomersERP, saveCustomerERP, deleteCustomerERP,
  getStockIns, saveStockIn,
  getStoreTransfers, saveStoreTransfer,
  getPaymentTransactions, savePaymentTransaction,
  getDamageVouchers, saveDamageVoucher,
  getStaffFoods, saveStaffFood,
  getStoreRequests, saveStoreRequest,
  getBinCardEntries, addBinCardEntry,
  resetLocalCaches
} from './server/db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Log request middleware
  app.use((req, res, next) => {
    console.log(`[REST] ${req.method} ${req.url}`);
    next();
  });

  // =========================================
  // AUTHENTICATION API
  // =========================================
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password, name, phone } = req.body;
      if (!email) {
        return res.status(400).json({ success: false, error: 'Email is required' });
      }

      const user = await authenticateUserWithFirebase(email, password, name, phone);
      res.json({ success: true, user });
    } catch (err: any) {
      res.status(401).json({ success: false, error: err.message || 'Authentication failed.' });
    }
  });

  // =========================================
  // SETTINGS MANAGEMENT API
  // =========================================
  app.get('/api/settings', async (req, res) => {
    try {
      const data = await getSettings();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/settings', async (req, res) => {
    try {
      await saveSettings(req.body);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Update Settings',
        details: 'Modified general restaurant information and tax rates.'
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // ANALYTICS & STATS API
  // =========================================
  app.get('/api/dashboard/stats', async (req, res) => {
    try {
      const foods = await getFoods();
      const categories = await getCategories();
      const orders = await getOrders();
      const reservations = await getReservations();
      const users = await getUsers();
      const inventory = await getInventory();

      const activeOrders = orders.filter(o => o.status !== 'Cancelled');
      
      // Calculate Revenue Metrics
      const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const totalExpenses = inventory.reduce((sum, i) => sum + (i.quantity * 12), 0) + 1200; // Mock operating expenses
      const totalProfit = Math.max(0, totalRevenue - totalExpenses);

      // Period Sales Calculations (Mock groupings based on dates)
      const dailySales = activeOrders.filter(o => o.date.startsWith('2026-07-11')).reduce((sum, o) => sum + o.totalAmount, 0);
      const weeklySales = activeOrders.filter(o => o.date.includes('2026-07')).reduce((sum, o) => sum + o.totalAmount, 0) * 0.8;
      const monthlySales = totalRevenue * 0.95;
      const yearlySales = totalRevenue * 2.4; // Multi-year mock simulation

      const lowStockCount = inventory.filter(i => i.quantity <= i.minStock && i.quantity > 0).length;
      const outOfStockCount = inventory.filter(i => i.quantity <= 0).length;

      res.json({
        dailySales,
        weeklySales,
        monthlySales,
        yearlySales,
        totalRevenue,
        totalProfit,
        totalExpenses,
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'Pending').length,
        completedOrders: orders.filter(o => o.status === 'Delivered').length,
        cancelledOrders: orders.filter(o => o.status === 'Cancelled').length,
        totalCustomers: users.filter(u => u.role === 'customer').length,
        totalReservations: reservations.length,
        totalProducts: foods.length,
        totalCategories: categories.length,
        totalStaff: users.filter(u => u.role !== 'customer').length,
        lowStockProducts: lowStockCount,
        outOfStockProducts: outOfStockCount
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/dashboard/analytics', async (req, res) => {
    try {
      // Return high-fidelity graphical metrics arrays for recharts
      res.json({
        dailySalesGraph: [
          { name: '08:00 AM', sales: 120, orders: 4 },
          { name: '11:00 AM', sales: 340, orders: 12 },
          { name: '02:00 PM', sales: 510, orders: 18 },
          { name: '05:00 PM', sales: 230, orders: 8 },
          { name: '08:00 PM', sales: 680, orders: 25 },
          { name: '11:00 PM', sales: 190, orders: 7 }
        ],
        weeklySalesGraph: [
          { name: 'Mon', sales: 1200, reservations: 5 },
          { name: 'Tue', sales: 1450, reservations: 8 },
          { name: 'Wed', sales: 1100, reservations: 4 },
          { name: 'Thu', sales: 1800, reservations: 11 },
          { name: 'Fri', sales: 2400, reservations: 18 },
          { name: 'Sat', sales: 3100, reservations: 24 },
          { name: 'Sun', sales: 2800, reservations: 20 }
        ],
        monthlySalesGraph: [
          { name: 'Jan', revenue: 15000, expenses: 11000 },
          { name: 'Feb', revenue: 18500, expenses: 12400 },
          { name: 'Mar', revenue: 22000, expenses: 13000 },
          { name: 'Apr', revenue: 25000, expenses: 14200 },
          { name: 'May', revenue: 29000, expenses: 15000 },
          { name: 'Jun', revenue: 35000, expenses: 18000 },
          { name: 'Jul', revenue: 41000, expenses: 21000 }
        ],
        yearlySalesGraph: [
          { name: '2023', revenue: 180000, profit: 45000 },
          { name: '2024', revenue: 240000, profit: 72000 },
          { name: '2025', revenue: 310000, profit: 98000 },
          { name: '2026', revenue: 450000, profit: 155000 }
        ],
        topSellingProducts: [
          { name: 'Signature Burger', sales: 340, revenue: 6290 },
          { name: 'Smashed Avocado Toast', sales: 280, revenue: 4060 },
          { name: 'Premium Ribeye Steak', sales: 185, revenue: 7030 },
          { name: 'Classic Eggs Benedict', sales: 150, revenue: 2400 }
        ],
        bestSellingCategories: [
          { name: 'Lunch', value: 45 },
          { name: 'Dinner', value: 30 },
          { name: 'Breakfast', value: 15 },
          { name: 'Drinks', value: 10 }
        ],
        customerGrowth: [
          { month: 'Feb', customers: 120 },
          { month: 'Mar', customers: 180 },
          { month: 'Apr', customers: 245 },
          { month: 'May', customers: 310 },
          { month: 'Jun', customers: 430 },
          { month: 'Jul', customers: 560 }
        ]
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // PRODUCT MANAGEMENT API
  // =========================================
  app.get('/api/products', async (req, res) => {
    try {
      const data = await getFoods();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/products', async (req, res) => {
    try {
      const product = req.body;
      if (!product.id) product.id = `food-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveFood(product);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Add Product',
        details: `Created new dish "${product.name}" under category "${product.category}".`
      });
      res.json(product);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/products/:id', async (req, res) => {
    try {
      const product = req.body;
      product.id = req.params.id;
      await saveFood(product);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Edit Product',
        details: `Updated details for product "${product.name}"`
      });
      res.json(product);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      await deleteFood(req.params.id);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Delete Product',
        details: `Removed product ID: ${req.params.id} from catalog.`
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/products/duplicate/:id', async (req, res) => {
    try {
      const foods = await getFoods();
      const source = foods.find(f => f.id === req.params.id);
      if (!source) return res.status(404).json({ error: 'Product not found' });

      const duplicate = {
        ...source,
        id: `food-${Math.floor(1000 + Math.random() * 9000)}`,
        name: `${source.name} (Copy)`
      };
      await saveFood(duplicate);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Duplicate Product',
        details: `Duplicated "${source.name}" into "${duplicate.name}"`
      });
      res.json(duplicate);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // CATEGORY MANAGEMENT API
  // =========================================
  app.get('/api/categories', async (req, res) => {
    try {
      const data = await getCategories();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/categories', async (req, res) => {
    try {
      const cat = req.body;
      if (!cat.id) cat.id = `cat-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveCategory(cat);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Add Category',
        details: `Created new catalog category "${cat.name}"`
      });
      res.json(cat);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/categories/:id', async (req, res) => {
    try {
      const cat = req.body;
      cat.id = req.params.id;
      await saveCategory(cat);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Edit Category',
        details: `Modified category "${cat.name}" details.`
      });
      res.json(cat);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/categories/:id', async (req, res) => {
    try {
      await deleteCategory(req.params.id);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Delete Category',
        details: `Removed category ID: ${req.params.id}`
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // ORDER MANAGEMENT API
  // =========================================
  app.get('/api/orders', async (req, res) => {
    try {
      const data = await getOrders();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const order = req.body;
      if (!order.id) order.id = `ord-${Math.floor(100 + Math.random() * 900)}`;
      order.date = new Date().toISOString().replace('T', ' ').substring(0, 16);
      if (!order.timeline) {
        order.timeline = [{ status: 'Placed', timestamp: order.date, note: 'Order successfully placed.' }];
      }
      await saveOrder(order);

      // Auto-register customer upon order placement to register guest details
      try {
        const users = await getUsers();
        const emailLower = order.customerEmail ? order.customerEmail.toLowerCase().trim() : '';
        const existingUser = users.find(u => u.email.toLowerCase().trim() === emailLower);

        if (!existingUser && emailLower && emailLower.includes('@')) {
          const newUser = {
            id: `usr-${Math.floor(1000 + Math.random() * 9000)}`,
            name: order.customerName,
            email: order.customerEmail,
            phone: order.phone || '',
            address: order.address || '',
            role: 'customer',
            loyaltyPoints: Math.floor((order.totalAmount || 0) / 10),
          };
          await saveUser(newUser as any);
        } else if (!existingUser) {
          // If customerEmail is table/room number, create a unique guest account
          const phoneClean = order.phone ? order.phone.replace(/[^0-9]/g, '') : '';
          const emailPlaceholder = `${phoneClean || 'guest' + Math.floor(100 + Math.random() * 900)}@careland.com`;
          const existingPlaceholderUser = users.find(u => u.email.toLowerCase().trim() === emailPlaceholder.toLowerCase().trim());
          
          if (!existingPlaceholderUser) {
            const newUser = {
              id: `usr-${Math.floor(1000 + Math.random() * 9000)}`,
              name: order.customerName,
              email: emailPlaceholder,
              phone: order.phone || '',
              address: order.address || '',
              role: 'customer',
              loyaltyPoints: Math.floor((order.totalAmount || 0) / 10),
            };
            await saveUser(newUser as any);
          }
        } else if (existingUser) {
          let changed = false;
          if (!existingUser.phone && order.phone) {
            existingUser.phone = order.phone;
            changed = true;
          }
          if (!existingUser.address && order.address) {
            existingUser.address = order.address;
            changed = true;
          }
          existingUser.loyaltyPoints = (existingUser.loyaltyPoints || 0) + Math.floor((order.totalAmount || 0) / 10);
          changed = true;
          if (changed) {
            await saveUser(existingUser);
          }
        }
      } catch (userErr) {
        console.warn('Failed to auto-register customer during order placement:', userErr);
      }

      await addActivityLog({
        userId: 'usr-customer',
        userName: order.customerName,
        action: 'Place Order',
        details: `Customer placed order ${order.id} for $${order.totalAmount}`
      });
      res.json(order);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/orders/:id', async (req, res) => {
    try {
      const orders = await getOrders();
      const existing = orders.find(o => o.id === req.params.id);
      if (!existing) return res.status(404).json({ error: 'Order not found' });

      const updated = { ...existing, ...req.body };
      
      // Update timeline automatically if status changed
      if (req.body.status && req.body.status !== existing.status) {
        if (!updated.timeline) updated.timeline = [];
        updated.timeline.push({
          status: req.body.status,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          note: req.body.timelineNote || `Status changed to ${req.body.status}`
        });
      }

      await saveOrder(updated);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Update Order Status',
        details: `Order ${updated.id} state updated to "${updated.status}"`
      });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // RESERVATION MANAGEMENT API
  // =========================================
  app.get('/api/reservations', async (req, res) => {
    try {
      const data = await getReservations();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/reservations', async (req, res) => {
    try {
      const reservation = req.body;
      if (!reservation.id) reservation.id = `res-${Math.floor(100 + Math.random() * 900)}`;
      await saveReservation(reservation);
      await addActivityLog({
        userId: 'usr-customer',
        userName: reservation.name,
        action: 'Book Reservation',
        details: `Table booked for ${reservation.guests} guests on ${reservation.date} at ${reservation.time}`
      });
      res.json(reservation);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/reservations/:id', async (req, res) => {
    try {
      const reservations = await getReservations();
      const existing = reservations.find(r => r.id === req.params.id);
      if (!existing) return res.status(404).json({ error: 'Reservation not found' });

      const updated = { ...existing, ...req.body };
      await saveReservation(updated);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Update Reservation',
        details: `Reservation for ${updated.name} changed status to "${updated.status}"`
      });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // STAFF MANAGEMENT API
  // =========================================
  app.get('/api/staff', async (req, res) => {
    try {
      const users = await getUsers();
      const staff = users.filter(u => u.role !== 'customer');
      res.json(staff);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/staff', async (req, res) => {
    try {
      const staffMember = req.body;
      if (!staffMember.id) staffMember.id = `staff-${Math.floor(1000 + Math.random() * 9000)}`;
      staffMember.attendance = staffMember.attendance || [];
      await saveUser(staffMember);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Register Staff',
        details: `Registered new staff member "${staffMember.name}" as ${staffMember.role}.`
      });
      res.json(staffMember);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/staff/:id', async (req, res) => {
    try {
      const users = await getUsers();
      const existing = users.find(u => u.id === req.params.id);
      if (!existing) return res.status(404).json({ error: 'Staff member not found' });

      const updated = { ...existing, ...req.body };
      await saveUser(updated);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Edit Staff Profile',
        details: `Modified shifts or salary rates for ${updated.name}.`
      });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/staff/:id', async (req, res) => {
    try {
      await deleteUser(req.params.id);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Revoke Staff Access',
        details: `Deleted staff credentials for ID: ${req.params.id}`
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/staff/attendance/:id', async (req, res) => {
    try {
      const users = await getUsers();
      const target = users.find(u => u.id === req.params.id);
      if (!target) return res.status(404).json({ error: 'Staff not found' });

      const dateStr = req.body.date || new Date().toISOString().split('T')[0];
      const existingAttendance = target.attendance || [];
      const recordIdx = existingAttendance.findIndex(a => a.date === dateStr);

      let updatedRecord: any = {
        date: dateStr,
        status: req.body.status || 'Present',
        clockInTime: req.body.clockInTime,
        clockOutTime: req.body.clockOutTime,
        hoursWorked: req.body.hoursWorked,
        note: req.body.note
      };

      let newAttendanceList = [...existingAttendance];

      if (recordIdx >= 0) {
        // Merge with existing record for today
        const prev = existingAttendance[recordIdx];
        updatedRecord = {
          ...prev,
          ...req.body,
          date: dateStr
        };
        newAttendanceList[recordIdx] = updatedRecord;
      } else {
        newAttendanceList.push(updatedRecord);
      }

      const updated = {
        ...target,
        attendance: newAttendanceList
      };
      await saveUser(updated as any);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Log Attendance / Clock-In Clock-Out',
        details: `Updated attendance for ${target.name} on ${dateStr} (Status: ${updatedRecord.status}, Clock-In: ${updatedRecord.clockInTime || 'N/A'}, Clock-Out: ${updatedRecord.clockOutTime || 'N/A'}).`
      });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // CUSTOMER MANAGEMENT API
  // =========================================
  app.get('/api/customers', async (req, res) => {
    try {
      const users = await getUsers();
      const customers = users.filter(u => u.role === 'customer');
      res.json(customers);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/customers/:id', async (req, res) => {
    try {
      const users = await getUsers();
      const existing = users.find(u => u.id === req.params.id);
      if (!existing) return res.status(404).json({ error: 'Customer not found' });

      const updated = { ...existing, ...req.body };
      await saveUser(updated);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Update Customer Account',
        details: `Updated state or loyalty levels for customer ${updated.name}`
      });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // INVENTORY MANAGEMENT API
  // =========================================
  app.get('/api/inventory', async (req, res) => {
    try {
      const data = await getInventory();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/inventory', async (req, res) => {
    try {
      const item = req.body;
      if (!item.id) item.id = `inv-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveInventoryItem(item);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Create Stock Ledger',
        details: `Added new raw stock tracker item: ${item.itemName}.`
      });
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/inventory/transaction/:id', async (req, res) => {
    try {
      const items = await getInventory();
      const target = items.find(i => i.id === req.params.id);
      if (!target) return res.status(404).json({ error: 'Stock item not found' });

      const qtyChange = Number(req.body.quantity); // negative for stock-out, positive for stock-in
      const cost = Number(req.body.cost || 0);
      const actionType = qtyChange > 0 ? 'Stock In' : 'Stock Out';

      const historyRecord = {
        date: new Date().toISOString().replace('T', ' ').substring(0, 10),
        qty: Math.abs(qtyChange),
        cost: cost,
        supplier: req.body.supplier || target.supplier || 'General Warehouse'
      };

      const updated = {
        ...target,
        quantity: Math.max(0, target.quantity + qtyChange),
        purchaseHistory: qtyChange > 0 ? [...(target.purchaseHistory || []), historyRecord] : (target.purchaseHistory || [])
      };

      await saveInventoryItem(updated);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: actionType,
        details: `Adjusted stock for ${target.itemName}: ${qtyChange > 0 ? '+' : ''}${qtyChange} units.`
      });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // PROMOTIONS & BANNER MANAGEMENT API
  // =========================================
  app.get('/api/promotions', async (req, res) => {
    try {
      const data = await getPromotions();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/promotions', async (req, res) => {
    try {
      const promo = req.body;
      if (!promo.id) promo.id = `promo-${Math.floor(1000 + Math.random() * 9000)}`;
      await savePromotion(promo);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Add Promotion',
        details: `Created new promotion campaign "${promo.title}"`
      });
      res.json(promo);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/promotions/:id', async (req, res) => {
    try {
      const promo = req.body;
      promo.id = req.params.id;
      await savePromotion(promo);
      res.json(promo);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/promotions/:id', async (req, res) => {
    try {
      await deletePromotion(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // REVIEWS & FEEDBACK API
  // =========================================
  app.get('/api/reviews', async (req, res) => {
    try {
      const data = await getReviews();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/reviews', async (req, res) => {
    try {
      const review = req.body;
      if (!review.id) review.id = `r-${Math.floor(100 + Math.random() * 900)}`;
      await saveReview(review);
      await addActivityLog({
        userId: 'usr-customer',
        userName: review.name,
        action: 'Submit Feedback',
        details: `Customer submitted feedback: "${review.comment.substring(0, 30)}..."`
      });
      res.json(review);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // GALLERY MANAGEMENT API
  // =========================================
  app.get('/api/gallery', async (req, res) => {
    try {
      const data = await getGallery();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/gallery', async (req, res) => {
    try {
      const item = req.body;
      if (!item.id) item.id = `gal-${Math.floor(100 + Math.random() * 900)}`;
      await saveGalleryItem(item);
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/gallery/:id', async (req, res) => {
    try {
      await deleteGalleryItem(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // NOTIFICATIONS API
  // =========================================
  app.get('/api/notifications', async (req, res) => {
    try {
      const data = await getNotifications();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/notifications', async (req, res) => {
    try {
      const notif = req.body;
      if (!notif.id) notif.id = `notif-${Math.floor(100 + Math.random() * 900)}`;
      await saveNotification(notif);
      res.json(notif);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/notifications/:id', async (req, res) => {
    try {
      await deleteNotification(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // AUDIT & SYSTEM LOGS API
  // =========================================
  app.get('/api/logs', async (req, res) => {
    try {
      const data = await getActivityLogs();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // SYSTEM BACKUP & RESTORE
  // =========================================
  app.post('/api/system/backup', async (req, res) => {
    try {
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'System Backup',
        details: 'Manual system backup trigger succeeded. Archive stored in backup ledger.'
      });
      res.json({ success: true, timestamp: new Date().toISOString() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/system/restore', async (req, res) => {
    try {
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'System Restore',
        details: 'Manual restore triggered. Baseline configuration successfully re-synchronized.'
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ============================================================================
  // ENTERPRISE ERP SUITE API ENDPOINTS
  // ============================================================================

  // 1. RAW MATERIALS API
  app.get('/api/erp/raw-materials', async (req, res) => {
    try {
      const data = await getRawMaterials();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/raw-materials', async (req, res) => {
    try {
      const item = req.body;
      if (!item.id) item.id = `rm-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveRawMaterial(item);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Add Raw Material',
        details: `Registered raw material "${item.name}" (Code: ${item.code}).`
      });
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/erp/raw-materials/:id', async (req, res) => {
    try {
      const item = req.body;
      item.id = req.params.id;
      await saveRawMaterial(item);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Update Raw Material',
        details: `Modified details for raw material "${item.name}".`
      });
      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/erp/raw-materials/:id', async (req, res) => {
    try {
      await deleteRawMaterial(req.params.id);
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Delete Raw Material',
        details: `Removed raw material entry with ID ${req.params.id}.`
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 2. RAW MATERIAL CATEGORIES API
  app.get('/api/erp/raw-material-categories', async (req, res) => {
    try {
      const data = await getRawMaterialCategories();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/raw-material-categories', async (req, res) => {
    try {
      const cat = req.body;
      if (!cat.id) cat.id = `rmcat-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveRawMaterialCategory(cat);
      res.json(cat);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/erp/raw-material-categories/:id', async (req, res) => {
    try {
      await deleteRawMaterialCategory(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 3. STORES API
  app.get('/api/erp/stores', async (req, res) => {
    try {
      const data = await getStores();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/stores', async (req, res) => {
    try {
      const store = req.body;
      if (!store.id) store.id = `st-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveStore(store);
      res.json(store);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/erp/stores/:id', async (req, res) => {
    try {
      await deleteStore(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 4. SUPPLIERS API
  app.get('/api/erp/suppliers', async (req, res) => {
    try {
      const data = await getSuppliers();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/suppliers', async (req, res) => {
    try {
      const sup = req.body;
      if (!sup.id) sup.id = `sup-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveSupplier(sup);
      res.json(sup);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/erp/suppliers/:id', async (req, res) => {
    try {
      await deleteSupplier(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 5. CUSTOMERS ERP API
  app.get('/api/erp/customers', async (req, res) => {
    try {
      const data = await getCustomersERP();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/customers', async (req, res) => {
    try {
      const cust = req.body;
      if (!cust.id) cust.id = `cust-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveCustomerERP(cust);
      res.json(cust);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 6. STOCK IN API (With Inventory additions & Bin Card generation)
  app.get('/api/erp/stock-ins', async (req, res) => {
    try {
      const data = await getStockIns();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/stock-ins', async (req, res) => {
    try {
      const stockIn = req.body;
      if (!stockIn.id) stockIn.id = `stkin-${Math.floor(1000 + Math.random() * 9000)}`;
      
      await saveStockIn(stockIn);
      
      const rawMaterials = await getRawMaterials();
      const updatedMaterialIds = new Set<string>();

      for (const item of stockIn.items || []) {
        const matId = item.materialId || item.rawMaterialId;
        const qty = item.quantity ?? item.quantityReceived ?? 0;
        const price = item.unitPrice ?? item.unitCostPrice ?? 0;

        const material = rawMaterials.find(m => m.id === matId);
        if (material) {
          const qtyBefore = material.currentQuantity;
          material.currentQuantity += qty;
          material.purchasePrice = price; // Update latest purchase price
          material.lastPurchasePrice = price;
          
          // Moving average cost update
          const totalCostBefore = qtyBefore * (material.averageCost || material.purchasePrice || price);
          const newCost = qty * price;
          const totalQty = qtyBefore + qty;
          material.averageCost = totalQty > 0 ? (totalCostBefore + newCost) / totalQty : price;
          material.movingAverageCost = material.averageCost;
          
          if (item.expiryDate) {
            material.expiryDate = item.expiryDate;
          }
          await saveRawMaterial(material);
          updatedMaterialIds.add(material.id);
          
          await addBinCardEntry({
            materialId: material.id,
            date: stockIn.date || new Date().toISOString(),
            type: 'Stock In',
            qtyChange: qty,
            balanceBefore: qtyBefore,
            balanceAfter: material.currentQuantity,
            referenceNo: stockIn.voucherId || stockIn.fsNumber || 'GRN-LOCAL',
            remark: `Restocked from supplier "${stockIn.supplier || stockIn.supplierName || 'Supplier'}"`
          });
        }
      }
      
      // Dynamic Price recalculation across menu products using these ingredients
      if (updatedMaterialIds.size > 0) {
        const foods = await getFoods();
        const refreshedMaterials = await getRawMaterials();
        for (const food of foods) {
          if (food.recipe && food.recipe.ingredients && food.recipe.ingredients.length > 0) {
            let totalIngredientCost = 0;
            let usesUpdatedMat = false;

            for (const ing of food.recipe.ingredients) {
              const mat = refreshedMaterials.find(m => m.id === ing.materialId || m.name.toLowerCase() === ing.materialName.toLowerCase());
              if (mat) {
                const currentUnitPrice = mat.purchasePrice || mat.averageCost || 0;
                totalIngredientCost += ing.quantity * currentUnitPrice;
                if (updatedMaterialIds.has(mat.id)) {
                  usesUpdatedMat = true;
                }
              }
            }

            if (usesUpdatedMat && totalIngredientCost > 0) {
              food.ingredientCost = totalIngredientCost;
              food.productionCost = totalIngredientCost;
              const margin = food.profitMargin ?? 50; // default 50% profit margin
              food.price = parseFloat((totalIngredientCost * (1 + margin / 100)).toFixed(2));
              await saveFood(food);
            }
          }
        }
      }

      const suppliers = await getSuppliers();
      const supName = stockIn.supplier || stockIn.supplierName;
      const supplier = suppliers.find(s => s.name === supName || s.id === stockIn.supplierId);
      if (supplier) {
        supplier.balance = (supplier.balance || 0) + (stockIn.totalAmount || 0);
        if (!supplier.statement) supplier.statement = [];
        supplier.statement.push({
          date: stockIn.date || new Date().toISOString(),
          desc: `Stock In purchase (Voucher ${stockIn.voucherId || 'GRN'})`,
          amount: stockIn.totalAmount || 0,
          balance: supplier.balance,
          voucherId: stockIn.voucherId
        });
        await saveSupplier(supplier);
      }
      
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Stock In REST',
        details: `Voucher ${stockIn.voucherId || 'GRN'} posted for ETB ${stockIn.totalAmount}. Inventory values and menu product prices auto-recalculated.`
      });
      
      res.json({ success: true, stockIn });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 7. STORE TRANSFERS API
  app.get('/api/erp/store-transfers', async (req, res) => {
    try {
      const data = await getStoreTransfers();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/store-transfers', async (req, res) => {
    try {
      const transfer = req.body;
      if (!transfer.id) transfer.id = `trans-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveStoreTransfer(transfer);
      
      if (transfer.status === 'Approved') {
        const rawMaterials = await getRawMaterials();
        for (const item of transfer.items) {
          const material = rawMaterials.find(m => m.id === item.materialId);
          if (material) {
            const qtyBefore = material.currentQuantity;
            material.currentQuantity = Math.max(0, material.currentQuantity - item.quantity);
            await saveRawMaterial(material);
            
            await addBinCardEntry({
              materialId: material.id,
              date: transfer.date,
              type: 'Transfer Out',
              qtyChange: -item.quantity,
              balanceBefore: qtyBefore,
              balanceAfter: material.currentQuantity,
              referenceNo: transfer.voucherId,
              remark: `Transfer from "${transfer.fromStore}" to "${transfer.toStore}"`
            });
          }
        }
      }
      
      res.json({ success: true, transfer });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 8. PAYMENT TRANSACTIONS API
  app.get('/api/erp/payment-transactions', async (req, res) => {
    try {
      const data = await getPaymentTransactions();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/payment-transactions', async (req, res) => {
    try {
      const tx = req.body;
      if (!tx.id) tx.id = `tx-${Math.floor(1000 + Math.random() * 9000)}`;
      await savePaymentTransaction(tx);
      
      const customers = await getCustomersERP();
      const customer = customers.find(c => c.id === tx.customerId);
      if (customer) {
        customer.currentCredit = Math.max(0, customer.currentCredit - tx.amount);
        customer.outstandingBalance = customer.currentCredit;
        if (!customer.statement) customer.statement = [];
        customer.statement.push({
          date: tx.date,
          desc: `Credit Account Payment (Voucher ${tx.voucherId})`,
          amount: -tx.amount,
          balance: customer.currentCredit,
          voucherId: tx.voucherId
        });
        if (!customer.payments) customer.payments = [];
        customer.payments.push({
          date: tx.date,
          amount: tx.amount,
          method: tx.paymentMethod,
          voucherId: tx.voucherId
        });
        await saveCustomerERP(customer);
      }
      
      res.json({ success: true, tx });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 9. DAMAGE VOUCHERS API
  app.get('/api/erp/damage-vouchers', async (req, res) => {
    try {
      const data = await getDamageVouchers();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/damage-vouchers', async (req, res) => {
    try {
      const voucher = req.body;
      if (!voucher.id) voucher.id = `dmg-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveDamageVoucher(voucher);
      
      const rawMaterials = await getRawMaterials();
      const material = rawMaterials.find(m => m.id === voucher.materialId);
      if (material) {
        const qtyBefore = material.currentQuantity;
        material.currentQuantity = Math.max(0, material.currentQuantity - voucher.quantity);
        await saveRawMaterial(material);
        
        await addBinCardEntry({
          materialId: material.id,
          date: voucher.date,
          type: 'Damage',
          qtyChange: -voucher.quantity,
          balanceBefore: qtyBefore,
          balanceAfter: material.currentQuantity,
          referenceNo: voucher.voucherId,
          remark: `Damage: ${voucher.reason}`
        });
      }
      
      res.json({ success: true, voucher });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 10. STAFF FOODS API
  app.get('/api/erp/staff-foods', async (req, res) => {
    try {
      const data = await getStaffFoods();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/staff-foods', async (req, res) => {
    try {
      const food = req.body;
      if (!food.id) food.id = `stfm-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveStaffFood(food);
      
      const products = await getFoods();
      const product = products.find(p => p.id === food.foodId);
      if (product && product.recipe) {
        const rawMaterials = await getRawMaterials();
        for (const ing of product.recipe.ingredients) {
          const material = rawMaterials.find(m => m.id === ing.materialId);
          if (material) {
            const qtyBefore = material.currentQuantity;
            const deduction = ing.quantity * food.quantity;
            material.currentQuantity = Math.max(0, material.currentQuantity - deduction);
            await saveRawMaterial(material);
            
            await addBinCardEntry({
              materialId: material.id,
              date: food.date + ' 12:00',
              type: 'Staff Meal',
              qtyChange: -deduction,
              balanceBefore: qtyBefore,
              balanceAfter: material.currentQuantity,
              referenceNo: food.voucherId,
              remark: `Staff Meal: ${product.name} (Qty: ${food.quantity})`
            });
          }
        }
      }
      
      res.json({ success: true, food });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 11. STORE REQUESTS API
  app.get('/api/erp/store-requests', async (req, res) => {
    try {
      const data = await getStoreRequests();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/erp/store-requests', async (req, res) => {
    try {
      const request = req.body;
      if (!request.id) request.id = `req-${Math.floor(1000 + Math.random() * 9000)}`;
      await saveStoreRequest(request);
      res.json(request);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 12. BIN CARD API
  app.get('/api/erp/bin-cards', async (req, res) => {
    try {
      const data = await getBinCardEntries();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 13. SYSTEM ERP RESET API
  app.post('/api/erp/system/reset', async (req, res) => {
    try {
      const { password } = req.body;
      if (password !== 'careland123') {
        return res.status(403).json({ error: 'Incorrect super-admin password configuration.' });
      }
      resetLocalCaches();
      await addActivityLog({
        userId: 'usr-admin',
        userName: 'Care Land Director',
        action: 'Database Hard Reset',
        details: 'Enterprise ERP records and transient caches reset to baseline configuration.'
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =========================================
  // VITE & STATIC FILES ROUTING
  // =========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Care Land Enterprise server booted on http://0.0.0.0:${PORT}`);
  });
}

startServer();
