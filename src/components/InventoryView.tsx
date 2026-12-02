import { downloadCsv } from '../utils/csv';
import { catalogLabel, displayDate } from '../translations/format';
import { PurchaseField } from './CurrencyField';
import type { PurchasePosting } from '../types';
import { currencies, currencyOf, money } from '../utils/money';
import { FormDialog } from './FormDialog';
import { RecordHeading } from './ModuleHeading';
import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Search,
  Filter,
  PlusCircle,
  AlertTriangle,
  Clock,
  Trash2,
  Edit2,
  PackagePlus,
  Truck,
  ArrowUpDown,
  Download,
  CheckCircle2,
  X,
  Plus,
  Minus,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Product } from '../types';

interface InventoryViewProps {
  initialRestockProduct?: Product | null;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ initialRestockProduct }) => {
  const {
    products,
    categories,
    brands,
    suppliers,
    updateProduct,
    deleteProduct,
    adjustStock,
    setCurrentPage,
    t, language,
  } = usePharmacy();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'EXPIRING'>('ALL');

  const [posting, setPosting] = useState<PurchasePosting>('stock');

  // Restock Modal State
  const [restockModalProduct, setRestockModalProduct] = useState<Product | null>(initialRestockProduct || null);
  const [restockAmount, setRestockAmount] = useState<number | ''>(10);

  // Edit Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const ninetyDaysDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Search term
      const matchesSearch =
        !searchTerm.trim() ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.genericName && p.genericName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        p.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.batchNumber && p.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()));

      // Category filter
      const matchesCategory =
        selectedCategory === 'ALL' || p.category.toLowerCase() === selectedCategory.toLowerCase();

      // Status filter
      let matchesStatus = true;
      if (stockStatusFilter === 'OUT_OF_STOCK') {
        matchesStatus = p.quantity === 0;
      } else if (stockStatusFilter === 'LOW_STOCK') {
        matchesStatus = p.quantity > 0 && p.quantity <= p.lowStockThreshold;
      } else if (stockStatusFilter === 'EXPIRING') {
        matchesStatus = Boolean(p.expirationDate && p.expirationDate <= ninetyDaysDate);
      } else if (stockStatusFilter === 'IN_STOCK') {
        matchesStatus = p.quantity > p.lowStockThreshold;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchTerm, selectedCategory, stockStatusFilter, ninetyDaysDate]);

  // Inventory Summary Stats
  const totalItems = products.length;
  const totalStockUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const valuations = currencies.map(code => {
    const stock = products.filter(p => currencyOf(p) === code);
    return { code, count: stock.length, cost: stock.reduce((sum, p) => sum + p.quantity * p.purchasePrice, 0) };
  }).filter(row => row.count);
  const lowStockCount = products.filter((p) => p.quantity <= p.lowStockThreshold).length;

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockModalProduct || restockAmount === '' || restockAmount <= 0) return;

    adjustStock(restockModalProduct.id, restockAmount, posting);
    setRestockModalProduct(null);
    setRestockAmount(10);
  };

  const handleSaveEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    updateProduct(editingProduct.id, {
      name: editingProduct.name,
      genericName: editingProduct.genericName,
      category: editingProduct.category,
      purchasePrice: Number(editingProduct.purchasePrice),
      quantity: Number(editingProduct.quantity),
      unit: editingProduct.unit,
      manufacturer: editingProduct.manufacturer,
      expirationDate: editingProduct.expirationDate,
      lowStockThreshold: Number(editingProduct.lowStockThreshold),
      batchNumber: editingProduct.batchNumber,
    });
    setEditingProduct(null);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = [t.prodName, t.prodGenericName, t.category, t.invColBrand, t.invColStock, t.posUnit, t.invColPurchase, t.invColTotalVal, t.currency, t.invColExpiry];
    const rows = products.map((p) => [
      p.name,
      p.genericName || '',
      catalogLabel(p.category, language),
      catalogLabel(p.manufacturer, language),
      p.quantity,
      catalogLabel(p.unit, language),
      p.purchasePrice,
      p.quantity * p.purchasePrice,
      currencyOf(p),
      p.expirationDate || '',
    ]);

    downloadCsv(`${t.inventoryExportName}_${todayStr}.csv`, [headers, ...rows]);
  };

  return (
    <div id="inventory-view-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Top Stat Summary Cards */}
      <div className="summary-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invTotalItems}</span>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {totalItems} <span className="text-xs text-slate-500 font-normal">{t.skus}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{totalStockUnits} {t.invUnitsOnShelf}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invTotalInventoryCost}</span>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {valuations.map(row => <div key={row.code}>{money(row.cost, row.code)}</div>)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invFilterLowStockText}</span>
          <div className="text-xl font-extrabold text-amber-600 mt-1">
            {lowStockCount} <span className="text-xs text-slate-500 font-normal">{t.posItem}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invFilterInStock}</span>
          <div className="text-xl font-extrabold text-indigo-700 mt-1">
            {products.filter(product => product.quantity > product.lowStockThreshold).length}
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR (At Top as requested) */}
      <div className="module-panel bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="stock-toolbar">
          {/* Main Search Input */}
          <div className="stock-search relative">
            <input
              id="inventory-search-input" aria-label={t.navInventory}
              type="text"
              placeholder={t.posTypeDrugPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full ps-9 pe-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
            />
            <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              id="inventory-category-filter" aria-label={t.category}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-semibold cursor-pointer"
            >
              <option value="ALL">{t.expFilterAll} ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <select className="stock-select" aria-label={t.invFilterAllStatus} value={stockStatusFilter}
            onChange={event => setStockStatusFilter(event.target.value as typeof stockStatusFilter)}>
          {(
            [
              { id: 'ALL', label: `${t.invFilterAllStatus} (${products.length})` },
              { id: 'IN_STOCK', label: t.invFilterInStock },
              { id: 'LOW_STOCK', label: `${t.invFilterLowStockText} (${lowStockCount})`, alert: lowStockCount > 0 },
              { id: 'EXPIRING', label: t.invFilterExpiringText },
              { id: 'OUT_OF_STOCK', label: t.invFilterOutOfStockText },
            ] as const
          ).map((st) => (
            <option key={st.id} value={st.id}>{st.label}</option>
          ))}
          </select>
          {/* Top Actions: Add Item Button + Export CSV */}
          <div className="flex items-center gap-2">
            <button
              id="inventory-top-add-btn"
              onClick={() => setCurrentPage('add-product')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[var(--rayan-teal)] hover:bg-[#104b3a] text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-900/15 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.addProdAddItem}</span>
            </button>

            <button
              id="inventory-export-csv-btn"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              title={t.csvDownload}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.invExportCSV}</span>
            </button>
          </div>
        </div>


      </div>

      {/* INVENTORY TABLE & MOBILE CARDS */}
      <section className="module-panel module-records overflow-hidden">
        <RecordHeading Icon={Boxes} title={t.navInventory} count={filteredProducts.length} />
        {/* Mobile View: Product Cards */}
        <div className="mobile-record-list md:hidden">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-400">
              <Boxes className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {t.invNoMatchingProducts}
            </div>
          ) : (
            filteredProducts.map((p) => {
              const isLow = p.quantity <= p.lowStockThreshold && p.quantity > 0;
              const isOut = p.quantity === 0;
              const isExpiring = p.expirationDate && p.expirationDate <= ninetyDaysDate && p.expirationDate >= todayStr;
              const isExpired = p.expirationDate && p.expirationDate < todayStr;

              return (
                <div key={p.id} className="mobile-record p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-sm leading-snug">{p.name}</div>
                      {p.genericName && (
                        <div className="text-xs text-slate-500 font-normal">{p.genericName}</div>
                      )}
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {catalogLabel(p.category, language)} • {catalogLabel(p.manufacturer, language)}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 ${
                        isOut
                          ? 'bg-rose-100 text-rose-800'
                          : isLow
                          ? 'bg-amber-100 text-amber-900 animate-pulse'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {p.quantity} {catalogLabel(p.unit, language)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.invColPurchase}</span>
                      <span className="text-slate-600 font-medium">{money(p.purchasePrice, currencyOf(p))}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.invColTotalVal}</span>
                      <span className="text-slate-600 font-medium">{money(p.purchasePrice * p.quantity, currencyOf(p))}</span>
                    </div>
                    {p.expirationDate && (
                      <div className="col-span-2 pt-1 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-slate-400 text-[10px]">{t.invColExpiry}:</span>
                        <span className={`font-semibold ${isExpired ? 'text-rose-600' : isExpiring ? 'text-amber-600' : 'text-slate-700'}`}>
                          {displayDate(p.expirationDate, language)} {isExpired ? t.expiredLabel : isExpiring ? t.expiringLabel : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions for mobile */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => { setPosting('stock'); setRestockModalProduct(p); }}
                      className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors text-center cursor-pointer"
                    >
                      + {t.invRestock}
                    </button>
                    <button
                      onClick={() => setEditingProduct(p)}
                      className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                      title={t.invEditProduct}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(t.deleteNamed.replace('{name}', p.name))) {
                          deleteProduct(p.id);
                        }
                      }}
                      className="p-2 text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
                      title={t.deleteLabel}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop / Tablet View: Table */}
        <div tabIndex={0} role="region" aria-label={t.navInventory} className="records-scroll hidden md:block overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">{t.invColProductName}</th>
                <th className="px-3 py-3">{t.invColCategory}</th>
                <th className="px-3 py-3">{t.invColBrand}</th>
                <th className="px-3 py-3 text-center">{t.invColStock}</th>
                <th className="px-3 py-3 text-right">{t.invColPurchase}</th>
                <th className="px-3 py-3 text-right">{t.invColTotalVal}</th>
                <th className="px-3 py-3">{t.invColExpiry}</th>
                <th className="px-3 py-3 text-right">{t.invColActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    <Boxes className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    {t.invNoMatchingProducts}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.quantity <= p.lowStockThreshold && p.quantity > 0;
                  const isOut = p.quantity === 0;
                  const isExpiring = p.expirationDate && p.expirationDate <= ninetyDaysDate && p.expirationDate >= todayStr;
                  const isExpired = p.expirationDate && p.expirationDate < todayStr;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900 max-w-[200px]">
                        <div className="truncate">{p.name}</div>
                        {p.genericName && (
                          <div className="text-[10px] text-slate-400 font-normal truncate">
                            {p.genericName}
                          </div>
                        )}
                        {p.batchNumber && (
                          <div className="text-[9px] text-slate-400">{t.invColBatch} {p.batchNumber}</div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-600 font-medium">{catalogLabel(p.category, language)}</td>
                      <td className="px-3 py-3 text-slate-600">{catalogLabel(p.manufacturer, language)}</td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                            isOut
                              ? 'bg-rose-100 text-rose-800'
                              : isLow
                              ? 'bg-amber-100 text-amber-900 animate-pulse'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {p.quantity} {catalogLabel(p.unit, language)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right text-slate-600 font-medium">
                        {money(p.purchasePrice, currencyOf(p))}
                      </td>

                      <td className="px-3 py-3 text-right font-bold text-emerald-700">
                        {money(p.quantity * p.purchasePrice, currencyOf(p))}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-medium ${
                              isExpired
                                ? 'text-red-700 font-bold'
                                : isExpiring
                                ? 'text-amber-700 font-bold'
                                : 'text-slate-600'
                            }`}
                          >
                            {displayDate(p.expirationDate, language)}
                          </span>
                          {isExpired && (
                            <span className="text-[9px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-bold">
                              {t.expiredLabel}
                            </span>
                          )}
                          {isExpiring && !isExpired && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                              {t.expiringLabel}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => { setPosting('stock'); setRestockModalProduct(p); }}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded text-[11px] font-bold transition-colors"
                            title={t.restockBtn}
                          >
                            + {t.invRestock}
                          </button>
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                            title={t.invEditProduct}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(t.deleteNamed.replace('{name}', p.name))) {
                                deleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                            title={t.deleteLabel}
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

      {restockModalProduct && (
        <FormDialog Icon={PackagePlus} title={t.invRestockModalTitle} closeLabel={t.invClose}
          onClose={() => setRestockModalProduct(null)}>
          <form onSubmit={handleRestockSubmit} className="app-form restock-form">
            <div className="restock-summary">
              <div>
                <strong>{restockModalProduct.name}</strong>
                <span>{t.invColStock}</span>
                <b>{restockModalProduct.quantity} {catalogLabel(restockModalProduct.unit, language)}</b>
              </div>
              <div>
                <span>{t.invRestockProjected}</span>
                <output htmlFor="restock-quantity">
                  {restockModalProduct.quantity + Math.max(0, Number(restockAmount))} {catalogLabel(restockModalProduct.unit, language)}
                </output>
              </div>
            </div>
            <div className="restock-fields">
              <div>
                <label htmlFor="restock-quantity"><Boxes size={16} aria-hidden="true" />{t.invRestockQtyLabel} ({catalogLabel(restockModalProduct.unit, language)})</label>
                <input id="restock-quantity" type="number" inputMode="numeric" min="1" value={restockAmount}
                  onChange={(event) => setRestockAmount(event.target.value === '' ? '' : Number(event.target.value))} required />
              </div>
              {restockModalProduct.supplierName && (
                <div className="restock-supplier">
                  <Truck size={17} aria-hidden="true" />
                  <span>{t.addProdSupplierDetails}</span>
                  <strong>{catalogLabel(restockModalProduct.supplierName, language)}</strong>
                </div>
              )}
            </div>
            {restockModalProduct.supplierId && <PurchaseField value={posting} onChange={setPosting} />}
            <bdi>{money(restockModalProduct.purchasePrice * Number(restockAmount), currencyOf(restockModalProduct))}</bdi>
            <div className="app-form-actions">
              <button type="button" className="form-secondary" onClick={() => setRestockModalProduct(null)}>{t.invClose}</button>
              <button type="submit" className="form-primary"><PackagePlus size={16} aria-hidden="true" />{t.invRestockConfirmBtn}</button>
            </div>
          </form>
        </FormDialog>
      )}


      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="app-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="app-popup bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="app-popup-header flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">{t.invEditModalTitle}: {editingProduct.name}</h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProduct} className="app-form space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.prodName}</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.category}</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdManufacturer}</label>
                  <select
                    value={editingProduct.manufacturer}
                    onChange={(e) => setEditingProduct({ ...editingProduct, manufacturer: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdPurchasePrice} ({currencyOf(editingProduct)})</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={editingProduct.purchasePrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, purchasePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdStockQuantity}</label>
                  <input
                    type="number"
                    value={editingProduct.quantity}
                    onChange={(e) => setEditingProduct({ ...editingProduct, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdExpirationDate}</label>
                  <input
                    type="date"
                    value={editingProduct.expirationDate}
                    onChange={(e) => setEditingProduct({ ...editingProduct, expirationDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdLowStockAlert}</label>
                  <input
                    type="number"
                    value={editingProduct.lowStockThreshold}
                    onChange={(e) => setEditingProduct({ ...editingProduct, lowStockThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="app-form-actions pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[var(--rayan-teal)] hover:bg-[#104b3a] text-white rounded-xl text-xs font-bold"
                >
                  {t.invSaveEditBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
