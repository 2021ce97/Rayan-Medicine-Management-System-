import { useState } from 'react';
import { Boxes, Calculator, PackagePlus, Truck, Wallet } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { catalogLabel } from '../translations/format';
import type { Product, PurchasePosting } from '../types';
import { averageStockCost, currencyOf, money } from '../utils/money';
import { PurchaseField } from './CurrencyField';
import { FormDialog } from './FormDialog';

export function RestockDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { language, suppliers, restockProduct, sync, t } = usePharmacy();
  const [quantity, setQuantity] = useState<number | ''>('');
  const [amount, setAmount] = useState<number | ''>('');
  const [supplierId, setSupplierId] = useState('');
  const [posting, setPosting] = useState<PurchasePosting>('stock');
  const [saveFailed, setSaveFailed] = useState(false);
  const code = currencyOf(product);
  const unit = catalogLabel(product.unit, language);
  const validQuantity = typeof quantity === 'number' && Number.isSafeInteger(quantity) && quantity > 0;
  const validAmount = typeof amount === 'number' && Number.isFinite(amount) && amount >= 0;
  const supplierAvailable = !supplierId || suppliers.some(supplier => supplier.id === supplierId);

  return (
    <FormDialog Icon={PackagePlus} title={t.invRestockModalTitle} closeLabel={t.invClose}
      onClose={() => { if (!sync.saving) onClose(); }}>
      <form className="app-form restock-form" aria-busy={sync.saving} onSubmit={async event => {
        event.preventDefault();
        if (sync.saving || !validQuantity || !validAmount || !supplierAvailable) return;
        setSaveFailed(false);
        const saved = await restockProduct(product.id, {
          quantity, purchaseAmount: amount, currency: code, supplierId: supplierId || undefined, posting,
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

        <div className="restock-fields">
          <label htmlFor="restock-quantity">
            <span><Boxes size={16} aria-hidden="true" />{t.invRestockQtyLabel} ({unit})</span>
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
            <span>{t.invRestockProjected}</span>
            <output htmlFor="restock-quantity"><bdi>{product.quantity + (validQuantity ? quantity : 0)}</bdi> {unit}</output>
          </div>
          <div>
            <span><Calculator size={15} aria-hidden="true" />{t.restockAverageCost}</span>
            <output id="restock-average-cost" htmlFor="restock-quantity restock-purchase-amount">
              <bdi>{validQuantity && validAmount ? money(averageStockCost(product, quantity, amount), code) : '—'}</bdi>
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
