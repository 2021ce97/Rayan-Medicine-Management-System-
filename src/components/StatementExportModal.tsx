import React, { useRef, useState } from 'react';
import {
  Printer,
  Download,
  Copy,
  Check,
  X,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  CreditCard,
  Pill,
  User,
  Truck,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
  FileDown,
} from 'lucide-react';
import { Customer, Supplier, SaleTransaction } from '../types';
import { usePharmacy } from '../context/PharmacyContext';
import {
  generateCustomerStatementPDF,
  generateSupplierStatementPDF,
} from '../utils/pdfGenerator';

export interface StatementExportModalProps {
  type: 'customer' | 'supplier';
  customer?: Customer | null;
  supplier?: Supplier | null;
  onClose: () => void;
}

export const StatementExportModal: React.FC<StatementExportModalProps> = ({
  type,
  customer,
  supplier,
  onClose,
}) => {
  const { currency, formatMoney, sales, t, isRtl } = usePharmacy();
  const [copied, setCopied] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const isCustomer = type === 'customer' && !!customer;
  const isSupplier = type === 'supplier' && !!supplier;

  if (!isCustomer && !isSupplier) return null;

  // Gather customer transactions
  const customerSales = isCustomer
    ? sales
        .filter((s) => s.customerName.toLowerCase() === customer?.name.toLowerCase() || (s.customerPhone && s.customerPhone !== '-' && s.customerPhone === customer?.phone))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];

  const handleExportPDF = () => {
    setIsPdfGenerating(true);
    try {
      if (isCustomer && customer) {
        generateCustomerStatementPDF(customer, sales, currency);
      } else if (isSupplier && supplier) {
        generateSupplierStatementPDF(supplier, currency);
      }
      setPdfSuccessMessage('PDF downloaded successfully!');
      setTimeout(() => setPdfSuccessMessage(null), 3500);
    } catch (err) {
      console.error('PDF Generation Error:', err);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setPdfSuccessMessage('Opening print dialog...');

    // Print the rendered statement directly without downloading any PDF
    try {
      if (printRef.current) {
        const existingIframe = document.getElementById('rayan-statement-print-iframe');
        if (existingIframe) {
          existingIframe.remove();
        }

        const iframe = document.createElement('iframe');
        iframe.id = 'rayan-statement-print-iframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0px';
        iframe.style.height = '0px';
        iframe.style.border = 'none';
        iframe.style.zIndex = '-9999';
        iframe.style.visibility = 'hidden';

        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document || iframe.contentDocument;
        if (doc) {
          const content = printRef.current.innerHTML;
          doc.open();
          doc.write(`
            <!DOCTYPE html>
            <html dir="${isRtl ? 'rtl' : 'ltr'}">
              <head>
                <meta charset="utf-8" />
                <title>${isCustomer ? 'Customer Statement' : 'Supplier Statement'} - Rayan MediStore</title>
                <style>
                  @page {
                    size: A4 portrait;
                    margin: 10mm;
                  }
                  @media print {
                    body {
                      -webkit-print-color-adjust: exact !important;
                      print-color-adjust: exact !important;
                    }
                  }
                  * {
                    box-sizing: border-box;
                  }
                  body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                    color: #0f172a;
                    background: #ffffff;
                    margin: 0;
                    padding: 8px;
                  }
                  table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                    margin-bottom: 10px;
                  }
                  th, td {
                    border: 1px solid #cbd5e1;
                    padding: 6px 8px;
                    font-size: 11px;
                    text-align: left;
                  }
                  th {
                    background-color: #f1f5f9 !important;
                    font-weight: 700;
                    color: #1e293b;
                  }
                  .text-right { text-align: right; }
                  .text-center { text-align: center; }
                  .font-bold, .font-black { font-weight: 700; }
                  .grid { display: flex; gap: 12px; }
                  .grid > div { flex: 1; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
                  .bg-emerald-50 { background-color: #ecfdf5 !important; }
                  .bg-rose-50 { background-color: #fff1f2 !important; }
                  .bg-slate-50 { background-color: #f8fafc !important; }
                  .bg-slate-100 { background-color: #f1f5f9 !important; }
                  .text-emerald-700, .text-emerald-800 { color: #047857 !important; }
                  .text-rose-700, .text-rose-800 { color: #be123c !important; }
                  .border-b-2 { border-bottom: 2px solid #0f172a; }
                  .pb-6 { padding-bottom: 16px; margin-bottom: 12px; }
                  .flex { display: flex; }
                  .justify-between { justify-content: space-between; }
                  .items-center { align-items: center; }
                  .rounded-xl { border-radius: 10px; }
                  .text-xl { font-size: 18px; font-weight: bold; }
                  .text-xs { font-size: 11px; }
                  .text-base { font-size: 13px; font-weight: bold; }
                  .uppercase { text-transform: uppercase; }
                  .tracking-tight { letter-spacing: -0.025em; }
                  .tracking-wider { letter-spacing: 0.05em; }
                  .rounded-full { border-radius: 9999px; }
                  .p-4 { padding: 12px; }
                  .p-6, .p-10 { padding: 12px; }
                  .space-y-1\\.5 > * + * { margin-top: 4px; }
                  .space-y-6 > * + * { margin-top: 16px; }
                  .mt-1 { margin-top: 4px; }
                  .mt-2 { margin-top: 8px; }
                  .mb-1 { margin-bottom: 4px; }
                  .block { display: block; }
                  .inline-block { display: inline-block; }
                  .dark\\:bg-slate-900 { background: #ffffff !important; }
                  .dark\\:text-white { color: #0f172a !important; }
                  .dark\\:text-slate-100 { color: #0f172a !important; }
                  .dark\\:text-slate-300 { color: #334155 !important; }
                  .dark\\:text-slate-400 { color: #64748b !important; }
                  .dark\\:border-slate-700 { border-color: #cbd5e1 !important; }
                  .shadow-md, .shadow-xs, .shadow-2xl { box-shadow: none !important; }
                  svg { display: none; }
                  .report-masthead { border-bottom: 3px solid #17634f; color: #143550; }
                  h1, h4 { color: #143550; }
                  thead { display: table-header-group; }
                  tr, .report-summary, .grid { break-inside: avoid; }
                  th { background: #e4edf4 !important; color: #143550; text-align: start; }
                  td { overflow-wrap: anywhere; vertical-align: top; }
                  tbody tr:nth-child(even) { background: #f6f9fb; }
                  .report-masthead > div:first-child > div:first-child { display: none; }
                </style>
              </head>
              <body>
                ${content}
              </body>
            </html>
          `);
          doc.close();

          setTimeout(() => {
            try {
              iframe.contentWindow?.focus();
              iframe.contentWindow?.print();
            } catch (frameErr) {
              console.warn('Iframe print failed, falling back to window.print:', frameErr);
              window.print();
            }
          }, 250);

          setPdfSuccessMessage('Print dialog opened.');
          setTimeout(() => {
            setPdfSuccessMessage(null);
            setIsPrinting(false);
          }, 2000);
          return;
        }
      }
    } catch (err) {
      console.warn('Statement print error:', err);
    }

    // Direct browser print fallback
    try {
      window.print();
    } catch (e) {
      console.error('Window print error:', e);
    }

    setTimeout(() => {
      setPdfSuccessMessage(null);
      setIsPrinting(false);
    }, 2000);
  };

  const handleDownloadCSV = () => {
    let csvContent = '';
    const nowStr = new Date().toLocaleDateString();

    if (isCustomer && customer) {
      csvContent += `RAYAN MEDISTORE - CUSTOMER ACCOUNT STATEMENT\n`;
      csvContent += `Generated Date: ${nowStr}\n`;
      csvContent += `Customer Name: ${customer.name}\n`;
      csvContent += `Phone: ${customer.phone || 'N/A'}\n`;
      csvContent += `Address: ${customer.address || 'N/A'}\n`;
      csvContent += `Total Spent: ${customer.totalSpent} ${currency}\n`;
      csvContent += `Total Paid: ${customer.receivedMoney} ${currency}\n`;
      csvContent += `Outstanding Due: ${customer.pendingMoney} ${currency}\n\n`;
      csvContent += `Date,Invoice No,Items Purchased,Payment Method,Total Amount (${currency}),Amount Paid (${currency}),Remaining Due (${currency})\n`;

      customerSales.forEach((s) => {
        const itemNames = s.items.map((i) => `${i.productName} (x${i.quantity})`).join(' | ');
        csvContent += `"${new Date(s.date).toLocaleDateString()}","${s.invoiceNumber}","${itemNames.replace(/"/g, '""')}","${s.paymentMethod}","${s.netTotal}","${s.amountPaid}","${s.remainingAmount}"\n`;
      });
    } else if (isSupplier && supplier) {
      csvContent += `RAYAN MEDISTORE - SUPPLIER / DISTRIBUTOR STATEMENT\n`;
      csvContent += `Generated Date: ${nowStr}\n`;
      csvContent += `Company Name: ${supplier.company}\n`;
      csvContent += `Representative: ${supplier.name}\n`;
      csvContent += `Contact: ${supplier.contact || 'N/A'}\n`;
      csvContent += `Address: ${supplier.address || 'N/A'}\n`;
      csvContent += `Total Purchases: ${supplier.totalPurchased || 0} ${currency}\n`;
      csvContent += `Total Paid: ${supplier.totalPaid || 0} ${currency}\n`;
      csvContent += `Balance Owed: ${supplier.balanceOwed || 0} ${currency}\n\n`;
      csvContent += `Company,Representative,Contact Phone,Email,Address,Balance Owed (${currency})\n`;
      csvContent += `"${supplier.company}","${supplier.name}","${supplier.contact}","${supplier.email || 'N/A'}","${supplier.address || 'N/A'}","${supplier.balanceOwed}"\n`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `${isCustomer ? `Customer_Statement_${customer?.name.replace(/\s+/g, '_')}` : `Supplier_Statement_${supplier?.company.replace(/\s+/g, '_')}`}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopySummary = () => {
    let summary = '';
    if (isCustomer && customer) {
      summary = `*${t.appName || 'Rayan MediStore'} - ${t.customersTitle || 'Customer Statement'}*\n` +
        `👤 ${customer.name} (${customer.phone || 'N/A'})\n` +
        `📦 ${t.custColOrders || 'Total Orders'}: ${customer.totalOrders || customerSales.length}\n` +
        `💰 ${t.custTotalPurchases || 'Total Purchases'}: ${formatMoney(customer.totalSpent)}\n` +
        `✅ ${t.custTotalPaid || 'Total Paid'}: ${formatMoney(customer.receivedMoney)}\n` +
        `⚠️ ${t.custPendingDue || 'Outstanding Balance'}: ${formatMoney(customer.pendingMoney)}\n` +
        `🗓️ ${new Date().toLocaleDateString()}`;
    } else if (isSupplier && supplier) {
      summary = `*${t.appName || 'Rayan MediStore'} - ${t.suppliersTitle || 'Supplier Statement'}*\n` +
        `🏢 ${supplier.company} (${supplier.name})\n` +
        `📞 ${supplier.contact}\n` +
        `💰 ${t.supTotalPurchases || 'Total Invoiced'}: ${formatMoney(supplier.totalPurchased || 0)}\n` +
        `✅ ${t.supTotalPaid || 'Total Paid'}: ${formatMoney(supplier.totalPaid || 0)}\n` +
        `⚠️ ${t.supBalanceOwed || 'Balance Owed'}: ${formatMoney(supplier.balanceOwed || 0)}\n` +
        `🗓️ ${new Date().toLocaleDateString()}`;
    }

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      id="statement-export-modal-backdrop"
      className="app-overlay fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="app-popup bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Modal Top Control Bar (Hidden in Print) */}
        <div className="app-popup-header no-print p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-600 text-white shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">
                {isCustomer ? t.customerStatement : t.supplierStatement}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isCustomer ? customer?.name : supplier?.company}
              </p>
            </div>
          </div>

          <div className="statement-actions flex items-center flex-wrap gap-2">
            {/* Generate & Download PDF (Direct file download) */}
            <button
              id="statement-download-pdf-btn"
              type="button"
              onClick={handleExportPDF}
              disabled={isPdfGenerating}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              title="Generate and Download Official PDF"
            >
              <FileDown className="w-4 h-4" />
              <span>{isPdfGenerating ? '…' : 'PDF'}</span>
            </button>

            {/* Print Statement */}
            <button
              id="statement-print-btn"
              type="button"
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 active:bg-black disabled:bg-slate-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer ring-1 ring-slate-800"
              title="Print Account Statement"
            >
              {isPrinting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Printer className="w-4 h-4 text-emerald-400" />
              )}
              <span>{isPrinting ? 'Printing...' : t.printDocument}</span>
            </button>

            {/* Download CSV */}
            <button
              id="statement-download-csv-btn"
              type="button"
              onClick={handleDownloadCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              title="Download CSV"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            {/* Copy Summary */}
            <button
              id="statement-copy-summary-btn"
              type="button"
              onClick={handleCopySummary}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              title="Copy Summary"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <button
              id="statement-close-btn"
              aria-label={t.closeDocument}
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PDF Downloaded Success Toast */}
        {pdfSuccessMessage && (
          <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{pdfSuccessMessage}</span>
            </div>
            <button onClick={() => setPdfSuccessMessage(null)} className="text-white/80 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Printable Statement Document Body */}
        <div
          ref={printRef}
          id="printable-statement-document"
          className="flex-1 overflow-y-auto p-6 sm:p-10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans space-y-6"
        >
          {/* Statement Pharmacy Header */}
          <div className="report-masthead flex flex-wrap items-start justify-between gap-6 pb-6 border-b-2 border-slate-900 dark:border-slate-700">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
                <Pill className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {t.appName || 'Rayan MediStore Pharmacy'}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t.appSubtitle || 'Professional POS & Pharmacy Inventory System'}
                </p>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap gap-x-4">
                  <span>📍 Mandawi Market, Kabul, Afghanistan</span>
                  <span>📞 +93 799 000 111</span>

                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {isCustomer ? 'Customer Account Statement' : 'Supplier Account Statement'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                <strong>Date:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="text-[11px] text-slate-400">
                <strong>Time:</strong> {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Account Profile Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
            {isCustomer && customer && (
              <>
                <div className="space-y-1.5">
                  <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">
                    {t.custColName || 'Customer Details'}
                  </div>
                  <div className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                    <User className="w-4 h-4 text-rose-600" />
                    {customer.name}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {customer.phone || 'No phone recorded'}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {customer.address || 'Kabul, Afghanistan'}
                  </div>
                </div>

                <div className="space-y-1.5 md:border-l md:border-slate-200 dark:md:border-slate-700 md:pl-4">
                  <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">
                    Account Status
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Member Since:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'Active'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Total Orders:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{customer.totalOrders || customerSales.length}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Financial Standing:</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${customer.pendingMoney > 0 ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'}`}>
                      {customer.pendingMoney > 0 ? 'Balance Pending (قرضدار)' : 'Settled / No Dues'}
                    </span>
                  </div>
                </div>
              </>
            )}

            {isSupplier && supplier && (
              <>
                <div className="space-y-1.5">
                  <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">
                    {t.supColCompany || 'Supplier Company'}
                  </div>
                  <div className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    {supplier.company}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {supplier.name} (Representative)
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {supplier.contact}
                  </div>
                </div>

                <div className="space-y-1.5 md:border-l md:border-slate-200 dark:md:border-slate-700 md:pl-4">
                  <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">
                    Vendor Coordinates
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-600 dark:text-slate-300">{supplier.email || 'supplier@pharma.com'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-600 dark:text-slate-300">{supplier.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-500 dark:text-slate-400">Account Status:</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${supplier.balanceOwed > 0 ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'}`}>
                      {supplier.balanceOwed > 0 ? 'Payable Due Pending' : 'Paid in Full'}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 3 Bento Financial Summary Blocks */}
          <div className="report-summary grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {isCustomer && customer && (
              <>
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                    {t.custTotalPurchases || 'Total Invoiced'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {formatMoney(customer.totalSpent)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                    {t.custTotalPaid || 'Total Paid'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-emerald-800 dark:text-emerald-300">
                    {formatMoney(customer.receivedMoney)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-center">
                  <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider block mb-1">
                    {t.custPendingDue || 'Outstanding Balance'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-rose-800 dark:text-rose-300">
                    {formatMoney(customer.pendingMoney)}
                  </div>
                </div>
              </>
            )}

            {isSupplier && supplier && (
              <>
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                    {t.supTotalPurchases || 'Total Purchased'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {formatMoney(supplier.totalPurchased || 0)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                    {t.supTotalPaid || 'Total Paid'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-emerald-800 dark:text-emerald-300">
                    {formatMoney(supplier.totalPaid || 0)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-center">
                  <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider block mb-1">
                    {t.supBalanceOwed || 'Payable Balance Owed'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-indigo-800 dark:text-indigo-300">
                    {formatMoney(supplier.balanceOwed || 0)}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Itemized Transactions Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {isCustomer ? 'Transaction & Invoice History' : 'Supplier Balance Summary'}
            </h4>

            {isCustomer && (
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <table className="statement-history w-full text-xs text-start">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Invoice #</th>
                      <th className="px-3 py-2.5">Items Purchased</th>
                      <th className="px-3 py-2.5 text-right">Total</th>
                      <th className="px-3 py-2.5 text-right">Paid</th>
                      <th className="px-3 py-2.5 text-right">Remaining Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {customerSales.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-slate-400">
                          No transaction history found.
                        </td>
                      </tr>
                    ) : (
                      customerSales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td data-label="Date" className="px-3 py-2.5 whitespace-nowrap text-slate-500 dark:text-slate-400">
                            {new Date(sale.date).toLocaleDateString()}
                          </td>
                          <td data-label="Invoice" className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                            {sale.invoiceNumber}
                          </td>
                          <td data-label="Items" className="px-3 py-2.5 text-slate-600 dark:text-slate-300 max-w-xs break-words">
                            {sale.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                          </td>
                          <td data-label="Total" className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                            {formatMoney(sale.netTotal)}
                          </td>
                          <td data-label="Paid" className="px-3 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                            {formatMoney(sale.amountPaid)}
                          </td>
                          <td data-label="Remaining due" className="px-3 py-2.5 text-right font-bold text-rose-600 dark:text-rose-400">
                            {formatMoney(sale.remainingAmount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {isSupplier && supplier && (
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden p-4 bg-slate-50 dark:bg-slate-800/40 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Supplier Company ID:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{supplier.id}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Total Purchase Value:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatMoney(supplier.totalPurchased || 0)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Total Disbursed Payments:</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{formatMoney(supplier.totalPaid || 0)}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-slate-900 dark:text-white">Current Closing Balance Payable:</span>
                  <span className="font-black text-indigo-700 dark:text-indigo-400 text-sm">{formatMoney(supplier.balanceOwed || 0)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Statement Disclaimer & Signatures */}
          <div className="pt-8 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-8 text-xs text-slate-600 dark:text-slate-400">
            <div className="space-y-8">
              <p className="text-[11px] leading-relaxed">
                This account statement is an official certified financial record issued by <strong>Rayan MediStore Pharmacy</strong>. All medicine dispatches and cash receipts are recorded in accordance with local regulations.
              </p>
              <div className="border-t border-dashed border-slate-400 pt-2 text-center font-bold text-slate-700 dark:text-slate-300">
                Authorized Pharmacist / Manager Stamp & Signature
              </div>
            </div>

            <div className="space-y-8 flex flex-col justify-end">
              <div className="border-t border-dashed border-slate-400 pt-2 text-center font-bold text-slate-700 dark:text-slate-300">
                {isCustomer ? 'Customer Signature' : 'Supplier / Vendor Authorized Signature'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
