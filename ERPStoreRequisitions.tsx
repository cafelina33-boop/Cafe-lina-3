import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StoreRequest, RawMaterial, StoreTransferVoucher } from '../types';
import { 
  FileText, Plus, Trash2, Edit, Check, X, Search, Layers, 
  AlertCircle, ArrowRight, Printer, Sparkles, Clock, CheckCircle2,
  HardDrive, AlertTriangle, ArrowRightLeft, Image, Filter, RefreshCw
} from 'lucide-react';

interface ERPStoreRequisitionsProps {
  showToast?: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const ERPStoreRequisitions: React.FC<ERPStoreRequisitionsProps> = ({ showToast }) => {
  const { 
    rawMaterials, stores, storeRequests, addStoreRequest, deleteStoreRequest, 
    approveStoreRequest, addStoreTransfer, approveStoreTransfer, storeTransfers 
  } = useApp();

  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Multi-item Requisition Form state
  const [showForm, setShowForm] = useState(false);
  
  // Store-to-Store Requisition selection
  const [requestingStore, setRequestingStore] = useState('Kitchen Store'); // From Store (e.g. Kitchen Store)
  const [fulfillingStore, setFulfillingStore] = useState('Main Central Store'); // To Store (e.g. Main Central Store)
  const [requestRemarks, setRequestRemarks] = useState('');

  // Requisition Form Items List
  const [reqItems, setReqItems] = useState<{ materialId: string; quantity: number }[]>([
    { materialId: '', quantity: 1 }
  ]);

  // Visual Materials Gallery Filter in Requisition Form
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState('all');
  const [onlyLowStockFilter, setOnlyLowStockFilter] = useState(false);

  // Selected Voucher modal for View Details
  const [selectedVoucherBatch, setSelectedVoucherBatch] = useState<{
    voucherId: string;
    requestDate: string;
    fromStore: string;
    toStore: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    remark?: string;
    items: { materialName: string; quantity: number; unit?: string }[];
    idList: string[];
    transferId?: string;
  } | null>(null);

  // Printable Transfer Receipt Modal state
  const [printableReceipt, setPrintableReceipt] = useState<{
    voucherId: string;
    transferId: string;
    date: string;
    fromStore: string;
    toStore: string;
    status: string;
    remark?: string;
    items: { materialName: string; quantity: number; unit?: string }[];
  } | null>(null);

  // Auto-Fill Low Stock & Exhausted Materials into Requisition Form
  const handleAutoFillLowStock = () => {
    // Find raw materials assigned to or available for requesting store that are low or empty
    const lowStockItems = rawMaterials.filter(m => {
      const isTargetStore = !m.store || m.store === requestingStore || m.store === 'All Stores' || m.store === 'Kitchen Store';
      const isLowOrEmpty = m.currentQuantity <= (m.minStock || 5) || m.currentQuantity === 0;
      return isTargetStore && isLowOrEmpty;
    });

    if (lowStockItems.length === 0) {
      alert(`ለ "${requestingStore}" አነስተኛ ወይም ያለቀ ግብዓት አልተገኘም (No low stock materials found for this store).`);
      return;
    }

    const filled = lowStockItems.map(m => ({
      materialId: m.id,
      quantity: Math.max((m.minStock || 5) * 2, 5) // Suggested reorder quantity
    }));

    setReqItems(filled);
    if (showToast) showToast(`${lowStockItems.length} አነስተኛ/ያለቁ ግብዓቶች ወደ ሪኩዌስት ተሞልተዋል!`, 'success');
  };

  // Add Item row
  const handleAddItemRow = () => {
    setReqItems([...reqItems, { materialId: '', quantity: 1 }]);
  };

  // Quick Add Single Item from Visual Gallery
  const handleAddMaterialToReq = (mat: RawMaterial) => {
    const existingIndex = reqItems.findIndex(i => i.materialId === mat.id);
    if (existingIndex > -1) {
      const updated = [...reqItems];
      updated[existingIndex].quantity += 1;
      setReqItems(updated);
    } else {
      if (reqItems.length === 1 && !reqItems[0].materialId) {
        setReqItems([{ materialId: mat.id, quantity: Math.max(mat.minStock || 1, 1) }]);
      } else {
        setReqItems([...reqItems, { materialId: mat.id, quantity: Math.max(mat.minStock || 1, 1) }]);
      }
    }
    if (showToast) showToast(`"${mat.name}" ወደ መጠየቂያ ዝርዝር ተጨምሯል`, 'info');
  };

  // Remove Item row
  const handleRemoveItemRow = (index: number) => {
    if (reqItems.length === 1) return;
    setReqItems(reqItems.filter((_, i) => i !== index));
  };

  // Update Item row
  const handleItemChange = (index: number, field: 'materialId' | 'quantity', value: any) => {
    const updated = [...reqItems];
    if (field === 'quantity') {
      updated[index].quantity = Math.max(0.1, parseFloat(value) || 0);
    } else {
      updated[index].materialId = value;
    }
    setReqItems(updated);
  };

  // Submit Store-to-Store Requisition Batch
  const handleSubmitRequisition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestingStore || !fulfillingStore) {
      alert('እባክዎን የጠያቂ እና የስጪ ስቶሮችን ይምረጡ (Please select both requesting and fulfilling stores).');
      return;
    }

