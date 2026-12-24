import { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useService, useT } from '../lib';

export const CONTACT = {
  company: 'info@quantumguardbridge.com', founder: 'mr.gerami@gmail.com',
  meet30: 'https://calendar.app.google/XzNyMh7ovYsVn1LFA',
  meet60: 'https://calendar.app.google/LHx4H4x7qPMQV8gF6',
  founderLinkedIn: 'https://www.linkedin.com/in/mohammad-reza-gerami/', companyLinkedIn: 'https://www.linkedin.com/company/110106196',
};

export default function Layout({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useT();
  const online = useService();
  const links = [['/assessment/', t('Readiness assessment', 'Évaluation de préparation')], ...(online === false ? [] : [['/scan/', t('Free scans', 'Analyses gratuites')]]), ['/upgrade/', t('Plans', 'Forfaits')], ['/insights/', t('News', 'Actualités')]];
  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print app-header border-b border-slate-200 bg-paper/95">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-4">
          <a href="/" className="flex items-center gap-2 font-serif text-lg font-bold"><ShieldCheck className="h-6 w-6 text-teal-700" />QuantumGuard Bridge</a>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-4 text-sm font-medium">
            {links.map(([href, label]) => <a key={href} href={href} className="hover:text-teal-700">{label}</a>)}
            <a href="/#contact" className="hover:text-teal-700">{t('Contact', 'Contact')}</a>
            <span className="flex overflow-hidden rounded-full border border-slate-300">
              {(['en', 'fr'] as const).map((code) => (
                <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)} className={`px-3 py-1 text-xs font-bold ${lang === code ? 'bg-ink text-white' : ''}`}>{code.toUpperCase()}</button>
              ))}
            </span>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="no-print mt-16 border-t border-slate-200 py-8 text-sm text-slate-600">
        <div className="wrap flex flex-wrap justify-between gap-4">
          <p>© 2026 QuantumGuard Bridge</p>
          <p className="flex flex-wrap gap-4">
            <a href="/privacy/">{t('Privacy', 'Confidentialité')}</a>
            <a href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a>
            <a href={CONTACT.companyLinkedIn} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
