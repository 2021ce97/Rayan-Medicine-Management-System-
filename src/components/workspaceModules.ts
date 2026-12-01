import {
  ChartNoAxesCombined, ShoppingCart, Boxes, PackagePlus, UsersRound,
  Truck, WalletCards, ReceiptText, Landmark,
} from 'lucide-react';

export const moduleTiles = [
  { page: 'dashboard', title: 'dashTitle', subtitle: 'dashSubtitle', label: 'navDashboard', Icon: ChartNoAxesCombined, tone: 'blue' },
  { page: 'make-sale', title: 'posTitle', subtitle: 'posSubtitle', label: 'navMakeSale', Icon: ShoppingCart, tone: 'green' },
  { page: 'inventory', title: 'inventoryTitle', subtitle: 'inventorySubtitle', label: 'navInventory', Icon: Boxes, tone: 'cyan' },
  { page: 'add-product', title: 'addProductTitle', subtitle: 'addProductSubtitle', label: 'navAddProduct', Icon: PackagePlus, tone: 'gold' },
  { page: 'customers', title: 'customersTitle', subtitle: 'customersSubtitle', label: 'navCustomers', Icon: UsersRound, tone: 'rose' },
  { page: 'suppliers', title: 'suppliersTitle', subtitle: 'suppliersSubtitle', label: 'navSuppliers', Icon: Truck, tone: 'blue' },
  { page: 'accounts', title: 'accountsTitle', subtitle: 'accountsSubtitle', label: 'navAccounts', Icon: WalletCards, tone: 'green' },
  { page: 'expenses', title: 'expensesTitle', subtitle: 'expensesSubtitle', label: 'navExpenses', Icon: ReceiptText, tone: 'gold' },
  { page: 'sarafi-bank', title: 'sarafiTitle', subtitle: 'sarafiSubtitle', label: 'navSarafiBank', Icon: Landmark, tone: 'violet' },
] as const;
