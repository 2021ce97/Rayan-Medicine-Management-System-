import { Language } from '../types';

export interface Translations {
  // App & Header
  appName: string;
  appSubtitle: string;
  systemOnline: string;
  resetData: string;
  resetConfirm: string;
  quickSale: string;
  addProduct: string;
  currency: string;
  language: string;
  notifications: string;
  warnings: string;
  noAlerts: string;
  viewAllInventory: string;
  lowStockAlertMsg: string;
  expiringSoonAlertMsg: string;

  // Navigation
  navMainManagement: string;
  navDashboard: string;
  navAddProduct: string;
  navMakeSale: string;
  navInventory: string;
  navCustomers: string;
  navSuppliers: string;
  navAccounts: string;
  navExpenses: string;
  navSarafiBank: string;

  // Page Headers
  dashTitle: string;
  dashSubtitle: string;
  addProductTitle: string;
  addProductSubtitle: string;
  posTitle: string;
  posSubtitle: string;
  inventoryTitle: string;
  inventorySubtitle: string;
  customersTitle: string;
  customersSubtitle: string;
  suppliersTitle: string;
  suppliersSubtitle: string;
  accountsTitle: string;
  accountsSubtitle: string;
  expensesTitle: string;
  expensesSubtitle: string;
  sarafiTitle: string;
  sarafiSubtitle: string;

  // Dashboard Overview
  liveOverview: string;
  liveOverviewDesc: string;
  filterPeriod: string;
  last7Days: string;
  last30Days: string;
  allTime: string;
  keySummaries: string;

  // 12 Bento Stat Rectangles
  dailyRevenue: string;
  dailyRevenueSub: string;
  pendingDues: string;
  pendingDuesSub: string;
  lowStockAlerts: string;
  lowStockAlertsSub: string;
  outOfStockSub: string;
  spendMoney: string;
  spendMoneySub: string;
  receivedMoney: string;
  receivedMoneySub: string;
  stockItems: string;
  stockItemsSub: string;
  stockValue: string;
  stockValueSub: string;
  stockOut: string;
  stockOutSub: string;
  stockIn: string;
  stockInSub: string;
  totalProfit: string;
  totalProfitSub: string;
  shopExpensesLoss: string;
  shopExpensesLossSub: string;
  receivableMoney: string;
  receivableMoneySub: string;

  // Dashboard Charts & Tables
  chartRevenueAnalysis: string;
  chartRevenueDesc: string;
  chartRevenueLegend: string;
  chartProfitLegend: string;
  chartExpenseLegend: string;
  chartCategoryTitle: string;
  chartCategoryDesc: string;
  tableLowStockTitle: string;
  tableRecentSalesTitle: string;
  tableColMedicine: string;
  tableColCategory: string;
  tableColInStock: string;
  tableColExpiry: string;
  tableColAction: string;
  tableColInvoice: string;
  tableColCustomer: string;
  tableColTotal: string;
  tableColPaidDue: string;
  tableColProfit: string;
  tableColReceipt: string;
  restockBtn: string;
  fullPaidBadge: string;
  dueLabel: string;
  noSalesYet: string;
  allStockHealthy: string;

  // POS / Make Sale
  posCustomerInfo: string;
  posCustomerName: string;
  posCustomerPhone: string;
  posCustomerEmail: string;
  posWalkIn: string;
  posSelectOrType: string;
  posSearchMedicine: string;
  posSearchPlaceholder: string;
  posAllCategories: string;
  posCartTitle: string;
  posCartEmpty: string;
  posUnit: string;
  posQty: string;
  posPrice: string;
  posDiscount: string;
  posSubtotal: string;
  posTotalDiscount: string;
  posNetTotal: string;
  posAmountPaid: string;
  posRemainingDue: string;
  posPaymentMethod: string;
  posMethodCash: string;
  posMethodBank: string;
  posMethodSarafi: string;
  posMethodCredit: string;
  posEstProfit: string;
  posNotes: string;
  posNotesPlaceholder: string;
  posCompleteSale: string;
  posClearCart: string;
  posAddCustomItem: string;

  // Add Product Form
  addProdFormTitle: string;
  addProdFormDesc: string;
  prodName: string;
  prodGenericName: string;
  prodCategory: string;
  prodSelectCategory: string;
  prodUnit: string;
  prodManufacturer: string;
  prodSupplier: string;
  prodSelectSupplier: string;
  prodPurchasePrice: string;
  prodSellPrice: string;
  prodInitialQty: string;
  prodLowStockThreshold: string;
  prodBatchNo: string;
  prodExpiryDate: string;
  prodSaveBtn: string;
  prodSavedSuccess: string;
  categoryManagerTitle: string;
  categoryManagerDesc: string;
  categoryNamePlaceholder: string;
  addCategoryBtn: string;
  existingCategories: string;

  // Inventory View
  invSearchPlaceholder: string;
  invFilterAll: string;
  invFilterLowStock: string;
  invFilterExpiring: string;
  invFilterExpired: string;
  invBatchNo: string;
  invAdjustStock: string;
  invEditProduct: string;
  invDeleteProduct: string;
  invDeleteConfirm: string;
  invAdjustModalTitle: string;
  invCurrentQty: string;
  invAdjustType: string;
  invAddStock: string;
  invDeductStock: string;
  invAdjustmentAmount: string;
  invAdjustReason: string;
  invSaveAdjustment: string;
  invCancel: string;

  // Customers View
  custSearchPlaceholder: string;
  custAddNew: string;
  custName: string;
  custPhone: string;
  custTotalOrders: string;
  custTotalSpent: string;
  custReceivedPaid: string;
  custPendingDebt: string;
  custLastPurchase: string;
  custCollectPayment: string;
  custCollectModalTitle: string;
  custCollectAmount: string;
  custConfirmCollect: string;
  custNoPendingDebt: string;

  // Suppliers View
  supSearchPlaceholder: string;
  supAddNew: string;
  supCompany: string;
  supContactPerson: string;
  supTotalPurchased: string;
  supTotalPaid: string;
  supBalanceOwed: string;
  supPayDueBtn: string;
  supPayModalTitle: string;
  supPayAmount: string;
  supConfirmPay: string;
  supNoOwedBalance: string;

  // Accounts & Dues View
  accTotalReceivable: string;
  accTotalPayable: string;
  accNetShopPosition: string;
  accCustomerDuesTab: string;
  accSupplierDuesTab: string;
  accFinancialBreakdown: string;

  // Expenses View
  expAddNew: string;
  expPurpose: string;
  expCategory: string;
  expSpentBy: string;
  expAmount: string;
  expDate: string;
  expNotes: string;
  expTotalMonthly: string;
  expRecordedList: string;
  expSaveBtn: string;

  // Sarafi / Bank
  sarafiHeading: string;
  sarafiDesc: string;
  sarafiBadge: string;

  // Receipt Modal
  receiptTitle: string;
  receiptPrint: string;
  receiptClose: string;
  receiptPharmacyName: string;
  receiptSubHeader: string;
  receiptAddress: string;
  receiptInvoice: string;
  receiptDate: string;
  receiptCustomer: string;
  receiptPhone: string;
  receiptItem: string;
  receiptQty: string;
  receiptPrice: string;
  receiptTotal: string;
  receiptSubtotal: string;
  receiptDiscount: string;
  receiptNetTotal: string;
  receiptPaid: string;
  receiptRemaining: string;
  receiptFullySettled: string;
  receiptThankYou: string;
  receiptPolicy: string;

