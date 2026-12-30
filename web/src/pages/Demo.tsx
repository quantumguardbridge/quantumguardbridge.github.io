import { CONTACT } from '../components/Layout';
import LeadForm from '../components/LeadForm';
import { useT } from '../lib';

/** Only what the product offers today, as described elsewhere on this site and in shared/plans.json. FR: à réviser. */
export default function Demo() {
  const { t, to } = useT();
  const topics: [string, string][] = [
    [t('Discovery', 'Repérage'), t('Scans of TLS endpoints, source code, dependencies and libraries. OT devices and captured traffic, depending on the plan.', 'Analyse des points d’accès TLS, du code source, des dépendances et des bibliothèques. Équipements industriels et trafic capturé, selon le forfait.')],
    [t('CBOM', 'CBOM'), t('A cryptographic bill of materials showing what depends on what, with CycloneDX export.', 'Un inventaire cryptographique qui montre les dépendances, avec exportation au format CycloneDX.')],
    [t('Dependencies', 'Dépendances'), t('Which scanned services use a given key or library, with what was and was not covered (plans with CBOM export; version 3.5.0, in pilot).', 'Quels services analysés utilisent une clé ou une bibliothèque donnée, avec ce qui a été couvert ou non (forfaits avec exportation CBOM; version 3.5.0, en projet pilote).')],
    [t('Verification', 'Vérification'), t('Testing TLS and SSH services again after a change, with signed evidence (paid plans with the migration programme; version 3.5.0, in pilot).', 'Nouveaux tests des services TLS et SSH après une modification, avec preuves signées (forfaits payants avec le programme de migration; version 3.5.0, en projet pilote).')],
    [t('Prioritization', 'Priorisation'), t('Ranking what to change first, according to how long your data must stay secret.', 'Déterminer quoi remplacer en premier, selon la durée pendant laquelle vos données doivent rester secrètes.')],
    [t('Roadmap', 'Feuille de route'), t('The migration programme, supplier register and planner.', 'Le programme de migration, le registre des fournisseurs et le planificateur.')],
    [t('Reporting', 'Rapports'), t('Inventory and full reports on where your migration stands.', 'Rapports d’inventaire complets sur l’avancement de votre migration.')],
  ];
  return (
    <div className="wrap space-y-8 py-10">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-bold">{t('Book a demo', 'Réserver une démonstration')}</h1>
        <p className="text-lg text-slate-700">{t('In 30 minutes we show you how the self-hosted platform works today.', 'En 30 minutes, nous vous montrons comment fonctionne aujourd’hui la plateforme installée sur vos serveurs.')}</p>
        <p>{t('Not ready for a demo?', 'Pas encore prêt pour une démonstration?')} <a className="font-semibold underline" href={to('/assessment/')}>{t('Take the free readiness assessment', 'Faites l’autoévaluation gratuite')}</a>.</p>
      </header>
      <section aria-labelledby="covers" className="space-y-4">
        <h2 id="covers" className="text-2xl font-bold">{t('What the demo covers', 'Au programme de la démonstration')}</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {topics.map(([title, body]) => <li key={title} className="card !p-4"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm text-slate-600">{body}</p></li>)}
        </ol>
      </section>
      <section aria-labelledby="request" className="max-w-3xl space-y-4">
        <h2 id="request" className="text-2xl font-bold">{t('Request your demo', 'Demandez votre démonstration')}</h2>
        <LeadForm kind="demo" submitLabel={['Request the demo', 'Demander la démonstration']}
          done={<>
            <p className="font-semibold">{t('Thank you. Your request was saved. Now choose a time.', 'Merci. Votre demande a été enregistrée. Choisissez maintenant un moment.')}</p>
            <a className="btn-primary" href={CONTACT.meet30} target="_blank" rel="noopener noreferrer">{t('Book the 30-minute demo', 'Réserver la démonstration de 30 minutes')}</a>
          </>} />
      </section>
    </div>
  );
}
