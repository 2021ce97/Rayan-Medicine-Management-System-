// Thermal POS Receipt Printer Service
// Supports:
// 1. Isolated High-Reliability IFrame / Popup Printing (Works in all browsers & iframes)
// 2. Direct Hardware ESC/POS Printing via Web Serial (USB/COM) and Web Bluetooth
// 3. Auto-Print on Sale Completion & Test Print

import { SaleTransaction } from '../types';

export interface PrinterConfig {
  autoPrintOnSale: boolean;
  paperWidth: '80mm' | '58mm';
  printerMode: 'browser' | 'web_serial' | 'web_bluetooth';
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  footerNote: string;
  openCashDrawer: boolean;
  numCopies: number;
}

export const DEFAULT_PRINTER_CONFIG: PrinterConfig = {
  autoPrintOnSale: true,
  paperWidth: '80mm',
  printerMode: 'browser',
  shopName: 'RAYAN MEDISTORE',
  shopAddress: 'Mandawi Market, Main Hospital Road, Kabul',
  shopPhone: '+93 799 000 111 / +93 700 123 456',
  footerNote: 'Medicines cannot be returned without original receipt. Get well soon!',
  openCashDrawer: false,
  numCopies: 1,
};

const CONFIG_STORAGE_KEY = 'rayan_medistore_printer_config';

export const getStoredPrinterConfig = (): PrinterConfig => {
  try {
    const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_PRINTER_CONFIG, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Error loading printer config:', e);
  }
  return DEFAULT_PRINTER_CONFIG;
};

export const savePrinterConfig = (config: PrinterConfig): void => {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Error saving printer config:', e);
  }
};

// Global active hardware connection ports
let activeSerialPort: any = null;
let activeBluetoothCharacteristic: any = null;

/**
 * Connect to Thermal Printer via Web Serial (USB / COM Port)
 */
export const connectWebSerialPrinter = async (): Promise<{ success: boolean; portName?: string; error?: string }> => {
  if (!('serial' in navigator)) {
    return {
      success: false,
      error: 'Web Serial API is not supported in this browser. Please use Chrome, Edge, or Opera on desktop.',
    };
  }

  try {
    const serialNav = (navigator as any).serial;
    const port = await serialNav.requestPort();
    await port.open({ baudRate: 9600 });
    activeSerialPort = port;
    return { success: true, portName: 'USB / Serial Thermal Printer' };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to open Serial Port' };
  }
};

/**
 * Connect to Thermal Printer via Web Bluetooth
 */
export const connectWebBluetoothPrinter = async (): Promise<{ success: boolean; deviceName?: string; error?: string }> => {
  if (!('bluetooth' in navigator)) {
    return {
      success: false,
      error: 'Web Bluetooth API is not supported in this browser. Please use Chrome or Edge.',
    };
  }

  try {
    const bt = (navigator as any).bluetooth;
    const device = await bt.requestDevice({
      filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }],
      optionalServices: ['e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455'],
    });

    const server = await device.gatt?.connect();
    // Search common POS printer characteristics
    const service = await server?.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
    const characteristic = await service?.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
    activeBluetoothCharacteristic = characteristic;

    return { success: true, deviceName: device.name || 'Bluetooth POS Printer' };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Bluetooth connection failed or cancelled' };
  }
};

/**
 * Generate ESC/POS Binary Buffer for direct thermal printers
 */
export const buildEscPosBuffer = (sale: SaleTransaction, config: PrinterConfig, currency: string): Uint8Array => {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];

  const addBytes = (bytes: number[]) => {
    chunks.push(new Uint8Array(bytes));
  };

  const addText = (text: string) => {
    chunks.push(encoder.encode(text));
  };

  const colWidth = config.paperWidth === '58mm' ? 32 : 42;

  // 1. Initialize Printer
  addBytes([0x1b, 0x40]);

  // Cash drawer kick (if enabled)
  if (config.openCashDrawer) {
    addBytes([0x1b, 0x70, 0x00, 0x19, 0xfa]);
  }

  // 2. Header (Center align + Double height)
  addBytes([0x1b, 0x61, 0x01]); // Center
  addBytes([0x1b, 0x21, 0x20]); // Double height
  addText(`${config.shopName}\n`);
  addBytes([0x1b, 0x21, 0x00]); // Normal
  addText(`${config.shopAddress}\n`);
  addText(`Tel: ${config.shopPhone}\n`);
  addText('----------------------------------------\n');

  // 3. Invoice & Date (Left align)
  addBytes([0x1b, 0x61, 0x00]); // Left
  addText(`Invoice: ${sale.invoiceNumber}\n`);
  addText(`Date:    ${new Date(sale.date).toLocaleString()}\n`);
  addText(`Customer: ${sale.customerName}\n`);
  if (sale.customerPhone && sale.customerPhone !== '-') {
    addText(`Phone:   ${sale.customerPhone}\n`);
  }
  addText('----------------------------------------\n');

  // 4. Items Table
  addText('Item                 Qty    Price   Total\n');
  addText('----------------------------------------\n');

  sale.items.forEach((item) => {
    const name = item.productName.slice(0, 18).padEnd(19);
    const qty = String(item.quantity).padStart(3);
    const price = String(item.sellPrice).padStart(7);
    const total = String(item.total).padStart(8);
    addText(`${name} ${qty} ${price} ${total}\n`);
  });

  addText('----------------------------------------\n');

  // 5. Financials (Right aligned values)
  addText(`Subtotal:                     ${sale.totalSoldPrice} ${currency}\n`);
  if (sale.discountAmount > 0) {
    addText(`Discount:                    -${sale.discountAmount} ${currency}\n`);
  }
  addBytes([0x1b, 0x45, 0x01]); // Bold ON
  addText(`NET TOTAL:                    ${sale.netTotal} ${currency}\n`);
  addBytes([0x1b, 0x45, 0x00]); // Bold OFF
  addText(`Paid (${sale.paymentMethod}):             ${sale.amountPaid} ${currency}\n`);
  if (sale.remainingAmount > 0) {
    addBytes([0x1b, 0x45, 0x01]);
    addText(`DUE BALANCE:                  ${sale.remainingAmount} ${currency}\n`);
    addBytes([0x1b, 0x45, 0x00]);
  } else {
    addText(`Status:                       PAID IN FULL\n`);
  }

  // 6. Footer (Center)
  addBytes([0x1b, 0x61, 0x01]); // Center
  addText('========================================\n');
  addText(`${config.footerNote}\n`);
  addText('*** THANK YOU FOR YOUR VISIT ***\n\n\n');

  // 7. Paper Cut Command (Full Cut)
  addBytes([0x1d, 0x56, 0x41, 0x03]);

  // Combine chunks
  const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }

  return result;
};

