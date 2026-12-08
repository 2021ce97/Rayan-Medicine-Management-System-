import { supabase } from '../utils/supabase';
import { useCloudRecords } from './useCloudRecords';
import { averageStockCost, currencyOf, customerBalance, emptyCustomerBalance, money, roundMoney, saveCustomerBalance, saveSupplierBalance, supplierBalance } from '../utils/money';
import { belongsToCustomer, findSaleCustomer, hasNamedCustomer } from '../utils/customerSales';
import { allocateStock, availablePacking, canRecordLot, findRestockLot, groupMedicineLots, medicineKey, stockDate } from '../utils/stockLots';
import { convertUnpackedStock, packingFactor, packingOptions, samePackaging, stockUnit, validPackaging } from '../utils/packaging';
import { replayRestockCorrection, restockCorrectionLock, validRestockAmounts } from '../utils/restockCorrections';
import type { Currency, PurchasePosting, TabletPackaging } from '../types';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Brand,
  Category,
  Customer,
  Expense,
  Language,
  PageId,
  Product,
  SaleTransaction,
  Supplier,
  Theme,
  User,
} from '../types';
import { translations, Translations } from '../translations';

// ==========================================
// Pharmacy Context State & Methods Interface
// ==========================================
type SaleUpdateResult = 'saved' | 'changed' | 'accountMismatch' | 'failed';
type RestockCorrectionResult = 'saved' | 'changed' | 'locked' | 'overpaid' | 'supplierUnavailable' | 'invalid' | 'failed';
type RestockInput = {
  quantity: number; purchaseAmount: number; currency: Currency; supplierId?: string; posting: PurchasePosting;
  batchNumber: string; expirationDate: string; unit: string; packaging?: TabletPackaging;
};
type SaleLine = {
  medicineKey: string; quantity: number; sellPrice: number; unit: string;
  allocations: { productId: string; quantity: number }[];
};

function prepareStockPackaging(products: Product[], reference: Product, requested?: TabletPackaging) {
  const group = medicineKey(reference);
  const existing = products.find(product => medicineKey(product) === group && product.packaging)?.packaging;
  if (existing && requested && !samePackaging(existing, requested)) return null;
  const packaging = existing ?? requested;
  if (!packaging) return { products, packaging };
  if (!validPackaging(packaging, reference.unit)) return null;
  const updated: Product[] = [];
  for (const product of products) {
    const converted = medicineKey(product) === group ? convertUnpackedStock(product, packaging) : product;
    if (!converted) return null;
    updated.push(converted === product ? product : { ...converted, stockEpoch: crypto.randomUUID() });
  }
  return { products: updated, packaging };
}

function supplierAfterPurchase(supplier: Supplier, currency: Currency, amount: number, posting: PurchasePosting) {
  const balance = supplierBalance(supplier, currency);
  return saveSupplierBalance(supplier, currency, {
    totalPurchased: roundMoney(balance.totalPurchased + amount),
    totalPaid: roundMoney(balance.totalPaid + (posting === 'paid' ? amount : 0)),
    balanceOwed: roundMoney(balance.balanceOwed + (posting === 'credit' ? amount : 0)),
  });
}

interface PharmacyContextType {
  // Navigation & Preferences
  currentPage: PageId;
  setCurrentPage: (page: PageId) => void;
  goBack: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  t: Translations;
  isRtl: boolean;

  // Authentication State & Actions (Single Role)
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;

  // Inventory & Products
  products: Product[];
  categories: Category[];
  brands: Brand[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>, posting?: PurchasePosting) => Promise<Product | null>;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (product: Product) => Promise<'deleted' | 'changed' | 'failed'>;
  restockProduct: (id: string, purchase: RestockInput) => Promise<boolean>;
  correctRestock: (productId: string, receiptId: string, version: number, quantity: number,
    purchaseAmount: number) => Promise<RestockCorrectionResult>;

  // Medicine Taxonomy (Categories & Brands)
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  addBrand: (name: string) => void;
  deleteBrand: (id: string) => void;

  // Point of Sale (POS) Transactions
  sales: SaleTransaction[];
  recordSale: (saleData: {
    priceCurrency?: Currency;
    exchangeRate?: number;
    currency?: Currency;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    items: SaleLine[];
    totalSoldPrice: number;
    discountAmount: number;
    amountPaid: number;
    paymentMethod: 'Cash' | 'Bank' | 'Sarafi' | 'Credit';
    notes?: string;
  }) => Promise<SaleTransaction | null>;
  settleSale: (sale: SaleTransaction) => Promise<SaleUpdateResult>;
  deleteSale: (sale: SaleTransaction) => Promise<SaleUpdateResult>;

