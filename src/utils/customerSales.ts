import type { Customer, SaleTransaction } from '../types';

export function belongsToCustomer(sale: SaleTransaction, customer: Customer) {
  const name = sale.customerName.trim().toLowerCase();
  if (!name || name === 'walk-in patient') return false;
  const phone = sale.customerPhone?.trim();
  return phone && !['-', 'N/A'].includes(phone) && customer.phone === phone
    || name === customer.name.trim().toLowerCase();
}
