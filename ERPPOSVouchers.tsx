import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { 
  Printer, Download, Eye, FileText, Check, Search, Calendar,
  ShieldAlert, Sparkles, X, ChevronRight, ShoppingBag, QrCode, Trash2, Filter, Image
} from 'lucide-react';
import { CareLandLogo } from './CareLandLogo';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const ERPPOSVouchers: React.FC = () => {
  const { orders, categories, deleteOrder } = useApp();

  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [printSize, setPrintSize] = useState<'A4' | '80mm' | '58mm'>('80mm');
  const [pdfLoading, setPdfLoading] = useState(false);

  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (!printAreaRef.current) return;
    const printContent = printAreaRef.current.innerHTML;

    const style = `
      <style>
        body { 
          font-family: 'Inter', 'monospace', sans-serif; 
          padding: 20px; 
          color: #1e293b;
          background: #fff;
        }
        @media print {
          body { padding: 0; }
        }
        .text-center { text-align: center; }
        .flex { display: flex; }
        .justify-between { justify-content: space-between; }
        .border-b { border-bottom: 1px dashed #cbd5e1; }
        .py-2 { padding-top: 8px; padding-bottom: 8px; }
        .my-4 { margin-top: 16px; margin-bottom: 16px; }
        .font-mono { font-family: monospace; }
        .font-bold { font-weight: bold; }
        .text-xs { font-size: 12px; }
        .text-sm { font-size: 14px; }
        .text-lg { font-size: 18px; }
        .w-80mm { width: 80mm; max-width: 100%; margin: 0 auto; }
        .w-58mm { width: 58mm; max-width: 100%; margin: 0 auto; }
        .w-a4 { width: 210mm; max-width: 100%; margin: 0 auto; }
      </style>
    `;

    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Order Voucher</title>');
      printWindow.document.write(style);
      printWindow.document.write('</head><body>');
      printWindow.document.write(printContent);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  const handleDownloadPDF = async () => {
    if (!printAreaRef.current || !selectedOrder) return;
    setPdfLoading(true);
    try {
      const element = printAreaRef.current;
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      
      let pdfWidth = 80;
      let pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      if (printSize === 'A4') {
        pdfWidth = 210;
        pdfHeight = 297;
      } else if (printSize === '58mm') {
        pdfWidth = 58;
        pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: printSize === 'A4' ? 'a4' : [pdfWidth, pdfHeight + 10]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`CareLand_Receipt_${selectedOrder.voucherId || selectedOrder.id.substring(0, 8)}.pdf`);
    } catch (err) {
      console.error('PDF Generation failed:', err);
      handlePrint();
    } finally {
      setPdfLoading(false);
    }
  };

  // Filter orders by Search, Date, and Category
  const filtered = orders.filter(o => {
    const searchLower = search.toLowerCase();
    const matchesSearch = (o.id || '').toLowerCase().includes(searchLower) || 
                          (o.voucherId && o.voucherId.toLowerCase().includes(searchLower)) ||
                          (o.customerName || '').toLowerCase().includes(searchLower);

    // Date filter
    const matchesDate = !selectedDate || (o.date && o.date.startsWith(selectedDate));

    // Category filter
    let matchesCategory = selectedCategory === 'All';
    if (!matchesCategory && o.items) {
      matchesCategory = o.items.some(it => it.food.category === selectedCategory);
    }

    return matchesSearch && matchesDate && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>የትእዛዝ እና የሽያጭ ቮቸሮች መዝገብ (Order Vouchers Ledger)</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-emerald-500" />
            <span>Order Vouchers & Product Sales Ledger</span>
          </h2>
          <p className="text-xs text-slate-400">
            View total sales with product photos and prices. Filter orders by Date and Product Category.
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 text-xs">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="በቮቸር ID ወይም በደንበኛ ስም ፈልግ (Search Voucher ID, Customer)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
          />
        </div>

        {/* Date Filter */}
        <div className="flex items-center space-x-2">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-500 whitespace-nowrap">ቀን (Date):</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold"
          />
          {selectedDate && (
            <button onClick={() => setSelectedDate('')} className="text-rose-500 font-bold hover:underline text-[10px]">Clear</button>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-500 whitespace-nowrap">ካቴጎሪ (Category):</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 font-bold"
          >
            <option value="All">ሁሉም ካቴጎሪዎች (All Categories)</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
        
        {/* Ledger List (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4">
          <p className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[10px]">
            የተመዘገቡ ትእዛዞች ({filtered.length} Vouchers)
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold uppercase text-[9px] tracking-wider">
                  <th className="py-2.5 px-2">Voucher ID</th>
                  <th className="py-2.5 px-2">ቀን (Date)</th>
                  <th className="py-2.5 px-2">ምግቦች በፎቶ (Products)</th>
                  <th className="py-2.5 px-2 text-right">ጠቅላላ ዋጋ</th>
                  <th className="py-2.5 px-2 text-center">Receipt</th>
                  <th className="py-2.5 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} className="border-b border-slate-50 dark:border-slate-800/30 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-2 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      #{order.voucherId || `VOU-${order.id.substring(0,6).toUpperCase()}`}
                    </td>
                    <td className="py-3 px-2 font-semibold text-slate-600 dark:text-slate-300">
                      {new Date(order.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center space-x-1 max-w-[200px] overflow-hidden">
                        {order.items.slice(0, 3).map((it, idx) => (
                          <div key={idx} className="relative group shrink-0">
                            <img
                              src={it.food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}
                              alt={it.food.name}
                              className="w-7 h-7 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 ml-1 hidden sm:inline">
                              {it.food.name} ({it.quantity}x)
                            </span>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <span className="text-[9px] font-bold text-slate-400">+{order.items.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-black text-slate-900 dark:text-white">
                      ETB {(order.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="py-1 px-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg hover:bg-emerald-500 hover:text-white text-[10px] transition-all cursor-pointer inline-flex items-center space-x-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => {
                          if (confirm('የዚህን ትእዛዝ ቮቸር ማጥፋት ይፈልጋሉ? (Delete Order Voucher?)')) {
                            deleteOrder(order.id);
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
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                      ምንም የተቀመጠ የትእዛዝ ቮቸር አልተገኘም (No order vouchers match the filter).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Receipt View & Print Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-4 sticky top-6">
          {selectedOrder ? (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 space-y-4 shadow-xl">
              
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Printable Voucher Preview</span>
                
                {/* Print presets */}
                <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  {(['80mm', '58mm', 'A4'] as const).map(size => (
                    <button
                      key={size}
                      onClick={() => setPrintSize(size)}
                      className={`px-2 py-0.5 rounded-lg text-[9px] font-bold ${printSize === size ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* RECEIPT RENDER BOX */}
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div 
                  ref={printAreaRef}
                  className={`bg-white text-slate-900 p-6 rounded-xl shadow-sm space-y-4 font-mono text-xs mx-auto ${
                    printSize === '80mm' ? 'w-80mm' : printSize === '58mm' ? 'w-58mm' : 'w-a4'
                  }`}
                >
                  <div className="text-center space-y-1 border-b border-dashed border-slate-300 pb-4">
                    <CareLandLogo className="mx-auto h-8" />
                    <h3 className="font-extrabold text-sm uppercase">CareLand Restaurant</h3>
                    <p className="text-[10px] text-slate-500">Official POS Order Receipt Voucher</p>
                    <p className="text-[10px] text-slate-500 font-bold">VOUCHER ID: #{selectedOrder.voucherId || selectedOrder.id.substring(0,8)}</p>
                  </div>

                  <div className="text-[10px] space-y-1 border-b border-dashed border-slate-300 pb-3">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Customer:</span>
                      <span className="font-bold">{selectedOrder.customerName || 'Walk-in'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Date:</span>
                      <span className="font-bold">{new Date(selectedOrder.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Payment Method:</span>
                      <span className="font-bold">{selectedOrder.paymentMethod}</span>
                    </div>
                  </div>

                  {/* PRODUCTS LIST WITH PHOTOS AND PRICES */}
                  <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
                    <p className="font-black text-[10px] uppercase text-slate-400 tracking-wider">Ordered Product Items</p>
                    {selectedOrder.items.map((it, i) => (
                      <div key={i} className="flex justify-between items-center text-xs">
                        <div className="flex items-center space-x-2">
                          <img src={it.food.image} alt={it.food.name} className="w-8 h-8 object-cover rounded-md" referrerPolicy="no-referrer" />
                          <div>
                            <p className="font-bold">{it.food.name}</p>
                            <p className="text-[9px] text-slate-500">ETB {it.food.price} x {it.quantity}</p>
                          </div>
                        </div>
                        <span className="font-black">ETB {(it.food.price * it.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1 text-xs pt-1 font-bold">
                    <div className="flex justify-between text-sm font-black">
                      <span>GRAND TOTAL:</span>
                      <span>ETB {selectedOrder.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handlePrint}
                  className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer shadow-md"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={pdfLoading}
                  className="py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{pdfLoading ? 'Rendering...' : 'Download PDF'}</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 text-center text-slate-400 space-y-2">
              <ShoppingBag className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="font-bold text-xs">Select any order voucher from the list to preview printable receipt and details.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
