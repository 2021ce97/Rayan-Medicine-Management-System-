import type { PurchasePosting } from '../types';
import { CurrencyField, PurchaseField } from './CurrencyField';
import React, { useState } from 'react';
import {
  PackagePlus,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Tag,
  Building2,
  Sparkles,
  Calculator, Truck, RotateCcw, Pill,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';

export const AddProductView: React.FC = () => {
  const {
    products,
    categories,
    brands,
    suppliers,
    addProduct,
    addCategory,
    deleteCategory,
    addBrand,
    deleteBrand,
    currency,
    setCurrentPage,
    t,
    language,
  } = usePharmacy();

  const [posting, setPosting] = useState<PurchasePosting>('stock');

  // Form State
  const [productName, setProductName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Antibiotics');
  const [purchasePrice, setPurchasePrice] = useState<number | ''>('');
  const [sellPrice, setSellPrice] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [unit, setUnit] = useState('Box');
  const [manufacturer, setManufacturer] = useState(brands[0]?.name || 'GSK');
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [expirationDate, setExpirationDate] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState<number | ''>(10);
  const [batchNumber, setBatchNumber] = useState('');

  // Right Side Sidebar Inputs
  const [newBrandInput, setNewBrandInput] = useState('');
  const [newCategoryInput, setNewCategoryInput] = useState('');

  // Feedback notifications
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Common Pharmaceutical Units
  const UNIT_OPTIONS = [
    'Box',
    'Strip',
    'Tablet',
    'Bottle',
    'Syrup',
    'Vial',
    'Ampoule',
    'Tube',
    'Pack',
    'Sachet',
    'Capsule',
    'Inhaler',
    'Drops',
  ];

  // Automatic Margin calculation
  const pPrice = typeof purchasePrice === 'number' ? purchasePrice : 0;
  const sPrice = typeof sellPrice === 'number' ? sellPrice : 0;
  const marginPercentage =
    sPrice > 0 && pPrice > 0
      ? (((sPrice - pPrice) / sPrice) * 100).toFixed(1)
      : null;
  const markupProfit = sPrice > 0 && pPrice > 0 ? (sPrice - pPrice).toFixed(0) : null;

  const handleClear = () => {
    setPosting('stock');
    setProductName('');
    setGenericName('');
    setPurchasePrice('');
    setSellPrice('');
    setQuantity('');
    setExpirationDate('');
    setBatchNumber('');
    setLowStockThreshold(10);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!productName.trim()) {
      setErrorMessage('Please enter the product or medicine name.');
      return;
    }

    if (purchasePrice === '' || Number(purchasePrice) < 0) {
      setErrorMessage('Please enter a valid purchase price.');
      return;
    }

    if (sellPrice === '' || Number(sellPrice) <= 0) {
      setErrorMessage('Please enter a valid selling price.');
      return;
    }

    if (quantity === '' || Number(quantity) < 0) {
      setErrorMessage('Please enter initial stock quantity.');
      return;
    }

    const selectedSupplier = suppliers.find((s) => s.id === supplierId);

    const newProd = addProduct({
      name: productName.trim(),
      genericName: genericName.trim() || undefined,
      category: category || 'General Medicine',
      purchasePrice: Number(purchasePrice),
      sellPrice: Number(sellPrice),
      quantity: Number(quantity),
      unit: unit || 'Box',
      manufacturer: manufacturer || 'Standard Brand',
      supplierId: selectedSupplier?.id,
      supplierName: selectedSupplier?.company || selectedSupplier?.name || 'Direct Procurement',
      expirationDate: expirationDate || '',
      lowStockThreshold: lowStockThreshold !== '' ? Number(lowStockThreshold) : 5,
      batchNumber: batchNumber.trim() || undefined,
    }, posting);

    handleClear();
    setSuccessMessage(`Medicine "${newProd.name}" (${newProd.quantity} ${newProd.unit}) added successfully to inventory!`);
  };

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandInput.trim()) return;
    addBrand(newBrandInput.trim());
    setManufacturer(newBrandInput.trim());
    setNewBrandInput('');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryInput.trim()) return;
    addCategory(newCategoryInput.trim());
    setCategory(newCategoryInput.trim());
    setNewCategoryInput('');
  };

  const sectionTitles = {
    en: { details: 'Medicine details', pricing: 'Pricing and stock', batch: 'Supplier and batch' },
    da: { details: 'جزئیات دوا', pricing: 'قیمت و موجودی', batch: 'تأمین‌کننده و شماره بچ' },
    ps: { details: 'د درملو جزئیات', pricing: 'بیه او موجودي', batch: 'عرضه کوونکی او د بچ شمېره' },
  }[language];

  return (
    <div id="add-product-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Alert Messages */}
      {successMessage && (
        <div
          id="add-product-success-alert" role="status"
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center justify-between shadow-xs animate-in fade-in"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="text-xs font-semibold">{successMessage}</span>
          </div>
          <button
            onClick={() => setCurrentPage('inventory')}
            className="text-xs font-bold underline text-emerald-900 hover:text-emerald-950"
          >
            {t.addProdViewInInventory || 'View in Inventory →'}
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          id="add-product-error-alert" role="alert"
          className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-2.5 shadow-xs animate-in fade-in"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span className="text-xs font-semibold">{errorMessage}</span>
        </div>
      )}

      {/* Main Grid: Left Side Form, Right Side Categories & Brands Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Add Product Form (8 cols on lg) */}
        <div className="module-panel lg:col-span-8 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="module-section-icon">
                <PackagePlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">{t.addProdHeader || 'Product & Medicine Details'}</h3>
                <p className="text-xs text-slate-500">{t.addProdSub || 'Fill in chemical, pricing, and stock information'}</p>
              </div>
            </div>
            <div className="text-xs text-slate-400 font-medium">
              {t.addProdTotalRegistered || 'Total registered items:'} <strong className="text-slate-800">{products.length}</strong>
            </div>
          </div>

          <form onSubmit={handleAddProduct} className="app-form space-y-4">
            <fieldset className="product-fields">
              <legend><span><Pill size={17} aria-hidden="true" />{sectionTitles.details}</span></legend>
              {/* Row 1: Product Name & Generic Formula */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-product-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.productName || 'Product Name'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-product-name"
                    type="text"
                    placeholder={t.addProdNamePlaceholder || 'e.g. Augmentin 625mg, Panadol Extra'}
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="input-generic-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.addProdGeneric || 'Generic / Formula Name'}
                  </label>
                  <input
                    id="input-generic-name"
                    type="text"
                    placeholder={t.addProdGenericPlaceholder || 'e.g. Amoxicillin + Clavulanate, Paracetamol'}
                    value={genericName}
                    onChange={(e) => setGenericName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
                  />
                </div>
              </div>
              {/* Row 2: Category & Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="select-category" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.category || 'Category'} <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="select-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all cursor-pointer font-medium"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="select-unit" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdPackagingUnit || 'Packaging Unit'} <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="select-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all cursor-pointer font-medium"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="product-fields">
              <legend><span><Calculator size={17} aria-hidden="true" />{sectionTitles.pricing}</span></legend>
              <CurrencyField kind="product" />
              {/* Row 3: Purchase Price & Selling Price (AFN) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-purchase-price" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdPurchasePrice || 'Purchase price'} ({currency}) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-purchase-price" inputMode="decimal"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all font-semibold"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="input-selling-price" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdSellingPrice || 'Selling price'} ({currency}) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-selling-price" inputMode="decimal"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all font-semibold"
                    required
                  />
                </div>
              </div>
              {/* Row 4: Stock Quantity & Low Stock Threshold */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-stock-quantity" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdStockQuantity || 'Stock quantity'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-stock-quantity" inputMode="numeric"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all font-semibold"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="input-low-stock" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.addProdLowStockAlert || 'Low stock alert level'}
                  </label>
                  <input
                    id="input-low-stock" inputMode="numeric"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
                  />
                </div>
              </div>
              {/* Row 5: Margin (automatic) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addProdMarginAuto || 'Margin (automatic)'}
                </label>
                <div
                  id="field-automatic-margin"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-medium flex items-center justify-between"
                >
                  <span>
                    {marginPercentage !== null ? (
                      <strong className="text-emerald-700 font-bold">
                        {marginPercentage}% {t.addProdProfitMargin || 'Profit Margin'} ({markupProfit} {currency} {t.addProdProfitPer || 'profit per'} {unit})
                      </strong>
                    ) : (
                      t.addProdEnterPriceToCalc || '— (Enter purchase and selling price to calculate)'
                    )}
                  </span>
                  {marginPercentage !== null && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                      {t.addProdProfitable || 'Profitable'}
                    </span>
                  )}
                </div>
              </div>
            </fieldset>

            <fieldset className="product-fields">
              <legend><span><Truck size={17} aria-hidden="true" />{sectionTitles.batch}</span></legend>
              {/* Row 6: Manufacturer & Supplier Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="select-manufacturer" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdManufacturer || 'Manufacturer / Brand'} <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="select-manufacturer"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all cursor-pointer font-medium"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="select-supplier" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdSupplierDetails || 'Supplier Details'}
                  </label>
                  <select
                    id="select-supplier"
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all cursor-pointer font-medium"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.company} ({s.name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {supplierId && <PurchaseField value={posting} onChange={setPosting} />}
              {/* Row 7: Expiration Date & Batch Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-expiration-date" className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.addProdExpirationDate || 'Expiration date'}
                  </label>
                  <input
                    id="input-expiration-date"
                    type="date"
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="input-batch-number" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.addProdBatchNumber || 'Batch / Lot Number (Optional)'}
                  </label>
                  <input
                    id="input-batch-number"
                    type="text"
                    placeholder={t.addProdBatchPlaceholder || 'e.g. LOT-2026-B9'}
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all"
                  />
                </div>
              </div>
            </fieldset>

            {/* Form Actions: Clear & Add item (matching user screenshot styling) */}
            <div className="app-form-actions">
              <button
                type="button"
                id="btn-clear-product-form"
                onClick={handleClear}
                className="form-secondary px-6 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <RotateCcw size={16} aria-hidden="true" />{t.addProdClear || 'Clear'}
              </button>

              <button
                type="submit"
                id="btn-submit-add-item"
                className="px-6 py-2.5 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold shadow-md shadow-[#c93b1d]/20 transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addProdAddItem || 'Add item'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Brands & Categories Management (4 cols on lg, matching screenshot) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Section 1: Brands / Manufacturers Management */}
          <div id="brands-management-card" className="module-panel bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-slate-700" />
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">{t.addProdBrandsTitle || 'Brands'}</h4>
            </div>

            {/* Add Brand Form */}
            <form onSubmit={handleAddBrand} className="app-form flex gap-2 mb-4">
              <input
                id="input-new-brand"
                type="text"
                placeholder={t.addProdNewBrandPlaceholder || 'New brand or company'}
                value={newBrandInput}
                onChange={(e) => setNewBrandInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
              />
              <button
                type="submit"
                id="btn-add-brand"
                className="px-4 py-2 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                {t.addProdAdd || 'Add'}
              </button>
            </form>

            {/* Scrollable Brands List */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between px-3 py-2 bg-slate-50/80 rounded-xl border border-slate-100 text-xs text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <span className="font-medium truncate pr-2">{b.name}</span>
                  <button
                    onClick={() => deleteBrand(b.id)}
                    title="Delete Brand"
                    className="text-rose-600 hover:text-rose-800 flex items-center gap-1 text-[11px] font-semibold transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.addProdDelete || 'Delete'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Categories Management (matching screenshot) */}
          <div id="categories-management-card" className="module-panel bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-slate-700" />
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-900">{t.addProdCategoriesTitle || 'Categories'}</h4>
            </div>

            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="app-form flex gap-2 mb-4">
              <input
                id="input-new-category"
                type="text"
                placeholder={t.addProdNewCategoryPlaceholder || 'New category name'}
                value={newCategoryInput}
                onChange={(e) => setNewCategoryInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-rose-500 outline-none"
              />
              <button
                type="submit"
                id="btn-add-category"
                className="px-4 py-2 bg-[#c93b1d] hover:bg-[#b03217] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                {t.addProdAdd || 'Add'}
              </button>
            </form>

            {/* Scrollable Categories List */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between px-3 py-2 bg-slate-50/80 rounded-xl border border-slate-100 text-xs text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <span className="font-medium truncate pr-2">{c.name}</span>
                  <button
                    onClick={() => deleteCategory(c.id)}
                    title="Delete Category"
                    className="text-rose-600 hover:text-rose-800 flex items-center gap-1 text-[11px] font-semibold transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.addProdDelete || 'Delete'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
