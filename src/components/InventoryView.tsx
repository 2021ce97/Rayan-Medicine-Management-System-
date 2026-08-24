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
    formatMoney,
    currency,
    t,
  } = usePharmacy();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'EXPIRING'>('ALL');

  // Restock Modal State
  const [restockModalProduct, setRestockModalProduct] = useState<Product | null>(initialRestockProduct || null);
  const [restockAmount, setRestockAmount] = useState<number>(10);
  const [restockSupplier, setRestockSupplier] = useState<string>('');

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
  const totalInventoryCost = products.reduce((sum, p) => sum + p.quantity * p.purchasePrice, 0);
  const totalRetailValue = products.reduce((sum, p) => sum + p.quantity * p.sellPrice, 0);
  const lowStockCount = products.filter((p) => p.quantity <= p.lowStockThreshold).length;

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockModalProduct || restockAmount <= 0) return;

    adjustStock(restockModalProduct.id, restockAmount);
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
      sellPrice: Number(editingProduct.sellPrice),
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
    const headers = ['Product Name', 'Generic Name', 'Category', 'Manufacturer', 'Stock', 'Unit', 'Purchase Price', 'Sell Price', 'Stock Value', 'Expiry Date'];
    const rows = products.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.genericName || '').replace(/"/g, '""')}"`,
      `"${p.category}"`,
      `"${p.manufacturer}"`,
      p.quantity,
      p.unit,
      p.purchasePrice,
      p.sellPrice,
      p.quantity * p.purchasePrice,
      p.expirationDate || '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pharmacy_inventory_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="inventory-view-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Top Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invTotalItems || 'Total Products'}</span>
          <div className="text-xl font-extrabold text-slate-900 mt-1">
            {totalItems} <span className="text-xs text-slate-500 font-normal">SKUs</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{totalStockUnits} {t.invUnitsOnShelf || 'total units in stock'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invTotalInventoryCost || 'Total Stock Value'}</span>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {formatMoney(totalInventoryCost)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.invTotalRetailValue || 'Retail'}: {formatMoney(totalRetailValue)}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invFilterLowStockText || 'Low Stock Warnings'}</span>
          <div className="text-xl font-extrabold text-amber-600 mt-1">
            {lowStockCount} <span className="text-xs text-slate-500 font-normal">{t.posItem || 'items'}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.addProdLowStockAlert || 'Need immediate replenishment'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{t.invFilterInStock || 'Stock Valuation Ratio'}</span>
          <div className="text-xl font-extrabold text-indigo-700 mt-1">
            {totalInventoryCost > 0 ? `${(((totalRetailValue - totalInventoryCost) / totalInventoryCost) * 100).toFixed(0)}%` : '0%'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{t.invHealthyStock || 'Projected gross retail markup'}</div>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR (At Top as requested) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1 min-w-[260px]">
            <input
              id="inventory-search-input"
              type="text"
              placeholder={t.posTypeDrugPlaceholder || 'Search items by drug name, generic formula, manufacturer, or batch #...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-medium"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              id="inventory-category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none font-semibold cursor-pointer"
            >
              <option value="ALL">{t.expFilterAll || 'All Categories'} ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Top Actions: Add Item Button + Export CSV */}
          <div className="flex items-center gap-2">
            <button
              id="inventory-top-add-btn"
              onClick={() => setCurrentPage('add-product')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold shadow-md shadow-[#c93b1d]/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.addProdAddItem || 'Add New Item'}</span>
            </button>

            <button
              id="inventory-export-csv-btn"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              title="Export to CSV Spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.invExportCSV || 'Export'}</span>
            </button>
          </div>
        </div>

        {/* Quick Status Chips Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-medium text-[11px]">{t.invFilterAllStatus || 'Filter by Status:'}</span>
          {(
            [
              { id: 'ALL', label: `${t.invFilterAllStatus || 'All Items'} (${products.length})` },
              { id: 'IN_STOCK', label: t.invFilterInStock || 'In Stock' },
              { id: 'LOW_STOCK', label: `${t.invFilterLowStockText || 'Low Stock'} (${lowStockCount})`, alert: lowStockCount > 0 },
              { id: 'EXPIRING', label: t.invFilterExpiringText || 'Expiring Soon (<90d)' },
              { id: 'OUT_OF_STOCK', label: t.invFilterOutOfStockText || 'Out of Stock' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              onClick={() => setStockStatusFilter(st.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                stockStatusFilter === st.id
                  ? 'bg-slate-900 text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              } ${'alert' in st && st.alert ? 'border border-amber-300' : ''}`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* INVENTORY TABLE & MOBILE CARDS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Mobile View: Product Cards */}
        <div className="sm:hidden divide-y divide-slate-100">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-400">
              <Boxes className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {t.invNoMatchingProducts || 'No medicine items matched your search filters.'}
            </div>
          ) : (
            filteredProducts.map((p) => {
              const isLow = p.quantity <= p.lowStockThreshold && p.quantity > 0;
              const isOut = p.quantity === 0;
              const isExpiring = p.expirationDate && p.expirationDate <= ninetyDaysDate && p.expirationDate >= todayStr;
              const isExpired = p.expirationDate && p.expirationDate < todayStr;

              return (
                <div key={p.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-sm leading-snug">{p.name}</div>
                      {p.genericName && (
                        <div className="text-xs text-slate-500 font-normal">{p.genericName}</div>
                      )}
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {p.category} • {p.manufacturer}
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
                      {p.quantity} {p.unit}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.invColSell || 'Selling Price'}</span>
                      <strong className="text-slate-900 font-bold">{formatMoney(p.sellPrice)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.invColPurchase || 'Purchase Price'}</span>
                      <span className="text-slate-600 font-medium">{formatMoney(p.purchasePrice)}</span>
                    </div>
                    {p.expirationDate && (
                      <div className="col-span-2 pt-1 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-slate-400 text-[10px]">{t.invColExpiry || 'Expiry'}:</span>
                        <span className={`font-semibold ${isExpired ? 'text-rose-600' : isExpiring ? 'text-amber-600' : 'text-slate-700'}`}>
                          {p.expirationDate} {isExpired ? '(Expired)' : isExpiring ? '(Exp Soon)' : ''}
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
                      + {t.invRestock || 'Stock IN'}
                    </button>
                    <button
                      onClick={() => setEditingProduct(p)}
                      className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                      title="Edit Product"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete "${p.name}" from inventory?`)) {
                          deleteProduct(p.id);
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

        {/* Desktop / Tablet View: Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">{t.invColProductName || 'Medicine & Generic Formula'}</th>
                <th className="px-3 py-3">{t.invColCategory || 'Category'}</th>
                <th className="px-3 py-3">{t.invColBrand || 'Manufacturer'}</th>
                <th className="px-3 py-3 text-center">{t.invColStock || 'In Stock'}</th>
                <th className="px-3 py-3 text-right">{t.invColPurchase || 'Purchase Price'}</th>
                <th className="px-3 py-3 text-right">{t.invColSell || 'Selling Price'}</th>
                <th className="px-3 py-3 text-right">{t.invColTotalVal || 'Stock Value'}</th>
                <th className="px-3 py-3">{t.invColExpiry || 'Expiry Date'}</th>
                <th className="px-3 py-3 text-right">{t.invColActions || 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-400">
                    <Boxes className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    {t.invNoMatchingProducts || 'No medicine items matched your search filters.'}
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
                          <div className="text-[9px] text-slate-400">Batch: {p.batchNumber}</div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-600 font-medium">{p.category}</td>
                      <td className="px-3 py-3 text-slate-600">{p.manufacturer}</td>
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
                          {p.quantity} {p.unit}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right text-slate-600 font-medium">
                        {formatMoney(p.purchasePrice)}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-slate-900">
                        {formatMoney(p.sellPrice)}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-emerald-700">
                        {formatMoney(p.quantity * p.purchasePrice)}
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
                            {p.expirationDate || 'N/A'}
                          </span>
                          {isExpired && (
                            <span className="text-[9px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-bold">
                              Expired
                            </span>
                          )}
                          {isExpiring && !isExpired && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                              Exp Soon
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setRestockModalProduct(p)}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded text-[11px] font-bold transition-colors"
                            title="Restock / Add Stock"
                          >
                            + {t.invRestock || 'Stock IN'}
                          </button>
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${p.name}" from inventory?`)) {
                                deleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                            title="Delete"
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
      </div>

      {/* QUICK RESTOCK MODAL */}
      {restockModalProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <PackagePlus className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-sm text-slate-900">{t.invRestockModalTitle || 'Restock Medicine (Stock IN)'}</h3>
              </div>
              <button
                onClick={() => setRestockModalProduct(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <div className="font-bold text-slate-900">{restockModalProduct.name}</div>
              <div className="text-slate-500">
                {t.invColStock || 'Current Stock'}: <strong className="text-slate-800">{restockModalProduct.quantity} {restockModalProduct.unit}</strong>
              </div>
            </div>

            <form onSubmit={handleRestockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.invRestockQtyLabel || 'Quantity to Add'} ({restockModalProduct.unit})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={restockAmount}
                    onChange={(e) => setRestockAmount(Math.max(1, Number(e.target.value)))}
                    className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none font-bold text-slate-900"
                    required
                  />
                  <span className="text-xs font-semibold text-slate-500">
                    New Total: {restockModalProduct.quantity + Number(restockAmount)} {restockModalProduct.unit}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdSupplierDetails || 'Supplier'}</label>
                <select
                  value={restockSupplier}
                  onChange={(e) => setRestockSupplier(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                >
                  <option value="">{restockModalProduct.supplierName || 'Default Supplier'}</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.company} ({s.name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRestockModalProduct(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  {t.invRestockConfirmBtn || 'Confirm Stock IN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">{t.invEditModalTitle || 'Edit Product'}: {editingProduct.name}</h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.productName || 'Product Name'}</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.category || 'Category'}</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdManufacturer || 'Manufacturer'}</label>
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdPurchasePrice || 'Purchase'} ({currency})</label>
                  <input
                    type="number"
                    value={editingProduct.purchasePrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, purchasePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdSellingPrice || 'Selling'} ({currency})</label>
                  <input
                    type="number"
                    value={editingProduct.sellPrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sellPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdStockQuantity || 'Stock Qty'}</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdExpirationDate || 'Expiry Date'}</label>
                  <input
                    type="date"
                    value={editingProduct.expirationDate}
                    onChange={(e) => setEditingProduct({ ...editingProduct, expirationDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{t.addProdLowStockAlert || 'Low Stock Alert'}</label>
                  <input
                    type="number"
                    value={editingProduct.lowStockThreshold}
                    onChange={(e) => setEditingProduct({ ...editingProduct, lowStockThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  {t.invClose || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold"
                >
                  {t.invSaveEditBtn || 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