  // Customer Ledger & Balances
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent' | 'receivedMoney' | 'pendingMoney' | 'lastPurchaseDate' | 'createdAt'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  collectCustomerPayment: (customerId: string, amount: number, notes?: string, denomination?: Currency) => void;

  // Supplier Accounts & Payables
  suppliers: Supplier[];
  addSupplier: (supplier: Omit<Supplier, 'id' | 'totalPurchased' | 'totalPaid' | 'balanceOwed' | 'createdAt'>) => Supplier;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  paySupplierDue: (supplierId: string, amount: number, notes?: string, denomination?: Currency) => void;

  // Shop Expenses
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;

  // Utility & Helper Methods
  sync: ReturnType<typeof useCloudRecords>;
  formatMoney: (amount: number, currency?: Currency) => string;
}

const PharmacyContext = createContext<PharmacyContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PREFIX = 'rayan_medistore_';

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // ----------------------------------------------------
  // 1. Navigation, Currency & Localization
  // ----------------------------------------------------
  const [pages, setPages] = useState<PageId[]>(['home']);
  const currentPage = pages[pages.length - 1];
  const setCurrentPage = (page: PageId) => setPages(history =>
    page === 'home' ? ['home'] : history[history.length - 1] === page ? history : [...history, page]);
  const goBack = () => setPages(history => history.length > 1 ? history.slice(0, -1) : ['home']);

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}language`) as Language;
    return saved && (saved === 'en' || saved === 'da' || saved === 'ps') ? saved : 'da';
  });

  const isRtl = language === 'da' || language === 'ps';
  const t = translations[language] || translations.en;

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    document.title = t.appName;
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}language`, language);
  }, [language, isRtl, t.appName]);

  const [theme, setTheme] = useState<Theme>('light');

  const toggleTheme = () => {
    setTheme('light');
  };

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX}theme`);
  }, []);

  // ----------------------------------------------------
  // 2. Simple Authentication State & Actions
  // ----------------------------------------------------
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const sync = useCloudRecords(currentUser?.id);
  const isAuthenticated = currentUser !== null;
  useEffect(() => {
    const listener = supabase?.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setCurrentUser(user ? {
        id: user.id, email: user.email ?? '', name: user.user_metadata.full_name || user.email || 'Pharmacy',
        createdAt: user.created_at,
      } : null);
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password = '') => {
    if (!supabase) return { success: false, error: t.authMissingConfig };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { success: false, error: error.status && error.status >= 500 ? t.authUnavailable : t.authInvalidCredentials };
    setCurrentPage('home');
    return { success: true };
  };

  const logout = () => {
    if (sync.saving) return;
    setCurrentPage('home');
    void supabase?.auth.signOut({ scope: 'local' });
  };

  const { products, categories, brands, customers, suppliers, sales, expenses } = sync.records;
  const setProducts = sync.set('products');
  const setCategories = sync.set('categories');
  const setBrands = sync.set('brands');
  const setCustomers = sync.set('customers');
  const setSuppliers = sync.set('suppliers');
  const setExpenses = sync.set('expenses');

  // Inventory Actions
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>, posting: PurchasePosting = 'stock'): Promise<Product | null> => {
    const newProduct: Product = {
      ...productData,
      packaging: undefined,
      id: `prod-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    let savedProduct = newProduct;
    const saved = await sync.updateLedger(records => {
      const prepared = prepareStockPackaging(records.products, newProduct, productData.packaging);
      if (!prepared) return null;
      const product = prepared.packaging ? convertUnpackedStock(newProduct, prepared.packaging) : newProduct;
      if (!product) return null;
      savedProduct = product;
      const amount = roundMoney(newProduct.purchasePrice * newProduct.quantity);
      return {
        products: [product, ...prepared.products],
        suppliers: posting !== 'stock' && amount > 0 ? records.suppliers.map(supplier =>
          supplier.id === newProduct.supplierId ? supplierAfterPurchase(supplier, currencyOf(product), amount, posting) : supplier
        ) : records.suppliers,
      };
    });
    return saved ? savedProduct : null;
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map(product => {
        if (product.id !== id) return product;
        const updated = { ...product, ...updatedFields, updatedAt: new Date().toISOString().slice(0, 10) };
        return updated.quantity !== product.quantity || updated.purchasePrice !== product.purchasePrice ||
          stockUnit(updated) !== stockUnit(product) || currencyOf(updated) !== currencyOf(product)
          ? { ...updated, stockEpoch: crypto.randomUUID() } : updated;
      })
    );
  };

  const deleteProduct = async (expected: Product) => {
    let changed = false;
    const saved = await sync.updateLedger(records => {
      const current = records.products.find(product => product.id === expected.id);
      if (!current || medicineKey(current) !== medicineKey(expected) || current.name !== expected.name ||
        current.quantity !== expected.quantity || stockUnit(current) !== stockUnit(expected) ||
        current.batchNumber !== expected.batchNumber || current.expirationDate !== expected.expirationDate ||
        current.restocks?.length !== expected.restocks?.length) {
        changed = true;
        return null;
      }
      return { products: records.products.filter(product => product.id !== current.id) };
    });
    return saved ? 'deleted' : changed ? 'changed' : 'failed';
  };

  const restockProduct = (id: string, purchase: RestockInput) => sync.updateLedger(records => {
    const { quantity, purchaseAmount, currency, supplierId, posting } = purchase;
    if (!validRestockAmounts(quantity, purchaseAmount)) return null;
    const selected = records.products.find(entry => entry.id === id);
    const supplier = records.suppliers.find(entry => entry.id === supplierId);
    if (!selected || currencyOf(selected) !== currency || (supplierId && !supplier) || (!supplier && posting !== 'stock')) return null;
    const prepared = prepareStockPackaging(records.products, selected, purchase.packaging);
    if (!prepared) return null;
    const product = prepared.products.find(entry => entry.id === id) ?? selected;
    const factor = packingOptions(product).find(option => option.unit === purchase.unit)?.factor;
    if (!factor) return null;
    const stockQuantity = quantity * factor;
    const batchNumber = purchase.batchNumber.trim();
    const expirationDate = purchase.expirationDate.trim();
    const lot = findRestockLot(prepared.products, product, batchNumber, expirationDate);
    if (!canRecordLot(batchNumber, expirationDate, lot) || !Number.isSafeInteger((lot?.quantity ?? 0) + stockQuantity)) return null;
    const date = new Date().toISOString();
    const base: Product = lot ?? {
      ...product, id: 'prod-' + crypto.randomUUID(), quantity: 0, purchasePrice: 0,
      batchNumber, expirationDate, createdAt: date.slice(0, 10), restocks: [], stockEpoch: undefined,
      supplierId: supplier?.id, supplierName: supplier?.company || supplier?.name,
    };
    const previous = base.restocks?.[0];
    const epoch = base.stockEpoch && (!previous || !restockCorrectionLock(base, previous))
      ? base.stockEpoch : crypto.randomUUID();
    const updated: Product = {
      ...base,
      stockEpoch: epoch,
      quantity: base.quantity + stockQuantity,
      purchasePrice: averageStockCost(base, stockQuantity, purchaseAmount),
      updatedAt: date.slice(0, 10),
      restocks: [{
        date, quantity, unit: purchase.unit, stockQuantity, purchaseAmount, currency, posting,
        supplierId: supplier?.id, supplierName: supplier?.company || supplier?.name,
        correction: { id: crypto.randomUUID(), epoch, version: 0, quantityBefore: base.quantity, unitCostBefore: base.purchasePrice },
      }, ...(base.restocks ?? [])],
    };
    return {
      products: lot ? prepared.products.map(entry => entry.id === lot.id ? updated : entry) : [...prepared.products, updated],
      suppliers: supplier && posting !== 'stock'
        ? records.suppliers.map(entry => entry.id === supplier.id ? supplierAfterPurchase(entry, currency, purchaseAmount, posting) : entry)
        : records.suppliers,
    };
  });

  const correctRestock = async (productId: string, receiptId: string, version: number, quantity: number,
    purchaseAmount: number): Promise<RestockCorrectionResult> => {
    let failure: RestockCorrectionResult = 'failed';
    const saved = await sync.updateLedger(records => {
      const product = records.products.find(entry => entry.id === productId);
      const index = product?.restocks?.findIndex(entry => entry.correction?.id === receiptId) ?? -1;
      const receipt = product?.restocks?.[index];
      if (!product || !receipt?.correction || receipt.correction.version !== version) {
        failure = 'changed';
        return null;
      }
      if (restockCorrectionLock(product, receipt)) {
        failure = 'locked';
        return null;
      }
      const updated = replayRestockCorrection(product, index, quantity, purchaseAmount);
      if (!updated) {
        failure = 'invalid';
        return null;
      }
      const difference = roundMoney(purchaseAmount - receipt.purchaseAmount);
      let updatedSuppliers = records.suppliers;
      if (difference !== 0 && receipt.posting !== 'stock') {
        const supplier = records.suppliers.find(entry => entry.id === receipt.supplierId);
        if (!supplier) {
          failure = 'supplierUnavailable';
          return null;
        }
        const next = supplierAfterPurchase(supplier, receipt.currency, difference, receipt.posting);
        const balance = supplierBalance(next, receipt.currency);
        if (balance.balanceOwed < 0 || balance.totalPaid > balance.totalPurchased) {
          failure = 'overpaid';
          return null;
        }
        if (balance.totalPaid < 0 || balance.totalPurchased < 0) {
          failure = 'supplierUnavailable';
          return null;
        }
        updatedSuppliers = records.suppliers.map(entry => entry.id === supplier.id ? next : entry);
      }
      return {
        products: records.products.map(entry => entry.id === productId ? { ...updated, updatedAt: new Date().toISOString().slice(0, 10) } : entry),
        suppliers: updatedSuppliers,
      };
    });
    return saved ? 'saved' : failure;
  };

  const addCategory = (name: string) => {
    if (!name.trim()) return;
    const exists = categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return;
    const newCat: Category = {
      id: `cat-${crypto.randomUUID()}`,
      name: name.trim(),
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const addBrand = (name: string) => {
    if (!name.trim()) return;
    const exists = brands.some((b) => b.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return;
    const newBrand: Brand = {
      id: `brand-${crypto.randomUUID()}`,
      name: name.trim(),
    };
    setBrands((prev) => [...prev, newBrand]);
  };

  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
  };

  // ----------------------------------------------------
  // 4. Customers State & Ledger
  // ----------------------------------------------------
  const addCustomer = (customerData: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent' | 'receivedMoney' | 'pendingMoney' | 'lastPurchaseDate' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust-${crypto.randomUUID()}`,
      totalOrders: 0,
      totalSpent: 0,
      receivedMoney: 0,
      pendingMoney: 0,
      lastPurchaseDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
  };

  const updateCustomer = (id: string, fields: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...fields } : c)));
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const collectCustomerPayment = (id: string, amount: number, _notes?: string, currency: Currency = 'AFN') => {
    void sync.updateLedger(records => {
      const customer = records.customers.find(entry => entry.id === id);
      if (!customer) return null;
      const balance = customerBalance(customer, currency);
      if (!(amount > 0 && amount <= balance.pendingMoney)) return null;
      const updated = saveCustomerBalance(customer, currency, {
        ...balance, receivedMoney: roundMoney(balance.receivedMoney + amount), pendingMoney: roundMoney(balance.pendingMoney - amount),
      });
      const openSales = records.sales.filter(sale => sale.remainingAmount > 0 && currencyOf(sale) === currency &&
        findSaleCustomer(sale, records.customers)?.id === id);
      const openBalance = roundMoney(openSales.reduce((total, sale) => total + sale.remainingAmount, 0));
      const paidSales = new Map<string, SaleTransaction>();
      let unallocated = roundMoney(amount);
      // Older account-only payments may leave an invoice balance that cannot be safely attributed.
      if (openBalance <= balance.pendingMoney) {
        for (const sale of openSales.sort((a, b) => Date.parse(a.date) - Date.parse(b.date))) {
          if (unallocated <= 0) break;
          const paid = Math.min(unallocated, sale.remainingAmount);
          paidSales.set(sale.id, {
            ...sale, customerId: id, amountPaid: roundMoney(sale.amountPaid + paid),
            remainingAmount: roundMoney(sale.remainingAmount - paid),
          });
          unallocated = roundMoney(unallocated - paid);
        }
      }
      return {
        customers: records.customers.map(entry => entry.id === id ? updated : entry),
        sales: records.sales.map(sale => paidSales.get(sale.id) ?? sale),
      };
    });
  };

  // ----------------------------------------------------
  // 5. Suppliers State & Payables
  // ----------------------------------------------------
  const addSupplier = (supplierData: Omit<Supplier, 'id' | 'totalPurchased' | 'totalPaid' | 'balanceOwed' | 'createdAt'>): Supplier => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `sup-${crypto.randomUUID()}`,
      totalPurchased: 0,
      totalPaid: 0,
      balanceOwed: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setSuppliers((prev) => [newSupplier, ...prev]);
    return newSupplier;
  };

  const updateSupplier = (id: string, fields: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...fields } : s)));
  };

  const deleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const paySupplierDue = (id: string, amount: number, _notes?: string, currency: Currency = 'AFN') => {
    setSuppliers(previous => previous.map(supplier => {
      if (supplier.id !== id) return supplier;
      const balance = supplierBalance(supplier, currency);
      if (!(amount > 0 && amount <= balance.balanceOwed)) return supplier;
      return saveSupplierBalance(supplier, currency, {
        ...balance, totalPaid: roundMoney(balance.totalPaid + amount), balanceOwed: roundMoney(balance.balanceOwed - amount),
      });
    }));
  };

  // ----------------------------------------------------
  // 6. Point of Sale (POS) Sales Transactions
  // ----------------------------------------------------
  const recordSale = async (saleData: {
    priceCurrency?: Currency;
    exchangeRate?: number;
    currency?: Currency;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    items: SaleLine[];
    totalSoldPrice: number;
    discountAmount: number;
    amountPaid: number;
    paymentMethod: 'Cash' | 'Bank' | 'Sarafi' | 'Credit';
    notes?: string;
  }): Promise<SaleTransaction | null> => {
    const currency = currencyOf(saleData);
    const netTotal = Math.max(0, roundMoney(saleData.totalSoldPrice - saleData.discountAmount));
    const remainingAmount = Math.max(0, roundMoney(netTotal - saleData.amountPaid));

    const newSale: SaleTransaction = {
      id: `sale-${crypto.randomUUID()}`,
      currency,
      priceCurrency: saleData.priceCurrency, exchangeRate: saleData.exchangeRate,
      invoiceNumber: `INV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      date: new Date().toISOString(),
      customerName: saleData.customerName.trim() || 'Walk-in Patient',
      customerPhone: saleData.customerPhone || 'N/A',
      items: [],
      totalSoldPrice: saleData.totalSoldPrice,
      discountAmount: saleData.discountAmount,
      netTotal,
      amountPaid: saleData.amountPaid,
      remainingAmount,
      profit: 0,
      paymentMethod: saleData.paymentMethod,
      notes: saleData.notes,
    };

    const date = newSale.date.slice(0, 10);
    const saved = await sync.updateLedger(records => {
      const priceCurrency = saleData.priceCurrency ?? currency;
      const rate = priceCurrency === currency ? 1 : saleData.exchangeRate;
      if (!rate || !Number.isFinite(rate) || rate <= 0) return null;
      const medicines = groupMedicineLots(records.products.filter(product => currencyOf(product) === priceCurrency), stockDate());
      const items: SaleTransaction['items'] = [];
      const soldQuantities = new Map<string, number>();
      for (const item of saleData.items) {
        const medicine = medicines.get(item.medicineKey);
        if (!medicine || !Number.isSafeInteger(item.quantity) || item.quantity <= 0) return null;
        const factor = packingOptions(medicine.product).find(option => option.unit === item.unit)?.factor;
        if (!factor) return null;
        const lots = medicine.sellableLots.map(product => ({ ...product, quantity: product.quantity - (soldQuantities.get(product.id) ?? 0) }));
        if (availablePacking(lots, factor) < item.quantity) return null;
        const allocations = allocateStock(lots, item.quantity, factor);
        if (allocations.length !== item.allocations.length) return null;
        for (const [index, { product, quantity }] of allocations.entries()) {
          const expected = item.allocations[index];
          if (expected.productId !== product.id || expected.quantity !== quantity) return null;
          const stockQuantity = quantity * factor;
          soldQuantities.set(product.id, (soldQuantities.get(product.id) ?? 0) + stockQuantity);
          const purchasePrice = product.purchasePrice * factor * rate;
          const total = roundMoney(item.sellPrice * quantity);
          items.push({
            productId: product.id, productName: product.name, unit: item.unit, quantity,
            sellPrice: item.sellPrice, total, purchasePrice, stockUnitCost: product.purchasePrice,
            stockQuantity: product.packaging ? stockQuantity : undefined,
            batchNumber: product.batchNumber, expirationDate: product.expirationDate || undefined,
            profit: roundMoney(total - purchasePrice * quantity),
          });
        }
      }
      newSale.items = items;
      newSale.profit = roundMoney(netTotal - items.reduce((total, item) => total + item.purchasePrice * item.quantity, 0));
      const stock = records.products.map(product => {
        const quantity = soldQuantities.get(product.id);
        return quantity ? { ...product, quantity: product.quantity - quantity, updatedAt: date, stockEpoch: crypto.randomUUID() } : product;
      });
      let updatedCustomers = records.customers;
      if (hasNamedCustomer(newSale)) {
        const existing = findSaleCustomer(newSale, records.customers);
        const customer: Customer = existing ?? {
          id: 'cust-' + crypto.randomUUID(), name: newSale.customerName, phone: newSale.customerPhone,
          email: saleData.customerEmail, createdAt: date, lastPurchaseDate: date, ...emptyCustomerBalance,
        };
        newSale.customerId = customer.id;
        const balance = customerBalance(customer, currency);
        const updated = saveCustomerBalance({ ...customer, lastPurchaseDate: date }, currency, {
          totalOrders: balance.totalOrders + 1, totalSpent: roundMoney(balance.totalSpent + netTotal),
          receivedMoney: roundMoney(balance.receivedMoney + saleData.amountPaid), pendingMoney: roundMoney(balance.pendingMoney + remainingAmount),
        });
        updatedCustomers = existing
          ? records.customers.map(entry => entry.id === existing.id ? updated : entry)
          : [updated, ...records.customers];
      }
      return { products: stock, customers: updatedCustomers, sales: [newSale, ...records.sales] };
    });
    return saved ? newSale : null;
  };

  const updateSale = async (expected: SaleTransaction, action: 'pay' | 'delete'): Promise<SaleUpdateResult> => {
    let failure: SaleUpdateResult = 'failed';
    const saved = await sync.updateLedger(records => {
      const sale = records.sales.find(entry => entry.id === expected.id);
      if (!sale || sale.amountPaid !== expected.amountPaid || sale.remainingAmount !== expected.remainingAmount ||
          (action === 'pay' && sale.remainingAmount <= 0)) {
        failure = 'changed';
        return null;
      }
      const currency = currencyOf(sale);
      const customer = findSaleCustomer(sale, records.customers);
      if (!customer && records.customers.some(entry => belongsToCustomer(sale, entry))) {
        failure = 'accountMismatch';
        return null;
      }
      const balance = customer && customerBalance(customer, currency);
      const otherSales = records.sales.filter(entry => entry.id !== sale.id);
      let updatedCustomers = records.customers;

      if (customer && balance) {
        const openBalance = sale.remainingAmount > 0
          ? roundMoney(records.sales.reduce((sum, entry) => sum + (currencyOf(entry) === currency &&
            findSaleCustomer(entry, records.customers)?.id === customer.id ? entry.remainingAmount : 0), 0))
          : 0;
        if (openBalance > balance.pendingMoney || (action === 'delete' &&
          (balance.totalOrders < 1 || balance.totalSpent < sale.netTotal || balance.receivedMoney < sale.amountPaid))) {
          failure = 'accountMismatch';
          return null;
        }
        const updatedBalance = action === 'pay' ? {
          ...balance,
          receivedMoney: roundMoney(balance.receivedMoney + sale.remainingAmount),
          pendingMoney: roundMoney(balance.pendingMoney - sale.remainingAmount),
        } : {
          totalOrders: balance.totalOrders - 1,
          totalSpent: roundMoney(balance.totalSpent - sale.netTotal),
          receivedMoney: roundMoney(balance.receivedMoney - sale.amountPaid),
          pendingMoney: roundMoney(balance.pendingMoney - sale.remainingAmount),
        };
        let lastPurchaseDate = customer.lastPurchaseDate;
        if (action === 'delete' && lastPurchaseDate === sale.date.slice(0, 10)) {
          lastPurchaseDate = otherSales.reduce((latest, entry) => {
            const date = entry.date.slice(0, 10);
            return date > latest && findSaleCustomer(entry, records.customers)?.id === customer.id ? date : latest;
          }, customer.createdAt);
        }
        const updated = saveCustomerBalance({ ...customer, lastPurchaseDate }, currency, updatedBalance);
        updatedCustomers = records.customers.map(entry => entry.id === customer.id ? updated : entry);
      }

      if (action === 'pay') {
        const paidSale = { ...sale, amountPaid: roundMoney(sale.amountPaid + sale.remainingAmount), remainingAmount: 0 };
        return { customers: updatedCustomers, sales: records.sales.map(entry => entry.id === sale.id ? paidSale : entry) };
      }
      const returnedCurrency = sale.priceCurrency ?? currency;
      const date = new Date().toISOString().slice(0, 10);
      return {
        sales: otherSales,
        customers: updatedCustomers,
        products: records.products.map(product => {
          const items = sale.items.filter(item => item.productId === product.id);
          if (!items.length) return product;
          const rate = returnedCurrency === currency ? 1 : sale.exchangeRate;
          let quantity = 0;
          let value = 0;
          for (const item of items) {
            const factor = product.packaging ? packingFactor(product.packaging, item.unit) : 1;
            if (!factor) continue;
            const returned = item.stockQuantity ?? item.quantity * factor;
            const historicalFactor = item.stockQuantity === undefined ? factor : 1;
            const unitCost = currencyOf(product) === returnedCurrency
              ? item.stockUnitCost !== undefined ? item.stockUnitCost / historicalFactor
                : rate && rate > 0 ? item.purchasePrice / rate / factor : product.purchasePrice
              : product.purchasePrice;
            quantity += returned;
            value += returned * unitCost;
          }
          if (!quantity) return product;
          return { ...product, quantity: product.quantity + quantity, purchasePrice: averageStockCost(product, quantity, value),
            updatedAt: date, stockEpoch: crypto.randomUUID() };
        }),
      };
    });
    return saved ? 'saved' : failure;
  };

  // ----------------------------------------------------
  // 7. Shop Expenses State & Actions
  // ----------------------------------------------------
  const addExpense = (expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${crypto.randomUUID()}`,
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  // ----------------------------------------------------
  // 8. Utility & Reset Methods
  // ----------------------------------------------------
  return (
    <PharmacyContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        goBack,
        currency: 'AFN',
        setCurrency: () => {},
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        t,
        isRtl,
        currentUser,
        isAuthenticated,
        login,
        logout,
        products,
        categories,
        brands,
        customers,
        suppliers,
        sales,
        expenses,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,
        correctRestock,
        addCategory,
        deleteCategory,
        addBrand,
        deleteBrand,
        recordSale,
        settleSale: sale => updateSale(sale, 'pay'),
        deleteSale: sale => updateSale(sale, 'delete'),
        addCustomer,
        updateCustomer,
        deleteCustomer,
        collectCustomerPayment,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        paySupplierDue,
        addExpense,
        deleteExpense,
        sync,
        formatMoney: money,
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacy = () => {
  const context = useContext(PharmacyContext);
  if (!context) {
    throw new Error('usePharmacy must be used within a PharmacyProvider');
  }
  return context;
};

export function LedgerScope({ children }: { children: React.ReactNode }) {
  const base = usePharmacy();
  const [currency, setCurrency] = useState<Currency>('AFN');
  const matches = (record: { currency?: Currency }) => currencyOf(record) === currency;
  return <PharmacyContext.Provider value={{
    ...base, currency, setCurrency,
    customers: base.customers.map(c => ({ ...c, ...customerBalance(c, currency) })),
    suppliers: base.suppliers.map(s => ({ ...s, ...supplierBalance(s, currency) })),
    sales: base.sales.filter(matches), expenses: base.expenses.filter(matches),
    formatMoney: (amount, denomination = currency) => money(amount, denomination),
    recordSale: sale => base.recordSale({ ...sale, currency }),
    addProduct: (product, posting) => base.addProduct({ ...product, currency }, posting),
    addExpense: expense => base.addExpense({ currency, ...expense }),
    collectCustomerPayment: (id, amount, notes) => base.collectCustomerPayment(id, amount, notes, currency),
    paySupplierDue: (id, amount, notes) => base.paySupplierDue(id, amount, notes, currency),
  }}>{children}</PharmacyContext.Provider>;
}
