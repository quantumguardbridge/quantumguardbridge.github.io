import { Check, Minus } from 'lucide-react';
import { useState } from 'react';
import catalog from '../../../shared/plans.json';
import { useService, useT } from '../lib';

export type PlanId = string;
export const PLANS = catalog.plans;
export const ORDERABLE = PLANS.filter((plan) => plan.licensable);

const AUDIENCES: [string, string, string][] = [
  ['all', 'All plans', 'Tous les forfaits'], ['individual', 'Individuals', 'Particuliers'], ['business', 'Small and medium business', 'PME'],
  ['enterprise', 'Enterprise', 'Grandes entreprises'], ['government', 'Government', 'Gouvernement'], ['education', 'Education', 'Éducation'], ['custom', 'Custom', 'Sur mesure'],
];

export default function Plans({ selected, onSelect }: { selected: PlanId; onSelect: (id: PlanId) => void }) {
  const { lang, t } = useT();
  const online = useService();
  const [audience, setAudience] = useState('all');
  const shown = PLANS.filter((plan) => audience === 'all' || plan.audience === audience);
  const limit = (value: number | null) => (value === null ? t('Unlimited', 'Illimité') : String(value));
  const hasModule = (plan: (typeof PLANS)[number], id: string) => {
    if (plan.id === 'custom') return t('Your choice', 'Au choix');
    const choice = (plan as { choose_one_module?: string[] }).choose_one_module;
    if (choice) return choice.includes(id) ? t('Choose one', 'Un au choix') : null;
    return plan.modules.includes(id) ? true : null;
  };
  const cell = (value: true | string | null) => (value === true ? <Check aria-label={t('Included', 'Inclus')} className="mx-auto h-4 w-4 text-teal-700" />
    : value === null ? <Minus aria-label={t('Not included', 'Non inclus')} className="mx-auto h-4 w-4 text-slate-400" /> : <span className="text-xs">{value}</span>);

  return (
    <section aria-labelledby="plans-title" className="space-y-5">
      <h2 id="plans-title" className="text-2xl font-bold">{t('Plans', 'Forfaits')}</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('Who you are', 'Qui vous êtes')}>
        {AUDIENCES.map(([id, en, fr]) => <button key={id} type="button" aria-pressed={audience === id} onClick={() => setAudience(id)} className={audience === id ? 'btn-primary !px-4 !py-2' : 'btn-secondary !px-4 !py-2'}>{t(en, fr)}</button>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((plan) => (
          <article key={plan.id} className={`card flex flex-col gap-2 ${plan.highlight ? '!border-teal-700' : ''} ${selected === plan.id ? 'ring-2 ring-teal-700' : ''}`}>
            <h3 className="text-lg font-bold">{plan.name[lang]}</h3>
            <p className="text-sm text-slate-600">{plan.tagline[lang]}</p>
            <p className="text-xl font-bold">{plan.id === 'free' ? '$0' : t('Request a quote', 'Sur devis')}</p>
            <ul className="text-sm text-slate-600">
              {plan.id === 'custom' ? <li>{t('You choose modules, limits and features.', 'Vous choisissez modules, limites et fonctions.')}</li>
                : plan.id === 'free' ? <li>{plan.notes?.[lang]}{online === false ? ` ${t('Online sign-up is not open yet.', 'L’inscription en ligne n’est pas encore ouverte.')}` : ''}</li>
                : <><li>{t('Hosts per month', 'Hôtes par mois')}: <b>{limit(plan.max_nodes)}</b></li><li>{t('Code targets per month', 'Cibles de code par mois')}: <b>{limit(plan.max_repositories)}</b></li></>}
            </ul>
            {plan.licensable
              ? <button type="button" className="btn-secondary mt-auto" onClick={() => { onSelect(plan.id); document.getElementById('order')?.scrollIntoView(); }}>{t('Choose', 'Choisir')} {plan.name[lang]}</button>
              : <a className="btn-secondary mt-auto" href="/assessment/">{t('Start with the free assessment', 'Commencer par l’évaluation gratuite')}</a>}
          </article>
        ))}
      </div>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full min-w-[44rem] text-sm">
          <caption className="sr-only">{t('Plan comparison', 'Comparaison des forfaits')}</caption>
          <thead><tr className="border-b border-slate-200"><th scope="col" className="p-3 text-left">{t('Included', 'Inclus')}</th>{shown.map((p) => <th key={p.id} scope="col" className="p-3">{p.name[lang]}</th>)}</tr></thead>
          <tbody>
            {catalog.modules.map((m) => (
              <tr key={m.id} className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-semibold">{m.name[lang]}<span className="block text-xs font-normal text-slate-500">{m.summary[lang]}</span></th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{cell(hasModule(p, m.id))}</td>)}</tr>
            ))}
            {catalog.capabilities.map((c) => (
              <tr key={c.id} className="border-b border-slate-100"><th scope="row" className="p-3 text-left font-medium">{c.name[lang]}</th>{shown.map((p) => <td key={p.id} className="p-3 text-center">{cell(p.id === 'custom' ? t('Your choice', 'Au choix') : c.always ? (p.id === 'free' ? t('Preview', 'Aperçu') : true) : (p.capabilities as string[]).includes(c.id) ? true : null)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-600">{t('Every paid plan includes multi-factor sign-in, audit logs, tenant isolation and security updates. Education plans are for accredited schools, universities and research labs. Government plans are self-hosted with offline licensing; we do not claim any government security certification.', 'Tous les forfaits payants incluent l’authentification multifacteur, les journaux d’audit, l’isolation des locataires et les mises à jour de sécurité. Les forfaits Éducation sont réservés aux établissements et laboratoires reconnus. Les forfaits Gouvernement sont auto-hébergés avec licence hors ligne ; nous ne revendiquons aucune certification gouvernementale.')}</p>
    </section>
  );
}