  // Compatibility & Dashboard shortcuts
  pharmacyOverview: string;
  liveTrackingSubtitle: string;
  keyFinancialRectangles: string;
  salesToday: string;
  ordersOnCredit: string;
  criticalItems: string;
  outOfStock: string;
  suppliers: string;
  expShort: string;
  cashInRegister: string;
  skus: string;
  medicineUnitsOnShelf: string;
  retailValuePotential: string;
  unitsLabel: string;
  totalSalesVal: string;
  activeUnits: string;
  dispensedUnits: string;
  grossProfit: string;
  netProfit: string;
  shopExpensesDesc: string;
  fromCustomersCount: string;
  revenueProfitAnalysis: string;
  financialComparisonSubtitle: string;
  revenue: string;
  profit: string;
  expense: string;
  stockByCategory: string;
  stockDistributionSubtitle: string;
  quantity: string;
  lowStockExpiryTable: string;
  medicineName: string;
  category: string;
  inStock: string;
  expiryDate: string;
  action: string;
  allStockGood: string;
  recentSalesInvoices: string;
  makeNewSale: string;
  invoice: string;
  customer: string;
  total: string;
  paidDue: string;
  due: string;
  fullPaid: string;
  receipt: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'MediStore Rx',
    appSubtitle: 'Drugs & Pharmacy DB',
    systemOnline: 'System Online',
    resetData: 'Reset Data',
    resetConfirm: 'Reset system data to initial sample database?',
    quickSale: 'New Sale',
    addProduct: 'Add Product',
    currency: 'Currency',
    language: 'Language',
    notifications: 'Notifications',
    warnings: 'Warnings',
    noAlerts: 'No urgent stock or expiry alerts at this time.',
    viewAllInventory: 'View all inventory →',
    lowStockAlertMsg: 'Low stock: Only',
    expiringSoonAlertMsg: 'Expiring soon:',

    navMainManagement: 'Main Management',
    navDashboard: 'Dashboard',
    navAddProduct: 'Add Product',
    navMakeSale: 'Make Sale (POS)',
    navInventory: 'STOCK / Inventory',
    navCustomers: 'Customers',
    navSuppliers: 'Suppliers',
    navAccounts: 'Accounts & Dues',
    navExpenses: 'Shop Expenses',
    navSarafiBank: 'Sarafi / Bank',

    dashTitle: 'Pharmacy Dashboard',
    dashSubtitle: 'Real-time overview of revenue, stock value, orders, and financial health',
    addProductTitle: 'Add New Medicine / Drug Item',
    addProductSubtitle: 'Register pharmaceutical products, manage categories and manufacturer brands',
    posTitle: 'Point of Sale (POS) Billing',
    posSubtitle: 'Process customer sales, auto-calculate dues & profit, and generate receipts',
    inventoryTitle: 'Medicine Stock & Inventory',
    inventorySubtitle: 'Track current drug quantities, batch numbers, expiry dates, and restock items',
    customersTitle: 'Customers Directory & Ledger',
    customersSubtitle: 'Track customer purchase history, received payments, and pending dues',
    suppliersTitle: 'Pharmaceutical Suppliers',
    suppliersSubtitle: 'Manage medicine distributors, purchase orders, contacts, and payable balances',
    accountsTitle: 'Accounts & Dues Management',
    accountsSubtitle: 'Track customer receivables, supplier payables, and overall shop ledger balance',
    expensesTitle: 'Shop Operating Expenses',
    expensesSubtitle: 'Log and monitor daily shop withdrawals, rent, utilities, and staff salaries',
    sarafiTitle: 'Sarafi / Banking Services',
    sarafiSubtitle: 'Money exchange and banking ledger integration',

    liveOverview: 'Pharmacy Live Overview',
    liveOverviewDesc: 'Live database tracking for medicines, sales transactions, supplier dues, and cash flow.',
    filterPeriod: 'Filter Period:',
    last7Days: 'Last 7 Days',
    last30Days: 'Last 30 Days',
    allTime: 'All-Time',
    keySummaries: 'Key Financial & Inventory Rectangular Summaries',

    dailyRevenue: 'Daily Revenue',
    dailyRevenueSub: '{count} sales recorded today',
    pendingDues: 'Pending Dues',
    pendingDuesSub: '{count} orders on partial credit',
    lowStockAlerts: 'Low-Stock Alerts',
    lowStockAlertsSub: 'items critical',
    outOfStockSub: 'completely out of stock',
    spendMoney: 'Spend Money',
    spendMoneySub: 'Suppliers: {sup} | Exp: {exp}',
    receivedMoney: 'Received Money',
    receivedMoneySub: 'Actual cash collected in register',
    stockItems: 'Stock Items',
    stockItemsSub: 'Total {units} medicine units in shelf',
    stockValue: 'Stock Value',
    stockValueSub: 'Retail sell potential: {sell}',
    stockOut: 'Stock Out (Sold)',
    stockOutSub: 'Total sales value: {val}',
    stockIn: 'Stock IN (Cumulative)',
    stockInSub: '{active} active + {dispensed} dispensed',
    totalProfit: 'Total Profit',
    totalProfitSub: 'Gross: {gross} | Net after exp',
    shopExpensesLoss: 'Shop Expenses (Loss)',
    shopExpensesLossSub: 'Rent, electric, staff, refreshments',
    receivableMoney: 'Receivable Money',
    receivableMoneySub: 'Total unpaid debt from {count} customers',

    chartRevenueAnalysis: 'Revenue, Profit & Expense Analysis',
    chartRevenueDesc: 'Visual comparison of revenue intake, net profit margin, and expenses',
    chartRevenueLegend: 'Revenue',
    chartProfitLegend: 'Profit',
    chartExpenseLegend: 'Expense',
    chartCategoryTitle: 'Inventory Stock by Category',
    chartCategoryDesc: 'Distribution of available drug stock units',
    tableLowStockTitle: 'Low Stock & Expiry Rectangular Table',
    tableRecentSalesTitle: 'Recent Sales & Invoices',
    tableColMedicine: 'Medicine Name',
    tableColCategory: 'Category',
    tableColInStock: 'In Stock',
    tableColExpiry: 'Expiry',
    tableColAction: 'Action',
    tableColInvoice: 'Invoice',
    tableColCustomer: 'Customer',
    tableColTotal: 'Total',
    tableColPaidDue: 'Paid / Due',
    tableColProfit: 'Profit',
    tableColReceipt: 'View',
    restockBtn: 'Restock',
    fullPaidBadge: 'Full Paid',
    dueLabel: 'Due:',
    noSalesYet: 'No sales recorded yet. Click Make Sale to record your first transaction.',
    allStockHealthy: 'All medicine inventory levels and expiry dates are in good standing.',

    posCustomerInfo: 'Customer & Invoice Details',
    posCustomerName: 'Customer Name',
    posCustomerPhone: 'Phone Number',
    posCustomerEmail: 'Email Address',
    posWalkIn: 'Walk-in Customer',
    posSelectOrType: 'Select existing or type new customer...',
    posSearchMedicine: 'Search Medicine / Drug',
    posSearchPlaceholder: 'Search by brand name, generic formula, or category...',
    posAllCategories: 'All Categories',
    posCartTitle: 'Current Sale Items',
    posCartEmpty: 'No items in cart. Select medicines from the list.',
    posUnit: 'Unit',
    posQty: 'Qty',
    posPrice: 'Price',
    posDiscount: 'Discount',
    posSubtotal: 'Subtotal',
    posTotalDiscount: 'Total Discount',
    posNetTotal: 'Net Total',
    posAmountPaid: 'Amount Paid',
    posRemainingDue: 'Remaining Due (Credit)',
    posPaymentMethod: 'Payment Method',
    posMethodCash: 'Cash',
    posMethodBank: 'Bank',
    posMethodSarafi: 'Sarafi',
    posMethodCredit: 'Credit',
    posEstProfit: 'Estimated Profit',
    posNotes: 'Transaction Notes',
    posNotesPlaceholder: 'Optional instructions or payment terms...',
    posCompleteSale: 'Complete Sale & Print Receipt',
    posClearCart: 'Clear Cart',
    posAddCustomItem: 'Quick Add Item',

