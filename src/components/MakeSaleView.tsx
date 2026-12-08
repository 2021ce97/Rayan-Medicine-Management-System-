import { catalogLabel, displayDate } from '../translations/format';
import { currencies, currencyOf, money, roundMoney } from '../utils/money';
import { allocateStock, availablePacking, groupMedicineLots, stockDate, type MedicineLots } from '../utils/stockLots';
import { packingOptions, stockUnit } from '../utils/packaging';
import type { Currency } from '../types';
import { CurrencyField } from './CurrencyField';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ShoppingCart,
  Search,
  ChevronDown,
  Trash2,
  User,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Printer,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { CartItem, Product, SaleTransaction } from '../types';
import { ReceiptModal } from './ReceiptModal';
import { RecentSales } from './RecentSales';
import { PrinterSettingsModal } from './PrinterSettingsModal';
import { printReceiptUniversal, getStoredPrinterConfig } from '../utils/printerService';

const searchText = (value: string) => value.trim().normalize('NFKC').toLowerCase()
  .replace(/ي/g, 'ی').replace(/ك/g, 'ک');

const unreservedLots = (medicine: MedicineLots, reserved: Map<string, number>) =>
  medicine.sellableLots.map(product => ({ ...product, quantity: product.quantity - (reserved.get(product.id) ?? 0) }));

