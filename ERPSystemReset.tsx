import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RefreshCw, Trash2, ShieldAlert, Check, X } from 'lucide-react';

export const ERPSystemReset: React.FC = () => {
  const { resetTransactions } = useApp();
  const [loading, setLoading] = useState(false);
  const [agree, setAgree] = useState(false);

  const handleReset = async () => {
    if (!agree) {
      alert('You must check the confirmation box before clearing operational ledgers.');
      return;
    }
    if (!confirm('CRITICAL ACTION WARNING: Are you absolutely certain you want to purge all active orders, payouts, stock transfers, spillage logs, and staff food allocations? This action is irreversible.')) {
      return;
    }

    setLoading(true);
    try {
      await resetTransactions();
      alert('Operational logs cleared successfully! Master profiles, menu recipes, staff rosters, and vendor profiles have been preserved.');
      setAgree(false);
    } catch (err) {
      alert('Failed to clear operational history.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 p-8 space-y-6 text-xs">
      
      <div className="flex items-center space-x-3 text-rose-500">
        <ShieldAlert className="w-8 h-8" />
        <div>
          <h2 className="text-lg font-black uppercase text-slate-900 dark:text-white">Irreversible Ledger Reset Console</h2>
          <p className="text-[11px] text-slate-400">Owner-only utility to purge operational transaction archives for testing or fiscal year-end roll-overs.</p>
        </div>
      </div>

      <div className="bg-rose-500/5 dark:bg-rose-950/10 p-5 rounded-2xl border border-rose-500/20 text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
        <p className="font-bold text-slate-900 dark:text-slate-200">What data will be permanently deleted?</p>
        <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
          <li>All checkout customer food order receipts and POS voucher registries.</li>
          <li>All historical goods received (GRN) supplier stock-in deliveries.</li>
          <li>All stock transfer routing orders across internal storage centers.</li>
          <li>All vendor payout disbursements and client-credit collection receipts.</li>
          <li>All kitchen spillage, scrap, and damage write-offs.</li>
          <li>All complimentary staff food allocation histories.</li>
        </ul>
        <p className="font-bold text-slate-900 dark:text-slate-200 border-t border-rose-500/10 pt-2.5">What parameters will be preserved?</p>
        <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
          <li>Food & Beverage Menu items and recipe ingredients formulas.</li>
          <li>Active employee roster, salary specifications, and logins.</li>
          <li>Registered corporate clients, suppliers, and storage warehouse centers.</li>
          <li>Current physical raw material counts.</li>
        </ul>
      </div>

      <div className="flex items-start space-x-2.5">
        <input 
          id="confirm-reset-checkbox"
          type="checkbox" 
          checked={agree} 
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 rounded border-slate-300 text-rose-500 focus:ring-rose-500"
        />
        <label htmlFor="confirm-reset-checkbox" className="text-slate-500 cursor-pointer select-none">
          I confirm that I am a system administrator and wish to permanently clear the above operational records. I understand this action cannot be undone.
        </label>
      </div>

      <button 
        onClick={handleReset}
        disabled={loading || !agree}
        className={`w-full font-black text-xs py-3 px-6 rounded-2xl flex items-center justify-center space-x-1.5 cursor-pointer transition-all ${!agree || loading ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800' : 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/10'}`}
      >
        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        <span>{loading ? 'Purging ERP Databases...' : 'Execute Ledger Reset'}</span>
      </button>

    </div>
  );
};
