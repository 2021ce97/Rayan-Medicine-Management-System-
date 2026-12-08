import { CalendarDays, ChevronRight } from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { moduleGroups } from './workspaceModules';

export const workspaceCopy = {
  en: { home: 'Home', title: 'Pharmacy workspace', modules: 'Main menu', locale: 'en-AF' },
  da: { home: 'صفحه اصلی', title: 'مدیریت دواخانه', modules: 'منوی اصلی', locale: 'fa-AF-u-ca-persian' },
  ps: { home: 'کور پاڼه', title: 'د درملتون مدیریت', modules: 'اصلي غورنۍ', locale: 'ps-AF-u-ca-persian' },
};

export function WorkspaceHome() {
  const { t, language, currentUser, isRtl, setCurrentPage } = usePharmacy();
  const copy = workspaceCopy[language];
  const now = new Date();
  const date = new Intl.DateTimeFormat(copy.locale, {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kabul',
  }).format(now);

  return (
    <div className="workspace-home" id="workspace-home">
      <section className="workspace-hero" aria-labelledby="workspace-title">
        <img className="workspace-photo" src={new URL('../assets/pharmacy-login.jpg', import.meta.url).href}
          alt="" fetchPriority="high" />
        <div className="workspace-hero-copy">
          <h1 id="workspace-title">{copy.title}</h1>
          <p>{currentUser?.name}</p>
          <time dateTime={now.toISOString()}><CalendarDays size={15} aria-hidden="true" />{date}</time>
        </div>
      </section>

      <nav className="workspace-modules" aria-labelledby="workspace-modules-title">
        <h2 id="workspace-modules-title">{copy.modules}</h2>
        {moduleGroups.map(group => (
          <section className="workspace-module-group" key={group.title} aria-labelledby={group.title}>
            <h3 id={group.title}>{t[group.title]}</h3>
            <ul className="workspace-module-grid">
              {group.tiles.map(({ page, label, Icon, tone }) => (
                <li key={page}>
                  <button className="workspace-tile" data-tone={tone} data-page={page} type="button" onClick={() => setCurrentPage(page)}>
                    <span className="workspace-tile-icon" data-tone={tone}><Icon size={27} strokeWidth={1.7} aria-hidden="true" /></span>
                    <span className="workspace-tile-label">{t[label]}</span>
                    <ChevronRight className={isRtl ? 'rotate-180' : undefined} size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
