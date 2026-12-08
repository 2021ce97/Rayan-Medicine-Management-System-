import { useState } from 'react';
import { Store } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { getStoredPrinterConfig, localizePrinterConfig } from '../utils/printerService';
import { FormDialog } from './FormDialog';

export function ShopDetailsDialog({ onClose }: { onClose: () => void }) {
  const { language, sync, t } = usePharmacy();
  const [details, setDetails] = useState(() => sync.records.shopDetails
    ?? localizePrinterConfig(getStoredPrinterConfig(), language));
  const [error, setError] = useState('');

  const fields = [
    { key: 'shopName', label: t.shopDetailsName, type: 'text', autoComplete: 'organization' },
    { key: 'shopAddress', label: t.receiptPharmacyAddress, type: 'text', autoComplete: 'street-address' },
    { key: 'shopPhone', label: t.phoneNumbers, type: 'tel', autoComplete: 'tel' },
  ] as const;

  return (
    <FormDialog title={t.shopDetailsTitle} Icon={Store} closeLabel={t.closeDocument}
      onClose={() => { if (!sync.saving) onClose(); }}>
      <form id="shop-details-form" className="app-form shop-details-form" aria-busy={sync.saving} onSubmit={async event => {
        event.preventDefault();
        if (!sync.ready || sync.saving) return;
        const shopName = details.shopName.trim();
        const shopAddress = details.shopAddress.trim();
        const shopPhone = details.shopPhone.trim();
        if (!shopName || !shopAddress || !shopPhone) {
          setError(t.shopDetailsRequired);
          return;
        }
        setError('');
        if (await sync.saveShopDetails({ shopName, shopAddress, shopPhone })) {
          onClose();
        } else {
          setError(t.shopDetailsSaveError);
        }
      }}>
        <p>{t.shopDetailsHint}</p>
        {fields.map(({ key, label, type, autoComplete }) => (
          <label key={key} htmlFor={`receipt-${key}`}>
            <span>{label}</span>
            <input id={`receipt-${key}`} type={type} autoComplete={autoComplete}
              dir={type === 'tel' ? 'ltr' : 'auto'} value={details[key]} required disabled={sync.saving}
              onChange={event => setDetails(current => ({ ...current, [key]: event.target.value }))} />
          </label>
        ))}
        {error && <p role="alert" className="text-rose-800">{sync.error ? t[sync.error] : error}</p>}
        <div className="app-form-actions">
          <button type="button" onClick={onClose} disabled={sync.saving} className="form-secondary">{t.closeDocument}</button>
          <button type="submit" disabled={!sync.ready || sync.saving} className="form-primary">
            {sync.saving ? t.savingWorkspace : t.saveSettings}
          </button>
        </div>
      </form>
    </FormDialog>
  );
}