export const MakeSaleView: React.FC = () => {
  const {
    products: stock,
    customers,
    recordSale,
    formatMoney,
    currency, setCurrency, language, sync,
    t,
  } = usePharmacy();

  const [catalogChoice, setCatalogChoice] = useState<Currency | null>(null);
  const [rateInput, setRateInput] = useState('');
  const catalogCodes = currencies.filter(code => stock.some(p => currencyOf(p) === code));
  const priceCurrency = catalogChoice ?? (catalogCodes.includes(currency) ? currency : catalogCodes[0]) ?? currency;
  const rate = priceCurrency === currency ? 1 : Number(rateInput);
  const validRate = Number.isFinite(rate) && rate > 0;
  const today = stockDate();
  const medicines = useMemo(() => groupMedicineLots(stock.filter(product => currencyOf(product) === priceCurrency), today),
    [stock, priceCurrency, today]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState<string>();
  const searchInput = useRef<HTMLInputElement>(null);

  // Cart / Items in current sale
  const [cartItems, setCart] = useState<CartItem[]>([]);
  const reserved = new Map<string, number>();
  const cart = cartItems.map(item => {
    const medicine = medicines.get(item.medicineKey);
    const lots = medicine ? unreservedLots(medicine, reserved) : [];
    const options = medicine ? packingOptions(medicine.product).map(option => ({
      ...option, available: availablePacking(lots, option.factor),
    })) : [];
    const selected = options.find(option => option.unit === item.unit);
    const allocations = selected ? allocateStock(lots, item.quantity, selected.factor) : [];
    let cost = 0;
    for (const { product, quantity } of allocations) {
      const stockQuantity = quantity * (selected?.factor ?? 1);
      reserved.set(product.id, (reserved.get(product.id) ?? 0) + stockQuantity);
      cost += product.purchasePrice * rate * stockQuantity;
    }
    return { ...item, allocations, cost, options, availableStock: selected?.available ?? 0 };
  });

  // Customer Information
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerSearchOpen, setCustomerSearchOpen] = useState(false);

  // Financials
  const [discountAmount, setDiscountAmount] = useState<number | ''>(0);
  const [amountPaid, setAmountPaid] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank' | 'Sarafi' | 'Credit'>('Cash');
  const [notes, setNotes] = useState('');

  // Completed Receipt State
  const [completedSaleId, setCompletedSaleId] = useState<string | null>(null);
  const completedSale = sync.records.sales.find(sale => sale.id === completedSaleId);
  const [receiptSale, setReceiptSale] = useState<SaleTransaction | null>(null);
  const receiptTrigger = useRef<HTMLButtonElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotification, setSuccessNotification] = useState<string | null>(null);
  const [showPrinterSettings, setShowPrinterSettings] = useState(false);

  // Filter products for search dropdown
  const filteredMedicines = useMemo(() => {
    const q = searchText(searchQuery);
    const groups = [...medicines.values()];
    if (!q) return groups;
    return groups.filter(group => group.lots.some(product =>
      [product.name, product.genericName, product.category, product.batchNumber].some(value => value && searchText(value).includes(q))));
  }, [medicines, searchQuery]);

  const getAddOption = (medicine: MedicineLots, different = false) => {
    if (!validRate) return;
    const lots = unreservedLots(medicine, reserved);
    const options = packingOptions(medicine.product);
    const preferred = options.find(option => option.unit === medicine.product.unit);
    const ordered = preferred ? [preferred, ...options.filter(option => option !== preferred)] : options;
    const lines = cart.filter(item => item.medicineKey === medicine.key);
    const option = ordered.find(entry => availablePacking(lots, entry.factor) > 0 &&
      (!different || !lines.some(line => line.unit === entry.unit)));
    if (!option) return;
    const lastLine = lines.at(-1);
    return {
      ...option, next: allocateStock(lots, 1, option.factor)[0]?.product,
      line: lastLine?.unit === option.unit ? lastLine : undefined,
    };
  };
  const canAddMedicine = (medicine: MedicineLots) => Boolean(getAddOption(medicine));
  const activeProduct = searchOpen ? filteredMedicines.find(medicine =>
    medicine.product.id === activeProductId && canAddMedicine(medicine))?.product : undefined;

  useEffect(() => {
    if (activeProduct) document.getElementById(`sale-product-${activeProduct.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [activeProduct]);

  // Handle customer autocomplete suggestion
  const matchingCustomers = useMemo(() => {
    if (!customerName.trim()) return [];
    return customers.filter((c) =>
      c.name.toLowerCase().includes(customerName.toLowerCase())
    ).slice(0, 4);
  }, [customers, customerName]);

  const handleAddItemToCart = (medicine: MedicineLots, different = false) => {
    const option = getAddOption(medicine, different);
    if (!option) {
      setErrorMessage(t.stockLimitError);
      return;
    }
    const existing = option.line;
    const id = existing?.id ?? crypto.randomUUID();
    setErrorMessage(null);
    setCart(previous => existing
      ? previous.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...previous, {
          id, medicineKey: medicine.key, productName: medicine.product.name, unit: option.unit,
          unitSellPrice: '', quantity: 1,
        }]);
    setSearchQuery('');
    if (!different) searchInput.current?.focus();
    setSearchOpen(false);
    setActiveProductId(undefined);
  };

  const handleUpdateQuantity = (item: CartItem, newQty: number, availableStock: number) => {
    setCart(previous => previous.map(row => row.id === item.id
      ? { ...row, quantity: Math.max(0, Math.min(Math.trunc(newQty), availableStock)) }
      : row));
  };

  const validSellingPrice = (price: CartItem['unitSellPrice']) =>
    typeof price === 'number' && Number.isFinite(price) && price >= 0.01 && price === roundMoney(price);
  const missingPrices = cart.some(item => !validSellingPrice(item.unitSellPrice));
  const lineTotal = (item: CartItem) => roundMoney(item.quantity * Number(item.unitSellPrice));

  // Remove Item from Cart
  const handleRemoveFromCart = (key: string) => {
    setCart(previous => previous.filter(item => item.id !== key));
  };

  // Automatic Financial Computations
  const totalSoldPrice = roundMoney(cart.reduce((sum, item) => sum + lineTotal(item), 0));
  const totalCost = cart.reduce((sum, item) => sum + item.cost, 0);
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
      setErrorMessage(t.cartEmptyError);
      return;
    }

    if (missingPrices) {
      setErrorMessage(t.salePriceRequired);
      return;
    }

    if (cart.some(item => item.quantity > item.availableStock || item.quantity <= 0)) {
      setErrorMessage(t.stockLimitError);
      return;
    }
    const saleItems = cart.map((item) => ({
      medicineKey: item.medicineKey,
      quantity: item.quantity,
      unit: item.unit,
      sellPrice: Number(item.unitSellPrice),
      allocations: item.allocations.map(({ product, quantity }) => ({ productId: product.id, quantity })),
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
      setErrorMessage(t.saleUnconfirmed);
      return;
    }
    setCompletedSaleId(recorded.id);
    receiptTrigger.current = null;
    setReceiptSale(recorded);

    // Auto-Print Receipt if enabled
    const config = getStoredPrinterConfig();
    if (config.autoPrintOnSale) {
      void printReceiptUniversal(recorded, currency, undefined, language, sync.records.shopDetails).then(result => {
        if (!result.success) setErrorMessage(t.autoPrintError);
      }).catch(() => setErrorMessage(t.autoPrintError));
    }
    setSuccessNotification(t.saleSaved.replace('{invoice}', recorded.invoiceNumber));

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
    setCustomerEmail(c.email ?? '');
    setCustomerSearchOpen(false);
  };

  const renderSalePrice = (item: CartItem) => (
    <label className="sale-price-input">
      <span>{t.salePriceLabel}</span>
      <input type="number" inputMode="decimal" min="0.01" step="0.01" required
        aria-label={t.saleUnitPrice + ' (' + currency + ') · ' + item.productName + ' · ' + catalogLabel(item.unit, language)}
        aria-invalid={item.unitSellPrice !== '' && !validSellingPrice(item.unitSellPrice)}
        value={item.unitSellPrice}
        onInvalid={() => setErrorMessage(t.salePriceRequired)}
        onChange={event => {
          const price = event.target.value === '' ? '' : event.target.valueAsNumber;
          setErrorMessage(null);
          setCart(previous => previous.map(row => row.id === item.id ? { ...row, unitSellPrice: price } : row));
        }} />
    </label>
  );

  const renderRemove = (item: CartItem) => (
    <button type="button" className="cart-remove" onClick={() => handleRemoveFromCart(item.id)}
      aria-label={`${t.posRemoveFromCart} · ${item.productName}`} title={t.posRemoveFromCart}>
      <Trash2 size={17} aria-hidden="true" />
    </button>
  );

  const renderLot = (product: Product) => (
    <>
      {product.batchNumber ? <>{t.invColBatch} <bdi>{product.batchNumber}</bdi></> : t.saleUnknownBatch}
      {' · '}
      {product.expirationDate ? <>{t.invColExpiry} <bdi>{displayDate(product.expirationDate, language)}</bdi></> : t.saleNoExpiry}
    </>
  );

  const openReceipt = (sale: SaleTransaction, trigger: HTMLButtonElement) => {
    receiptTrigger.current = trigger;
    setReceiptSale(sale);
  };

  return (
    <div id="make-sale-container" className="space-y-3">
      {successNotification && completedSale && (
        <div id="sale-success-banner" role="status" className="sale-notice">
          <span><CheckCircle2 size={17} aria-hidden="true" />{successNotification}</span>
          <button type="button" onClick={event => openReceipt(completedSale, event.currentTarget)}>
            <Receipt size={16} aria-hidden="true" />{t.posViewReceipt}
          </button>
        </div>
      )}

      <form className="sale-form" aria-labelledby="sale-form-title" onSubmit={handleCompleteSale}>
        <header className="sale-form-header">
          <h2 id="sale-form-title"><ShoppingCart size={21} aria-hidden="true" />{t.saleNew}</h2>
          <button type="button" className="sale-printer" onClick={() => setShowPrinterSettings(true)}
            aria-label={t.printerTitle} title={t.printerTitle}>
            <Printer size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="sale-form-body">
          <section className="sale-stage sale-catalog" aria-labelledby="sale-search-label">
            <label id="sale-search-label" htmlFor="pos-search-input" className="sale-stage-heading">{t.saleSearchLabel}</label>
            <div className="sale-picker" onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setSearchOpen(false);
                setActiveProductId(undefined);
              }
            }}>
              <div className="sale-search-control">
                <Search size={17} aria-hidden="true" />
                <input ref={searchInput} id="pos-search-input" type="text" role="combobox"
                  aria-autocomplete="list" aria-expanded={searchOpen} aria-controls="sale-product-results"
                  aria-activedescendant={activeProduct ? 'sale-product-' + activeProduct.id : undefined}
                  autoComplete="off" spellCheck={false} placeholder={t.saleSearchPlaceholder} value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onClick={() => setSearchOpen(true)}
                  onChange={event => {
                    setSearchQuery(event.target.value);
                    setSearchOpen(true);
                    setActiveProductId(undefined);
                  }}
                  onKeyDown={event => {
                    if (event.nativeEvent.isComposing) return;
                    switch (event.key) {
                      case 'ArrowDown':
                      case 'ArrowUp': {
                        event.preventDefault();
                        setSearchOpen(true);
                        const selectable = filteredMedicines.filter(canAddMedicine);
                        const index = selectable.findIndex(medicine => medicine.product.id === activeProduct?.id);
                        const next = event.key === 'ArrowDown'
                          ? Math.min(index + 1, selectable.length - 1)
                          : index < 0 ? selectable.length - 1 : Math.max(index - 1, 0);
                        setActiveProductId(selectable[next]?.product.id);
                        break;
                      }
                      case 'Enter': {
                        event.preventDefault();
                        if (searchOpen) {
                          const medicine = filteredMedicines.find(group => group.product.id === activeProduct?.id)
                            ?? filteredMedicines.find(canAddMedicine);
                          if (medicine) handleAddItemToCart(medicine);
                        } else {
                          setSearchOpen(true);
                        }
                        break;
                      }
                      case 'Escape':
                        setSearchOpen(false);
                        setActiveProductId(undefined);
                        break;
                    }
                  }} />
                <button type="button" tabIndex={-1} aria-label={t.saleSearchLabel} aria-expanded={searchOpen}
                  aria-controls="sale-product-results" onMouseDown={event => event.preventDefault()} onClick={() => {
                    searchInput.current?.focus();
                    setSearchOpen(!searchOpen);
                    setActiveProductId(undefined);
                  }}>
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="sale-search-results" hidden={!searchOpen}>
                <ul id="sale-product-results" role="listbox" aria-labelledby="sale-search-label">
                  {searchOpen && filteredMedicines.map(medicine => {
                    const { product } = medicine;
                    const option = getAddOption(medicine);
                    const available = Boolean(option);
                    const nextLot = option?.next;
                    return (
                      <li key={product.id} id={'sale-product-' + product.id} role="option"
                        aria-selected={activeProduct?.id === product.id} aria-disabled={!available}
                        onPointerDown={event => event.preventDefault()}
                        onClick={() => { if (available) handleAddItemToCart(medicine); }}>
                        <span><strong>{product.name}</strong>
                          {nextLot && <small className="sale-earliest-batch">{t.saleFirstBatch} {renderLot(nextLot)}</small>}
                        </span>
                        <span className="sale-result-stock">{medicine.available > 0
                          ? medicine.available + ' ' + catalogLabel(stockUnit(product), language) : t.saleNoAvailableBatch}</span>
                      </li>
                    );
                  })}
                </ul>
                {filteredMedicines.length === 0 && <p role="status">{t.saleNoResults}</p>}
              </div>
            </div>
            {!validRate && <p className="sale-rate-notice" role="status">{t.saleRateNeeded}</p>}

            {cart.length > 0 && (
              <ul className="sale-items" aria-label={t.saleSelectedItems}>
                {cart.map(item => {
                  const medicine = medicines.get(item.medicineKey);
                  const addUnit = medicine && cart.find(line => line.medicineKey === item.medicineKey)?.id === item.id &&
                    getAddOption(medicine, true);
                  return (
                  <li key={item.id} className="sale-item" data-packing={item.options.length > 1}>
                    <div className="sale-item-name">
                      <strong>{item.productName}</strong>
                      <small>{t.stockAverageUnitCost} <bdi>{item.quantity > 0 ? formatMoney(item.cost / item.quantity) : '—'}</bdi> · {item.availableStock} {t.inStock}</small>
                      {item.allocations.length > 0 && (
                        <ul className="sale-item-batches" aria-label={t.saleBatchAllocations}>
                          {item.allocations.map(({ product, quantity }) => (
                            <li key={product.id}><bdi>{quantity} {catalogLabel(item.unit, language)}</bdi> · {renderLot(product)}</li>
                          ))}
                        </ul>
                      )}
                      {addUnit && <button type="button" className="sale-add-unit" onClick={() => handleAddItemToCart(medicine, true)}>
                        {t.packingAddSaleUnit}
                      </button>}
                    </div>
                    {item.options.length > 1 && (
                      <label className="sale-item-unit">
                        <span>{t.packingSaleUnit}</span>
                        <select value={item.unit} aria-label={t.packingSaleUnit + ' · ' + item.productName}
                          onChange={event => {
                            const option = item.options.find(entry => entry.unit === event.target.value);
                            if (!option) return;
                            setCart(previous => previous.map(row => row.id === item.id
                              ? { ...row, unit: option.unit, quantity: Math.min(row.quantity, option.available) || 1, unitSellPrice: '' }
                              : row));
                          }}>
                          {item.options.map(option => <option key={option.unit} value={option.unit} disabled={option.available === 0}>
                            {catalogLabel(option.unit, language)}
                          </option>)}
                        </select>
                      </label>
                    )}
                    <label className="sale-item-qty">
                      <span>{t.posQty}</span>
                      <input type="number" inputMode="numeric" min="1" max={item.availableStock} step="1"
                        required value={item.quantity || ''} aria-label={t.posQty + ' · ' + item.productName}
                        onFocus={event => event.currentTarget.select()}
                        onBlur={() => { if (item.quantity === 0) handleUpdateQuantity(item, 1, item.availableStock); }}
                        onChange={event => handleUpdateQuantity(item, event.target.value === '' ? 0 : event.target.valueAsNumber, item.availableStock)} />
                    </label>
                    {renderSalePrice(item)}
                    <div className="sale-item-total">
                      <span>{t.posLineTotal}</span>
                      <strong><bdi>{validSellingPrice(item.unitSellPrice) ? formatMoney(lineTotal(item)) : '—'}</bdi></strong>
                    </div>
                    {renderRemove(item)}
                  </li>
                  );
                })}
              </ul>
            )}
          </section>

          <fieldset className="sale-stage sale-payment">
            <legend className="sale-stage-heading"><CreditCard size={16} aria-hidden="true" />{t.salePaymentLabel}</legend>
            <div className="sale-fields">
              <div className="sale-total-field">
                <span>{t.posNetTotal} ({currency})</span>
                <output><bdi>{missingPrices ? '—' : formatMoney(netPayable)}</bdi></output>
              </div>
              <label htmlFor="sale-amount-paid-input">
                <span>{t.posAmountPaid} ({currency})</span>
                <input id="sale-amount-paid-input" type="number" inputMode="decimal" min="0" max={netPayable} step="0.01"
                  placeholder={missingPrices ? '—' : String(netPayable)} value={amountPaid}
                  onChange={event => setAmountPaid(event.target.value === '' ? '' : event.target.valueAsNumber)} />
              </label>
            </div>
          </fieldset>

          <fieldset className="sale-stage sale-customer">
            <legend className="sale-stage-heading"><User size={16} aria-hidden="true" />{t.saleCustomerLabel}</legend>
            <div className="sale-fields">
              <div className="sale-customer-picker" onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCustomerSearchOpen(false);
              }}>
                <label htmlFor="sale-customer-name-input">
                  <span>{t.posCustomerName} ({t.customerOptional})</span>
                  <input id="sale-customer-name-input" type="text" autoComplete="off" placeholder={t.walkInLabel}
                    value={customerName} onFocus={() => setCustomerSearchOpen(true)}
                    onChange={event => {
                      setCustomerName(event.target.value);
                      setCustomerEmail('');
                      setCustomerSearchOpen(true);
                    }} />
                </label>
                {customerSearchOpen && matchingCustomers.length > 0 && (
                  <div className="checkout-customer-results">
                    {matchingCustomers.map(customer => (
                      <button type="button" key={customer.id} onClick={() => handleSelectCustomer(customer)}
                        className="checkout-customer-option">
                        <strong>{customer.name}</strong>
                        <small>{customer.phone}</small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <label htmlFor="sale-customer-phone-input">
                <span>{t.posCustomerPhone}</span>
                <input id="sale-customer-phone-input" type="tel" autoComplete="tel" value={customerPhone}
                  onChange={event => setCustomerPhone(event.target.value)} />
              </label>
            </div>
          </fieldset>

          <details className="sale-options" onInvalidCapture={event => { event.currentTarget.open = true; }}>
            <summary>{t.saleMoreOptions}</summary>
            <div className="sale-fields">
              <CurrencyField kind="sale" disabled={cart.length > 0} onChange={code => {
                setCurrency(code); setCatalogChoice(null); setRateInput(''); setAmountPaid(''); setDiscountAmount(0);
              }} />
              {(catalogCodes.length > 1 || priceCurrency !== currency) && (
                <CurrencyField kind="catalog" value={priceCurrency} options={catalogCodes} disabled={cart.length > 0}
                  onChange={code => { setCatalogChoice(code); setRateInput(''); }} />
              )}
              {priceCurrency !== currency && (
                <label htmlFor="sale-rate-input">
                  <span>{priceCurrency} → {currency}</span>
                  <input id="sale-rate-input" type="number" min="0" step="any" inputMode="decimal"
                    value={rateInput} disabled={cart.length > 0} onChange={event => setRateInput(event.target.value)} />
                </label>
              )}
              <label htmlFor="sale-discount-input">
                <span>{t.posDiscount} ({currency})</span>
                <input id="sale-discount-input" type="number" inputMode="decimal" min="0" step="0.01" value={discountAmount}
                  onChange={event => setDiscountAmount(event.target.value === '' ? '' : event.target.valueAsNumber)} />
              </label>
              <label htmlFor="sale-payment-method">
                <span>{t.posPaymentMethod}</span>
                <select id="sale-payment-method" value={paymentMethod}
                  onChange={event => setPaymentMethod(event.target.value as typeof paymentMethod)}>
                  <option value="Cash">{t.posMethodCash}</option>
                  <option value="Bank">{t.posMethodBank}</option>
                  <option value="Sarafi">{t.posMethodSarafi}</option>
                  <option value="Credit">{t.posMethodCredit}</option>
                </select>
              </label>
              <label htmlFor="sale-notes-input">
                <span>{t.posPrescriptionNotes}</span>
                <input id="sale-notes-input" type="text" value={notes} onChange={event => setNotes(event.target.value)} />
              </label>
              <div className="sale-total-field">
                <span>{t.posProfitAuto}</span>
                <output id="field-automatic-profit"><bdi>{missingPrices ? '—' : formatMoney(automaticProfit)}</bdi></output>
              </div>
            </div>
          </details>

          {errorMessage && <p id="sale-error-banner" role="alert"><AlertCircle size={17} aria-hidden="true" />{errorMessage}</p>}
        </div>

        <footer className="sale-form-footer">
          <div>
            <span>{t.posRemainingDue}</span>
            <strong id="field-remaining-amount"><bdi>{missingPrices ? '—' : formatMoney(remainingAmount)}</bdi></strong>
          </div>
          <button type="submit" id="btn-complete-sale" disabled={cart.length === 0 || sync.saving}>
            <CheckCircle2 size={17} aria-hidden="true" />{t.saleSave}
          </button>
        </footer>
      </form>

      <RecentSales onOpenReceipt={openReceipt} />
      {receiptSale && <ReceiptModal sale={receiptSale} onClose={() => {
        setReceiptSale(null);
        receiptTrigger.current?.focus();
      }} />}
      <PrinterSettingsModal isOpen={showPrinterSettings} onClose={() => setShowPrinterSettings(false)} />
    </div>
  );
};
