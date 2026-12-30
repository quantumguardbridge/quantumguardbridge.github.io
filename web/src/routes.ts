import { ARTICLES } from './articles/meta';
import { NEWS } from './content';

export type Lang = 'en' | 'fr';
export const SITE = 'https://quantumguardbridge.com';

/** One entry per public page. `path` is the English address; French lives under /fr/. FR: à réviser. */
export const ROUTES: { path: string; en: [string, string]; fr: [string, string]; date?: string; image?: string; type?: 'Article' | 'NewsArticle' }[] = [
  { path: '/', en: ['QuantumGuard Bridge · Post-quantum cryptography readiness', 'Understand your cryptographic exposure and plan the post-quantum transition.'], fr: ['QuantumGuard Bridge · Préparation à la cryptographie post-quantique', 'Comprenez votre exposition cryptographique et planifiez la transition post-quantique.'] },
  { path: '/about/', en: ['About and mission · QuantumGuard Bridge', 'Founded in November 2025, QuantumGuard Bridge helps companies and organizations stay secure in the quantum era.'], fr: ['À propos et mission · QuantumGuard Bridge', 'Fondée en novembre 2025, QuantumGuard Bridge aide les entreprises et les organisations à rester protégées à l’ère quantique.'] },
  { path: '/assessment/', en: ['PQC Readiness Assessment · QuantumGuard Bridge', '24 questions across 8 dimensions, about 10 minutes.'], fr: ['Autoévaluation de préparation post-quantique · QuantumGuard Bridge', '24 questions sur 8 dimensions, environ 10 minutes. Questionnaire en anglais.'] },
  { path: '/scan/', en: ['Try 5 free TLS scans · QuantumGuard Bridge', 'See what a public server negotiates: TLS versions, hybrid key exchange, certificate.'], fr: ['5 analyses TLS gratuites · QuantumGuard Bridge', 'Voyez ce qu’un serveur public négocie : versions TLS, échange de clés hybride, certificat.'] },
  { path: '/upgrade/', en: ['Upgrade and buy a licence · QuantumGuard Bridge', 'QGB annual self-hosted licences: plans, prices and ordering. Cloud SaaS is available to registered clients on request.'], fr: ['Forfaits et licences · QuantumGuard Bridge', 'Licences annuelles QGB sur vos serveurs : forfaits, prix et commande. Le SaaS est offert sur demande aux clients inscrits.'] },
  { path: '/demo/', en: ['Book a demo · QuantumGuard Bridge', 'A 30-minute demo: discovery, CBOM, prioritization, roadmap and reporting.'], fr: ['Réserver une démonstration · QuantumGuard Bridge', 'Une démonstration de 30 minutes : repérage, CBOM, priorisation, feuille de route et rapports.'] },
  { path: '/contact/', en: ['Contact · QuantumGuard Bridge', 'Book a meeting, send a message or write to the QuantumGuard Bridge team.'], fr: ['Nous joindre · QuantumGuard Bridge', 'Prenez rendez-vous, envoyez un message ou écrivez à l’équipe de QuantumGuard Bridge.'] },
  { path: '/privacy/', en: ['Privacy · QuantumGuard Bridge', 'What this site collects and how it is protected.'], fr: ['Confidentialité · QuantumGuard Bridge', 'Les renseignements que ce site recueille et la façon dont ils sont protégés.'] },
  { path: '/insights/', date: NEWS[0]?.date, en: ['News and articles · QuantumGuard Bridge', 'Post-quantum cryptography news with sources, and practical articles.'], fr: ['Actualités et articles · QuantumGuard Bridge', 'Actualités sur la cryptographie post-quantique, avec leurs sources, et articles pratiques.'] },
  ...NEWS.filter((n) => n.article).map((n) => ({ path: `/insights/${n.slug}/`, date: n.date, type: 'NewsArticle' as const, image: n.slug === 'cnsa-2-0-january-2027' ? `/articles/${n.slug}.png` : undefined, en: [`${n.title.en} · QuantumGuard Bridge`, n.body.en] as [string, string], fr: [`${n.title.fr} · QuantumGuard Bridge`, n.body.fr] as [string, string] })),
  ...ARTICLES.map((a) => ({ path: `/insights/${a.slug}/`, date: a.published, type: 'Article' as const, image: a.image.replace(/\.svg$/, '.png'), en: [`${a.en.title} · QuantumGuard Bridge`, a.en.summary] as [string, string], fr: [`${a.fr.title} · QuantumGuard Bridge`, a.fr.summary] as [string, string] })),
];

/** Split an address into its language and English path. */
export function parsePath(pathname: string): { lang: Lang; path: string } {
  const lang: Lang = /^\/fr(\/|$)/.test(pathname) ? 'fr' : 'en';
  const rest = (lang === 'fr' ? pathname.slice(3) : pathname).replace(/index\.html$/, '').replace(/^\/|\/$/g, '');
  return { lang, path: rest ? `/${rest}/` : '/' };
}

/** The address of an internal link in a language. Keeps any #fragment. */
export const localize = (href: string, lang: Lang) => (lang === 'fr' ? `/fr${href}` : href);
