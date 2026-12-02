import { catalogLabel, displayDate } from '../translations/format';
import type { Currency } from '../types';
import { CurrencyField } from './CurrencyField';
import React, { useState, useMemo } from 'react';
import {
  Receipt,
  PlusCircle,
  Search,
  DollarSign,
  User,
  Calendar,
  Tag,
  Trash2,
  AlertCircle,
  CheckCircle2,
  TrendingDown,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';

export const ExpensesView: React.FC = () => {
  const {
    expenses,
    addExpense,
    deleteExpense,
    formatMoney,
    setCurrency,
    t, language,
  } = usePharmacy();

  const [expenseCurrency, setExpenseCurrency] = useState<Currency>('AFN');

  // Form State (Purpose, Who is taking, How much, Category, Date, Notes)
  const [purpose, setPurpose] = useState('');
  const [category, setCategory] = useState('Utilities & Fuel');
  const [spentBy, setSpentBy] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');

  const [notification, setNotification] = useState<string | null>(null);

  const EXPENSE_CATEGORIES = [
    'Utilities & Fuel',
    'Shop Rent',
    'Staff Salary & Wages',
    'Tea & Refreshments',
    'Packaging & Bags',
    'Maintenance & Repair',
    'Medical Supplies & Sanitation',
    'Transport & Courier',
    'Taxes & Municipal Fees',
    'Miscellaneous',
  ];

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7);

  // Summary Metrics
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const todayExpenses = expenses
    .filter((e) => e.date.startsWith(todayStr))
    .reduce((sum, e) => sum + e.amount, 0);
  const thisMonthExpenses = expenses
    .filter((e) => e.date.startsWith(currentMonthStr))
    .reduce((sum, e) => sum + e.amount, 0);

  // Filtered Expenses List
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm.trim() ||
        e.purpose.toLowerCase().includes(q) ||
        e.spentBy.toLowerCase().includes(q) ||
        (e.notes && e.notes.toLowerCase().includes(q));

      const matchesCat =
        selectedCategoryFilter === 'ALL' || e.category === selectedCategoryFilter;

      return matchesSearch && matchesCat;
    });
  }, [expenses, searchTerm, selectedCategoryFilter]);

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim() || !spentBy.trim() || amount === '' || Number(amount) <= 0) return;

    addExpense({
      currency: expenseCurrency,
      purpose: purpose.trim(),
      category: category || 'Miscellaneous',
      spentBy: spentBy.trim(),
      amount: Number(amount),
      date: date || todayStr,
      notes: notes.trim() || undefined,
    });

    setCurrency(expenseCurrency);
    setNotification(t.expenseRecorded);
    setPurpose('');
    setSpentBy('');
    setAmount('');
    setNotes('');

    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div id="expenses-view-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      <CurrencyField />
      {/* Notifications */}
      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-2.5 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="text-xs font-bold">{notification}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="summary-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">{t.expToday}</span>
            <Receipt className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-xl font-extrabold text-rose-600 mt-1">
            {formatMoney(todayExpenses)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.expTodaySub}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">{t.expThisMonth}</span>
            <Calendar className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatMoney(thisMonthExpenses)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.expThisMonthSub}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">{t.expAllTime}</span>
            <TrendingDown className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatMoney(totalExpenses)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{expenses.length} {t.navExpenses}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px]">{t.allExpensesAverage}</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatMoney(expenses.length > 0 ? totalExpenses / expenses.length : 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.eachExpense}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Record New Shop Expense Form (5 cols on lg) */}
        <div className="module-panel lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">{t.expNewExpenseTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.expenseFormHelp}</p>
            </div>
          </div>

          <form onSubmit={handleAddExpenseSubmit} className="app-form space-y-3.5">
            {/* Purpose */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.expPurposeLabel} <span className="text-rose-500">*</span>
              </label>
              <input
                id="expense-purpose-input"
                type="text"
                placeholder={t.expensePurposeExample}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.expCategoryLabel}
              </label>
              <select
                id="expense-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none cursor-pointer font-medium"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {catalogLabel(cat, language)}
                  </option>
                ))}
              </select>
            </div>

            {/* Who is taking the money (Spent By) & Amount */}
            <CurrencyField kind="expense" value={expenseCurrency} onChange={setExpenseCurrency} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.expSpentByLabel} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="expense-spent-by-input"
                    type="text"
                    placeholder={t.personExample}
                    value={spentBy}
                    onChange={(e) => setSpentBy(e.target.value)}
                    className="w-full ps-8 pe-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
                    required
                  />
                  <User className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.expAmountLabel} ({expenseCurrency}) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="expense-amount-input"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-bold text-rose-700 text-sm"
                  required
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.expDateLabel}
              </label>
              <input
                id="expense-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                required
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.posNotes}
              </label>
              <input
                id="expense-notes-input"
                type="text"
                placeholder={t.notesExample}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              id="btn-submit-expense"
              className="w-full py-3 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold shadow-md shadow-[#c93b1d]/20 transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.expSaveButton}</span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Expenses History Table (7 cols on lg) */}
        <div className="lg:col-span-7 min-w-0 space-y-3">
          {/* Top Search & Filter Bar */}
          <div className="module-panel bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder={t.expSearchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full ps-8 pe-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2" />
            </div>

            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium cursor-pointer"
            >
              <option value="ALL">{t.expFilterAll}</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {catalogLabel(cat, language)}
                </option>
              ))}
            </select>
          </div>

          {/* Expenses Table */}
          <div className="module-panel bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                {t.expHistoryTitle} ({filteredExpenses.length})
              </span>
              <span className="text-xs font-extrabold text-rose-600">
                {t.posSubtotal}: {formatMoney(filteredExpenses.reduce((sum, e) => sum + e.amount, 0))}
              </span>
            </div>

            <div tabIndex={0} role="region" aria-label={t.navExpenses} className="records-scroll overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-4 py-2.5">{t.expColPurpose}</th>
                    <th className="px-3 py-2.5">{t.expColSpentBy}</th>
                    <th className="px-3 py-2.5">{t.expColDate}</th>
                    <th className="px-3 py-2.5 text-right">{t.expColAmount}</th>
                    <th className="px-3 py-2.5 text-right">{t.custColActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-slate-400">
                        <Receipt className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                        {t.expNoExpensesFound}
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td data-label={t.expColPurpose} className="px-4 py-3 font-semibold text-slate-900">
                          <div>{exp.purpose}</div>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-normal mt-0.5">
                            <Tag className="w-2.5 h-2.5" />
                            <span>{catalogLabel(exp.category, language)}</span>
                            {exp.notes && <span>• {exp.notes}</span>}
                          </div>
                        </td>
                        <td data-label={t.expColSpentBy} className="px-3 py-3 text-slate-700 font-medium">{exp.spentBy}</td>
                        <td data-label={t.expColDate} className="px-3 py-3 text-slate-500">{displayDate(exp.date, language)}</td>
                        <td data-label={t.expColAmount} className="px-3 py-3 text-right font-extrabold text-rose-600">
                          {formatMoney(exp.amount)}
                        </td>
                        <td data-label={t.custColActions} className="px-3 py-3 text-right">
                          <button
                            onClick={() => {
                              if (confirm(t.deleteNamed.replace('{name}', exp.purpose))) {
                                deleteExpense(exp.id);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title={t.deleteLabel}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
