import { useMemo, useRef, useState } from 'react';
import { CircleCheck, CircleDollarSign, CreditCard, Receipt, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { displayDate, localeFor } from '../translations/format';
import type { Currency, SaleTransaction } from '../types';
import { hasNamedCustomer } from '../utils/customerSales';
import { currencies, currencyOf, money, roundMoney } from '../utils/money';
import { FormDialog } from './FormDialog';

const recentSalesLimit = 8;
const metrics = [
  { key: 'netTotal', label: 'saleHistoryTotal', Icon: CreditCard, tone: 'blue' },
  { key: 'amountPaid', label: 'saleHistoryReceived', Icon: Wallet, tone: 'green' },
  { key: 'remainingAmount', label: 'saleHistoryBalance', Icon: CircleDollarSign, tone: 'teal' },
  { key: 'profit', label: 'profit', Icon: TrendingUp, tone: 'amber' },
] as const;

export function RecentSales({ onOpenReceipt }: {
  onOpenReceipt: (sale: SaleTransaction, trigger: HTMLButtonElement) => void;
}) {
  const { sync, language, t, settleSale, deleteSale } = usePharmacy();
  const [selection, setSelection] = useState<{ action: 'pay' | 'delete'; sale: SaleTransaction } | null>(null);
  const [message, setMessage] = useState<'saleHistoryPaid' | 'saleHistoryDeleted' | ''>('');
  const [error, setError] = useState<'saleHistoryChanged' | 'saleHistoryMismatch' | 'saleHistoryUpdateFailed' | ''>('');
  const heading = useRef<HTMLHeadingElement>(null);
  const { sales } = sync.records;
  const number = new Intl.NumberFormat(localeFor(language));
  const { recent, totals } = useMemo(() => {
    const recent = [...sales]
      .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
      .slice(0, recentSalesLimit);
    const totals = new Map<Currency, Pick<SaleTransaction, (typeof metrics)[number]['key']>>();
    for (const sale of recent) {
      const code = currencyOf(sale);
      const total = totals.get(code) ?? { netTotal: 0, amountPaid: 0, remainingAmount: 0, profit: 0 };
      for (const { key } of metrics) total[key] += sale[key];
      totals.set(code, total);
    }
    return { recent, totals };
  }, [sales]);

  if (!sync.ready) return null;

  const chooseAction = (action: 'pay' | 'delete', sale: SaleTransaction) => {
    setMessage('');
    setError('');
    setSelection({ action, sale });
  };
  const deleting = selection?.action === 'delete';
  const actionLabel = deleting ? t.deleteLabel : t.saleHistoryFullPayment;

  return (
    <section className="sale-history" aria-labelledby="sale-history-title">
      {recent.length > 0 && (
        <dl className="sale-history-totals" aria-label={t.saleHistorySummary}>
          {metrics.map(({ key, label, Icon, tone }) => (
            <div key={key} className="sale-history-total" data-tone={tone}>
              <dt><Icon size={16} aria-hidden="true" />{t[label]}</dt>
              {currencies.map(code => {
                const total = totals.get(code);
                return total && <dd key={code}><bdi>{money(roundMoney(total[key]), code)}</bdi></dd>;
              })}
            </div>
          ))}
        </dl>
      )}

      <div className="sale-history-panel">
        <header className="sale-history-heading">
          <h2 id="sale-history-title" tabIndex={-1} ref={heading}><Receipt size={19} aria-hidden="true" />{t.saleHistoryTitle}</h2>
          {recent.length > 0 && <p>{t.saleHistoryCount.replace('{count}', number.format(recent.length))}</p>}
        </header>
        {message && <p className="sale-history-message" role="status">{t[message]}</p>}
        {recent.length === 0 ? (
          <p className="sale-history-empty">{t.saleHistoryEmpty}</p>
        ) : (
          <table className="sale-history-table" aria-labelledby="sale-history-title" role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">{t.customer}</th>
                <th scope="col" role="columnheader">{t.saleHistoryDate}</th>
                <th scope="col" role="columnheader">{t.total}</th>
                <th scope="col" role="columnheader">{t.saleHistoryReceived}</th>
                <th scope="col" role="columnheader">{t.saleHistoryBalance}</th>
                <th scope="col" role="columnheader">{t.action}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {recent.map(sale => {
                const code = currencyOf(sale);
                return (
                  <tr key={sale.id} role="row">
                    <td className="sale-history-customer" role="cell">
                      <strong>{hasNamedCustomer(sale) ? <bdi>{sale.customerName}</bdi> : t.walkInLabel}</strong>
                      <div className="sale-history-items">
                        {sale.items.slice(0, 2).map(item => (
                          <bdi key={item.productId}>{item.productName} ×{number.format(item.quantity)}</bdi>
                        ))}
                        {sale.items.length > 2 && <bdi>+{number.format(sale.items.length - 2)}</bdi>}
                      </div>
                    </td>
                    <td className="sale-history-date" role="cell">
                      <time dateTime={sale.date}>{displayDate(sale.date, language)}</time>
                      <small><bdi>{sale.invoiceNumber}</bdi></small>
                    </td>
                    <td className="sale-history-money" role="cell">
                      <span aria-hidden="true">{t.total}</span>
                      <bdi>{money(sale.netTotal, code)}</bdi>
                    </td>
                    <td className="sale-history-money sale-history-paid" role="cell">
                      <span aria-hidden="true">{t.saleHistoryReceived}</span>
                      <bdi>{money(sale.amountPaid, code)}</bdi>
                    </td>
                    <td className="sale-history-money" data-outstanding={sale.remainingAmount > 0} role="cell">
                      <span aria-hidden="true">{t.saleHistoryBalance}</span>
                      <bdi>{money(sale.remainingAmount, code)}</bdi>
                    </td>
                    <td className="sale-history-action" role="cell">
                      <div className="sale-history-buttons">
                        <button type="button" aria-label={t.posViewReceipt + ' · ' + sale.invoiceNumber}
                          onClick={event => onOpenReceipt(sale, event.currentTarget)}>
                          <Receipt size={15} aria-hidden="true" />{t.receipt}
                        </button>
                        {sale.remainingAmount > 0 && (
                          <button type="button" className="sale-history-pay" aria-label={t.saleHistoryFullPayment + ' · ' + sale.invoiceNumber}
                            onClick={() => chooseAction('pay', sale)}>
                            <CircleCheck size={15} aria-hidden="true" />{t.saleHistoryFullPayment}
                          </button>
                        )}
                        <button type="button" className="sale-history-delete" aria-label={t.deleteLabel + ' · ' + sale.invoiceNumber}
                          onClick={() => chooseAction('delete', sale)}>
                          <Trash2 size={15} aria-hidden="true" />{t.deleteLabel}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {selection && (
        <FormDialog title={actionLabel} Icon={deleting ? Trash2 : CircleCheck} closeLabel={t.closeDocument}
          onClose={() => { if (!sync.saving) setSelection(null); }}>
          <form className="app-form sale-history-confirm" aria-busy={sync.saving} onSubmit={async event => {
            event.preventDefault();
            if (sync.saving || error === 'saleHistoryChanged' || error === 'saleHistoryMismatch') return;
            const result = await (deleting ? deleteSale : settleSale)(selection.sale);
            if (result === 'saved') {
              setMessage(deleting ? 'saleHistoryDeleted' : 'saleHistoryPaid');
              setSelection(null);
              requestAnimationFrame(() => heading.current?.focus());
            } else {
              setError(result === 'changed' ? 'saleHistoryChanged'
                : result === 'accountMismatch' ? 'saleHistoryMismatch'
                  : 'saleHistoryUpdateFailed');
            }
          }}>
            <p>{deleting ? t.saleHistoryDeleteConfirm : t.saleHistoryPayConfirm}</p>
            <p className="sale-history-confirm-amount">
              <bdi>{selection.sale.invoiceNumber}</bdi>
              <bdi>{money(deleting ? selection.sale.netTotal : selection.sale.remainingAmount, currencyOf(selection.sale))}</bdi>
            </p>
            {error && <p role="alert" className="sale-history-confirm-error">
              {error === 'saleHistoryUpdateFailed' && sync.error ? t[sync.error] : t[error]}
            </p>}
            <div className="app-form-actions">
              <button type="button" autoFocus className="form-secondary" disabled={sync.saving}
                onClick={() => setSelection(null)}>{t.closeDocument}</button>
              <button type="submit" className={deleting ? 'sale-history-confirm-delete' : undefined}
                disabled={sync.saving || error === 'saleHistoryChanged' || error === 'saleHistoryMismatch'}>
                {sync.saving ? t.savingWorkspace : actionLabel}
              </button>
            </div>
          </form>
        </FormDialog>
      )}
    </section>
  );
}
