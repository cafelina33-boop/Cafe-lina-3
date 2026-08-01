import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  ResponsiveContainer, BarChart, Bar, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { 
  TrendingUp, DollarSign, Activity, FileText, AlertTriangle, ShieldAlert 
} from 'lucide-react';

export const ERPReportsAnalytics: React.FC = () => {
  const { 
    orders, stockIns, damageVouchers, rawMaterials, staffFoods 
  } = useApp();

  // Financial aggregates
  const totalSales = orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalPurchases = stockIns.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
  const totalScrapLoss = damageVouchers.reduce((sum, d) => sum + (d.estimatedLossVal || 0), 0);
  const totalNetCost = totalPurchases + totalScrapLoss;

  const isProfit = totalSales >= totalNetCost;
  const netProfit = isProfit ? (totalSales - totalNetCost) : 0;
  const netLoss = !isProfit ? (totalNetCost - totalSales) : 0;

  // Chart data 
  const monthlyFinancialSummary = [
    { name: 'POS Sales Rev', value: totalSales, fill: '#10b981' },
    { name: 'Vendor StockIn', value: totalPurchases, fill: '#6366f1' },
    { name: 'Damage Loss', value: totalScrapLoss, fill: '#f43f5e' }
  ];

  const profitLossProfile = [
    { name: 'Gross Revenue', value: totalSales },
    { name: 'Operating Cost', value: totalNetCost },
    { name: 'Net Position', value: isProfit ? netProfit : -netLoss }
  ];

  return (
    <div className="space-y-6 text-xs">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            <span>Enterprise ERP Financial Audit Reports</span>
          </h2>
          <p className="text-xs text-slate-400">Review automated double-entry ledger summaries, capital stock asset values, and real-time scrap loss metrics.</p>
        </div>
      </div>

      {/* Financial Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Gross POS Revenues</p>
          <p className="text-xl font-black text-slate-900 dark:text-white">ETB {totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-[10px] text-slate-400">Total active checkout receipt values</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Sourcing Purchases Expenses</p>
          <p className="text-xl font-black text-indigo-600">ETB {totalPurchases.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-[10px] text-slate-400">Vendor stock-in delivery values</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Scrap Spillage Cost Loss</p>
          <p className="text-xl font-black text-rose-500">ETB {totalScrapLoss.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-[10px] text-slate-400">Material write-offs and waste values</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Net Accounting Position</p>
          <p className={`text-xl font-black ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
            ETB {(isProfit ? netProfit : netLoss).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {isProfit ? 'PROFIT' : 'LOSS'}
          </p>
          <p className="text-[10px] text-slate-400">Consolidated bottom line status</p>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Ledger comparisons bar chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
          <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Operational Cost Comparison (ETB)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFinancialSummary} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {monthlyFinancialSummary.map((entry, index) => (
                    <cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profitability timeline Area */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
          <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Capital asset structure & Margins</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={profitLossProfile} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                <Area type="monotone" dataKey="value" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
