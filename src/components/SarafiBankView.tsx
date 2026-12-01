import React from 'react';
import { Landmark } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';

export const SarafiBankView: React.FC = () => {
  const { t } = usePharmacy();

  return (
    <div id="sarafi-bank-view-container" className="max-w-7xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs">
        <div className="w-16 h-16 bg-slate-100 text-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200">
          <Landmark className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t.sarafiTitle || 'Sarafi & Banking Module'}</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
          {t.sarafiDescFull}
        </p>
      </div>
    </div>
  );
};