    addProdFormTitle: 'Medicine Product Details',
    addProdFormDesc: 'Fill out medication attributes for inventory and retail billing.',
    prodName: 'Medicine / Trade Name',
    prodGenericName: 'Generic Formula / Active Ingredient',
    prodCategory: 'Category',
    prodSelectCategory: 'Select Category...',
    prodUnit: 'Dispensing Unit',
    prodManufacturer: 'Manufacturer / Brand',
    prodSupplier: 'Supplier Distributor',
    prodSelectSupplier: 'Select Supplier...',
    prodPurchasePrice: 'Purchase Price (Cost)',
    prodSellPrice: 'Retail Sell Price',
    prodInitialQty: 'Initial Stock Quantity',
    prodLowStockThreshold: 'Low Stock Alert Threshold',
    prodBatchNo: 'Batch / Lot Number',
    prodExpiryDate: 'Expiry Date',
    prodSaveBtn: 'Save Medicine to Database',
    prodSavedSuccess: 'Medicine successfully saved to inventory!',
    categoryManagerTitle: 'Category & Group Builder',
    categoryManagerDesc: 'Create categories to classify pharmacy products and drugs.',
    categoryNamePlaceholder: 'e.g. Antibiotics, Painkiller...',
    addCategoryBtn: 'Add Category',
    existingCategories: 'Existing Categories',

    invSearchPlaceholder: 'Search medicine by name, generic formula, or batch...',
    invFilterAll: 'All Items',
    invFilterLowStock: 'Low Stock Alert',
    invFilterExpiring: 'Expiring Soon (90d)',
    invFilterExpired: 'Expired Items',
    invBatchNo: 'Batch No.',
    invAdjustStock: 'Adjust Stock',
    invEditProduct: 'Edit Product',
    invDeleteProduct: 'Delete',
    invDeleteConfirm: 'Are you sure you want to remove this medicine from inventory?',
    invAdjustModalTitle: 'Adjust Medicine Stock Quantity',
    invCurrentQty: 'Current in stock:',
    invAdjustType: 'Adjustment Operation',
    invAddStock: 'Add Stock (Stock IN)',
    invDeductStock: 'Deduct Stock (Damage/Return)',
    invAdjustmentAmount: 'Units Count',
    invAdjustReason: 'Reason / Note',
    invSaveAdjustment: 'Apply Stock Adjustment',
    invCancel: 'Cancel',

    custSearchPlaceholder: 'Search customers by name or phone...',
    custAddNew: 'Add New Customer',
    custName: 'Customer Name',
    custPhone: 'Phone',
    custTotalOrders: 'Total Invoices',
    custTotalSpent: 'Total Spent',
    custReceivedPaid: 'Received Money',
    custPendingDebt: 'Pending Balance (Dues)',
    custLastPurchase: 'Last Purchase',
    custCollectPayment: 'Collect Due Payment',
    custCollectModalTitle: 'Collect Customer Outstanding Dues',
    custCollectAmount: 'Payment Amount Received',
    custConfirmCollect: 'Confirm Collection',
    custNoPendingDebt: 'No outstanding dues for this customer.',

    supSearchPlaceholder: 'Search suppliers by company or contact...',
    supAddNew: 'Add New Supplier',
    supCompany: 'Company / Distributor',
    supContactPerson: 'Contact Person',
    supTotalPurchased: 'Total Purchased',
    supTotalPaid: 'Total Paid',
    supBalanceOwed: 'Balance Owed (Payable)',
    supPayDueBtn: 'Pay Supplier Due',
    supPayModalTitle: 'Settle Supplier Due Payment',
    supPayAmount: 'Payment Amount to Pay',
    supConfirmPay: 'Record Supplier Payment',
    supNoOwedBalance: 'No outstanding debt owed to this supplier.',

    accTotalReceivable: 'Total Customer Receivables (Dues to Collect)',
    accTotalPayable: 'Total Supplier Payables (Debts to Pay)',
    accNetShopPosition: 'Net Dues & Credit Working Position',
    accCustomerDuesTab: 'Customer Receivables',
    accSupplierDuesTab: 'Supplier Payables',
    accFinancialBreakdown: 'Financial Accounts & Ledgers',

    expAddNew: 'Record New Shop Expense',
    expPurpose: 'Expense Purpose / Title',
    expCategory: 'Expense Category',
    expSpentBy: 'Person Taking Money / Spent By',
    expAmount: 'Expense Amount',
    expDate: 'Expense Date',
    expNotes: 'Notes',
    expTotalMonthly: 'Total Shop Operating Expenses',
    expRecordedList: 'Shop Expenses Log & Withdrawals',
    expSaveBtn: 'Save Expense Record',

    sarafiHeading: 'Sarafi & Banking Module',
    sarafiDesc: 'Hawala exchange rates, currency transfers, and bank balances integration.',
    sarafiBadge: 'Sarafi Exchange & Bank Accounts Integration Placeholder',

    receiptTitle: 'Sale Receipt',
    receiptPrint: 'Print Receipt',
    receiptClose: 'Close Receipt',
    receiptPharmacyName: 'MEDISTORE PHARMACY',
    receiptSubHeader: 'Licensed Pharmacy & Prescription Dispensary',
    receiptAddress: 'Main Hospital Road, City Central | Tel: +93 70 123 4567',
    receiptInvoice: 'Invoice:',
    receiptDate: 'Date:',
    receiptCustomer: 'Customer:',
    receiptPhone: 'Phone:',
    receiptItem: 'Item',
    receiptQty: 'Qty',
    receiptPrice: 'Price',
    receiptTotal: 'Total',
    receiptSubtotal: 'Subtotal:',
    receiptDiscount: 'Discount:',
    receiptNetTotal: 'Net Total:',
    receiptPaid: 'Amount Paid:',
    receiptRemaining: 'Remaining Due / Credit:',
    receiptFullySettled: 'Payment Status: Fully Settled',
    receiptThankYou: 'Thank you for choosing MediStore Pharmacy!',
    receiptPolicy: "Medicines once sold cannot be returned without original receipt & doctor's note.",

