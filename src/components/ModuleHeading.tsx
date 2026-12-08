import { ArrowLeft } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { moduleTiles } from './workspaceModules';
import { RmsBrand } from './RmsBrand';

export function ModuleHeading() {
  const { currentPage, goBack, language, t } = usePharmacy();
  const module = moduleTiles.find(({ page }) => page === currentPage);
  if (!module) return null;
  const { Icon, tone, title, subtitle } = module;

  return (
    <section className={`module-hero${currentPage === 'dashboard' ? ' dashboard-hero' : currentPage === 'make-sale' ? ' sale-module-hero' : ''}`}
      data-tone={tone} aria-labelledby="module-title">
      <div className="module-hero-copy">
        {currentPage === 'dashboard'
          ? <RmsBrand />
          : <span className="workspace-tile-icon" data-tone={tone}><Icon size={27} aria-hidden="true" /></span>}
        <div>
          <h1 id="module-title">{currentPage === 'make-sale' ? t.salePageLabel : t[title]}</h1>
          {currentPage !== 'make-sale' && <p>{t[subtitle]}</p>}
        </div>
      </div>
      <button className="module-back" onClick={goBack} type="button"><ArrowLeft size={16} />{({ en: "Back", da: "بازگشت", ps: "شاته" })[language]}</button>
    </section>
  );
}

export function RecordHeading({ Icon, title, count }: { Icon: LucideIcon; title: string; count: number }) {
  return (
    <div className="module-record-heading">
      <span className="module-section-icon"><Icon size={18} aria-hidden="true" /></span>
      <h2>{title}</h2>
      <span className="module-record-count">{count}</span>
    </div>
  );
}