    if (requestingStore === fulfillingStore) {
      alert('ጠያቂው እና ስጪው ስቶር አንድ መሆን አይችሉም (Requesting and fulfilling stores cannot be identical).');
      return;
    }

    const validItems = reqItems.filter(i => i.materialId && i.quantity > 0);
    if (validItems.length === 0) {
      alert('እባክዎን ቢያንስ አንድ ግብዓት ይምረጡ (Please select at least one raw material).');
      return;
    }

    const voucherBatchId = `REQ-VOUCH-${Math.floor(100000 + Math.random() * 900000)}`;
    const transferVoucherId = `TRF-REQ-${Math.floor(100000 + Math.random() * 900000)}`;

    // 1. Log Store Transfer in Pending State (auto-route requisition to transfers queue)
    const transferItems = validItems.map(item => {
      const mat = rawMaterials.find(m => m.id === item.materialId);
      return {
        materialId: item.materialId,
        materialName: mat ? mat.name : 'Unknown Material',
        quantity: item.quantity
      };
    });

    await addStoreTransfer({
      voucherId: transferVoucherId,
      date: new Date().toISOString().split('T')[0],
      fromStore: fulfillingStore,  // Supply store (Main Central Store)
      toStore: requestingStore,   // Requesting store (Kitchen / Bar Store)
      items: transferItems,
      remark: `Store Requisition Voucher #${voucherBatchId}: ${requestRemarks || 'Kitchen restock'}`,
      status: 'Pending'
    });

    // 2. Submit Requisition Records with linked Transfer ID
    for (const item of validItems) {
      const mat = rawMaterials.find(m => m.id === item.materialId);
      if (mat) {
        await addStoreRequest({
          voucherId: voucherBatchId,
          store: requestingStore,
          fromStore: requestingStore,
          toStore: fulfillingStore,
          transferId: transferVoucherId,
          materialId: mat.id,
          materialName: mat.name,
          quantity: item.quantity,
          requestDate: new Date().toISOString().split('T')[0],
          remark: requestRemarks || 'Kitchen Store Requisition',
          status: 'Pending'
        });
      }
    }

    if (showToast) showToast(`የግብዓት ጥያቄ #${voucherBatchId} ተመዝግቧል፤ ወደ Transfer Queue ተልኳል!`, 'success');

