/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  Users,
  Menu,
} from 'lucide-react';
import { PharmacyProvider, usePharmacy } from './context/PharmacyContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AddProductView } from './components/AddProductView';
import { MakeSaleView } from './components/MakeSaleView';
import { InventoryView } from './components/InventoryView';
import { CustomersView } from './components/CustomersView';
import { SuppliersView } from './components/SuppliersView';
import { AccountsView } from './components/AccountsView';
import { ExpensesView } from './components/ExpensesView';
import { SarafiBankView } from './components/SarafiBankView';
import { LoginView } from './components/LoginView';
import { ReceiptModal } from './components/ReceiptModal';
import { Product, SaleTransaction } from './types';

const MainLayout: React.FC = () => {
  const { currentPage, setCurrentPage, currentUser, toggleMobileMenu, t } = usePharmacy();
  const [activeReceiptSale, setActiveReceiptSale] = useState<SaleTransaction | null>(null);
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);

  if (!currentUser) {
    return <LoginView />;
  }

  const handleQuickRestock = (prod: Product) => {
    setRestockProduct(prod);
    setCurrentPage('inventory');
  };

  const renderActiveView = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <DashboardView
            onSelectSale={(sale) => setActiveReceiptSale(sale)}
            onQuickRestock={handleQuickRestock}
          />
        );
      case 'add-product':
        return <AddProductView />;
      case 'make-sale':
        return <MakeSaleView />;
      case 'inventory':
        return <InventoryView initialRestockProduct={restockProduct} />;
      case 'customers':
        return <CustomersView />;
      case 'suppliers':
        return <SuppliersView />;
      case 'accounts':
        return <AccountsView />;
      case 'expenses':
        return <ExpensesView />;
      case 'sarafi-bank':
        return <SarafiBankView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div id="app-root-layout" className="flex min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {/* Navigation Sidebar (Desktop Static + Mobile Drawer) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <Header />

        <main id="main-content-scroll" className="flex-1 pb-24 md:pb-16 px-3 sm:px-6 py-4 sm:py-6">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        id="mobile-bottom-nav"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg"
      >
        <button
          type="button"
          onClick={() => setCurrentPage('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            currentPage === 'dashboard'
              ? 'text-rose-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{t.navDashboard || 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentPage('make-sale')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            currentPage === 'make-sale'
              ? 'text-emerald-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{t.quickSale || 'POS'}</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentPage('inventory')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            currentPage === 'inventory'
              ? 'text-rose-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Boxes className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{t.navInventory || 'Stock'}</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentPage('customers')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            currentPage === 'customers'
              ? 'text-rose-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{t.navCustomers || 'Clients'}</span>
        </button>

        <button
          type="button"
          onClick={toggleMobileMenu}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Menu</span>
        </button>
      </nav>

      {/* Global Receipt Modal */}
      {activeReceiptSale && (
        <ReceiptModal
          sale={activeReceiptSale}
          onClose={() => setActiveReceiptSale(null)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <PharmacyProvider>
      <MainLayout />
    </PharmacyProvider>
  );
}
