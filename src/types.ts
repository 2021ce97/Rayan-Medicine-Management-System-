// ==========================================
// Rayan MediStore - Core TypeScript Definitions
// ==========================================

// --- Navigation & Localization ---
export type Language = 'en' | 'da' | 'ps';
export type Theme = 'light' | 'dark';

export type PageId =
  | 'home'
  | 'dashboard'
  | 'add-product'
  | 'make-sale'
  | 'inventory'
  | 'customers'
  | 'suppliers'
  | 'accounts'
  | 'expenses'
  | 'sarafi-bank';

// --- Authentication & User Session ---
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
  lastLogin?: string;
}

// --- Inventory & Medicine Catalog ---
export interface Product {
  id: string;
  name: string;
  genericName?: string;
  category: string;
  purchasePrice: number;
  sellPrice: number;
  quantity: number;
  unit: string; // Box, Strip, Tablet, Bottle, Vial, Ampoule, Tube, Pack, Sachet
  manufacturer: string;
  supplierId?: string;
  supplierName?: string;
  expirationDate: string; // YYYY-MM-DD
  lowStockThreshold: number;
  batchNumber?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface Brand {
  id: string;
  name: string;
  country?: string;
}

// --- Point of Sale & Billing (POS) ---
export interface CartItem {
  productId: string;
  productName: string;
  unit: string;
  availableStock: number;
  purchasePrice: number;
  unitSellPrice: number;
  quantity: number;
  discount: number;
  total: number;
  profit: number;
}

export interface SaleTransaction {
  id: string;
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerPhone: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unit: string;
    purchasePrice: number;
    sellPrice: number;
    total: number;
    profit: number;
  }[];
  totalSoldPrice: number;
  discountAmount: number;
  netTotal: number;
  amountPaid: number;
  remainingAmount: number;
  profit: number;
  paymentMethod: 'Cash' | 'Bank' | 'Sarafi' | 'Credit';
  notes?: string;
}

// --- Customer Accounts & Ledger ---
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
  receivedMoney: number;
  pendingMoney: number;
  lastPurchaseDate: string;
  createdAt: string;
}

// --- Supplier Accounts & Payables ---
export interface Supplier {
  id: string;
  name: string;
  company: string;
  contact: string;
  email?: string;
  address: string;
  totalPurchased: number;
  totalPaid: number;
  balanceOwed: number;
  createdAt: string;
}

// --- Expenses & Cash Flow ---
export interface Expense {
  id: string;
  purpose: string;
  category: string;
  spentBy: string;
  amount: number;
  date: string;
  notes?: string;
}

// --- Payment Transactions ---
export interface PaymentRecord {
  id: string;
  date: string;
  type: 'CustomerPayment' | 'SupplierPayment';
  entityId: string;
  entityName: string;
  amount: number;
  paymentMethod: 'Cash' | 'Bank' | 'Sarafi';
  notes?: string;
}

