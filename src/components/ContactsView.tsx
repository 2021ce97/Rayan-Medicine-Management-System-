import { useState } from 'react';
import { Truck, UsersRound } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { CustomersView } from './CustomersView';
import { SuppliersView } from './SuppliersView';

export function ContactsView() {
  const { t } = usePharmacy();
  const [section, setSection] = useState<'suppliers' | 'customers'>('suppliers');
  return (
    <div id="contacts-view-container" className="space-y-4">
      <div role="group" aria-label={t.contactsTitle} className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-2">
        <button type="button" aria-pressed={section === 'suppliers'} onClick={() => setSection('suppliers')}
          className="flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-bold aria-pressed:bg-slate-900 aria-pressed:text-white">
          <Truck size={18} aria-hidden="true" />{t.navSuppliers}
        </button>
        <button type="button" aria-pressed={section === 'customers'} onClick={() => setSection('customers')}
          className="flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-bold aria-pressed:bg-slate-900 aria-pressed:text-white">
          <UsersRound size={18} aria-hidden="true" />{t.navCustomers}
        </button>
      </div>
      {section === 'suppliers' ? <SuppliersView /> : <CustomersView />}
    </div>
  );
}
