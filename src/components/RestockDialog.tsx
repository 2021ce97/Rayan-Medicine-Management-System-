import { useState } from 'react';
import { Boxes, Calculator, CalendarDays, PackagePlus, Tag, Truck, Wallet } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { catalogLabel } from '../translations/format';
import type { Product, PurchasePosting } from '../types';
import { averageStockCost, currencyOf, money } from '../utils/money';
import { canRecordLot, findRestockLot, medicineKey } from '../utils/stockLots';
import { convertUnpackedStock, packingOptions, stockUnit } from '../utils/packaging';
import { previousPurchaseCost } from '../utils/restockCorrections';
import { emptyPackingDraft, readPackingDraft, TabletPackingFields } from './TabletPackingFields';
import { PurchaseField } from './CurrencyField';
import { FormDialog } from './FormDialog';

export function RestockDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { language, products, suppliers, restockProduct, sync, t } = usePharmacy();
  const [quantity, setQuantity] = useState<number | ''>('');
  const [amount, setAmount] = useState<number | ''>('');
  const [supplierId, setSupplierId] = useState('');
  const [posting, setPosting] = useState<PurchasePosting>('stock');
  const [packing, setPacking] = useState(emptyPackingDraft);
  const [purchaseUnit, setPurchaseUnit] = useState(product.unit);
  const [batchNumber, setBatchNumber] = useState(product.batchNumber ?? '');
  const [expirationDate, setExpirationDate] = useState(product.expirationDate || '');
  const [saveFailed, setSaveFailed] = useState(false);
  const code = currencyOf(product);
  const existingPackaging = products.find(entry => entry.packaging && medicineKey(entry) === medicineKey(product))?.packaging;
  const packaging = existingPackaging ?? readPackingDraft(packing, product.unit);
  const options = packingOptions(product, packaging);
  const selectedUnit = options.find(option => option.unit === purchaseUnit) ?? options.find(option => option.unit === product.unit);
  const validPacking = Boolean(selectedUnit) && (packing.mode === 'none' || Boolean(packaging));
  const unit = catalogLabel(stockUnit(product), language);
  const validQuantity = typeof quantity === 'number' && Number.isSafeInteger(quantity) && quantity > 0;
  const validAmount = typeof amount === 'number' && Number.isFinite(amount) && amount >= 0;
  const supplierAvailable = !supplierId || suppliers.some(supplier => supplier.id === supplierId);
  const lot = findRestockLot(products, product, batchNumber.trim(), expirationDate);
  const validLot = canRecordLot(batchNumber.trim(), expirationDate, lot);
  const previewLot = lot && packaging ? convertUnpackedStock(lot, packaging) : lot;
  const stockQuantity = validQuantity && selectedUnit ? quantity * selectedUnit.factor : 0;
  const previewUnit = catalogLabel(packaging ? 'Tablet' : product.unit, language);
  const previousCost = selectedUnit && previousPurchaseCost(products, product, lot, selectedUnit.unit, packaging);
  const currentCost = previewLot?.purchasePrice ?? (packaging ? convertUnpackedStock(product, packaging)?.purchasePrice : product.purchasePrice);

  return (
    <FormDialog Icon={PackagePlus} title={t.invRestockModalTitle} closeLabel={t.invClose}
      onClose={() => { if (!sync.saving) onClose(); }}>
      <form className="app-form restock-form" aria-busy={sync.saving} onSubmit={async event => {
        event.preventDefault();
        if (sync.saving || !validQuantity || !validAmount || !supplierAvailable || !validLot) return;
        if (!selectedUnit || !validPacking) {
          setSaveFailed(true);
          return;
        }
        setSaveFailed(false);
        const saved = await restockProduct(product.id, {
          quantity, purchaseAmount: amount, currency: code, supplierId: supplierId || undefined, posting,
          batchNumber, expirationDate, unit: selectedUnit.unit, packaging,
        });
        if (saved) onClose();
        else setSaveFailed(true);
      }}>
        <div className="restock-product">
          <Boxes size={21} aria-hidden="true" />
          <div>
            <strong>{product.name}</strong>
            <small>{t.restockCurrentStock} <bdi>{product.quantity}</bdi> {unit}
              {product.batchNumber && <> · {t.invColBatch} <bdi>{product.batchNumber}</bdi></>}
            </small>
          </div>
        </div>

        <fieldset className="restock-lot">
          <legend>{t.restockBatchDetails}</legend>
          <div className="restock-fields">
            <label htmlFor="restock-batch">
              <span><Tag size={16} aria-hidden="true" />{t.invColBatch}</span>
              <input id="restock-batch" type="text" value={batchNumber} required={!lot} disabled={sync.saving}
                onChange={event => setBatchNumber(event.target.value)} />
            </label>
            <label htmlFor="restock-expiry">
              <span><CalendarDays size={16} aria-hidden="true" />{t.invColExpiry}</span>
              <input id="restock-expiry" type="date" value={expirationDate} required={!lot} disabled={sync.saving}
                onChange={event => setExpirationDate(event.target.value)} />
            </label>
          </div>
          <small aria-live="polite">{lot ? t.restockMatchingBatch : validLot ? t.restockSeparateBatch : t.restockNewBatchRequired}</small>
        </fieldset>

        <TabletPackingFields unit={product.unit} value={packing} existing={existingPackaging} disabled={sync.saving}
          onChange={draft => { setPacking(draft); setPurchaseUnit(product.unit); }} />
        <label className="restock-purchase-unit" htmlFor="restock-purchase-unit">
          <span>{t.packingPurchaseUnit}</span>
          <select id="restock-purchase-unit" value={selectedUnit?.unit} disabled={sync.saving}
            onChange={event => setPurchaseUnit(event.target.value)}>
            {options.map(option => <option key={option.unit} value={option.unit}>{catalogLabel(option.unit, language)}</option>)}
          </select>
        </label>
        <p className="restock-previous-cost">
          <span>{t.restockPreviousUnitCost}{previousCost === undefined && <small>{t.restockCurrentUnitCost}</small>}</span>
          <strong id="restock-previous-cost"><bdi>{previousCost !== undefined
            ? money(previousCost, code)
            : currentCost !== undefined && selectedUnit ? money(currentCost * selectedUnit.factor, code) : '—'}</bdi>
            {' / '}{catalogLabel(selectedUnit?.unit ?? product.unit, language)}
          </strong>
        </p>
        <div className="restock-fields">
          <label htmlFor="restock-quantity">
            <span><Boxes size={16} aria-hidden="true" />{t.invRestockQtyLabel} ({catalogLabel(selectedUnit?.unit ?? product.unit, language)})</span>
            <input id="restock-quantity" type="number" inputMode="numeric" min="1" step="1" value={quantity} required
              disabled={sync.saving} onChange={event => setQuantity(event.target.value === '' ? '' : event.target.valueAsNumber)} />
          </label>
          <label htmlFor="restock-purchase-amount">
            <span><Wallet size={16} aria-hidden="true" />{t.restockPurchaseAmount} ({code})</span>
            <input id="restock-purchase-amount" type="number" inputMode="decimal" min="0" step="0.01" value={amount} required
              disabled={sync.saving} onChange={event => setAmount(event.target.value === '' ? '' : event.target.valueAsNumber)} />
          </label>
        </div>

        <div className="restock-supplier">
          <label htmlFor="restock-supplier">
            <span><Truck size={16} aria-hidden="true" />{t.restockOptionalSupplier}</span>
            <select id="restock-supplier" value={supplierId} disabled={sync.saving} onChange={event => {
              setSupplierId(event.target.value);
              setPosting('stock');
            }}>
              <option value="">{t.restockNoSupplier}</option>
              {!supplierAvailable && <option value={supplierId} disabled>{t.restockSupplierUnavailable}</option>}
              {suppliers.map(supplier =>
                <option key={supplier.id} value={supplier.id}>{supplier.company || supplier.name}</option>
              )}
            </select>
          </label>
          {supplierId && supplierAvailable && <PurchaseField value={posting} onChange={setPosting} disabled={sync.saving} />}
        </div>

        <div className="restock-summary">
          <div>
            <span>{t.restockBatchStock}</span>
            <output htmlFor="restock-quantity restock-purchase-unit"><bdi>{(previewLot?.quantity ?? 0) + stockQuantity}</bdi> {previewUnit}</output>
          </div>
          <div>
            <span><Calculator size={15} aria-hidden="true" />{t.restockBatchCost} ({previewUnit})</span>
            <output id="restock-average-cost" htmlFor="restock-quantity restock-purchase-amount">
              <bdi>{stockQuantity > 0 && validAmount && validLot && validPacking
                ? money(previewLot ? averageStockCost(previewLot, stockQuantity, amount) : amount / stockQuantity, code) : '—'}</bdi>
            </output>
          </div>
        </div>
        {saveFailed && <p role="alert" className="restock-error">{sync.error ? t[sync.error] : t.restockSaveError}</p>}
        <div className="app-form-actions">
          <button type="button" className="form-secondary" disabled={sync.saving} onClick={onClose}>{t.invClose}</button>
          <button type="submit" className="form-primary" disabled={sync.saving || !supplierAvailable}>
            <PackagePlus size={16} aria-hidden="true" />{sync.saving ? t.savingWorkspace : t.invRestockConfirmBtn}
          </button>
        </div>
      </form>
    </FormDialog>
  );
}
