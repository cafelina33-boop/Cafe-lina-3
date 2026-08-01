import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Plus, Trash2, Check, X, FileText, Search, Printer, Calendar, ShieldCheck, Tag, Eye } from 'lucide-react';
import { StockInVoucher } from '../types';

interface StockInItemDraft {
  materialId: string;
  materialName: string;
  quantity: number;
  unitPrice: number;
  unitOfMeasure: string;
  hasExpiry: boolean;
  expiryDate?: string;
}

export const ERPStockIn: React.FC = () => {
  const { 
    rawMaterials, suppliers, stores, stockIns, addStockIn, settings 
  } = useApp();

  const [supplierId, setSupplierId] = useState('');
  const [storeId, setStoreId] = useState('');
  const [fsNumber, setFsNumber] = useState('');
  const [remark, setRemark] = useState('');
  const [stockInDate, setStockInDate] = useState(() => new Date().toISOString().split('T')[0]);
  
  // Multiple items accumulator
  const [itemsList, setItemsList] = useState<StockInItemDraft[]>([]);
  
  // Searchable Raw Material Picker state
  const [matSearch, setMatSearch] = useState('');
  const [selectedMatId, setSelectedMatId] = useState('');
  const [activeQty, setActiveQty] = useState('');
  const [activeCost, setActiveCost] = useState('');
  const [hasExpiryToggle, setHasExpiryToggle] = useState(false);
  const [activeExpiry, setActiveExpiry] = useState('');

  // Voucher Printable Modal State
  const [activeVoucherModal, setActiveVoucherModal] = useState<StockInVoucher | null>(null);

  // Filter raw materials for search
  const filteredMaterials = rawMaterials.filter(m => 
    (m.name || '').toLowerCase().includes(matSearch.toLowerCase()) || 
    (m.code || '').toLowerCase().includes(matSearch.toLowerCase()) ||
    (m.category || '').toLowerCase().includes(matSearch.toLowerCase())
  );

  const selectedMaterial = rawMaterials.find(m => m.id === selectedMatId);

  const handleAddItem = () => {
    if (!selectedMatId || !selectedMaterial) {
      alert('Please search and select a raw material/ingredient.');
      return;
    }
    const qty = parseFloat(activeQty);
    const cost = parseFloat(activeCost);

    if (isNaN(qty) || qty <= 0 || isNaN(cost) || cost < 0) {
      alert('Please enter a valid positive quantity and unit price.');
      return;
    }

    if (hasExpiryToggle && !activeExpiry) {
      alert('Please select the Expiry Date or uncheck the Expiry Date box.');
      return;
    }

    // Check duplicate
    if (itemsList.some(item => item.materialId === selectedMatId)) {
      alert('This raw material is already added to the voucher list below. Please edit or remove the line item.');
      return;
    }

    setItemsList([
      ...itemsList,
      {
        materialId: selectedMatId,
        materialName: selectedMaterial.name,
        quantity: qty,
        unitPrice: cost,
        unitOfMeasure: selectedMaterial.unitOfMeasure || selectedMaterial.unit || 'Unit',
        hasExpiry: hasExpiryToggle,
        expiryDate: hasExpiryToggle ? activeExpiry : undefined
      }
    ]);

    // Reset picker
    setSelectedMatId('');
    setMatSearch('');
    setActiveQty('');
    setActiveCost('');
    setHasExpiryToggle(false);
    setActiveExpiry('');
  };

  const handleRemoveItem = (index: number) => {
    setItemsList(itemsList.filter((_, i) => i !== index));
  };

  const handleSubmitStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !storeId || itemsList.length === 0) {
      alert('Please select a Supplier, Store, and add at least one ingredient to the voucher.');
      return;
    }

    const supplier = suppliers.find(s => s.id === supplierId);
    const store = stores.find(s => s.id === storeId);
    if (!supplier || !store) return;

    const voucherNum = `VOUCH-IN-${Math.floor(100000 + Math.random() * 900000)}`;
    const totalCost = itemsList.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    const newVoucher: Omit<StockInVoucher, 'id'> = {
      voucherId: voucherNum,
      date: stockInDate ? new Date(stockInDate).toISOString() : new Date().toISOString(),
      supplier: supplier.name,
      supplierId: supplier.id,
      supplierName: supplier.name,
      store: store.name,
      storeId: store.id,
      storeName: store.name,
      fsNumber: fsNumber.trim() || undefined,
      remark: remark.trim() || undefined,
      items: itemsList.map(item => ({
        materialId: item.materialId,
        materialName: item.materialName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        unitOfMeasure: item.unitOfMeasure,
        hasExpiry: item.hasExpiry,
        expiryDate: item.expiryDate
      })),
      totalAmount: totalCost
    };

    await addStockIn(newVoucher);

    // Reset Form
    setSupplierId('');
    setStoreId('');
    setFsNumber('');
    setRemark('');
    setItemsList([]);

    // Open Voucher Preview modal for instant printing
    setActiveVoucherModal({
      id: `stkin-${Math.random()}`,
      ...newVoucher
    } as StockInVoucher);

    alert(`Stock In Voucher ${voucherNum} saved successfully! Ingredient quantities & menu pricing have been updated.`);
  };

  const handlePrintVoucher = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <Download className="w-5 h-5 text-emerald-500" />
            <span>Stock In Entry & Goods Received Voucher</span>
          </h2>
          <p className="text-xs text-slate-400">Register incoming raw materials, update unit purchase prices, track batch expiry dates, and auto-update menu selling prices.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Posting Form (7 cols) */}
        <form onSubmit={handleSubmitStockIn} className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-6 text-xs">
          <p className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">New Goods Received Stock In Voucher</p>
          
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Supplier (አቅራቢ) *</label>
              <select 
                value={supplierId} 
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              >
                <option value="">-- Choose Supplier --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.phone})</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Target Store (ስቶር) *</label>
              <select 
                value={storeId} 
                onChange={(e) => setStoreId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              >
                <option value="">-- Choose Store --</option>
                {stores.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">FS / Receipt No (FS ቁጥር)</label>
              <input 
                type="text" 
                value={fsNumber} 
                onChange={(e) => setFsNumber(e.target.value)}
                placeholder="e.g. FS-904812" 
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Stock In Date (ቀን) *</label>
              <input 
                type="date" 
                value={stockInDate} 
                onChange={(e) => setStockInDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Remark / Note (ማስታወሻ)</label>
            <input 
              type="text" 
              value={remark} 
              onChange={(e) => setRemark(e.target.value)}
              placeholder="e.g. Purchase order delivered in full, inspected by store keeper..." 
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Searchable Ingredient Item Adder */}
          <div className="bg-slate-50 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-[11px] uppercase tracking-wider flex items-center space-x-1">
              <Search className="w-3.5 h-3.5 text-emerald-500" />
              <span>Search & Add Ingredient (ግበአት Search አድርገህ ጨምር)</span>
            </p>

            {/* Search input & selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Search Ingredient Name / SKU Code</label>
                <div className="relative">
                  <input 
                    type="text"
                    value={matSearch}
                    onChange={(e) => setMatSearch(e.target.value)}
                    placeholder="Type name e.g. Milk, Flour, Coffee..."
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-8 pr-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Select Ingredient Result *</label>
                <select 
                  value={selectedMatId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedMatId(id);
                    const mat = rawMaterials.find(m => m.id === id);
                    if (mat && (mat.purchasePrice || mat.averageCost)) {
                      setActiveCost(String(mat.purchasePrice || mat.averageCost));
                    }
                  }}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">-- Choose Ingredient ({filteredMaterials.length} matches) --</option>
                  {filteredMaterials.map(m => (
                    <option key={m.id} value={m.id}>{m.name} [{m.code}] - Current: {m.currentQuantity} {m.unitOfMeasure || m.unit || 'unit'}</option>
                  ))}
                </select>
              </div>
            </div>

            {selectedMaterial && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 p-2.5 rounded-xl text-[11px] flex items-center justify-between">
                <span>Selected: <strong>{selectedMaterial.name}</strong> ({selectedMaterial.code})</span>
                <span>Unit: <strong>{selectedMaterial.unitOfMeasure || selectedMaterial.unit || 'Unit'}</strong></span>
                <span>Current Stock: <strong>{selectedMaterial.currentQuantity}</strong></span>
              </div>
            )}

            {/* Quantity, Cost, Expiry controls */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end pt-1">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Quantity (ብዛት/መጠን) *</label>
                <input 
                  type="number" step="any" value={activeQty} onChange={(e) => setActiveQty(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Unit Cost Price (ያንዱ ዋጋ ETB) *</label>
                <input 
                  type="number" step="any" value={activeCost} onChange={(e) => setActiveCost(e.target.value)}
                  placeholder="ETB 0.00"
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <div className="flex items-center space-x-2 pb-1">
                  <input 
                    type="checkbox" 
                    id="expiryTick"
                    checked={hasExpiryToggle}
                    onChange={(e) => setHasExpiryToggle(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                  <label htmlFor="expiryTick" className="text-[10px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Has Expiry Date? (የሚያልቅበት ቀን አለው?)
                  </label>
                </div>
                {hasExpiryToggle ? (
                  <input 
                    type="date" value={activeExpiry} onChange={(e) => setActiveExpiry(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                ) : (
                  <div className="text-[10px] text-slate-400 italic py-1">No expiration date toggle</div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button 
                type="button" 
                onClick={handleAddItem}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2.5 px-5 rounded-xl flex items-center space-x-1.5 cursor-pointer transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Ingredient To Voucher</span>
              </button>
            </div>
          </div>

          {/* Table of added items */}
          <div className="space-y-2">
            <p className="font-bold text-slate-700 dark:text-slate-300 uppercase text-[10px]">Voucher Line Items Table ({itemsList.length})</p>
            <div className="border border-slate-200/50 dark:border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold text-[9px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Ingredient Name</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Total Price (የአንዱ x ብዛት)</th>
                    <th className="py-2.5 px-3 text-center">Expiry Date</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsList.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/40 text-slate-700 dark:text-slate-300">
                      <td className="py-2.5 px-3 font-bold">{item.materialName}</td>
                      <td className="py-2.5 px-3 text-right font-semibold">{item.quantity} {item.unitOfMeasure}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">ETB {item.unitPrice.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-600">ETB {(item.quantity * item.unitPrice).toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-center">
                        {item.hasExpiry && item.expiryDate ? (
                          <span className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                            {item.expiryDate}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">None</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button type="button" onClick={() => handleRemoveItem(idx)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {itemsList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 italic font-semibold">No ingredients added to this voucher draft yet. Search above to insert.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-slate-150 dark:border-slate-800 pt-4">
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold">Grand Total Stock In Value (ጠቅላላ ዋጋ)</p>
              <p className="text-2xl font-black text-emerald-600">
                ETB {itemsList.reduce((sum, i) => sum + (i.quantity * i.unitPrice), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <button 
              type="submit"
              disabled={itemsList.length === 0}
              className={`font-black text-xs py-3.5 px-7 rounded-2xl flex items-center space-x-2 cursor-pointer transition-all ${itemsList.length === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800' : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md'}`}
            >
              <Check className="w-4 h-4" />
              <span>Save & Generate Voucher Receipt</span>
            </button>
          </div>

        </form>

        {/* History Audit & Vouchers List (5 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4 text-xs">
          <p className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Registered Stock In Vouchers ({stockIns.length})</p>
          <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
            {stockIns.map(vouch => (
              <div key={vouch.id} className="bg-slate-50 dark:bg-slate-800/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80 space-y-2.5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs font-mono">{vouch.voucherId}</p>
                    <p className="text-[10px] text-slate-400">FS: {vouch.fsNumber || 'N/A'}</p>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 font-bold">{vouch.date ? new Date(vouch.date).toLocaleDateString() : '-'}</span>
                </div>
                
                <div className="border-t border-b border-slate-150 dark:border-slate-800/80 py-1.5 space-y-1">
                  {(vouch.items || []).map((it, i) => {
                    const name = it.materialName || it.rawMaterialName || 'Item';
                    const qty = it.quantity ?? it.quantityReceived ?? 0;
                    const price = it.unitPrice ?? it.unitCostPrice ?? 0;
                    return (
                      <div key={i} className="flex justify-between text-[10px] text-slate-600 dark:text-slate-300">
                        <span>{name}</span>
                        <span className="font-bold">{qty} x ETB {price}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center pt-1">
                  <div>
                    <p className="text-[10px] text-slate-400">Supplier: {vouch.supplierName || vouch.supplier}</p>
                    <p className="font-mono font-black text-slate-900 dark:text-white text-xs">ETB {(vouch.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setActiveVoucherModal(vouch)}
                    className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl font-bold text-[10px] flex items-center space-x-1 cursor-pointer"
                  >
                    <Eye className="w-3 h-3 text-emerald-500" />
                    <span>View Voucher</span>
                  </button>
                </div>
              </div>
            ))}
            {stockIns.length === 0 && (
              <div className="text-center text-slate-400 font-bold py-16">No Stock In Vouchers registered yet.</div>
            )}
          </div>
        </div>

      </div>

      {/* PRINTABLE VOUCHER MODAL */}
      {activeVoucherModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-2xl space-y-6 text-slate-900 dark:text-white my-8">
            
            {/* Modal Actions */}
            <div className="flex justify-between items-center print:hidden border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="font-extrabold text-xs uppercase tracking-wider text-emerald-600">Stock In Official Receipt Voucher</span>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={handlePrintVoucher} 
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Voucher</span>
                </button>
                <button 
                  onClick={() => setActiveVoucherModal(null)} 
                  className="bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 p-2 rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Voucher Header / Branding */}
            <div className="text-center space-y-1 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">{settings?.restaurantName || 'CAFE & RESTAURANT'}</h2>
              <p className="text-xs text-slate-500">{settings?.address || 'London, United Kingdom'} | Tel: {settings?.phone || '+1 555-333-4444'}</p>
              <div className="inline-block bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950 font-black text-xs px-4 py-1 rounded-full uppercase tracking-widest mt-2">
                GOODS RECEIVED VOUCHER (እቃ ገቢ ማረጋገጫ ቮውቸር)
              </div>
            </div>

            {/* Voucher Meta details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase">Voucher ID</p>
                <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{activeVoucherModal.voucherId}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase">FS / Invoice No</p>
                <p className="font-mono font-bold">{activeVoucherModal.fsNumber || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase">Date</p>
                <p className="font-bold">{activeVoucherModal.date ? new Date(activeVoucherModal.date).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase">Supplier</p>
                <p className="font-bold">{activeVoucherModal.supplierName || activeVoucherModal.supplier}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase">Target Store</p>
                <p className="font-bold">{activeVoucherModal.storeName || activeVoucherModal.store || 'Main Store'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase">Remark</p>
                <p className="font-medium text-slate-600 dark:text-slate-300">{activeVoucherModal.remark || 'Direct Stock Restock'}</p>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold text-[10px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Ingredient / Material</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Unit Cost</th>
                    <th className="py-2.5 px-3 text-right">Total Price</th>
                    <th className="py-2.5 px-3 text-center">Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeVoucherModal.items || []).map((it, idx) => {
                    const name = it.materialName || it.rawMaterialName || 'Material';
                    const qty = it.quantity ?? it.quantityReceived ?? 0;
                    const price = it.unitPrice ?? it.unitCostPrice ?? 0;
                    return (
                      <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/50">
                        <td className="py-2.5 px-3 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold">{name}</td>
                        <td className="py-2.5 px-3 text-right font-semibold">{qty} {it.unitOfMeasure || ''}</td>
                        <td className="py-2.5 px-3 text-right font-mono">ETB {price.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">ETB {(qty * price).toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-center text-[10px] text-slate-400">{it.expiryDate || 'N/A'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Total Section */}
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="font-extrabold uppercase text-xs text-slate-500">Gross Stock In Total (ጠቅላላ የገቢ ዋጋ)</span>
              <span className="font-mono font-black text-2xl text-emerald-600 dark:text-emerald-400">
                ETB {(activeVoucherModal.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-[11px] text-slate-500">
              <div className="space-y-6">
                <div className="border-b border-slate-300 dark:border-slate-700 h-8"></div>
                <p className="font-bold uppercase">Prepared By (ያዘጋጀው)</p>
              </div>
              <div className="space-y-6">
                <div className="border-b border-slate-300 dark:border-slate-700 h-8"></div>
                <p className="font-bold uppercase">Store Keeper (ስቶር ተረካቢ)</p>
              </div>
              <div className="space-y-6">
                <div className="border-b border-slate-300 dark:border-slate-700 h-8"></div>
                <p className="font-bold uppercase">Manager Approval (ያጸደቀው)</p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
