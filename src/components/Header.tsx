import React, { useState } from 'react';
import {
  Bell,
  ShoppingCart,
  PlusCircle,
  AlertTriangle,
  Clock,
  Languages,
  LogOut,
  ChevronDown,
  Menu,
  Pill,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Language, PageId } from '../types';

interface HeaderProps {
  onSearchGlobal?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = () => {
  const {
    currentPage,
    setCurrentPage,
    isMobileMenuOpen,
    toggleMobileMenu,
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
    products,
    customers,
    suppliers,
    currentUser,
    logout,
    isRtl,
  } = usePharmacy();
  const [showAlerts, setShowAlerts] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Compute Alerts
  const lowStockItems = products.filter((p) => p.quantity <= p.lowStockThreshold);
  const todayStr = new Date().toISOString().split('T')[0];
  const ninetyDaysLater = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const expiringSoonItems = products.filter(
    (p) => p.expirationDate && p.expirationDate <= ninetyDaysLater && p.expirationDate >= todayStr
  );
  const expiredItems = products.filter((p) => p.expirationDate && p.expirationDate < todayStr);

  const pendingCustomerDues = customers.filter((c) => c.pendingMoney > 0).length;
  const pendingSupplierDues = suppliers.filter((s) => s.balanceOwed > 0).length;
  const totalAlerts = lowStockItems.length + expiringSoonItems.length + expiredItems.length;

  const pageTitles: Record<PageId, { title: string; subtitle: string }> = {
    dashboard: {
      title: t.dashTitle,
      subtitle: t.dashSubtitle,
    },
    'add-product': {
      title: t.addProductTitle,
      subtitle: t.addProductSubtitle,
    },
    'make-sale': {
      title: t.posTitle,
      subtitle: t.posSubtitle,
    },
    inventory: {
      title: t.inventoryTitle,
      subtitle: t.inventorySubtitle,
    },
    customers: {
      title: t.customersTitle,
      subtitle: t.customersSubtitle,
    },
    suppliers: {
      title: t.suppliersTitle,
      subtitle: t.suppliersSubtitle,
    },
    accounts: {
      title: t.accountsTitle,
      subtitle: t.accountsSubtitle,
    },
    expenses: {
      title: t.expensesTitle,
      subtitle: t.expensesSubtitle,
    },
    'sarafi-bank': {
      title: t.sarafiTitle,
      subtitle: t.sarafiSubtitle,
    },
  };

  const currentInfo = pageTitles[currentPage] || {
    title: t.dashTitle,
    subtitle: t.dashSubtitle,
  };

  const languagesList: { code: Language; label: string }[] = [
    { code: 'da', label: 'دری' },
    { code: 'ps', label: 'پښتو' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <header
      id="main-header"
      className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-3 sm:py-4 sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 shadow-xs transition-colors"
    >
      {/* Left: Mobile Menu Toggle + Title & Subtitle */}
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        {/* Mobile Hamburger Toggle */}
        <button
          id="mobile-menu-toggle-btn"
          type="button"
          onClick={toggleMobileMenu}
          className="md:hidden p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors relative shrink-0 cursor-pointer"
          title="Toggle Navigation Menu"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
          {(lowStockItems.length > 0 || pendingCustomerDues > 0) && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
          )}
        </button>

        {/* Brand/Page Title */}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 id="page-heading-title" className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {currentInfo.title}
            </h2>
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5 truncate hidden xs:block">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Language Selector Switcher */}
        <div id="language-switcher-group" className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-0.5 sm:p-1 border border-slate-200 dark:border-slate-700 text-xs">
          {languagesList.map((langItem) => (
            <button
              key={langItem.code}
              id={`language-btn-${langItem.code}`}
              onClick={() => setLanguage(langItem.code)}
              className={`px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                language === langItem.code
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
              }`}
            >
              {langItem.label}
            </button>
          ))}
        </div>

        {/* Currency Switcher (compact on mobile) */}
        <div id="currency-switcher-group" className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700 text-xs">
          {(['AFN', 'USD', 'PKR'] as const).map((curr) => (
            <button
              key={curr}
              id={`currency-btn-${curr}`}
              onClick={() => setCurrency(curr)}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                currency === curr
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-600 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {curr}
            </button>
          ))}
        </div>

        {/* Quick Action: New Sale */}
        <button
          id="header-quick-sale-btn"
          onClick={() => setCurrentPage('make-sale')}
          className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          title={t.quickSale}
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="hidden sm:inline">{t.quickSale}</span>
        </button>

        {/* Quick Action: Add Item (visible on larger screens) */}
        <button
          id="header-quick-add-btn"
          onClick={() => setCurrentPage('add-product')}
          className="hidden md:flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t.addProduct}</span>
        </button>

        {/* Alerts Dropdown Button */}
        <div className="relative">
          <button
            id="header-alerts-toggle-btn"
            onClick={() => {
              setShowAlerts(!showAlerts);
              setShowUserMenu(false);
            }}
            className="p-1.5 sm:p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors relative border border-slate-200 dark:border-slate-700 cursor-pointer"
            title={t.notifications}
          >
            <Bell className="w-4 h-4" />
            {totalAlerts > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 bg-rose-600 text-white text-[9px] sm:text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-xs">
                {totalAlerts}
              </span>
            )}
          </button>

          {/* Alerts Popup Menu (Mobile Bounded) */}
          {showAlerts && (
            <div
              id="alerts-dropdown-menu"
              className={`absolute mt-2 w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2 ${
                isRtl ? 'left-0 sm:left-0' : 'right-0 sm:right-0'
              }`}
            >
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">{t.notifications}</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium">
                  {totalAlerts} {t.warnings}
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {totalAlerts === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">
                    {t.noAlerts}
                  </div>
                ) : (
                  <>
                    {lowStockItems.map((item) => (
                      <div
                        key={`low-${item.id}`}
                        onClick={() => {
                          setShowAlerts(false);
                          setCurrentPage('inventory');
                        }}
                        className="p-3 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer flex items-start gap-2.5 text-xs transition-colors"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">{item.name}</div>
                          <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate">
                            {t.lowStockAlertMsg} <strong className="text-amber-700 dark:text-amber-300 font-bold">{item.quantity} {item.unit}</strong> (Min: {item.lowStockThreshold})
                          </div>
                        </div>
                      </div>
                    ))}

                    {expiringSoonItems.map((item) => (
                      <div
                        key={`exp-${item.id}`}
                        onClick={() => {
                          setShowAlerts(false);
                          setCurrentPage('inventory');
                        }}
                        className="p-3 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer flex items-start gap-2.5 text-xs transition-colors"
                      >
                        <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">{item.name}</div>
                          <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate">
                            {t.expiringSoonAlertMsg} <strong className="text-rose-700 dark:text-rose-300">{item.expirationDate}</strong> ({item.quantity} {item.unit})
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-center">
                <button
                  onClick={() => {
                    setShowAlerts(false);
                    setCurrentPage('inventory');
                  }}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  {t.viewAllInventory}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Sign Out */}
        {currentUser && (
          <div className="relative">
            <button
              id="header-user-menu-btn"
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowAlerts(false);
              }}
              className="flex items-center gap-1.5 sm:gap-2 p-1 sm:pl-2 sm:pr-2.5 sm:py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <img
                src={
                  currentUser.avatarUrl ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={currentUser.name}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-300 dark:ring-slate-700"
              />
              <div className="text-left hidden lg:block">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {currentUser.email}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5 hidden sm:block" />
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div
                id="user-profile-dropdown"
                className={`absolute mt-2 w-64 max-w-[calc(100vw-24px)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2 ${
                  isRtl ? 'left-0 sm:left-0' : 'right-0 sm:right-0'
                }`}
              >
                {/* Active User Header */}
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 bg-slate-50/70 dark:bg-slate-800/70">
                  <img
                    src={
                      currentUser.avatarUrl ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                    }
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-300 dark:ring-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {currentUser.email}
                    </div>
                  </div>
                </div>

                {/* Logout Action */}
                <div className="p-2">
                  <button
                    id="header-logout-btn"
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.authLogout || 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );

};
