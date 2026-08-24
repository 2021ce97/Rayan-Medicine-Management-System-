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
} from '../types';
import { translations, Translations } from '../translations';
import {
  INITIAL_BRANDS,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
  INITIAL_SUPPLIERS,
} from '../data/initialData';

interface PharmacyContextType {
  currentPage: PageId;
  setCurrentPage: (page: PageId) => void;
  currency: string;
  setCurrency: (c: string) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  t: Translations;
  isRtl: boolean;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: SaleTransaction[];
  expenses: Expense[];

  // Product actions
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number, reason?: string) => void;

  // Category & Brand actions
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  addBrand: (name: string) => void;
  deleteBrand: (id: string) => void;

  // Sales & POS actions
  recordSale: (saleData: {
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
  }) => SaleTransaction;

  // Customer actions
  addCustomer: (customer: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent' | 'receivedMoney' | 'pendingMoney' | 'lastPurchaseDate' | 'createdAt'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  collectCustomerPayment: (customerId: string, amount: number, notes?: string) => void;

  // Supplier actions
  addSupplier: (supplier: Omit<Supplier, 'id' | 'totalPurchased' | 'totalPaid' | 'balanceOwed' | 'createdAt'>) => Supplier;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  paySupplierDue: (supplierId: string, amount: number, notes?: string) => void;

  // Expense actions
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;

  // Reset or seed
  resetToSampleData: () => void;
  formatMoney: (amount: number) => string;
}

