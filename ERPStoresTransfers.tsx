import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Store, StoreTransferVoucher, RawMaterial } from '../types';
import { CareLandLogo } from './CareLandLogo';
import { 
  Plus, Trash2, Check, X, ArrowLeftRight, HardDrive, RefreshCw, 
  MapPin, AlertTriangle, FileText, Printer, Eye, Sparkles, 
  Download, FileSpreadsheet, Search, Filter, Clock, UserCheck, 
  Bell, ShieldCheck, QrCode, Barcode, ChevronRight, Calendar, 
  ArrowUpRight, SlidersHorizontal, Layers, Package, Box, Edit3, 
  CheckCircle2, XCircle, AlertCircle, Building2, Store as StoreIcon,
  ChevronDown, Copy, CheckCheck, TrendingUp, Send, CheckSquare
} from 'lucide-react';

interface ERPStoresTransfersProps {
  showToast?: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

// Vector QR Code Component
const QRCodeSVG: React.FC<{ value: string }> = ({ value }) => (
  <div className="bg-white p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm inline-block">
    <svg viewBox="0 0 100 100" className="w-20 h-20">
      <rect x="5" y="5" width="28" height="28" rx="4" fill="none" stroke="#6D28D9" strokeWidth="6" />
      <rect x="12" y="12" width="14" height="14" rx="2" fill="#6D28D9" />
      <rect x="67" y="5" width="28" height="28" rx="4" fill="none" stroke="#111827" strokeWidth="6" />
      <rect x="74" y="12" width="14" height="14" rx="2" fill="#8B5CF6" />
      <rect x="5" y="67" width="28" height="28" rx="4" fill="none" stroke="#111827" strokeWidth="6" />
      <rect x="12" y="74" width="14" height="14" rx="2" fill="#8B5CF6" />
      <rect x="42" y="8" width="8" height="8" rx="1" fill="#111827" />
      <rect x="52" y="18" width="8" height="8" rx="1" fill="#6D28D9" />
      <rect x="42" y="28" width="8" height="8" rx="1" fill="#111827" />
      <rect x="8" y="42" width="8" height="8" rx="1" fill="#8B5CF6" />
      <rect x="22" y="48" width="8" height="8" rx="1" fill="#111827" />
      <rect x="42" y="42" width="16" height="16" rx="2" fill="#6D28D9" />
      <rect x="68" y="42" width="8" height="8" rx="1" fill="#111827" />
      <rect x="82" y="48" width="8" height="8" rx="1" fill="#8B5CF6" />
      <rect x="42" y="68" width="8" height="8" rx="1" fill="#111827" />
      <rect x="52" y="78" width="16" height="8" rx="1" fill="#6D28D9" />
      <rect x="78" y="68" width="8" height="18" rx="1" fill="#111827" />
    </svg>
    <p className="text-[9px] font-mono font-black text-center text-slate-600 dark:text-slate-400 mt-1 uppercase tracking-wider">{value}</p>
  </div>
);

// Vector Barcode Component
const BarcodeSVG: React.FC<{ value: string }> = ({ value }) => (
  <div className="bg-white p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm inline-flex flex-col items-center">
    <svg viewBox="0 0 200 40" className="w-48 h-10">
      <rect x="0" y="0" width="4" height="40" fill="#111827" />
      <rect x="6" y="0" width="2" height="40" fill="#111827" />
      <rect x="12" y="0" width="6" height="40" fill="#6D28D9" />
      <rect x="22" y="0" width="2" height="40" fill="#111827" />
      <rect x="28" y="0" width="8" height="40" fill="#111827" />
      <rect x="40" y="0" width="4" height="40" fill="#8B5CF6" />
      <rect x="48" y="0" width="2" height="40" fill="#111827" />
      <rect x="54" y="0" width="6" height="40" fill="#111827" />
      <rect x="64" y="0" width="4" height="40" fill="#6D28D9" />
      <rect x="72" y="0" width="8" height="40" fill="#111827" />
      <rect x="84" y="0" width="2" height="40" fill="#111827" />
      <rect x="90" y="0" width="6" height="40" fill="#8B5CF6" />
      <rect x="100" y="0" width="4" height="40" fill="#111827" />
      <rect x="108" y="0" width="8" height="40" fill="#111827" />
      <rect x="120" y="0" width="2" height="40" fill="#6D28D9" />
      <rect x="126" y="0" width="6" height="40" fill="#111827" />
      <rect x="136" y="0" width="4" height="40" fill="#111827" />
      <rect x="144" y="0" width="8" height="40" fill="#8B5CF6" />
      <rect x="156" y="0" width="2" height="40" fill="#111827" />
      <rect x="162" y="0" width="6" height="40" fill="#111827" />
      <rect x="172" y="0" width="4" height="40" fill="#6D28D9" />
      <rect x="180" y="0" width="8" height="40" fill="#111827" />
      <rect x="192" y="0" width="4" height="40" fill="#111827" />
    </svg>
    <span className="text-[10px] font-mono font-black text-slate-700 dark:text-slate-300 tracking-widest mt-1">*{value}*</span>
  </div>
);

export const ERPStoresTransfers: React.FC<ERPStoresTransfersProps> = ({ showToast }) => {
  const { 
    stores, storeTransfers, rawMaterials, addStore, deleteStore, 
    addStoreTransfer, approveStoreTransfer, deleteStoreTransfer, currentUser 
  } = useApp();

  // State controls
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [showBulkTransferModal, setShowBulkTransferModal] = useState(false);

  // Search & Filter controls
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceStoreFilter, setSourceStoreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'items'>('newest');

  // Register Store Form
  const [newStoreName, setNewStoreName] = useState('');
  const [newStoreCode, setNewStoreCode] = useState('');
  const [newStoreLocation, setNewStoreLocation] = useState('');
  const [newStoreManager, setNewStoreManager] = useState('');

  // Bulk Transfer Form State
  const [trfFrom, setTrfFrom] = useState('');
  const [trfTo, setTrfTo] = useState('');
  const [trfRemarks, setTrfRemarks] = useState('');
  const [trfRequestedBy, setTrfRequestedBy] = useState(currentUser?.name || 'Kitchen Chef');
  const [trfItems, setTrfItems] = useState<{ materialId: string; quantity: number }[]>([
    { materialId: '', quantity: 1 }
  ]);

  // Selected Voucher for Glassmorphism Modal View
  const [selectedVoucher, setSelectedVoucher] = useState<any | null>(null);

  // Printable Receipt Modal State
  const [printableReceipt, setPrintableReceipt] = useState<{
    voucherId: string;
    date: string;
    fromStore: string;
    toStore: string;
    status: string;
    requestedBy?: string;
    approvedBy?: string;
    remark?: string;
    items: { materialName: string; quantity: number; unit?: string; image?: string; unitPrice?: number }[];
  } | null>(null);

  // View Store Stock Modal State
  const [viewStoreStock, setViewStoreStock] = useState<{
    storeName: string;
    storeCode: string;
    items: RawMaterial[];
  } | null>(null);

  // Copy indicator
  const [copiedVoucherId, setCopiedVoucherId] = useState<string | null>(null);

  // Default initial stores fallback if empty
  const defaultStoreOptions = [
    { name: 'Main Central Warehouse', code: 'WH-MAIN' },
    { name: 'Kitchen Store', code: 'ST-KIT' },
    { name: 'Beverage & Bar Store', code: 'ST-BAR' },
    { name: 'Cold Storage Room', code: 'ST-COLD' },
    { name: 'Bakery & Pastry Store', code: 'ST-BAK' }
  ];

  // Submit Register New Store
  const handleAddStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName.trim() || !newStoreCode.trim()) return;
    await addStore({
      name: newStoreName.trim(),
      code: newStoreCode.toUpperCase().trim(),
      location: newStoreLocation.trim() || 'Central Branch',
      manager: newStoreManager.trim() || 'Store Supervisor',
      status: 'Active'
    });
    setNewStoreName('');
    setNewStoreCode('');
    setNewStoreLocation('');
    setNewStoreManager('');
    setShowAddStoreModal(false);
    if (showToast) showToast(`የስቶር አድራሻ "${newStoreName}" በተሳካ ሁኔታ ተመዝግቧል!`, 'success');
  };

  // Add Item Row in Bulk Transfer Form
  const handleAddItemRow = () => {
    setTrfItems([...trfItems, { materialId: '', quantity: 1 }]);
  };

  // Remove Item Row
  const handleRemoveItemRow = (index: number) => {
    if (trfItems.length === 1) return;
    setTrfItems(trfItems.filter((_, i) => i !== index));
  };

  // Handle Item Row Change
  const handleItemChange = (index: number, field: 'materialId' | 'quantity', value: any) => {
    const updated = [...trfItems];
    if (field === 'quantity') {
      updated[index].quantity = Math.max(0.1, parseFloat(value) || 0);
    } else {
      updated[index].materialId = value;
    }
    setTrfItems(updated);
  };

  // Submit Bulk Transfer
  const handleAddTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trfFrom || !trfTo) {
      alert('እባክዎን የላኪ እና የተቀባይ ስቶሮችን ይምረጡ (Please select source & destination stores).');
      return;
    }
    if (trfFrom === trfTo) {
      alert('የላኪ እና የተቀባይ ስቶሮች ተመሳሳይ መሆን አይችሉም (Source and Destination stores cannot be identical).');
      return;
    }

    const validItems = trfItems.filter(i => i.materialId && i.quantity > 0);
    if (validItems.length === 0) {
      alert('እባክዎን ቢያንስ አንድ የሚተላለፍ ግብዓት ይምረጡ (Select at least one ingredient to transfer).');
      return;
    }

    const voucherBatchId = `TRF-${Math.floor(100000 + Math.random() * 900000)}`;

    const transferItemsList = validItems.map(item => {
      const material = rawMaterials.find(m => m.id === item.materialId);
      return {
        materialId: item.materialId,
        materialName: material ? material.name : 'Unknown Ingredient',
        quantity: item.quantity
      };
    });

    await addStoreTransfer({
      voucherId: voucherBatchId,
      date: new Date().toISOString().split('T')[0],
      fromStore: trfFrom,
      toStore: trfTo,
      items: transferItemsList,
      remark: trfRemarks.trim() || `Enterprise Bulk Transfer requested by ${trfRequestedBy}`,
      status: 'Pending'
    });

    if (showToast) showToast(`የስቶር ዝውውር በቮቸር ቁጥር #${voucherBatchId} ተመዝግቧል!`, 'success');

    // Reset
    setTrfFrom('');
    setTrfTo('');
    setTrfRemarks('');
    setTrfItems([{ materialId: '', quantity: 1 }]);
    setShowBulkTransferModal(false);
  };

  // Quick Action to open Bulk Transfer modal pre-configured with store
  const handleQuickTransferFrom = (storeName: string) => {
    setTrfFrom(storeName);
    setShowBulkTransferModal(true);
  };

  const handleQuickTransferTo = (storeName: string) => {
    setTrfTo(storeName);
    setShowBulkTransferModal(true);
  };

  // Open Store Stock List Modal
  const handleViewStoreStock = (storeName: string, storeCode: string) => {
    const storeIngredients = rawMaterials.filter(m => 
      !m.store || m.store === storeName || m.store === 'All Stores' || storeName.includes('Central')
    );
    setViewStoreStock({
      storeName,
      storeCode,
      items: storeIngredients
    });
  };

  // Handle Approve / Reject Transfer
  const handleApprove = async (transferId: string, status: 'Approved' | 'Rejected') => {
    await approveStoreTransfer(transferId, status, currentUser?.name || 'Central Manager');
    if (showToast) showToast(`የዝውውር ቮቸር #${transferId} ወደ ${status} ተቀይሯል!`, status === 'Approved' ? 'success' : 'warning');
  };

  // Export CSV Functionality
  const handleExportCSV = () => {
    const headers = ['Voucher ID', 'Date', 'Source Store', 'Destination Store', 'Items Count', 'Status', 'Approved By', 'Remarks'];
    const rows = filteredTransfers.map(t => {
      const itemsCount = t.items ? t.items.length : 1;
      const fromS = t.fromStore || (t as any).fromStoreId || 'Main Central Store';
      const toS = t.toStore || (t as any).toStoreId || 'Kitchen Store';
      return [
        t.voucherId || t.id,
        t.date,
        `"${fromS}"`,
        `"${toS}"`,
        itemsCount,
        t.status,
        `"${t.approvedBy || 'Pending Review'}"`,
        `"${(t.remark || '').replace(/"/g, '""')}"`
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BEZI_Store_Transfers_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (showToast) showToast('Store transfers report exported as CSV!', 'success');
  };

  // Copy Voucher ID helper
  const handleCopyVoucherId = (vId: string) => {
    navigator.clipboard.writeText(vId);
    setCopiedVoucherId(vId);
    setTimeout(() => setCopiedVoucherId(null), 2000);
    if (showToast) showToast(`Voucher ID #${vId} copied to clipboard!`, 'info');
  };

  // Calculated KPI Stats
  const totalStoresCount = Math.max(stores.length, 3);
  const activeStoresCount = stores.filter(s => s.status === 'Active' || (s as any).active).length || totalStoresCount;
  
  const pendingTransfersCount = storeTransfers.filter(t => t.status === 'Pending').length;
  const approvedTransfersCount = storeTransfers.filter(t => t.status === 'Approved').length;
  
  const itemsInTransitCount = storeTransfers
    .filter(t => t.status === 'Pending')
    .reduce((sum, t) => sum + (t.items ? t.items.reduce((s, i) => s + (i.quantity || 1), 0) : 1), 0);

  const todayStr = new Date().toISOString().split('T')[0];
  const todaysTransfersCount = storeTransfers.filter(t => t.date === todayStr).length;

  // Filtered & Sorted Transfers Ledger List
  const filteredTransfers = storeTransfers.filter(t => {
    const q = searchQuery.toLowerCase();
    const vId = (t.voucherId || t.id || '').toLowerCase();
    const fromS = (t.fromStore || (t as any).fromStoreId || '').toLowerCase();
    const toS = (t.toStore || (t as any).toStoreId || '').toLowerCase();
    const rem = (t.remark || '').toLowerCase();
    const matMatch = t.items ? t.items.some(i => i.materialName.toLowerCase().includes(q)) : false;

    const matchesSearch = vId.includes(q) || fromS.includes(q) || toS.includes(q) || rem.includes(q) || matMatch;
    
    const matchesSource = sourceStoreFilter === 'all' || 
                          (t.fromStore && t.fromStore === sourceStoreFilter) || 
                          (t.toStore && t.toStore === sourceStoreFilter);

    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;

    return matchesSearch && matchesSource && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === 'newest') return (b.date || '').localeCompare(a.date || '');
    if (sortBy === 'oldest') return (a.date || '').localeCompare(b.date || '');
    if (sortBy === 'items') {
      const cntA = a.items ? a.items.length : 1;
      const cntB = b.items ? b.items.length : 1;
      return cntB - cntA;
    }
    return 0;
  });

  return (
    <div className="space-y-8 pb-16 font-sans text-slate-900 dark:text-slate-100">
      
      {/* ==================== 1. TOP HEADER & BRAND BAR ==================== */}
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-[22px] p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          
          {/* Left Title & Breadcrumb with BEZI Brand Logo */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block">
              <CareLandLogo size={44} showText={false} />
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="hover:text-purple-600 transition-colors cursor-pointer">BEZI ERP Enterprise</span>
                <span>/</span>
                <span className="hover:text-purple-600 transition-colors cursor-pointer">Inventory Controls</span>
                <span>/</span>
                <span className="text-purple-600 dark:text-purple-400 font-bold">Multi-Warehouse Transfers</span>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-600/10 text-purple-600 dark:text-purple-400 rounded-xl">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight font-serif">
                    Store Controls & Multi-Warehouse Transfer
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enterprise multi-store inventory routing, real-time stock transfer dispatching, and audit logging.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Indicator Badges: User, Time, Notifications */}
          <div className="flex flex-wrap items-center gap-3 self-stretch lg:self-auto justify-end">
            
            {/* Today Date & Time Indicator */}
            <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 flex items-center space-x-2 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
              <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>

            {/* Logged in User Badge */}
            <div className="px-3.5 py-2 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200/50 dark:border-purple-800/50 flex items-center space-x-2.5 text-xs">
              <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center font-black text-[10px]">
                {currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : 'SA'}
              </div>
              <div>
                <span className="block font-bold text-slate-900 dark:text-white leading-none">{currentUser?.name || 'Store Manager'}</span>
                <span className="text-[9px] text-purple-600 dark:text-purple-400 font-black uppercase tracking-wider">Inventory Admin</span>
              </div>
            </div>

            {/* Notifications Alert Badge */}
            <div className="relative p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 hover:text-purple-600 cursor-pointer transition-all">
              <Bell className="w-4 h-4" />
              {pendingTransfersCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 rounded-full font-black text-[9px] flex items-center justify-center animate-pulse">
                  {pendingTransfersCount}
                </span>
              )}
            </div>

          </div>
        </div>
      </div>


      {/* ==================== 2. STATISTICS KPI CARDS ==================== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        
        {/* KPI 1: Total Warehouses */}
        <div className="bg-white dark:bg-slate-900 rounded-[18px] p-4 border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20 group-hover:scale-110 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full flex items-center space-x-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>Active</span>
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{totalStoresCount}</span>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Total Warehouses</p>
          </div>
        </div>

        {/* KPI 2: Total Active Outlets */}
        <div className="bg-white dark:bg-slate-900 rounded-[18px] p-4 border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/20 group-hover:scale-110 transition-transform">
              <StoreIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-400">Hubs</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{activeStoresCount}</span>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Active Stores</p>
          </div>
        </div>

        {/* KPI 3: Pending Transfers */}
        <div className="bg-white dark:bg-slate-900 rounded-[18px] p-4 border border-amber-500/30 dark:border-amber-500/30 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20 group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
              Pending
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{pendingTransfersCount}</span>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Pending Review</p>
          </div>
        </div>

        {/* KPI 4: Approved Transfers */}
        <div className="bg-white dark:bg-slate-900 rounded-[18px] p-4 border border-emerald-500/30 dark:border-emerald-500/30 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Approved</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{approvedTransfersCount}</span>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Approved Transfers</p>
          </div>
        </div>

        {/* KPI 5: Items In Transit */}
        <div className="bg-white dark:bg-slate-900 rounded-[18px] p-4 border border-purple-500/30 dark:border-purple-500/30 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-md shadow-purple-500/20 group-hover:scale-110 transition-transform">
              <Box className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">Dispatched</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{itemsInTransitCount}</span>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Items In Transit</p>
          </div>
        </div>

        {/* KPI 6: Today's Transfers */}
        <div className="bg-white dark:bg-slate-900 rounded-[18px] p-4 border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 dark:from-slate-700 dark:to-slate-800 text-white shadow-md group-hover:scale-110 transition-transform">
              <Send className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-400">Today</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{todaysTransfersCount}</span>
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Today's Transfers</p>
          </div>
        </div>

      </div>


      {/* ==================== 3. TRANSFER ACTION TOOLBAR & FILTERS ==================== */}
      <div className="bg-white dark:bg-slate-900 rounded-[18px] p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4">
        
        {/* Top Button Row */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Primary Action Button */}
            <button
              onClick={() => setShowBulkTransferModal(true)}
              className="px-5 py-3 bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white font-black text-xs rounded-2xl flex items-center space-x-2 shadow-lg shadow-purple-600/25 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>+ New Bulk Transfer</span>
            </button>

            {/* Secondary Action Button */}
            <button
              onClick={() => setShowAddStoreModal(true)}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-2xl flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>+ Add Store Outlet</span>
            </button>

            {/* Outline Button: Export PDF */}
            <button
              onClick={() => window.print()}
              className="px-4 py-3 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-2xl flex items-center space-x-2 cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Export PDF / Print</span>
            </button>

            {/* Outline Button: Export Excel */}
            <button
              onClick={handleExportCSV}
              className="px-4 py-3 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-2xl flex items-center space-x-2 cursor-pointer transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export Excel (CSV)</span>
            </button>

          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Voucher ID, Store, Material..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl text-xs font-medium focus:outline-none focus:border-purple-600"
            />
          </div>

        </div>

        {/* Filter Controls Row */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-extrabold text-slate-400 uppercase text-[10px] tracking-wider flex items-center space-x-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters:</span>
            </span>

            {/* Source Store Filter */}
            <select
              value={sourceStoreFilter}
              onChange={(e) => setSourceStoreFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Store Outlets</option>
              <option value="Main Central Warehouse">Main Central Warehouse</option>
              <option value="Kitchen Store">Kitchen Store</option>
              <option value="Beverage & Bar Store">Beverage & Bar Store</option>
              <option value="Cold Storage Room">Cold Storage Room</option>
              {stores.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Voucher Statuses</option>
              <option value="Pending">Pending Approval</option>
              <option value="Approved">Approved & Dispatched</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="items">Most Items Transferred</option>
            </select>
          </div>

        </div>

      </div>


      {/* ==================== 4. STORES & MULTI-WAREHOUSE OUTLETS GRID ==================== */}
      <div className="space-y-4">
        
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center space-x-2 font-serif">
              <Building2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Multi-Warehouse Store Outlets ({stores.length || defaultStoreOptions.length})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active inventory hubs and departmental stores connected for automated restocking.
            </p>
          </div>

          <button
            onClick={() => setShowAddStoreModal(true)}
            className="text-purple-600 dark:text-purple-400 font-bold text-xs hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Outlet</span>
          </button>
        </div>

        {/* Store Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          
          {(stores.length > 0 ? stores : defaultStoreOptions.map((d, i) => ({
            id: `st-${i}`,
            name: d.name,
            code: d.code,
            location: 'Main Branch Building',
            manager: 'Store Supervisor',
            status: 'Active' as const
          }))).map((store) => {
            const rawMatsInStore = rawMaterials.filter(m => 
              !m.store || m.store === store.name || m.store === 'All Stores' || store.name.includes('Central')
            );
            const lowStockInStore = rawMatsInStore.filter(m => m.currentQuantity <= (m.minStock || 5));

            return (
              <div 
                key={store.id}
                className="bg-white dark:bg-slate-900 rounded-[18px] p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-purple-500/40 transition-all space-y-4 group relative overflow-hidden"
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-2xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      <StoreIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors line-clamp-1">
                        {store.name}
                      </h4>
                      <span className="inline-block px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono font-bold text-[10px] rounded-md mt-0.5">
                        {store.code}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-black text-[9px] rounded-full uppercase tracking-wider">
                    {store.status || 'Active'}
                  </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block">Location:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 line-clamp-1">{store.location || 'Central Facility'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block">Manager:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 line-clamp-1">{store.manager || 'Supervisor'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block">Ingredients Stocked:</span>
                    <span className="font-mono font-bold text-purple-600 dark:text-purple-400">{rawMatsInStore.length} Items</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block">Stock Health:</span>
                    <span className={`font-bold text-[10px] ${lowStockInStore.length > 0 ? 'text-amber-500' : 'text-emerald-600'}`}>
                      {lowStockInStore.length > 0 ? `${lowStockInStore.length} Low Stock` : 'Optimal'}
                    </span>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="flex items-center space-x-2 pt-1">
                  
                  <button
                    onClick={() => handleViewStoreStock(store.name, store.code)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center space-x-1 transition-colors cursor-pointer"
                    title="View Materials Stocked in Store"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Stock</span>
                  </button>

                  <button
                    onClick={() => handleQuickTransferFrom(store.name)}
                    className="py-2 px-3 bg-purple-600/10 hover:bg-purple-600 text-purple-700 hover:text-white dark:text-purple-300 font-bold text-xs rounded-xl flex items-center space-x-1 transition-colors cursor-pointer"
                    title="Transfer Materials FROM this Store"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Transfer</span>
                  </button>

                  {deleteStore && (
                    <button
                      onClick={() => {
                        if (confirm(`Do you wish to delete store outlet "${store.name}"?`)) {
                          deleteStore(store.id);
                          if (showToast) showToast(`Store "${store.name}" removed`, 'info');
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl cursor-pointer transition-colors"
                      title="Delete Store"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                </div>

              </div>
            );
          })}

        </div>

      </div>


      {/* ==================== 5. TRANSFER VOUCHER LEDGER TABLE ==================== */}
      <div className="bg-white dark:bg-slate-900 rounded-[18px] p-6 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4">
        
        {/* Table Header & Title */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center space-x-2 font-serif">
              <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span>Transfer Voucher Ledger ({filteredTransfers.length})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit log of multi-store dispatch vouchers, pending manager approvals, and receipt generation.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-bold text-slate-400">
            <span>Showing {filteredTransfers.length} Vouchers</span>
          </div>
        </div>

        {/* Main Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs min-w-[850px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-[10px] text-slate-400 uppercase font-black tracking-wider border-b border-slate-200/80 dark:border-slate-800">
                <th className="py-3.5 px-4">Voucher ID</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Source Store (From)</th>
                <th className="py-3.5 px-4">Destination Store (To)</th>
                <th className="py-3.5 px-4">Materials Transferred</th>
                <th className="py-3.5 px-4">Requested By</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {filteredTransfers.map((trf) => {
                const vId = trf.voucherId || `TRF-${trf.id?.substring(0, 6)}`;
                const fromS = trf.fromStore || (trf as any).fromStoreId || 'Main Central Store';
                const toS = trf.toStore || (trf as any).toStoreId || 'Kitchen Store';
                const itemsList = trf.items && trf.items.length > 0 ? trf.items : [
                  {
                    materialId: 'm1',
                    materialName: (trf as any).rawMaterialName || 'Raw Material',
                    quantity: trf.quantity || (trf as any).quantity || 1
                  }
                ];

                return (
                  <tr key={trf.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    
                    {/* Voucher ID */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-lg">
                          #{vId}
                        </span>
                        <button
                          onClick={() => handleCopyVoucherId(vId)}
                          className="p-1 text-slate-400 hover:text-purple-600 rounded transition-colors"
                          title="Copy Voucher ID"
                        >
                          {copiedVoucherId === vId ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                      {trf.date || todayStr}
                    </td>

                    {/* Source Store */}
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {fromS}
                    </td>

                    {/* Destination Store */}
                    <td className="py-3.5 px-4 font-bold text-purple-600 dark:text-purple-400">
                      {toS}
                    </td>

                    {/* Material List Pills */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {itemsList.slice(0, 2).map((it, idx) => (
                          <span key={idx} className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-extrabold text-[10px] text-slate-700 dark:text-slate-300">
                            {it.materialName}: <span className="text-purple-600 dark:text-purple-400">{it.quantity}</span>
                          </span>
                        ))}
                        {itemsList.length > 2 && (
                          <span className="bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded-md font-black text-[9px]">
                            +{itemsList.length - 2} more
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Requested By */}
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-semibold">
                      {trf.remark?.includes('requested by') ? trf.remark.split('requested by')[1] : 'Kitchen Chef'}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-wider inline-flex items-center space-x-1 ${
                        trf.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        trf.status === 'Rejected' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' :
                        'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 animate-pulse'
                      }`}>
                        {trf.status === 'Approved' ? <CheckCircle2 className="w-3 h-3" /> :
                         trf.status === 'Rejected' ? <XCircle className="w-3 h-3" /> :
                         <Clock className="w-3 h-3" />}
                        <span>{trf.status}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      
                      {/* View Voucher Details Modal */}
                      <button
                        onClick={() => setSelectedVoucher(trf)}
                        className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-[11px] transition-colors cursor-pointer"
                        title="View Full Voucher Details"
                      >
                        View
                      </button>

                      {/* Print Transfer Receipt */}
                      <button
                        onClick={() => setPrintableReceipt({
                          voucherId: vId,
                          date: trf.date || todayStr,
                          fromStore: fromS,
                          toStore: toS,
                          status: trf.status,
                          requestedBy: trf.remark?.includes('requested by') ? trf.remark.split('requested by')[1] : 'Kitchen Head Chef',
                          approvedBy: trf.approvedBy || 'Inventory Manager',
                          remark: trf.remark,
                          items: itemsList
                        })}
                        className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black text-[11px] inline-flex items-center space-x-1 cursor-pointer transition-colors"
                        title="Print Receipt"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Receipt</span>
                      </button>

                      {/* Approve / Reject Actions if Pending */}
                      {trf.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(trf.id, 'Approved')}
                            className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-[11px] cursor-pointer shadow-sm transition-colors"
                            title="Approve Voucher & Route Stock"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleApprove(trf.id, 'Rejected')}
                            className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-[11px] cursor-pointer transition-colors"
                            title="Reject Transfer"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {/* Delete Action */}
                      {deleteStoreTransfer && (
                        <button
                          onClick={() => {
                            if (confirm(`Delete transfer voucher #${vId}?`)) {
                              deleteStoreTransfer(trf.id);
                              if (showToast) showToast('Voucher deleted', 'info');
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                          title="Delete Voucher"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                    </td>

                  </tr>
                );
              })}

              {filteredTransfers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold space-y-2">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
                    <p>No store transfer vouchers found matching your search criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>


      {/* ==================== MODAL 1: REGISTER NEW STORE OUTLET ==================== */}
      {showAddStoreModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[22px] p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center space-x-2 font-serif">
                <Building2 className="w-5 h-5 text-purple-600" />
                <span>Register Store Outlet</span>
              </h3>
              <button onClick={() => setShowAddStoreModal(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStoreSubmit} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Store Name *</label>
                <input
                  type="text"
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  placeholder="e.g. Cold Storage Room, Bakery Store"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Store Code *</label>
                  <input
                    type="text"
                    value={newStoreCode}
                    onChange={(e) => setNewStoreCode(e.target.value)}
                    placeholder="e.g. ST-BAK"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs font-bold uppercase"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Manager / Supervisor</label>
                  <input
                    type="text"
                    value={newStoreManager}
                    onChange={(e) => setNewStoreManager(e.target.value)}
                    placeholder="e.g. Chef Supervisor"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Location / Building</label>
                <input
                  type="text"
                  value={newStoreLocation}
                  onChange={(e) => setNewStoreLocation(e.target.value)}
                  placeholder="e.g. Floor 1, Kitchen Annex"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddStoreModal(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-xl shadow-lg shadow-purple-600/20 cursor-pointer"
                >
                  Save Store Outlet
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* ==================== MODAL 2: NEW BULK TRANSFER CREATION ==================== */}
      {showBulkTransferModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-[22px] p-6 max-w-2xl w-full border border-purple-500/30 shadow-2xl space-y-6 my-8">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-purple-600/10 text-purple-600 rounded-xl">
                  <ArrowLeftRight className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white font-serif">
                    New Bulk Multi-Ingredient Store Transfer
                  </h3>
                  <p className="text-[11px] text-slate-400">Route raw materials between central warehouses and kitchen outlets.</p>
                </div>
              </div>
              <button onClick={() => setShowBulkTransferModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTransferSubmit} className="space-y-5 text-xs">
              
              {/* Stores Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-purple-600 dark:text-purple-400 tracking-wider">
                    Source Store (From) *
                  </label>
                  <select
                    value={trfFrom}
                    onChange={(e) => setTrfFrom(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs font-bold text-slate-900 dark:text-white"
                    required
                  >
                    <option value="">-- Select Source Store --</option>
                    <option value="Main Central Warehouse">Main Central Warehouse (WH-MAIN)</option>
                    <option value="Kitchen Store">Kitchen Store (ST-KIT)</option>
                    <option value="Beverage & Bar Store">Beverage & Bar Store (ST-BAR)</option>
                    <option value="Cold Storage Room">Cold Storage Room (ST-COLD)</option>
                    {stores.map(s => <option key={s.id} value={s.name}>{s.name} ({s.code})</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                    Destination Store (To) *
                  </label>
                  <select
                    value={trfTo}
                    onChange={(e) => setTrfTo(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs font-bold text-slate-900 dark:text-white"
                    required
                  >
                    <option value="">-- Select Target Store --</option>
                    <option value="Kitchen Store">Kitchen Store (ST-KIT)</option>
                    <option value="Beverage & Bar Store">Beverage & Bar Store (ST-BAR)</option>
                    <option value="Cold Storage Room">Cold Storage Room (ST-COLD)</option>
                    <option value="Main Central Warehouse">Main Central Warehouse (WH-MAIN)</option>
                    {stores.map(s => <option key={s.id} value={s.name}>{s.name} ({s.code})</option>)}
                  </select>
                </div>

              </div>

              {/* Items Picker List */}
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Ingredients to Transfer
                </label>

                {trfItems.map((itemRow, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                    <span className="font-mono font-bold text-slate-400 text-xs w-6 text-center">{idx + 1}.</span>

                    {/* Material Select */}
                    <div className="flex-1">
                      <select
                        value={itemRow.materialId}
                        onChange={(e) => handleItemChange(idx, 'materialId', e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 dark:text-slate-200"
                        required
                      >
                        <option value="">-- Select Material --</option>
                        {rawMaterials.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name} (In Stock: {m.currentQuantity} {m.unitOfMeasure || m.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quantity */}
                    <div className="w-36">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={itemRow.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                        placeholder="Quantity"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-mono font-bold"
                        required
                      />
                    </div>

                    {/* Remove row */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItemRow(idx)}
                      className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl"
                      title="Remove Row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Another Ingredient</span>
                </button>
              </div>

              {/* Remarks */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Transfer Reason / Remarks</label>
                <input
                  type="text"
                  value={trfRemarks}
                  onChange={(e) => setTrfRemarks(e.target.value)}
                  placeholder="e.g. Daily kitchen production restock..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowBulkTransferModal(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-700 to-indigo-600 text-white font-black rounded-xl shadow-lg shadow-purple-600/25 cursor-pointer"
                >
                  Process Transfer & Dispatch Voucher
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* ==================== MODAL 3: REDESIGNED GLASSMORPHISM VOUCHER DETAILS ==================== */}
      {selectedVoucher && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white rounded-[22px] p-8 max-w-2xl w-full border border-purple-500/30 space-y-6 shadow-2xl relative my-8">
            
            {/* Header with BEZI Brand Logo */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <CareLandLogo size={40} showText={false} />
                <div>
                  <h3 className="text-lg font-black tracking-tight font-serif text-slate-900 dark:text-white">
                    BEZI RESTAURANT & CAFE ENTERPRISE
                  </h3>
                  <p className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400">
                    Official Store Transfer Voucher #{selectedVoucher.voucherId || `TRF-${selectedVoucher.id}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    const v = selectedVoucher;
                    setSelectedVoucher(null);
                    setPrintableReceipt({
                      voucherId: v.voucherId || `TRF-${v.id}`,
                      date: v.date || todayStr,
                      fromStore: v.fromStore || 'Main Central Store',
                      toStore: v.toStore || 'Kitchen Store',
                      status: v.status,
                      remark: v.remark,
                      items: v.items || []
                    });
                  }}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={() => setSelectedVoucher(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Approval Stepper Timeline */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                Transfer Approval Workflow Timeline
              </span>
              <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                <div className="space-y-1">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center mx-auto">1</div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Requested</span>
                </div>
                <div className="space-y-1">
                  <div className={`w-6 h-6 rounded-full font-bold flex items-center justify-center mx-auto ${
                    selectedVoucher.status !== 'Pending' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-slate-950 animate-pulse'
                  }`}>2</div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Manager Review</span>
                </div>
                <div className="space-y-1">
                  <div className={`w-6 h-6 rounded-full font-bold flex items-center justify-center mx-auto ${
                    selectedVoucher.status === 'Approved' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                  }`}>3</div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Dispatched</span>
                </div>
                <div className="space-y-1">
                  <div className={`w-6 h-6 rounded-full font-bold flex items-center justify-center mx-auto ${
                    selectedVoucher.status === 'Approved' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                  }`}>4</div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Delivered</span>
                </div>
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Source Store (From):</span>
                <span className="font-bold text-purple-600 dark:text-purple-400">{selectedVoucher.fromStore || 'Main Central Warehouse'}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Destination Store (To):</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedVoucher.toStore || 'Kitchen Store'}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Dispatch Date:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedVoucher.date || todayStr}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Voucher Status:</span>
                <span className="font-extrabold uppercase text-amber-500">{selectedVoucher.status}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Approved By:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedVoucher.approvedBy || 'Central Inventory Admin'}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Remarks:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedVoucher.remark || 'Routine Restock'}</span>
              </div>
            </div>

            {/* Material List Table */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Transferred Ingredients</h4>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-400 uppercase font-bold">
                    <tr>
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">Ingredient Name</th>
                      <th className="p-2.5 text-right">Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono font-bold">
                    {(selectedVoucher.items || []).map((it: any, idx: number) => (
                      <tr key={idx}>
                        <td className="p-2.5 text-slate-400">{idx + 1}</td>
                        <td className="p-2.5 text-slate-900 dark:text-white font-sans">{it.materialName}</td>
                        <td className="p-2.5 text-right text-purple-600 dark:text-purple-400">{it.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Logistics QR & Barcode Section */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <QRCodeSVG value={selectedVoucher.voucherId || `TRF-${selectedVoucher.id}`} />
              <BarcodeSVG value={selectedVoucher.voucherId || `TRF-${selectedVoucher.id}`} />
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedVoucher(null)}
                className="px-5 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}


      {/* ==================== MODAL 4: VIEW STORE STOCK INVENTORY ==================== */}
      {viewStoreStock && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[22px] p-6 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center space-x-2 font-serif">
                  <StoreIcon className="w-5 h-5 text-purple-600" />
                  <span>{viewStoreStock.storeName} Inventory</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">Code: {viewStoreStock.storeCode}</p>
              </div>
              <button onClick={() => setViewStoreStock(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-1 text-xs">
              {viewStoreStock.items.map(mat => {
                const isLow = mat.currentQuantity <= (mat.minStock || 5);
                return (
                  <div 
                    key={mat.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/50 dark:border-slate-700/50 flex justify-between items-center"
                  >
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white">{mat.name}</h5>
                      <span className="text-[10px] text-slate-400 font-mono">Category: {mat.category || 'General'}</span>
                    </div>

                    <div className="text-right font-mono">
                      <span className="font-black text-slate-900 dark:text-white text-sm">
                        {mat.currentQuantity} {mat.unitOfMeasure || mat.unit}
                      </span>
                      <span className={`block text-[9px] font-extrabold uppercase ${isLow ? 'text-amber-500' : 'text-emerald-500'}`}>
                        {isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {viewStoreStock.items.length === 0 && (
                <p className="text-center text-slate-400 font-bold py-8">No specific raw materials assigned to this store.</p>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setViewStoreStock(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}


      {/* ==================== MODAL 5: PRINTABLE OFFICIAL STORE TRANSFER RECEIPT ==================== */}
      {printableReceipt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-[22px] p-8 max-w-xl w-full border border-purple-500/30 space-y-6 shadow-2xl relative overflow-hidden print:p-0 print:border-none print:shadow-none">
            
            {/* Header / Logo */}
            <div className="text-center space-y-1 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="inline-flex items-center justify-center mb-1">
                <CareLandLogo size={52} showText={false} />
              </div>
              <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white font-serif">
                BEZI RESTAURANT & CAFE ENTERPRISE
              </h2>
              <p className="text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                OFFICIAL STORE TRANSFER RECEIPT (የስቶር ዕቃ ማዛወሪያ ደረሰኝ)
              </p>
              <p className="text-[10px] text-slate-400">Official Stock Transfer Voucher Document</p>
            </div>

            {/* Voucher Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Transfer Voucher ID:</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400">#{printableReceipt.voucherId}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Date:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{printableReceipt.date}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Source Store (From):</span>
                <span className="font-bold text-slate-900 dark:text-white">{printableReceipt.fromStore}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Destination Store (To):</span>
                <span className="font-bold text-slate-900 dark:text-white">{printableReceipt.toStore}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Status:</span>
                <span className="inline-block px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded font-black text-[9px] uppercase">
                  {printableReceipt.status} & TRANSFERRED
                </span>
              </div>
              {printableReceipt.remark && (
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-400 block">Remarks:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{printableReceipt.remark}</span>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="space-y-2">
              <h4 className="font-black text-xs uppercase tracking-wider text-slate-400">
                Transferred Raw Materials List
              </h4>
              <table className="w-full text-xs text-left border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-[10px] uppercase text-slate-500 font-extrabold">
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">#</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Material Name</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800 text-right">Quantity Transferred</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono font-bold">
                  {printableReceipt.items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="p-2 text-slate-400">{idx + 1}</td>
                      <td className="p-2 text-slate-900 dark:text-white font-sans font-bold">{it.materialName}</td>
                      <td className="p-2 text-right text-purple-600 dark:text-purple-400">{it.quantity} {it.unit || ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Digital Signatures Footer */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="space-y-4">
                <p className="font-bold text-slate-400 uppercase">Issued By</p>
                <div className="border-b border-slate-300 dark:border-slate-700 w-2/3 mx-auto"></div>
                <p className="text-[9px] font-semibold text-slate-500">Store Keeper</p>
              </div>
              <div className="space-y-4">
                <p className="font-bold text-slate-400 uppercase">Approved By</p>
                <div className="border-b border-slate-300 dark:border-slate-700 w-2/3 mx-auto"></div>
                <p className="text-[9px] font-semibold text-slate-500">Inventory Manager</p>
              </div>
              <div className="space-y-4">
                <p className="font-bold text-slate-400 uppercase">Received By</p>
                <div className="border-b border-slate-300 dark:border-slate-700 w-2/3 mx-auto"></div>
                <p className="text-[9px] font-semibold text-slate-500">Kitchen Head Chef</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 pt-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-2xl flex items-center space-x-2 shadow-lg shadow-purple-600/20 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>
              <button
                onClick={() => setPrintableReceipt(null)}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-2xl cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