    // Reset Form
    setRequestRemarks('');
    setReqItems([{ materialId: '', quantity: 1 }]);
    setShowForm(false);
  };

  // Handle Approve Requisition (Approves linked Store Transfer as well!)
  const handleApproveRequisitionBatch = async (batch: {
    voucherId: string;
    requestDate: string;
    fromStore: string;
    toStore: string;
    items: { materialName: string; quantity: number; unit?: string }[];
    idList: string[];
    transferId?: string;
    remark?: string;
  }) => {
    // 1. Approve all request items in batch
    for (const id of batch.idList) {
      await approveStoreRequest(id, 'Approved');
    }

    // 2. Approve linked Store Transfer to complete stock movement
    if (batch.transferId) {
      const matchTransfer = storeTransfers.find(t => t.voucherId === batch.transferId || t.id === batch.transferId);
      if (matchTransfer) {
        await approveStoreTransfer(matchTransfer.id, 'Approved', 'Manager');
      }
    }

    if (showToast) showToast(`የሪኩዌስት ቮቸር #${batch.voucherId} ፀድቋል! ወደ Transfer Ledger ተዛውሯል።`, 'success');

    // Auto open full receipt
    setPrintableReceipt({
      voucherId: batch.voucherId,
      transferId: batch.transferId || `TRF-${batch.voucherId}`,
      date: batch.requestDate,
      fromStore: batch.toStore, // Supply store
      toStore: batch.fromStore, // Receiving store
      status: 'Approved',
      remark: batch.remark,
      items: batch.items
    });
  };

  // Handle Reject Requisition (Cancels linked Store Transfer as well!)
  const handleRejectRequisitionBatch = async (voucherId: string, requestIds: string[], transferId?: string) => {
    // 1. Reject all request items in batch
    for (const id of requestIds) {
      await approveStoreRequest(id, 'Rejected');
    }

    // 2. Reject linked Store Transfer
    if (transferId) {
      const matchTransfer = storeTransfers.find(t => t.voucherId === transferId || t.id === transferId);
      if (matchTransfer) {
        await approveStoreTransfer(matchTransfer.id, 'Rejected', 'Manager');
      }
    }

    if (showToast) showToast(`የሪኩዌስት ቮቸር #${voucherId} ተሰርዟል፤ ከTransfer Queue ላይ ተወግዷል።`, 'info');
  };

  // Group Store Requests by Voucher Batch ID for clean ledger view
  const groupedRequestsMap: Record<string, {
    voucherId: string;
    requestDate: string;
    fromStore: string;
    toStore: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    remark?: string;
    items: { materialName: string; quantity: number; unit?: string }[];
    idList: string[];
    transferId?: string;
  }> = {};

  storeRequests.forEach(req => {
    const vId = req.voucherId || `REQ-${req.id.substring(0, 6)}`;
    if (!groupedRequestsMap[vId]) {
      groupedRequestsMap[vId] = {
        voucherId: vId,
        requestDate: req.requestDate || new Date().toISOString().split('T')[0],
        fromStore: req.fromStore || req.store || 'Kitchen Store',
        toStore: req.toStore || 'Main Central Store',
        status: req.status,
        remark: req.remark,
        items: [],
        idList: [],
        transferId: req.transferId
      };
    }
    const matObj = rawMaterials.find(m => m.id === req.materialId);
    groupedRequestsMap[vId].items.push({
      materialName: req.materialName,
      quantity: req.quantity,
      unit: matObj ? (matObj.unitOfMeasure || matObj.unit) : 'units'
    });
    groupedRequestsMap[vId].idList.push(req.id);
  });

  const groupedBatches = Object.values(groupedRequestsMap);

  // Filter grouped batches
  const filteredBatches = groupedBatches.filter(b => {
    const q = search.toLowerCase();
    const matchSearch = b.voucherId.toLowerCase().includes(q) || 
                        b.fromStore.toLowerCase().includes(q) ||
                        b.toStore.toLowerCase().includes(q) ||
                        b.items.some(i => i.materialName.toLowerCase().includes(q));
    const matchStore = storeFilter === 'all' || b.fromStore === storeFilter || b.toStore === storeFilter;
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStore && matchStatus;
  });

  // Filter raw materials for visual catalog
  const filteredMaterialsForGallery = rawMaterials.filter(m => {
    const matchCat = materialCategoryFilter === 'all' || m.category === materialCategoryFilter;
    const isLow = m.currentQuantity <= (m.minStock || 5) || m.currentQuantity === 0;
    const matchLow = !onlyLowStockFilter || isLow;
    return matchCat && matchLow;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ወጥ ቤት እና ባር ግብዓት መጠየቂያ (Kitchen & Bar Store Requisitions)</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <FileText className="w-5 h-5 text-amber-500" />
            <span>Store-to-Store Requisition & Auto Transfer Dispatcher</span>
          </h2>
          <p className="text-xs text-slate-400">
            Select Requesting & Fulfilling stores, inspect ingredients with photo cards, auto-fill low stock items, and generate full transfer receipts.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center space-x-2 shadow-md shadow-amber-500/20 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'ፎርሙን ዝጋ (Close Form)' : 'አዲስ የግብዓት ጥያቄ (New Store Requisition)'}</span>
        </button>
      </div>

      {/* REQUISITION FORM WITH VISUAL INGREDIENT CATALOG */}
      {showForm && (
        <form onSubmit={handleSubmitRequisition} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-amber-500/30 shadow-2xl space-y-6">
          
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <ArrowRightLeft className="w-4 h-4 text-amber-500" />
              <span>የስቶር ለስቶር ግብዓት መጠየቂያ ፎርም (Store-to-Store Requisition)</span>
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* STORE SELECTION GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Requesting Store (From) */}
            <div className="space-y-1">
              <label className="font-black uppercase text-[10px] text-amber-600 dark:text-amber-400 tracking-wider block">
                1. ጠያቂው ስቶር (Requesting Store) *
              </label>
              <select
                value={requestingStore}
                onChange={(e) => setRequestingStore(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 font-extrabold text-slate-900 dark:text-white"
                required
              >
                <option value="Kitchen Store">Kitchen Store (የወጥ ቤት ስቶር)</option>
                <option value="Beverage & Bar Store">Beverage & Bar Store (የመጠጥ ስቶር)</option>
                <option value="Cold Storage">Cold Storage (ማቀዝቀዣ)</option>
                {stores.map(s => (
                  <option key={s.id} value={s.name}>{s.name} ({s.code})</option>
                ))}
              </select>
            </div>

            {/* Fulfilling Store (To) */}
            <div className="space-y-1">
              <label className="font-black uppercase text-[10px] text-indigo-600 dark:text-indigo-400 tracking-wider block">
                2. የሚጠየቅበት ስቶር (Fulfilling Store) *
              </label>
              <select
                value={fulfillingStore}
                onChange={(e) => setFulfillingStore(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 font-extrabold text-slate-900 dark:text-white"
                required
              >
                <option value="Main Central Store">Main Central Store (ዋና ማዕከላዊ ስቶር)</option>
                <option value="Kitchen Store">Kitchen Store (ወጥ ቤት)</option>
                <option value="Beverage & Bar Store">Beverage & Bar Store (መጠጥ)</option>
                {stores.map(s => (
                  <option key={s.id} value={s.name}>{s.name} ({s.code})</option>
                ))}
              </select>
            </div>

            {/* Remark */}
            <div className="space-y-1">
              <label className="font-black uppercase text-[10px] text-slate-400 tracking-wider block">
                ማስታወሻ / ምክንያት (Reason / Remark)
              </label>
              <input
                type="text"
                value={requestRemarks}
                onChange={(e) => setRequestRemarks(e.target.value)}
                placeholder="e.g. Morning prep restock for kitchen..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs"
              />
            </div>
          </div>

          {/* VISUAL RAW MATERIAL CATALOG & AUTO-FILL TOOLBAR */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="font-black text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
                  <Image className="w-4 h-4 text-emerald-500" />
                  <span>የግብዓቶች ፎቶ እና የስቶክ ዝርዝር (Raw Materials Visual Gallery)</span>
                </h4>
                <p className="text-[10px] text-slate-400">
                  Select raw material photos or click "Auto-Fill Low Stock" to request items below reorder levels.
                </p>
              </div>

              {/* AUTO FILL LOW STOCK BUTTON */}
              <button
                type="button"
                onClick={handleAutoFillLowStock}
                className="py-2 px-3.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl flex items-center space-x-1.5 shadow-md cursor-pointer transition-all shrink-0"
              >
                <AlertTriangle className="w-4 h-4 text-amber-300" />
                <span>የካለቁትና አነስተኛ መጠን የቀራቸውን በሙሉ ሙላ (Auto-Fill Low Stock)</span>
              </button>
            </div>

            {/* VISUAL MATERIAL CARDS HORIZONTAL/GRID DISPLAY */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 max-h-56 overflow-y-auto pr-1 pt-1">
              {filteredMaterialsForGallery.map(mat => {
                const isLow = mat.currentQuantity <= (mat.minStock || 5);
                const isEmpty = mat.currentQuantity === 0;

                return (
                  <div
                    key={mat.id}
                    className="bg-white dark:bg-slate-900 rounded-xl p-2 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-1 hover:border-amber-500 transition-all text-[11px] group relative"
                  >
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={mat.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}
                        alt={mat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <span className={`absolute top-1 left-1 px-1.5 py-0.2 rounded text-[8px] font-black uppercase shadow ${
                        isEmpty ? 'bg-rose-600 text-white' : isLow ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
                      }`}>
                        {isEmpty ? 'Empty' : isLow ? 'Low' : 'OK'}
                      </span>
                    </div>

                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white line-clamp-1">{mat.name}</h5>
                      <p className="text-[9px] text-slate-400 font-mono font-bold">
                        አለው: {mat.currentQuantity} {mat.unitOfMeasure || mat.unit}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddMaterialToReq(mat)}
                      className="py-1 px-2 bg-amber-500/10 hover:bg-amber-500 text-amber-700 hover:text-slate-950 dark:text-amber-400 font-black rounded-lg text-[9px] flex items-center justify-center space-x-1 cursor-pointer transition-all"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Request</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ITEM ROWS FORM */}
          <div className="space-y-3">
            <label className="font-black uppercase text-[10px] text-slate-400 tracking-wider block">
              የተመረጡ የሚጠየቁ ግብዓቶች ዝርዝር (Selected Requisition Items)
            </label>
            
            {reqItems.map((itemRow, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                <span className="font-bold text-slate-400 text-xs w-6 text-center">{idx + 1}.</span>

                {/* Material Select */}
                <div className="flex-1">
                  <select
                    value={itemRow.materialId}
                    onChange={(e) => handleItemChange(idx, 'materialId', e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 dark:text-slate-200"
                    required
                  >
                    <option value="">-- ግብዓት ይምረጡ (Select Material) --</option>
                    {rawMaterials.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} (ስቶክ ያለው: {m.currentQuantity} {m.unitOfMeasure || m.unit})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity input */}
                <div className="w-36">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={itemRow.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    placeholder="የሚጠየቅ ብዛት (Qty)"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-mono font-bold"
                    required
                  />
                </div>

                {/* Delete row button */}
                <button
                  type="button"
                  onClick={() => handleRemoveItemRow(idx)}
                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl cursor-pointer"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddItemRow}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs inline-flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ሌላ ግብዓት ጨምር (+ Add Another Material)</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl"
            >
              ተመለስ (Cancel)
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              ጥያቄውን ላክ እና Transfer Queue ላይ መዝግብ (Submit Requisition)
            </button>
          </div>
        </form>
      )}

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 text-xs">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="በቮቸር ID፣ በስቶር ወይም በግብዓት ስም ፈልግ (Search Voucher ID, Store, Material)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
          />
        </div>

        {/* Store Filter */}
        <div className="flex items-center space-x-2">
          <span className="font-bold text-slate-500 whitespace-nowrap">ስቶር:</span>
          <select
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold"
          >
            <option value="all">ሁሉም ስቶሮች (All Stores)</option>
            <option value="Kitchen Store">Kitchen Store</option>
            <option value="Beverage & Bar Store">Beverage & Bar Store</option>
            <option value="Main Central Store">Main Central Store</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center space-x-2">
          <span className="font-bold text-slate-500 whitespace-nowrap">ሁኔታ:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold"
          >
            <option value="all">ሁሉም Status</option>
            <option value="Pending">Pending (በሂደት ያለ)</option>
            <option value="Approved">Approved (የፀደቀ)</option>
            <option value="Rejected">Rejected (የተሰረዘ)</option>
          </select>
        </div>
      </div>

      {/* REQUISITION VOUCHERS LEDGER TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/60 dark:border-slate-800 shadow-sm overflow-x-auto text-xs space-y-4">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
              <th className="py-3 px-3">Voucher ID</th>
              <th className="py-3 px-3">ቀን (Date)</th>
              <th className="py-3 px-3">ጠያቂው ስቶር (From)</th>
              <th className="py-3 px-3">የሚጠየቅበት (To)</th>
              <th className="py-3 px-3">የተጠየቁ ግብዓቶች (Items)</th>
              <th className="py-3 px-3 text-center">ሁኔታ (Status)</th>
              <th className="py-3 px-3 text-right">እርምጃዎች (Actions)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredBatches.map((batch) => (
              <tr key={batch.voucherId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all">
                {/* Voucher ID */}
                <td className="py-3.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  #{batch.voucherId}
                </td>

                {/* Date */}
                <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300 font-semibold">
                  {batch.requestDate}
                </td>

                {/* Requesting Store */}
                <td className="py-3.5 px-3 font-bold text-amber-600 dark:text-amber-400">
                  {batch.fromStore}
                </td>

                {/* Fulfilling Store */}
                <td className="py-3.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">
                  {batch.toStore}
                </td>

                {/* Requested Material Summary */}
                <td className="py-3.5 px-3">
                  <div className="space-y-0.5">
                    {batch.items.slice(0, 2).map((it, i) => (
                      <span key={i} className="inline-block bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] font-bold mr-1">
                        {it.materialName}: {it.quantity} {it.unit || ''}
                      </span>
                    ))}
                    {batch.items.length > 2 && (
                      <span className="text-[10px] font-bold text-slate-400">+{batch.items.length - 2} items</span>
                    )}
                  </div>
                </td>

                {/* Status */}
                <td className="py-3.5 px-3 text-center">
                  <span className={`px-2.5 py-1 rounded-full font-black text-[10px] uppercase tracking-wider ${
                    batch.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' :
                    batch.status === 'Rejected' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' :
                    'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 animate-pulse'
                  }`}>
                    {batch.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-3.5 px-3 text-right space-x-1">
                  {batch.status === 'Approved' && (
                    <button
                      onClick={() => setPrintableReceipt({
                        voucherId: batch.voucherId,
                        transferId: batch.transferId || `TRF-${batch.voucherId}`,
                        date: batch.requestDate,
                        fromStore: batch.toStore,
                        toStore: batch.fromStore,
                        status: 'Approved',
                        remark: batch.remark,
                        items: batch.items
                      })}
                      className="p-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-black inline-flex items-center space-x-1 cursor-pointer shadow-sm"
                      title="የዝውውር ደረሰኝ አትም/ተመልከት (View/Print Store Transfer Receipt)"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Transfer Receipt</span>
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedVoucherBatch(batch)}
                    className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-bold"
                    title="View Voucher Details"
                  >
                    View
                  </button>

                  {batch.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => handleApproveRequisitionBatch(batch)}
                        className="p-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-[10px] font-black cursor-pointer shadow-sm"
                        title="Approve Requisition & Execute Transfer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectRequisitionBatch(batch.voucherId, batch.idList, batch.transferId)}
                        className="p-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                        title="Reject Requisition & Remove Transfer"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => {
                      if (confirm('የዚህን ሪኩዌስት ዳታ ማጥፋት ይፈልጋሉ? (Delete Requisition?)')) {
                        batch.idList.forEach(id => deleteStoreRequest(id));
                        if (showToast) showToast('Requisition batch deleted', 'info');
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

            {filteredBatches.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                  ምንም የተመዘገበ የግብዓት መጠየቂያ ቮቸር አልተገኘም (No store requisition vouchers found).
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* VIEW VOUCHER BATCH MODAL */}
      {selectedVoucherBatch && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
                <FileText className="w-5 h-5 text-amber-500" />
                <span>Requisition Voucher #{selectedVoucherBatch.voucherId}</span>
              </h3>
              <button onClick={() => setSelectedVoucherBatch(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex justify-between">
                <span className="text-slate-400 uppercase font-black text-[10px]">Requesting Store (ጠያቂ):</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{selectedVoucherBatch.fromStore}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 uppercase font-black text-[10px]">Fulfilling Store (ስጪ):</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedVoucherBatch.toStore}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 uppercase font-black text-[10px]">Date:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedVoucherBatch.requestDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 uppercase font-black text-[10px]">Status:</span>
                <span className="font-bold uppercase text-amber-500">{selectedVoucherBatch.status}</span>
              </div>

              {/* Items List */}
              <div className="border-t pt-2 space-y-1">
                <span className="text-slate-400 uppercase font-black text-[10px] block">Requested Ingredients:</span>
                {selectedVoucherBatch.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between font-mono font-bold text-slate-800 dark:text-slate-200">
                    <span>{idx + 1}. {it.materialName}</span>
                    <span className="text-amber-600">{it.quantity} {it.unit || ''}</span>
                  </div>
                ))}
              </div>

              {selectedVoucherBatch.remark && (
                <div className="border-t pt-2">
                  <span className="text-slate-400 uppercase font-black text-[10px] block">Remark:</span>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5">{selectedVoucherBatch.remark}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              {selectedVoucherBatch.status === 'Approved' && (
                <button
                  onClick={() => {
                    const batchToPrint = selectedVoucherBatch;
                    setSelectedVoucherBatch(null);
                    setPrintableReceipt({
                      voucherId: batchToPrint.voucherId,
                      transferId: batchToPrint.transferId || `TRF-${batchToPrint.voucherId}`,
                      date: batchToPrint.requestDate,
                      fromStore: batchToPrint.toStore,
                      toStore: batchToPrint.fromStore,
                      status: 'Approved',
                      remark: batchToPrint.remark,
                      items: batchToPrint.items
                    });
                  }}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Transfer Receipt</span>
                </button>
              )}
              <button
                onClick={() => setSelectedVoucherBatch(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE OFFICIAL STORE TRANSFER RECEIPT MODAL */}
      {printableReceipt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl p-8 max-w-xl w-full border border-purple-500/30 space-y-6 shadow-2xl relative overflow-hidden print:p-0 print:border-none print:shadow-none">
            
            {/* Header / Logo */}
            <div className="text-center space-y-1 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="inline-flex items-center justify-center p-2 bg-purple-600 text-white rounded-2xl mb-1">
                <HardDrive className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white">
                CARELAND DIGITAL ERP
              </h2>
              <p className="text-xs font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                የስቶር ዕቃ ማዛወሪያ ደረሰኝ (STORE TRANSFER RECEIPT)
              </p>
              <p className="text-[10px] text-slate-400">Official Approved Stock Transfer Voucher Document</p>
            </div>

            {/* Voucher Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Requisition Voucher:</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">#{printableReceipt.voucherId}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">Store Transfer ID:</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400">#{printableReceipt.transferId}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">ላኪ / የቀረበበት ስቶር (From):</span>
                <span className="font-bold text-slate-900 dark:text-white">{printableReceipt.fromStore}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">ተቀባይ / የተላከበት (To):</span>
                <span className="font-bold text-slate-900 dark:text-white">{printableReceipt.toStore}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">የዝውውር ቀን (Date):</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{printableReceipt.date}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase text-slate-400 block">ሁኔታ (Status):</span>
                <span className="inline-block px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded font-black text-[9px] uppercase">
                  {printableReceipt.status} & TRANSFERRED
                </span>
              </div>
            </div>

            {/* Items Table */}
            <div className="space-y-2">
              <h4 className="font-black text-xs uppercase tracking-wider text-slate-400">
                የተዛወሩ ግብዓቶች ዝርዝር (Transferred Raw Materials)
              </h4>
              <table className="w-full text-xs text-left border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-[10px] uppercase text-slate-500 font-extrabold">
                    <th className="p-2 border.b border-slate-200 dark:border-slate-800">#</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">የግብዓቱ ስም (Material)</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800 text-right">የተዛወረ ብዛት (Qty)</th>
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

            {/* Signatures Footer */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="space-y-4">
                <p className="font-bold text-slate-400 uppercase">አዘጋጅ (Issued By)</p>
                <div className="border-b border-slate-300 dark:border-slate-700 w-2/3 mx-auto"></div>
                <p className="text-[9px] font-semibold text-slate-500">Store Keeper</p>
              </div>
              <div className="space-y-4">
                <p className="font-bold text-slate-400 uppercase">ያፀደቀው (Approved By)</p>
                <div className="border-b border-slate-300 dark:border-slate-700 w-2/3 mx-auto"></div>
                <p className="text-[9px] font-semibold text-slate-500">Inventory Manager</p>
              </div>
              <div className="space-y-4">
                <p className="font-bold text-slate-400 uppercase">ተቀባይ (Received By)</p>
                <div className="border-b border-slate-300 dark:border-slate-700 w-2/3 mx-auto"></div>
                <p className="text-[9px] font-semibold text-slate-500">Kitchen Head Chef</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 pt-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-xl flex items-center space-x-2 shadow-lg shadow-purple-500/20 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>ደረሰኙን አትም (Print Transfer Receipt)</span>
              </button>
              <button
                onClick={() => setPrintableReceipt(null)}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                ዝጋ (Close)
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
