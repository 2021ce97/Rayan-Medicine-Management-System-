import { CurrencyField } from './CurrencyField';
import { RecordHeading } from './ModuleHeading';
import React, { useState, useMemo } from 'react';
import {
  Truck,
  Search,
  PlusCircle,
  Building2,
  Phone,
  MapPin,
  Mail,
  DollarSign,
  CreditCard,
  CheckCircle2,
  Trash2,
  Edit2,
  X,
  User,
  Printer,
  Download,
  FileText,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Supplier } from '../types';
import { StatementExportModal } from './StatementExportModal';

export const SuppliersView: React.FC = () => {
  const {
    suppliers,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    paySupplierDue,
    formatMoney,
    currency,
    t,
  } = usePharmacy();

  // Search Engine state (Find by Name, Contact, Company)
  const [searchTerm, setSearchTerm] = useState('');

  // Add Supplier Modal / Form
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // Pay Supplier Modal
  const [payingSupplier, setPayingSupplier] = useState<Supplier | null>(null);
  const [payAmount, setPayAmount] = useState<number | ''>('');
  const [payNotes, setPayNotes] = useState('');

  // Edit Supplier Modal
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  // Supplier Statement Export Modal
  const [exportSupplierStatement, setExportSupplierStatement] = useState<Supplier | null>(null);

  // Top Search Engine: Filter by Name, Contact, and Company Name
  const filteredSuppliers = useMemo(() => {
    if (!searchTerm.trim()) return suppliers;
    const q = searchTerm.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.company.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q)
    );
  }, [suppliers, searchTerm]);

  // Overall Supplier Stats
  const totalSuppliers = suppliers.length;
  const totalPurchasesFromSuppliers = suppliers.reduce((sum, s) => sum + (s.totalPurchased || 0), 0);
  const totalPaidToSuppliers = suppliers.reduce((sum, s) => sum + (s.totalPaid || 0), 0);
  const totalBalanceOwedToSuppliers = suppliers.reduce((sum, s) => sum + (s.balanceOwed || 0), 0);

  const handleAddSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !contact.trim()) return;

    addSupplier({
      name: name.trim(),
      company: company.trim(),
      contact: contact.trim(),
      email: email.trim() || undefined,
      address: address.trim() || 'Kabul Central Pharmacy Market',
    });

    setIsAddModalOpen(false);
    setName('');
    setCompany('');
    setContact('');
    setEmail('');
    setAddress('');
  };

  const handlePaySupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingSupplier || payAmount === '' || Number(payAmount) <= 0) return;

    paySupplierDue(payingSupplier.id, Number(payAmount), payNotes);
    setPayingSupplier(null);
    setPayAmount('');
    setPayNotes('');
  };

  const handleSaveEditSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;

    updateSupplier(editingSupplier.id, {
      name: editingSupplier.name,
      company: editingSupplier.company,
      contact: editingSupplier.contact,
      email: editingSupplier.email,
      address: editingSupplier.address,
    });
    setEditingSupplier(null);
  };

  return (
    <div id="suppliers-view-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      <CurrencyField />
      {/* Overall Supplier Summary Cards */}
      <div className="summary-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.supTotalSuppliers || 'Total Suppliers'}</span>
            <Truck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">{totalSuppliers}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.navSuppliers || 'Suppliers'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.supTotalProcuredValue || 'Total Procured Value'}</span>
            <DollarSign className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {formatMoney(totalPurchasesFromSuppliers)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.invTotalInventoryCost || 'Cumulative stock purchases'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.supTotalAmountPaid || 'Total Amount Paid'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(totalPaidToSuppliers)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.posPaid || 'Paid in full'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">{t.supBalanceOwed || 'Balance Owed (Payables)'}</span>
            <CreditCard className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-extrabold text-rose-600 mt-1">
            {formatMoney(totalBalanceOwedToSuppliers)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {suppliers.filter((s) => s.balanceOwed > 0).length} {t.posRemainingBalance || 'with outstanding dues'}
          </div>
        </div>
      </div>

      {/* TOP SEARCH ENGINE & ADD SUPPLIER (As requested) */}
      <div className="module-panel bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search Input: find by name, contact and company name */}
        <div className="relative flex-1 min-w-[min(100%,240px)]">
          <input
            id="supplier-search-engine-input"
            type="text"
            placeholder={t.supSearchPlaceholder || 'Search suppliers by Name, Contact Number, or Company Name...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full ps-9 pe-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
          />
          <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
        </div>

        <button
          id="btn-open-add-supplier-modal"
          onClick={() => setIsAddModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t.supAddNewSupplierBtn || 'Add New Supplier'}</span>
        </button>
      </div>

      {/* SUPPLIERS TABLE & MOBILE CARDS */}
      <section className="module-panel module-records overflow-hidden">
        <RecordHeading Icon={Truck} title={t.navSuppliers} count={filteredSuppliers.length} />
        {/* Mobile View: Cards */}
        <div className="mobile-record-list md:hidden">
          {filteredSuppliers.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-400">
              <Truck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {t.supNoSuppliersFound || 'No suppliers found matching your search.'}
            </div>
          ) : (
            filteredSuppliers.map((s) => {
              const hasDue = s.balanceOwed > 0;
              return (
                <div key={s.id} className="mobile-record p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{s.company}</div>
                        <div className="text-xs text-slate-500 font-normal">{s.name} • {s.contact}</div>
                      </div>
                    </div>
                    {hasDue ? (
                      <span className="font-bold text-xs text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg">
                        {formatMoney(s.balanceOwed)}
                      </span>
                    ) : (
                      <span className="text-emerald-700 text-xs font-semibold bg-emerald-50 px-2 py-0.5 rounded-lg">
                        Paid
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.supTotalPurchased}</span>
                      <strong className="text-slate-900 font-bold">{formatMoney(s.totalPurchased)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.supTotalPaid}</span>
                      <span className="text-emerald-700 font-medium">{formatMoney(s.totalPaid)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {hasDue && (
                      <button
                        onClick={() => {
                          setPayingSupplier(s);
                          setPayAmount(s.balanceOwed);
                        }}
                        className="flex-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        {t.supPayDueBtn || 'Pay Due'}
                      </button>
                    )}
                    <button
                      onClick={() => setExportSupplierStatement(s)}
                      className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Export PDF Supplier Account Statement"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      onClick={() => setEditingSupplier(s)}
                      className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                      title="Edit Supplier"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete supplier "${s.company}"?`)) {
                          deleteSupplier(s.id);
                        }
                      }}
                      className="p-2 text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop / Tablet Table */}
        <div tabIndex={0} role="region" aria-label={t.navSuppliers} className="records-scroll hidden md:block overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">{t.supColCompany || 'Supplier & Company'}</th>
                <th className="px-3 py-3">{t.supColContactPhone || 'Contact Phone'}</th>
                <th className="px-3 py-3">{t.supColAddress || 'Address'}</th>
                <th className="px-3 py-3 text-right">{t.supColTotalPurchased || 'Total Purchased'}</th>
                <th className="px-3 py-3 text-right">{t.supColTotalPaid || 'Total Paid'}</th>
                <th className="px-3 py-3 text-right">{t.supColBalanceOwed || 'Balance Owed (Due)'}</th>
                <th className="px-3 py-3 text-right">{t.supColActions || 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    <Truck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    {t.supNoSuppliersFound || 'No suppliers found matching your search.'}
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((s) => {
                  const hasDue = s.balanceOwed > 0;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">{s.company}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal flex items-center gap-1">
                              <User className="w-3 h-3 text-slate-400" /> {s.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{s.contact}</span>
                        </div>
                        {s.email && (
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Mail className="w-2.5 h-2.5" />
                            <span>{s.email}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-600 dark:text-slate-400 max-w-[200px] truncate">
                        <div className="flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          <span className="truncate">{s.address}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-slate-900 dark:text-white">
                        {formatMoney(s.totalPurchased)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatMoney(s.totalPaid)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {hasDue ? (
                          <span className="font-extrabold text-rose-600 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded">
                            {formatMoney(s.balanceOwed)}
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
                            {t.supPaidInFull || 'Paid In Full'}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasDue && (
                            <button
                              onClick={() => {
                                setPayingSupplier(s);
                                setPayAmount(s.balanceOwed);
                              }}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              {t.supPayDueBtn || 'Pay Due'}
                            </button>
                          )}
                          <button
                            onClick={() => setExportSupplierStatement(s)}
                            className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Export PDF Account Statement"
                          >
                            <FileText className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          <button
                            onClick={() => setEditingSupplier(s)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors cursor-pointer"
                            title="Edit Supplier"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete supplier "${s.company}"?`)) {
                                deleteSupplier(s.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition-colors cursor-pointer"
                            title="Delete Supplier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* ADD NEW SUPPLIER MODAL */}
      {isAddModalOpen && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-popup bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-[#c93b1d]" />
                <h3 className="font-bold text-sm text-slate-900">{t.supAddNewSupplierBtn || 'Add New Supplier'}</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSupplierSubmit} className="app-form space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.supModalRepName || 'Representative Name'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ahmad Bilal, Mohammad Tariq"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.supModalCompanyName || 'Company / Distributor Name'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kabul Central Pharma Distributor"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.supModalContactPhone || 'Contact / Phone Number'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. +93 70 123 4567"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.supModalEmail || 'Email Address (Optional)'}
                </label>
                <input
                  type="email"
                  placeholder="e.g. supplier@pharma.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.supModalAddress || 'Physical Address / Market Location'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mandawi Market, Cinema Pamir, Kabul"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
                  required
                />
              </div>

              <div className="app-form-actions pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  {t.supModalSaveBtn || 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAY SUPPLIER DUE MODAL */}
      {payingSupplier && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-popup bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">{t.supPayDueBtn || 'Pay Supplier Due'}</h3>
              </div>
              <button
                onClick={() => setPayingSupplier(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900">{payingSupplier.company}</div>
              <div className="text-slate-600">{t.supColContactPhone || 'Contact'}: {payingSupplier.contact} ({payingSupplier.name})</div>
              <div className="text-indigo-900 font-extrabold text-sm pt-1">
                {t.supBalanceOwed || 'Outstanding Balance Owed'}: {formatMoney(payingSupplier.balanceOwed)}
              </div>
            </div>

            <form onSubmit={handlePaySupplierSubmit} className="app-form space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.supPayAmountLabel || 'Amount to Pay'} ({currency}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0.01"
                  max={payingSupplier.balanceOwed}
                  step="any"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 font-extrabold text-indigo-700 text-sm outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.posNotes || 'Payment Notes'}</label>
                <input
                  type="text"
                  placeholder="e.g. Bank slip #9921 / Cash handed to distributor"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="app-form-actions pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPayingSupplier(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  {t.supPayConfirmBtn || 'Confirm Supplier Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUPPLIER MODAL */}
      {editingSupplier && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="app-popup bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">{t.supEditModalTitle || 'Edit Supplier Details'}</h3>
              <button
                onClick={() => setEditingSupplier(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditSupplier} className="app-form space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.supModalRepName || 'Representative Name'}</label>
                <input
                  type="text"
                  value={editingSupplier.name}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.supModalCompanyName || 'Company Name'}</label>
                <input
                  type="text"
                  value={editingSupplier.company}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, company: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.supModalContactPhone || 'Contact Phone'}</label>
                <input
                  type="text"
                  value={editingSupplier.contact}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, contact: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.supModalAddress || 'Address'}</label>
                <input
                  type="text"
                  value={editingSupplier.address}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, address: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  required
                />
              </div>

              <div className="app-form-actions pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingSupplier(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  {t.invSaveEditBtn || 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Statement Export Modal */}
      {exportSupplierStatement && (
        <StatementExportModal
          type="supplier"
          supplier={exportSupplierStatement}
          onClose={() => setExportSupplierStatement(null)}
        />
      )}
    </div>
  );
};
