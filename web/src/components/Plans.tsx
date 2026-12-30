import { Check, Minus } from 'lucide-react';
import { useState } from 'react';
import catalog from '../../../shared/plans.json';
import { useService, useT } from '../lib';
import { estimate, usePlace } from '../region';

export type PlanId = string;
export const PLANS = catalog.plans;
export const ORDERABLE = PLANS.filter((plan) => plan.licensable);
export const money = (amount: number, lang: 'en' | 'fr') => (lang === 'fr' ? `${amount.toLocaleString('fr-CA')} $ US` : `$${amount.toLocaleString('en-US')} USD`);

/** The published annual price of a plan, from the catalogue the platform also shows. */
export function priceLabel(plan: (typeof PLANS)[number], lang: 'en' | 'fr'): string {
  const fr = lang === 'fr';
  if (plan.price_year === null) return fr ? 'Sur devis' : 'Request a quote';
  if (plan.price_year === 0) return money(0, lang);
  const yearly = `${money(plan.price_year, lang)} ${fr ? '/ an' : '/ year'}`;
  if (!plan.price_from) return yearly;
  return fr ? `À partir de ${yearly} (sur devis)` : `Starting at ${yearly} (request a quote)`;
}

const AUDIENCES: [string, string, string][] = [
  ['all', 'All plans', 'Tous les forfaits'], ['individual', 'Individuals', 'Particuliers'], ['business', 'Small and medium business', 'PME'],
  ['enterprise', 'Enterprise', 'Grandes entreprises'], ['government', 'Government', 'Gouvernement'], ['education', 'Education', 'Éducation'], ['custom', 'Custom', 'Sur mesure'],
];

// Services are not licences: they are quoted through the contact form and stay out of the order form. Floors come from the catalogue. FR: à réviser.
const SERVICE_COPY: Record<string, { tagline: [string, string]; points: [string, string][]; ask: [string, string] }> = {
  training: { tagline: ['Prepare your team for the post-quantum transition.', 'Préparez votre équipe à la transition post-quantique.'], ask: ['Ask about training', 'Nous consulter : formation'],
    points: [['Post-quantum basics for leaders and technical teams', 'Notions post-quantiques pour les dirigeants et les équipes techniques'], ['Hands-on sessions: discovery, CBOM and roadmap', 'Ateliers pratiques : repérage, CBOM et feuille de route']] },
  advisory: { tagline: ['Find out where you stand and what to do first.', 'Faites le point et établissez vos priorités.'], ask: ['Ask about an assessment', 'Nous consulter : évaluation'],
    points: [['Readiness assessment and cryptographic inventory', 'Évaluation de l’état de préparation et inventaire cryptographique'], ['Prioritization and a written roadmap', 'Priorisation et feuille de route écrite']] },
  retainer: { tagline: ['Keep your migration on track month by month.', 'Gardez votre migration sur la bonne voie, mois après mois.'], ask: ['Ask about a retainer', 'Nous consulter : mandat continu'],
    points: [['Supplier follow-up and review', 'Suivi et examen des fournisseurs'], ['Progress reviews for management', 'Suivis d’avancement pour la direction']] },
};
const UNITS: Record<string, [string, string]> = { workshop: ['per workshop', 'par atelier'], engagement: ['per engagement', 'par mandat'], month: ['per month', 'par mois'] };

// Website-only lines, kept out of the catalogue so they never become order features or licence flags. FR: à réviser.
const SUPPLIER: { name: [string, string]; plans: string[] }[] = [
  { name: ['Supplier post-quantum checklist and questionnaire', 'Liste de vérification et questionnaire post-quantiques pour les fournisseurs'], plans: ['small', 'medium', 'education', 'enterprise', 'government'] },
];

