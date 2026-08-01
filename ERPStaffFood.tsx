import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Utensils, Plus, Trash2, Check, X, FileText, Search, Users } from 'lucide-react';

export const ERPStaffFood: React.FC = () => {
  const { 
    staff, foods, staffFoods, addStaffFood 
  } = useApp();

  const [employeeId, setEmployeeId] = useState('');
  const [foodItemId, setFoodItemId] = useState('');
  const [qty, setQty] = useState('1');
  const [remarks, setRemarks] = useState('');

  const [search, setSearch] = useState('');

  const handlePostStaffFood = async (e: React.FormEvent) => {
    e.preventDefault();
    const qVal = parseInt(qty);
    if (!employeeId || !foodItemId || isNaN(qVal) || qVal <= 0) {
      alert('Please select an employee, a dish, and enter a positive quantity.');
      return;
    }

    const emp = staff.find(s => s.id === employeeId);
    const dish = foods.find(f => f.id === foodItemId);
    if (!emp || !dish) return;

    await addStaffFood({
      employeeId,
      employeeName: emp.name,
      department: emp.department || 'Kitchen Operations',
      foodItemId,
      foodItemName: dish.name,
      quantity: qVal,
      date: new Date().toISOString(),
      remarks: remarks.trim() || `Daily shift staff lunch meal`
    });

    setEmployeeId('');
    setFoodItemId('');
    setQty('1');
    setRemarks('');
    alert('Staff meal posted successfully! Recipe ingredients deducted from raw material inventory balances.');
  };

  const filteredHistory = staffFoods.filter(sf => 
    (sf.employeeName || '').toLowerCase().includes((search || '').toLowerCase()) || 
    (sf.foodItemName || '').toLowerCase().includes((search || '').toLowerCase()) ||
    (sf.voucherId && sf.voucherId.toLowerCase().includes((search || '').toLowerCase()))
  );

  return (
    <div className="space-y-6 text-xs">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <Utensils className="w-5 h-5 text-emerald-500" />
            <span>Staff Food Allocation Ledger</span>
          </h2>
          <p className="text-xs text-slate-400">Log complimentary staff meals. The system automatically triggers recipe ingredient deductions from the raw material store inventory.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Post Form (5 cols) */}
        <form onSubmit={handlePostStaffFood} className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">Log Employee Shift Meal Allocation</p>
          
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Staff Member *</label>
            <select 
              value={employeeId} 
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              required
            >
              <option value="">-- Select Employee --</option>
              {staff.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.department || 'Staff'})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1 col-span-2">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Dish Consumed *</label>
              <select 
                value={foodItemId} 
                onChange={(e) => setFoodItemId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                required
              >
                <option value="">-- Choose Recipe Dish --</option>
                {foods.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Quantity *</label>
              <input 
                type="number" value={qty} onChange={(e) => setQty(e.target.value)} required
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Allocation Remarks / Notes</label>
            <input 
              type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Afternoon shift meal allowance..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
            />
          </div>

          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-2.5 px-4 rounded-xl cursor-pointer transition-all">
            Commit Meal Allocation (Voucher ID)
          </button>
        </form>

        {/* Previous Staff Food History (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">Complimentary Staff Meal Log</p>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or dish..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 pl-8 pr-3"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-2.5 px-2">Voucher ID</th>
                  <th className="py-2.5 px-2">Staff Member</th>
                  <th className="py-2.5 px-2">Department</th>
                  <th className="py-2.5 px-2">Dish Item Name</th>
                  <th className="py-2.5 px-2 text-center">Meals Allocated</th>
                  <th className="py-2.5 px-2">Remarks / Shifts</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map(tx => (
                  <tr key={tx.id} className="border-b border-slate-50 dark:border-slate-800/30 text-slate-700 dark:text-slate-300">
                    <td className="py-3 px-2 font-mono font-bold text-emerald-600">{tx.voucherId}</td>
                    <td className="py-3 px-2 font-bold">{tx.employeeName}</td>
                    <td className="py-3 px-2 font-semibold text-slate-400">{tx.department}</td>
                    <td className="py-3 px-2 font-black text-slate-900 dark:text-white">{tx.foodItemName}</td>
                    <td className="py-3 px-2 text-center font-black">{tx.quantity} Portion</td>
                    <td className="py-3 px-2 text-slate-400 italic text-[10px]">{tx.remarks || '-'}</td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 italic">No complimentary employee meal allotments recorded today.</td>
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
