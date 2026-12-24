import { CONTACT } from '../components/Layout';
import { useT } from '../lib';

export default function Privacy() {
  const { t } = useT();
  const items = t([
    'Assessment: your history stays in your browser. Completed answers are recorded without your name; if you request a roadmap, your name, email, company, message and answers are stored.',
    'Free scans: your email (to send a code and count scans), the domains you scan and the result’s key-exchange group.',
    'Orders: company, billing email and, for self-hosted licences, tenant name, tenant ID and hardware ID. Card payments are handled entirely by Stripe.',
    'These records are encrypted at rest (AES-256-GCM). Only an administrator can decrypt them, and each access is logged.',
    'Network addresses are used for rate limiting as keyed hashes. Administrator sign-ins record the address.',
    'Records other than orders are deleted after the retention period (one year by default).',
  ], [
    'Évaluation : votre historique reste dans votre navigateur. Les réponses terminées sont enregistrées sans votre nom ; si vous demandez une feuille de route, vos nom, courriel, entreprise, message et réponses sont conservés.',
    'Analyses gratuites : votre courriel (envoi du code et décompte), les domaines analysés et le groupe d’échange de clés obtenu.',
    'Commandes : entreprise, courriel de facturation et, pour les licences auto-hébergées, nom et ID du locataire et ID matériel. Les paiements par carte sont entièrement traités par Stripe.',
    'Ces enregistrements sont chiffrés au repos (AES-256-GCM). Seul un administrateur peut les déchiffrer, et chaque accès est journalisé.',
    'Les adresses réseau servent à limiter le débit sous forme de hachés à clé. Les connexions administrateur enregistrent l’adresse.',
    'Les enregistrements autres que les commandes sont supprimés après la période de conservation (un an par défaut).',
  ]);
  return (
    <div className="wrap max-w-3xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">{t('Privacy', 'Confidentialité')}</h1>
      <ul className="card list-disc space-y-2 pl-10">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      <p>{t('To see, correct or delete your information, write to', 'Pour consulter, corriger ou supprimer vos renseignements, écrivez à')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a>.</p>
    </div>
  );
}
