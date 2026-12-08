// ==========================================
// Rayan MediStore - Core TypeScript Definitions
// ==========================================

// --- Navigation & Localization ---
export type Language = 'en' | 'da' | 'ps';
export type Currency = 'AFN' | 'USD' | 'PKR';
export type PurchasePosting = 'stock' | 'paid' | 'credit';
export type Theme = 'light' | 'dark';

export interface ShopDetails {
  shopName: string;
  shopAddress: string;
  shopPhone: string;
}

export type PageId =
  | 'home'
  | 'dashboard'
  | 'add-product'
  | 'make-sale'
  | 'inventory'
  | 'suppliers'
  | 'accounts'
  | 'expenses';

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
  currency?: Currency;
  id: string;
  name: string;
  genericName?: string;
  category: string;
  purchasePrice: number;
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
  restocks?: StockReceipt[];
  stockEpoch?: string;
  packaging?: TabletPackaging;
}

export interface TabletPackaging {
  tabletsPerBox?: number;
  tabletsPerStrip?: number;
}

export interface StockReceipt {
  date: string;
  quantity: number;
  unit?: string;
  stockQuantity?: number;
  purchaseAmount: number;
  currency: Currency;
  supplierId?: string;
  supplierName?: string;
  posting: PurchasePosting;
  correction?: {
    id: string;
    epoch: string;
    version: number;
    quantityBefore: number;
    unitCostBefore: number;
  };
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
  id: string;
  medicineKey: string;
  productName: string;
  unit: string;
  unitSellPrice: number | '';
  quantity: number;
}

export interface SaleTransaction {
  priceCurrency?: Currency;
  exchangeRate?: number;
  currency?: Currency;
  id: string;
  invoiceNumber: string;
  date: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unit: string;
    purchasePrice: number;
    stockUnitCost?: number;
    stockQuantity?: number;
    batchNumber?: string;
    expirationDate?: string;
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
  balances?: Partial<Record<Currency, CustomerBalance>>;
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
  balances?: Partial<Record<Currency, SupplierBalance>>;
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
  currency?: Currency;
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


export type CustomerBalance = Pick<Customer, 'totalOrders' | 'totalSpent' | 'receivedMoney' | 'pendingMoney'>;
export type SupplierBalance = Pick<Supplier, 'totalPurchased' | 'totalPaid' | 'balanceOwed'>;
