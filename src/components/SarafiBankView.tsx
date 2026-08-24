import React from 'react';
import { Building, Sparkles } from 'lucide-react';

export const SarafiBankView: React.FC = () => {
  return (
    <div id="sarafi-bank-view-container" className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
        <div className="w-16 h-16 bg-slate-100 text-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200">
          <Building className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 tracking-tight">Sarafi & Banking Module</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
          This section is currently reserved and kept blank as requested. You can manage medicine inventory, POS sales, customer ledger, supplier dues, and shop expenses from the respective tabs.
        </p>

        <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs font-semibold text-slate-600">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Sarafi Exchange & Bank Accounts Integration Placeholder</span>
        </div>
      </div>
    </div>
  );
};