export default function Plans({ selected, onSelect }: { selected: PlanId; onSelect: (id: PlanId) => void }) {
  const { lang, t, to } = useT();
  const online = useService();
  const place = usePlace();
  const [audience, setAudience] = useState('all');
  const shown = PLANS.filter((plan) => audience === 'all' || plan.audience === audience);
  const limit = (value: number | null) => (value === null ? t('Unlimited', 'Illimité') : String(value));
  // A quoted plan has no published limit: it is agreed in the quote, not unlimited.
  const planLimit = (plan: (typeof PLANS)[number], value: number | null) => (value === null && plan.price_from ? t('Set in your quote', 'Fixé dans votre devis') : limit(value));
  const hasModule = (plan: (typeof PLANS)[number], id: string) => {
    if (plan.id === 'custom') return t('Your choice', 'Au choix');
    const choice = (plan as { choose_one_module?: string[] }).choose_one_module;
    if (choice) return choice.includes(id) ? t('Choose one', 'L’un des deux') : null;
    return (plan.modules as string[]).includes(id) ? true : null;
  };
  const cell = (value: true | string | null) => (value === true ? <Check aria-label={t('Included', 'Inclus')} className="mx-auto h-4 w-4 text-teal-700" />
    : value === null ? <Minus aria-label={t('Not included', 'Non inclus')} className="mx-auto h-4 w-4 text-slate-400" /> : <span className="text-xs">{value}</span>);

  return (
    <section aria-labelledby="plans-title" className="space-y-5">
      <h2 id="plans-title" className="text-2xl font-bold">{t('Plans', 'Forfaits')}</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('Who you are', 'Votre profil')}>
        {AUDIENCES.map(([id, en, fr]) => <button key={id} type="button" aria-pressed={audience === id} onClick={() => setAudience(id)} className={audience === id ? 'btn-primary !px-4 !py-2' : 'btn-secondary !px-4 !py-2'}>{t(en, fr)}</button>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((plan) => (
          <article key={plan.id} className={`card flex flex-col gap-2 ${plan.highlight ? '!border-teal-700' : ''} ${selected === plan.id ? 'ring-2 ring-teal-700' : ''}`}>
            <h3 className="text-lg font-bold">{plan.name[lang]}</h3>
            <p className="text-sm text-slate-600">{plan.tagline[lang]}</p>
            <p className="text-xl font-bold">{priceLabel(plan, lang)}</p>
            {place && !!plan.price_year && !plan.price_from && <p className="text-sm text-slate-600" data-testid={`estimate-${plan.id}`}>{estimate(plan.price_year, place, lang)}</p>}
            <ul className="text-sm text-slate-600">
              {plan.id === 'custom' ? <li>{t('You choose modules, limits and features.', 'Vous choisissez les modules, les limites et les fonctionnalités.')}</li>
                : plan.id === 'free' ? <li>{plan.notes?.[lang]}{online === false ? ` ${t('Online sign-up is not open yet.', 'L’inscription en ligne sera bientôt offerte.')}` : ''}</li>
                : <><li>{t('Hosts per month:', 'Hôtes analysés par mois :')} <b>{planLimit(plan, plan.max_nodes)}</b></li><li>{t('Code targets per month:', 'Dépôts de code analysés par mois :')} <b>{planLimit(plan, plan.max_repositories)}</b></li>
                  {plan.max_users !== null && <li>{t('Users included:', 'Utilisateurs compris :')} <b>{plan.max_users}</b></li>}</>}
              {(plan.capabilities as string[]).includes('cbom') && <li>{t('Full CBOM export and signed reports', 'Export CBOM complet et rapports signés')}</li>}
              {(plan.capabilities as string[]).includes('cbom') && <li>{t('See which services use a key or library (3.5.0, in pilot)', 'Voir quels services utilisent une clé ou une bibliothèque (3.5.0, en projet pilote)')}</li>}
              {(plan.capabilities as string[]).includes('roadmap') && <li>{t('Re-test TLS and SSH after changes, with signed evidence (3.5.0, in pilot)', 'Nouveaux tests TLS et SSH après les changements, avec preuves signées (3.5.0, en projet pilote)')}</li>}
              {SUPPLIER.filter((item) => item.plans.includes(plan.id)).map((item) => <li key={item.name[0]}>{t(...item.name)}</li>)}
              {plan.id === 'education' && <li>{t('Verified academic email domain required', 'Domaine de courriel universitaire vérifié exigé')}</li>}
            </ul>
            {plan.licensable
              ? <button type="button" className="btn-secondary mt-auto" onClick={() => { onSelect(plan.id); document.getElementById('order')?.scrollIntoView(); }}>{plan.price_from ? t('Request a quote:', 'Demander un devis :') : t('Choose', 'Choisir')} {plan.name[lang]}</button>
              : <a className="btn-secondary mt-auto" href={to('/assessment/')}>{t('Start with the free assessment', 'Commencer par l’autoévaluation gratuite')}</a>}
          </article>
        ))}
      </div>

      <h3 className="text-xl font-bold">{t('Training and consulting', 'Formation et services-conseils')}</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {catalog.services.map((service) => {
          const copy = SERVICE_COPY[service.id];
          return (
            <article key={service.id} className="card flex flex-col gap-2" data-testid={`service-${service.id}`}>
              <h4 className="text-lg font-bold">{service.name[lang]}</h4>
              <p className="text-sm text-slate-600">{t(...copy.tagline)}</p>
              <p className="text-xl font-bold">{t(`Starting at ${money(service.price_from, 'en')} ${UNITS[service.unit][0]}`, `À partir de ${money(service.price_from, 'fr')} ${UNITS[service.unit][1]}`)}</p>
              <ul className="list-disc pl-5 text-sm text-slate-600">{copy.points.map((point) => <li key={point[0]}>{t(...point)}</li>)}</ul>
              <a className="btn-secondary mt-auto" href={`${to('/contact/')}#send`}>{t(...copy.ask)}</a>
            </article>
          );
        })}
      </div>

      {place && (
        <p className="text-sm text-slate-600">{t('Local prices are estimates based on the location of your network address. We bill in US dollars; the taxes and total on your invoice are the ones that apply.', 'Les prix locaux sont des estimations fondées sur l’emplacement de votre adresse réseau. Nous facturons en dollars américains ; les taxes et le total indiqués sur votre facture sont ceux qui s’appliquent.')}
          {place.currency !== 'USD' && <> <a className="underline" href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a></>}</p>
      )}
      <p className="font-semibold">{catalog.pricing_note[lang]}</p>
      <p className="text-sm text-slate-600">{t('Plans are for QGB installed on your own server with Docker Compose. There is no hosted (cloud) service today.', 'Les forfaits visent QGB installé sur votre propre serveur avec Docker Compose. Il n’y a pas de service hébergé (infonuagique) aujourd’hui.')}</p>

      <div tabIndex={0} role="region" aria-label={t('Plan comparison', 'Comparaison des forfaits')} className="card overflow-x-auto !p-0">
        <table className="w-full min-w-[44rem] text-sm">
          <caption className="sr-only">{t('Plan comparison', 'Comparaison des forfaits')}</caption>
          <thead><tr className="border-b border-slate-200"><th scope="col" className="p-3 text-left">{t('Included', 'Inclus')}</th>{shown.map((p) => <th key={p.id} scope="col" className="p-3">{p.name[lang]}</th>)}</tr></thead>
          <tbody>
            {catalog.modules.map((m) => (
              <tr key={m.id} className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-semibold">{m.name[lang]}<span className="block text-xs font-normal text-slate-500">{m.summary[lang]}</span></th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{cell(hasModule(p, m.id))}</td>)}</tr>
            ))}
            <tr className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-medium">{t('Users included', 'Utilisateurs compris')}</th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{p.id === 'custom' ? cell(t('Your choice', 'Au choix')) : p.max_users === null ? cell(null) : p.max_users}</td>)}</tr>
            <tr className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-medium">{t('Extra user, per year', 'Utilisateur supplémentaire, par année')}</th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{p.id === 'custom' ? cell(t('Your choice', 'Au choix')) : p.price_from ? cell(t('Quoted', 'Sur devis')) : p.extra_user_price_year === null ? cell(null) : <span className="text-xs">{money(p.extra_user_price_year, lang)}</span>}</td>)}</tr>
            {catalog.capabilities.map((c) => (
              <tr key={c.id} className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-medium">{c.name[lang]}</th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{cell(p.id === 'custom' ? t('Your choice', 'Au choix') : c.always ? (p.id === 'free' ? t('Preview', 'Aperçu') : true) : (p.capabilities as string[]).includes(c.id) ? true : null)}</td>)}</tr>
            ))}
            {SUPPLIER.map((item) => (
              <tr key={item.name[0]} className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-medium">{t(...item.name)}</th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{cell(p.id === 'custom' ? t('On request', 'Sur demande') : item.plans.includes(p.id) ? true : null)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-600">{t('Every paid plan includes multi-factor sign-in, audit logs, tenant isolation and security updates. Education plans are for accredited schools, universities and research labs. Government plans are self-hosted with offline licensing; we do not claim any government security certification.', 'Tous les forfaits payants comprennent l’authentification multifacteur, les journaux d’audit, le cloisonnement des données de chaque organisation et les mises à jour de sécurité. Le forfait Éducation est réservé aux établissements d’enseignement et aux laboratoires de recherche reconnus. Le forfait Gouvernement est installé sur vos serveurs, avec une licence activée hors ligne. Nous ne détenons aucune certification de sécurité gouvernementale.')}</p>
    </section>
  );
}
