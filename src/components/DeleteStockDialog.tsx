import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { catalogLabel, displayDate, localeFor } from '../translations/format';
import type { Product } from '../types';
import { stockUnit } from '../utils/packaging';
import { FormDialog } from './FormDialog';

export function DeleteStockDialog({ product, onClose, onDeleted }: {
  product: Product; onClose: () => void; onDeleted: () => void;
}) {
  const { deleteProduct, language, sync, t } = usePharmacy();
  const [error, setError] = useState<'stockDeleteChanged' | 'stockDeleteFailed'>();

  return (
    <FormDialog title={t.stockDeleteTitle} Icon={Trash2} closeLabel={t.invClose}
      onClose={() => { if (!sync.saving) onClose(); }}>
      <form className="app-form stock-delete-form" aria-busy={sync.saving} onSubmit={async event => {
        event.preventDefault();
        if (sync.saving || error === 'stockDeleteChanged') return;
        setError(undefined);
        const result = await deleteProduct(product);
        if (result === 'deleted') onDeleted();
        else setError(result === 'changed' ? 'stockDeleteChanged' : 'stockDeleteFailed');
      }}>
        <p>{t.stockDeleteDescription}</p>
        <div className="stock-delete-details">
          <strong><bdi>{product.name}</bdi></strong>
          <dl>
            <div>
              <dt>{t.invColStock}</dt>
              <dd><bdi>{new Intl.NumberFormat(localeFor(language)).format(product.quantity)}</bdi> {catalogLabel(stockUnit(product), language)}</dd>
            </div>
            {product.batchNumber && <div><dt>{t.invColBatch}</dt><dd><bdi>{product.batchNumber}</bdi></dd></div>}
            {product.expirationDate && <div><dt>{t.invColExpiry}</dt><dd>{displayDate(product.expirationDate, language)}</dd></div>}
          </dl>
        </div>
        {error && <p role="alert" className="stock-delete-error">
          {error === 'stockDeleteFailed' && sync.error ? t[sync.error] : t[error]}
        </p>}
        <div className="app-form-actions">
          <button type="button" autoFocus className="form-secondary" disabled={sync.saving} onClick={onClose}>
            {t.invClose}
          </button>
          <button type="submit" className="stock-delete-submit" disabled={sync.saving || error === 'stockDeleteChanged'}>
            <Trash2 size={16} aria-hidden="true" />{sync.saving ? t.savingWorkspace : t.stockDeleteTitle}
          </button>
        </div>
      </form>
    </FormDialog>
  );
}
