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
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
    products,
    currentUser,
    logout,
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
    { code: 'en', label: 'English' },
  ];

  return (
    <header
      id="main-header"
      className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 shadow-xs"
    >
      {/* Title & Subtitle */}
      <div>
        <h2 id="page-heading-title" className="text-xl font-bold text-slate-900 tracking-tight">
          {currentInfo.title}
        </h2>
        <p className="text-xs text-slate-500 font-normal mt-0.5">{currentInfo.subtitle}</p>
      </div>

      {/* Right Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Language Selector Switcher */}
        <div id="language-switcher-group" className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200 text-xs">
          <span className="px-2 text-slate-500 font-medium flex items-center gap-1">
            <Languages className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.language}:</span>
          </span>
          {languagesList.map((langItem) => (
            <button
              key={langItem.code}
              id={`language-btn-${langItem.code}`}
              onClick={() => setLanguage(langItem.code)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                language === langItem.code
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {langItem.label}
            </button>
          ))}
        </div>

        {/* Currency Switcher */}
        <div id="currency-switcher-group" className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200 text-xs">
          <span className="px-2 text-slate-500 font-medium hidden sm:inline">{t.currency}:</span>
          {(['AFN', 'USD', 'PKR', 'EUR'] as const).map((curr) => (
            <button
              key={curr}
              id={`currency-btn-${curr}`}
              onClick={() => setCurrency(curr)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                currency === curr
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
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
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>{t.quickSale}</span>
        </button>

        {/* Quick Action: Add Item */}
        <button
          id="header-quick-add-btn"
          onClick={() => setCurrentPage('add-product')}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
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
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors relative border border-slate-200"
            title={t.notifications}
          >
            <Bell className="w-4 h-4" />
            {totalAlerts > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                {totalAlerts}
              </span>
            )}
          </button>

          {/* Alerts Popup Menu */}
          {showAlerts && (
            <div
              id="alerts-dropdown-menu"
              className="absolute end-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
            >
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{t.notifications}</span>
                <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">
                  {totalAlerts} {t.warnings}
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {totalAlerts === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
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
                        className="p-3 hover:bg-amber-50 cursor-pointer flex items-start gap-2.5 text-xs transition-colors"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-slate-500 text-[11px]">
                            {t.lowStockAlertMsg} <strong className="text-amber-700 font-bold">{item.quantity} {item.unit}</strong> (Min: {item.lowStockThreshold})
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
                        className="p-3 hover:bg-rose-50 cursor-pointer flex items-start gap-2.5 text-xs transition-colors"
                      >
                        <Clock className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-slate-500 text-[11px]">
                            {t.expiringSoonAlertMsg} <strong className="text-rose-700">{item.expirationDate}</strong> ({item.quantity} {item.unit})
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
                <button
                  onClick={() => {
                    setShowAlerts(false);
                    setCurrentPage('inventory');
                  }}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700"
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
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
            >
              <img
                src={
                  currentUser.avatarUrl ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={currentUser.name}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-300"
              />
              <div className="text-left hidden md:block">
                <div className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {currentUser.email}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div
                id="user-profile-dropdown"
                className="absolute end-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
              >
                {/* Active User Header */}
                <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
                  <img
                    src={
                      currentUser.avatarUrl ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                    }
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-300"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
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
                    className="w-full px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
