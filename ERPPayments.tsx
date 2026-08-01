import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DollarSign, Search, Plus, Trash2, Check, X, FileText, Briefcase, Users } from 'lucide-react';

export const ERPPayments: React.FC = () => {
  const { 
    suppliers, customersERP, paymentTransactions, addPaymentTransaction 
  } = useApp();

  const [entityType, setEntityType] = useState<'Supplier' | 'Customer'>('Supplier');
  const [entityId, setEntityId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'Cash' | 'Bank' | 'Telebirr'>('Telebirr');
  const [remarks, setRemarks] = useState('');

  const [search, setSearch] = useState('');

  const handlePostPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!entityId || isNaN(amt) || amt <= 0) {
      alert('Please select an entity and enter a positive payment value.');
      return;
    }

    let name = '';
    if (entityType === 'Supplier') {
      const sup = suppliers.find(s => s.id === entityId);
      if (!sup) return;
      name = sup.name;
    } else {
      const cust = customersERP.find(c => c.id === entityId);
      if (!cust) return;
      name = cust.name;
    }

    await addPaymentTransaction({
      entityId,
      entityType,
      entityName: name,
      amount: amt,
      paymentMethod: method,
      transactionType: entityType === 'Supplier' ? 'Debit' : 'Credit', // Debit reduces Supplier liability, Credit reduces Customer debt
      remarks: remarks.trim() || 'Manual account entry ledger adjustments',
      date: new Date().toISOString()
    });

    setEntityId('');
    setAmount('');
    setRemarks('');
    alert('Payment transaction posted successfully and ledgers updated.');
  };

  const filteredHistory = paymentTransactions.filter(tx => 
    (tx.entityName || '').toLowerCase().includes((search || '').toLowerCase()) || 
    (tx.remarks || '').toLowerCase().includes((search || '').toLowerCase()) ||
    (tx.voucherId && tx.voucherId.toLowerCase().includes((search || '').toLowerCase()))
  );

  return (
    <div className="space-y-6 text-xs">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <DollarSign className="w-5 h-5 text-emerald-500" />
            <span>Financial Credit & Supplier Payments Portal</span>
          </h2>
          <p className="text-xs text-slate-400">Record cash payouts to ingredient vendors or collect credit payments from corporate accounts with dual ledger booking.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Post Form (5 cols) */}
        <form onSubmit={handlePostPayment} className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">Log Financial Settlement Transaction</p>
          
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Entity Account Type</label>
            <div className="flex bg-slate-50 dark:bg-slate-800 rounded-lg p-0.5">
              <button 
                type="button" 
                onClick={() => { setEntityType('Supplier'); setEntityId(''); }} 
                className={`w-1/2 py-1.5 font-bold rounded-md transition-all cursor-pointer ${entityType === 'Supplier' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
              >
                Supplier / Vendor (Payout)
              </button>
              <button 
                type="button" 
                onClick={() => { setEntityType('Customer'); setEntityId(''); }} 
                className={`w-1/2 py-1.5 font-bold rounded-md transition-all cursor-pointer ${entityType === 'Customer' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
              >
                Credit Customer (Receipt)
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Select Account Profile *</label>
            <select 
              value={entityId} 
              onChange={(e) => setEntityId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              required
            >
              <option value="">-- Choose Account --</option>
              {entityType === 'Supplier' ? (
                suppliers.map(s => <option key={s.id} value={s.id}>{s.name} (Owed: ETB {(s.balanceOwed ?? s.balance ?? 0).toFixed(2)})</option>)
              ) : (
                customersERP.map(c => <option key={c.id} value={c.id}>{c.name} (Due: ETB {c.currentCredit.toFixed(2)})</option>)
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Disbursement Amount (ETB) *</label>
              <input 
                type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} required
                placeholder="ETB 0.00"
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Payment channel</label>
              <select 
                value={method} 
                onChange={(e) => setMethod(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
              >
                <option value="Telebirr">Telebirr Mobile Money</option>
                <option value="Bank">CBE Bank Transfer</option>
                <option value="Cash">Cash Ledger</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Transaction Memo / remarks</label>
            <input 
              type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)}
              placeholder="Invoice clearing or customer cash payment..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
            />
          </div>

          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-2.5 px-4 rounded-xl cursor-pointer transition-all">
            Post Settlement Voucher ID
          </button>
        </form>

        {/* Previous Transactions History (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">Disbursements & Receipts Audit Log</p>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transaction memo or voucher ID..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 pl-8 pr-3"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-2.5 px-2">Voucher ID</th>
                  <th className="py-2.5 px-2">Account Name</th>
                  <th className="py-2.5 px-2">Account Type</th>
                  <th className="py-2.5 px-2">Amount</th>
                  <th className="py-2.5 px-2">Channel</th>
                  <th className="py-2.5 px-2">Action / Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map(tx => (
                  <tr key={tx.id} className="border-b border-slate-50 dark:border-slate-800/30 text-slate-700 dark:text-slate-300">
                    <td className="py-3 px-2 font-mono font-bold text-emerald-600">{tx.voucherId}</td>
                    <td className="py-3 px-2 font-bold">{tx.entityName}</td>
                    <td className="py-3 px-2 font-semibold">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${tx.entityType === 'Supplier' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' : 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400'}`}>
                        {tx.entityType === 'Supplier' ? 'Supplier Payable' : 'Customer credit'}
                      </span>
                    </td>
                    <td className={`py-3 px-2 font-black ${tx.transactionType === 'Debit' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {tx.transactionType === 'Debit' ? '-' : '+'} ETB {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-2 font-semibold">{tx.paymentMethod}</td>
                    <td className="py-3 px-2 text-slate-400 italic text-[10px]">{tx.remarks || '-'}</td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 italic">No payments have been posted yet.</td>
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
