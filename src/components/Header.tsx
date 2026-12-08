import { catalogLabel, displayDate } from '../translations/format';
import { FormDialog } from './FormDialog';
import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  Clock,

  LogOut,
  CircleHelp, Globe, MessageCircle,
  House, SlidersHorizontal,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { RmsBrand } from './RmsBrand';
import { ShopDetailsDialog } from './ShopDetailsDialog';
import { Language } from '../types';
import { moduleTiles } from './workspaceModules';
import { workspaceCopy } from './WorkspaceHome';

interface HeaderProps {
  onSearchGlobal?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = () => {
  const {
    currentPage,
    setCurrentPage,
    language,
    setLanguage,
    t,
    products,
    logout,
    isRtl,
  } = usePharmacy();
  const [showAlerts, setShowAlerts] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showShopDetails, setShowShopDetails] = useState(false);

  const copy = {
    en: { title: 'About & Support', by: 'Developed by', web: 'Company website', chat: 'Technical support on WhatsApp', settings: 'Data settings' },
    da: { title: 'درباره و پشتیبانی', by: 'توسعه‌دهنده', web: 'وب‌سایت شرکت', chat: 'پشتیبانی تخنیکی در واتساپ', settings: 'تنظیمات داده‌ها' },
    ps: { title: 'په اړه او ملاتړ', by: 'جوړوونکی', web: 'د شرکت وېبپاڼه', chat: 'په واټس‌اپ تخنیکي ملاتړ', settings: 'د معلوماتو امستنې' },
  }[language];

  // Compute Alerts
  const lowStockItems = products.filter((p) => p.quantity <= p.lowStockThreshold);
  const todayStr = new Date().toISOString().split('T')[0];
  const ninetyDaysLater = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const expiringSoonItems = products.filter(
    (p) => p.expirationDate && p.expirationDate <= ninetyDaysLater && p.expirationDate >= todayStr
  );
  const expiredItems = products.filter((p) => p.expirationDate && p.expirationDate < todayStr);

  const totalAlerts = lowStockItems.length + expiringSoonItems.length + expiredItems.length;

  const module = moduleTiles.find(({ page }) => page === currentPage);
  const PageIcon = module?.Icon ?? House;
  const currentInfo = {
    title: module ? t[module.label] : t.appName,
    subtitle: currentPage === 'home' ? t.appSubtitle : '',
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
      <div className="header-identity flex items-center gap-2.5 sm:gap-4 min-w-0">

        {currentPage === 'home' ? (
          <RmsBrand />
        ) : (
          <button className="workspace-home-link" type="button" onClick={() => setCurrentPage('home')}
            aria-label={workspaceCopy[language].home} title={workspaceCopy[language].home}>
            <House size={19} aria-hidden="true" />
          </button>
        )}
        {currentPage !== 'home' && <span className="workspace-page-icon"><PageIcon size={21} aria-hidden="true" /></span>}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div id="page-heading-title" className="text-base sm:text-lg lg:text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {currentInfo.title}
            </div>
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5 truncate hidden xl:block">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="header-actions flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Language Selector Switcher */}
        <div id="language-switcher-group" className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-0.5 sm:p-1 border border-slate-200 dark:border-slate-700 text-xs">
          {languagesList.map((langItem) => (
            <button
              key={langItem.code}
              id={`language-btn-${langItem.code}`}
              aria-pressed={language === langItem.code}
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

        {/* Alerts Dropdown Button */}
        <div className="relative">
          <button
            id="header-alerts-toggle-btn" aria-expanded={showAlerts} aria-label={t.notifications}
            onClick={() => {
              setShowAlerts(!showAlerts);
              setShowSupport(false);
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
                            {t.lowStockAlertMsg} <strong className="text-amber-700 dark:text-amber-300 font-bold">{item.quantity} {catalogLabel(item.unit, language)}</strong> ({t.minimumLabel}: {item.lowStockThreshold})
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
                            {t.expiringSoonAlertMsg} <strong className="text-rose-700 dark:text-rose-300">{displayDate(item.expirationDate, language)}</strong> ({item.quantity} {catalogLabel(item.unit, language)})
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

        <button type="button" id="header-support-btn" className="header-square" title={copy.title} aria-label={copy.title}
          onClick={() => { setShowAlerts(false); setShowSupport(true); }}><CircleHelp size={18} /></button>
        <button type="button" id="header-shop-details-btn" className="header-square" title={t.shopDetailsTitle} aria-label={t.shopDetailsTitle}
          onClick={() => { setShowAlerts(false); setShowShopDetails(true); }}><SlidersHorizontal size={18} /></button>
        <button type="button" id="header-logout-btn" className="header-square" title={t.authLogout} aria-label={t.authLogout}
          onClick={logout}><LogOut size={18} /></button>
      </div>
      {showShopDetails && <ShopDetailsDialog onClose={() => setShowShopDetails(false)} />}
      {showSupport && <FormDialog title={copy.title} Icon={CircleHelp} closeLabel={t.closeDocument} onClose={() => setShowSupport(false)}>
        <div className="support-body">
          <div className="support-row"><strong className="studio-mark" aria-hidden="true">R</strong><div><small>{copy.by}</small><strong>Rayan Tech Solutions</strong></div></div>
          <a className="support-row website" href="https://rayan-tech-solution.tech" target="_blank" rel="noopener noreferrer"><Globe size={21} /><div><strong>{copy.web}</strong><bdi>rayan-tech-solution.tech</bdi></div></a>
          <a className="support-row whatsapp" href="https://wa.me/93772309782" target="_blank" rel="noopener noreferrer"><MessageCircle size={21} /><div><strong>{copy.chat}</strong><bdi dir="ltr">+93 77 230 9782</bdi></div></a>
        </div>
      </FormDialog>}
    </header>
  );
};
