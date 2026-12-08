import { PackageOpen } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { catalogLabel } from '../translations/format';
import type { TabletPackaging } from '../types';
import { supportsTabletPackaging, validPackaging } from '../utils/packaging';

export interface PackingDraft {
  mode: 'none' | 'strips' | 'tablets';
  stripsPerBox: string;
  tabletsPerStrip: string;
  tabletsPerBox: string;
}

export const emptyPackingDraft: PackingDraft = { mode: 'none', stripsPerBox: '', tabletsPerStrip: '', tabletsPerBox: '' };

export function readPackingDraft(draft: PackingDraft, unit: string) {
  if (draft.mode === 'none') return undefined;
  const strip = Number(draft.tabletsPerStrip);
  const stripsPerBox = draft.stripsPerBox.trim() ? Number(draft.stripsPerBox) : undefined;
  if (draft.mode === 'strips' && stripsPerBox !== undefined && (!Number.isSafeInteger(stripsPerBox) || stripsPerBox <= 0)) return undefined;
  const packing = draft.mode === 'tablets' ? { tabletsPerBox: Number(draft.tabletsPerBox) } : {
    tabletsPerStrip: strip,
    tabletsPerBox: stripsPerBox === undefined ? undefined : stripsPerBox * strip,
  };
  return validPackaging(packing, unit) ? packing : undefined;
}

export function TabletPackingFields({ unit, value, existing, disabled, onChange }: {
  unit: string; value: PackingDraft; existing?: TabletPackaging; disabled?: boolean; onChange: (value: PackingDraft) => void;
}) {
  const { t, language } = usePharmacy();
  if (!supportsTabletPackaging(unit)) return null;
  const resolved = existing ?? readPackingDraft(value, unit);
  return (
    <fieldset className="tablet-packing">
      <legend><PackageOpen size={16} aria-hidden="true" />{t.packingTitle}</legend>
      {!existing && (
        <>
          <label>
            <span>{t.packingSetup}</span>
            <select value={value.mode} disabled={disabled} onChange={event => onChange({
              ...emptyPackingDraft, mode: event.target.value as PackingDraft['mode'],
            })}>
              <option value="none">{t.packingSingleUnit}</option>
              <option value="strips">{t.packingWithStrips}</option>
              {unit !== 'Strip' && <option value="tablets">{t.packingWithTablets}</option>}
            </select>
          </label>
          {value.mode === 'strips' && (
            <div className="tablet-packing-counts">
              <label>
                <span>{unit === 'Box' ? t.packingStripsPerBox : t.packingOptionalStripsPerBox}</span>
                <input type="number" inputMode="numeric" min="1" step="1" value={value.stripsPerBox} required={unit === 'Box'}
                  disabled={disabled} onChange={event => onChange({ ...value, stripsPerBox: event.target.value })} />
              </label>
              <label>
                <span>{t.packingTabletsPerStrip}</span>
                <input type="number" inputMode="numeric" min="1" step="1" value={value.tabletsPerStrip} required
                  disabled={disabled} onChange={event => onChange({ ...value, tabletsPerStrip: event.target.value })} />
              </label>
            </div>
          )}
          {value.mode === 'tablets' && (
            <label>
              <span>{t.packingTabletsPerBox}</span>
              <input type="number" inputMode="numeric" min="1" step="1" required value={value.tabletsPerBox}
                disabled={disabled} onChange={event => onChange({ ...value, tabletsPerBox: event.target.value })} />
            </label>
          )}
        </>
      )}
      {resolved && (
        <p className="tablet-packing-summary">
          {resolved.tabletsPerBox && <bdi>1 {catalogLabel('Box', language)} = {resolved.tabletsPerBox} {catalogLabel('Tablet', language)}</bdi>}
          {resolved.tabletsPerBox && resolved.tabletsPerStrip && ' · '}
          {resolved.tabletsPerStrip && <bdi>1 {catalogLabel('Strip', language)} = {resolved.tabletsPerStrip} {catalogLabel('Tablet', language)}</bdi>}
        </p>
      )}
    </fieldset>
  );
}
