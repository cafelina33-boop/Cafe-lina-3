import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RawMaterial } from '../types';
import { 
  Plus, Trash2, Edit, Check, X, Search, Layers, AlertTriangle, 
  TrendingUp, Download, RefreshCw, FileText, Upload, Calendar, Image
} from 'lucide-react';

export const ERPRawMaterials: React.FC = () => {
  const { 
    rawMaterials, rawMaterialCategories, addRawMaterial, updateRawMaterial, deleteRawMaterial,
    addRawMaterialCategory, deleteRawMaterialCategory 
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  
  // Forms
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Material fields
  const [matName, setMatName] = useState('');
  const [matCode, setMatCode] = useState('');
  const [matCategory, setMatCategory] = useState('');
  const [matUnit, setMatUnit] = useState('KG');
  const [matQty, setMatQty] = useState('0');
  const [matMin, setMatMin] = useState('10');
  const [matCost, setMatCost] = useState('0.00');
  const [matSellPrice, setMatSellPrice] = useState('0.00');
  const [matIsBatch, setMatIsBatch] = useState(false);
  const [matBrand, setMatBrand] = useState('');
  const [matExpiryDate, setMatExpiryDate] = useState('');
  const [matImage, setMatImage] = useState('');
  
  // Edit state
  const [editingMat, setEditingMat] = useState<RawMaterial | null>(null);

  const handleAddCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await addRawMaterialCategory({
      name: newCatName.trim(),
      description: newCatDesc.trim()
    });
    setNewCatName('');
    setNewCatDesc('');
    setShowAddCat(false);
  };

  const handleAddMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matName.trim() || !matCode.trim() || !matCategory) {
      alert('Please fill out all required fields.');
      return;
    }

    const payload = {
      name: matName.trim(),
      code: matCode.toUpperCase().trim(),
      category: matCategory,
      unitOfMeasure: matUnit,
      unit: matUnit as any,
      currentQuantity: parseFloat(matQty) || 0,
      minStockLevel: parseFloat(matMin) || 0,
      averageCost: parseFloat(matCost) || 0,
      purchasePrice: parseFloat(matCost) || 0,
      salesPrice: parseFloat(matSellPrice) || 0,
      isBatchItem: matIsBatch,
      brand: matBrand.trim(),
      image: matImage,
      expiryDate: matIsBatch ? matExpiryDate : undefined
    };

    if (editingMat) {
      await updateRawMaterial({ ...editingMat, ...payload });
      setEditingMat(null);
    } else {
      await addRawMaterial(payload);
    }

    // Reset
    setMatName('');
    setMatCode('');
    setMatUnit('KG');
    setMatQty('0');
    setMatMin('10');
    setMatCost('0.00');
    setMatSellPrice('0.00');
    setMatIsBatch(false);
    setMatBrand('');
    setMatExpiryDate('');
    setMatImage('');
    setShowAddMaterial(false);
  };

  const startEdit = (mat: RawMaterial) => {
    setEditingMat(mat);
    setMatName(mat.name);
    setMatCode(mat.code);
    setMatCategory(mat.category);
    setMatUnit(mat.unitOfMeasure || mat.unit || 'KG');
    setMatQty(String(mat.currentQuantity));
    setMatMin(String(mat.minStockLevel));
    setMatCost(String(mat.averageCost || mat.purchasePrice));
    setMatSellPrice(String(mat.salesPrice || 0));
    setMatIsBatch(!!mat.isBatchItem);
    setMatBrand(mat.brand || '');
    setMatExpiryDate(mat.expiryDate || '');
    setMatImage(mat.image || '');
    setShowAddMaterial(true);
  };

  // Filter
  const filtered = rawMaterials.filter(m => {
    const matchesSearch = (m.name || '').toLowerCase().includes((search || '').toLowerCase()) || (m.code || '').toLowerCase().includes((search || '').toLowerCase());
    const matchesCat = selectedCat === 'All' || m.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  // Calculate Value
  const totalInventoryValue = rawMaterials.reduce((sum, m) => sum + (m.currentQuantity * (m.averageCost || m.purchasePrice || 0)), 0);
  const lowStockCount = rawMaterials.filter(m => m.currentQuantity <= m.minStockLevel && m.currentQuantity > 0).length;
  const outOfStockCount = rawMaterials.filter(m => m.currentQuantity <= 0).length;

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <Layers className="w-5 h-5 text-emerald-500" />
            <span>Raw Materials Inventory Registry</span>
          </h2>
          <p className="text-xs text-slate-400">Configure ingredient catalogs, units of measure, cost moving averages, and safety threshold alerts.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => {
              setEditingMat(null);
              setShowAddMaterial(!showAddMaterial);
            }} 
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddMaterial ? 'Close Form' : 'Register Material'}</span>
          </button>
          <button 
            onClick={() => setShowAddCat(!showAddCat)} 
            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Categories</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Total Ledger Materials</p>
          <p className="text-xl font-black text-slate-900 dark:text-white">{rawMaterials.length} Items</p>
          <p className="text-[10px] text-slate-400">Ingredients catalog registry</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Total Portfolio Value</p>
          <p className="text-xl font-black text-emerald-600">ETB {totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-[10px] text-slate-400">Computed via moving average cost</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Stock Security Alerts</p>
          <div className="flex items-center space-x-2 mt-1">
            <span className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 font-bold px-2 py-0.5 rounded-lg text-[10px]">
              {lowStockCount} Low
            </span>
            <span className="bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 font-bold px-2 py-0.5 rounded-lg text-[10px]">
              {outOfStockCount} Empty
            </span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1 flex flex-col justify-between">
          <div>
            <p className="text-rose-500 font-bold uppercase text-[9px] tracking-wider">Expired Batch Items</p>
            <p className="text-xl font-black text-rose-600 dark:text-rose-400">
              {rawMaterials.filter(m => m.isBatchItem && m.expiryDate && new Date(m.expiryDate) < new Date()).length} Items
            </p>
          </div>
          {rawMaterials.some(m => m.isBatchItem && m.expiryDate && new Date(m.expiryDate) < new Date()) && (
            <button
              onClick={() => {
                if (confirm('ኤክስፓየር የሆኑ ግብዓቶችን በሙሉ ለማጥፋት እርግጠኛ ነዎት? (Delete all expired stock batches?)')) {
                  const expired = rawMaterials.filter(m => m.isBatchItem && m.expiryDate && new Date(m.expiryDate) < new Date());
                  expired.forEach(e => deleteRawMaterial(e.id!));
                  alert('ኤክስፓየር ያለፈባቸው ግብዓቶች ተወግደዋል (Expired stock items cleared).');
                }
              }}
              className="mt-1 w-full py-1.5 px-2 bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] rounded-xl flex items-center justify-center space-x-1 cursor-pointer transition-all shadow-md"
            >
              <Trash2 className="w-3 h-3" />
              <span>የኮነኑትን/Expired የሆኑትን በሙሉ አጥፋ (Clear All Expired)</span>
            </button>
          )}
        </div>
      </div>

      {/* Slide down Category Creator Form */}
      {showAddCat && (
        <form onSubmit={handleAddCatSubmit} className="bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Manage Material Categories</h3>
            <button type="button" onClick={() => setShowAddCat(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Category Name *</label>
              <input 
                type="text" 
                value={newCatName} 
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Vegetables, Dairy, Meat" 
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Description</label>
              <input 
                type="text" 
                value={newCatDesc} 
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief category summary..." 
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>
          <div className="flex justify-between items-center pt-2">
            <div className="flex flex-wrap gap-1.5 items-center">
              {rawMaterialCategories.map(c => (
                <span key={c.id} className="bg-white dark:bg-slate-800 text-[11px] font-bold py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700/80 flex items-center space-x-1.5 text-slate-600 dark:text-slate-300">
                  <span>{c.name}</span>
                  <button type="button" onClick={() => deleteRawMaterialCategory(c.id!)} className="text-rose-500 hover:text-rose-700 shrink-0"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <button type="submit" className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer">
              Save Category
            </button>
          </div>
        </form>
      )}

      {/* Slide down Material Creator Form */}
      {showAddMaterial && (
        <form onSubmit={handleAddMaterialSubmit} className="bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/80 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">{editingMat ? 'Edit Raw Material' : 'Register New Raw Material'}</h3>
            <button type="button" onClick={() => { setShowAddMaterial(false); setEditingMat(null); }} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Material Name *</label>
              <input 
                type="text" 
                value={matName} 
                onChange={(e) => setMatName(e.target.value)}
                placeholder="e.g. Fresh Tomatoes, Local Beef" 
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>
            
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Material SKU Code *</label>
              <input 
                type="text" 
                value={matCode} 
                onChange={(e) => setMatCode(e.target.value)}
                placeholder="e.g. RAW-TOM-01" 
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Category *</label>
              <select 
                value={matCategory} 
                onChange={(e) => setMatCategory(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              >
                <option value="">-- Select Category --</option>
                {rawMaterialCategories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Brand Name</label>
              <input 
                type="text" 
                value={matBrand} 
                onChange={(e) => setMatBrand(e.target.value)}
                placeholder="e.g. Anchor, Custom brand..." 
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Unit of Measure</label>
              <select 
                value={matUnit} 
                onChange={(e) => setMatUnit(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="KG">Kilogram (KG)</option>
                <option value="Ltr">Litre (Ltr)</option>
                <option value="Pcs">Pieces (Pcs)</option>
                <option value="Pkt">Packet (Pkt)</option>
                <option value="Box">Box (Box)</option>
                <option value="Bag">Bag (Bag)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Initial stock Quantity</label>
              <input 
                type="number" 
                step="any"
                value={matQty} 
                onChange={(e) => setMatQty(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Min Safety Stock Level</label>
              <input 
                type="number" 
                step="any"
                value={matMin} 
                onChange={(e) => setMatMin(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Average Cost (ETB)</label>
              <input 
                type="number" 
                step="any"
                value={matCost} 
                onChange={(e) => setMatCost(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">External Sales Price (If sold directly)</label>
              <input 
                type="number" 
                step="any"
                value={matSellPrice} 
                onChange={(e) => setMatSellPrice(e.target.value)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Photo upload block */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-700 space-y-3">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Raw Material Photo Upload / Select</label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {matImage ? (
                <div className="relative">
                  <img src={matImage} alt="Raw Material Preview" className="w-20 h-20 object-cover rounded-xl border border-slate-200 dark:border-slate-700" referrerPolicy="no-referrer" />
                  <button type="button" onClick={() => setMatImage('')} className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-0.5 hover:bg-rose-600"><X className="w-3 h-3" /></button>
                </div>
              ) : (
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-400">
                  <Image className="w-6 h-6" />
                </div>
              )}
              <div className="flex-1 text-left">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.startsWith('image/')) {
                        alert('Please select an image file (PNG/JPG)');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                          setMatImage(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }} 
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-emerald-500 file:text-white hover:file:bg-emerald-600 cursor-pointer" 
                />
                <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Supports PNG, JPG (Max 2MB)</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center space-x-2 bg-white dark:bg-slate-800 p-3.5 rounded-2xl border border-slate-200/50 dark:border-slate-700">
              <input 
                type="checkbox" 
                id="isBatch" 
                checked={matIsBatch} 
                onChange={(e) => setMatIsBatch(e.target.checked)} 
                className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-500 border-slate-300 cursor-pointer"
              />
              <label htmlFor="isBatch" className="text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                Enable Batch Management & Expiry Date tracking for this item (Dresses, Spices, Dairy)
              </label>
            </div>

            {matIsBatch && (
              <div className="space-y-1 text-left sm:w-64 bg-purple-500/5 dark:bg-purple-950/10 p-3 rounded-2xl border border-purple-500/25">
                <label className="text-[9px] font-black uppercase text-purple-600 dark:text-purple-400 tracking-wider flex items-center space-x-1">
                  <Calendar className="w-3 h-3" />
                  <span>Batch Expiry Date</span>
                </label>
                <input 
                  type="date" 
                  value={matExpiryDate} 
                  onChange={(e) => setMatExpiryDate(e.target.value)} 
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-1 px-2.5 text-xs focus:outline-none"
                  required={matIsBatch}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button 
              type="button" 
              onClick={() => { setShowAddMaterial(false); setEditingMat(null); }} 
              className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
            >
              {editingMat ? 'Update Material' : 'Register Material'}
            </button>
          </div>
        </form>
      )}

      {/* Main Registry Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 p-5 space-y-4">
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU, name, brand..." 
                className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-emerald-500 border border-slate-200/60 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
              />
            </div>

            {/* Filter Toggle for Expired Items */}
            <button 
              onClick={() => {
                if (selectedCat === 'Expired') {
                  setSelectedCat('All');
                } else {
                  setSelectedCat('Expired');
                }
              }}
              className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${selectedCat === 'Expired' ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'}`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{selectedCat === 'Expired' ? 'Showing Expired' : 'Filter Expired'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <button 
              onClick={() => setSelectedCat('All')} 
              className={`py-1 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${selectedCat === 'All' ? 'bg-slate-900 text-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:bg-slate-100'}`}
            >
              All Categories
            </button>
            {rawMaterialCategories.map(c => (
              <button 
                key={c.id} 
                onClick={() => setSelectedCat(c.name)} 
                className={`py-1 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${selectedCat === c.name ? 'bg-slate-900 text-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:bg-slate-100'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Code / SKU</th>
                <th className="py-3 px-4">Material / Brand</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Unit</th>
                <th className="py-3 px-4 text-right">In Stock</th>
                <th className="py-3 px-4 text-right">Moving Cost</th>
                <th className="py-3 px-4 text-right">Inventory Value</th>
                <th className="py-3 px-4 text-center">Batch Track / Expiry</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rawMaterials
                .filter(m => {
                  const matchesSearch = (m.name || '').toLowerCase().includes(search.toLowerCase()) || 
                                        (m.code || '').toLowerCase().includes(search.toLowerCase()) ||
                                        (m.brand || '').toLowerCase().includes(search.toLowerCase());
                  
                  if (selectedCat === 'Expired') {
                    const hasExpired = m.isBatchItem && m.expiryDate && new Date(m.expiryDate) < new Date();
                    return matchesSearch && hasExpired;
                  }
                  
                  const matchesCat = selectedCat === 'All' || m.category === selectedCat;
                  return matchesSearch && matchesCat;
                })
                .map(mat => {
                  const isLow = mat.currentQuantity <= mat.minStockLevel && mat.currentQuantity > 0;
                  const isEmpty = mat.currentQuantity <= 0;
                  const hasExpired = mat.isBatchItem && mat.expiryDate && new Date(mat.expiryDate) < new Date();
                  const cost = mat.averageCost || mat.purchasePrice || 0;
                  const value = mat.currentQuantity * cost;

                  return (
                    <tr key={mat.id} className={`border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300 transition-colors ${hasExpired ? 'bg-rose-500/5' : ''}`}>
                      <td className="py-2 px-4">
                        {mat.image ? (
                          <img src={mat.image} alt={mat.name} className="w-9 h-9 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-400">
                            <Image className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-400 dark:text-slate-500">{mat.code}</td>
                      <td className="py-3 px-4 text-left">
                        <div className="font-bold text-slate-900 dark:text-white">{mat.name}</div>
                        {mat.brand && (
                          <div className="text-[10px] text-slate-400 font-semibold">Brand: {mat.brand}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-bold text-[10px]">{mat.category}</span>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold">{mat.unitOfMeasure || mat.unit || 'KG'}</td>
                      <td className={`py-3 px-4 text-right font-bold ${isEmpty ? 'text-rose-500' : isLow ? 'text-amber-500' : 'text-slate-900 dark:text-slate-200'}`}>
                        {mat.currentQuantity.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold">ETB {cost.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-mono font-black text-slate-900 dark:text-white">ETB {value.toFixed(2)}</td>
                      <td className="py-3 px-4 text-center">
                        {mat.isBatchItem ? (
                          <div className="flex flex-col items-center">
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 uppercase">BATCH</span>
                            {mat.expiryDate && (
                              <span className={`text-[10px] font-mono font-bold mt-1 ${hasExpired ? 'text-rose-600 dark:text-rose-400 line-through' : 'text-slate-500'}`}>
                                Exp: {mat.expiryDate}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-600 uppercase">STAND-ALONE</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {hasExpired ? (
                          <span className="bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider flex items-center justify-center space-x-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>EXPIRED</span>
                          </span>
                        ) : isEmpty ? (
                          <span className="bg-rose-500/10 text-rose-500 font-bold px-2 py-0.5 rounded text-[9px] uppercase">OUT OF STOCK</span>
                        ) : isLow ? (
                          <span className="bg-amber-500/10 text-amber-500 font-bold px-2 py-0.5 rounded text-[9px] uppercase">LOW STOCK</span>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-500 font-bold px-2 py-0.5 rounded text-[9px] uppercase">HEALTHY</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button 
                            onClick={() => startEdit(mat)} 
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400 hover:text-indigo-500 transition-colors"
                            title="Edit material config"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete "${mat.name}"? ${hasExpired ? 'This item has expired and will be permanently cleared.' : ''}`)) {
                                deleteRawMaterial(mat.id!);
                              }
                            }} 
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 dark:text-slate-400 hover:text-rose-500 transition-colors"
                            title={hasExpired ? "Delete Expired Item" : "Delete material"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              {rawMaterials.filter(m => {
                if (selectedCat === 'Expired') {
                  return m.isBatchItem && m.expiryDate && new Date(m.expiryDate) < new Date();
                }
                return selectedCat === 'All' || m.category === selectedCat;
              }).length === 0 && (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                    No raw materials match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
