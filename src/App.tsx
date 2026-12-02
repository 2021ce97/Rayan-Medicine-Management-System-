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
  const { currentPage, setCurrentPage, currentUser } = usePharmacy();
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
      <div className="workspace-content flex-1 flex flex-col min-w-0">
        <Header />

        <main key={currentPage} ref={mainRef} id="main-content-scroll" className="flex-1 min-w-0 pb-12 px-3 sm:px-6 pt-4 sm:pt-6">
          <ModuleHeading />
          <LedgerScope>{renderActiveView()}</LedgerScope>
        </main>
      </div>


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
