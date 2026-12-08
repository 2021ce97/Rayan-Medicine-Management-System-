import { useState } from 'react';
import { History, PencilLine } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { catalogLabel, displayDate } from '../translations/format';
import type { Product, StockReceipt } from '../types';
import { currencyOf, money } from '../utils/money';
import { stockUnit } from '../utils/packaging';
import { replayRestockCorrection, restockCorrectionLock } from '../utils/restockCorrections';
import { FormDialog } from './FormDialog';

export function StockCorrectionsDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { correctRestock, language, sync, t } = usePharmacy();
  const [editing, setEditing] = useState<StockReceipt>();
  const [quantity, setQuantity] = useState('');
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<keyof typeof t>();
  const tracking = editing?.correction;
  const index = tracking ? product.restocks?.findIndex(entry => entry.correction?.id === tracking.id) ?? -1 : -1;
  const current = product.restocks?.[index];
  const changed = Boolean(tracking && (!current?.correction || current.correction.version !== tracking.version));
  const lock = current && restockCorrectionLock(product, current);
  const preview = !changed && !lock && quantity && purchaseAmount
    ? replayRestockCorrection(product, index, Number(quantity), Number(purchaseAmount)) : null;

  const startEdit = (receipt: StockReceipt) => {
    setEditing(receipt);
    setQuantity(String(receipt.quantity));
    setPurchaseAmount(String(receipt.purchaseAmount));
    setSaved(false);
    setError(undefined);
  };

  return (
    <FormDialog title={t.stockCorrectionsTitle} Icon={History} closeLabel={t.closeDocument}
      onClose={() => { if (!sync.saving) onClose(); }}>
      <div className="stock-corrections">
        <div className="restock-product">
          <div>
            <strong>{product.name}</strong>
            <small>{product.batchNumber ? <>{t.invColBatch} <bdi>{product.batchNumber}</bdi></> : t.saleUnknownBatch}</small>
          </div>
        </div>
        {saved && <p role="status" className="stock-correction-status">{t.stockCorrectionSaved}</p>}
        {editing && tracking ? (
          <form className="app-form stock-correction-edit" aria-busy={sync.saving} onSubmit={async event => {
            event.preventDefault();
            if (sync.saving || changed || lock || !preview) return;
            setError(undefined);
            const result = await correctRestock(product.id, tracking.id, tracking.version, Number(quantity), Number(purchaseAmount));
            if (result === 'saved') {
              setEditing(undefined);
              setSaved(true);
              return;
            }
            const errors = {
              changed: 'stockCorrectionRecordChanged',
              locked: 'stockCorrectionStockChanged',
              overpaid: 'stockCorrectionOverpaid',
              supplierUnavailable: 'stockCorrectionSupplierUnavailable',
              invalid: 'stockCorrectionInvalid',
              failed: 'stockCorrectionFailed',
            } as const;
            setError(errors[result]);
          }}>
            <div className="restock-fields">
              <label>
                <span>{t.stockCorrectionQuantity} ({catalogLabel(editing.unit ?? product.unit, language)})</span>
                <input type="number" name="quantity" value={quantity} min="1" step="1" inputMode="numeric" required autoFocus
                  disabled={sync.saving || changed || Boolean(lock)} onChange={event => setQuantity(event.target.value)} />
              </label>
              <label>
                <span>{t.restockPurchaseAmount} ({editing.currency})</span>
                <input type="number" name="purchaseAmount" value={purchaseAmount} min="0" step="0.01" inputMode="decimal" required
                  disabled={sync.saving || changed || Boolean(lock)} onChange={event => setPurchaseAmount(event.target.value)} />
              </label>
            </div>
            {editing.supplierName && <p>{t.stockCorrectionSupplier} <bdi>{editing.supplierName}</bdi></p>}
            {preview && (
              <div className="restock-summary">
                <div><span>{t.invColStock}</span><output><bdi>{preview.quantity}</bdi> {catalogLabel(stockUnit(product), language)}</output></div>
                <div><span>{t.stockAverageUnitCost}</span><output><bdi>{money(preview.purchasePrice, currencyOf(product))}</bdi></output></div>
              </div>
            )}
            {(error || changed || lock) && <p role="alert" className="stock-delete-error">
              {changed ? t.stockCorrectionRecordChanged : lock ? t.stockCorrectionStockChanged
                : error === 'stockCorrectionFailed' && sync.error ? t[sync.error] : error && t[error]}
            </p>}
            <div className="app-form-actions">
              <button type="button" className="form-secondary" disabled={sync.saving}
                onClick={() => { setEditing(undefined); setError(undefined); }}>{t.invClose}</button>
              <button type="submit" className="form-primary" disabled={sync.saving || !preview}>
                {sync.saving ? t.savingWorkspace : t.stockCorrectionSave}
              </button>
            </div>
          </form>
        ) : product.restocks?.length ? (
          <ul className="stock-corrections-list">
            {product.restocks.map((receipt, position) => {
              const reason = restockCorrectionLock(product, receipt);
              return (
                <li key={receipt.correction?.id ?? receipt.date + '-' + position} className="stock-correction-entry">
                  <div>
                    <strong>{displayDate(receipt.date, language)}</strong>
                    <p><bdi>{receipt.quantity}</bdi> {catalogLabel(receipt.unit ?? product.unit, language)}
                      {' · '}<bdi>{money(receipt.purchaseAmount, receipt.currency)}</bdi></p>
                    {receipt.supplierName && <small>{receipt.supplierName}</small>}
                    {reason && <small>{reason === 'legacy' ? t.stockCorrectionLegacy : t.stockCorrectionStockChanged}</small>}
                  </div>
                  {!reason && <button type="button" className="form-secondary" onClick={() => startEdit(receipt)}>
                    <PencilLine size={15} aria-hidden="true" />{t.stockCorrectionEdit}
                  </button>}
                </li>
              );
            })}
          </ul>
        ) : <p>{t.stockCorrectionsEmpty}</p>}
      </div>
    </FormDialog>
  );
}
