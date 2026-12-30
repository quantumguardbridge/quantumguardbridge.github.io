import { useT } from '../lib';
import { useSeen } from './useSeen';

type Step = [name: string, owner: string, date: string, evidence: string, yours?: boolean];

function Item({ n, step }: { n: number; step: Step }) {
  const { t } = useT();
  const { ref, seen } = useSeen<HTMLLIElement>(0.6);
  const [name, owner, date, evidence, yours] = step;
  return (
    <li ref={ref} className={`step ${seen ? 'seen' : ''}`}>
      <span aria-hidden="true" className="step-dot">{n}</span>
      <div className="card !p-4">
        <h3 className="font-serif text-lg font-bold"><span className="sr-only">{n}. </span>{name}</h3>
        {yours && <p className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{t('Your team does this; the platform records it', 'Votre équipe s’en charge ; la plateforme en garde la trace')}</p>}
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
          <dt className="text-slate-600">{t('Owner', 'Responsable')}</dt><dd>{owner}</dd>
          <dt className="text-slate-600">{t('Date', 'Échéance')}</dt><dd className="tabular-nums">{date}</dd>
          <dt className="text-slate-600">{t('Evidence', 'Preuve')}</dt><dd>{evidence}</dd>
        </dl>
      </div>
    </li>
  );
}

export default function Steps() {
  const { t } = useT();
  const ciso = t('CISO', 'Responsable de la sécurité (CISO)');
  const sec = t('Security team', 'Équipe de sécurité');
  const infra = t('Infrastructure team', 'Équipe d’infrastructure');
  const steps: Step[] = [
    [t('Governance', 'Gouvernance'), ciso, '2027-01-29', t('Approved charter and named owners', 'Mandat approuvé et responsables désignés')],
    [t('Discovery', 'Repérage'), sec, '2027-03-31', t('Scan reports', 'Rapports d’analyse')],
    [t('Inventory and CBOM', 'Inventaire et CBOM'), sec, '2027-05-28', t('CycloneDX CBOM export', 'Export CBOM CycloneDX')],
    [t('Data and risk', 'Données et risques'), t('Data owners', 'Propriétaires des données'), '2027-06-30', t('Secrecy lifetime for each data set', 'Durée de confidentialité de chaque jeu de données')],
    [t('Suppliers', 'Fournisseurs'), t('Procurement', 'Approvisionnement'), '2027-09-30', t('Supplier register and replies', 'Registre des fournisseurs et réponses')],
    [t('Priorities and roadmap', 'Priorités et feuille de route'), ciso, '2027-11-30', t('Migration waves and roadmap', 'Vagues de migration et feuille de route')],
    [t('Testing', 'Tests'), infra, '2028-06-30', t('Your test results', 'Vos résultats de tests'), true],
    [t('Deployment', 'Déploiement'), infra, '2030-06-28', t('Your change records', 'Vos dossiers de changement'), true],
    [t('Verification and agility', 'Vérification et crypto-agilité'), sec, '2030-10-31', t('Your verification results', 'Vos résultats de vérification'), true],
    [t('Reporting', 'Reddition de comptes'), ciso, '2030-12-13', t('Progress report', 'Rapport d’avancement')],
  ];
  return (
    <>
      <p className="example">{t('Illustrative example: owners, dates and evidence are sample data.', 'Exemple illustratif : les responsables, les dates et les preuves sont fictifs.')}</p>
      <ol className="timeline mt-6">{steps.map((s, i) => <Item key={s[0]} n={i + 1} step={s} />)}</ol>
    </>
  );
}
