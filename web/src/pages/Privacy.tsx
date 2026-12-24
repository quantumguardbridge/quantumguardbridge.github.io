import { CONTACT } from '../components/Layout';
import { useService, useT } from '../lib';

export default function Privacy() {
  const { t } = useT();
  const online = useService();
  const items = t([
    'Report download: your email and role, encrypted in your browser and stored in a Google Sheet. Google stores only the encrypted text and the time; only we hold the key. We use them to follow up with you. Entries older than one year are removed when a newer one arrives; write to us to have yours deleted sooner.',
    'Assessment: your history stays in your browser. Completed answers are recorded without your name; if you request a roadmap, your name, email, company, message and answers are stored.',
    'Free scans: your email (to send a code and count scans), the domains you scan and the result’s key-exchange group.',
    'Orders: company, billing email and, for self-hosted licences, tenant name, tenant ID and hardware ID. Card payments are handled entirely by Stripe.',
    'These records are encrypted at rest (AES-256-GCM). Only an administrator can decrypt them, and each access is logged.',
    'Network addresses are used for rate limiting as keyed hashes. Administrator sign-ins record the address.',
    'Records other than orders are deleted after the retention period (one year by default).',
  ], [
    'Téléchargement du rapport : votre courriel et votre rôle, chiffrés dans votre navigateur et conservés dans une feuille Google. Google n’y voit que le texte chiffré et l’heure ; nous seuls détenons la clé. Ils nous servent à vous recontacter. Les entrées de plus d’un an sont supprimées à l’arrivée d’une nouvelle ; écrivez-nous pour supprimer la vôtre plus tôt.',
    'Évaluation : votre historique reste dans votre navigateur. Les réponses terminées sont enregistrées sans votre nom ; si vous demandez une feuille de route, vos nom, courriel, entreprise, message et réponses sont conservés.',
    'Analyses gratuites : votre courriel (envoi du code et décompte), les domaines analysés et le groupe d’échange de clés obtenu.',
    'Commandes : entreprise, courriel de facturation et, pour les licences auto-hébergées, le nom et l’identifiant de l’organisation et l’identifiant matériel. Les paiements par carte sont entièrement traités par Stripe.',
    'Ces enregistrements sont chiffrés au repos (AES-256-GCM). Seul un administrateur peut les déchiffrer, et chaque accès est journalisé.',
    'Les adresses réseau servent à limiter le débit sous forme d’empreintes calculées avec une clé secrète. Les connexions administrateur enregistrent l’adresse.',
    'Les enregistrements autres que les commandes sont supprimés après la période de conservation (un an par défaut).',
  ]);
  return (
    <div className="wrap max-w-3xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">{t('Privacy', 'Confidentialité')}</h1>
      {online === false && <p className="card">{t('Online scans, orders and roadmap requests are not open yet, so the only information this website sends us is what you enter to download a report. If you email us, we receive it in our mailbox. The points below about scans and orders apply once those services open.', 'Les analyses, commandes et demandes de feuille de route en ligne ne sont pas encore ouvertes : les seuls renseignements que ce site nous envoie sont ceux que vous saisissez pour télécharger un rapport. Si vous nous écrivez, nous les recevons dans notre boîte courriel. Les points ci-dessous sur les analyses et les commandes s’appliqueront à l’ouverture de ces services.')}</p>}
      <ul className="card list-disc space-y-2 pl-10">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      <p>{t('To see, correct or delete your information, write to', 'Pour consulter, corriger ou supprimer vos renseignements, écrivez à')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a>.</p>
    </div>
  );
}
