import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Supplier, CustomerERP } from '../types';
import { 
  Plus, Trash2, Check, X, Users, Briefcase, DollarSign, 
  Search, RefreshCw, Eye, FileText 
} from 'lucide-react';

export const ERPSuppliersCustomers: React.FC = () => {
  const { 
    suppliers, customersERP, addSupplier, deleteSupplier, 
    addCustomerERP, addPaymentTransaction 
  } = useApp();

  const [searchSup, setSearchSup] = useState('');
  const [searchCust, setSearchCust] = useState('');

  // Active sub-section
  const [viewMode, setViewMode] = useState<'suppliers' | 'customers'>('suppliers');

  // Form toggles
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);

  // Supplier Form
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supAddress, setSupAddress] = useState('');
  const [supOwed, setSupOwed] = useState('0.00');

  // Customer Form
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custLimit, setCustLimit] = useState('5000');
  const [custCurrent, setCustCurrent] = useState('0.00');

  // Settle States
  const [settleMode, setSettleMode] = useState<'supplier' | 'customer' | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [settleAmount, setSettleAmount] = useState('');
  const [settleMethod, setSettleMethod] = useState<'Cash' | 'Bank' | 'Telebirr'>('Telebirr');

  const handleAddSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;
    await addSupplier({
      name: supName.trim(),
      contactPerson: supContact.trim(),
      phone: supPhone.trim(),
      email: supEmail.trim(),
      address: supAddress.trim(),
      balanceOwed: parseFloat(supOwed) || 0
    });
    setSupName('');
    setSupContact('');
    setSupPhone('');
    setSupEmail('');
    setSupAddress('');
    setSupOwed('0.00');
    setShowAddSupplier(false);
  };

  const handleAddCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    await addCustomerERP({
      name: custName.trim(),
      phone: custPhone.trim(),
      email: custEmail.trim(),
      creditLimit: parseFloat(custLimit) || 5000,
      currentCredit: parseFloat(custCurrent) || 0,
      active: true
    });
    setCustName('');
    setCustPhone('');
    setCustEmail('');
    setCustLimit('5000');
    setCustCurrent('0.00');
    setShowAddCustomer(false);
  };

  const handleSettleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(settleAmount);
    if (!selectedId || isNaN(amt) || amt <= 0) return;

    if (settleMode === 'supplier') {
      const supplier = suppliers.find(s => s.id === selectedId);
      if (!supplier) return;
      
      // Settle supplier payable
      await addPaymentTransaction({
        entityId: selectedId,
        entityType: 'Supplier',
        entityName: supplier.name,
        amount: amt,
        paymentMethod: settleMethod,
        transactionType: 'Debit', // reduce payable
        remarks: `Supplier payable disbursement settlement`,
        date: new Date().toISOString()
      });
    } else {
      const customer = customersERP.find(c => c.id === selectedId);
      if (!customer) return;

      // Settle customer credit
      await addPaymentTransaction({
        entityId: selectedId,
        entityType: 'Customer',
        entityName: customer.name,
        amount: amt,
        paymentMethod: settleMethod,
        transactionType: 'Credit', // settle customer balance
        remarks: `Customer corporate credit line settlement payment`,
        date: new Date().toISOString()
      });
    }

    setSettleAmount('');
    setSelectedId('');
    setSettleMode(null);
  };

  const filteredSuppliers = suppliers.filter(s => 
    (s.name || '').toLowerCase().includes((searchSup || '').toLowerCase()) || 
    (s.contactPerson || '').toLowerCase().includes((searchSup || '').toLowerCase())
  );

  const filteredCustomers = customersERP.filter(c => 
    (c.name || '').toLowerCase().includes((searchCust || '').toLowerCase()) || 
    (c.phone || '').includes(searchCust)
  );

  return (
    <div className="space-y-6">
      
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setViewMode('suppliers')} 
            className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center space-x-2 cursor-pointer transition-all ${viewMode === 'suppliers' ? 'bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Supplier Relations Management</span>
          </button>
          <button 
            onClick={() => setViewMode('customers')} 
            className={`py-2 px-4 rounded-xl font-bold text-xs flex items-center space-x-2 cursor-pointer transition-all ${viewMode === 'customers' ? 'bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
          >
            <Users className="w-4 h-4" />
            <span>Corporate Customers & Credits</span>
          </button>
        </div>
        <div>
          {viewMode === 'suppliers' ? (
            <button 
              onClick={() => setShowAddSupplier(!showAddSupplier)}
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center space-x-1.5 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddSupplier ? 'Close Supplier Form' : 'Add New Supplier'}</span>
            </button>
          ) : (
            <button 
              onClick={() => setShowAddCustomer(!showAddCustomer)}
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center space-x-1.5 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddCustomer ? 'Close Customer Form' : 'Add Credit Customer'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Settle Modal/Form overlay */}
      {settleMode && (
        <form onSubmit={handleSettleSubmit} className="bg-emerald-500/5 dark:bg-emerald-950/10 p-6 rounded-3xl border border-emerald-500/20 text-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Record Settle Payment For {settleMode === 'supplier' ? 'Supplier' : 'Customer'}
            </h3>
            <button type="button" onClick={() => { setSettleMode(null); setSelectedId(''); }} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Disbursed Amount (ETB) *</label>
              <input 
                type="number" 
                step="any"
                value={settleAmount} 
                onChange={(e) => setSettleAmount(e.target.value)}
                placeholder="0.00" 
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Payment Channel</label>
              <select 
                value={settleMethod} 
                onChange={(e) => setSettleMethod(e.target.value as any)}
                className="w-full bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none"
              >
                <option value="Telebirr">Telebirr Mobile Pay</option>
                <option value="Bank">CBE Bank Transfer</option>
                <option value="Cash">Cash Ledger</option>
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-2.5 px-4 rounded-xl cursor-pointer">
                Commit & Print Receipt Voucher
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Forms Segment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Supplier Form */}
        {showAddSupplier && viewMode === 'suppliers' && (
          <form onSubmit={handleAddSupplierSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Register Sourcing Supplier</h3>
              <button type="button" onClick={() => setShowAddSupplier(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Company Name *</label>
                <input 
                  type="text" value={supName} onChange={(e) => setSupName(e.target.value)} required
                  placeholder="e.g. Shalem Farms PLC" 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Contact Person</label>
                <input 
                  type="text" value={supContact} onChange={(e) => setSupContact(e.target.value)}
                  placeholder="Contact Name..." 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Phone Number</label>
                <input 
                  type="text" value={supPhone} onChange={(e) => setSupPhone(e.target.value)}
                  placeholder="Phone..." 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Email Address</label>
                <input 
                  type="email" value={supEmail} onChange={(e) => setSupEmail(e.target.value)}
                  placeholder="Email..." 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Address</label>
                <input 
                  type="text" value={supAddress} onChange={(e) => setSupAddress(e.target.value)}
                  placeholder="Office address..." 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Initial Balance Owed (ETB)</label>
                <input 
                  type="number" step="any" value={supOwed} onChange={(e) => setSupOwed(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer">
              Save Supplier Profile
            </button>
          </form>
        )}

        {/* Customer Form */}
        {showAddCustomer && viewMode === 'customers' && (
          <form onSubmit={handleAddCustomerSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Register Credit Corporate Customer</h3>
              <button type="button" onClick={() => setShowAddCustomer(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Company / Individual Name *</label>
                <input 
                  type="text" value={custName} onChange={(e) => setCustName(e.target.value)} required
                  placeholder="e.g. Ethiopian Airlines Staff" 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Phone Contact *</label>
                <input 
                  type="text" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} required
                  placeholder="Phone..." 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="space-y-1 col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Email Address</label>
                <input 
                  type="email" value={custEmail} onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="Email..." 
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Credit Limit (ETB)</label>
                <input 
                  type="number" step="any" value={custLimit} onChange={(e) => setCustLimit(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer">
              Register Account & Open Credit Line
            </button>
          </form>
        )}

      </div>

      {/* Main View Tables */}
      {viewMode === 'suppliers' ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Supplier Register & Account Payables</p>
            <div className="relative w-72">
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" value={searchSup} onChange={(e) => setSearchSup(e.target.value)}
                placeholder="Search vendor name..."
                className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Company Vendor</th>
                  <th className="py-2.5 px-3">Contact Person</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Address</th>
                  <th className="py-2.5 px-3 text-right">Balance Owed</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.map(sup => {
                  const balanceVal = sup.balanceOwed ?? sup.balance ?? 0;
                  return (
                    <tr key={sup.id} className="border-b border-slate-50 dark:border-slate-800/30 text-slate-700 dark:text-slate-300">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{sup.name}</td>
                      <td className="py-3 px-3">{sup.contactPerson || '-'}</td>
                      <td className="py-3 px-3 font-semibold">{sup.phone || '-'}</td>
                      <td className="py-3 px-3 font-mono text-[11px]">{sup.email || '-'}</td>
                      <td className="py-3 px-3">{sup.address || '-'}</td>
                      <td className={`py-3 px-3 text-right font-black ${balanceVal > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        ETB {balanceVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {balanceVal > 0 && (
                          <button 
                            onClick={() => { setSettleMode('supplier'); setSelectedId(sup.id!); }}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] py-1 px-3 rounded-lg transition-all cursor-pointer"
                          >
                            Disburse Settle
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredSuppliers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">No suppliers listed.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <p className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Corporate Customer Credit Ledger</p>
            <div className="relative w-72">
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" value={searchCust} onChange={(e) => setSearchCust(e.target.value)}
                placeholder="Search accounts..."
                className="w-full bg-slate-50 dark:bg-slate-800/5 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Account Name</th>
                  <th className="py-2.5 px-3">Phone Contact</th>
                  <th className="py-2.5 px-3">Email Address</th>
                  <th className="py-2.5 px-3 text-right">Credit Limit</th>
                  <th className="py-2.5 px-3 text-right">Outstanding Balance</th>
                  <th className="py-2.5 px-3 text-right">Usage Bar</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map(cust => {
                  const ratio = Math.min((cust.currentCredit / cust.creditLimit) * 100, 100);
                  return (
                    <tr key={cust.id} className="border-b border-slate-50 dark:border-slate-800/30 text-slate-700 dark:text-slate-300">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{cust.name}</td>
                      <td className="py-3 px-3 font-semibold">{cust.phone}</td>
                      <td className="py-3 px-3 font-mono">{cust.email || '-'}</td>
                      <td className="py-3 px-3 text-right font-bold">ETB {cust.creditLimit.toLocaleString()}</td>
                      <td className={`py-3 px-3 text-right font-black ${cust.currentCredit > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                        ETB {cust.currentCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-3">
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${ratio > 80 ? 'bg-rose-500' : ratio > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {cust.currentCredit > 0 && (
                          <button 
                            onClick={() => { setSettleMode('customer'); setSelectedId(cust.id!); }}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] py-1 px-3 rounded-lg transition-all cursor-pointer"
                          >
                            Receive Settlement
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">No credit accounts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
