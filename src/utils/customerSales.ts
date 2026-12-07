import type { Customer, SaleTransaction } from '../types';

export function hasNamedCustomer(sale: SaleTransaction) {
  const name = sale.customerName.trim().toLowerCase();
  return name !== '' && name !== 'walk-in patient';
}

export function belongsToCustomer(sale: SaleTransaction, customer: Customer) {
  const name = sale.customerName.trim().toLowerCase();
  if (!hasNamedCustomer(sale)) return false;
  const phone = sale.customerPhone?.trim();
  return phone && !['-', 'N/A'].includes(phone) && customer.phone === phone
    || name === customer.name.trim().toLowerCase();
}
