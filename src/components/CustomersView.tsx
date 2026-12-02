import { CurrencyField } from './CurrencyField';
import { RecordHeading } from './ModuleHeading';
import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  History,
  X,
  FileText,
  Printer,
  Download,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Customer, SaleTransaction } from '../types';
import { ReceiptModal } from './ReceiptModal';
import { StatementExportModal } from './StatementExportModal';

export const CustomersView: React.FC = () => {
  const {
    customers,
    sales,
    collectCustomerPayment,
    formatMoney,
    currency,
    setCurrentPage,
    t,
  } = usePharmacy();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDueOnly, setFilterDueOnly] = useState(false);

  // Collect Payment Modal
  const [selectedCustomerForPayment, setSelectedCustomerForPayment] = useState<Customer | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Customer Ledger Modal
  const [selectedCustomerForLedger, setSelectedCustomerForLedger] = useState<Customer | null>(null);
  const [selectedReceiptSale, setSelectedReceiptSale] = useState<SaleTransaction | null>(null);

  // Customer Account Export Modal
  const [exportCustomerStatement, setExportCustomerStatement] = useState<Customer | null>(null);

  // Search filtered customers
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm.trim() ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q));

      const matchesDue = !filterDueOnly || c.pendingMoney > 0;

      return matchesSearch && matchesDue;
    });
  }, [customers, searchTerm, filterDueOnly]);

  // Overall Customer Stats
  const totalCustomers = customers.length;
  const totalReceivedFromCustomers = customers.reduce((sum, c) => sum + (c.receivedMoney || 0), 0);
  const totalPendingReceivable = customers.reduce((sum, c) => sum + (c.pendingMoney || 0), 0);
  const totalSpentByCustomers = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);

  // Sales for the selected customer in ledger
  const customerSales = useMemo(() => {
    if (!selectedCustomerForLedger) return [];
    return sales.filter(
      (s) =>
        s.customerName.toLowerCase() === selectedCustomerForLedger.name.toLowerCase() ||
        (s.customerPhone !== '-' && s.customerPhone === selectedCustomerForLedger.phone)
    );
  }, [sales, selectedCustomerForLedger]);

  const handleCollectPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerForPayment || paymentAmount === '' || Number(paymentAmount) <= 0) return;

    collectCustomerPayment(selectedCustomerForPayment.id, Number(paymentAmount), paymentNotes);
    setSelectedCustomerForPayment(null);
    setPaymentAmount('');
    setPaymentNotes('');
  };

  return (
    <div id="customers-view-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      <CurrencyField />
      {/* Customer Stats Cards */}
      <div className="summary-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.custTotalCustomers || 'Total Customers'}</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">{totalCustomers}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.navCustomers || 'Customers'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.custTotalSalesVolume || 'Total Sales Volume'}</span>
            <DollarSign className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatMoney(totalSpentByCustomers)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.posGrandTotal || 'Gross billed customer orders'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.custReceivedPaid || 'Received Money (Paid)'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(totalReceivedFromCustomers)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.posPaid || 'Collected in cash or bank'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.custPendingReceivable || 'Pending Money (Receivable)'}</span>
            <CreditCard className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-extrabold text-rose-600 mt-1">
            {formatMoney(totalPendingReceivable)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {customers.filter((c) => c.pendingMoney > 0).length} {t.posRemainingBalance || 'with balance due'}
          </div>
        </div>
      </div>

      {/* Top Search & Filter Bar */}
      <div className="module-panel bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[min(100%,240px)]">
          <input
            id="customer-search-input"
            type="text"
            placeholder={t.custSearchPlaceholder || 'Search customers by name or contact phone number...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full ps-9 pe-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
          />
          <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={() => setFilterDueOnly(!filterDueOnly)}
            className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              filterDueOnly
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>{t.custFilterPendingDues || 'Only Dues'}</span>
          </button>

          <button
            onClick={() => setCurrentPage('make-sale')}
            className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            + {t.navMakeSale || 'New Sale'}
          </button>
        </div>
      </div>

      {/* CUSTOMERS TABLE & MOBILE CARDS */}
      <section className="module-panel module-records overflow-hidden">
        <RecordHeading Icon={Users} title={t.navCustomers} count={filteredCustomers.length} />
        {/* Mobile Cards */}
        <div className="mobile-record-list md:hidden">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-400">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {t.custNoCustomersFound || 'No customers found matching your criteria.'}
            </div>
          ) : (
            filteredCustomers.map((c) => {
              const hasDue = c.pendingMoney > 0;
              return (
                <div key={c.id} className="mobile-record p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center font-bold text-xs">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.phone || 'No phone'}</div>
                      </div>
                    </div>
                    {hasDue ? (
                      <span className="font-bold text-xs text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg">
                        {formatMoney(c.pendingMoney)}
                      </span>
                    ) : (
                      <span className="text-emerald-700 text-xs font-semibold bg-emerald-50 px-2 py-0.5 rounded-lg">
                        Cleared
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.custTotalSpent}</span>
                      <strong className="text-slate-900 font-bold">{formatMoney(c.totalSpent)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.custReceivedPaid}</span>
                      <span className="text-emerald-700 font-medium">{formatMoney(c.receivedMoney)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {hasDue && (
                      <button
                        onClick={() => {
                          setSelectedCustomerForPayment(c);
                          setPaymentAmount(c.pendingMoney);
                        }}
                        className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        {t.custCollectDue || 'Collect Due'}
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedCustomerForLedger(c)}
                      className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-center"
                    >
                      {t.custViewLedger || 'View Ledger'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop / Tablet Table */}
        <div tabIndex={0} role="region" aria-label={t.navCustomers} className="records-scroll hidden md:block overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">{t.custColName || 'Customer Name'}</th>
                <th className="px-3 py-3">{t.custColPhone || 'Phone / Contact'}</th>
                <th className="px-3 py-3">{t.custColEmailAddress || 'Email / Address'}</th>
                <th className="px-3 py-3 text-center">{t.custColOrders || 'Orders'}</th>
                <th className="px-3 py-3 text-right">{t.custColTotalSpent || 'Total Spent'}</th>
                <th className="px-3 py-3 text-right">{t.custColReceived || 'Received Money'}</th>
                <th className="px-3 py-3 text-right">{t.custColPending || 'Pending Money (Dues)'}</th>
                <th className="px-3 py-3">{t.custColLastPurchase || 'Last Purchase'}</th>
                <th className="px-3 py-3 text-right">{t.custColActions || 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-400">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    {t.custNoCustomersFound || 'No customers found matching your criteria.'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => {
                  const hasDue = c.pendingMoney > 0;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-[11px]">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{c.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-700 font-medium">{c.phone || '-'}</td>
                      <td className="px-3 py-3 text-slate-500">
                        <div>{c.email || '-'}</div>
                        {c.address && <div className="text-[10px] text-slate-400">{c.address}</div>}
                      </td>
                      <td className="px-3 py-3 text-center font-semibold text-slate-700">
                        {c.totalOrders}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-slate-900">
                        {formatMoney(c.totalSpent)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-emerald-700">
                        {formatMoney(c.receivedMoney)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {hasDue ? (
                          <span className="font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                            {formatMoney(c.pendingMoney)}
                          </span>
                        ) : (
                          <span className="text-emerald-700 text-[11px] font-semibold">
                            {t.custCleared || 'Cleared (0)'}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-600">{c.lastPurchaseDate || '-'}</td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasDue && (
                            <button
                              onClick={() => {
                                setSelectedCustomerForPayment(c);
                                setPaymentAmount(c.pendingMoney);
                              }}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold transition-colors"
                            >
                              {t.custCollectDue || 'Collect Due'}
                            </button>
                          )}
                          <button
                            onClick={() => setExportCustomerStatement(c)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Export PDF Account Statement"
                          >
                            <FileText className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          <button
                            onClick={() => setSelectedCustomerForLedger(c)}
                            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold transition-colors cursor-pointer"
                            title="View Customer Order Ledger"
                          >
                            {t.custViewLedger || 'Ledger'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* COLLECT PAYMENT MODAL */}
      {selectedCustomerForPayment && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-popup bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-sm text-slate-900">{t.custCollectPaymentModalTitle || 'Collect Customer Due Payment'}</h3>
              </div>
              <button
                onClick={() => setSelectedCustomerForPayment(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900">{selectedCustomerForPayment.name}</div>
              <div className="text-slate-600">{t.custColPhone || 'Contact'}: {selectedCustomerForPayment.phone}</div>
              <div className="text-rose-700 font-extrabold text-sm pt-1">
                {t.custColPending || 'Outstanding Balance Due'}: {formatMoney(selectedCustomerForPayment.pendingMoney)}
              </div>
            </div>

            <form onSubmit={handleCollectPaymentSubmit} className="app-form space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.custAmountReceivedLabel || 'Amount Received'} ({currency}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={selectedCustomerForPayment.pendingMoney}
                  step="any"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 font-extrabold text-emerald-700 text-sm outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.posNotes || 'Notes / Memo'}</label>
                <input
                  type="text"
                  placeholder="e.g. Paid in cash at front desk counter"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="app-form-actions pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedCustomerForPayment(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  {t.custConfirmPaymentBtn || 'Confirm Payment Received'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOMER LEDGER & ORDER HISTORY MODAL */}
      {selectedCustomerForLedger && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="app-popup bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    {t.custLedgerModalTitle || 'Customer Ledger'}: {selectedCustomerForLedger.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">{t.custColPhone || 'Contact'}: {selectedCustomerForLedger.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExportCustomerStatement(selectedCustomerForLedger)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  title="Print / Export Official Account Statement"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t.posPrintReceipt || 'Export Statement'}</span>
                </button>
                <button
                  onClick={() => setSelectedCustomerForLedger(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">{t.custTotalPurchases || 'Total Purchases'}:</span>
                <div className="font-bold text-slate-900 dark:text-white">{formatMoney(selectedCustomerForLedger.totalSpent)}</div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">{t.custTotalPaid || 'Total Paid'}:</span>
                <div className="font-bold text-emerald-700 dark:text-emerald-400">{formatMoney(selectedCustomerForLedger.receivedMoney)}</div>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">{t.custPendingDue || 'Pending Due'}:</span>
                <div className="font-bold text-rose-600 dark:text-rose-400">{formatMoney(selectedCustomerForLedger.pendingMoney)}</div>
              </div>
            </div>

            {/* Transaction Invoices List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t.custPurchaseHistory || 'Purchase History'} ({customerSales.length} {t.custColOrders || 'Orders'})
                </h4>
                <button
                  onClick={() => setExportCustomerStatement(selectedCustomerForLedger)}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download / Print</span>
                </button>
              </div>

              {customerSales.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">{t.custNoHistoryRecorded || 'No transaction history recorded yet.'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                  {customerSales.map((s) => (
                    <div key={s.id} className="p-3 text-xs flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{s.invoiceNumber}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(s.date).toLocaleString()} • {s.items.length} {t.posItem || 'items'}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                          {s.items.map((it) => `${it.productName} (x${it.quantity})`).join(', ')}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-bold text-slate-900 dark:text-white">{formatMoney(s.netTotal)}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {t.posPaid || 'Paid'}: {formatMoney(s.amountPaid)} | {t.posRemainingBalance || 'Due'}: {formatMoney(s.remainingAmount)}
                        </div>
                        <button
                          onClick={() => setSelectedReceiptSale(s)}
                          className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold underline cursor-pointer"
                        >
                          {t.posPrintReceipt || 'View Receipt'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setExportCustomerStatement(selectedCustomerForLedger)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Full Account Statement</span>
              </button>
              <button
                onClick={() => setSelectedCustomerForLedger(null)}
                className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                {t.custCloseLedger || 'Close Ledger'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sale Receipt Preview */}
      {selectedReceiptSale && (
        <ReceiptModal
          sale={selectedReceiptSale}
          onClose={() => setSelectedReceiptSale(null)}
        />
      )}

      {/* Full Customer Account Statement Export Modal */}
      {exportCustomerStatement && (
        <StatementExportModal
          type="customer"
          customer={exportCustomerStatement}
          onClose={() => setExportCustomerStatement(null)}
        />
      )}
    </div>
  );
};
