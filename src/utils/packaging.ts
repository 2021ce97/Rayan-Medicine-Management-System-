import type { Product, TabletPackaging } from '../types';

export const supportsTabletPackaging = (unit: string) => ['Box', 'Strip', 'Tablet'].includes(unit);
export const stockUnit = (product: Product) => product.packaging ? 'Tablet' : product.unit;

export function packingFactor(packaging: TabletPackaging, unit: string) {
  if (unit === 'Tablet') return 1;
  if (unit === 'Box') return packaging.tabletsPerBox;
  if (unit === 'Strip') return packaging.tabletsPerStrip;
}

export function packingOptions(product: Product, packaging = product.packaging) {
  if (!packaging) return [{ unit: product.unit, factor: 1 }];
  return ['Box', 'Strip', 'Tablet'].flatMap(unit => {
    const factor = packingFactor(packaging, unit);
    return factor ? [{ unit, factor }] : [];
  });
}

export function validPackaging(packaging: TabletPackaging, originalUnit: string) {
  const { tabletsPerBox: box, tabletsPerStrip: strip } = packaging;
  const validFactor = (value?: number) => value === undefined || (Number.isSafeInteger(value) && value > 0);
  return supportsTabletPackaging(originalUnit) && Boolean(box || strip) && validFactor(box) && validFactor(strip)
    && Boolean(packingFactor(packaging, originalUnit)) && (!box || !strip || box % strip === 0);
}

export function samePackaging(a: TabletPackaging, b: TabletPackaging) {
  return a.tabletsPerBox === b.tabletsPerBox && a.tabletsPerStrip === b.tabletsPerStrip;
}

export function convertUnpackedStock(product: Product, packaging: TabletPackaging): Product | null {
  if (product.packaging) return samePackaging(product.packaging, packaging) ? product : null;
  const factor = packingFactor(packaging, product.unit);
  if (!factor || !Number.isSafeInteger(product.quantity * factor) || !Number.isSafeInteger(product.lowStockThreshold * factor)) return null;
  return { ...product, packaging, quantity: product.quantity * factor,
    purchasePrice: product.purchasePrice / factor, lowStockThreshold: product.lowStockThreshold * factor };
}
