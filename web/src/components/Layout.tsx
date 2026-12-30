import { ReactNode } from 'react';
import { useService, useT } from '../lib';

export const CONTACT = {
  company: 'info@quantumguardbridge.com',
  meet30: 'https://calendar.app.google/XzNyMh7ovYsVn1LFA',
  meet60: 'https://calendar.app.google/LHx4H4x7qPMQV8gF6',
  founderLinkedIn: 'https://www.linkedin.com/in/mohammad-reza-gerami/', companyLinkedIn: 'https://www.linkedin.com/company/110106196',
};

export default function Layout({ children }: { children: ReactNode }) {
  const { lang, setLang, t, to, path } = useT();
  const online = useService();
  const links = [['/assessment/', t('Readiness assessment', 'Autoévaluation')], ...(online ? [['/scan/', t('Free scans', 'Analyses gratuites')]] : []), ['/upgrade/', t('Plans', 'Forfaits')], ['/insights/', t('News', 'Actualités')], ['/about/', t('About', 'À propos')]];
  const footer: [string, string[][]][] = [
    [t('Product', 'Produit'), [[to('/demo/'), t('Book a demo', 'Réserver une démo')], [to('/assessment/'), t('Readiness assessment', 'Autoévaluation')], ...(online ? [[to('/scan/'), t('Free scans', 'Analyses gratuites')]] : []), [to('/upgrade/'), t('Plans', 'Forfaits')]]],
    [t('Company', 'Entreprise'), [[to('/about/'), t('About', 'À propos')], [to('/insights/'), t('News', 'Actualités')], [to('/contact/'), t('Contact', 'Nous joindre')], [`mailto:${CONTACT.company}`, CONTACT.company], [CONTACT.companyLinkedIn, 'LinkedIn']]],
    [t('Legal', 'Mentions légales'), [[to('/privacy/'), t('Privacy', 'Confidentialité')]]],
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-3">{t('Skip to content', 'Passer au contenu')}</a>
      <header className="no-print app-header z-20 border-b border-slate-200 bg-paper/95 backdrop-blur lg:sticky lg:top-0">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-4">
          <a href={to('/')} className="flex items-center gap-2 font-serif text-lg font-bold"><img src="/logo.jpg" alt="" width="44" height="44" className="h-11 w-11 rounded-full" />QuantumGuard Bridge</a>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-4 text-sm font-medium">
            {links.map(([href, label]) => <a key={href} href={to(href)} aria-current={`/${path.split('/')[1]}/` === href ? 'page' : undefined} className="hover:text-teal-700 aria-[current=page]:text-teal-700 aria-[current=page]:underline aria-[current=page]:underline-offset-8">{label}</a>)}
            <a href={to('/contact/')} aria-current={path === '/contact/' ? 'page' : undefined} className="hover:text-teal-700">{t('Contact', 'Nous joindre')}</a>
            <a href={to('/demo/')} className="btn-primary !px-4 !py-2">{t('Book a demo', 'Réserver une démo')}</a>
            <span className="flex overflow-hidden rounded-full border border-slate-300">
              {(['en', 'fr'] as const).map((code) => (
                <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)} className={`px-3 py-1 text-xs font-bold ${lang === code ? 'bg-ink text-white' : ''}`}>{code.toUpperCase()}</button>
              ))}
            </span>
          </nav>
        </div>
      </header>
      <main id="content" className="flex-1">{children}</main>
      <footer className="no-print mt-16 border-t border-slate-200 py-8 text-sm text-slate-600">
        <div className="wrap grid gap-6 sm:grid-cols-3">
          {footer.map(([title, items]) => (
            <nav key={title} aria-label={title}>
              <h2 className="!font-sans text-sm font-bold text-ink">{title}</h2>
              <ul className="mt-2 space-y-2">
                {items.map(([href, label]) => <li key={href}><a className="hover:underline" href={href} {...(href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <p className="wrap mt-6">© 2026 QuantumGuard Bridge</p>
      </footer>
    </div>
  );
}
