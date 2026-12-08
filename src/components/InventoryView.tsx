import { downloadCsv } from '../utils/csv';
import { catalogLabel, displayDate } from '../translations/format';
import { currencies, currencyOf, money } from '../utils/money';
import { medicineKey, stockDate } from '../utils/stockLots';
import { stockUnit } from '../utils/packaging';
import { RestockDialog } from './RestockDialog';
import { DeleteStockDialog } from './DeleteStockDialog';
import { StockCorrectionsDialog } from './StockCorrectionsDialog';
import { RecordHeading } from './ModuleHeading';
import React, { useState, useMemo, useRef } from 'react';
import {
  Boxes,
  Search,
  Filter,
  PlusCircle,
  AlertTriangle,
  Clock,
  Trash2,
  History,
  Edit2,
  ArrowUpDown,
  Download,
  CheckCircle2,
  X,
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
    setCurrentPage,
    t, language,
  } = usePharmacy();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'EXPIRING'>('ALL');

  // Restock Modal State
  const [restockModalProduct, setRestockModalProduct] = useState<Product | null>(initialRestockProduct || null);

  // Edit Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [correctionsId, setCorrectionsId] = useState<string>();
  const correctionProduct = products.find(product => product.id === correctionsId);

  const todayStr = stockDate();
  const ninetyDaysDate = new Date(Date.parse(todayStr) + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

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
  const totalItems = new Set(products.map(medicineKey)).size;
  const totalStockUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const valuations = currencies.map(code => {
    const stock = products.filter(p => currencyOf(p) === code);
    return { code, count: stock.length, cost: stock.reduce((sum, p) => sum + p.quantity * p.purchasePrice, 0) };
  }).filter(row => row.count);
  const lowStockCount = products.filter((p) => p.quantity <= p.lowStockThreshold).length;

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
    const headers = [t.prodName, t.prodGenericName, t.category, t.invColBrand, t.invColStock, t.posUnit, t.stockAverageUnitCost, t.invColTotalVal, t.currency, t.invColBatch, t.invColExpiry];
    const rows = products.map((p) => [
      p.name,
      p.genericName || '',
      catalogLabel(p.category, language),
      catalogLabel(p.manufacturer, language),
      p.quantity,
      catalogLabel(stockUnit(p), language),
      p.purchasePrice,
      p.quantity * p.purchasePrice,
      currencyOf(p),
      p.batchNumber || '',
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
              id="inventory-search-input" ref={searchInput} aria-label={t.inventoryFind}
              type="text"
              placeholder={t.inventoryFind}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full ps-9 pe-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
            />
            <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Category Dropdown Filter */}
          <div className="stock-category flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <select
              id="inventory-category-filter" aria-label={t.category}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-semibold cursor-pointer"
            >
              <option value="ALL">{t.expFilterAll}</option>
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
              { id: 'ALL', label: t.inventoryAllStock },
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
                      {p.quantity} {catalogLabel(stockUnit(p), language)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                    {p.batchNumber && (
                      <div className="col-span-2 flex items-center justify-between gap-2">
                        <span className="text-slate-500">{t.invColBatch}</span>
                        <bdi className="font-bold break-all">{p.batchNumber}</bdi>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.stockAverageUnitCost}</span>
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
                      onClick={() => setRestockModalProduct(p)}
                      className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors text-center cursor-pointer"
                    >
                      + {t.invRestock}
                    </button>
                    <button type="button" className="stock-corrections-trigger" onClick={() => setCorrectionsId(p.id)}
                      title={t.stockCorrectionsTitle} aria-label={t.stockCorrectionsTitle + ' · ' + p.name}>
                      <History size={16} aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setEditingProduct(p)}
                      className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                      title={t.invEditProduct}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(p)}
                      className="p-2 text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
                      title={t.deleteLabel}
                      aria-label={t.deleteLabel + ' · ' + p.name}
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
                <th className="px-3 py-3 text-right">{t.stockAverageUnitCost}</th>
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
                          {p.quantity} {catalogLabel(stockUnit(p), language)}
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
                            onClick={() => setRestockModalProduct(p)}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded text-[11px] font-bold transition-colors"
                            title={t.restockBtn}
                          >
                            + {t.invRestock}
                          </button>
                          <button type="button" className="stock-corrections-trigger" onClick={() => setCorrectionsId(p.id)}
                            title={t.stockCorrectionsTitle} aria-label={t.stockCorrectionsTitle + ' · ' + p.name}>
                            <History size={16} aria-hidden="true" />
                          </button>
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                            title={t.invEditProduct}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(p)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                            title={t.deleteLabel}
                            aria-label={t.deleteLabel + ' · ' + p.name}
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
        <RestockDialog product={products.find(product => product.id === restockModalProduct.id) ?? restockModalProduct}
          onClose={() => setRestockModalProduct(null)} />
      )}
      {pendingDelete && (
        <DeleteStockDialog product={pendingDelete} onClose={() => setPendingDelete(null)} onDeleted={() => {
          setPendingDelete(null);
          requestAnimationFrame(() => searchInput.current?.focus());
        }} />
      )}
      {correctionProduct && <StockCorrectionsDialog product={correctionProduct} onClose={() => setCorrectionsId(undefined)} />}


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
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.stockAverageUnitCost} ({catalogLabel(stockUnit(editingProduct), language)}, {currencyOf(editingProduct)})</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdStockQuantity} ({catalogLabel(stockUnit(editingProduct), language)})</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdLowStockAlert} ({catalogLabel(stockUnit(editingProduct), language)})</label>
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
