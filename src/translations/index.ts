import { copy } from './extra';
import { Language } from '../types';

type Extra = Record<keyof typeof copy, string>;
const extra = (index: 0 | 1 | 2) => Object.fromEntries(Object.entries(copy).map(([key, values]) => [key, values[index]])) as Extra;

export interface Translations extends Extra {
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
  customerStatement: string;
  supplierStatement: string;
  printDocument: string;
  closeDocument: string;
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

  // Detailed Component Keys - Make Sale
  posViewReceipt: string;
  posDirectChoose: string;
  posNoMatch: string;
  posOutOfStock: string;
  posAvailable: string;
  posCheckoutHeader: string;
  posCheckoutSub: string;
  posAutoAddedToCust: string;
  posExistingCustFound: string;
  posSubtotalPrice: string;
  posDueDescAdded: string;
  posDueDescCleared: string;
  posProfitAuto: string;
  posCompleteSaleBtn: string;
  posItem: string;
  posLineTotal: string;
  posAction: string;
  posPrescriptionNotes: string;
  posAvailableCount: string;
  posSoldPriceSubtotal: string;
  posSearchMedicineItem: string;
  posTypeDrugPlaceholder: string;
  posContactPhone: string;
  posCartCount: string;
  posNoItemsCart: string;
  posSearchPickPrompt: string;
  posRemoveFromCart: string;

  // Detailed Component Keys - Add Product
  addProdHeader: string;
  addProdSub: string;
  addProdTotalRegistered: string;
  addProdGeneric: string;
  addProdPackagingUnit: string;
  addProdPurchasePrice: string;
  addProdSellingPrice: string;
  addProdStockQuantity: string;
  addProdLowStockAlert: string;
  addProdMarginAuto: string;
  addProdProfitMargin: string;
  addProdProfitPer: string;
  addProdEnterPriceToCalc: string;
  addProdProfitable: string;
  addProdManufacturer: string;
  addProdSupplierDetails: string;
  addProdExpirationDate: string;
  addProdBatchNumber: string;
  addProdClear: string;
  addProdAddItem: string;
  addProdBrandsTitle: string;
  addProdNewBrandPlaceholder: string;
  addProdAdd: string;
  addProdDelete: string;
  addProdCategoriesTitle: string;
  addProdNewCategoryPlaceholder: string;
  addProdViewInInventory: string;
  addProdNamePlaceholder: string;
  addProdGenericPlaceholder: string;
  addProdBatchPlaceholder: string;

  // Detailed Component Keys - Inventory
  invTotalItems: string;
  invTotalStockUnits: string;
  invTotalInventoryCost: string;
  invTotalRetailValue: string;
  invExportCSV: string;
  invFilterAllStatus: string;
  invFilterInStock: string;
  invFilterLowStockText: string;
  invFilterOutOfStockText: string;
  invFilterExpiringText: string;
  invColProductName: string;
  invColCategory: string;
  invColBrand: string;
  invColStock: string;
  invColPurchase: string;
  invColSell: string;
  invColTotalVal: string;
  invColExpiry: string;
  invColBatch: string;
  invColActions: string;
  invRestock: string;
  invEdit: string;
  invDelete: string;
  invRestockModalTitle: string;
  invRestockQtyLabel: string;
  invRestockProjected: string;
  invRestockConfirmBtn: string;
  invEditModalTitle: string;
  invSaveEditBtn: string;
  invClose: string;
  invUnitsOnShelf: string;
  invHealthyStock: string;
  invNoMatchingProducts: string;

  // Detailed Component Keys - Customers
  custTotalCustomers: string;
  custTotalSalesVol: string;
  custReceivedMoney: string;
  custPendingMoney: string;
  custFilterDueOnly: string;
  custShowAll: string;
  custColName: string;
  custColPhone: string;
  custColOrders: string;
  custColTotalSpent: string;
  custColPaid: string;
  custColDue: string;
  custColLastSale: string;
  custColActions: string;
  custLedgerBtn: string;
  custCollectBtn: string;
  custCollectModalHeader: string;
  custPaymentAmount: string;
  custPaymentNotes: string;
  custConfirmReceive: string;
  custLedgerTitle: string;
  custAutoRegFromSales: string;
  custGrossBilled: string;
  custCollectedCashBank: string;
  custCustomersWithDue: string;
  custNoCustomersFound: string;
  custSalesHistory: string;
  custNoSalesHistory: string;

  // Detailed Component Keys - Suppliers
  supTotalSuppliers: string;
  supTotalProcured: string;
  supTotalPaidToSup: string;
  supTotalBalanceOwed: string;
  supAddNewBtn: string;
  supColCompany: string;
  supColContactPerson: string;
  supColPhone: string;
  supColAddress: string;
  supColTotalPurchased: string;
  supColPaid: string;
  supColOwed: string;
  supPayDueAction: string;
  supEditAction: string;
  supDeleteAction: string;
  supPayModalHeader: string;
  supAmountToPay: string;
  supPayNotes: string;
  supConfirmPaymentBtn: string;
  supAddModalHeader: string;
  supFormCompanyName: string;
  supFormContactPerson: string;
  supFormPhone: string;
  supFormEmail: string;
  supFormAddress: string;
  supSaveSupplierBtn: string;
  supDistributorsDesc: string;
  supPurchasesDesc: string;
  supPaidDesc: string;
  supOwedDesc: string;
  supNoSuppliersFound: string;
  supEditModalHeader: string;

  // Detailed Component Keys - Accounts
  accCustomerReceivables: string;
  accSupplierPayables: string;
  accNetBalancePosition: string;
  accNetOperatingProfit: string;
  accSurplusText: string;
  accDeficitText: string;
  accProfitSubtitle: string;
  accTabAll: string;
  accTabCustomers: string;
  accTabSuppliers: string;
  accCustomerLedgerTable: string;
  accSupplierLedgerTable: string;
  accCollectBtn: string;
  accPayBtn: string;
  accCustPendingCount: string;
  accSuppAwaitingCount: string;
  accNoCustDues: string;
  accNoSuppDues: string;

