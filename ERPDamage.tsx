import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlertTriangle, Plus, Trash2, Check, X, FileText, Search } from 'lucide-react';

export const ERPDamage: React.FC = () => {
  const { 
    rawMaterials, damageVouchers, addDamageVoucher 
  } = useApp();

  const [materialId, setMaterialId] = useState('');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState<'Spillage' | 'Expiry' | 'Theft' | 'Contamination'>('Spillage');
  const [remarks, setRemarks] = useState('');

  const [search, setSearch] = useState('');

  const handlePostDamage = async (e: React.FormEvent) => {
    e.preventDefault();
    const qVal = parseFloat(qty);
    if (!materialId || isNaN(qVal) || qVal <= 0) {
      alert('Please select a material and enter a positive damage quantity.');
      return;
    }

    const material = rawMaterials.find(m => m.id === materialId);
    if (!material) return;

    if (material.currentQuantity < qVal) {
      alert(`Invalid quantity. You cannot write off more than is currently available in stock. (${material.currentQuantity} ${material.unitOfMeasure} available)`);
      return;
    }

    const itemCost = material.averageCost || material.purchasePrice || 0;
    const lossValue = qVal * itemCost;

    await addDamageVoucher({
      rawMaterialId: materialId,
      rawMaterialName: material.name,
      quantity: qVal,
      unitOfMeasure: material.unitOfMeasure,
      reason,
      estimatedLossVal: lossValue,
      remarks: remarks.trim() || `Auto-logged inventory damage ledger write-off`,
      date: new Date().toISOString()
    });

    setMaterialId('');
    setQty('');
    setRemarks('');
    alert('Damage write-off posted! Stock levels adjusted and losses registered.');
  };

  const filteredHistory = damageVouchers.filter(dv => 
    (dv.rawMaterialName || '').toLowerCase().includes((search || '').toLowerCase()) || 
    (dv.reason || '').toLowerCase().includes((search || '').toLowerCase()) ||
    (dv.voucherId && dv.voucherId.toLowerCase().includes((search || '').toLowerCase()))
  );

  const overallLossAmount = damageVouchers.reduce((sum, d) => sum + (d.estimatedLossVal || 0), 0);

  return (
    <div className="space-y-6 text-xs">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-500" />
            <span>Inventory Damage & Scrap Control</span>
          </h2>
          <p className="text-xs text-slate-400">Record kitchen spillage, scrap write-offs, contamination incidents, or material thefts. Automatically adjusts ingredient quantities and logs losses.</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Total Damage Vouchers</p>
          <p className="text-lg font-black text-slate-950 dark:text-white">{damageVouchers.length} Vouchers</p>
          <p className="text-[10px] text-slate-400">Historic scrap incidents</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Accumulated Scrap Cost Loss</p>
          <p className="text-lg font-black text-rose-500">ETB {overallLossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          <p className="text-[10px] text-slate-400">Inventory cost value written-off</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Major Scrap Category</p>
          <p className="text-lg font-black text-amber-500">Expiry & Spillage</p>
          <p className="text-[10px] text-slate-400">Chief waste components</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Post Form (5 cols) */}
        <form onSubmit={handlePostDamage} className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">Log Damage Write-Off Voucher</p>
          
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Select Damaged Ingredient *</label>
            <select 
              value={materialId} 
              onChange={(e) => setMaterialId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              required
            >
              <option value="">-- Choose Ingredient --</option>
              {rawMaterials.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.currentQuantity} {m.unitOfMeasure} in stock)</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Quantity Scrapped *</label>
              <input 
                type="number" step="any" value={qty} onChange={(e) => setQty(e.target.value)} required
                placeholder="0.00"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Cause of Waste *</label>
              <select 
                value={reason} 
                onChange={(e) => setReason(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                required
              >
                <option value="Spillage">Spillage / Accident</option>
                <option value="Expiry">Expiry / Aging</option>
                <option value="Theft">Pilferage / Theft</option>
                <option value="Contamination">Contamination</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Damage Incident Details</label>
            <input 
              type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Tomato cold room cooling fan failed..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
            />
          </div>

          <button type="submit" className="w-full bg-rose-500 hover:bg-rose-600 text-white font-black py-2.5 px-4 rounded-xl cursor-pointer transition-all">
            Commit Write-off (Voucher ID)
          </button>
        </form>

        {/* Previous Vouchers History (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">Scrap & Damage Vouchers Log</p>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search raw material name, cause, voucher ID..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 pl-8 pr-3"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-2.5 px-2">Voucher ID</th>
                  <th className="py-2.5 px-2">Raw Material</th>
                  <th className="py-2.5 px-2 text-center">Cause</th>
                  <th className="py-2.5 px-2 text-right">Qty Written-off</th>
                  <th className="py-2.5 px-2 text-right">Monetary Loss</th>
                  <th className="py-2.5 px-2">Incident Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map(tx => (
                  <tr key={tx.id} className="border-b border-slate-50 dark:border-slate-800/30 text-slate-700 dark:text-slate-300">
                    <td className="py-3 px-2 font-mono font-bold text-rose-500">{tx.voucherId}</td>
                    <td className="py-3 px-2 font-bold">{tx.rawMaterialName}</td>
                    <td className="py-3 px-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                        tx.reason === 'Expiry' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                        tx.reason === 'Theft' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400' :
                        'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                      }`}>
                        {tx.reason}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-black text-slate-900 dark:text-white">
                      {tx.quantity} {tx.unitOfMeasure}
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-black text-rose-500">
                      ETB {(tx.estimatedLossVal || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-2 text-slate-400 italic text-[10px]">{tx.remarks || '-'}</td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 italic">No waste or spillage write-off vouchers posted.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