    // Compatibility & Dashboard shortcuts
    pharmacyOverview: 'Pharmacy Live Overview',
    liveTrackingSubtitle: 'Live database tracking for medicines, sales transactions, supplier dues, and cash flow.',
    keyFinancialRectangles: 'Key Financial & Inventory Rectangular Summaries',
    salesToday: 'sales today',
    ordersOnCredit: 'orders on partial credit',
    criticalItems: 'items critical',
    outOfStock: 'completely out of stock',
    suppliers: 'Suppliers',
    expShort: 'Exp',
    cashInRegister: 'Actual cash collected in register',
    skus: 'Medications',
    medicineUnitsOnShelf: 'medicine units on shelf',
    retailValuePotential: 'Retail sell potential',
    unitsLabel: 'units',
    totalSalesVal: 'Total sales value',
    activeUnits: 'active',
    dispensedUnits: 'dispensed',
    grossProfit: 'Gross',
    netProfit: 'Net after exp',
    shopExpensesDesc: 'Rent, electric, staff, refreshments',
    fromCustomersCount: 'Total unpaid debt from {count} customers',
    revenueProfitAnalysis: 'Revenue, Profit & Expense Analysis',
    financialComparisonSubtitle: 'Visual comparison of revenue intake, net profit margin, and expenses',
    revenue: 'Revenue',
    profit: 'Profit',
    expense: 'Expense',
    stockByCategory: 'Inventory Stock by Category',
    stockDistributionSubtitle: 'Distribution of available drug stock units',
    quantity: 'Quantity',
    lowStockExpiryTable: 'Critical Low Stock & Expiring Drug Alerts',
    medicineName: 'Medicine Name',
    category: 'Category',
    inStock: 'In Stock',
    expiryDate: 'Expiry Date',
    action: 'Action',
    allStockGood: 'All medicine inventory levels and expiry dates are in good standing.',
    recentSalesInvoices: 'Recent Sales & Invoices',
    makeNewSale: 'Make Sale',
    invoice: 'Invoice',
    customer: 'Customer',
    total: 'Total',
    paidDue: 'Paid / Due',
    due: 'Due',
    fullPaid: 'Full Paid',
    receipt: 'Receipt',
  },

  da: {
    appName: 'مدی‌استور آرایکس',
    appSubtitle: 'دیتابیس مدیریت ادویه و دواخانه',
    systemOnline: 'سیستم آنلاین و فعال',
    resetData: 'تنظیم مجدد معلومات',
    resetConfirm: 'آیا می‌خواهید تمام معلومات سیستم به معلومات اولیه دواخانه تنظیم شود؟',
    quickSale: 'فروش جدید',
    addProduct: 'افزودن دوا',
    currency: 'واحد پول',
    language: 'انتخاب زبان',
    notifications: 'اعلانات و هشدارها',
    warnings: 'هشدار',
    noAlerts: 'در حال حاضر هیچ ادویه در حالت خطر کمبود یا تاریخ‌گذشتگی قرار ندارد.',
    viewAllInventory: 'مشاهده تمام گدام ←',
    lowStockAlertMsg: 'کمبود موجودی: فقط',
    expiringSoonAlertMsg: 'نزدیک به تاریخ انقضا:',

    navMainManagement: 'بخش‌های اصلی مدیریت',
    navDashboard: 'داشبورد عمومی',
    navAddProduct: 'ثبت ادویه جدید',
    navMakeSale: 'ثبت فروش (POS)',
    navInventory: 'گدام و موجودی ادویه',
    navCustomers: 'مشتریان و بقایا',
    navSuppliers: 'شرکت‌های ادویه‌جات',
    navAccounts: 'حسابداری و طلبات',
    navExpenses: 'مصارف دواخانه',
    navSarafiBank: 'صرافی و بانک',

    dashTitle: 'داشبورد عمومی دواخانه',
    dashSubtitle: 'گزارش لحظه‌ای عواید، ارزش گدام، فروشات و وضعیت مالی دواخانه',
    addProductTitle: 'ثبت و راجستر ادویه جدید',
    addProductSubtitle: 'ورود معلومات مکمل دواها، فرمول جنریک، دسته‌بندی‌ها و شرکت‌های سازنده',
    posTitle: 'بخش فروش و صدور بل (POS)',
    posSubtitle: 'محاسبه سریع فاکتور مشتری، تخفیف، مفاد خالص و چاپ بل دواخانه',
    inventoryTitle: 'گدام و موجودی ادویه',
    inventorySubtitle: 'نظارت بر تعداد اقلام دوا، لوت نمبر، تاریخ انقضا و افزودن موجودی',
    customersTitle: 'دفتر مشتریان و حسابات',
    customersSubtitle: 'پیگیری سوابق خرید مشتریان، پول‌های دریافت شده و طلبات باقی‌مانده',
    suppliersTitle: 'شرکت‌های تورید کننده ادویه',
    suppliersSubtitle: 'مدیریت شرکت‌های ادویه‌جات، فاکتورهای وارده و تصفیه بدهی‌ها',
    accountsTitle: 'مدیریت حسابات، طلب و قرض',
    accountsSubtitle: 'کنترل طلبات از مشتریان، بدهی به شرکت‌ها و توازن مالی دواخانه',
    expensesTitle: 'مصارف و هزینه‌های روزانه دواخانه',
    expensesSubtitle: 'ثبت برداشت‌های روزانه، کرایه، برق، معاش پرسنل و مصارف متفرقه',
    sarafiTitle: 'خدمات صرافی و حسابات بانکی',
    sarafiSubtitle: 'حواله‌جات اسعاری، نرخ‌های تبادله و ادغام حساب‌های بانکی',

    liveOverview: 'نمای کلی و زنده دواخانه',
    liveOverviewDesc: 'نظارت هوشمند بر گردش مالی ادویه، فاکتورهای فروش، بقایای شرکت‌ها و دخل نقد.',
    filterPeriod: 'فیلتر زمان:',
    last7Days: '۷ روز گذشته',
    last30Days: '۳۰ روز گذشته',
    allTime: 'تمام مدت',
    keySummaries: 'خلاصه کارت‌های مدیریتی و مالی دواخانه',

    dailyRevenue: 'عواید روزانه',
    dailyRevenueSub: '{count} فروش امروز ثبت گردید',
    pendingDues: 'طلب باقی‌مانده از مشتریان',
    pendingDuesSub: '{count} فاکتور به صورت باقی یا قرضه',
    lowStockAlerts: 'هشدارهای کمبود موجودی',
    lowStockAlertsSub: 'قلم دوا رو به اتمام',
    outOfStockSub: 'قلم کاملاً خلاص شده',
    spendMoney: 'مجموعه پرداختی‌ها و مصارف',
    spendMoneySub: 'شرکت‌ها: {sup} | مصارف: {exp}',
    receivedMoney: 'پول دریافت شده (نقد)',
    receivedMoneySub: 'مجموع پول نقد وصول شده در دخل',
    stockItems: 'تعداد اقلام دوا در گدام',
    stockItemsSub: 'مجموعاً {units} دانه/بسته در تاقچه‌ها',
    stockValue: 'ارزش مجموعی گدام',
    stockValueSub: 'ارزش به نرخ پرچون‌فروشی: {sell}',
    stockOut: 'تعداد ادویه فروخته شده',
    stockOutSub: 'ارزش مجموعی فروش: {val}',
    stockIn: 'مجموع ادویه وارده به گدام',
    stockInSub: '{active} موجود + {dispensed} فروخته شده',
    totalProfit: 'مفاد خالص',
    totalProfitSub: 'ناخالص: {gross} | خالص بعد از مصارف',
    shopExpensesLoss: 'مصارف دواخانه (ضرر/هزینه)',
    shopExpensesLossSub: 'کرایه، برق، معاشات پرسنل، چای و مصارف',
    receivableMoney: 'مجموع طلبات دواخانه',
    receivableMoneySub: 'قرضه باقی‌مانده از {count} نفر مشتری',

    chartRevenueAnalysis: 'تحلیل عواید، مفاد و مصارف',
    chartRevenueDesc: 'مقایسه تصویری درآمد ناخالص، حاشیه مفاد و هزینه‌های جاری',
    chartRevenueLegend: 'عواید',
    chartProfitLegend: 'مفاد خالص',
    chartExpenseLegend: 'مصارف',
    chartCategoryTitle: 'توزیع موجودی گدام بر اساس دسته‌بندی',
    chartCategoryDesc: 'تعداد بسته‌های دوایی موجود در هر بخش',
    tableLowStockTitle: 'جدول ادویه رو به اتمام و نزدیک انقضا',
    tableRecentSalesTitle: 'آخرین فاکتورها و فروشات ثبت شده',
    tableColMedicine: 'نام دوا / اقلام',
    tableColCategory: 'دسته‌بندی',
    tableColInStock: 'موجودی',
    tableColExpiry: 'تاریخ انقضا',
    tableColAction: 'عملیات',
    tableColInvoice: 'شماره بل',
    tableColCustomer: 'مشتری',
    tableColTotal: 'مجموعه',
    tableColPaidDue: 'پرداخت / باقیمانده',
    tableColProfit: 'مفاد',
    tableColReceipt: 'بل',
    restockBtn: 'افزودن موجودی',
    fullPaidBadge: 'تصفیه کامل',
    dueLabel: 'باقی:',
    noSalesYet: 'هنوز فروشی ثبت نشده است. دکمه ثبت فروش را فشار دهید.',
    allStockHealthy: 'موجودی تمام ادویه در حالت مطلوب و مناسب قرار دارد.',

    posCustomerInfo: 'مشخصات مشتری و بل',
    posCustomerName: 'نام مشتری',
    posCustomerPhone: 'شماره تماس',
    posCustomerEmail: 'ایمیل / آدرس',
    posWalkIn: 'مشتری رهگذر (نقد)',
    posSelectOrType: 'انتخاب مشتری قبلی یا نوشتن نام جدید...',
    posSearchMedicine: 'جستجوی نام دوا یا فرمول',
    posSearchPlaceholder: 'جستجو بر اساس نام تجارتی، جنریک یا دسته‌بندی...',
    posAllCategories: 'همه دسته‌ها',
    posCartTitle: 'اقلام انتخاب شده برای فروش',
    posCartEmpty: 'سبد فروش خالی است. ادویه مورد نظر را انتخاب نمایید.',
    posUnit: 'واحد',
    posQty: 'تعداد',
    posPrice: 'قیمت',
    posDiscount: 'تخفیف',
    posSubtotal: 'مجموعه اولیه',
    posTotalDiscount: 'مجموعه تخفیف',
    posNetTotal: 'مجموعه قابل پرداخت',
    posAmountPaid: 'مبلغ پرداخت شده',
    posRemainingDue: 'باقی‌مانده طلب (قرضه)',
    posPaymentMethod: 'طریقه پرداخت',
    posMethodCash: 'نقد (دخل)',
    posMethodBank: 'بانک',
    posMethodSarafi: 'صرافی',
    posMethodCredit: 'قرضه / باقی',
    posEstProfit: 'مفاد تخمینی این فاکتور',
    posNotes: 'یادداشت بل',
    posNotesPlaceholder: 'دستورات دوایی یا شرایط پرداخت...',
    posCompleteSale: 'تکمیل فروش و چاپ بل',
    posClearCart: 'پاک کردن سبد',
    posAddCustomItem: 'افزودن سریع قلم',

    addProdFormTitle: 'مشخصات ادویه جدید',
    addProdFormDesc: 'ورود معلومات مکمل دوا جهت ثبت در گدام و فروش.',
    prodName: 'نام تجارتی دوا',
    prodGenericName: 'فرمول جنریک / ماده موثره',
    prodCategory: 'دسته‌بندی دوا',
    prodSelectCategory: 'انتخاب دسته‌بندی...',
    prodUnit: 'واحد بسته‌بندی',
    prodManufacturer: 'کمپنی سازنده / برند',
    prodSupplier: 'شرکت تورید کننده',
    prodSelectSupplier: 'انتخاب شرکت تورید کننده...',
    prodPurchasePrice: 'قیمت خرید (جمله)',
    prodSellPrice: 'قیمت فروش (پرچون)',
    prodInitialQty: 'تعداد موجودی اولیه',
    prodLowStockThreshold: 'حد هشدار کمبود موجودی',
    prodBatchNo: 'لوت نمبر / بچ نمبر',
    prodExpiryDate: 'تاریخ انقضا',
    prodSaveBtn: 'ذخیره دوا در دیتابیس',
    prodSavedSuccess: 'دوا با موفقیت در گدام ذخیره گردید!',
    categoryManagerTitle: 'مدیریت دسته‌بندی‌ها',
    categoryManagerDesc: 'دسته‌بندی‌های دواخانه را برای سازماندهی بهتر اضافه نمایید.',
    categoryNamePlaceholder: 'مانند: انتی‌بیوتیک، مسکن، ویتامین...',
    addCategoryBtn: 'افزودن دسته جدید',
    existingCategories: 'دسته‌های موجود در سیستم',

    invSearchPlaceholder: 'جستجوی دوا بر اساس نام، فرمول جنریک یا لوت نمبر...',
    invFilterAll: 'تمام دواها',
    invFilterLowStock: 'هشدار کمبود موجودی',
    invFilterExpiring: 'نزدیک به انقضا (۹۰ روز)',
    invFilterExpired: 'تاریخ‌گذشته (منقضی)',
    invBatchNo: 'بچ نمبر',
    invAdjustStock: 'تغییر موجودی',
    invEditProduct: 'ویرایش دوا',
    invDeleteProduct: 'حذف',
    invDeleteConfirm: 'آیا مطمئن هستید که این قلم ادویه حذف گردد؟',
    invAdjustModalTitle: 'تغییر و تنظیم موجودی دوا در گدام',
    invCurrentQty: 'موجودی فعلی در گدام:',
    invAdjustType: 'نوع عملیات',
    invAddStock: 'افزودن به گدام (ورود دوا)',
    invDeductStock: 'کسر از گدام (ضایعات یا برگشت)',
    invAdjustmentAmount: 'تعداد',
    invAdjustReason: 'دلیل تغییر / یادداشت',
    invSaveAdjustment: 'تایید و ثبت در گدام',
    invCancel: 'انصراف',

    custSearchPlaceholder: 'جستجوی مشتری با نام یا شماره تلیفون...',
    custAddNew: 'ثبت مشتری جدید',
    custName: 'نام مشتری',
    custPhone: 'شماره تلیفون',
    custTotalOrders: 'تعداد فاکتورها',
    custTotalSpent: 'مجموع خرید',
    custReceivedPaid: 'پرداخت شده',
    custPendingDebt: 'باقی‌مانده بدهی (طلب ما)',
    custLastPurchase: 'آخرین خرید',
    custCollectPayment: 'دریافت پول باقیمانده',
    custCollectModalTitle: 'ثبت وصولی و دریافت پول از مشتری',
    custCollectAmount: 'مبلغ دریافت شده',
    custConfirmCollect: 'تایید و ذخیره دریافت',
    custNoPendingDebt: 'این مشتری هیچ باقی‌داری ندارد.',

    supSearchPlaceholder: 'جستجوی شرکت تورید کننده با نام یا شماره تماس...',
    supAddNew: 'ثبت شرکت تورید کننده جدید',
    supCompany: 'نام شرکت / نمایندگی',
    supContactPerson: 'شخص مسؤل',
    supTotalPurchased: 'مجموع خریدها',
    supTotalPaid: 'مجموع پرداخت‌ها',
    supBalanceOwed: 'بدهی دواخانه به شرکت',
    supPayDueBtn: 'پرداخت بدهی شرکت',
    supPayModalTitle: 'تصفیه و پرداخت پول به شرکت تورید کننده',
    supPayAmount: 'مبلغ پرداختی',
    supConfirmPay: 'ثبت پرداخت بدهی',
    supNoOwedBalance: 'هیچ بدهی به این شرکت باقی نمانده است.',

    accTotalReceivable: 'مجموع طلبات از مشتریان (پول‌های در بازار)',
    accTotalPayable: 'مجموع بدهی دواخانه به شرکت‌ها',
    accNetShopPosition: 'موقعیت خالص گردش پولی دواخانه',
    accCustomerDuesTab: 'طلبات از مشتریان',
    accSupplierDuesTab: 'بدهی به شرکت‌ها',
    accFinancialBreakdown: 'گزارش تفصیلی حسابداری و بدهی‌ها',

    expAddNew: 'ثبت مصرف جدید دواخانه',
    expPurpose: 'عنوان و بابت مصرف',
    expCategory: 'دسته‌بندی مصرف',
    expSpentBy: 'شخص گیرنده پول / مصرف‌کننده',
    expAmount: 'مبلغ مصرف',
    expDate: 'تاریخ مصرف',
    expNotes: 'توضیحات',
    expTotalMonthly: 'مجموعه مصارف دواخانه',
    expRecordedList: 'دفترچه ثبت مصارف و برداشت‌های روزانه',
    expSaveBtn: 'ذخیره مصرف',

    sarafiHeading: 'بخش صرافی و خدمات بانکی',
    sarafiDesc: 'مدیریت حواله‌جات اسعاری، نرخ‌های تبادله و ادغام حسابات بانکی.',
    sarafiBadge: 'سیستم ثبت حوالجات صرافی و حسابات بانکی',

    receiptTitle: 'بل فروش دواخانه',
    receiptPrint: 'چاپ بل',
    receiptClose: 'بستن بل',
    receiptPharmacyName: 'دواخانه تخصصی مدی‌استور',
    receiptSubHeader: 'مرکز معتبر توزیع و فروش ادویه‌جات باکیفیت و با نسخه‌جات',
    receiptAddress: 'کابل، سرک عمومی شفاخانه | شماره تماس: ۰۷۰۱۲۳۴۵۶۷',
    receiptInvoice: 'شماره بل:',
    receiptDate: 'تاریخ:',
    receiptCustomer: 'مشتری:',
    receiptPhone: 'تلیفون:',
    receiptItem: 'نام ادویه',
    receiptQty: 'تعداد',
    receiptPrice: 'قیمت',
    receiptTotal: 'مجموعه',
    receiptSubtotal: 'مجموعه اولیه:',
    receiptDiscount: 'تخفیف:',
    receiptNetTotal: 'مجموعه قابل پرداخت:',
    receiptPaid: 'مبلغ پرداخت شده:',
    receiptRemaining: 'باقی‌مانده طلب:',
    receiptFullySettled: 'وضعیت پرداخت: تصفیه کامل',
    receiptThankYou: 'از اعتماد و انتخاب شما سپاسگزاریم!',
    receiptPolicy: 'ادویه فروخته شده بدون داشتن بل اصلی و تجویز داکتر تبدیل یا مسترد نمی‌گردد.',

    // Compatibility & Dashboard shortcuts
    pharmacyOverview: 'نمای کلی و زنده دواخانه',
    liveTrackingSubtitle: 'نظارت هوشمند بر گردش مالی ادویه، فاکتورهای فروش، بقایای شرکت‌ها و دخل نقد.',
    keyFinancialRectangles: 'خلاصه کارت‌های مدیریتی و مالی دواخانه',
    salesToday: 'فروش امروز ثبت شد',
    ordersOnCredit: 'فاکتور به صورت باقی یا قرضه',
    criticalItems: 'قلم دوا رو به اتمام',
    outOfStock: 'قلم کاملاً خلاص شده',
    suppliers: 'شرکت‌ها',
    expShort: 'مصارف',
    cashInRegister: 'مجموع پول نقد وصول شده در دخل',
    skus: 'قلم دوا',
    medicineUnitsOnShelf: 'دانه/بسته در تاقچه‌ها',
    retailValuePotential: 'ارزش به نرخ پرچون‌فروشی',
    unitsLabel: 'دانه/بسته',
    totalSalesVal: 'ارزش مجموعی فروش',
    activeUnits: 'موجود',
    dispensedUnits: 'فروخته شده',
    grossProfit: 'ناخالص',
    netProfit: 'خالص بعد از مصارف',
    shopExpensesDesc: 'کرایه، برق، معاشات پرسنل، چای و مصارف',
    fromCustomersCount: 'قرضه باقی‌مانده از {count} نفر مشتری',
    revenueProfitAnalysis: 'تحلیل عواید، مفاد و مصارف',
    financialComparisonSubtitle: 'مقایسه تصویری درآمد ناخالص، حاشیه مفاد و هزینه‌های جاری',
    revenue: 'عواید',
    profit: 'مفاد خالص',
    expense: 'مصارف',
    stockByCategory: 'توزیع موجودی گدام بر اساس دسته‌بندی',
    stockDistributionSubtitle: 'تعداد بسته‌های دوایی موجود در هر بخش',
    quantity: 'تعداد',
    lowStockExpiryTable: 'جدول ادویه رو به اتمام و نزدیک انقضا',
    medicineName: 'نام دوا / اقلام',
    category: 'دسته‌بندی',
    inStock: 'موجودی',
    expiryDate: 'تاریخ انقضا',
    action: 'عملیات',
    allStockGood: 'موجودی تمام ادویه در حالت مطلوب و مناسب قرار دارد.',
    recentSalesInvoices: 'آخرین فاکتورها و فروشات ثبت شده',
    makeNewSale: 'ثبت فروش',
    invoice: 'شماره بل',
    customer: 'مشتری',
    total: 'مجموعه',
    paidDue: 'پرداخت / باقیمانده',
    due: 'باقی:',
    fullPaid: 'تصفیه کامل',
    receipt: 'بل',
  },

  ps: {
    appName: 'میډي‌سټور آرایکس',
    appSubtitle: 'د درملتون او درملو د مدیریت سیسټم',
    systemOnline: 'سیسټم فعال او آنلاین دی',
    resetData: 'د معلوماتو بیا تنظیم',
    resetConfirm: 'ایا غواړئ د سیسټم معلومات لومړني ډیټابیس ته بدل کړئ؟',
    quickSale: 'نوی خرڅلاو',
    addProduct: 'د درملو زیاتول',
    currency: 'د پیسو واحد',
    language: 'ژبه انتخاب کړئ',
    notifications: 'خبرتیاوې او خبرداری',
    warnings: 'خبرداری',
    noAlerts: 'په اوسني وخت کې د کمښت یا ختمیدونکي تاریخ کوم درمل نشته.',
    viewAllInventory: 'ټول ګودام لیدل ←',
    lowStockAlertMsg: 'د درملو کموالی: یوازې',
    expiringSoonAlertMsg: 'تاریخ ژر پای ته رسیږي:',

    navMainManagement: 'د مدیریت مهمې برخې',
    navDashboard: 'عمومي ډشبورډ',
    navAddProduct: 'د نوي درملو ثبت',
    navMakeSale: 'د خرڅلاو ثبت (POS)',
    navInventory: 'ګودام او د درملو زېرمه',
    navCustomers: 'پیرودونکي او پورونه',
    navSuppliers: 'د درملو شرکتونه',
    navAccounts: 'حسابونه او مالي توازن',
    navExpenses: 'د درملتون لګښتونه',
    navSarafiBank: 'صرافي او بانک',

    dashTitle: 'د درملتون عمومي ډشبورډ',
    dashSubtitle: 'د عوایدو، د ګودام ارزښت، خرڅلاو او د درملتون د مالي حالت ژوندۍ کتنه',
    addProductTitle: 'د نوي درملو ثبت او راجستر',
    addProductSubtitle: 'د درملو ټول مشخصات، جنریک فارمول، کټګورۍ او تولیدوونکي شرکتونه داخل کړئ',
    posTitle: 'د درملو د خرڅلاو او بل جوړولو څانګه (POS)',
    posSubtitle: 'د مشتریانو بلونه، تخفیف، خالصه ګټه او چاپ په اسانۍ ترسره کړئ',
    inventoryTitle: 'ګودام او د درملو زېرمه',
    inventorySubtitle: 'د درملو شمېر، لاټ نمبر، د پای نیټه او ګودام ته د درملو داخلول',
    customersTitle: 'د پیرودونکو لارښود او حسابونه',
    customersSubtitle: 'د مشتریانو د اخیستلو پخوانۍ ریکارډ، ورکړل شوې پیسې او پاتې پورونه',
    suppliersTitle: 'د درملو واردوونکي شرکتونه',
    suppliersSubtitle: 'د درملو د شرکتونو مدیریت، وارداتي بلونه او د شرکتونو د پورونو تصفیه',
    accountsTitle: 'د حسابونو، پورونو او بقایاوو مدیریت',
    accountsSubtitle: 'له پیرودونکو څخه د پیسو ترلاسه کول او شرکتونو ته د پورونو تادیه',
    expensesTitle: 'د درملتون ورځني لګښتونه او مصارف',
    expensesSubtitle: 'د کرایې، برېښنا، معاشونو، چای او نورو ورځنیو لګښتونو ثبتول',
    sarafiTitle: 'د صرافۍ او بانکي حسابونو خدمتونه',
    sarafiSubtitle: 'د اسعارو تبادله، حوالې او د بانکي حسابونو اړیکه',

    liveOverview: 'د درملتون ژوندۍ عمومي کتنه',
    liveOverviewDesc: 'د درملو د خرڅلاو، د شرکتونو پاتې پیسو او نغدو پیسو سملاسي څارنه.',
    filterPeriod: 'د وخت فلټر:',
    last7Days: 'تېرې ۷ ورځې',
    last30Days: 'تېرې ۳۰ ورځې',
    allTime: 'ټول وخت',
    keySummaries: 'د مالي او ګودام د وضعیت مهمې لنډیزې کارتونه',

    dailyRevenue: 'د نن ورځې عاید',
    dailyRevenueSub: 'نن {count} د خرڅلاو بلونه ثبت شول',
    pendingDues: 'پر مشتریانو پاتې پیسې (باقیات)',
    pendingDuesSub: '{count} بلونه په پور یا باقي دي',
    lowStockAlerts: 'د کمو درملو خبرداری',
    lowStockAlertsSub: 'ډوله درمل د ختمېدو په حال کې دي',
    outOfStockSub: 'ډوله درمل خلاص شوي دي',
    spendMoney: 'ټولې لګول شوې پیسې او مصارف',
    spendMoneySub: 'شرکتونه: {sup} | لګښتونه: {exp}',
    receivedMoney: 'ترلاسه شوې نغدې پیسې',
    receivedMoneySub: 'په دخل کې راټولې شوې نغدې پیسې',
    stockItems: 'په ګودام کې د شته درملو ډولونه',
    stockItemsSub: 'ټولټال {units} دانې/پاکټه په الماریو کې شته',
    stockValue: 'د ګودام ټولیز مالي ارزښت',
    stockValueSub: 'د پرچون پلور ارزښت: {sell}',
    stockOut: 'پلورل شوي / مصرف شوي درمل',
    stockOutSub: 'د پلورل شوو درملو ټولیز ارزښت: {val}',
    stockIn: 'ګودام ته ټول وارد شوي درمل',
    stockInSub: '{active} شته + {dispensed} پلورل شوي',
    totalProfit: 'ټوله خالصه ګټه',
    totalProfitSub: 'ناخالصه: {gross} | له لګښتونو وروسته خالصه',
    shopExpensesLoss: 'د درملتون لګښتونه (تاوان/مصرف)',
    shopExpensesLossSub: 'کرایه، برېښنا، د کارمندانو تنخواګانې او چای',
    receivableMoney: 'د درملتون ترلاسه کېدونکي پورونه',
    receivableMoneySub: 'د {count} مشتریانو څخه پاتې پیسې',

    chartRevenueAnalysis: 'د عاید، ګټې او لګښتونو شننه',
    chartRevenueDesc: 'د عاید، خالصې ګټې او میاشتنیو لګښتونو ترمنځ پرتله',
    chartRevenueLegend: 'عاید',
    chartProfitLegend: 'خالصه ګټه',
    chartExpenseLegend: 'لګښتونه',
    chartCategoryTitle: 'د درملو وېش د کټګورۍ له مخې',
    chartCategoryDesc: 'په ګودام کې د هرې کټګورۍ د شته درملو اندازه',
    tableLowStockTitle: 'د کمو درملو او د نیټې پای ته نږدې درملو جدول',
    tableRecentSalesTitle: 'وروستي ثبت شوي بلونه او خرڅلاوونه',
    tableColMedicine: 'د درملو نوم',
    tableColCategory: 'کټګوري',
    tableColInStock: 'په ګودام کې',
    tableColExpiry: 'د پای نیټه',
    tableColAction: 'عملیات',
    tableColInvoice: 'د بل نمبر',
    tableColCustomer: 'پیرودونکی',
    tableColTotal: 'ټولټال',
    tableColPaidDue: 'ورکړل شوې / باقي',
    tableColProfit: 'ګټه',
    tableColReceipt: 'بل',
    restockBtn: 'ګودام ته زیاتول',
    fullPaidBadge: 'بشپړ خلاص',
    dueLabel: 'پاتې:',
    noSalesYet: 'تر اوسه کوم خرڅلاو نه دی ثبت شوی. د نوي خرڅلاو بټن کېکاږئ.',
    allStockHealthy: 'د درملو د زېرمې او تاریخ حالت په ښه او ډاډمن ډول دی.',

    posCustomerInfo: 'د پیرودونکي او بل معلومات',
    posCustomerName: 'د پیرودونکي نوم',
    posCustomerPhone: 'د تلیفون شمیره',
    posCustomerEmail: 'بریښنالیک / ادرس',
    posWalkIn: 'نغدي پیرودونکی',
    posSelectOrType: 'پخوانی پیرودونکی وټاکئ یا نوی نوم ولیکئ...',
    posSearchMedicine: 'د درملو نوم یا فارمول لټون',
    posSearchPlaceholder: 'د سوداګریز نوم، فارمول یا کټګورۍ له مخې ولټوئ...',
    posAllCategories: 'ټولې کټګورۍ',
    posCartTitle: 'د خرڅلاو لپاره غوره شوي درمل',
    posCartEmpty: 'د خرڅلاو کڅوړه خالي ده. درمل وټاکئ.',
    posUnit: 'واحد',
    posQty: 'شمېر',
    posPrice: 'قیمت',
    posDiscount: 'تخفیف',
    posSubtotal: 'لومړنۍ مجموعه',
    posTotalDiscount: 'ټول تخفیف',
    posNetTotal: 'د تادیې وړ مجموعه',
    posAmountPaid: 'ورکړل شوې پیسې',
    posRemainingDue: 'پاتې پیسې (پور)',
    posPaymentMethod: 'د تادیې طریقه',
    posMethodCash: 'نغدې (دخل)',
    posMethodBank: 'بانک',
    posMethodSarafi: 'صرافي',
    posMethodCredit: 'پور / باقي',
    posEstProfit: 'د دې بل تخمیني ګټه',
    posNotes: 'د بل یادښت',
    posNotesPlaceholder: 'د درملو کارولو لارښوونه یا د پور تفاهم...',
    posCompleteSale: 'خرڅلاو بشپړ کړئ او بل چاپ کړئ',
    posClearCart: 'کڅوړه خالي کول',
    posAddCustomItem: 'چټک قلم زیاتول',

    addProdFormTitle: 'د نوي درملو مشخصات',
    addProdFormDesc: 'په ګودام او خرڅلاو کې د ثبت لپاره د درملو معلومات ډک کړئ.',
    prodName: 'د درملو سوداګریز نوم',
    prodGenericName: 'جنریک فارمول / فعاله ماده',
    prodCategory: 'د درملو کټګوري',
    prodSelectCategory: 'کټګوري وټاکئ...',
    prodUnit: 'د ویشلو واحد',
    prodManufacturer: 'تولیدوونکی شرکت / برانډ',
    prodSupplier: 'واردوونکی شرکت',
    prodSelectSupplier: 'واردوونکی شرکت وټاکئ...',
    prodPurchasePrice: 'د پیرودلو عمده بیه',
    prodSellPrice: 'د پلورلو پرچون بیه',
    prodInitialQty: 'په ګودام کې لومړنۍ اندازه',
    prodLowStockThreshold: 'د کموالي د خبرداري حد',
    prodBatchNo: 'لاټ نمبر / بیچ نمبر',
    prodExpiryDate: 'د پای نیټه (Expiry)',
    prodSaveBtn: 'درمل په ډیټابیس کې خوندي کړئ',
    prodSavedSuccess: 'درمل په بریالیتوب سره په ګودام کې خوندي شول!',
    categoryManagerTitle: 'د کټګوریو مدیریت',
    categoryManagerDesc: 'د درملتون د تنظیم لپاره نوي کټګورۍ جوړې کړئ.',
    categoryNamePlaceholder: 'لکه: انتي بیوټیک، د درد درمل، ویټامینونه...',
    addCategoryBtn: 'نوې کټګوري اضافه کړئ',
    existingCategories: 'په سیسټم کې شته کټګورۍ',

    invSearchPlaceholder: 'درمل د نوم، جنریک فارمول یا بیچ نمبر له مخې ولټوئ...',
    invFilterAll: 'ټول درمل',
    invFilterLowStock: 'د کمښت خبرداری',
    invFilterExpiring: 'نیټې ته نږدې (۹۰ ورځې)',
    invFilterExpired: 'تاریخ تېر شوي درمل',
    invBatchNo: 'بیچ نمبر',
    invAdjustStock: 'د اندازې بدلون',
    invEditProduct: 'د درملو سمول',
    invDeleteProduct: 'حذف کول',
    invDeleteConfirm: 'ایا ډاډه یاست چې دا درمل له ګودامه لرې شي؟',
    invAdjustModalTitle: 'په ګودام کې د درملو د اندازې تنظیم',
    invCurrentQty: 'اوسنۍ اندازه په ګودام کې:',
    invAdjustType: 'د عملیاتو ډول',
    invAddStock: 'ګودام ته درمل داخلول',
    invDeductStock: 'له ګودامه کمول (ضایعات یا واپس)',
    invAdjustmentAmount: 'شمېر / اندازه',
    invAdjustReason: 'د بدلون لامل / یادښت',
    invSaveAdjustment: 'په ګودام کې ثبت کړئ',
    invCancel: 'لغوه کول',

    custSearchPlaceholder: 'پیرودونکی د نوم یا تلیفون له مخې ولټوئ...',
    custAddNew: 'نوی پیرودونکی زیات کړئ',
    custName: 'د پیرودونکي نوم',
    custPhone: 'د تلیفون شمیره',
    custTotalOrders: 'د بلونو شمېر',
    custTotalSpent: 'ټوله پیرودنه',
    custReceivedPaid: 'ترلاسه شوې پیسې',
    custPendingDebt: 'پاتې پورونه (زموږ طلب)',
    custLastPurchase: 'وروستۍ پیرودنه',
    custCollectPayment: 'د پاتې پور ترلاسه کول',
    custCollectModalTitle: 'له پیرودونکي څخه د پور ترلاسه کول',
    custCollectAmount: 'ترلاسه شوې اندازه',
    custConfirmCollect: 'ترلاسه کول تایید کړئ',
    custNoPendingDebt: 'دا پیرودونکی هیڅ پاتې پور نلري.',

    supSearchPlaceholder: 'واردوونکی شرکت د نوم یا تلیفون له مخې ولټوئ...',
    supAddNew: 'نوی واردوونکی شرکت زیات کړئ',
    supCompany: 'د شرکت نوم / استازولي',
    supContactPerson: 'مسؤل کس',
    supTotalPurchased: 'ټول پیرودونه',
    supTotalPaid: 'ټولې تادیې',
    supBalanceOwed: 'د شرکت پاتې پور',
    supPayDueBtn: 'د شرکت پور ورکول',
    supPayModalTitle: 'واردوونکي شرکت ته د پور تادیه',
    supPayAmount: 'د ورکړې پیسې',
    supConfirmPay: 'د پور تادیه ثبت کړئ',
    supNoOwedBalance: 'دې شرکت ته هیڅ پور پاتې نه دی.',

    accTotalReceivable: 'له مشتریانو څخه ټول ترلاسه کېدونکي پورونه',
    accTotalPayable: 'شرکتونو ته ټول د درملتون د ورکړې وړ پورونه',
    accNetShopPosition: 'د درملتون د نغدي جریان خالص وضعیت',
    accCustomerDuesTab: 'له پیرودونکو پورونه',
    accSupplierDuesTab: 'شرکتونو ته پورونه',
    accFinancialBreakdown: 'د حسابونو او پورونو بشپړ تفصیل',

    expAddNew: 'د درملتون نوی لګښت ثبت کړئ',
    expPurpose: 'د لګښت سرلیک او لامل',
    expCategory: 'د لګښت کټګوري',
    expSpentBy: 'پیسې اخیستونکی / لګوونکی',
    expAmount: 'د لګښت اندازه',
    expDate: 'د لګښت نیټه',
    expNotes: 'توضیحات',
    expTotalMonthly: 'د درملتون ټولیز لګښتونه',
    expRecordedList: 'د ورځنیو لګښتونو او برداشتونو کتابچه',
    expSaveBtn: 'لګښت ثبت کړئ',

    sarafiHeading: 'د صرافۍ او بانکي خدمتونو څانګه',
    sarafiDesc: 'د اسعارو حوالې، د تبادلې نرخونه او د بانکي حسابونو یوځای والی.',
    sarafiBadge: 'د صرافۍ حوالې او د بانکي حسابونو سیسټم',

    receiptTitle: 'د درملتون د خرڅلاو بل',
    receiptPrint: 'بل چاپ کړئ',
    receiptClose: 'بل وتړئ',
    receiptPharmacyName: 'د میډي‌سټور تخصصي درملتون',
    receiptSubHeader: 'د باکیفیته درملو او نسخو د وېش باوري مرکز',
    receiptAddress: 'کابل، د روغتون عمومي سړک | ټیلیفون: ۰۷۰۱۲۳۴۵۶۷',
    receiptInvoice: 'د بل شمیره:',
    receiptDate: 'نیټه:',
    receiptCustomer: 'پیرودونکی:',
    receiptPhone: 'ټیلیفون:',
    receiptItem: 'د درملو نوم',
    receiptQty: 'شمېر',
    receiptPrice: 'بیه',
    receiptTotal: 'ټولټال',
    receiptSubtotal: 'لومړنۍ مجموعه:',
    receiptDiscount: 'تخفیف:',
    receiptNetTotal: 'د ورکړې وړ مجموعه:',
    receiptPaid: 'ورکړل شوې پیسې:',
    receiptRemaining: 'پاتې پیسې:',
    receiptFullySettled: 'د تادیې وضعیت: بشپړ خلاص شوی',
    receiptThankYou: 'ستاسو له باور او راتګ څخه ډېره مننه!',
    receiptPolicy: 'پلورل شوي درمل پرته له اصلي بل او د ډاکټر له تایید څخه بیرته نه اخیستل کیږي.',

    // Compatibility & Dashboard shortcuts
    pharmacyOverview: 'د درملتون ژوندۍ عمومي کتنه',
    liveTrackingSubtitle: 'د درملو د خرڅلاو، د شرکتونو پاتې پیسو او نغدو پیسو سملاسي څارنه.',
    keyFinancialRectangles: 'د مالي او ګودام د وضعیت مهمې لنډیزې کارتونه',
    salesToday: 'نن د خرڅلاو بلونه ثبت شول',
    ordersOnCredit: 'بلونه په پور یا باقي دي',
    criticalItems: 'ډوله درمل د ختمېدو په حال کې دي',
    outOfStock: 'ډوله درمل خلاص شوي دي',
    suppliers: 'شرکتونه',
    expShort: 'لګښتونه',
    cashInRegister: 'په دخل کې راټولې شوې نغدې پیسې',
    skus: 'ډوله درمل',
    medicineUnitsOnShelf: 'دانې/پاکټه په الماریو کې شته',
    retailValuePotential: 'د پرچون پلور ارزښت',
    unitsLabel: 'دانې/پاکټه',
    totalSalesVal: 'د پلورل شوو درملو ټولیز ارزښت',
    activeUnits: 'شته',
    dispensedUnits: 'پلورل شوي',
    grossProfit: 'ناخالصه',
    netProfit: 'له لګښتونو وروسته خالصه',
    shopExpensesDesc: 'کرایه، برېښنا، د کارمندانو تنخواګانې او چای',
    fromCustomersCount: 'د {count} مشتریانو څخه پاتې پیسې',
    revenueProfitAnalysis: 'د عاید، ګټې او لګښتونو شننه',
    financialComparisonSubtitle: 'د عاید، خالصې ګټې او میاشتنیو لګښتونو ترمنځ پرتله',
    revenue: 'عاید',
    profit: 'خالصه ګټه',
    expense: 'لګښتونه',
    stockByCategory: 'د درملو وېش د کټګورۍ له مخې',
    stockDistributionSubtitle: 'په ګودام کې د هرې کټګورۍ د شته درملو اندازه',
    quantity: 'شمېر',
    lowStockExpiryTable: 'د کمو درملو او د نیټې پای ته نږدې درملو جدول',
    medicineName: 'د درملو نوم',
    category: 'کټګوري',
    inStock: 'په ګودام کې',
    expiryDate: 'د پای نیټه',
    action: 'عملیات',
    allStockGood: 'د درملو د زېرمې او تاریخ حالت په ښه او ډاډمن ډول دی.',
    recentSalesInvoices: 'وروستي ثبت شوي بلونه او خرڅلاوونه',
    makeNewSale: 'نوی خرڅلاو',
    invoice: 'د بل نمبر',
    customer: 'پیرودونکی',
    total: 'ټولټال',
    paidDue: 'ورکړل شوې / باقي',
    due: 'پاتې:',
    fullPaid: 'بشپړ خلاص',
    receipt: 'بل',
  },
};