  // Detailed Component Keys - Expenses
  expToday: string;
  expTodaySub: string;
  expThisMonth: string;
  expThisMonthSub: string;
  expAllTime: string;
  expAllTimeSub: string;
  expLargestCat: string;
  expNewExpenseTitle: string;
  expPurposeLabel: string;
  expCategoryLabel: string;
  expSpentByLabel: string;
  expAmountLabel: string;
  expDateLabel: string;
  expNotesLabel: string;
  expSaveButton: string;
  expHistoryTitle: string;
  expSearchPlaceholder: string;
  expFilterAll: string;
  expColPurpose: string;
  expColCategory: string;
  expColSpentBy: string;
  expColDate: string;
  expColAmount: string;
  expColActions: string;
  expLoggedCount: string;
  expNoExpensesFound: string;

  // Detailed Component Keys - Sarafi Bank
  sarafiTitleFull: string;
  sarafiDescFull: string;
  sarafiBadgeFull: string;

  // Authentication & Login
  authLoginTitle: string;
  authLoginSubtitle: string;
  authEmailLabel: string;
  authPasswordLabel: string;
  authSignInBtn: string;
  authSigningIn: string;
  authRememberMe: string;
  authInvalidCredentials: string;
  authLogout: string;
  authCurrentUser: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    ...extra(0),
    appName: 'Rayan MediStore',
    appSubtitle: 'Pharmacy & Inventory Management',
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
    customerStatement: 'Customer statement',
    supplierStatement: 'Supplier statement',
    printDocument: 'Print',
    closeDocument: 'Close',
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
    receiptPharmacyName: 'Rayan MediStore Pharmacy',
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

    // Detailed Component Keys - Make Sale
    posViewReceipt: 'View Receipt',
    posDirectChoose: '-- Or Choose Directly from Inventory List --',
    posNoMatch: 'No medicine found matching',
    posOutOfStock: 'Out of Stock',
    posAvailable: 'available',
    posCheckoutHeader: 'Customer & Billing Checkout',
    posCheckoutSub: 'Auto-calculated dues, customer ledger sync & profit',
    posAutoAddedToCust: 'Auto-added to Customers',
    posExistingCustFound: 'Existing Customers Found',
    posSubtotalPrice: 'Amount Sold Price (Subtotal):',
    posDueDescAdded: 'Will be added to Customer Dues',
    posDueDescCleared: 'Zero debt / Fully cleared',
    posProfitAuto: 'Profit (Automatic):',
    posCompleteSaleBtn: 'Complete Sale & Generate Receipt',
    posItem: 'Item',
    posLineTotal: 'Line Total',
    posAction: 'Action',
    posPrescriptionNotes: 'Prescription / Notes',
    posAvailableCount: 'products available',
    posSoldPriceSubtotal: 'Sold Price',
    posSearchMedicineItem: 'Search & Select Medicine Item',
    posTypeDrugPlaceholder: 'Type drug name (e.g. Augmentin, Panadol), category, or generic formula...',
    posContactPhone: 'Contact / Phone Number',
    posCartCount: 'Sale Items Cart ({count})',
    posNoItemsCart: 'No medicines added to sale cart yet.',
    posSearchPickPrompt: 'Search or pick a medicine above to add.',
    posRemoveFromCart: 'Remove from cart',

    // Detailed Component Keys - Add Product
    addProdHeader: 'Product & Medicine Details',
    addProdSub: 'Fill in chemical, pricing, and stock information',
    addProdTotalRegistered: 'Total registered items:',
    addProdGeneric: 'Generic / Formula Name',
    addProdPackagingUnit: 'Packaging Unit',
    addProdPurchasePrice: 'Purchase price',
    addProdSellingPrice: 'Selling price',
    addProdStockQuantity: 'Stock quantity',
    addProdLowStockAlert: 'Low stock alert level',
    addProdMarginAuto: 'Margin (automatic)',
    addProdProfitMargin: 'Profit Margin',
    addProdProfitPer: 'profit per',
    addProdEnterPriceToCalc: '— (Enter purchase and selling price to calculate)',
    addProdProfitable: 'Profitable',
    addProdManufacturer: 'Manufacturer / Brand',
    addProdSupplierDetails: 'Supplier Details',
    addProdExpirationDate: 'Expiration date',
    addProdBatchNumber: 'Batch / Lot Number (Optional)',
    addProdClear: 'Clear',
    addProdAddItem: 'Add item',
    addProdBrandsTitle: 'Brands',
    addProdNewBrandPlaceholder: 'New brand or company',
    addProdAdd: 'Add',
    addProdDelete: 'Delete',
    addProdCategoriesTitle: 'Categories',
    addProdNewCategoryPlaceholder: 'New category name',
    addProdViewInInventory: 'View in Inventory →',
    addProdNamePlaceholder: 'e.g. Augmentin 625mg, Panadol Extra',
    addProdGenericPlaceholder: 'e.g. Amoxicillin + Clavulanate, Paracetamol',
    addProdBatchPlaceholder: 'e.g. LOT-2026-B9',

    // Detailed Component Keys - Inventory
    invTotalItems: 'Total Registered Items',
    invTotalStockUnits: 'Total Shelf Stock Units',
    invTotalInventoryCost: 'Total Purchase Cost Value',
    invTotalRetailValue: 'Total Retail Market Value',
    invExportCSV: 'Export CSV',
    invFilterAllStatus: 'All Stock Status',
    invFilterInStock: 'In Stock (Healthy)',
    invFilterLowStockText: 'Low Stock Alert',
    invFilterOutOfStockText: 'Out of Stock (0)',
    invFilterExpiringText: 'Expiring Soon (90d)',
    invColProductName: 'Medicine Name',
    invColCategory: 'Category',
    invColBrand: 'Brand / Company',
    invColStock: 'Stock',
    invColPurchase: 'Purchase Price',
    invColSell: 'Sell Price',
    invColTotalVal: 'Total Value',
    invColExpiry: 'Expiry Date',
    invColBatch: 'Batch #',
    invColActions: 'Actions',
    invRestock: 'Restock',
    invEdit: 'Edit',
    invDelete: 'Delete',
    invRestockModalTitle: 'Quick Restock Medicine',
    invRestockQtyLabel: 'Quantity to Add',
    invRestockProjected: 'Stock after restock',
    invRestockConfirmBtn: 'Confirm & Add Stock',
    invEditModalTitle: 'Edit Medicine Information',
    invSaveEditBtn: 'Save Changes',
    invClose: 'Cancel',
    invUnitsOnShelf: 'units on shelf',
    invHealthyStock: 'healthy stock items',
    invNoMatchingProducts: 'No medicines match your search or filter criteria.',

