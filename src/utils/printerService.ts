import { hasNamedCustomer } from './customerSales';
import receiptLogo from '../assets/rayan-receipt-logo.jpg?inline';
import { translations } from '../translations';
import { localeFor, paymentLabel, catalogLabel } from '../translations/format';
// Thermal POS Receipt Printer Service
// Supports:
// 1. Isolated High-Reliability IFrame / Popup Printing (Works in all browsers & iframes)
// 2. Direct Hardware ESC/POS Printing via Web Serial (USB/COM) and Web Bluetooth
// 3. Auto-Print on Sale Completion & Test Print

import { Language, SaleTransaction, ShopDetails } from '../types';

export interface PrinterConfig extends ShopDetails {
  autoPrintOnSale: boolean;
  paperWidth: '80mm' | '58mm' | 'A4';
  printerMode: 'browser' | 'web_serial' | 'web_bluetooth';
  footerNote: string;
  openCashDrawer: boolean;
  numCopies: number;
}

export const RECEIPT_WEBSITE = 'rayan-tech-solution.tech';
export { receiptLogo };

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

export function localizePrinterConfig(config: PrinterConfig, language: Language): PrinterConfig {
  const t = translations[language];
  const name = config.shopName?.trim();
  const address = config.shopAddress?.trim();
  return {
    ...config,
    shopName: !name || name === DEFAULT_PRINTER_CONFIG.shopName ? t.receiptPharmacyName : name,
    shopAddress: !address || address === DEFAULT_PRINTER_CONFIG.shopAddress ? t.officeAddress : address,
    shopPhone: config.shopPhone?.trim() || DEFAULT_PRINTER_CONFIG.shopPhone,
    footerNote: config.footerNote === DEFAULT_PRINTER_CONFIG.footerNote ? t.receiptPolicy : config.footerNote,
  };
}

export function receiptPrinterConfig(config: PrinterConfig, language: Language, shopDetails?: ShopDetails): PrinterConfig {
  const defaults = localizePrinterConfig(DEFAULT_PRINTER_CONFIG, language);
  const { shopName, shopAddress, shopPhone } = shopDetails ?? defaults;
  return { ...localizePrinterConfig(config, language), shopName, shopAddress, shopPhone };
}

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

