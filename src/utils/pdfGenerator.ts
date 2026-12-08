import { belongsToCustomer, hasNamedCustomer } from './customerSales';
import { getStoredPrinterConfig, receiptPrinterConfig, RECEIPT_WEBSITE, receiptLogo } from './printerService';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { Customer, Supplier, SaleTransaction } from '../types';
import type { ShopDetails } from '../types';

/**
 * Build Customer Statement jsPDF Document
 */
export const buildCustomerStatementPDFDoc = (
  customer: Customer,
  sales: SaleTransaction[],
  currency: string
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const todayStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Top Header Banner
  doc.setFillColor(20, 53, 80);
  doc.rect(0, 0, pageWidth, 22, 'F');
  doc.setFillColor(23, 99, 79);
  doc.rect(0, 22, pageWidth, 1, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('RAYAN MEDISTORE PHARMACY', 14, 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Professional POS & Pharmacy Management System | Kabul, Afghanistan', 14, 17);

  // Document Title
  doc.setTextColor(15, 23, 42); // Slate-900
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('CUSTOMER ACCOUNT STATEMENT', 14, 32);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // Slate-500
  doc.text(`Generated: ${todayStr} | Time: ${new Date().toLocaleTimeString()}`, 14, 37);

  // Customer Profile & Summary Box
  doc.setFillColor(248, 250, 252); // Slate-50
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.roundedRect(14, 42, pageWidth - 28, 30, 2, 2, 'FD');

  // Customer details (Left side)
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Customer Name: ${customer.name}`, 18, 49);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Phone: ${customer.phone || 'N/A'}`, 18, 55);
  doc.text(`Address: ${customer.address || 'Kabul, Afghanistan'}`, 18, 61);
  doc.text(`Customer ID: ${customer.id}`, 18, 67);

  // Financial Standing Summary (Right side)
  const rightColX = pageWidth / 2 + 10;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Account Balance Overview:', rightColX, 49);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Orders: ${customer.totalOrders ?? 0}`, rightColX, 55);
  doc.text(`Total Billed: ${customer.totalSpent.toLocaleString()} ${currency}`, rightColX, 60);
  
  doc.setTextColor(5, 150, 105); // Emerald-600
  doc.text(`Total Paid: ${customer.receivedMoney.toLocaleString()} ${currency}`, rightColX, 65);

  doc.setTextColor(225, 29, 72); // Rose-600
  doc.setFont('helvetica', 'bold');
  doc.text(`Outstanding Balance Due: ${customer.pendingMoney.toLocaleString()} ${currency}`, rightColX, 70);

  // Filter and prepare transactions
  const customerSales = sales
    .filter(sale => customer && belongsToCustomer(sale, customer))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const tableData = customerSales.map((sale) => [
    new Date(sale.date).toLocaleDateString(),
    sale.invoiceNumber,
    sale.items.map((it) => `${it.productName} (x${it.quantity})`).join(', '),
    sale.paymentMethod,
    `${sale.netTotal.toLocaleString()} ${currency}`,
    `${sale.amountPaid.toLocaleString()} ${currency}`,
    `${sale.remainingAmount.toLocaleString()} ${currency}`,
  ]);

  if (tableData.length === 0) {
    tableData.push(['-', 'No Records', 'No transaction history registered yet', '-', '0', '0', '0']);
  }

  // Generate Table
  autoTable(doc, {
    startY: 78,
    head: [['Date', 'Invoice #', 'Medicines / Items', 'Method', 'Total', 'Paid', 'Due']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [20, 53, 80], // Slate-800
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: 'bold',
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
      cellPadding: 2.5,
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 24, fontStyle: 'bold' },
      2: { cellWidth: 'auto' },
      3: { cellWidth: 18 },
      4: { cellWidth: 22, halign: 'right', fontStyle: 'bold' },
      5: { cellWidth: 22, halign: 'right', textColor: [5, 150, 105] },
      6: { cellWidth: 22, halign: 'right', textColor: [225, 29, 72], fontStyle: 'bold' },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Footer & Signatures
  const finalY = (doc as any).lastAutoTable?.finalY || 160;
  if (finalY + 25 > 260) doc.addPage();
  const signatureY = finalY + 25 > 260 ? 32 : finalY + 25;

  doc.setDrawColor(203, 213, 225);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(18, signatureY, 80, signatureY);
  doc.line(pageWidth - 80, signatureY, pageWidth - 18, signatureY);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Pharmacist / Manager Stamp', 25, signatureY + 5);
  doc.text('Customer Signature', pageWidth - 65, signatureY + 5);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('This is an official certified financial statement generated by Rayan MediStore.', 14, 285);

  return doc;
};

export const generateCustomerStatementPDF = (
  customer: Customer,
  sales: SaleTransaction[],
  currency: string
) => {
  const doc = buildCustomerStatementPDFDoc(customer, sales, currency);
  const cleanName = customer.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateSuffix = new Date().toISOString().slice(0, 10);
  doc.save(`Customer_Statement_${cleanName}_${dateSuffix}.pdf`);
};

/**
 * Build Supplier Statement jsPDF Document
 */
export const buildSupplierStatementPDFDoc = (
  supplier: Supplier,
  currency: string
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const todayStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Top Header Banner
  doc.setFillColor(20, 53, 80);
  doc.rect(0, 0, pageWidth, 22, 'F');
  doc.setFillColor(23, 99, 79);
  doc.rect(0, 22, pageWidth, 1, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('RAYAN MEDISTORE PHARMACY', 14, 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Procurement & Supplier Payable Ledger | Mandawi Market, Kabul', 14, 17);

  // Document Title
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('SUPPLIER / DISTRIBUTOR ACCOUNT STATEMENT', 14, 32);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${todayStr} | Time: ${new Date().toLocaleTimeString()}`, 14, 37);

  // Supplier Profile Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 42, pageWidth - 28, 30, 2, 2, 'FD');

  // Supplier Details (Left side)
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Company: ${supplier.company}`, 18, 49);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Contact Person: ${supplier.name}`, 18, 55);
  doc.text(`Phone / Mobile: ${supplier.contact || 'N/A'}`, 18, 61);
  doc.text(`Address: ${supplier.address || 'Kabul, Afghanistan'}`, 18, 67);

  // Financial Standing Summary (Right side)
  const rightColX = pageWidth / 2 + 10;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Vendor Ledger Balance:', rightColX, 49);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Purchases: ${(supplier.totalPurchased || 0).toLocaleString()} ${currency}`, rightColX, 55);
  
  doc.setTextColor(5, 150, 105); // Emerald-600
  doc.text(`Total Paid to Vendor: ${(supplier.totalPaid || 0).toLocaleString()} ${currency}`, rightColX, 60);

  doc.setTextColor(79, 70, 229); // Indigo-600
  doc.setFont('helvetica', 'bold');
  doc.text(`Current Payable Balance Owed: ${(supplier.balanceOwed || 0).toLocaleString()} ${currency}`, rightColX, 67);

  // Summary Ledger Table
  const tableData = [
    [
      supplier.id,
      supplier.company,
      supplier.name,
      supplier.contact,
      `${(supplier.totalPurchased || 0).toLocaleString()} ${currency}`,
      `${(supplier.totalPaid || 0).toLocaleString()} ${currency}`,
      `${(supplier.balanceOwed || 0).toLocaleString()} ${currency}`,
    ],
  ];

  autoTable(doc, {
    startY: 78,
    head: [['Vendor ID', 'Company', 'Representative', 'Contact Phone', 'Total Purchased', 'Total Paid', 'Balance Owed']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [20, 53, 80],
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: 'bold',
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 35, fontStyle: 'bold' },
      2: { cellWidth: 28 },
      3: { cellWidth: 25 },
      4: { cellWidth: 25, halign: 'right' },
      5: { cellWidth: 25, halign: 'right', textColor: [5, 150, 105] },
      6: { cellWidth: 25, halign: 'right', textColor: [79, 70, 229], fontStyle: 'bold' },
    },
  });

  // Additional Procurement Notes / Audit
  const finalY = (doc as any).lastAutoTable?.finalY || 120;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Procurement Policy & Terms:', 14, finalY + 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('1. Payments are remitted via cash vouchers, authorized Sarafi brokers, or bank wire transfer.', 14, finalY + 18);
  doc.text('2. All supplied medicines must possess at least 18 months shelf life at the time of delivery.', 14, finalY + 23);
  doc.text('3. Any damaged or expired batches are eligible for immediate supplier return and credit memo.', 14, finalY + 28);

  const signatureY = Math.min(finalY + 50, 260);

  doc.setDrawColor(203, 213, 225);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(18, signatureY, 80, signatureY);
  doc.line(pageWidth - 80, signatureY, pageWidth - 18, signatureY);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Pharmacy Accounts Officer', 25, signatureY + 5);
  doc.text('Supplier / Distributor Authorized Agent', pageWidth - 75, signatureY + 5);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Rayan MediStore Pharmacy Financial Operations | Certified Vendor Record', 14, 285);

  return doc;
};

export const generateSupplierStatementPDF = (
  supplier: Supplier,
  currency: string
) => {
  const doc = buildSupplierStatementPDFDoc(supplier, currency);
  const cleanName = supplier.company.replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateSuffix = new Date().toISOString().slice(0, 10);
  doc.save(`Supplier_Statement_${cleanName}_${dateSuffix}.pdf`);
};

/**
 * Build Sale Receipt POS jsPDF Document
 */
export const buildSaleReceiptPDFDoc = (
  sale: SaleTransaction,
  currency: string,
  shopDetails?: ShopDetails,
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, 200], // Standard POS 80mm thermal receipt size
  });

  const pageWidth = 80;

  // Header
  doc.addImage(receiptLogo, 'JPEG', 25, 3, 12, 12);
  doc.setDrawColor(24, 78, 170);
  doc.roundedRect(39, 6, 16, 6, 1.3, 1.3);
  doc.setFillColor(224, 143, 37);
  doc.circle(42, 9, .65, 'F');
  doc.setTextColor(18, 59, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('RMS', 48.5, 10, { align: 'center' });

  const pharmacy = receiptPrinterConfig(getStoredPrinterConfig(), 'en', shopDetails);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  const nameLines: string[] = doc.splitTextToSize(pharmacy.shopName, pageWidth - 8);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  const details: string[] = [
    ...doc.splitTextToSize(`Address: ${pharmacy.shopAddress}`, pageWidth - 8),
    ...doc.splitTextToSize(`Phone: ${pharmacy.shopPhone}`, pageWidth - 8),
  ];
  const detailTop = 23 + nameLines.length * 4;
  const headerEnd = detailTop + details.length * 3 + 2;
  doc.setFillColor(20, 53, 80);
  doc.rect(0, 18, pageWidth, headerEnd - 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  nameLines.forEach((line, index) => doc.text(line, pageWidth / 2, 23 + index * 4, { align: 'center' }));
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  details.forEach((line, index) => doc.text(line, pageWidth / 2, detailTop + index * 3, { align: 'center' }));

  doc.setDrawColor(180, 180, 180);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(4, headerEnd, pageWidth - 4, headerEnd);

  doc.setTextColor(20, 53, 80);
  // Invoice Details
  doc.setFontSize(7);
  doc.text(`Invoice: ${sale.invoiceNumber}`, 4, headerEnd + 4);
  doc.text(`Date: ${new Date(sale.date).toLocaleDateString()} ${new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 4, headerEnd + 8);
  if (hasNamedCustomer(sale)) doc.text(`Customer: ${sale.customerName}`, 4, headerEnd + 12);
  const showCustomerPhone = hasNamedCustomer(sale) && sale.customerPhone && !['-', 'N/A'].includes(sale.customerPhone);
  if (showCustomerPhone) {
    doc.text(`Phone: ${sale.customerPhone}`, 4, headerEnd + 16);
  }

  const startTableY = headerEnd + (showCustomerPhone ? 19 : hasNamedCustomer(sale) ? 15 : 11);
  doc.line(4, startTableY, pageWidth - 4, startTableY);

  // Items table
  const itemsBody = sale.items.map((it) => [
    `${it.productName}\n(${it.quantity} ${it.unit} @ ${it.sellPrice})`,
    `${it.total.toLocaleString()} ${currency}`,
  ]);

  autoTable(doc, {
    startY: startTableY + 1,
    head: [['Item / Qty', 'Total']],
    body: itemsBody,
    theme: 'plain',
    headStyles: {
      fontSize: 7,
      fontStyle: 'bold',
      textColor: [20, 53, 80],
      cellPadding: 1,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [20, 53, 80],
      cellPadding: 1,
    },
    columnStyles: {
      0: { cellWidth: 48 },
      1: { cellWidth: 24, halign: 'right', fontStyle: 'bold' },
    },
    rowPageBreak: 'avoid',
    margin: { left: 4, right: 4 },
  });

  const finalY = (doc as any).lastAutoTable?.finalY || (startTableY + 20);

  doc.setLineDashPattern([1, 1], 0);
  doc.line(4, finalY + 1, pageWidth - 4, finalY + 1);

  // Financial summary
  let curY = finalY + 5;
  if (curY + 36 > doc.internal.pageSize.getHeight()) {
    doc.addPage();
    curY = 10;
  }
  doc.setFontSize(7);
  doc.text('Subtotal:', 4, curY);
  doc.text(`${sale.totalSoldPrice.toLocaleString()} ${currency}`, pageWidth - 4, curY, { align: 'right' });

  if (sale.discountAmount > 0) {
    curY += 3.5;
    doc.text('Discount:', 4, curY);
    doc.text(`-${sale.discountAmount.toLocaleString()} ${currency}`, pageWidth - 4, curY, { align: 'right' });
  }

  curY += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Net Total:', 4, curY);
  doc.text(`${sale.netTotal.toLocaleString()} ${currency}`, pageWidth - 4, curY, { align: 'right' });

  curY += 3.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(`Paid (${sale.paymentMethod}):`, 4, curY);
  doc.text(`${sale.amountPaid.toLocaleString()} ${currency}`, pageWidth - 4, curY, { align: 'right' });

  if (sale.remainingAmount > 0) {
    curY += 3.5;
    doc.setFont('helvetica', 'bold');
    doc.text('Remaining Due:', 4, curY);
    doc.text(`${sale.remainingAmount.toLocaleString()} ${currency}`, pageWidth - 4, curY, { align: 'right' });
  }

  curY += 5;
  doc.setLineDashPattern([1, 1], 0);
  doc.line(4, curY, pageWidth - 4, curY);

  curY += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.text('Thank you for choosing Rayan MediStore!', pageWidth / 2, curY, { align: 'center' });
  curY += 3;
  doc.text('Medicines cannot be returned without receipt.', pageWidth / 2, curY, { align: 'center' });
  doc.text(RECEIPT_WEBSITE, pageWidth / 2, curY + 4, { align: 'center' });

  return doc;
};

export const generateSaleReceiptPDF = (
  sale: SaleTransaction,
  currency: string,
  shopDetails?: ShopDetails,
) => {
  const doc = buildSaleReceiptPDFDoc(sale, currency, shopDetails);
  doc.save(`Receipt_${sale.invoiceNumber}.pdf`);
};

