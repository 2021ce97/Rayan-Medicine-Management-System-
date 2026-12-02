/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LedgerScope, PharmacyProvider, usePharmacy } from './context/PharmacyContext';
import { Header } from './components/Header';
import { ModuleHeading } from './components/ModuleHeading';
import { WorkspaceHome } from './components/WorkspaceHome';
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
  const { currentPage, setCurrentPage, currentUser, sync } = usePharmacy();
  const [activeReceiptSale, setActiveReceiptSale] = useState<SaleTransaction | null>(null);
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);

  const mainRef = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (currentPage !== 'inventory') setRestockProduct(null);
    mainRef.current?.scrollTo({ top: 0 });
  }, [currentPage]);


  React.useEffect(() => {
    if (!currentUser) setActiveReceiptSale(null);
  }, [currentUser]);

  if (!currentUser) {
    return <LoginView />;
  }

  if (!sync.ready) {
    return (
      <main className="mx-auto max-w-lg space-y-4 p-6">
        <Header />
        <p role={sync.error ? 'alert' : 'status'}>{sync.error || 'Loading pharmacy records…'}</p>
        {sync.error && <button className="form-secondary" onClick={sync.reload}>Try again</button>}
      </main>
    );
  }

  const handleQuickRestock = (prod: Product) => {
    setRestockProduct(prod);
    setCurrentPage('inventory');
  };

  const renderActiveView = () => {
    switch (currentPage) {
      case 'home':
        return <WorkspaceHome />;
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
    <div id="app-root-layout" data-home={currentPage === 'home'} className="flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-800 dark:text-slate-100 transition-colors">

      {/* Main Content Area */}
      <div className="workspace-content flex-1 flex flex-col min-w-0" inert={sync.saving}>
        <Header />

        <main key={currentPage} ref={mainRef} id="main-content-scroll" className="flex-1 min-w-0 pb-12 px-3 sm:px-6 pt-4 sm:pt-6">
          {sync.canImport && currentPage === 'home' && (
            <section className="mx-auto mb-4 max-w-[68rem] rounded-xl border border-sky-200 bg-white p-4">
              <p className="mb-2 text-sm">This browser has older pharmacy records. Import them into your empty workspace to sync them across devices.</p>
              <button type="button" className="form-secondary" onClick={() => {
                if (window.confirm('Import this browser’s pharmacy records into your Supabase workspace?')) sync.importLegacy();
              }}>Import browser records</button>
            </section>
          )}
          {sync.error && (
            <section role="alert" className="mx-auto mb-4 max-w-[68rem] rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <p>{sync.error}</p>
              <button type="button" className="mt-2 underline" onClick={sync.clearError}>Dismiss</button>
            </section>
          )}
          <ModuleHeading />
          <LedgerScope>{renderActiveView()}</LedgerScope>
        </main>
      </div>
      {sync.saving && <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-900/25">
        <p role="status" className="rounded-xl bg-white px-5 py-3 font-semibold shadow">Saving pharmacy records…</p>
      </div>}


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
