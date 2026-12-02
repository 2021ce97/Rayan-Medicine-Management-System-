import { currencies, currencyOf, money, roundMoney } from '../utils/money';
import type { Currency } from '../types';
import { CurrencyField } from './CurrencyField';
import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  User,
  Phone,
  DollarSign,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Receipt,
  FileText,
  Boxes,
  Printer,
  Sparkles,
  Settings2,
  ArrowLeft,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { CartItem, Product, SaleTransaction } from '../types';
import { ReceiptModal } from './ReceiptModal';
import { PrinterSettingsModal } from './PrinterSettingsModal';
import { printReceiptUniversal, getStoredPrinterConfig } from '../utils/printerService';

export const MakeSaleView: React.FC = () => {
  const {
    products: stock,
    customers,
    recordSale,
    formatMoney,
    currency, setCurrency, language,
    isRtl,
    t,
  } = usePharmacy();

  const [catalogChoice, setCatalogChoice] = useState<Currency | null>(null);
  const [rateInput, setRateInput] = useState('');
  const catalogCodes = currencies.filter(code => stock.some(p => currencyOf(p) === code));
  const priceCurrency = catalogChoice ?? (catalogCodes.includes(currency) ? currency : catalogCodes[0]) ?? currency;
  const rate = priceCurrency === currency ? 1 : Number(rateInput);
  const validRate = Number.isFinite(rate) && rate > 0;
  const products = useMemo(() => stock.filter(p => currencyOf(p) === priceCurrency), [stock, priceCurrency]);

  const viewLabels = {
    en: { catalog: 'Medicines', checkout: 'Checkout', back: 'Back to cart', printer: 'Printer settings' },
    da: { catalog: 'ادویه', checkout: 'تصفیه حساب', back: 'بازگشت به سبد', printer: 'تنظیمات چاپگر' },
    ps: { catalog: 'درمل', checkout: 'حساب', back: 'ټوکرۍ ته شاته', printer: 'د چاپګر امستنې' },
  }[language];
  // Search & Selector State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  // Cart / Items in current sale
  const [cart, setCart] = useState<CartItem[]>([]);

  // Customer Information
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  // Financials
  const [discountAmount, setDiscountAmount] = useState<number | ''>(0);
  const [amountPaid, setAmountPaid] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank' | 'Sarafi' | 'Credit'>('Cash');
  const [notes, setNotes] = useState('');

  // Completed Receipt State
  const [completedSale, setCompletedSale] = useState<SaleTransaction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotification, setSuccessNotification] = useState<string | null>(null);
  const [showPrinterSettings, setShowPrinterSettings] = useState(false);
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(true);

  // Sync printer config
  useEffect(() => {
    const config = getStoredPrinterConfig();
    setAutoPrintEnabled(config.autoPrintOnSale);
  }, [showPrinterSettings]);

  // Mobile Active Tab State ('catalog' | 'checkout')
  const [mobileTab, setMobileTab] = useState<'catalog' | 'checkout'>('catalog');

  // Filter products for search dropdown
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products.slice(0, 10);
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.genericName && p.genericName.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q) ||
        (p.batchNumber && p.batchNumber.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  // Handle customer autocomplete suggestion
  const matchingCustomers = useMemo(() => {
    if (!customerName.trim()) return [];
    return customers.filter((c) =>
      c.name.toLowerCase().includes(customerName.toLowerCase())
    ).slice(0, 4);
  }, [customers, customerName]);

  // Add Item to Cart
  const handleAddItemToCart = (stockItem: Product) => {
    if (!validRate) return;
    const convert = (price: number) => roundMoney(price * rate);
    const product = { ...stockItem, purchasePrice: convert(stockItem.purchasePrice), sellPrice: convert(stockItem.sellPrice) };
    if (product.quantity <= 0) {
      setErrorMessage(`"${product.name}" is currently OUT OF STOCK.`);
      return;
    }

    setErrorMessage(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) {
          setErrorMessage(`Cannot add more than available stock (${product.quantity} ${product.unit}).`);
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * item.unitSellPrice - item.discount,
                profit: (item.quantity + 1) * (item.unitSellPrice - item.purchasePrice) - item.discount,
              }
            : item
        );
      } else {
        const itemSellPrice = product.sellPrice;
        const itemProfit = itemSellPrice - product.purchasePrice;
        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            unit: product.unit,
            availableStock: product.quantity,
            purchasePrice: product.purchasePrice,
            unitSellPrice: itemSellPrice,
            quantity: 1,
            discount: 0,
            total: itemSellPrice,
            profit: itemProfit,
          },
        ];
      }
    });

    setSearchQuery('');
    setSelectedProductId('');
  };

  // Update Cart Item Quantity
  const handleUpdateQuantity = (productId: string, newQty: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const cappedQty = Math.max(1, Math.min(newQty, item.availableStock));
            const total = cappedQty * item.unitSellPrice - item.discount;
            const profit = cappedQty * (item.unitSellPrice - item.purchasePrice) - item.discount;
            return {
              ...item,
              quantity: cappedQty,
              total,
              profit,
            };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove Item from Cart
  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Automatic Financial Computations
  const totalSoldPrice = roundMoney(cart.reduce((sum, item) => sum + item.quantity * item.unitSellPrice, 0));
  const totalCost = cart.reduce((sum, item) => sum + item.quantity * item.purchasePrice, 0);
  const numDiscount = typeof discountAmount === 'number' ? discountAmount : 0;
  const netPayable = Math.max(0, roundMoney(totalSoldPrice - numDiscount));

  const numPaid =
    amountPaid === ''
      ? netPayable // default full pay if untouched
      : Number(amountPaid);

  const remainingAmount = Math.max(0, roundMoney(netPayable - numPaid));
  const automaticProfit = netPayable - totalCost;

  // Complete Sale and Checkout
  const handleCompleteSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessNotification(null);

    if (cart.length === 0) {
      setErrorMessage('Your sale cart is empty. Please add at least one medicine item.');
      return;
    }

    if (!customerName.trim()) {
      setErrorMessage('Please enter the customer name for record keeping.');
      return;
    }

    const saleItems = cart.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unit: item.unit,
      purchasePrice: item.purchasePrice,
      sellPrice: item.unitSellPrice,
      total: item.total,
      profit: item.profit,
    }));

    const recorded = await recordSale({
      priceCurrency, exchangeRate: rate,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || '-',
      customerEmail: customerEmail.trim() || undefined,
      items: saleItems,
      totalSoldPrice,
      discountAmount: numDiscount,
      amountPaid: numPaid,
      paymentMethod,
      notes: notes.trim() || undefined,
    });

    if (!recorded) {
      setErrorMessage('The sale was not confirmed. Review current stock and the sales list before trying again.');
      return;
    }
    setCompletedSale(recorded);

    // Auto-Print Receipt if enabled
    const config = getStoredPrinterConfig();
    if (config.autoPrintOnSale) {
      printReceiptUniversal(recorded, currency).catch((e) => console.error('Auto-print error:', e));
      setSuccessNotification(
        `Sale ${recorded.invoiceNumber} completed! Receipt automatically sent to printer.`
      );
    } else {
      setSuccessNotification(
        `Sale ${recorded.invoiceNumber} completed! Customer "${recorded.customerName}" recorded.`
      );
    }

    // Reset Form
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setDiscountAmount(0);
    setAmountPaid('');
    setNotes('');
  };

  // Quick fill customer data from suggestion
  const handleSelectCustomer = (c: typeof customers[0]) => {
    setCustomerName(c.name);
    setCustomerPhone(c.phone);
    if (c.email) setCustomerEmail(c.email);
  };

  const renderQuantity = (item: CartItem) => (
    <div className="cart-quantity">
      <button type="button" aria-label={`${t.posQty} − · ${item.productName}`}
        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <span aria-live="polite">{item.quantity}</span>
      <button type="button" aria-label={`${t.posQty} + · ${item.productName}`}
        disabled={item.quantity >= item.availableStock}
        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );

  const renderRemove = (item: CartItem) => (
    <button type="button" className="cart-remove" onClick={() => handleRemoveFromCart(item.productId)}
      aria-label={`${t.posRemoveFromCart} · ${item.productName}`} title={t.posRemoveFromCart}>
      <Trash2 size={17} aria-hidden="true" />
    </button>
  );

  return (
    <div id="make-sale-container" className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
      <div className="pos-tools">
        <CurrencyField kind="sale" disabled={cart.length > 0} onChange={code => {
          setCurrency(code); setCatalogChoice(null); setRateInput(''); setAmountPaid(''); setDiscountAmount(0);
        }} />
        {/* Printer & Auto-Print Quick Control */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPrinterSettings(true)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs ${
              autoPrintEnabled
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
            title="Printer Connection & Auto-Print Settings"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-600" />
            <span>{viewLabels.printer}</span>

            <Settings2 className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>
        </div>
      </div>

      {/* Alert Messages */}
      {successNotification && (
        <div
          id="sale-success-banner"
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center justify-between shadow-xs animate-in fade-in"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="text-xs font-bold">{successNotification}</span>
          </div>
          {completedSale && (
            <button
              onClick={() => setCompletedSale(completedSale)}
              className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-1"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{t.posViewReceipt || 'View Receipt'}</span>
            </button>
          )}
        </div>
      )}

      {errorMessage && (
        <div
          id="sale-error-banner"
          className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-2.5 shadow-xs animate-in fade-in"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span className="text-xs font-semibold">{errorMessage}</span>
        </div>
      )}

      {/* Mobile Tab Switcher (Visible only on mobile/tablets < lg) */}
      <div className="pos-tabs lg:hidden flex bg-slate-200/80 p-1 rounded-2xl gap-1">
        <button
          type="button"
          onClick={() => setMobileTab('catalog')}
          aria-pressed={mobileTab === 'catalog'}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === 'catalog'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>{viewLabels.catalog}</span>
          {cart.length > 0 && (
            <span className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {cart.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('checkout')}
          aria-pressed={mobileTab === 'checkout'}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === 'checkout'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>{viewLabels.checkout}</span>
          {cart.length > 0 && (
            <span className="text-emerald-700 font-extrabold text-[11px]">
              ({formatMoney(netPayable)})
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Item Search & Cart Items Table (7 cols on lg) */}
        <div className={`lg:col-span-7 space-y-4 ${mobileTab === 'catalog' ? 'block' : 'hidden lg:block'}`}>
          {/* Medicine Selector & Search Card */}
          <div className="module-panel bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="pos-search-input" className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Search className="w-4 h-4 text-emerald-600" />
                <span>{t.posSearchMedicineItem || 'Search & Select Medicine Item'}</span>
              </label>
              <span className="text-[11px] text-slate-500 font-medium">
                {products.length} {t.posAvailableCount || 'products available'}
              </span>
            </div>

            {(catalogCodes.length > 1 || priceCurrency !== currency) && <div className="pos-pricing">
              <CurrencyField kind="catalog" value={priceCurrency} options={catalogCodes} disabled={cart.length > 0}
                onChange={code => { setCatalogChoice(code); setRateInput(''); }} />
              {priceCurrency !== currency && <label className="rate-field" dir="ltr">1 {priceCurrency} =
                <input type="number" min="0" step="any" inputMode="decimal" value={rateInput} disabled={cart.length > 0}
                  onChange={event => setRateInput(event.target.value)} aria-label={priceCurrency + ' → ' + currency} /> {currency}
              </label>}
            </div>}
            {/* Search Input */}
            <div className="relative">
              <input
                id="pos-search-input"
                type="text"
                placeholder={t.posTypeDrugPlaceholder || 'Type drug name (e.g. Augmentin, Panadol), category, or generic formula...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all font-medium"
              />
              <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute start-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Quick Dropdown Select */}
            <div className="flex gap-2 items-center">
              <select
                id="pos-product-dropdown"
                value={selectedProductId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedProductId(id);
                  const prod = products.find((p) => p.id === id);
                  if (prod) handleAddItemToCart(prod);
                }}
                className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none cursor-pointer font-medium"
              >
                <option value="">{t.posDirectChoose || '-- Or Choose Directly from Inventory List --'}</option>
                {products.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    disabled={p.quantity <= 0 || !validRate}
                  >
                    {p.name} ({p.unit}) - {money(p.sellPrice, priceCurrency)} [{p.quantity <= 0 ? (t.posOutOfStock || 'OUT OF STOCK') : `${p.quantity} ${t.inStock || 'in stock'}`}]
                  </option>
                ))}
              </select>
            </div>

            {/* Filtered Search Results Cards (when typing) */}
            {searchQuery.trim() && (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pt-1 border-t border-slate-100">
                {filteredProducts.length === 0 ? (
                  <p className="text-center py-3 text-xs text-slate-400">
                    {t.posNoMatch || 'No medicine found matching'} "{searchQuery}".
                  </p>
                ) : (
                  filteredProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={p.quantity <= 0 || !validRate}
                      onClick={() => handleAddItemToCart(p)}
                      className={`w-full p-2.5 rounded-xl border flex items-center justify-between gap-2 text-start text-xs transition-all ${
                        p.quantity <= 0
                          ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                          : 'cursor-pointer bg-slate-50/80 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
                      }`}
                    >
                      <span>
                        <span className="block font-bold text-slate-900">{p.name}</span>
                        <span className="block text-[10px] text-slate-500">
                          {p.genericName ? `${p.genericName} • ` : ''}
                          {p.category} • {p.manufacturer}
                        </span>
                      </span>
                      <span className="text-end">
                        <span className="block font-bold text-emerald-700">
                          {money(p.sellPrice, priceCurrency)} / {p.unit}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            p.quantity <= 0
                              ? 'bg-red-100 text-red-700'
                              : p.quantity <= p.lowStockThreshold
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {p.quantity <= 0 ? (t.posOutOfStock || 'Out of Stock') : `${p.quantity} ${p.unit} ${t.posAvailable || 'available'}`}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Cart */}
          <div className="module-panel overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-slate-700" />
                <h2 className="font-bold text-sm text-slate-900">
                  {(t.posCartCount || 'Sale Items Cart ({count})').replace('{count}', String(cart.length))}
                </h2>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold"
                >
                  {t.posClearCart || 'Clear Cart'}
                </button>
              )}
            </div>

            <div className="cart-mobile md:hidden">
              {cart.length === 0 ? (
                <p className="cart-empty">
                  <Boxes size={28} aria-hidden="true" />
                  {t.posNoItemsCart}
                  <small>{t.posSearchPickPrompt}</small>
                </p>
              ) : (
                <ul className="mobile-record-list">
                  {cart.map((item) => (
                    <li key={item.productId} className="mobile-record cart-item">
                      <div className="cart-item-heading">
                        <div>
                          <h3>{item.productName}</h3>
                          <p>{formatMoney(item.unitSellPrice)} / {item.unit} · {t.inStock}: {item.availableStock}</p>
                        </div>
                        {renderRemove(item)}
                      </div>
                      <div className="cart-item-footer">
                        {renderQuantity(item)}
                        <div><small>{t.posLineTotal}</small><strong>{formatMoney(item.total)}</strong></div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div tabIndex={0} role="region" aria-label={t.navMakeSale} className="records-scroll hidden md:block overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-2.5">{t.posItem || 'Item'}</th>
                    <th className="px-3 py-2.5">{t.posSoldPriceSubtotal || 'Sold Price'}</th>
                    <th className="px-3 py-2.5 text-center">{t.posQty || 'Qty'}</th>
                    <th className="px-3 py-2.5 text-right">{t.posLineTotal || 'Line Total'}</th>
                    <th className="px-3 py-2.5 text-right">{t.posAction || 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cart.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-slate-400">
                        <Boxes className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        {t.posNoItemsCart || 'No medicines added to sale cart yet.'}
                        <br />
                        <span className="text-[11px] text-slate-400">
                          {t.posSearchPickPrompt || 'Search or pick a medicine above to add.'}
                        </span>
                      </td>
                    </tr>
                  ) : (
                    cart.map((item) => (
                      <tr key={item.productId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900 max-w-[180px]">
                          <div className="truncate">{item.productName}</div>
                          <div className="text-[10px] text-slate-400 font-normal">
                            {t.posUnit || 'Unit'}: {item.unit} ({t.inStock || 'Stock'}: {item.availableStock})
                          </div>
                        </td>
                        <td className="px-3 py-3 font-medium text-slate-700">
                          {formatMoney(item.unitSellPrice)}
                        </td>
                        <td className="px-3 py-3 text-center">
                          {renderQuantity(item)}
                        </td>
                        <td className="px-3 py-3 text-right font-bold text-slate-900">
                          {formatMoney(item.total)}
                        </td>
                        <td className="px-3 py-3 text-right">
                          {renderRemove(item)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Proceed to Checkout Button */}
            {cart.length > 0 && (
              <div className="lg:hidden p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">{t.posNetTotal || 'Total'}:</span>
                  <span className="text-sm font-extrabold text-slate-900">{formatMoney(netPayable)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileTab('checkout')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  <span>{t.posCheckoutHeader || 'Proceed to Billing'}</span>
                  <CreditCard className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Customer Details & Financial Checkout Form (5 cols on lg) */}
        <div className={`module-panel lg:col-span-5 p-4 sm:p-6 space-y-5 ${mobileTab === 'checkout' ? 'block' : 'hidden lg:block'}`}>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="module-section-icon"><CreditCard size={19} aria-hidden="true" /></span>
              <div>
                <h3 className="font-bold text-sm text-slate-900">{t.posCheckoutHeader || 'Customer & Billing Checkout'}</h3>
                <p className="text-[11px] text-slate-500">{t.posCheckoutSub || 'Auto-calculated dues, customer ledger sync & profit'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileTab('catalog')}
              className="form-secondary lg:hidden"
            >
              <ArrowLeft size={16} className={isRtl ? 'rotate-180' : undefined} aria-hidden="true" /> {viewLabels.back}
            </button>
          </div>

          <form onSubmit={handleCompleteSale} className="app-form checkout-form space-y-4">
            {/* Customer Information (Auto syncs with Customers section) */}
            <div className="checkout-section space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" /> {t.posCustomerInfo || 'Customer Information'}
                </span>
                <span className="text-[10px] text-slate-400 font-normal">{t.posAutoAddedToCust || 'Auto-added to Customers'}</span>
              </div>

              {/* Customer Name */}
              <div className="relative">
                <label htmlFor="sale-customer-name-input" className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.posCustomerName || 'Customer Name'} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="sale-customer-name-input" autoComplete="off"
                  type="text"
                  placeholder="e.g. Dr. Ahmad, Karimullah, Haji Gul"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none font-medium"
                  required
                />

                {/* Suggested Existing Customers Popup */}
                {matchingCustomers.length > 0 && customerName && (
                  <div className="checkout-customer-results">
                    <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase">
                      {t.posExistingCustFound || 'Existing Customers Found'}
                    </div>
                    {matchingCustomers.map((c) => (
                      <button type="button"
                        key={c.id}
                        onClick={() => handleSelectCustomer(c)}
                        className="checkout-customer-option"
                      >
                        <span className="font-bold text-slate-800">{c.name}</span>
                        <span className="text-[10px] text-slate-500">
                          {c.phone} {c.pendingMoney > 0 && `(${t.due || 'Due'}: ${formatMoney(c.pendingMoney)})`}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Customer Contact / Phone */}
              <div>
                <label htmlFor="sale-customer-phone-input" className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.posContactPhone || 'Contact / Phone Number'}
                </label>
                <div className="relative">
                  <input
                    id="sale-customer-phone-input"
                    type="tel" autoComplete="tel"
                    placeholder="e.g. +93 70 123 4567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full ps-8 pe-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:border-rose-500 outline-none"
                  />
                  <Phone className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Financial Calculations Box (Live Automatic Formulas) */}
            <div className="checkout-section space-y-3">
              {/* 1. Sold Price Total (Automatic) */}
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">{t.posSubtotalPrice || 'Amount Sold Price (Subtotal):'}</span>
                <span id="field-subtotal-price" className="font-bold text-slate-900 text-sm">
                  {formatMoney(totalSoldPrice)}
                </span>
              </div>

              {/* 2. Discount Amount */}
              <div className="grid grid-cols-2 gap-2 items-center">
                <label htmlFor="sale-discount-input" className="text-xs text-slate-600 font-medium">
                  {t.posDiscount || 'Discount'} ({currency}):
                </label>
                <input
                  id="sale-discount-input" inputMode="decimal" step="0.01"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs text-right bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-rose-500 outline-none font-semibold text-rose-600"
                />
              </div>

              {/* 3. Net Total */}
              <div className="checkout-total flex justify-between items-center gap-2 text-sm font-bold">
                <span>{t.posNetTotal || 'Net Total'}:</span>
                <span className="text-base font-extrabold">{formatMoney(netPayable)}</span>
              </div>

              {/* 4. Amount Paid */}
              <div className="grid grid-cols-2 gap-2 items-center">
                <label htmlFor="sale-amount-paid-input" className="text-xs text-slate-700 font-bold">
                  {t.posAmountPaid || 'Amount Paid'} ({currency}):
                </label>
                <input
                  id="sale-amount-paid-input" inputMode="decimal" max={netPayable}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={String(netPayable)}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs text-right bg-emerald-50/60 border border-emerald-300 rounded-lg focus:bg-white focus:border-emerald-600 outline-none font-extrabold text-emerald-800 text-sm"
                />
              </div>

              {/* 5. Remaining Amount (Automatically calculated) */}
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-xs font-bold text-slate-700 block">
                    {t.posRemainingDue || 'Remaining Due (Credit)'}:
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {remainingAmount > 0 ? (t.posDueDescAdded || 'Will be added to Customer Dues') : (t.posDueDescCleared || 'Zero debt / Fully cleared')}
                  </span>
                </div>
                <div
                  id="field-remaining-amount"
                  className={`text-base font-extrabold ${
                    remainingAmount > 0 ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {formatMoney(remainingAmount)}
                </div>
              </div>

              {/* 6. Profit (Automatically calculated) */}
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <div className="flex items-center gap-1.5 text-emerald-900 text-xs font-bold">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>{t.posProfitAuto || 'Profit (Automatic):'}</span>
                </div>
                <div id="field-automatic-profit" className="text-sm font-extrabold text-emerald-800">
                  {formatMoney(automaticProfit)}
                </div>
              </div>
            </div>

            {/* Payment Method & Prescription Notes */}
            <div className="checkout-section grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sale-payment-method" className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.posPaymentMethod || 'Payment Method'}
                </label>
                <select
                  id="sale-payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none cursor-pointer font-medium"
                >
                  <option value="Cash">{t.posMethodCash || 'Cash'}</option>
                  <option value="Bank">{t.posMethodBank || 'Bank Transfer'}</option>
                  <option value="Sarafi">{t.posMethodSarafi || 'Sarafi Hawala'}</option>
                  <option value="Credit">{t.posMethodCredit || 'Credit Account'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="sale-notes-input" className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t.posPrescriptionNotes || 'Prescription / Notes'}
                </label>
                <input
                  id="sale-notes-input"
                  type="text"
                  placeholder="Doctor Rx / memo"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none"
                />
              </div>
            </div>

            <div className="app-form-actions checkout-actions">
              <button
                type="submit"
                id="btn-complete-sale"
                disabled={cart.length === 0}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.posCompleteSaleBtn || 'Complete Sale & Generate Receipt'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      {completedSale && (
        <ReceiptModal
          sale={completedSale}
          onClose={() => setCompletedSale(null)}
        />
      )}

      {/* Printer Configuration & Connection Modal */}
      <PrinterSettingsModal
        isOpen={showPrinterSettings}
        onClose={() => setShowPrinterSettings(false)}
      />
    </div>
  );
};