    // Detailed Component Keys - Customers
    custTotalCustomers: 'Total Customers',
    custTotalSalesVol: 'Total Sales Volume',
    custReceivedMoney: 'Received Money (Paid)',
    custPendingMoney: 'Pending Money (Receivable)',
    custFilterDueOnly: 'Show Customers with Due Only',
    custShowAll: 'Show All Customers',
    custColName: 'Customer Name',
    custColPhone: 'Phone / Contact',
    custColOrders: 'Orders Count',
    custColTotalSpent: 'Total Purchases',
    custColPaid: 'Paid Amount',
    custColDue: 'Due / Debt',
    custColLastSale: 'Last Visit',
    custColActions: 'Actions',
    custLedgerBtn: 'Ledger & Invoices',
    custCollectBtn: 'Receive Payment',
    custCollectModalHeader: 'Receive Customer Payment',
    custPaymentAmount: 'Payment Amount',
    custPaymentNotes: 'Payment Note / Receipt Memo',
    custConfirmReceive: 'Confirm & Record Payment',
    custLedgerTitle: 'Customer Account Ledger',
    custAutoRegFromSales: 'Auto-registered from sales',
    custGrossBilled: 'Gross billed customer orders',
    custCollectedCashBank: 'Collected in cash or bank',
    custCustomersWithDue: 'customers with balance due',
    custNoCustomersFound: 'No customers found matching your search.',
    custSalesHistory: 'Purchased Sales & Invoices History',
    custNoSalesHistory: 'No sales recorded for this customer yet.',

    // Detailed Component Keys - Suppliers
    supTotalSuppliers: 'Total Suppliers',
    supTotalProcured: 'Total Procured Value',
    supTotalPaidToSup: 'Total Amount Paid',
    supTotalBalanceOwed: 'Balance Owed (Payable)',
    supAddNewBtn: 'Add New Supplier',
    supColCompany: 'Company / Distributor',
    supColContactPerson: 'Contact Person',
    supColPhone: 'Phone',
    supColAddress: 'Address / Market',
    supColTotalPurchased: 'Total Purchases',
    supColPaid: 'Paid to Supplier',
    supColOwed: 'Balance Owed',
    supPayDueAction: 'Pay Due',
    supEditAction: 'Edit',
    supDeleteAction: 'Delete',
    supPayModalHeader: 'Pay Supplier Balance',
    supAmountToPay: 'Amount to Pay',
    supPayNotes: 'Transaction Reference / Memo',
    supConfirmPaymentBtn: 'Confirm & Deduct from Dues',
    supAddModalHeader: 'Add New Medicine Supplier',
    supFormCompanyName: 'Company Name',
    supFormContactPerson: 'Contact Person',
    supFormPhone: 'Contact Number',
    supFormEmail: 'Email Address (Optional)',
    supFormAddress: 'Office / Market Address',
    supSaveSupplierBtn: 'Save Supplier',
    supDistributorsDesc: 'Medicine & drug distributors',
    supPurchasesDesc: 'Cumulative stock purchases',
    supPaidDesc: 'Paid via Cash / Bank / Sarafi',
    supOwedDesc: 'suppliers awaiting balance payment',
    supNoSuppliersFound: 'No suppliers found matching your search.',
    supEditModalHeader: 'Edit Supplier Information',

    // Detailed Component Keys - Accounts
    accCustomerReceivables: 'Customer Receivables (They Owe Me)',
    accSupplierPayables: 'Supplier Payables (I Owe Them)',
    accNetBalancePosition: 'Net Balance Position',
    accNetOperatingProfit: 'Net Operating Profit',
    accSurplusText: 'Receivables exceed payables (Surplus)',
    accDeficitText: 'Payables exceed receivables',
    accProfitSubtitle: 'Gross profit minus all shop expenses',
    accTabAll: 'All Balance Sheets & Dues',
    accTabCustomers: 'Customer Debtors',
    accTabSuppliers: 'Supplier Creditors',
    accCustomerLedgerTable: 'Customer Accounts & Pending Dues',
    accSupplierLedgerTable: 'Supplier Balances & Pending Payables',
    accCollectBtn: 'Collect',
    accPayBtn: 'Pay',
    accCustPendingCount: 'customers with pending balance',
    accSuppAwaitingCount: 'suppliers awaiting payment',
    accNoCustDues: 'All customer accounts are fully settled with zero pending dues.',
    accNoSuppDues: 'No balance owed to any supplier. All supplier debts are settled.',

    // Detailed Component Keys - Expenses
    expToday: "Today's Expenses",
    expTodaySub: 'Withdrawn today from register',
    expThisMonth: "This Month's Total",
    expThisMonthSub: 'Current billing cycle',
    expAllTime: 'All-Time Shop Expenses',
    expAllTimeSub: 'expense withdrawals logged',
    expLargestCat: 'Primary Expense Type',
    expNewExpenseTitle: 'Record New Shop Expense',
    expPurposeLabel: 'Expense Purpose / Item',
    expCategoryLabel: 'Expense Category',
    expSpentByLabel: 'Paid By / Taken By',
    expAmountLabel: 'Expense Amount',
    expDateLabel: 'Date',
    expNotesLabel: 'Notes / Receipt Description',
    expSaveButton: 'Record Expense',
    expHistoryTitle: 'Expense Withdrawal Log',
    expSearchPlaceholder: 'Search expenses by purpose, taker, or notes...',
    expFilterAll: 'All Categories',
    expColPurpose: 'Expense Purpose',
    expColCategory: 'Category',
    expColSpentBy: 'Person',
    expColDate: 'Date',
    expColAmount: 'Amount',
    expColActions: 'Action',
    expLoggedCount: 'expense withdrawals logged',
    expNoExpensesFound: 'No shop expenses match your filter or search.',

    // Detailed Component Keys - Sarafi Bank
    sarafiTitleFull: 'Sarafi & Banking Module',
    sarafiDescFull: 'This section is currently reserved. You can manage medicine inventory, POS sales, customer ledger, supplier dues, and shop expenses from the respective tabs.',
    sarafiBadgeFull: 'Sarafi Exchange & Bank Accounts Integration Placeholder',

