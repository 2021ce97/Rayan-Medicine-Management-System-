export type Language = 'en' | 'da' | 'ps';

export type PageId =
  | 'dashboard'
  | 'add-product'
  | 'make-sale'
  | 'inventory'
  | 'customers'
  | 'suppliers'
  | 'accounts'
  | 'expenses'
  | 'sarafi-bank';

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

export interface CartItem {
  productId: string;
  productName: string;
  unit: string;
  availableStock: number;
  purchasePrice: number;
  unitSellPrice: number;
  quantity: number;
  discount: number; // item level discount
  total: number;
  profit: number;
}

export interface SaleTransaction {
  id: string;
  invoiceNumber: string;
  date: string; // ISO date string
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
  totalSoldPrice: number; // gross total before discount
  discountAmount: number;
  netTotal: number; // totalSoldPrice - discountAmount
  amountPaid: number;
  remainingAmount: number; // netTotal - amountPaid (Receivable/Credit)
  profit: number; // netTotal - totalCost
  paymentMethod: 'Cash' | 'Bank' | 'Sarafi' | 'Credit';
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
  receivedMoney: number; // total paid by customer
  pendingMoney: number; // total remaining dues owed to shop
  lastPurchaseDate: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  contact: string;
  email?: string;
  address: string;
  totalPurchased: number;
  totalPaid: number;
  balanceOwed: number; // what the shop owes to this supplier
  createdAt: string;
}

export interface Expense {
  id: string;
  purpose: string;
  category: string; // Rent, Utilities, Staff Salary, Tea & Refreshments, Transport, Maintenance, Other
  spentBy: string; // who is taking the money
  amount: number;
  date: string;
  notes?: string;
}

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