export const savePrinterConfig = (config: PrinterConfig): boolean => {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch (e) {
    console.error('Error saving printer config:', e);
    return false;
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
export const buildEscPosBuffer = (sale: SaleTransaction, config: PrinterConfig, currency: string, logo?: Uint8Array): Uint8Array => {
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
  if (logo) {
    chunks.push(logo);
    addText('\n');
  }
  addBytes([0x1b, 0x45, 0x01]);
  addText('RMS\n');
  addBytes([0x1b, 0x45, 0x00]);
  addBytes([0x1b, 0x21, 0x20]); // Double height
  addText(`${config.shopName}\n`);
  addBytes([0x1b, 0x21, 0x00]); // Normal
  addText(`Address: ${config.shopAddress}\n`);
  addText(`Tel: ${config.shopPhone}\n`);
  addText('----------------------------------------\n');

  // 3. Invoice & Date (Left align)
  addBytes([0x1b, 0x61, 0x00]); // Left
  addText(`Invoice: ${sale.invoiceNumber}\n`);
  addText(`Date:    ${new Date(sale.date).toLocaleString()}\n`);
  if (hasNamedCustomer(sale)) addText(`Customer: ${sale.customerName}\n`);
  if (hasNamedCustomer(sale) && sale.customerPhone && !['-', 'N/A'].includes(sale.customerPhone)) {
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
  addText(`*** THANK YOU FOR YOUR VISIT ***\n${RECEIPT_WEBSITE}\n\n\n`);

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
async function loadThermalLogo() {
  const image = new Image();
  image.src = receiptLogo;
  await image.decode();
  const size = 112;
  const bytesPerRow = size / 8;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Cannot render the receipt logo');
  ctx.drawImage(image, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  // GS v 0 prints a one-bit image. Dark cobalt becomes black on thermal paper.
  const raster = new Uint8Array(8 + bytesPerRow * size);
  raster.set([0x1d, 0x76, 0x30, 0, bytesPerRow, 0, size, 0]);
  for (let pixel = 0; pixel < size * size; pixel++) {
    const rgba = pixel * 4;
    if (data[rgba] * .299 + data[rgba + 1] * .587 + data[rgba + 2] * .114 < 145) {
      raster[8 + (pixel >> 3)] |= 0x80 >> (pixel % 8);
    }
  }
  return raster;
}

export const printToHardwarePrinter = async (
  sale: SaleTransaction,
  config: PrinterConfig,
  currency: string,
  shopDetails?: ShopDetails,
): Promise<boolean> => {
  if (!(activeSerialPort?.writable || activeBluetoothCharacteristic)) return false;
  let buffer: Uint8Array;
  try {
    buffer = buildEscPosBuffer(sale, receiptPrinterConfig(config, 'en', shopDetails), currency, await loadThermalLogo());
  } catch (error) {
    console.warn('Thermal logo unavailable, using system printing:', error);
    return false;
  }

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
  currency: string,
  language: Language = 'en',
  shopDetails?: ShopDetails,
): string => {
  const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const t = translations[language];
  const localized = receiptPrinterConfig(config, language, shopDetails);
  const isA4 = config.paperWidth === 'A4';
  const contentWidth = isA4 ? '100%' : config.paperWidth === '58mm' ? '58mm' : '80mm';

  return `
    <!DOCTYPE html>
    <html lang="${language}" dir="${language === 'en' ? 'ltr' : 'rtl'}">
      <head>
        <meta charset="utf-8" />
        <title>${t.receiptTitle} - ${escapeText(sale.invoiceNumber)}</title>
        <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&amp;display=swap" rel="stylesheet" />
        <style>
          @page {
            size: ${isA4 ? 'A4 portrait' : 'auto'};
            margin: ${isA4 ? '14mm' : '0'};
          }
          @media print {
            body {
              margin: 0;
              padding: ${isA4 ? '0' : '1.5mm'};
            }
            .no-print {
              display: none;
            }
          }
          body {
            font-family: Vazirmatn, Arial, sans-serif;
            font-variant-numeric: tabular-nums;
            font-size: ${isA4 ? '11pt' : '12px'};
            line-height: 1.35;
            color: #000000;
            background: #ffffff;
            margin: 0 auto;
            padding: 8px;
            box-sizing: border-box;
            width: ${contentWidth};
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .text-left { text-align: left; }
          .font-bold { font-weight: bold; }
          .title { color: #143550; border-bottom: 2px solid #17634f; padding-bottom: 4px; font-size: 15px; font-weight: 900; margin-bottom: 2px; }
          .subtitle, .contact { font-size: ${isA4 ? '10pt' : '11px'}; margin-bottom: 3px; color: #25374a; overflow-wrap: anywhere; }
          .contact { margin-bottom: 7px; }
          .receipt-brand { display: inline-flex; align-items: center; gap: 2mm; margin: 0 auto 2mm; break-inside: avoid; }
          .receipt-brand img { width: ${isA4 ? '15mm' : '10mm'}; height: auto; }
          .receipt-brand strong {
            display: inline-flex; align-items: center; gap: 1.3mm; padding: 1mm 2mm;
            border: 1px solid #184eaa; border-radius: 2mm; color: #123b80; font-weight: 900; letter-spacing: .08em;
          }
          .receipt-brand strong::before {
            content: ''; width: 1.7mm; height: 1.7mm;
            border: 1.5px solid #a75809; border-radius: 50%;
          }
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
          <div class="receipt-brand" dir="ltr">
            <img src="${receiptLogo}" alt="Rayan Tech Solutions" width="160" height="160" />
            <strong>RMS</strong>
          </div>
          <div class="title">${escapeText(localized.shopName)}</div>
          <div class="subtitle"><strong>${t.receiptPharmacyAddress}:</strong> ${escapeText(localized.shopAddress)}</div>
          <div class="contact"><strong>${t.receiptPhone}</strong> <bdi dir="ltr">${escapeText(localized.shopPhone)}</bdi></div>
        </div>

        <div class="divider"></div>

        <table class="meta-table">
          <tr>
            <td><strong>${t.receiptInvoice}</strong> ${escapeText(sale.invoiceNumber)}</td>
            <td class="text-right">${new Date(sale.date).toLocaleDateString(localeFor(language))} ${new Date(sale.date).toLocaleTimeString(localeFor(language), { hour: '2-digit', minute: '2-digit' })}</td>
          </tr>
          ${hasNamedCustomer(sale) ? `<tr><td colspan="2"><strong>${t.receiptCustomer}</strong> ${escapeText(sale.customerName)}</td></tr>` : ''}
          ${
            hasNamedCustomer(sale) && sale.customerPhone && !['-', 'N/A'].includes(sale.customerPhone)
              ? `<tr><td colspan="2"><strong>${t.receiptPhone}</strong> ${escapeText(sale.customerPhone)}</td></tr>`
              : ''
          }
        </table>

        <div class="divider"></div>

        <table class="items-table">
          <thead>
            <tr>
              <th class="text-left">${t.receiptItem}</th>
              <th class="text-center">${t.receiptQty}</th>
              <th class="text-right">${t.receiptPrice}</th>
              <th class="text-right">${t.receiptTotal}</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items
              .map(
                (item) => `
              <tr>
                <td class="text-left">
                  <strong>${escapeText(item.productName)}</strong>
                  <div style="font-size: 9.5px; color: #444;">${escapeText(catalogLabel(item.unit, language))}</div>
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
            <td>${t.receiptSubtotal}</td>
            <td class="text-right">${sale.totalSoldPrice.toLocaleString()} ${escapeText(currency)}</td>
          </tr>
          ${
            sale.discountAmount > 0
              ? `<tr>
                  <td>${t.receiptDiscount}</td>
                  <td class="text-right">-${sale.discountAmount.toLocaleString()} ${escapeText(currency)}</td>
                </tr>`
              : ''
          }
          <tr class="grand-total">
            <td style="padding-top: 4px;">${t.receiptNetTotal}</td>
            <td class="text-right" style="padding-top: 4px;">${sale.netTotal.toLocaleString()} ${escapeText(currency)}</td>
          </tr>
          <tr>
            <td style="padding-top: 3px;">${t.posAmountPaid} (${escapeText(paymentLabel(sale.paymentMethod, language))}):</td>
            <td class="text-right" style="padding-top: 3px;">${sale.amountPaid.toLocaleString()} ${escapeText(currency)}</td>
          </tr>
          ${
            sale.remainingAmount > 0
              ? `<tr style="font-weight: bold; color: #000;">
                  <td>${t.receiptRemaining}</td>
                  <td class="text-right">${sale.remainingAmount.toLocaleString()} ${escapeText(currency)}</td>
                </tr>`
              : `<tr>
                  <td>${t.accountStatus}</td>
                  <td class="text-right font-bold">${t.clearedLabel}</td>
                </tr>`
          }
        </table>

        <div class="double-divider"></div>

        <div class="footer">
          <div>${escapeText(localized.footerNote)}</div>
          <div style="margin-top: 4px; font-weight: bold;">${t.receiptThankYou}</div>
          <div dir="ltr" style="margin-top: 5px; font-weight: bold;">${RECEIPT_WEBSITE}</div>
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
  customConfig?: Partial<PrinterConfig>,
  language: Language = 'en',
  shopDetails?: ShopDetails,
): Promise<{ success: boolean; mode: string; error?: string }> => {
  const config: PrinterConfig = { ...getStoredPrinterConfig(), ...customConfig };

  // 1. If direct hardware mode is configured and connected, try direct thermal ESC/POS
  if (config.paperWidth !== 'A4' && language === 'en' && (config.printerMode === 'web_serial' || config.printerMode === 'web_bluetooth')) {
    const hwSuccess = await printToHardwarePrinter(sale, config, currency, shopDetails);
    if (hwSuccess) {
      return { success: true, mode: config.printerMode };
    }
  }

  // 2. High-reliability isolated hidden iframe print
  try {
    const htmlContent = buildReceiptHtml(sale, config, currency, language, shopDetails);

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

    // Wait for the embedded logo before opening the system print dialog.
    setTimeout(async () => {
      try {
        await doc.querySelector<HTMLImageElement>('.receipt-brand img')?.decode();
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
