import { CurrencyField } from './CurrencyField';
import React, { useState } from 'react';
import {
  Scale,
  CreditCard,
  Truck,
  Users,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  X,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Customer, Supplier } from '../types';
import { StatementExportModal } from './StatementExportModal';

export const AccountsView: React.FC = () => {
  const {
    customers,
    suppliers,
    sales,
    expenses,
    collectCustomerPayment,
    paySupplierDue,
    formatMoney,
    currency,
    t,
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<'all' | 'customers' | 'suppliers'>('all');

  // Collect Payment Modal
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [custAmount, setCustAmount] = useState<number | ''>('');
  const [custNotes, setCustNotes] = useState('');

  // Pay Supplier Modal
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [suppAmount, setSuppAmount] = useState<number | ''>('');
  const [suppNotes, setSuppNotes] = useState('');

  // Statement Export Modal
  const [exportCustomer, setExportCustomer] = useState<Customer | null>(null);
  const [exportSupplier, setExportSupplier] = useState<Supplier | null>(null);

  // Computations
  const totalReceivables = customers.reduce((sum, c) => sum + (c.pendingMoney || 0), 0);
  const totalPayables = suppliers.reduce((sum, s) => sum + (s.balanceOwed || 0), 0);
  const netDuePosition = totalReceivables - totalPayables;

  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.netTotal, 0);
  const totalGrossProfit = sales.reduce((sum, s) => sum + s.profit, 0);
  const totalShopExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netShopProfit = totalGrossProfit - totalShopExpenses;

  // Customers with pending dues
  const customersWithDues = customers.filter((c) => c.pendingMoney > 0);

  // Suppliers with balance owed
  const suppliersWithDues = suppliers.filter((s) => s.balanceOwed > 0);

  const handleCustomerCollect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || custAmount === '' || Number(custAmount) <= 0) return;
    collectCustomerPayment(selectedCustomer.id, Number(custAmount), custNotes);
    setSelectedCustomer(null);
    setCustAmount('');
    setCustNotes('');
  };

  const handleSupplierPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || suppAmount === '' || Number(suppAmount) <= 0) return;
    paySupplierDue(selectedSupplier.id, Number(suppAmount), suppNotes);
    setSelectedSupplier(null);
    setSuppAmount('');
    setSuppNotes('');
  };

  return (
    <div id="accounts-view-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      <CurrencyField />
      {/* 4 Financial Standing Cards */}
      <div className="summary-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. What Customers Owe Me (Receivables) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              {t.accCustomerReceivables || 'Customer Receivables (They Owe Me)'}
            </span>
            <span className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-extrabold text-amber-600 mt-1">
            {formatMoney(totalReceivables)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {customersWithDues.length} {t.posRemainingBalance || 'customers with pending balance'}
          </div>
        </div>

        {/* 2. What I Owe to Suppliers (Payables) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              {t.accSupplierPayables || 'Supplier Payables (I Owe Them)'}
            </span>
            <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-extrabold text-rose-600 mt-1">
            {formatMoney(totalPayables)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {suppliersWithDues.length} {t.supBalanceOwed || 'suppliers awaiting payment'}
          </div>
        </div>

        {/* 3. Net Dues Balance Position */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              {t.accNetBalancePosition || 'Net Balance Position'}
            </span>
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <Scale className="w-4 h-4" />
            </span>
          </div>
          <div
            className={`text-xl font-extrabold mt-1 ${
              netDuePosition >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {netDuePosition >= 0 ? '+' : ''}
            {formatMoney(netDuePosition)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {netDuePosition >= 0 ? (t.accSurplus || 'Receivables exceed payables') : (t.accDeficit || 'Payables exceed receivables')}
          </div>
        </div>

        {/* 4. Net Operating Profit */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              {t.accNetOperatingProfit || 'Net Operating Profit'}
            </span>
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(netShopProfit)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {t.dashGrossProfit || 'Gross Profit'} ({formatMoney(totalGrossProfit)}) - {t.navExpenses || 'Expenses'} ({formatMoney(totalShopExpenses)})
          </div>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('all')}
          aria-pressed={activeTab === 'all'}
          className={`min-h-10 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {t.accAllLedger || 'All Accounts & Dues Ledger'}
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          aria-pressed={activeTab === 'customers'}
          className={`min-h-10 px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'customers'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t.accCustomerDuesTab || 'Customer Dues'} ({customersWithDues.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          aria-pressed={activeTab === 'suppliers'}
          className={`min-h-10 px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'suppliers'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>{t.accSupplierDuesTab || 'Supplier Dues'} ({suppliersWithDues.length})</span>
        </button>
      </div>

      {/* DUES LEDGERS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PANEL 1: CUSTOMERS WHO OWE ME */}
        {(activeTab === 'all' || activeTab === 'customers') && (
          <div className="module-panel min-w-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-amber-50/50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                    {t.accCustomerReceivables || 'Customers Who Owe Me (Receivables)'}
                  </h4>
                  <p className="text-[11px] text-slate-500">{t.custPendingDue || 'Unpaid prescription & medication credit'}</p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-amber-700 bg-amber-100/80 px-2.5 py-1 rounded-full">
                {formatMoney(totalReceivables)}
              </span>
            </div>

            <div tabIndex={0} role="region" aria-label={t.navCustomers} className="records-scroll overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-2.5">{t.custColName || 'Customer'}</th>
                    <th className="px-3 py-2.5">{t.custColPhone || 'Contact'}</th>
                    <th className="px-3 py-2.5 text-right">{t.custColTotalPurchases || 'Total Spent'}</th>
                    <th className="px-3 py-2.5 text-right">{t.custColPendingDue || 'Owed Due'}</th>
                    <th className="px-3 py-2.5 text-right">{t.custColActions || 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customersWithDues.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                        {t.accNoCustomerDues || 'No outstanding customer dues! All customer balances are cleared.'}
                      </td>
                    </tr>
                  ) : (
                    customersWithDues.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                        <td data-label={t.custColName} className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                        <td data-label={t.custColPhone} className="px-3 py-3 text-slate-600">{c.phone || '-'}</td>
                        <td data-label={t.custColTotalPurchases} className="px-3 py-3 text-right font-medium text-slate-700">
                          {formatMoney(c.totalSpent)}
                        </td>
                        <td data-label={t.custColPendingDue} className="px-3 py-3 text-right font-extrabold text-rose-600">
                          {formatMoney(c.pendingMoney)}
                        </td>
                        <td data-label={t.custColActions} className="px-3 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setExportCustomer(c)}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              title="Export Customer PDF Statement"
                            >
                              <FileText className="w-3 h-3" />
                              <span>PDF</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCustomer(c);
                                setCustAmount(c.pendingMoney);
                              }}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold transition-colors shadow-xs cursor-pointer"
                            >
                              {t.custCollectPaymentBtn || 'Collect'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PANEL 2: SUPPLIERS I OWE MONEY TO */}
        {(activeTab === 'all' || activeTab === 'suppliers') && (
          <div className="module-panel min-w-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-rose-50/50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-rose-100 text-rose-800 rounded-lg">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                    {t.accSupplierPayables || 'Suppliers I Owe (Payables)'}
                  </h4>
                  <p className="text-[11px] text-slate-500">{t.supBalanceOwed || 'Unsettled distributor stock shipments'}</p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-rose-700 bg-rose-100/80 px-2.5 py-1 rounded-full">
                {formatMoney(totalPayables)}
              </span>
            </div>

            <div tabIndex={0} role="region" aria-label={t.navSuppliers} className="records-scroll overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-2.5">{t.supColCompany || 'Distributor & Name'}</th>
                    <th className="px-3 py-2.5">{t.supColContactPhone || 'Contact'}</th>
                    <th className="px-3 py-2.5 text-right">{t.supColTotalPurchased || 'Purchased'}</th>
                    <th className="px-3 py-2.5 text-right">{t.supColBalanceOwed || 'Balance Owed'}</th>
                    <th className="px-3 py-2.5 text-right">{t.supColActions || 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {suppliersWithDues.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                        {t.accNoSupplierDues || 'No supplier debts! All distributor accounts are fully settled.'}
                      </td>
                    </tr>
                  ) : (
                    suppliersWithDues.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                        <td data-label={t.supColCompany} className="px-4 py-3 font-bold text-slate-900">
                          <div>{s.company}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{s.name}</div>
                        </td>
                        <td data-label={t.supColContactPhone} className="px-3 py-3 text-slate-600">{s.contact}</td>
                        <td data-label={t.supColTotalPurchased} className="px-3 py-3 text-right font-medium text-slate-700">
                          {formatMoney(s.totalPurchased)}
                        </td>
                        <td data-label={t.supColBalanceOwed} className="px-3 py-3 text-right font-extrabold text-rose-600">
                          {formatMoney(s.balanceOwed)}
                        </td>
                        <td data-label={t.supColActions} className="px-3 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setExportSupplier(s)}
                              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              title="Export Supplier PDF Statement"
                            >
                              <FileText className="w-3 h-3" />
                              <span>PDF</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedSupplier(s);
                                setSuppAmount(s.balanceOwed);
                              }}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-bold transition-colors shadow-xs cursor-pointer"
                            >
                              {t.supPayDueBtn || 'Pay Due'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* COLLECT CUSTOMER PAYMENT MODAL */}
      {selectedCustomer && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-popup bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">{t.custCollectDueTitle || 'Collect Customer Due'}</h3>
              <button onClick={() => setSelectedCustomer(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900">{selectedCustomer.name}</div>
              <div className="text-slate-600">{t.custColPhone || 'Phone'}: {selectedCustomer.phone}</div>
              <div className="text-amber-800 font-extrabold text-sm pt-1">
                {t.custPendingDue || 'Outstanding Due'}: {formatMoney(selectedCustomer.pendingMoney)}
              </div>
            </div>

            <form onSubmit={handleCustomerCollect} className="app-form space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.custAmountReceivedLabel || 'Amount Received'} ({currency})
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={selectedCustomer.pendingMoney}
                  step="0.01"
                  value={custAmount}
                  onChange={(e) => setCustAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-emerald-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.posNotes || 'Notes'}</label>
                <input
                  type="text"
                  placeholder="e.g. Paid in full at cashier"
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="app-form-actions pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  {t.custConfirmPaymentBtn || 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAY SUPPLIER DUE MODAL */}
      {selectedSupplier && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-popup bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">{t.supPayDueBtn || 'Pay Supplier Due'}</h3>
              <button onClick={() => setSelectedSupplier(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-rose-50 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900">{selectedSupplier.company}</div>
              <div className="text-slate-600">{t.supColContactPhone || 'Contact'}: {selectedSupplier.contact}</div>
              <div className="text-rose-800 font-extrabold text-sm pt-1">
                {t.supBalanceOwed || 'Outstanding Due'}: {formatMoney(selectedSupplier.balanceOwed)}
              </div>
            </div>

            <form onSubmit={handleSupplierPay} className="app-form space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.supPayAmountLabel || 'Amount to Pay'} ({currency})
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={selectedSupplier.balanceOwed}
                  step="0.01"
                  value={suppAmount}
                  onChange={(e) => setSuppAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-rose-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.posNotes || 'Notes'}</label>
                <input
                  type="text"
                  placeholder="e.g. Paid via Bank / Cash"
                  value={suppNotes}
                  onChange={(e) => setSuppNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="app-form-actions pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedSupplier(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  {t.supPayConfirmBtn || 'Confirm Supplier Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOMER STATEMENT EXPORT MODAL */}
      {exportCustomer && (
        <StatementExportModal
          type="customer"
          customer={exportCustomer}
          onClose={() => setExportCustomer(null)}
        />
      )}

      {/* SUPPLIER STATEMENT EXPORT MODAL */}
      {exportSupplier && (
        <StatementExportModal
          type="supplier"
          supplier={exportSupplier}
          onClose={() => setExportSupplier(null)}
        />
      )}
    </div>
  );
};
