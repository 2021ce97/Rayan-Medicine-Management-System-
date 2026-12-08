import { Coins } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import type { Currency, PurchasePosting } from '../types';
import { currencies } from '../utils/money';

const labels = {
  en: { ledger: 'Account currency', sale: 'Invoice currency', product: 'Pricing currency', expense: 'Expense currency', catalog: 'Stock currency' },
  da: { ledger: 'واحد پول حساب', sale: 'واحد پول بل', product: 'واحد پول قیمت', expense: 'واحد پول مصرف', catalog: 'واحد پول موجودی' },
  ps: { ledger: 'د حساب اسعار', sale: 'د بل اسعار', product: 'د بیې اسعار', expense: 'د لګښت اسعار', catalog: 'د زېرمې اسعار' },
};

export function CurrencyField({ kind = 'ledger', disabled = false, value, onChange, options = currencies }: {
  kind?: keyof typeof labels.en; disabled?: boolean; value?: Currency;
  onChange?: (currency: Currency) => void; options?: Currency[];
}) {
  const { currency, setCurrency, language } = usePharmacy();
  return <label className="currency-field"><Coins size={16} aria-hidden="true" />
    <span>{labels[language][kind]}</span>
    <select value={value ?? currency} disabled={disabled} onChange={event => (onChange ?? setCurrency)(event.target.value as Currency)}>
      {options.map(code => <option key={code}>{code}</option>)}
    </select>
  </label>;
}

export function PurchaseField({ value, onChange, disabled }: {
  value: PurchasePosting; onChange: (posting: PurchasePosting) => void; disabled?: boolean;
}) {
  const { language } = usePharmacy();
  const copy = {
    en: ['Purchase entry', 'Stock adjustment only', 'Purchase paid in full', 'Purchase on credit'],
    da: ['ثبت خرید', 'فقط تعدیل موجودی', 'خرید نقدی', 'خرید قرضی'],
    ps: ['د پېر ثبت', 'یوازې د زېرمې سمون', 'نغدي پېر', 'په پور پېر'],
  }[language];
  return <label className="currency-field"><span>{copy[0]}</span><select value={value} disabled={disabled} onChange={e => onChange(e.target.value as PurchasePosting)}>
    {(['stock', 'paid', 'credit'] as const).map((mode, i) => <option key={mode} value={mode}>{copy[i + 1]}</option>)}
  </select></label>;
}
