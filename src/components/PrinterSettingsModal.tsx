import React, { useState, useEffect } from 'react';
import {
  Printer,
  X,
  Check,
  Usb,
  Bluetooth,
  Sliders,
  Sparkles,
  RotateCcw,
  Store,
  MapPin,
  Phone,
  FileText,
  HelpCircle,
} from 'lucide-react';
import {
  PrinterConfig,
  getStoredPrinterConfig,
  savePrinterConfig,
  DEFAULT_PRINTER_CONFIG,
  connectWebSerialPrinter,
  connectWebBluetoothPrinter,
  printReceiptUniversal,
} from '../utils/printerService';
import { usePharmacy } from '../context/PharmacyContext';
import { SaleTransaction } from '../types';

interface PrinterSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrinterSettingsModal: React.FC<PrinterSettingsModalProps> = ({ isOpen, onClose }) => {
  const { currency } = usePharmacy();
  const [config, setConfig] = useState<PrinterConfig>(getStoredPrinterConfig());
  const [hwStatus, setHwStatus] = useState<string | null>(null);
  const [hwError, setHwError] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfig(getStoredPrinterConfig());
      setHwStatus(null);
      setHwError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    savePrinterConfig(config);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 900);
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_PRINTER_CONFIG);
    savePrinterConfig(DEFAULT_PRINTER_CONFIG);
  };

  const handleConnectUsb = async () => {
    setHwStatus('Searching for USB / COM thermal printer...');
    setHwError(null);
    const res = await connectWebSerialPrinter();
    if (res.success) {
      setHwStatus(`Connected: ${res.portName}`);
      setConfig((prev) => ({ ...prev, printerMode: 'web_serial' }));
    } else {
      setHwStatus(null);
      setHwError(res.error || 'Connection failed');
    }
  };

  const handleConnectBluetooth = async () => {
    setHwStatus('Searching for Bluetooth POS printer...');
    setHwError(null);
    const res = await connectWebBluetoothPrinter();
    if (res.success) {
      setHwStatus(`Connected: ${res.deviceName}`);
      setConfig((prev) => ({ ...prev, printerMode: 'web_bluetooth' }));
    } else {
      setHwStatus(null);
      setHwError(res.error || 'Bluetooth connection failed');
    }
  };

  const handleTestPrint = async () => {
    setIsTesting(true);
    // Create a mock sale for sample receipt testing
    const sampleSale: SaleTransaction = {
      id: 'TEST-001',
      invoiceNumber: 'INV-TEST-001',
      date: new Date().toISOString(),
      customerName: 'Ahmad Wali (Test Customer)',
      customerPhone: '+93 799 123 456',
      items: [
        {
          productId: 'p1',
          productName: 'Amoxicillin 500mg (Cap)',
          unit: 'Pack/10',
          purchasePrice: 120,
          sellPrice: 160,
          quantity: 2,
          total: 320,
          profit: 80,
        },
        {
          productId: 'p2',
          productName: 'Paracetamol 500mg Extra',
          unit: 'Box/20',
          purchasePrice: 45,
          sellPrice: 70,
          quantity: 1,
          total: 70,
          profit: 25,
        },
      ],
      totalSoldPrice: 390,
      discountAmount: 20,
      netTotal: 370,
      amountPaid: 370,
      remainingAmount: 0,
      profit: 105,
      paymentMethod: 'Cash',
      notes: 'Test sample receipt print',
    };

    try {
      await printReceiptUniversal(sampleSale, currency, config);
    } catch (e) {
      console.error('Test print failed:', e);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div
      id="printer-settings-backdrop"
      className="app-overlay fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
    >
      <div
        id="printer-settings-card"
        className="app-popup bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="app-popup-header flex items-center justify-between px-5 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center text-white">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold">POS Thermal Printer & Auto-Print</h2>
              <p className="text-[11px] text-slate-400">Configure receipt printer, auto-print & paper size</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-700">
          {/* AUTO-PRINT TOGGLE BANNER */}
          <div className="bg-gradient-to-r from-rose-50 to-emerald-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                <span>Automatic Receipt Printing on Sale</span>
              </span>
              <p className="text-[11px] text-slate-600">
                Immediately send receipt to connected printer when checkout completes.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.autoPrintOnSale}
                onChange={(e) => setConfig({ ...config, autoPrintOnSale: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {/* PRINTER CONNECTION MODE */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-slate-600" />
              <span>Printer Connection Mode</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setConfig({ ...config, printerMode: 'browser' })}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  config.printerMode === 'browser'
                    ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 ring-1 ring-emerald-600'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Printer className="w-4 h-4 text-emerald-600 mb-1" />
                <div className="font-bold text-[11px]">System Printer</div>
                <div className="text-[10px] text-slate-500">Browser / USB / WiFi</div>
              </button>

              <button
                type="button"
                onClick={handleConnectUsb}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  config.printerMode === 'web_serial'
                    ? 'border-rose-600 bg-rose-50/50 text-rose-950 ring-1 ring-rose-600'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Usb className="w-4 h-4 text-rose-600 mb-1" />
                <div className="font-bold text-[11px]">USB Thermal</div>
                <div className="text-[10px] text-slate-500">Direct ESC/POS</div>
              </button>

              <button
                type="button"
                onClick={handleConnectBluetooth}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  config.printerMode === 'web_bluetooth'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 ring-1 ring-indigo-600'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Bluetooth className="w-4 h-4 text-indigo-600 mb-1" />
                <div className="font-bold text-[11px]">Bluetooth POS</div>
                <div className="text-[10px] text-slate-500">Wireless Thermal</div>
              </button>
            </div>

            {hwStatus && (
              <div className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{hwStatus}</span>
              </div>
            )}
            {hwError && (
              <div className="p-2.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{hwError} (Falling back to high-reliability system printer)</span>
              </div>
            )}
          </div>

          {/* PAPER WIDTH & COPIES */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800">Paper Width</label>
              <select
                value={config.paperWidth}
                onChange={(e) => setConfig({ ...config, paperWidth: e.target.value as '80mm' | '58mm' })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="80mm">80mm (Standard POS Receipt)</option>
                <option value="58mm">58mm (Small Mobile Thermal)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800">Open Cash Drawer</label>
              <select
                value={config.openCashDrawer ? 'yes' : 'no'}
                onChange={(e) => setConfig({ ...config, openCashDrawer: e.target.value === 'yes' })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="no">Disabled</option>
                <option value="yes">Pulse Drawer Kick On Print</option>
              </select>
            </div>
          </div>

          {/* SHOP HEADER & CUSTOM RECEIPT TEXT */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-slate-600" />
              <span>Pharmacy Receipt Header Info</span>
            </label>

            <div className="space-y-2">
              <div>
                <label className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <Store className="w-3 h-3" /> Shop / Pharmacy Name:
                </label>
                <input
                  type="text"
                  value={config.shopName}
                  onChange={(e) => setConfig({ ...config, shopName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <MapPin className="w-3 h-3" /> Address:
                </label>
                <input
                  type="text"
                  value={config.shopAddress}
                  onChange={(e) => setConfig({ ...config, shopAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <Phone className="w-3 h-3" /> Phone Numbers:
                </label>
                <input
                  type="text"
                  value={config.shopPhone}
                  onChange={(e) => setConfig({ ...config, shopPhone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <FileText className="w-3 h-3" /> Return Policy / Receipt Footer:
                </label>
                <input
                  type="text"
                  value={config.footerNote}
                  onChange={(e) => setConfig({ ...config, footerNote: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              title="Reset to defaults"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleTestPrint}
              disabled={isTesting}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isTesting ? 'Sending...' : 'Test Print Receipt'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              {saveSuccess ? <Check className="w-4 h-4" /> : null}
              <span>{saveSuccess ? 'Saved!' : 'Save Settings'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
