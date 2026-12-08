import type { Product } from '../types';
import { currencyOf } from './money';
import { samePackaging } from './packaging';

const normalize = (value = '') => value.trim().normalize('NFKC').toLowerCase();
const stockCalendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kabul', dateStyle: 'short' });

export const stockDate = () => stockCalendar.format(new Date());

export const medicineKey = (product: Pick<Product, 'name' | 'unit' | 'manufacturer' | 'currency'>) => JSON.stringify([
  normalize(product.name), normalize(product.unit), normalize(product.manufacturer), currencyOf(product),
]);

function hasLotDetails(product: Product, batchNumber: string, expirationDate: string) {
  return normalize(product.batchNumber) === normalize(batchNumber) && (product.expirationDate || '') === expirationDate;
}

export function findRestockLot(products: Product[], selected: Product, batchNumber: string, expirationDate: string) {
  if (hasLotDetails(selected, batchNumber, expirationDate)) return selected;
  const key = medicineKey(selected);
  return products.find(product => medicineKey(product) === key && hasLotDetails(product, batchNumber, expirationDate));
}

export function canRecordLot(batchNumber: string, expirationDate: string, existing?: Product) {
  if (existing) return true;
  if (!batchNumber || !/^\d{4}-\d{2}-\d{2}$/.test(expirationDate)) return false;
  const expiry = Date.parse(expirationDate);
  return Number.isFinite(expiry) && new Date(expiry).toISOString().slice(0, 10) === expirationDate;
}

export interface MedicineLots {
  key: string;
  product: Product;
  lots: Product[];
  sellableLots: Product[];
  available: number;
}

export function groupMedicineLots(products: Product[], today: string) {
  const groups = new Map<string, MedicineLots>();
  for (const product of products) {
    const key = medicineKey(product);
    const group = groups.get(key) ?? { key, product, lots: [], sellableLots: [], available: 0 };
    group.lots.push(product);
    if (product.packaging && !group.product.packaging) group.product = product;
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    const packaging = group.product.packaging;
    group.sellableLots = group.lots.filter(product => product.quantity > 0 && (!product.expirationDate || product.expirationDate >= today) &&
      (packaging ? product.packaging && samePackaging(packaging, product.packaging) : !product.packaging));
    group.available = group.sellableLots.reduce((count, product) => count + product.quantity, 0);
    group.sellableLots.sort((a, b) => (a.expirationDate || '9999-12-31').localeCompare(b.expirationDate || '9999-12-31')
      || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  }
  return groups;
}

export function availablePacking(lots: Product[], factor: number) {
  return lots.reduce((total, product) => total + Math.floor(product.quantity / factor), 0);
}

export function allocateStock(lots: Product[], quantity: number, factor = 1) {
  const allocations: { product: Product; quantity: number }[] = [];
  let remaining = quantity;
  for (const product of lots) {
    if (remaining <= 0) break;
    const used = Math.min(remaining, Math.floor(product.quantity / factor));
    if (!used) continue;
    allocations.push({ product, quantity: used });
    remaining -= used;
  }
  return allocations;
}
