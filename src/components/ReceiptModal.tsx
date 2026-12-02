import { currencyOf, money } from '../utils/money';
import React, { useState } from 'react';
import { X, Printer, CheckCircle2, Pill, FileDown, Check, Settings2 } from 'lucide-react';
import { SaleTransaction } from '../types';
import { usePharmacy } from '../context/PharmacyContext';
import { generateSaleReceiptPDF } from '../utils/pdfGenerator';
import { printReceiptUniversal, getStoredPrinterConfig } from '../utils/printerService';
import { PrinterSettingsModal } from './PrinterSettingsModal';

interface ReceiptModalProps {
  sale: SaleTransaction | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ sale, onClose }) => {
  const { t } = usePharmacy();
  const currency = currencyOf(sale);
  const formatMoney = (amount: number) => money(amount, currency);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);
  const [showPrinterSettings, setShowPrinterSettings] = useState(false);

  const printerConfig = getStoredPrinterConfig();

  if (!sale) return null;

  const handleExportPDF = () => {
    setIsPdfGenerating(true);
    try {
      generateSaleReceiptPDF(sale, currency);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (e) {
      console.error('PDF error:', e);
      handlePrint();
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const res = await printReceiptUniversal(sale, currency);
      if (res.success) {
        setPrintSuccess(true);
        setTimeout(() => setPrintSuccess(false), 2500);
      }
    } catch (e) {
      console.error('Print trigger failed:', e);
      // Fallback
      window.print();
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <>
      <div
        id="receipt-modal-backdrop"
        className="app-overlay fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
      >
        <div
          id="receipt-modal-card"
          className="app-popup bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Modal Top Actions (Hidden in Print) */}
          <div className="app-popup-header flex items-center justify-between px-4 sm:px-5 py-3.5 bg-slate-900 text-white print:hidden shrink-0">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider">{t.rcptSaleReceipt || 'Sale Receipt'}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Printer Hardware & Config Settings */}
              <button
                type="button"
                onClick={() => setShowPrinterSettings(true)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                title="Printer Setup & Hardware Connection"
              >
                <Settings2 className="w-4 h-4" />
              </button>

              {/* Download PDF */}
              <button
                type="button"
                onClick={handleExportPDF}
                disabled={isPdfGenerating}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title="Download PDF Receipt"
              >
                {downloaded ? <Check className="w-3.5 h-3.5" /> : <FileDown className="w-3.5 h-3.5" />}
                <span>{downloaded ? 'Saved!' : 'PDF'}</span>
              </button>

              {/* Direct Print Button */}
              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {printSuccess ? <Check className="w-3.5 h-3.5 text-white" /> : <Printer className="w-3.5 h-3.5" />}
                <span>{printSuccess ? 'Printed!' : isPrinting ? 'Printing...' : t.rcptPrint || 'Print'}</span>
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* PRINT SUCCESS BANNER */}
          {printSuccess && (
            <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Receipt sent to thermal/system printer successfully!</span>
              </div>
            </div>
          )}

          {/* PRINTABLE RECEIPT CONTENT */}
          <div id="printable-receipt-content" className="p-4 sm:p-6 text-slate-900 text-xs font-sans space-y-4 overflow-y-auto">
            {/* Pharmacy Header */}
            <div className="report-masthead text-center pb-4">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-teal-800 text-white mb-1.5">
                <Pill className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold tracking-tight font-sans text-slate-900">
                {printerConfig.shopName || t.rcptPharmacyName || 'RAYAN MEDISTORE'}
              </h2>
              <p className="text-[11px] text-slate-500 font-sans">
                {printerConfig.shopAddress || t.rcptPharmacySubtitle || 'Licensed Pharmacy & Prescription Dispensary'}
              </p>
              <p className="text-[10px] text-slate-400 font-sans">
                Tel: {printerConfig.shopPhone || '+93 70 123 4567'}
              </p>
            </div>

          {/* Invoice & Customer Info */}
          <div className="grid grid-cols-2 gap-2 text-[11px] pb-3 border-b border-dashed border-slate-300">
            <div>
              <span className="text-slate-400">{t.rcptInvoice || 'Invoice'}:</span>{' '}
              <strong className="text-slate-800">{sale.invoiceNumber}</strong>
            </div>
            <div className="text-right">
              <span className="text-slate-400">{t.expColDate || 'Date'}:</span>{' '}
              <span>{new Date(sale.date).toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-400">{t.custColName || 'Customer'}:</span>{' '}
              <strong className="text-slate-800">{sale.customerName}</strong>
            </div>
            <div className="text-right">
              <span className="text-slate-400">{t.custColPhone || 'Phone'}:</span>{' '}
              <span>{sale.customerPhone}</span>
            </div>
          </div>

          {/* Items Table */}
          <div>
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1">{t.posItem || 'Item'}</th>
                  <th className="py-1 text-center">{t.posQty || 'Qty'}</th>
                  <th className="py-1 text-right">{t.posPrice || 'Price'}</th>
                  <th className="py-1 text-right">{t.posSubtotal || 'Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sale.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 font-medium break-words">
                      {it.productName}
                      <span className="text-[10px] text-slate-400 block">{it.unit}</span>
                    </td>
                    <td className="py-1.5 text-center">{it.quantity}</td>
                    <td className="py-1.5 text-right">{it.sellPrice}</td>
                    <td className="py-1.5 text-right font-semibold">{it.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Totals */}
          <div className="border-t border-dashed border-slate-300 pt-3 space-y-1 text-[11px]">
            <div className="flex justify-between text-slate-600">
              <span>{t.posSubtotal || 'Subtotal'}:</span>
              <span>{formatMoney(sale.totalSoldPrice)}</span>
            </div>
            {sale.discountAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>{t.posDiscount || 'Discount'}:</span>
                <span>-{formatMoney(sale.discountAmount)}</span>
              </div>
            )}
            <div className="receipt-net flex justify-between text-sm font-bold">
              <span>{t.posNetPayable || 'Net Total'}:</span>
              <span>{formatMoney(sale.netTotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold pt-1">
              <span>{t.posPaid || 'Amount Paid'} ({sale.paymentMethod}):</span>
              <span>{formatMoney(sale.amountPaid)}</span>
            </div>
            {sale.remainingAmount > 0 ? (
              <div className="flex justify-between text-rose-700 font-bold bg-rose-50 px-2 py-1 rounded">
                <span>{t.posRemainingBalance || 'Remaining Due / Credit'}:</span>
                <span>{formatMoney(sale.remainingAmount)}</span>
              </div>
            ) : (
              <div className="flex justify-between text-emerald-700 text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded">
                <span>{t.supPaidInFull || 'Payment Status'}:</span>
                <span>{t.supPaidInFull || 'Fully Settled'}</span>
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="text-center pt-3 border-t border-dashed border-slate-300 text-[10px] text-slate-400 font-sans">
            <p>{t.rcptThankYou || 'Thank you for choosing MediStore Pharmacy!'}</p>
            <p>{t.rcptPolicy || "Medicines once sold cannot be returned without original receipt & doctor's note."}</p>
          </div>
        </div>

        {/* Modal Bottom Close */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-right print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.rcptClose || 'Close Receipt'}
          </button>
        </div>
      </div>
    </div>

    <PrinterSettingsModal
      isOpen={showPrinterSettings}
      onClose={() => setShowPrinterSettings(false)}
    />
  </>
  );
};
