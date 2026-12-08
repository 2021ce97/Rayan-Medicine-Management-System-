import type { Product, StockReceipt, TabletPackaging } from '../types';
import { averageStockCost, currencyOf, roundMoney } from './money';
import { packingFactor } from './packaging';
import { medicineKey } from './stockLots';

export const validRestockAmounts = (quantity: number, amount: number) =>
  Number.isSafeInteger(quantity) && quantity > 0 && Number.isFinite(amount) && amount >= 0 && roundMoney(amount) === amount;

export function restockCorrectionLock(product: Product, receipt: StockReceipt) {
  if (!receipt.correction) return 'legacy';
  const latest = product.restocks?.[0];
  const snapshot = latest?.correction;
  if (!snapshot || !latest.stockQuantity || snapshot.epoch !== product.stockEpoch ||
      receipt.correction.epoch !== product.stockEpoch || receipt.currency !== currencyOf(product) ||
      product.quantity !== snapshot.quantityBefore + latest.stockQuantity ||
      product.purchasePrice !== averageStockCost(
        { quantity: snapshot.quantityBefore, purchasePrice: snapshot.unitCostBefore }, latest.stockQuantity, latest.purchaseAmount,
      )) return 'stockChanged';
}

export function replayRestockCorrection(product: Product, index: number, quantity: number, purchaseAmount: number) {
  const restocks = product.restocks?.slice();
  const receipt = restocks?.[index];
  const original = receipt?.correction;
  if (!restocks || !receipt || !original || restockCorrectionLock(product, receipt) ||
      !validRestockAmounts(quantity, purchaseAmount)) return null;
  const factor = product.packaging ? packingFactor(product.packaging, receipt.unit ?? product.unit) : 1;
  if (!factor) return null;
  let stock = { quantity: original.quantityBefore, purchasePrice: original.unitCostBefore };
  for (let row = index; row >= 0; row--) {
    const entry = restocks[row];
    if (!entry.correction || entry.correction.epoch !== original.epoch ||
        entry.currency !== receipt.currency || !entry.stockQuantity) return null;
    const correcting = row === index;
    const nextQuantity = correcting ? quantity * factor : entry.stockQuantity;
    const nextAmount = correcting ? purchaseAmount : entry.purchaseAmount;
    if (!Number.isSafeInteger(stock.quantity + nextQuantity)) return null;
    restocks[row] = {
      ...entry, quantity: correcting ? quantity : entry.quantity, stockQuantity: nextQuantity, purchaseAmount: nextAmount,
      correction: {
        ...entry.correction, version: entry.correction.version + (correcting ? 1 : 0),
        quantityBefore: stock.quantity, unitCostBefore: stock.purchasePrice,
      },
    };
    stock = { quantity: stock.quantity + nextQuantity, purchasePrice: averageStockCost(stock, nextQuantity, nextAmount) };
  }
  return { ...product, ...stock, restocks };
}

export function previousPurchaseCost(products: Product[], selected: Product, lot: Product | undefined,
  requestedUnit: string, packaging?: TabletPackaging) {
  const key = medicineKey(selected);
  const validReceipt = (entry: StockReceipt) => entry.quantity > 0 && entry.currency === currencyOf(selected);
  let previous = lot?.restocks?.find(validReceipt);
  if (!previous) {
    for (const product of products) {
      if (medicineKey(product) !== key) continue;
      const receipt = product.restocks?.find(validReceipt);
      if (receipt && (!previous || receipt.date > previous.date)) previous = receipt;
    }
  }
  if (!previous) return undefined;
  const oldUnit = previous.unit ?? selected.unit;
  if (oldUnit === requestedUnit) return previous.purchaseAmount / previous.quantity;
  const from = packaging && packingFactor(packaging, oldUnit);
  const to = packaging && packingFactor(packaging, requestedUnit);
  return from && to ? previous.purchaseAmount * to / (previous.quantity * from) : undefined;
}
