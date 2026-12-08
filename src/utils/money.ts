import type { Currency, Customer, CustomerBalance, Supplier, SupplierBalance } from '../types';

export const currencies: Currency[] = ['AFN', 'USD', 'PKR'];
export const currencyOf = (entry: { currency?: Currency }) => entry.currency ?? 'AFN';
export const roundMoney = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;
export const averageStockCost = (stock: { quantity: number; purchasePrice: number }, added: number, cost: number) =>
  (stock.quantity * stock.purchasePrice + cost) / (stock.quantity + added);
export const money = (amount: number, currency: Currency = 'AFN') =>
  `${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;

export const emptyCustomerBalance: CustomerBalance = { totalOrders: 0, totalSpent: 0, receivedMoney: 0, pendingMoney: 0 };
export const emptySupplierBalance: SupplierBalance = { totalPurchased: 0, totalPaid: 0, balanceOwed: 0 };

// The original numeric columns are the AFN ledger, including for older records.
export function customerBalance(customer: Customer, currency: Currency): CustomerBalance {
  return currency === 'AFN' ? customer : customer.balances?.[currency] ?? emptyCustomerBalance;
}
export function supplierBalance(supplier: Supplier, currency: Currency): SupplierBalance {
  return currency === 'AFN' ? supplier : supplier.balances?.[currency] ?? emptySupplierBalance;
}
export function saveCustomerBalance(customer: Customer, currency: Currency, balance: CustomerBalance): Customer {
  return currency === 'AFN' ? { ...customer, ...balance } : { ...customer, balances: { ...customer.balances, [currency]: balance } };
}
export function saveSupplierBalance(supplier: Supplier, currency: Currency, balance: SupplierBalance): Supplier {
  return currency === 'AFN' ? { ...supplier, ...balance } : { ...supplier, balances: { ...supplier.balances, [currency]: balance } };
}
