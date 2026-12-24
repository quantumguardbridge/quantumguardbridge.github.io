import { CONTACT } from '../components/Layout';
import { useT } from '../lib';

export default function About() {
  const { t } = useT();
  const work: [string, string][] = [
    [t('Find', 'Repérer'), t('Locate the cryptography your systems depend on: certificates, key exchange, libraries and source code.', 'Repérer la cryptographie dont vos systèmes dépendent : certificats, échange de clés, bibliothèques et code source.')],
    [t('Prioritize', 'Prioriser'), t('Rank what to change first, according to how long your data must stay secret.', 'Déterminer quoi remplacer en premier, selon la durée pendant laquelle vos données doivent rester secrètes.')],
    [t('Migrate', 'Migrer'), t('Plan the move to the NIST post-quantum standards (FIPS 203, 204 and 205) and keep a record of the evidence.', 'Planifier le passage aux normes post-quantiques du NIST (FIPS 203, 204 et 205) et conserver les preuves.')],
  ];
  const principles: [string, string][] = [
    [t('Evidence, not promises', 'Des preuves, pas des promesses'), t('We separate what we verified from what a scan cannot see.', 'Nous distinguons ce que nous avons vérifié de ce qu’une analyse ne peut pas voir.')],
    [t('Your data stays with you', 'Vos données restent chez vous'), t('The platform runs on your own servers, with offline licensing for isolated networks.', 'La plateforme s’installe sur vos serveurs, avec une licence hors ligne pour les réseaux isolés.')],
    [t('Open standards', 'Des normes ouvertes'), t('NIST algorithms and CycloneDX cryptographic bills of materials.', 'Algorithmes du NIST et inventaires cryptographiques au format CycloneDX.')],
  ];
  const cards = (items: [string, string][]) => (
    <ul className="grid gap-4 md:grid-cols-3">{items.map(([name, body]) => <li key={name} className="card"><h3 className="font-semibold">{name}</h3><p className="mt-2 text-slate-600">{body}</p></li>)}</ul>
  );
  return (
    <div className="wrap space-y-12 py-10">
      <header className="max-w-3xl space-y-4">
        <h1 className="text-4xl font-bold">{t('About QuantumGuard Bridge', 'À propos de QuantumGuard Bridge')}</h1>
        <p className="text-lg text-slate-700">{t('QuantumGuard Bridge was founded in November 2025. We won the Polytechnique Montréal Cybersecurity Competition.', 'QuantumGuard Bridge a été fondée en novembre 2025. Nous avons remporté la compétition de cybersécurité de Polytechnique Montréal.')}</p>
      </header>
      <section aria-labelledby="mission" className="card border-l-4 !border-l-teal-700">
        <h2 id="mission" className="text-2xl font-bold">{t('Our mission', 'Notre mission')}</h2>
        <p className="mt-3 text-lg">{t('To help companies and organizations stay secure in the quantum era.', 'Aider les entreprises et les organisations à rester protégées à l’ère quantique.')}</p>
      </section>
      <section aria-labelledby="why" className="max-w-3xl space-y-3">
        <h2 id="why" className="text-2xl font-bold">{t('Why it matters now', 'Pourquoi agir maintenant')}</h2>
        <p className="text-slate-700">{t('A sufficiently powerful quantum computer would break today’s widely used public-key cryptography, including RSA and elliptic curves. Data intercepted today could be stored and decrypted later. Migrating takes years, so it starts with knowing what you have.', 'Un ordinateur quantique assez puissant briserait la cryptographie à clé publique largement utilisée aujourd’hui, dont RSA et les courbes elliptiques. Des données interceptées aujourd’hui pourraient être conservées puis déchiffrées plus tard. La migration prend des années : elle commence par savoir ce que vous avez.')}</p>
      </section>
      <section aria-labelledby="do" className="space-y-4">
        <h2 id="do" className="text-2xl font-bold">{t('What we do', 'Ce que nous faisons')}</h2>
        {cards(work)}
      </section>
      <section aria-labelledby="principles" className="space-y-4">
        <h2 id="principles" className="text-2xl font-bold">{t('How we work', 'Notre façon de travailler')}</h2>
        {cards(principles)}
      </section>
      <section aria-labelledby="start" className="card space-y-4">
        <h2 id="start" className="text-2xl font-bold">{t('Start with a free assessment', 'Commencez par une autoévaluation gratuite')}</h2>
        <p className="text-slate-600">{t('24 questions, about 10 minutes. (The questionnaire is in English.)', '24 questions, environ 10 minutes. (Le questionnaire est offert en anglais seulement.)')}</p>
        <div className="flex flex-wrap gap-3">
          <a className="btn-primary" href="/assessment/">{t('Start Assessment', 'Commencer')}</a>
          <a className="btn-secondary" href={CONTACT.companyLinkedIn} target="_blank" rel="noopener noreferrer">{t('Follow us on LinkedIn', 'Suivez-nous sur LinkedIn')}</a>
          <a className="btn-secondary" href={`mailto:${CONTACT.company}`}>{t('Contact us', 'Écrivez-nous')}</a>
        </div>
      </section>
    </div>
  );
}
