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
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { PageId } from '../types';

export const Sidebar: React.FC = () => {
  const { currentPage, setCurrentPage, products, customers, suppliers, resetToSampleData, t } = usePharmacy();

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
      id: 'add-product',
      label: t.navAddProduct,
      icon: <PackagePlus className="w-5 h-5" />,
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

  return (
    <aside
      id="sidebar-container"
      className="w-64 bg-slate-900 text-slate-100 flex flex-col flex-shrink-0 min-h-screen border-r border-slate-800"
    >
      {/* Brand Header */}
      <div id="sidebar-header" className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-md shadow-teal-500/20 flex-shrink-0">
          <Pill className="w-6 h-6 text-white" />
        </div>
        <div className="overflow-hidden">
          <h1 className="font-bold text-base tracking-tight text-white leading-tight truncate">
            {t.appName}
          </h1>
          <p className="text-xs text-slate-400 font-medium truncate">{t.appSubtitle}</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav id="sidebar-nav" className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {t.navMainManagement}
        </div>

        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-white' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor || 'bg-slate-700 text-slate-200'}`}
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
          <span className="flex items-center gap-1.5">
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
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-400 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            {t.resetData}
          </button>
        </div>
        <p className="text-[11px] text-slate-400 leading-normal">
          {t.appSubtitle} v2.4
        </p>
      </div>
    </aside>
  );
};