    // Authentication & Login
    authLoginTitle: 'Rayan MediStore',
    authLoginSubtitle: 'Sign in to access pharmacy inventory, POS & finance records',
    authEmailLabel: 'Email Address',
    authPasswordLabel: 'Password',
    authSignInBtn: 'Sign In',
    authSigningIn: 'Signing in...',
    authRememberMe: 'Keep me signed in',
    authInvalidCredentials: 'The email or password you entered is incorrect. Please try again.',
    authLogout: 'Sign Out',
    authCurrentUser: 'Logged in as',
  },

  da: {
    ...extra(1),
    appName: 'سیستم مدیریت ادویه رایان',
    appSubtitle: 'سیستم مدیریت ادویه، فروشات و حسابداری دواخانه',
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
    customerStatement: 'صورت‌حساب مشتری',
    supplierStatement: 'صورت‌حساب تأمین‌کننده',
    printDocument: 'چاپ',
    closeDocument: 'بستن',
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
    receiptPharmacyName: 'دواخانه رایان مدی‌استور',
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

    // Detailed Component Keys - Make Sale
    posViewReceipt: 'مشاهده بل فروش',
    posDirectChoose: '-- یا انتخاب مستقیم دوا از لیست گدام --',
    posNoMatch: 'هیچ دوایی با این مشخصات یافت نشد',
    posOutOfStock: 'خلاص شده',
    posAvailable: 'موجود',
    posCheckoutHeader: 'مشخصات مشتری و تسویه‌حساب فاکتور',
    posCheckoutSub: 'محاسبه خودکار باقیات، ثبت حساب مشتری و مفاد',
    posAutoAddedToCust: 'ثبت خودکار در حساب مشتریان',
    posExistingCustFound: 'مشتریان قبلی یافت شدند',
    posSubtotalPrice: 'مجموعه قیمت فروش (فرعی):',
    posDueDescAdded: 'به باقیات مشتری اضافه خواهد شد',
    posDueDescCleared: 'بدون باقی / تصفیه کامل',
    posProfitAuto: 'مفاد (محاسبه خودکار):',
    posCompleteSaleBtn: 'ثبت نهایی فروش و صدور بل',
    posItem: 'قلم دوا',
    posLineTotal: 'مجموعه',
    posAction: 'عملیات',
    posPrescriptionNotes: 'نسخه / یادداشت',
    posAvailableCount: 'قلم دوا موجود است',
    posSoldPriceSubtotal: 'قیمت فروش',
    posSearchMedicineItem: 'جستجو و انتخاب قلم دوا',
    posTypeDrugPlaceholder: 'نام دوا (مثل اگمنتین، پانادول)، دسته، یا فرمول کیمیاوی را تایپ کنید...',
    posContactPhone: 'شماره تیلفون / تماس',
    posCartCount: 'سبد فروش ({count} قلم)',
    posNoItemsCart: 'هیچ دوایی به سبد فروش اضافه نشده است.',
    posSearchPickPrompt: 'دوای مورد نظر را از بالا جستجو یا انتخاب کنید.',
    posRemoveFromCart: 'حذف از سبد',

    // Detailed Component Keys - Add Product
    addProdHeader: 'مشخصات و معلومات دوا',
    addProdSub: 'ثبت ترکیبات کیمیاوی، قیمت‌گذاری و موجودی گدام',
    addProdTotalRegistered: 'مجموع اقلام ثبت شده:',
    addProdGeneric: 'نام جنریک / فرمول کیمیاوی',
    addProdPackagingUnit: 'واحد بسته‌بندی',
    addProdPurchasePrice: 'قیمت خرید',
    addProdSellingPrice: 'قیمت فروش',
    addProdStockQuantity: 'تعداد موجودی',
    addProdLowStockAlert: 'حد هشدار ختم موجودی',
    addProdMarginAuto: 'حاشیه مفاد (خودکار)',
    addProdProfitMargin: 'حاشیه مفاد',
    addProdProfitPer: 'مفاد فی',
    addProdEnterPriceToCalc: '— (برای محاسبه، قیمت خرید و فروش را درج کنید)',
    addProdProfitable: 'مفادآور',
    addProdManufacturer: 'کمپنی تولیدکننده / برند',
    addProdSupplierDetails: 'مشخصات شرکت تامین‌کننده',
    addProdExpirationDate: 'تاریخ انقضا',
    addProdBatchNumber: 'نمبر بچ / لاټ (اختیاری)',
    addProdClear: 'پاک کردن فورمه',
    addProdAddItem: 'ثبت دوا در سیستم',
    addProdBrandsTitle: 'برندها و شرکت‌ها',
    addProdNewBrandPlaceholder: 'نام برند یا شرکت جدید',
    addProdAdd: 'افزودن',
    addProdDelete: 'حذف',
    addProdCategoriesTitle: 'دسته‌بندی‌های دوا',
    addProdNewCategoryPlaceholder: 'نام دسته‌بندی جدید',
    addProdViewInInventory: 'مشاهده در گدام ←',
    addProdNamePlaceholder: 'مثال: Augmentin 625mg، Panadol Extra',
    addProdGenericPlaceholder: 'مثال: Amoxicillin + Clavulanate، Paracetamol',
    addProdBatchPlaceholder: 'مثال: LOT-2026-B9',

    // Detailed Component Keys - Inventory
    invTotalItems: 'مجموع ادویه ثبت شده',
    invTotalStockUnits: 'مجموع بسته‌ها در تاقچه‌ها',
    invTotalInventoryCost: 'ارزش مجموعی به نرخ خرید',
    invTotalRetailValue: 'ارزش مجموعی به نرخ پرچون',
    invExportCSV: 'دریافت فایل اکسل / CSV',
    invFilterAllStatus: 'همه وضعیت‌های موجودی',
    invFilterInStock: 'موجودی کافی (سالم)',
    invFilterLowStockText: 'هشدار رو به اتمام',
    invFilterOutOfStockText: 'کاملاً خلاص شده (۰)',
    invFilterExpiringText: 'نزدیک به انقضا (۹۰ روز)',
    invColProductName: 'نام دوا',
    invColCategory: 'دسته‌بندی',
    invColBrand: 'کمپنی / برند',
    invColStock: 'موجودی',
    invColPurchase: 'نرخ خرید',
    invColSell: 'نرخ فروش',
    invColTotalVal: 'ارزش مجموعی',
    invColExpiry: 'تاریخ انقضا',
    invColBatch: 'شماره بچ',
    invColActions: 'عملیات',
    invRestock: 'افزودن موجودی',
    invEdit: 'ویرایش',
    invDelete: 'حذف',
    invRestockModalTitle: 'افزودن فوری موجودی دوا',
    invRestockQtyLabel: 'تعداد برای اضافه کردن',
    invRestockProjected: 'موجودی پس از افزایش',
    invRestockConfirmBtn: 'تایید و افزودن به گدام',
    invEditModalTitle: 'ویرایش معلومات دوا',
    invSaveEditBtn: 'ذخیره تغییرات',
    invClose: 'انصراف',
    invUnitsOnShelf: 'بسته در تاقچه',
    invHealthyStock: 'قلم با موجودی مناسب',
    invNoMatchingProducts: 'هیچ دوایی با مشخصات جستجو یا فیلتر شده یافت نشد.',

    // Detailed Component Keys - Customers
    custTotalCustomers: 'مجموع مشتریان',
    custTotalSalesVol: 'مجموعه فروشات',
    custReceivedMoney: 'پول نقد دریافت شده',
    custPendingMoney: 'قرضه / باقیمانده (طلب)',
    custFilterDueOnly: 'فقط مشتریان قرضدار را نشان بده',
    custShowAll: 'نمایش همه مشتریان',
    custColName: 'نام مشتری',
    custColPhone: 'شماره تماس',
    custColOrders: 'تعداد فاکتورها',
    custColTotalSpent: 'مجموع خریدها',
    custColPaid: 'پرداخت شده',
    custColDue: 'باقیمانده / قرض',
    custColLastSale: 'آخرین مراجعه',
    custColActions: 'عملیات',
    custLedgerBtn: 'حساب و فاکتورها',
    custCollectBtn: 'دریافت پول باقی',
    custCollectModalHeader: 'دریافت و ثبت پول از مشتری',
    custPaymentAmount: 'مبلغ پرداختی',
    custPaymentNotes: 'یادداشت پرداخت / بل',
    custConfirmReceive: 'ثبت وصولی در حساب',
    custLedgerTitle: 'دفتر حساب و سوابق مشتری',
    custAutoRegFromSales: 'ثبت خودکار از بخش فروشات',
    custGrossBilled: 'مجموع خرید مشتریان',
    custCollectedCashBank: 'دریافت نقدی یا بانکی',
    custCustomersWithDue: 'مشتری با باقیمانده حساب',
    custNoCustomersFound: 'هیچ مشتری با این مشخصات یافت نشد.',
    custSalesHistory: 'سوابق خرید و فاکتورهای مشتری',
    custNoSalesHistory: 'هنوز هیچ خریدی برای این مشتری ثبت نشده است.',

    // Detailed Component Keys - Suppliers
    supTotalSuppliers: 'مجموع شرکت‌های تامین‌کننده',
    supTotalProcured: 'مجموعه جنس خریداری شده',
    supTotalPaidToSup: 'مجموع پول پرداخت شده',
    supTotalBalanceOwed: 'باقیمانده شرکت‌ها (بدهی ما)',
    supAddNewBtn: 'ثبت شرکت جدید',
    supColCompany: 'نام شرکت / نمایندگی',
    supColContactPerson: 'شخص مسوول',
    supColPhone: 'شماره تماس',
    supColAddress: 'آدرس / مارکیت',
    supColTotalPurchased: 'مجموعه خرید',
    supColPaid: 'پرداخت شده',
    supColOwed: 'باقیمانده بدهی',
    supPayDueAction: 'پرداخت باقیات',
    supEditAction: 'ویرایش',
    supDeleteAction: 'حذف',
    supPayModalHeader: 'پرداخت باقیات به شرکت دواسازی',
    supAmountToPay: 'مبلغ پرداختی',
    supPayNotes: 'شماره سند / یادداشت',
    supConfirmPaymentBtn: 'تایید پرداخت و ثبت سند',
    supAddModalHeader: 'ثبت مشخصات شرکت جدید دواسازی',
    supFormCompanyName: 'نام شرکت دواسازی',
    supFormContactPerson: 'نام مسوول / ویزیتور',
    supFormPhone: 'شماره تماس',
    supFormEmail: 'ایمیل آدرس (اختیاری)',
    supFormAddress: 'آدرس دفتر / مارکیت',
    supSaveSupplierBtn: 'ذخیره شرکت',
    supDistributorsDesc: 'شرکت‌های توزیع و واردات ادویه',
    supPurchasesDesc: 'مجموع اجناس خریداری شده',
    supPaidDesc: 'پرداخت شده نقدی / صرافی / بانک',
    supOwedDesc: 'شرکت در انتظار تسویه حساب',
    supNoSuppliersFound: 'هیچ شرکتی با این مشخصات یافت نشد.',
    supEditModalHeader: 'ویرایش مشخصات شرکت تامین‌کننده',

    // Detailed Component Keys - Accounts
    accCustomerReceivables: 'طلب از مشتریان (باقیات پرچون)',
    accSupplierPayables: 'بدهی به شرکت‌ها (باقیات عمده)',
    accNetBalancePosition: 'موقعیت موازنه خالص طلب و بدهی',
    accNetOperatingProfit: 'مفاد خالص عملیاتی',
    accSurplusText: 'طلب بیشتر از بدهی است (مازاد مثبت)',
    accDeficitText: 'بدهی بیشتر از طلب است',
    accProfitSubtitle: 'مفاد ناخالص منهای تمام مصارف دواخانه',
    accTabAll: 'نمای کامل تمام حساب‌ها و باقیات',
    accTabCustomers: 'لیست مشتریان قرضدار',
    accTabSuppliers: 'لیست شرکت‌های طلبکار',
    accCustomerLedgerTable: 'جدول حسابات و باقیات مشتریان',
    accSupplierLedgerTable: 'جدول بدهی‌ها و باقیات شرکت‌ها',
    accCollectBtn: 'دریافت',
    accPayBtn: 'پرداخت',
    accCustPendingCount: 'مشتری با باقیمانده طلب',
    accSuppAwaitingCount: 'شرکت در انتظار تصفیه',
    accNoCustDues: 'تمام حساب‌های مشتریان کاملاً تصفیه شده و هیچ طلبی وجود ندارد.',
    accNoSuppDues: 'تمام حساب‌های شرکت‌ها تصفیه است و هیچ بدهی وجود ندارد.',

    // Detailed Component Keys - Expenses
    expToday: 'مصارف امروز',
    expTodaySub: 'برداشت شده از دخل نقدی امروز',
    expThisMonth: 'مجموع مصارف ماه جاری',
    expThisMonthSub: 'دوره مالی جاری',
    expAllTime: 'مجموع مصارف از بدو فعالیت',
    expAllTimeSub: 'مورد مصارف ثبت شده',
    expLargestCat: 'بزرگترین قلم مصرف',
    expNewExpenseTitle: 'ثبت مصرف جدید دواخانه',
    expPurposeLabel: 'عنوان مصرف / جنس خریداری شده',
    expCategoryLabel: 'دسته‌بندی مصرف',
    expSpentByLabel: 'پرداخت‌کننده / گیرنده پول',
    expAmountLabel: 'مبلغ مصرف',
    expDateLabel: 'تاریخ',
    expNotesLabel: 'شرح و توضیحات اضافی',
    expSaveButton: 'ثبت نهایی مصرف',
    expHistoryTitle: 'دفترچه ثبت و سوابق مصارف',
    expSearchPlaceholder: 'جستجوی مصارف بر اساس عنوان، پرداخت‌کننده، یا توضیحات...',
    expFilterAll: 'همه دسته‌بندی‌ها',
    expColPurpose: 'شرح مصرف',
    expColCategory: 'دسته‌بندی',
    expColSpentBy: 'شخص',
    expColDate: 'تاریخ',
    expColAmount: 'مبلغ',
    expColActions: 'عملیات',
    expLoggedCount: 'مورد برداشت هزینه ثبت شده',
    expNoExpensesFound: 'هیچ مصرفی مطابق با جستجو یا فیلتر شما یافت نشد.',

    // Detailed Component Keys - Sarafi Bank
    sarafiTitleFull: 'بخش صرافی و حسابات بانکی',
    sarafiDescFull: 'این بخش در حال حاضر به صورت آماده و محفوظ نگه داشته شده است. شما می‌توانید موجودی ادویه، فروشات عاجل، حسابات مشتریان، باقیات شرکت‌ها و مصارف دکان را از بخش‌های مربوطه مدیریت کنید.',
    sarafiBadgeFull: 'سیستم ارتباطی صرافی و حسابات بانکی دواخانه',

    // Authentication & Login
    authLoginTitle: 'سیستم مدیریت ادویه رایان',
    authLoginSubtitle: 'جهت دسترسی به سیستم مدیریت ادویه، فروشات و حسابداری وارد شوید',
    authEmailLabel: 'ایمیل آدرس',
    authPasswordLabel: 'رمز عبور',
    authSignInBtn: 'ورود به سیستم',
    authSigningIn: 'در حال ورود...',
    authRememberMe: 'مرا به خاطر بسپار',
    authInvalidCredentials: 'ایمیل آدرس یا رمز عبور وارد شده نادرست است. لطفاً دوباره کوشش نمایید.',
    authLogout: 'خروج از حساب',
    authCurrentUser: 'کاربر فعال',
  },

  ps: {
    ...extra(2),
    appName: 'د رایان میډي‌سټور درملتون',
    appSubtitle: 'د درملو، خرڅلاو او مالي حسابونو د مدیریت سیسټم',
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
    customerStatement: 'د پېرودونکي حساب‌پاڼه',
    supplierStatement: 'د عرضه کوونکي حساب‌پاڼه',
    printDocument: 'چاپ',
    closeDocument: 'تړل',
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
    receiptPharmacyName: 'د رایان میډي‌سټور درملتون',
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

    // Detailed Component Keys - Make Sale
    posViewReceipt: 'د پلور بل لیدل',
    posDirectChoose: '-- یا په مستقیم ډول د درملو له لیست څخه وټاکئ --',
    posNoMatch: 'په دې نوم هیڅ درمل ونه موندل شول',
    posOutOfStock: 'خلاص شوی',
    posAvailable: 'شته',
    posCheckoutHeader: 'د پیرودونکي معلومات او د بل تادیه',
    posCheckoutSub: 'د پاتې پیسو اتومات حساب او د حسابونو همغږي',
    posAutoAddedToCust: 'د پیرودونکو په لست کې اتومات ثبت',
    posExistingCustFound: 'پخواني پیرودونکي وموندل شول',
    posSubtotalPrice: 'د پلور ټولیزه بیه (فرعي):',
    posDueDescAdded: 'د پیرودونکي په پاتې حساب کې به جمع شي',
    posDueDescCleared: 'بې له پاتې / بشپړ تصفیه شوی',
    posProfitAuto: 'ګټه (اتومات محاسبه):',
    posCompleteSaleBtn: 'پلور بشپړ کړئ او بل چاپ کړئ',
    posItem: 'قلم دوا',
    posLineTotal: 'ټولټال',
    posAction: 'کړنه',
    posPrescriptionNotes: 'نسخه / یادښت',
    posAvailableCount: 'ډوله درمل شتون لري',
    posSoldPriceSubtotal: 'د پلور بیه',
    posSearchMedicineItem: 'د درملو لټون او غوره کول',
    posTypeDrugPlaceholder: 'د درملو نوم (لکه اګمنټین، پانډول)، کټګوري یا جنریک فارمول ولیکئ...',
    posContactPhone: 'د اړیکې شمېره / ټیلیفون',
    posCartCount: 'د پلور ټوکرۍ ({count} قلمه)',
    posNoItemsCart: 'تر اوسه هیڅ درمل ټوکرۍ ته نه دي اضافه شوي.',
    posSearchPickPrompt: 'له پورته برخې څخه درمل وپلټئ یا وټاکئ.',
    posRemoveFromCart: 'له ټوکرۍ لرې کول',

    // Detailed Component Keys - Add Product
    addProdHeader: 'د درملو او اجناسو معلومات',
    addProdSub: 'د کیمیاوي ترکیب، قیمت او زېرمې معلومات ډک کړئ',
    addProdTotalRegistered: 'ټول ثبت شوي درمل:',
    addProdGeneric: 'جنریک / کیمیاوي نوم',
    addProdPackagingUnit: 'د بسته بندۍ واحد',
    addProdPurchasePrice: 'د پیرودلو بیه',
    addProdSellingPrice: 'د پلورلو بیه',
    addProdStockQuantity: 'د درملو شمېر / موجودي',
    addProdLowStockAlert: 'د خلاصېدو د خبرتیا کچه',
    addProdMarginAuto: 'د ګټې سلنه (اتومات)',
    addProdProfitMargin: 'د ګټې حاشیه',
    addProdProfitPer: 'ګټه په هر',
    addProdEnterPriceToCalc: '— (د حساب لپاره د پیرودلو او پلورلو بیه ولیکئ)',
    addProdProfitable: 'ګټور',
    addProdManufacturer: 'جوړونکی شرکت / نښه',
    addProdSupplierDetails: 'د درملو عرضه کوونکی شرکت',
    addProdExpirationDate: 'د پای نیټه (انقضا)',
    addProdBatchNumber: 'د بستې / لاټ نمبر (اختیاري)',
    addProdClear: 'فورمه پاکه کړئ',
    addProdAddItem: 'درمل ثبت کړئ',
    addProdBrandsTitle: 'برنډونه او شرکتونه',
    addProdNewBrandPlaceholder: 'د نوي برنډ یا شرکت نوم',
    addProdAdd: 'اضافه کول',
    addProdDelete: 'حذف',
    addProdCategoriesTitle: 'د درملو کټګورۍ',
    addProdNewCategoryPlaceholder: 'د نوې کټګورۍ نوم',
    addProdViewInInventory: 'په ګودام کې کتل ←',
    addProdNamePlaceholder: 'مثال: Augmentin 625mg, Panadol Extra',
    addProdGenericPlaceholder: 'مثال: Amoxicillin + Clavulanate, Paracetamol',
    addProdBatchPlaceholder: 'مثال: LOT-2026-B9',

    // Detailed Component Keys - Inventory
    invTotalItems: 'ټول ثبت شوي درمل',
    invTotalStockUnits: 'په الماریو کې ټول پاکټونه',
    invTotalInventoryCost: 'د اخیستلو ټولیز ارزښت',
    invTotalRetailValue: 'د پلورلو ټولیز ارزښت',
    invExportCSV: 'اکسل / CSV ډاونلوډ کړئ',
    invFilterAllStatus: 'د زېرمې ټول حالتونه',
    invFilterInStock: 'پوره درمل شته (سالم)',
    invFilterLowStockText: 'د خلاصېدو خبرداری',
    invFilterOutOfStockText: 'خلاص شوي درمل (۰)',
    invFilterExpiringText: 'د نیټې پای ته نږدې (۹۰ ورځې)',
    invColProductName: 'د درملو نوم',
    invColCategory: 'کټګوري',
    invColBrand: 'شرکت / برنډ',
    invColStock: 'زېرمه / شمېر',
    invColPurchase: 'د اخیستلو بیه',
    invColSell: 'د پلور بیه',
    invColTotalVal: 'ټولیز ارزښت',
    invColExpiry: 'د انقضا نیټه',
    invColBatch: 'د بچ نمبر',
    invColActions: 'کړنې',
    invRestock: 'موجودي زیاتول',
    invEdit: 'سمول',
    invDelete: 'حذف',
    invRestockModalTitle: 'د درملو چټکه زېرمه کول',
    invRestockQtyLabel: 'د اضافه کولو شمېر',
    invRestockProjected: 'له زیاتولو وروسته موجودي',
    invRestockConfirmBtn: 'تایید او په ګودام کې اضافه کړئ',
    invEditModalTitle: 'د درملو معلومات سم کړئ',
    invSaveEditBtn: 'بدلونونه خوندي کړئ',
    invClose: 'بندول',
    invUnitsOnShelf: 'پاکټه په المارۍ کې',
    invHealthyStock: 'ډوله درمل په ښه حالت کې',
    invNoMatchingProducts: 'ستاسو د لټون یا فلټر مطابق هیڅ درمل ونه موندل شول.',

    // Detailed Component Keys - Customers
    custTotalCustomers: 'ټول پیرودونکي',
    custTotalSalesVol: 'د پلورلو ټولیز حجم',
    custReceivedMoney: 'ترلاسه شوې نغدې پیسې',
    custPendingMoney: 'پاتې پیسې / پورونه',
    custFilterDueOnly: 'یوازې پوروړي پیرودونکي وښایه',
    custShowAll: 'ټول پیرودونکي وښایه',
    custColName: 'د پیرودونکي نوم',
    custColPhone: 'د اړیکې شمېره',
    custColOrders: 'د بلونو شمېر',
    custColTotalSpent: 'ټولې پیرودنې',
    custColPaid: 'ورکړل شوې پیسې',
    custColDue: 'پاتې / پور',
    custColLastSale: 'وروستی راتګ',
    custColActions: 'کړنې',
    custLedgerBtn: 'حساب او بلونه',
    custCollectBtn: 'پاتې پیسې ترلاسه کړئ',
    custCollectModalHeader: 'له پیرودونکي څخه د پیسو ترلاسه کول',
    custPaymentAmount: 'د تادیې اندازه',
    custPaymentNotes: 'د تادیې یادښت / بل',
    custConfirmReceive: 'تادیه تایید او ثبت کړئ',
    custLedgerTitle: 'د پیرودونکي د حساب کتاب',
    custAutoRegFromSales: 'د پلور پر مهال اتومات ثبت شوی',
    custGrossBilled: 'د پیرودونکو مجموعي بلونه',
    custCollectedCashBank: 'په نغدو یا بانک کې ترلاسه شوي',
    custCustomersWithDue: 'پیرودونکي پاتې پیسې لري',
    custNoCustomersFound: 'په دې نوم هیڅ پیرودونکی ونه موندل شو.',
    custSalesHistory: 'د پیرودل شوو درملو او بلونو تاریخچه',
    custNoSalesHistory: 'د دې پیرودونکي لپاره تر اوسه کوم بل نه دی ثبت شوی.',

    // Detailed Component Keys - Suppliers
    supTotalSuppliers: 'ټول عرضه کوونکي شرکتونه',
    supTotalProcured: 'ټول پیرودل شوي درمل',
    supTotalPaidToSup: 'ټولې ورکړل شوې پیسې',
    supTotalBalanceOwed: 'شرکتونو ته پاتې پیسې',
    supAddNewBtn: 'نوی شرکت اضافه کړئ',
    supColCompany: 'د شرکت نوم / استازولي',
    supColContactPerson: 'مسوول کس',
    supColPhone: 'د اړیکې شمېره',
    supColAddress: 'پته / مارکېټ',
    supColTotalPurchased: 'ټولې پیرودنې',
    supColPaid: 'ورکړل شوې پیسې',
    supColOwed: 'پاتې پیسې',
    supPayDueAction: 'پاتې پیسې ورکړئ',
    supEditAction: 'سمول',
    supDeleteAction: 'حذف',
    supPayModalHeader: 'شرکت ته د پاتې پیسو ورکړه',
    supAmountToPay: 'د ورکړې اندازه',
    supPayNotes: 'د سند شمېره / یادښت',
    supConfirmPaymentBtn: 'تادیه تایید او ثبت کړئ',
    supAddModalHeader: 'د درملو نوی شرکت ثبت کړئ',
    supFormCompanyName: 'د شرکت نوم',
    supFormContactPerson: 'د استازي نوم',
    supFormPhone: 'د اړیکې شمېره',
    supFormEmail: 'بریښنالیک (اختیاري)',
    supFormAddress: 'د دفتر پته',
    supSaveSupplierBtn: 'شرکت خوندي کړئ',
    supDistributorsDesc: 'د درملو واردوونکي او وېشونکي شرکتونه',
    supPurchasesDesc: 'ټول پیرودل شوي اجناس',
    supPaidDesc: 'په نغدو / صرافۍ / بانک کې ورکړل شوي',
    supOwedDesc: 'شرکتونه د حساب تصفیې ته سترګې په لاره دي',
    supNoSuppliersFound: 'په دې مشخصاتو هیڅ شرکت ونه موندل شو.',
    supEditModalHeader: 'د شرکت معلومات سم کړئ',

    // Detailed Component Keys - Accounts
    accCustomerReceivables: 'له پیرودونکو څخه غوښتنې (باقیات)',
    accSupplierPayables: 'شرکتونو ته پورونه (د تادیې وړ)',
    accNetBalancePosition: 'د غوښتنو او پورونو خالص توازن',
    accNetOperatingProfit: 'خالصه عملیاتي ګټه',
    accSurplusText: 'غوښتنې تر پورونو زیاتې دي (مثبت)',
    accDeficitText: 'پورونه تر غوښتنو زیات دي',
    accProfitSubtitle: 'ناخالصه ګټه منفي د درملتون ټول لګښتونه',
    accTabAll: 'د ټولو حسابونو او پاتې پیسو عمومي لید',
    accTabCustomers: 'د پوروړو پیرودونکو لیست',
    accTabSuppliers: 'د طلبکارو شرکتونو لیست',
    accCustomerLedgerTable: 'د پیرودونکو د حسابونو او پاتې پیسو جدول',
    accSupplierLedgerTable: 'شرکتونو ته د پاتې پیسو او پورونو جدول',
    accCollectBtn: 'ترلاسه کول',
    accPayBtn: 'ورکول',
    accCustPendingCount: 'پیرودونکي باقي لري',
    accSuppAwaitingCount: 'شرکتونه پیسې غواړي',
    accNoCustDues: 'د ټولو پیرودونکو حسابونه تصفیه دي او هیڅ پور نشته.',
    accNoSuppDues: 'ټولو شرکتونو ته حسابونه پاک شوي او هیڅ پور نه دی پاتې.',

    // Detailed Component Keys - Expenses
    expToday: 'د نن ورځې لګښتونه',
    expTodaySub: 'نن له دخل څخه اخیستل شوي',
    expThisMonth: 'د روانې میاشتې ټول لګښتونه',
    expThisMonthSub: 'روانه مالي میاشت',
    expAllTime: 'د درملتون ټولیز لګښتونه',
    expAllTimeSub: 'ثبت شوي لګښتونه',
    expLargestCat: 'تر ټولو لوی لګښت',
    expNewExpenseTitle: 'د درملتون نوی لګښت ثبت کړئ',
    expPurposeLabel: 'د لګښت موضوع / اخیستل شوی شی',
    expCategoryLabel: 'د لګښت کټګوري',
    expSpentByLabel: 'ورکوونکی / اخیستونکی',
    expAmountLabel: 'د لګښت اندازه',
    expDateLabel: 'نیټه',
    expNotesLabel: 'اضافي توضیحات',
    expSaveButton: 'لګښت ثبت کړئ',
    expHistoryTitle: 'د ثبت شوو لګښتونو کتابچه',
    expSearchPlaceholder: 'د لګښتونو پلټنه د موضوع، اخیستونکي یا توضیحاتو له مخې...',
    expFilterAll: 'ټولې کټګورۍ',
    expColPurpose: 'د لګښت موضوع',
    expColCategory: 'کټګوري',
    expColSpentBy: 'شخص',
    expColDate: 'نیټه',
    expColAmount: 'اندازه',
    expColActions: 'کړنه',
    expLoggedCount: 'ثبت شوي لګښتونه',
    expNoExpensesFound: 'ستاسو د لټون مطابق هیڅ لګښت ونه موندل شو.',

    // Detailed Component Keys - Sarafi Bank
    sarafiTitleFull: 'د صرافۍ او بانکي حسابونو څانګه',
    sarafiDescFull: 'دا برخه اوسمهال چمتو ساتل شوې ده. تاسو کولی شئ د درملو زېرمه، د پلور بلونه، د پیرودونکو حسابونه، د شرکتونو پاتې پیسې او لګښتونه د خپلو برخو له لارې اداره کړئ.',
    sarafiBadgeFull: 'د صرافۍ حوالې او د بانکي حسابونو یوځای کولو سیسټم',

    // Authentication & Login
    authLoginTitle: 'د رایان میډي‌سټور درملتون',
    authLoginSubtitle: 'د درملو، خرڅلاو او مالي حسابونو د مدیریت سیسټم ته ننوځئ',
    authEmailLabel: 'د بریښنالیک پته',
    authPasswordLabel: 'پټ نوم / رمز',
    authSignInBtn: 'سیسټم ته ننوتل',
    authSigningIn: 'د ننوتلو په حال کې...',
    authRememberMe: 'ما په یاد وساته',
    authInvalidCredentials: 'داخل شوی برېښنالیک یا رمز ناسم دی. مهرباني وکړئ بیا هڅه وکړئ.',
    authLogout: 'له حساب څخه وتل',
    authCurrentUser: 'فعال کارن',
  },
};