/**
 * Send raw binary to connected hardware printer
 */
export const printToHardwarePrinter = async (
  sale: SaleTransaction,
  config: PrinterConfig,
  currency: string
): Promise<boolean> => {
  const buffer = buildEscPosBuffer(sale, config, currency);

  if (config.printerMode === 'web_serial' && activeSerialPort?.writable) {
    try {
      const writer = activeSerialPort.writable.getWriter();
      await writer.write(buffer);
      writer.releaseLock();
      return true;
    } catch (e) {
      console.error('Serial write error:', e);
    }
  }

  if (config.printerMode === 'web_bluetooth' && activeBluetoothCharacteristic) {
    try {
      // Send in chunks of 512 bytes for bluetooth MTU limits
      const chunkSize = 512;
      for (let i = 0; i < buffer.length; i += chunkSize) {
        const chunk = buffer.slice(i, i + chunkSize);
        await activeBluetoothCharacteristic.writeValue(chunk);
      }
      return true;
    } catch (e) {
      console.error('Bluetooth write error:', e);
    }
  }

  return false;
};

/**
 * Generate standard HTML for thermal receipt
 */
export const buildReceiptHtml = (
  sale: SaleTransaction,
  config: PrinterConfig,
  currency: string
): string => {
  const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const widthClass = config.paperWidth === '58mm' ? 'width: 58mm;' : 'width: 80mm;';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Receipt - ${escapeText(sale.invoiceNumber)}</title>
        <style>
          @page {
            size: auto;
            margin: 0mm;
          }
          @media print {
            body {
              margin: 0;
              padding: 6px;
            }
            .no-print {
              display: none;
            }
          }
          body {
            font-family: Arial, sans-serif;
            font-variant-numeric: tabular-nums;
            font-size: 12px;
            line-height: 1.35;
            color: #000000;
            background: #ffffff;
            margin: 0 auto;
            padding: 8px;
            box-sizing: border-box;
            ${widthClass}
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .text-left { text-align: left; }
          .font-bold { font-weight: bold; }
          .title { color: #143550; border-bottom: 2px solid #17634f; padding-bottom: 4px; font-size: 15px; font-weight: 900; margin-bottom: 2px; }
          .subtitle { font-size: 11px; margin-bottom: 2px; color: #333; }
          .contact { font-size: 10px; margin-bottom: 6px; }
          .divider { border-top: 1px dashed #000; margin: 6px 0; }
          .double-divider { border-top: 2px solid #000; margin: 6px 0; }
          .meta-table, .items-table, .totals-table {
            width: 100%;
            border-collapse: collapse;
          }
          .meta-table td {
            font-size: 11px;
            padding: 1.5px 0;
          }
          .items-table tr { break-inside: avoid; }
          td { overflow-wrap: anywhere; }
          .totals-table { break-inside: avoid; }
          .items-table th {
            border-bottom: 1px dashed #000;
            font-size: 11px;
            padding: 3px 0;
          }
          .items-table td {
            font-size: 11px;
            padding: 3px 0;
            vertical-align: top;
          }
          .totals-table td {
            font-size: 11.5px;
            padding: 2px 0;
          }
          .grand-total {
            font-size: 14px;
            font-weight: bold;
          }
          .footer {
            font-size: 10px;
            text-align: center;
            margin-top: 10px;
            color: #333;
          }
        </style>
      </head>
      <body>
        <div class="text-center">
          <div class="title">${escapeText(config.shopName)}</div>
          <div class="subtitle">${escapeText(config.shopAddress)}</div>
          <div class="contact">Tel: ${escapeText(config.shopPhone)}</div>
        </div>

        <div class="divider"></div>

        <table class="meta-table">
          <tr>
            <td><strong>Invoice:</strong> ${escapeText(sale.invoiceNumber)}</td>
            <td class="text-right">${new Date(sale.date).toLocaleDateString()} ${new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
          </tr>
          <tr>
            <td colspan="2"><strong>Customer:</strong> ${escapeText(sale.customerName)}</td>
          </tr>
          ${
            sale.customerPhone && sale.customerPhone !== '-'
              ? `<tr><td colspan="2"><strong>Phone:</strong> ${escapeText(sale.customerPhone)}</td></tr>`
              : ''
          }
        </table>

        <div class="divider"></div>

        <table class="items-table">
          <thead>
            <tr>
              <th class="text-left">Item</th>
              <th class="text-center">Qty</th>
              <th class="text-right">Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items
              .map(
                (item) => `
              <tr>
                <td class="text-left">
                  <strong>${escapeText(item.productName)}</strong>
                  <div style="font-size: 9.5px; color: #444;">${escapeText(item.unit)}</div>
                </td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">${item.sellPrice.toLocaleString()}</td>
                <td class="text-right"><strong>${item.total.toLocaleString()}</strong></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="divider"></div>

        <table class="totals-table">
          <tr>
            <td>Subtotal:</td>
            <td class="text-right">${sale.totalSoldPrice.toLocaleString()} ${escapeText(currency)}</td>
          </tr>
          ${
            sale.discountAmount > 0
              ? `<tr>
                  <td>Discount:</td>
                  <td class="text-right">-${sale.discountAmount.toLocaleString()} ${escapeText(currency)}</td>
                </tr>`
              : ''
          }
          <tr class="grand-total">
            <td style="padding-top: 4px;">NET TOTAL:</td>
            <td class="text-right" style="padding-top: 4px;">${sale.netTotal.toLocaleString()} ${escapeText(currency)}</td>
          </tr>
          <tr>
            <td style="padding-top: 3px;">Paid (${escapeText(sale.paymentMethod)}):</td>
            <td class="text-right" style="padding-top: 3px;">${sale.amountPaid.toLocaleString()} ${escapeText(currency)}</td>
          </tr>
          ${
            sale.remainingAmount > 0
              ? `<tr style="font-weight: bold; color: #000;">
                  <td>Remaining Due:</td>
                  <td class="text-right">${sale.remainingAmount.toLocaleString()} ${escapeText(currency)}</td>
                </tr>`
              : `<tr>
                  <td>Status:</td>
                  <td class="text-right font-bold">PAID IN FULL</td>
                </tr>`
          }
        </table>

        <div class="double-divider"></div>

        <div class="footer">
          <div>${escapeText(config.footerNote)}</div>
          <div style="margin-top: 4px; font-weight: bold;">THANK YOU FOR YOUR PATRONAGE!</div>
        </div>
      </body>
    </html>
  `;
};

/**
 * Universal Print Routine - executes reliably in sandboxed iframes & direct windows
 */
export const printReceiptUniversal = async (
  sale: SaleTransaction,
  currency: string,
  customConfig?: Partial<PrinterConfig>
): Promise<{ success: boolean; mode: string; error?: string }> => {
  const config: PrinterConfig = { ...getStoredPrinterConfig(), ...customConfig };

  // 1. If direct hardware mode is configured and connected, try direct thermal ESC/POS
  if (config.printerMode === 'web_serial' || config.printerMode === 'web_bluetooth') {
    const hwSuccess = await printToHardwarePrinter(sale, config, currency);
    if (hwSuccess) {
      return { success: true, mode: config.printerMode };
    }
  }

  // 2. High-reliability isolated hidden iframe print
  try {
    const htmlContent = buildReceiptHtml(sale, config, currency);

    // Remove any previously created print iframe
    const existingIframe = document.getElementById('rayan-pos-print-iframe');
    if (existingIframe) {
      existingIframe.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'rayan-pos-print-iframe';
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
    if (!doc) {
      throw new Error('Unable to access print frame document');
    }

    doc.open();
    doc.write(htmlContent);
    doc.close();

    // Allow CSS and fonts to load, then trigger print
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (err) {
        console.warn('Iframe print failed, falling back to popup window:', err);
        fallbackPopupWindowPrint(htmlContent);
      }
    }, 250);

    return { success: true, mode: 'browser' };
  } catch (err: any) {
    console.error('Universal print error:', err);
    // Fallback directly to window.print
    try {
      window.print();
      return { success: true, mode: 'window.print' };
    } catch (e: any) {
      return { success: false, mode: 'failed', error: e?.message };
    }
  }
};

/**
 * Fallback popup window if iframe is blocked
 */
const fallbackPopupWindowPrint = (html: string) => {
  try {
    const printWindow = window.open('', '_blank', 'width=380,height=600');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 300);
    } else {
      window.print();
    }
  } catch (e) {
    window.print();
  }
};
