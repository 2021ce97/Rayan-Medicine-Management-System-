import type { Customer, SaleTransaction } from '../types';

export function hasNamedCustomer(sale: SaleTransaction) {
  const name = sale.customerName.trim().toLowerCase();
  return name !== '' && name !== 'walk-in patient';
}

export function belongsToCustomer(sale: SaleTransaction, customer: Customer) {
  if (sale.customerId) return sale.customerId === customer.id;
  const name = sale.customerName.trim().toLowerCase();
  if (!hasNamedCustomer(sale)) return false;
  const phone = sale.customerPhone?.trim();
  return phone && !['-', 'N/A'].includes(phone) && customer.phone === phone
    || name === customer.name.trim().toLowerCase();
}

export function findSaleCustomer(sale: SaleTransaction, customers: Customer[]) {
  if (sale.customerId) return customers.find(customer => customer.id === sale.customerId);
  if (!hasNamedCustomer(sale)) return undefined;
  const phone = sale.customerPhone?.trim();
  if (phone && !['-', 'N/A'].includes(phone)) {
    const matches = customers.filter(customer => customer.phone.trim() === phone);
    if (matches.length === 1) return matches[0];
  }
  const name = sale.customerName.trim().toLowerCase();
  const matches = customers.filter(customer => customer.name.trim().toLowerCase() === name);
  return matches.length === 1 ? matches[0] : undefined;
}
