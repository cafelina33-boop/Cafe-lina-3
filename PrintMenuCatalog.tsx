import React, { useRef, useState } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Clock, 
  Flame, 
  Award, 
  Sparkles, 
  MapPin, 
  Phone, 
  Globe, 
  Facebook, 
  Instagram, 
  Twitter,
  Calendar,
  Layers
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { FoodItem } from '../types';
import { CareLandLogo } from './CareLandLogo';

interface PrintMenuCatalogProps {
  isOpen: boolean;
  onClose: () => void;
  foods: FoodItem[];
  qrCodeLink?: string;
}

export const PrintMenuCatalog: React.FC<PrintMenuCatalogProps> = ({ isOpen, onClose, foods, qrCodeLink = 'https://carelandrestaurant.com' }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [tableNumber, setTableNumber] = useState('05');
  const [autoAppendTable, setAutoAppendTable] = useState(true);
  const [catalogScale, setCatalogScale] = useState(100);
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // Filter only available items
  const enabledFoods = foods.filter(food => food.available);

  const finalQrLink = autoAppendTable 
    ? `${qrCodeLink}${qrCodeLink.includes('?') ? '&' : '?'}table=${tableNumber}` 
    : qrCodeLink;

  // Group foods based on the requested categories and helper keyword checks for coffee, tea, and juice.
  const categoriesMap: { [key: string]: FoodItem[] } = {
    'Special Menu': [],
    'Breakfast': [],
    'Lunch': [],
    'Dinner': [],
    'Traditional Foods': [],
    'Fast Foods': [],
    'Healthy Foods': [],
    'Desserts': [],
    'Coffee': [],
    'Tea': [],
    'Fresh Juice': [],
    'Drinks': [],
  };

  enabledFoods.forEach(food => {
    const nameLower = (food.name || '').toLowerCase();
    const descLower = food.description ? food.description.toLowerCase() : '';
    const categoryLower = (food.category || '').toLowerCase();

    // 1. Special Menu: featured or marked as special
    if (food.featured || food.isSpecial || food.todaysSpecial) {
      categoriesMap['Special Menu'].push(food);
    }

    // 2. Map to main categories
    if (categoryLower === 'breakfast') {
      categoriesMap['Breakfast'].push(food);
    } else if (categoryLower === 'lunch') {
      categoriesMap['Lunch'].push(food);
    } else if (categoryLower === 'dinner') {
      categoriesMap['Dinner'].push(food);
    } else if (categoryLower === 'traditional food' || categoryLower === 'traditional foods') {
      categoriesMap['Traditional Foods'].push(food);
    } else if (categoryLower === 'fast food' || categoryLower === 'fast foods') {
      categoriesMap['Fast Foods'].push(food);
    } else if (categoryLower === 'healthy food' || categoryLower === 'healthy foods') {
      categoriesMap['Healthy Foods'].push(food);
    } else if (categoryLower === 'desserts' || categoryLower === 'dessert') {
      categoriesMap['Desserts'].push(food);
    } else if (categoryLower === 'drinks' || categoryLower === 'drink' || categoryLower === 'beverages') {
      // Check sub-types inside drinks
      const isCoffee = nameLower.includes('coffee') || nameLower.includes('macchiato') || nameLower.includes('espresso') || nameLower.includes('cappuccino') || nameLower.includes('latte') || nameLower.includes('буна') || descLower.includes('coffee') || descLower.includes('espresso');
      const isTea = nameLower.includes('tea') || nameLower.includes('chai') || nameLower.includes('ሻይ') || descLower.includes('tea') || descLower.includes('infusion');
      const isJuice = nameLower.includes('juice') || nameLower.includes('shake') || nameLower.includes('smoothie') || nameLower.includes('ጁስ') || nameLower.includes('avocado') || nameLower.includes('mango') || descLower.includes('freshly squeezed') || descLower.includes('juice');

      if (isCoffee) {
        categoriesMap['Coffee'].push(food);
      } else if (isTea) {
        categoriesMap['Tea'].push(food);
      } else if (isJuice) {
        categoriesMap['Fresh Juice'].push(food);
      } else {
        categoriesMap['Drinks'].push(food);
      }
    }
  });

  // Sort products alphabetically inside each category
  const orderedCategories = [
    'Special Menu',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Traditional Foods',
    'Fast Foods',
    'Healthy Foods',
    'Desserts',
    'Drinks',
    'Coffee',
    'Tea',
    'Fresh Juice'
  ];

  const categoriesWithItems = orderedCategories.map(catName => {
    const items = [...categoriesMap[catName]];
    items.sort((a, b) => a.name.localeCompare(b.name));
    return {
      name: catName,
      items
    };
  }).filter(cat => cat.items.length > 0);

  // Amharic category translation helper
  const getAmharicCategory = (catName: string) => {
    switch (catName) {
      case 'Special Menu': return 'የልዩ ምግቦች ዝርዝር';
      case 'Breakfast': return 'የቁርስ ምግቦች';
      case 'Lunch': return 'የምሳ ምግቦች';
      case 'Dinner': return 'የራት ምግቦች';
      case 'Traditional Foods': return 'ባህላዊ ምግቦች';
      case 'Fast Foods': return 'ፈጣን ምግቦች';
      case 'Healthy Foods': return 'ጤናማ ምግቦች';
      case 'Desserts': return 'ጣፋጮች';
      case 'Drinks': return 'ቀዝቃዛ መጠጦች';
      case 'Coffee': return 'የቡና አይነቶች';
      case 'Tea': return 'የሻይ አይነቶች';
      case 'Fresh Juice': return 'ትኩስ የጁስ አይነቶች';
      default: return '';
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleNativePrint = () => {
    const printContent = document.getElementById('careland-menu-print-root');
    if (!printContent) return;

    // Create a temporary hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) return;

    doc.open();
    doc.write(`
      <html>
        <head>
          <title>Care Land Restaurant - Premium culinary Menu</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
          <script src="https://cdn.tailwindcss.com"></script>
          <script>
            tailwind.config = {
              theme: {
                extend: {
                  fontFamily: {
                    sans: ['Inter', 'sans-serif'],
                    serif: ['Playfair Display', 'serif'],
                    mono: ['JetBrains Mono', 'monospace'],
                  }
                }
              }
            }
          </script>
          <style>
            @media print {
              body {
                margin: 0 !important;
                padding: 0 !important;
                background: white !important;
              }
              @page {
                size: A4 portrait;
                margin: 0;
              }
            }
            .pdf-page {
              box-sizing: border-box !important;
              page-break-after: always !important;
              break-inside: avoid !important;
              border: 12px double #E2E8F0 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              zoom: ${catalogScale}%;
            }
          </style>
        </head>
        <body class="bg-white m-0 p-0">
          <div style="width: 210mm; background: white;">
            ${printContent.innerHTML}
          </div>
          <script>
            // Wait for all images to load completely before printing
            window.addEventListener('load', () => {
              setTimeout(() => {
                window.print();
                setTimeout(() => {
                  window.frameElement?.remove();
                }, 1000);
              }, 800);
            });
          </script>
        </body>
      </html>
    `);
    doc.close();
  };

  const handleDownloadPdf = async () => {
    const element = printAreaRef.current;
    if (!element) return;

    setIsGeneratingPdf(true);
    setPdfProgress(10);

    const originalGetComputedStyle = window.getComputedStyle;

    // Create a temporary sandboxed container for html2canvas to render from safely.
    // This resolves the "Unable to find element in cloned iframe" error by hosting the cloned element
    // directly in an attached container at the body level.
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'fixed';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '-9999px';
    tempContainer.style.width = '210mm';
    tempContainer.style.background = 'white';
    document.body.appendChild(tempContainer);

    try {
      // 1. Monkeypatch window.getComputedStyle to safely intercept and replace oklch/oklab colors
      window.getComputedStyle = function (elt, pseudoElt) {
        const style = originalGetComputedStyle.call(window, elt, pseudoElt);
        return new Proxy(style, {
          get(target, prop, receiver) {
            const value = Reflect.get(target, prop, receiver);
            if (typeof value === 'function') {
              return function (...args: any[]) {
                const result = Reflect.apply(value, target, args);
                if (typeof result === 'string' && (result.includes('oklch') || result.includes('oklab'))) {
                  return result
                    .replace(/oklch\([^)]+\)/gi, 'rgb(100, 116, 139)')
                    .replace(/oklab\([^)]+\)/gi, 'rgb(100, 116, 139)');
                }
                return result;
              };
            }
            if (typeof value === 'string' && (value.includes('oklch') || value.includes('oklab'))) {
              return value
                .replace(/oklch\([^)]+\)/gi, 'rgb(100, 116, 139)')
                .replace(/oklab\([^)]+\)/gi, 'rgb(100, 116, 139)');
            }
            return value;
          }
        });
      };

      // Find all separate print pages
      const pages = element.querySelectorAll('.pdf-page');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < pages.length; i++) {
        setPdfProgress(Math.round(10 + (i / pages.length) * 80));
        const pageEl = pages[i] as HTMLElement;

        // Deep clone the page to render it from our body-level sandbox container
        const clonedPage = pageEl.cloneNode(true) as HTMLElement;
        
        // Clean inline styles on the cloned page and its descendants to replace oklch/oklab
        const cleanStyles = (el: HTMLElement) => {
          const styleAttr = el.getAttribute('style');
          if (styleAttr && (styleAttr.includes('oklch') || styleAttr.includes('oklab'))) {
            const updated = styleAttr
              .replace(/oklch\([^)]+\)/gi, 'rgb(100, 116, 139)')
              .replace(/oklab\([^)]+\)/gi, 'rgb(100, 116, 139)');
            el.setAttribute('style', updated);
          }
        };
        
        cleanStyles(clonedPage);
        clonedPage.querySelectorAll('*').forEach((child) => {
          cleanStyles(child as HTMLElement);
        });

        tempContainer.appendChild(clonedPage);

        // Take high definition canvas snapshot of our sandboxed cloned element
        const canvas = await html2canvas(clonedPage, {
          scale: 2, // Retain high resolution crispness
          useCORS: true, // Handle external images
          allowTaint: true,
          logging: false,
          backgroundColor: '#FFFFFF',
          onclone: (clonedDoc) => {
            // Find all <style> tags and replace any "oklch(...)" or "oklab(...)" color specifications
            const styleElements = clonedDoc.getElementsByTagName('style');
            for (let styleIdx = 0; styleIdx < styleElements.length; styleIdx++) {
              const styleEl = styleElements[styleIdx];
              if (styleEl && styleEl.innerHTML) {
                let cssText = styleEl.innerHTML;
                if (cssText.includes('oklch') || cssText.includes('oklab')) {
                  cssText = cssText.replace(/oklch\([^)]+\)/gi, 'rgb(100, 116, 139)');
                  cssText = cssText.replace(/oklab\([^)]+\)/gi, 'rgb(100, 116, 139)');
                  styleEl.innerHTML = cssText;
                }
              }
            }

            // Clean all active stylesheets (including linked styles from Tailwind/Vite)
            try {
              const sheets = clonedDoc.styleSheets;
              for (let sheetIdx = 0; sheetIdx < sheets.length; sheetIdx++) {
                const sheet = sheets[sheetIdx];
                try {
                  const rules = sheet.cssRules || sheet.rules;
                  if (!rules) continue;
                  for (let ruleIdx = 0; ruleIdx < rules.length; ruleIdx++) {
                    const rule = rules[ruleIdx];
                    if (rule instanceof CSSStyleRule && rule.style) {
                      for (let propIdx = 0; propIdx < rule.style.length; propIdx++) {
                        const prop = rule.style[propIdx];
                        const val = rule.style.getPropertyValue(prop);
                        if (val && (val.includes('oklch') || val.includes('oklab'))) {
                          const newVal = val
                            .replace(/oklch\([^)]+\)/gi, 'rgb(100, 116, 139)')
                            .replace(/oklab\([^)]+\)/gi, 'rgb(100, 116, 139)');
                          rule.style.setProperty(prop, newVal);
                        }
                      }

                      if (rule.cssText && (rule.cssText.includes('oklch') || rule.cssText.includes('oklab'))) {
                        const matches = rule.cssText.match(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;}]+)/g);
                        if (matches) {
                          matches.forEach(match => {
                            const parts = match.split(':');
                            if (parts.length >= 2) {
                              const propName = parts[0].trim();
                              const propVal = parts.slice(1).join(':').trim();
                              if (propVal.includes('oklch') || propVal.includes('oklab')) {
                                const cleanedVal = propVal
                                  .replace(/oklch\([^)]+\)/gi, 'rgb(100, 116, 139)')
                                  .replace(/oklab\([^)]+\)/gi, 'rgb(100, 116, 139)');
                                rule.style.setProperty(propName, cleanedVal);
                              }
                            }
                          });
                        }
                      }
                    }
                  }
                } catch (sheetErr) {
                  console.warn("Could not modify style rules for sheet:", sheetErr);
                }
              }
            } catch (err) {
              console.warn("Error processing document stylesheets:", err);
            }
          }
        });

        // Remove the cloned page after rendering to keep DOM clean and preserve memory
        tempContainer.removeChild(clonedPage);

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        
        if (i > 0) {
          pdf.addPage();
        }

        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      }

      setPdfProgress(95);
      pdf.save('Care_Land_Restaurant_Premium_Menu_Catalog.pdf');
    } catch (error) {
      console.error('Failed to generate PDF', error);
    } finally {
      // Clean up body sandbox container
      if (tempContainer && tempContainer.parentNode) {
        tempContainer.parentNode.removeChild(tempContainer);
      }
      
      // Restore getComputedStyle
      window.getComputedStyle = originalGetComputedStyle;

      setIsGeneratingPdf(false);
      setPdfProgress(0);
    }
  };

  // Luxury simulated QR code SVG
  const QRCodeSVG = (
    <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-slate-800">
      {/* Outer borders */}
      <rect x="5" y="5" width="25" height="25" stroke="currentColor" strokeWidth="6" />
      <rect x="12" y="12" width="11" height="11" fill="currentColor" />
      
      <rect x="70" y="5" width="25" height="25" stroke="currentColor" strokeWidth="6" />
      <rect x="77" y="12" width="11" height="11" fill="currentColor" />
      
      <rect x="5" y="70" width="25" height="25" stroke="currentColor" strokeWidth="6" />
      <rect x="12" y="77" width="11" height="11" fill="currentColor" />
      
      {/* Simulated random QR dots/modules */}
      <rect x="38" y="10" width="8" height="8" fill="currentColor" />
      <rect x="52" y="15" width="10" height="6" fill="currentColor" />
      <rect x="38" y="24" width="6" height="12" fill="currentColor" />
      <rect x="48" y="32" width="14" height="6" fill="currentColor" />
      
      <rect x="10" y="38" width="12" height="6" fill="currentColor" />
      <rect x="26" y="38" width="8" height="8" fill="currentColor" />
      <rect x="15" y="48" width="6" height="14" fill="currentColor" />
      <rect x="25" y="54" width="12" height="8" fill="currentColor" />
      
      <rect x="74" y="38" width="10" height="10" fill="currentColor" />
      <rect x="68" y="52" width="14" height="6" fill="currentColor" />
      <rect x="86" y="48" width="8" height="12" fill="currentColor" />
      
      <rect x="38" y="74" width="12" height="12" fill="currentColor" />
      <rect x="54" y="70" width="8" height="18" fill="currentColor" />
      <rect x="38" y="88" width="24" height="6" fill="currentColor" />
      
      <rect x="70" y="70" width="8" height="8" fill="currentColor" />
      <rect x="84" y="74" width="10" height="6" fill="currentColor" />
      <rect x="74" y="84" width="16" height="10" fill="currentColor" />
      
      {/* Center aesthetic anchor */}
      <rect x="45" y="45" width="10" height="10" fill="#16B39A" />
    </svg>
  );

  // Flatten categories and items sequentially
  const flatElements: Array<
    | { type: 'category_header'; categoryName: string; amharic: string }
    | { type: 'food_item'; food: FoodItem }
  > = [];

  categoriesWithItems.forEach((category) => {
    flatElements.push({
      type: 'category_header',
      categoryName: category.name,
      amharic: getAmharicCategory(category.name),
    });
    category.items.forEach((item) => {
      flatElements.push({
        type: 'food_item',
        food: item,
      });
    });
  });

  // Divide flat list into pages where each page has max weight of 5.0
  const menuPages: Array<typeof flatElements> = [];
  let currentPage: typeof flatElements = [];
  let currentWeight = 0;

  flatElements.forEach((el) => {
    // Both header and food item weigh 1.0 (headers span full row, food occupies one column)
    const weight = 1.0;
    if (currentWeight + weight > 5.0) {
      menuPages.push(currentPage);
      currentPage = [el];
      currentWeight = weight;
    } else {
      currentPage.push(el);
      currentWeight += weight;
    }
  });

  if (currentPage.length > 0) {
    menuPages.push(currentPage);
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col md:flex-row h-screen overflow-hidden text-slate-800">
      
      {/* Side Control Panel */}
      <div className="w-full md:w-80 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-6 flex flex-col justify-between shrink-0 text-white">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-400">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-sans font-extrabold text-sm tracking-tight">Print Engine</h2>
                <p className="text-[10px] text-slate-400">Luxury Menu Catalog generator</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Catalog Audit</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex justify-between">
                <span>Total active dishes:</span>
                <span className="font-mono font-bold text-emerald-400">{enabledFoods.length}</span>
              </li>
              <li className="flex justify-between">
                <span>Print-ready sections:</span>
                <span className="font-mono font-bold text-sky-400">{categoriesWithItems.length}</span>
              </li>
              <li className="flex justify-between">
                <span>Total menu pages:</span>
                <span className="font-mono font-bold text-emerald-400">{menuPages.length}</span>
              </li>
              <li className="flex justify-between">
                <span>Target layout:</span>
                <span className="font-bold text-slate-400">A4 Portrait</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-4">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <span>🔧 Table & Layout Customizer</span>
            </h3>
            
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                Table Number (የጠረጴዛ ቁጥር)
              </label>
              <input 
                type="text" 
                value={tableNumber} 
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. 05"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-black text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase tracking-widest"
              />
            </div>

            <label className="flex items-center space-x-2.5 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={autoAppendTable} 
                onChange={(e) => setAutoAppendTable(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500" 
              />
              <span className="text-[10px] font-semibold text-slate-300">
                Auto-link QR to Table menu
              </span>
            </label>

            <div className="space-y-1">
              <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                <span>Catalog Zoom/Scale (መጠን)</span>
                <span className="text-emerald-400 font-mono">{catalogScale}%</span>
              </div>
              <input 
                type="range" 
                min="80" 
                max="120" 
                value={catalogScale} 
                onChange={(e) => setCatalogScale(Number(e.target.value))}
                className="w-full accent-emerald-500" 
              />
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <button
              onClick={handleNativePrint}
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/10 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>PRINT / SAVE AS PDF</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isGeneratingPdf ? `DOWNLOADING (${pdfProgress}%)` : 'DOWNLOAD OFFLINE PDF'}</span>
            </button>
          </div>
        </div>

        <div className="hidden md:block pt-6 border-t border-slate-800 text-[11px] text-slate-500 space-y-1 leading-relaxed">
          <p className="font-semibold text-slate-400">Pro-Tips for Pristine PDF Output:</p>
          <p>1. When the print dialog opens, set <span className="text-slate-300">Layout</span> to <span className="text-slate-300">Portrait</span>.</p>
          <p>2. Set <span className="text-slate-300">Paper Size</span> to <span className="text-slate-300">A4</span>.</p>
          <p>3. Enable <span className="text-slate-300">Background graphics</span> inside Options to print the luxury colors and high-res images perfectly.</p>
        </div>
      </div>

      {/* Main Print Preview Area */}
      <div className="flex-1 bg-slate-950 p-4 md:p-8 overflow-y-auto flex justify-center">
        {/* PDF layout rendering container */}
        <div 
          ref={printAreaRef} 
          id="careland-menu-print-root" 
          className="print-container bg-transparent space-y-8"
          style={{ width: '210mm' }} // A4 portrait standard width
        >
          {/* MULTI-PAGE LAYOUT */}
          {menuPages.map((pageElements, pageIdx) => {
            return (
              <div 
                key={`page-${pageIdx}`}
                className="pdf-page bg-white p-12 shadow-2xl relative flex flex-col justify-between border-[12px] border-double border-slate-200"
                style={{ 
                  width: '210mm', 
                  height: '297mm', // Strict A4 Portrait Height
                  pageBreakAfter: 'always',
                  breakAfter: 'page',
                  zoom: `${catalogScale}%`
                }}
              >
                {/* Outer delicate gold/slate trim line */}
                <div className="absolute inset-2 border border-slate-300/60 pointer-events-none rounded-sm" />

                {/* Header */}
                <div className="border-b-2 border-slate-200 pb-5 relative">
                  <div className="flex justify-between items-start">
                    {/* Logo & Name */}
                    <div className="flex items-center space-x-4">
                      {/* Logo integration from CareLandLogo */}
                      <CareLandLogo size={48} isDark={false} />
                      <div className="space-y-0.5">
                        <h1 className="font-serif font-black text-2xl tracking-tight text-slate-900" style={{ fontFamily: 'Georgia, serif' }}>
                          Care Land Restaurant
                        </h1>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-sans font-bold text-[10px] tracking-[0.15em] text-emerald-600 uppercase">
                            Premium Culinary Menu
                          </span>
                          <span className="inline-block bg-amber-500/10 border border-amber-500/30 text-amber-600 font-sans font-black text-[8px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                            Table {tableNumber} / ጠረጴዛ {tableNumber}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Header details & QR Code */}
                    <div className="flex items-center space-x-4 text-right">
                      <div className="space-y-0.5 text-[9px] text-slate-500 font-medium">
                        <p className="font-bold text-slate-800 flex items-center justify-end space-x-1">
                          <Phone className="w-2.5 h-2.5 text-emerald-600" />
                          <span>+251 11 661 1234</span>
                        </p>
                        <p className="flex items-center justify-end space-x-1">
                          <MapPin className="w-2.5 h-2.5 text-emerald-600" />
                          <span>Bole Central Kitchen, Addis Ababa</span>
                        </p>
                        <p className="flex items-center justify-end space-x-1">
                          <Globe className="w-2.5 h-2.5 text-emerald-600" />
                          <span>www.carelandrestaurant.com</span>
                        </p>
                      </div>
                      <div className="border border-slate-200 p-1 bg-white rounded-lg flex items-center justify-center">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(finalQrLink)}`} 
                          alt="Menu QR Code" 
                          className="w-[52px] h-[52px]" 
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Auto generated date banner */}
                  <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 bg-white px-4 py-0.5 border border-slate-200 rounded-full flex items-center space-x-1.5 text-[9px] text-slate-500 font-semibold tracking-wider uppercase shadow-sm">
                    <Calendar className="w-3 h-3 text-emerald-600" />
                    <span>Issued: {currentDate}</span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="flex-1 py-6 flex flex-col justify-start">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                    {pageElements.map((el, elIdx) => {
                      if (el.type === 'category_header') {
                        return (
                          <div 
                            key={`header-${el.categoryName}-${elIdx}`} 
                            className="col-span-2 text-center space-y-1 my-3 first:mt-0"
                          >
                            <h2 className="font-serif font-black text-lg tracking-wide text-slate-900 uppercase inline-block relative pb-0.5">
                              {el.categoryName}
                              <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-emerald-500" />
                            </h2>
                            {el.amharic && (
                              <p className="font-sans font-extrabold text-[10px] text-emerald-600 tracking-wider">
                                ({el.amharic})
                              </p>
                            )}
                            <div className="w-24 h-[1px] bg-slate-200 mx-auto mt-1" />
                          </div>
                        );
                      }

                      const food = el.food!;
                      const isFoodPopular = food.rating >= 4.5 || food.isSpecial || food.todaysSpecial;
                      const isChefRecommendation = food.featured;

                      return (
                        <div 
                          key={`food-${food.id}-${elIdx}`} 
                          className="flex flex-col justify-between border-b border-slate-100 pb-3 relative group"
                        >
                          <div className="space-y-1.5">
                            {/* Food Image */}
                            <div className="relative h-32 w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200/50">
                              <img 
                                src={food.image} 
                                alt={food.name} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              {/* Badges overlay */}
                              <div className="absolute top-2 left-2 flex flex-col gap-1">
                                {isChefRecommendation && (
                                  <span className="bg-sky-500 text-white font-extrabold px-1.5 py-0.5 rounded text-[7px] tracking-wider uppercase flex items-center space-x-1 shadow-sm">
                                    <Award className="w-2 h-2" />
                                    <span>Chef Recommended</span>
                                  </span>
                                )}
                                {isFoodPopular && (
                                  <span className="bg-emerald-500 text-white font-extrabold px-1.5 py-0.5 rounded text-[7px] tracking-wider uppercase flex items-center space-x-1 shadow-sm">
                                    <Sparkles className="w-2 h-2" />
                                    <span>Popular Choice</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Title, tags and price */}
                            <div className="space-y-0.5">
                              <div className="flex justify-between items-start gap-2">
                                <h3 className="font-serif font-black text-xs text-slate-900 leading-tight">
                                  {food.name}
                                </h3>
                                <span className="font-mono font-extrabold text-xs text-emerald-600 shrink-0">
                                  ETB {food.price.toFixed(2)}
                                </span>
                              </div>
                              <p className="text-[9px] text-slate-500 font-medium leading-relaxed line-clamp-2">
                                {food.description}
                              </p>
                            </div>
                          </div>

                          {/* Details footer (Calories, Prep Time) */}
                          <div className="flex items-center space-x-3 text-[8px] text-slate-400 font-bold mt-1.5 pt-1.5 border-t border-slate-50">
                            <span className="flex items-center space-x-1 text-slate-500">
                              <Clock className="w-2.5 h-2.5 text-emerald-600" />
                              <span>{food.prepTime || '15 mins'}</span>
                            </span>
                            {food.calories > 0 && (
                              <span className="flex items-center space-x-1 text-slate-500">
                                <Flame className="w-2.5 h-2.5 text-amber-500" />
                                <span>{food.calories} kcal</span>
                              </span>
                            )}
                            <span className="ml-auto bg-emerald-50 text-emerald-700 px-1 py-0.5 rounded font-extrabold text-[7px] uppercase">
                              Available
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                  <div className="space-y-0.5">
                    <p className="text-slate-700 font-extrabold">Care Land Restaurant</p>
                    <p className="text-[8px] text-slate-400 font-normal normal-case">Opening Hours: 07:00 AM - 11:00 PM</p>
                  </div>
                  <div className="text-center font-serif italic text-slate-500 normal-case">
                    "Thank you for dining with us! Enjoy your meal."
                  </div>
                  <div>
                    Page {pageIdx + 1} of {menuPages.length}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Styled inline media styles to force strict A4 rendering on browser native print trigger */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #careland-menu-print-root,
          #careland-menu-print-root * {
            visibility: visible !important;
          }
          #careland-menu-print-root {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            box-shadow: none !important;
          }
          .pdf-page {
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 12mm !important;
            page-break-after: always !important;
            break-after: page !important;
            height: 297mm !important;
            width: 210mm !important;
            box-sizing: border-box !important;
            border: 12px double #E2E8F0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

    </div>
  );
};