const PharmacyContext = createContext<PharmacyContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PREFIX = 'medistore_pharma_';

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [currency, setCurrency] = useState<string>(() => {
    return localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}currency`) || 'AFN';
  });
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}language`) as Language;
    return saved && (saved === 'en' || saved === 'da' || saved === 'ps') ? saved : 'da';
  });

  const isRtl = language === 'da' || language === 'ps';
  const t = translations[language] || translations.en;

  // Sync RTL direction on root HTML document
  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}language`, language);
  }, [language, isRtl]);

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}products`);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}categories`);
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [brands, setBrands] = useState<Brand[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}brands`);
    return saved ? JSON.parse(saved) : INITIAL_BRANDS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}customers`);
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}suppliers`);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [sales, setSales] = useState<SaleTransaction[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}sales`);
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}expenses`);
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}currency`, currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}products`, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}categories`, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}brands`, JSON.stringify(brands));
  }, [brands]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}customers`, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}suppliers`, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}sales`, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}expenses`, JSON.stringify(expenses));
  }, [expenses]);

  const formatMoney = (amount: number): string => {
    const formatted = Math.round(amount).toLocaleString();
    return `${formatted} ${currency}`;
  };

  // Product operations
  const addProduct = (prodData: Omit<Product, 'id' | 'createdAt'>): Product => {
    const newProduct: Product = {
      ...prodData,
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updated, updatedAt: new Date().toISOString().split('T')[0] } : p))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const adjustStock = (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newQty = Math.max(0, p.quantity + delta);
          return { ...p, quantity: newQty };
        }
        return p;
      })
    );
  };

  // Category operations
  const addCategory = (name: string) => {
    if (!name.trim()) return;
    const exists = categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return;
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Brand operations
  const addBrand = (name: string) => {
    if (!name.trim()) return;
    const exists = brands.some((b) => b.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return;
    const newBrand: Brand = {
      id: `br-${Date.now()}`,
      name: name.trim(),
    };
    setBrands((prev) => [...prev, newBrand]);
  };

  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
  };

  // Record a Sale Transaction & Automatically update/insert customer & deduct stock
  const recordSale = (saleData: {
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
  }): SaleTransaction => {
    const netTotal = Math.max(0, saleData.totalSoldPrice - saleData.discountAmount);
    const remainingAmount = Math.max(0, netTotal - saleData.amountPaid);
    const totalCost = saleData.items.reduce((sum, item) => sum + item.purchasePrice * item.quantity, 0);
    const totalProfit = netTotal - totalCost;

    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(sales.length + 1).padStart(4, '0')}`;
    const newSale: SaleTransaction = {
      id: `sale-${Date.now()}`,
      invoiceNumber,
      date: new Date().toISOString(),
      customerName: saleData.customerName.trim() || 'Walk-in Customer',
      customerPhone: saleData.customerPhone.trim() || '-',
      items: saleData.items,
      totalSoldPrice: saleData.totalSoldPrice,
      discountAmount: saleData.discountAmount,
      netTotal,
      amountPaid: saleData.amountPaid,
      remainingAmount,
      profit: totalProfit,
      paymentMethod: saleData.paymentMethod,
      notes: saleData.notes,
    };

    // 1. Deduct Product Stock
    setProducts((prev) =>
      prev.map((prod) => {
        const soldItem = saleData.items.find((it) => it.productId === prod.id);
        if (soldItem) {
          return {
            ...prod,
            quantity: Math.max(0, prod.quantity - soldItem.quantity),
          };
        }
        return prod;
      })
    );

    // 2. Automatically Add or Update Customer in Customers directory
    const cName = saleData.customerName.trim() || 'Walk-in Customer';
    const cPhone = saleData.customerPhone.trim() || '-';

    setCustomers((prevCustomers) => {
      // Find customer by name or phone
      const existingIndex = prevCustomers.findIndex(
        (c) =>
          c.name.toLowerCase() === cName.toLowerCase() ||
          (cPhone !== '-' && c.phone === cPhone)
      );

      if (existingIndex >= 0) {
        const existing = prevCustomers[existingIndex];
        const updatedCustomer: Customer = {
          ...existing,
          totalOrders: existing.totalOrders + 1,
          totalSpent: existing.totalSpent + netTotal,
          receivedMoney: existing.receivedMoney + saleData.amountPaid,
          pendingMoney: existing.pendingMoney + remainingAmount,
          lastPurchaseDate: new Date().toISOString().split('T')[0],
        };
        const updatedList = [...prevCustomers];
        updatedList[existingIndex] = updatedCustomer;
        return updatedList;
      } else {
        const newCustomer: Customer = {
          id: `cust-${Date.now()}`,
          name: cName,
          phone: cPhone,
          email: saleData.customerEmail || '',
          address: '',
          totalOrders: 1,
          totalSpent: netTotal,
          receivedMoney: saleData.amountPaid,
          pendingMoney: remainingAmount,
          lastPurchaseDate: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString().split('T')[0],
        };
        return [newCustomer, ...prevCustomers];
      }
    });

    // 3. Save Sale
    setSales((prev) => [newSale, ...prev]);

    return newSale;
  };

  // Customer handlers
  const addCustomer = (customerData: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent' | 'receivedMoney' | 'pendingMoney' | 'lastPurchaseDate' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust-${Date.now()}`,
      totalOrders: 0,
      totalSpent: 0,
      receivedMoney: 0,
      pendingMoney: 0,
      lastPurchaseDate: '-',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
  };

  const updateCustomer = (id: string, updated: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const collectCustomerPayment = (customerId: string, amount: number) => {
    if (amount <= 0) return;
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          const newPending = Math.max(0, c.pendingMoney - amount);
          return {
            ...c,
            receivedMoney: c.receivedMoney + amount,
            pendingMoney: newPending,
          };
        }
        return c;
      })
    );
  };

  // Supplier handlers
  const addSupplier = (supplierData: Omit<Supplier, 'id' | 'totalPurchased' | 'totalPaid' | 'balanceOwed' | 'createdAt'>): Supplier => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`,
      totalPurchased: 0,
      totalPaid: 0,
      balanceOwed: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setSuppliers((prev) => [newSupplier, ...prev]);
    return newSupplier;
  };

  const updateSupplier = (id: string, updated: Partial<Supplier>) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
    );
  };

  const deleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const paySupplierDue = (supplierId: string, amount: number) => {
    if (amount <= 0) return;
    setSuppliers((prev) =>
      prev.map((s) => {
        if (s.id === supplierId) {
          const newOwed = Math.max(0, s.balanceOwed - amount);
          return {
            ...s,
            totalPaid: s.totalPaid + amount,
            balanceOwed: newOwed,
          };
        }
        return s;
      })
    );
  };

  // Expense handlers
  const addExpense = (expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const resetToSampleData = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setBrands(INITIAL_BRANDS);
    setCustomers(INITIAL_CUSTOMERS);
    setSuppliers(INITIAL_SUPPLIERS);
    setSales(INITIAL_SALES);
    setExpenses(INITIAL_EXPENSES);
  };

  return (
    <PharmacyContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        currency,
        setCurrency,
        language,
        setLanguage,
        t,
        isRtl,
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
        resetToSampleData,
        formatMoney,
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
