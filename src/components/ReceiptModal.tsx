import { hasNamedCustomer } from '../utils/customerSales';
import { paymentLabel, localeFor, catalogLabel } from '../translations/format';
import { currencyOf, money } from '../utils/money';
import React, { useState } from 'react';
import { X, Printer, CheckCircle2, FileDown, Check, Settings2 } from 'lucide-react';
import { RmsBrand } from './RmsBrand';
import { SaleTransaction } from '../types';
import { usePharmacy } from '../context/PharmacyContext';
import { printReceiptUniversal, getStoredPrinterConfig, receiptPrinterConfig, RECEIPT_WEBSITE } from '../utils/printerService';
import type { PrinterConfig } from '../utils/printerService';
import { PrinterSettingsModal } from './PrinterSettingsModal';

interface ReceiptModalProps {
  sale: SaleTransaction | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ sale, onClose }) => {
  const { t, language, sync } = usePharmacy();
  const currency = sale ? currencyOf(sale) : 'AFN';
  const formatMoney = (amount: number) => money(amount, currency);
  const [pdfHint, setPdfHint] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printError, setPrintError] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);
  const [showPrinterSettings, setShowPrinterSettings] = useState(false);
  const [paperOverride, setPaperOverride] = useState<PrinterConfig['paperWidth']>();

  const shopDetails = sync.records.shopDetails;
  const printerConfig = receiptPrinterConfig(getStoredPrinterConfig(), language, shopDetails);
  const paperWidth = paperOverride ?? printerConfig.paperWidth;

  if (!sale) return null;

  const handlePrint = async (asPdf = false) => {
    setPdfHint(asPdf);
    setPrintError(false);
    setIsPrinting(true);
    try {
      const res = await printReceiptUniversal(sale, currency, {
        paperWidth,
        ...(asPdf ? { printerMode: 'browser' } : {}),
      }, language, shopDetails);
      if (res.success) {
        setPrintSuccess(true);
        setTimeout(() => setPrintSuccess(false), 2500);
      } else setPrintError(true);
    } catch (e) {
      console.error('Print trigger failed:', e);
      setPrintError(true);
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
              <span className="text-xs font-bold uppercase tracking-wider">{t.receiptTitle}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Printer Hardware & Config Settings */}
              <button
                type="button"
                onClick={() => setShowPrinterSettings(true)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                title={t.printerTitle}
              >
                <Settings2 className="w-4 h-4" />
              </button>

              {/* Download PDF */}
              <button
                type="button"
                onClick={() => handlePrint(true)}
                disabled={isPrinting}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title={t.receiptExport} aria-label={t.receiptExport}
              >
                <FileDown className="h-4 w-4" />
                <span>PDF</span>
              </button>

              {/* Direct Print Button */}
              <button
                type="button"
                onClick={() => handlePrint()}
                disabled={isPrinting}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {printSuccess ? <Check className="w-3.5 h-3.5 text-white" /> : <Printer className="w-3.5 h-3.5" />}
                <span>{printSuccess ? t.printedStatus : isPrinting ? t.printingStatus : t.receiptPrint}</span>
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose} aria-label={t.closeDocument}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <label className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2 text-xs font-bold print:hidden">
            <span>{t.printerWidth}</span>
            <select value={paperWidth} onChange={event => setPaperOverride(event.target.value as PrinterConfig['paperWidth'])}
              className="min-h-10 max-w-full rounded-lg border border-slate-300 bg-white px-2" disabled={isPrinting}>
              <option value="80mm">{t.printerStandard}</option>
              <option value="A4">{t.printerA4}</option>
              <option value="58mm">{t.printerSmall}</option>
            </select>
          </label>

          {/* PRINT SUCCESS BANNER */}
          {printError && <p role="alert" className="px-4 py-2 text-xs text-rose-700">{t.printFailed}</p>}
          {pdfHint && !printError && <p role="status" className="px-4 py-2 text-xs">{t.pdfPrintHint}</p>}
          {printSuccess && !pdfHint && (
            <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{t.receiptSent}</span>
              </div>
            </div>
          )}

          {/* PRINTABLE RECEIPT CONTENT */}
          <div id="printable-receipt-content" className="p-4 sm:p-6 text-slate-900 text-xs font-sans space-y-4 overflow-y-auto">
            {/* Pharmacy Header */}
            <div className="report-masthead text-center pb-4">
              <div className="mb-2"><RmsBrand /></div>
              <h2 className="text-base font-bold tracking-tight font-sans text-slate-900">
                {printerConfig.shopName}
              </h2>
              <p className="text-[11px] text-slate-500 font-sans">
                <strong>{t.receiptPharmacyAddress}:</strong> {printerConfig.shopAddress}
              </p>
              <p className="text-[11px] text-slate-600 font-sans">
                <strong>{t.receiptPhone}</strong> <bdi dir="ltr">{printerConfig.shopPhone}</bdi>
              </p>
            </div>

          {/* Invoice & Customer Info */}
          <div className="grid grid-cols-2 gap-2 text-[11px] pb-3 border-b border-dashed border-slate-300">
            <div>
              <span className="text-slate-400">{t.receiptInvoice}</span>{' '}
              <strong className="text-slate-800">{sale.invoiceNumber}</strong>
            </div>
            <div className="text-right">
              <span className="text-slate-400">{t.expColDate}:</span>{' '}
              <span>{new Date(sale.date).toLocaleString(localeFor(language))}</span>
            </div>
            {hasNamedCustomer(sale) && (<div>
              <span className="text-slate-400">{t.custColName}:</span>{' '}
              <strong className="text-slate-800">{sale.customerName}</strong>
            </div>)}
            {hasNamedCustomer(sale) && sale.customerPhone && !['-', 'N/A'].includes(sale.customerPhone) && (<div className="text-right">
              <span className="text-slate-400">{t.custColPhone}:</span>{' '}
              <span>{sale.customerPhone}</span>
            </div>)}
          </div>

          {/* Items Table */}
          <div>
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1">{t.posItem}</th>
                  <th className="py-1 text-center">{t.posQty}</th>
                  <th className="py-1 text-right">{t.posPrice}</th>
                  <th className="py-1 text-right">{t.posSubtotal}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sale.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 font-medium break-words">
                      {it.productName}
                      <span className="text-[10px] text-slate-400 block">{catalogLabel(it.unit, language)}</span>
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
              <span>{t.posSubtotal}:</span>
              <span>{formatMoney(sale.totalSoldPrice)}</span>
            </div>
            {sale.discountAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>{t.posDiscount}:</span>
                <span>-{formatMoney(sale.discountAmount)}</span>
              </div>
            )}
            <div className="receipt-net flex justify-between text-sm font-bold">
              <span>{t.posNetTotal}:</span>
              <span>{formatMoney(sale.netTotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold pt-1">
              <span>{t.posAmountPaid} ({paymentLabel(sale.paymentMethod, language)}):</span>
              <span>{formatMoney(sale.amountPaid)}</span>
            </div>
            {sale.remainingAmount > 0 ? (
              <div className="flex justify-between text-rose-700 font-bold bg-rose-50 px-2 py-1 rounded">
                <span>{t.posRemainingDue}:</span>
                <span>{formatMoney(sale.remainingAmount)}</span>
              </div>
            ) : (
              <div className="flex justify-between text-emerald-700 text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded">
                <span>{t.accountStatus}:</span>
                <span>{t.clearedLabel}</span>
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="text-center pt-3 border-t border-dashed border-slate-300 text-[10px] text-slate-400 font-sans">
            <p>{t.receiptThankYou}</p>
            <p>{printerConfig.footerNote}</p>
            <p dir="ltr" className="mt-1.5 font-semibold text-slate-600">{RECEIPT_WEBSITE}</p>
          </div>
        </div>

        {/* Modal Bottom Close */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-right print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.receiptClose}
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
