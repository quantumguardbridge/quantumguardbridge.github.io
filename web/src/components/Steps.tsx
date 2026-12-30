import { useT } from '../lib';
import { useSeen } from './useSeen';

type Step = [name: string, owner: string, evidence: string, yours?: boolean];

function Item({ n, step }: { n: number; step: Step }) {
  const { t } = useT();
  const { ref, seen } = useSeen<HTMLLIElement>(0.6);
  const [name, owner, evidence, yours] = step;
  return (
    <li ref={ref} className={`step ${seen ? 'seen' : ''}`}>
      <span aria-hidden="true" className="step-dot">{n}</span>
      <div className="card !p-4">
        <h3 className="font-serif text-lg font-bold"><span className="sr-only">{n}. </span>{name}</h3>
        {yours && <p className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{t('Your team does this; the platform records it', 'Votre équipe s’en charge ; la plateforme en garde la trace')}</p>}
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
          <dt className="text-slate-600">{t('Owner', 'Responsable')}</dt><dd>{owner}</dd>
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
    [t('Governance', 'Gouvernance'), ciso, t('Approved charter and named owners', 'Mandat approuvé et responsables désignés')],
    [t('Discovery', 'Repérage'), sec, t('Scan reports', 'Rapports d’analyse')],
    [t('Inventory and CBOM', 'Inventaire et CBOM'), sec, t('CycloneDX CBOM export', 'Export CBOM CycloneDX')],
    [t('Data and risk', 'Données et risques'), t('Data owners', 'Propriétaires des données'), t('Secrecy lifetime for each data set', 'Durée de confidentialité de chaque jeu de données')],
    [t('Suppliers', 'Fournisseurs'), t('Procurement', 'Approvisionnement'), t('Supplier register and replies', 'Registre des fournisseurs et réponses')],
    [t('Priorities and roadmap', 'Priorités et feuille de route'), ciso, t('Migration waves and roadmap', 'Vagues de migration et feuille de route')],
    [t('Testing', 'Tests'), infra, t('Your test results', 'Vos résultats de tests'), true],
    [t('Deployment', 'Déploiement'), infra, t('Your change records', 'Vos dossiers de changement'), true],
    [t('Verification and agility', 'Vérification et crypto-agilité'), sec, t('Signed TLS and SSH re-tests (3.5.0, in pilot), with your other results', 'Nouveaux tests TLS et SSH signés (3.5.0, en projet pilote) et vos autres résultats')],
    [t('Reporting', 'Reddition de comptes'), ciso, t('Progress report', 'Rapport d’avancement')],
  ];
  return (
    <>
      <p className="example">{t('Illustrative example: owners and evidence are sample data.', 'Exemple illustratif : les responsables et les preuves sont fictifs.')}</p>
      <ol className="timeline mt-6">{steps.map((s, i) => <Item key={s[0]} n={i + 1} step={s} />)}</ol>
    </>
  );
}
