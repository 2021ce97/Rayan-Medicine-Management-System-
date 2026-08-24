import React from 'react';
import {
  LayoutDashboard,
  PackagePlus,
  ShoppingCart,
  Boxes,
  Users,
  Truck,
  Scale,
  Receipt,
  Building,
  Pill,
  RefreshCw,
  X,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { PageId } from '../types';

export const Sidebar: React.FC = () => {
  const {
    currentPage,
    setCurrentPage,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    products,
    customers,
    suppliers,
    resetToSampleData,
    isRtl,
    t,
  } = usePharmacy();

  const lowStockCount = products.filter((p) => p.quantity <= p.lowStockThreshold).length;
  const pendingCustomerDues = customers.filter((c) => c.pendingMoney > 0).length;
  const pendingSupplierDues = suppliers.filter((s) => s.balanceOwed > 0).length;

  const navItems: { id: PageId; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    {
      id: 'dashboard',
      label: t.navDashboard,
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'make-sale',
      label: t.navMakeSale,
      icon: <ShoppingCart className="w-5 h-5" />,
    },
    {
      id: 'inventory',
      label: t.navInventory,
      icon: <Boxes className="w-5 h-5" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'add-product',
      label: t.navAddProduct,
      icon: <PackagePlus className="w-5 h-5" />,
    },
    {
      id: 'customers',
      label: t.navCustomers,
      icon: <Users className="w-5 h-5" />,
      badge: pendingCustomerDues > 0 ? pendingCustomerDues : undefined,
      badgeColor: 'bg-rose-500 text-white',
    },
    {
      id: 'suppliers',
      label: t.navSuppliers,
      icon: <Truck className="w-5 h-5" />,
      badge: pendingSupplierDues > 0 ? pendingSupplierDues : undefined,
      badgeColor: 'bg-indigo-500 text-white',
    },
    {
      id: 'accounts',
      label: t.navAccounts,
      icon: <Scale className="w-5 h-5" />,
    },
    {
      id: 'expenses',
      label: t.navExpenses,
      icon: <Receipt className="w-5 h-5" />,
    },
    {
      id: 'sarafi-bank',
      label: t.navSarafiBank,
      icon: <Building className="w-5 h-5" />,
    },
  ];

  const handleNavClick = (id: PageId) => {
    setCurrentPage(id);
    setIsMobileMenuOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100">
      {/* Brand Header */}
      <div id="sidebar-header" className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-md shadow-teal-500/20 shrink-0">
            <Pill className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="overflow-hidden min-w-0">
            <h1 className="font-bold text-sm sm:text-base tracking-tight text-white leading-tight truncate">
              {t.appName}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-400 font-medium truncate">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Mobile Close Button (only visible on mobile drawer) */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(false)}
          className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0"
          title="Close Menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation List */}
      <nav id="sidebar-nav" className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {t.navMainManagement}
        </div>

        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-white' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor || 'bg-slate-700 text-slate-200'}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info & Reset */}
      <div id="sidebar-footer" className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {t.systemOnline}
          </span>
          <button
            id="reset-sample-data-btn"
            onClick={() => {
              if (confirm(t.resetConfirm)) {
                resetToSampleData();
              }
            }}
            title={t.resetData}
            className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            {t.resetData}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 leading-normal">
          {t.appSubtitle}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Static Sidebar */}
      <aside
        id="sidebar-container"
        className="hidden md:flex md:w-64 flex-col shrink-0 min-h-screen border-r border-slate-800 bg-slate-900 text-slate-100 z-20"
      >
        {navContent}
      </aside>

      {/* 2. Mobile Drawer & Backdrop */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div
            className={`relative w-72 max-w-[85vw] h-full shadow-2xl z-10 transition-transform duration-300 ease-in-out ${
              isRtl ? 'mr-auto' : 'ml-0'
            }`}
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
