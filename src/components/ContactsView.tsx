import { useId, useState, type KeyboardEvent } from 'react';
import { Check, Truck, UsersRound } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { CustomersView } from './CustomersView';
import { SuppliersView } from './SuppliersView';

const directories = [
  { key: 'suppliers', label: 'navSuppliers', Icon: Truck, View: SuppliersView },
  { key: 'customers', label: 'navCustomers', Icon: UsersRound, View: CustomersView },
] as const;

export function ContactsView() {
  const { t } = usePharmacy();
  const [section, setSection] = useState<'suppliers' | 'customers'>('suppliers');
  const id = useId();

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = directories.length - 1; break;
      case 'ArrowLeft':
      case 'ArrowRight': next = 1 - index; break;
      default: return;
    }
    event.preventDefault();
    const key = directories[next].key;
    setSection(key);
    document.getElementById(`${id}-${key}-tab`)?.focus();
  }

  return (
    <div id="contacts-view-container" className="space-y-4">
      <div role="tablist" aria-label={t.contactsTitle} className="contact-switcher">
        {directories.map(({ key, label, Icon }, index) => (
          <button key={key} type="button" role="tab" id={`${id}-${key}-tab`}
            aria-controls={`${id}-${key}-panel`} aria-selected={section === key}
            tabIndex={section === key ? 0 : -1} data-directory={key} className="contact-tab"
            onClick={() => setSection(key)} onKeyDown={event => handleTabKey(event, index)}>
            <span className="contact-tab-icon"><Icon size={21} aria-hidden="true" /></span>
            <span className="contact-tab-label">{t[label]}</span>
            <span className="contact-tab-indicator" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>
          </button>
        ))}
      </div>
      {directories.map(({ key, View }) => (
        <div key={key} role="tabpanel" id={`${id}-${key}-panel`}
          aria-labelledby={`${id}-${key}-tab`} hidden={section !== key}>
          {section === key && <View />}
        </div>
      ))}
    </div>
  );
}
