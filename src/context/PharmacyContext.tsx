import { supabase } from '../utils/supabase';
import { useCloudRecords } from './useCloudRecords';
import { currencyOf, customerBalance, emptyCustomerBalance, money, roundMoney, saveCustomerBalance, saveSupplierBalance, supplierBalance } from '../utils/money';
import type { Currency, PurchasePosting } from '../types';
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
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>, posting?: PurchasePosting) => Product;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number, posting?: PurchasePosting) => void;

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
    amountPaid: number;
    paymentMethod: 'Cash' | 'Bank' | 'Sarafi' | 'Credit';
    notes?: string;
  }) => Promise<SaleTransaction | null>;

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
    if (!supabase) return { success: false, error: 'Supabase configuration is missing for this deployment.' };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { success: false, error: error.status && error.status >= 500 ? 'Sign-in is unavailable. Try again shortly.' : t.authInvalidCredentials };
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
  const setSales = sync.set('sales');
  const setExpenses = sync.set('expenses');

  // Inventory Actions
  const addProduct = (productData: Omit<Product, 'id' | 'createdAt'>, posting: PurchasePosting = 'stock'): Product => {
    const newProduct: Product = {
      ...productData,
      id: `prod-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    postPurchase(newProduct, newProduct.quantity, posting);
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updatedFields,
              updatedAt: new Date().toISOString().split('T')[0],
            }
          : p
      )
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const adjustStock = (id: string, delta: number, posting: PurchasePosting = 'stock') => {
    const item = products.find(p => p.id === id);
    if (item && delta > 0) postPurchase(item, delta, posting);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newQty = Math.max(0, p.quantity + delta);
          return {
            ...p,
            quantity: newQty,
            updatedAt: new Date().toISOString().split('T')[0],
          };
        }
        return p;
      })
    );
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
    setCustomers(previous => previous.map(customer => {
      if (customer.id !== id) return customer;
      const balance = customerBalance(customer, currency);
      if (!(amount > 0 && amount <= balance.pendingMoney)) return customer;
      return saveCustomerBalance(customer, currency, {
        ...balance, receivedMoney: roundMoney(balance.receivedMoney + amount), pendingMoney: roundMoney(balance.pendingMoney - amount),
      });
    }));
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

  function postPurchase(product: Product, quantity: number, posting: PurchasePosting) {
    if (!product.supplierId || posting === 'stock' || quantity <= 0) return;
    const code = currencyOf(product);
    const amount = roundMoney(product.purchasePrice * quantity);
    setSuppliers(previous => previous.map(supplier => {
      if (supplier.id !== product.supplierId) return supplier;
      const balance = supplierBalance(supplier, code);
      return saveSupplierBalance(supplier, code, {
        totalPurchased: roundMoney(balance.totalPurchased + amount),
        totalPaid: roundMoney(balance.totalPaid + (posting === 'paid' ? amount : 0)),
        balanceOwed: roundMoney(balance.balanceOwed + (posting === 'credit' ? amount : 0)),
      });
    }));
  }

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
    amountPaid: number;
    paymentMethod: 'Cash' | 'Bank' | 'Sarafi' | 'Credit';
    notes?: string;
  }): Promise<SaleTransaction | null> => {
    if (saleData.items.some(item => !products.some(product => product.id === item.productId && product.quantity >= item.quantity))) return null;
    const currency = currencyOf(saleData);
    const netTotal = Math.max(0, roundMoney(saleData.totalSoldPrice - saleData.discountAmount));
    const remainingAmount = Math.max(0, roundMoney(netTotal - saleData.amountPaid));
    const totalCost = saleData.items.reduce((acc, item) => acc + item.purchasePrice * item.quantity, 0);
    const profit = roundMoney(netTotal - totalCost);

    const newSale: SaleTransaction = {
      id: `sale-${crypto.randomUUID()}`,
      currency,
      priceCurrency: saleData.priceCurrency, exchangeRate: saleData.exchangeRate,
      invoiceNumber: `INV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      date: new Date().toISOString(),
      customerName: saleData.customerName || 'Walk-in Patient',
      customerPhone: saleData.customerPhone || 'N/A',
      items: saleData.items,
      totalSoldPrice: saleData.totalSoldPrice,
      discountAmount: saleData.discountAmount,
      netTotal,
      amountPaid: saleData.amountPaid,
      remainingAmount,
      profit,
      paymentMethod: saleData.paymentMethod,
      notes: saleData.notes,
    };

    // 1. Deduct Product Quantities
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const soldItem = saleData.items.find((item) => item.productId === p.id);
        if (soldItem) {
          return {
            ...p,
            quantity: Math.max(0, p.quantity - soldItem.quantity),
            updatedAt: new Date().toISOString().split('T')[0],
          };
        }
        return p;
      })
    );

    // 2. Update Customer Record
    if (saleData.customerName && saleData.customerName.trim().toLowerCase() !== 'walk-in patient') {
      setCustomers((prevCustomers) => {
        const existingIndex = prevCustomers.findIndex(
          (c) =>
            c.name.toLowerCase() === saleData.customerName.trim().toLowerCase() ||
            (!['', '-', 'N/A'].includes(saleData.customerPhone) && c.phone === saleData.customerPhone)
        );

        const date = newSale.date.slice(0, 10);
        const customer: Customer = prevCustomers[existingIndex] ?? {
          id: 'cust-' + crypto.randomUUID(), name: saleData.customerName.trim(), phone: saleData.customerPhone || 'N/A',
          email: saleData.customerEmail, createdAt: date, lastPurchaseDate: date, ...emptyCustomerBalance,
        };
        const balance = customerBalance(customer, currency);
        const updated = saveCustomerBalance({ ...customer, lastPurchaseDate: date }, currency, {
          totalOrders: balance.totalOrders + 1, totalSpent: roundMoney(balance.totalSpent + netTotal),
          receivedMoney: roundMoney(balance.receivedMoney + saleData.amountPaid), pendingMoney: roundMoney(balance.pendingMoney + remainingAmount),
        });
        return existingIndex < 0 ? [updated, ...prevCustomers] : prevCustomers.map((c, i) => i === existingIndex ? updated : c);
      });
    }

    setSales((prev) => [newSale, ...prev]);
    return (await sync.committed()) ? newSale : null;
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
        adjustStock,
        addCategory,
        deleteCategory,
        addBrand,
        deleteBrand,
        recordSale,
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
