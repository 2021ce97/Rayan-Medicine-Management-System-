import { catalogLabel, displayDate } from '../translations/format';
import { FormDialog } from './FormDialog';
import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  Clock,

  LogOut,
  CircleHelp, Globe, MessageCircle,
  House, SlidersHorizontal, Ellipsis, Smartphone,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { RmsBrand } from './RmsBrand';
import { ShopDetailsDialog } from './ShopDetailsDialog';
import { Language } from '../types';
import { moduleTiles } from './workspaceModules';
import { workspaceCopy } from './WorkspaceHome';
import { stockUnit } from '../utils/packaging';
import { stockDate } from '../utils/stockLots';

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
  } = usePharmacy();
  const [showAlerts, setShowAlerts] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showShopDetails, setShowShopDetails] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showInstall, setShowInstall] = useState(false);

  const copy = {
    en: { title: 'About & Support', by: 'Developed by', web: 'Company website', chat: 'Technical support on WhatsApp' },
    da: { title: 'درباره و پشتیبانی', by: 'توسعه‌دهنده', web: 'وب‌سایت شرکت', chat: 'پشتیبانی تخنیکی در واتساپ' },
    ps: { title: 'په اړه او ملاتړ', by: 'جوړوونکی', web: 'د شرکت وېبپاڼه', chat: 'په واټس‌اپ تخنیکي ملاتړ' },
  }[language];

  // Compute Alerts
  const lowStockItems = products.filter((p) => p.quantity <= p.lowStockThreshold);
  const todayStr = stockDate();
  const ninetyDaysLater = new Date(Date.parse(todayStr) + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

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

  const openInventory = () => {
    setShowAlerts(false);
    setCurrentPage('inventory');
  };

  const renderLanguages = (mobile = false) => (
    <div id={mobile ? 'mobile-language-switcher' : 'language-switcher-group'} className="workspace-language-buttons"
      role="group" aria-label={t.mobileLanguage}>
      {languagesList.map(({ code, label }) => (
        <button key={code} type="button" id={mobile ? 'mobile-language-' + code : 'language-btn-' + code}
          aria-pressed={language === code} onClick={() => setLanguage(code)}>
          {code === 'en' && mobile ? 'English' : label}
        </button>
      ))}
    </div>
  );

  return (
    <header
      id="main-header"
      className="workspace-header bg-white border-b border-slate-200 px-3 sm:px-6 py-3 sm:py-4 sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 shadow-xs"
    >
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
            <div id="page-heading-title" className="text-base sm:text-lg lg:text-2xl font-bold text-slate-900 tracking-tight">
              {currentInfo.title}
            </div>
          </div>
          <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5 truncate hidden xl:block">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      <div className="header-actions">
        {renderLanguages()}
        <button type="button" id="header-alerts-toggle-btn" aria-haspopup="dialog" aria-label={t.notifications}
          className="header-square header-notifications" title={t.notifications} onClick={() => setShowAlerts(true)}>
          <Bell size={18} aria-hidden="true" />
          {totalAlerts > 0 && <span aria-hidden="true">{totalAlerts > 99 ? '99+' : totalAlerts}</span>}
        </button>

        <button type="button" id="header-support-btn" className="header-square desktop-header-action" title={copy.title} aria-label={copy.title}
          onClick={() => { setShowAlerts(false); setShowSupport(true); }}><CircleHelp size={18} /></button>
        <button type="button" id="header-shop-details-btn" className="header-square desktop-header-action" title={t.shopDetailsTitle} aria-label={t.shopDetailsTitle}
          onClick={() => { setShowAlerts(false); setShowShopDetails(true); }}><SlidersHorizontal size={18} /></button>
        <button type="button" id="header-logout-btn" className="header-square desktop-header-action" title={t.authLogout} aria-label={t.authLogout}
          onClick={logout}><LogOut size={18} /></button>
        <button type="button" id="mobile-tools-btn" className="header-square mobile-header-action" aria-haspopup="dialog"
          aria-label={t.mobileAppTools} title={t.mobileAppTools} onClick={() => setShowTools(true)}>
          <Ellipsis size={22} aria-hidden="true" />
        </button>
      </div>
      {showAlerts && <FormDialog title={t.notifications} Icon={Bell} closeLabel={t.closeDocument} onClose={() => setShowAlerts(false)}>
        <div className="header-alerts-body">
          {totalAlerts === 0 ? <p className="header-alert-empty">{t.noAlerts}</p> : (
            <ul className="header-alert-list">
              {[
                { items: expiredItems, key: 'expired', Icon: AlertTriangle, label: t.expiredLabel },
                { items: expiringSoonItems, key: 'expiry', Icon: Clock, label: t.expiringSoonAlertMsg },
                { items: lowStockItems, key: 'low', Icon: AlertTriangle, label: t.lowStockAlertMsg },
              ].flatMap(({ items, key, Icon, label }) => items.map(item => (
                <li key={key + item.id}>
                  <button type="button" className="header-alert-row" data-alert={key} onClick={openInventory}>
                    <Icon size={18} aria-hidden="true" />
                    <span>
                      <strong>{item.name}</strong>
                      <small>{label} {key === 'low' ? <bdi>{item.quantity} {catalogLabel(stockUnit(item), language)}</bdi>
                        : displayDate(item.expirationDate, language)}</small>
                    </span>
                  </button>
                </li>
              )))}
            </ul>
          )}
          <button type="button" className="form-primary" onClick={openInventory}>{t.viewAllInventory}</button>
        </div>
      </FormDialog>}
      {showTools && <FormDialog title={t.mobileAppTools} Icon={Ellipsis} closeLabel={t.closeDocument} onClose={() => setShowTools(false)}>
        <div className="mobile-tools-body">
          <div className="mobile-language-row">
            <span><Globe size={17} aria-hidden="true" />{t.mobileLanguage}</span>
            {renderLanguages(true)}
          </div>
          <button type="button" id="mobile-shop-details-btn" className="mobile-tool-row" data-tool="shop"
            onClick={() => { setShowTools(false); setShowShopDetails(true); }}><SlidersHorizontal size={19} />{t.shopDetailsTitle}</button>
          <button type="button" id="mobile-support-btn" className="mobile-tool-row" data-tool="support"
            onClick={() => { setShowTools(false); setShowSupport(true); }}><CircleHelp size={19} />{copy.title}</button>
          <button type="button" id="mobile-install-btn" className="mobile-tool-row" data-tool="install"
            onClick={() => { setShowTools(false); setShowInstall(true); }}><Smartphone size={19} />{t.mobileInstall}</button>
          <button type="button" id="mobile-logout-btn" className="mobile-tool-row" data-tool="logout"
            onClick={logout}><LogOut size={19} />{t.authLogout}</button>
        </div>
      </FormDialog>}
      {showInstall && <FormDialog title={t.mobileInstall} Icon={Smartphone} closeLabel={t.closeDocument}
        onClose={() => setShowInstall(false)}>
        <div className="mobile-install-steps">
          <p><strong>iPhone / iPad</strong>{t.mobileInstallApple}</p>
          <p><strong>Android</strong>{t.mobileInstallAndroid}</p>
        </div>
      </FormDialog>}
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
