import { CONTACT } from '../components/Layout';
import { useService, useT } from '../lib';

// Name and title of the person responsible for the protection of personal information (Quebec, Law 25). Fill in before publishing.
const PRIVACY_OFFICER: { name: string; en: string; fr: string } | null = null;

/** FR: à réviser. */
export default function Privacy() {
  const { t } = useT();
  const online = useService();
  const items = t([
    'Local prices: when you open the plans page, your browser sends your network (IP) address to GeoJS (get.geojs.io, delivered through Cloudflare) to estimate your country and province, and downloads exchange rates from ExchangeRate-API (open.er-api.com). Both are outside our control and may be outside Quebec and Canada. We use the result only to show estimated local prices and taxes on that page; we do not store it or add it to your order.',
    'Report download: your email and role, used to follow up with you.',
    'Contact form: your full name, work email, organization (optional), inquiry type and message, used to answer you.',
    'Demo request: your name, work email, organization, role, sector (optional), deployment preference (optional) and main concern (optional), used to prepare and arrange your demo.',
    'Marketing: the contact and demo forms record whether you ticked the optional box. We send news only if you did, and you can withdraw at any time by writing to us.',
    'License order (self-hosted): company, billing email, country and province (for sales tax), the plan you choose and, if you give them, tenant name, tenant ID and hardware ID, used to invoice you and issue your license.',
    'These forms are encrypted in your browser and stored in a Google Sheet on Google’s servers, which may be outside Quebec and Canada. Google sees the encrypted text, the time and which form was used; only we hold the key. We receive an email alert that contains no personal information. A daily cleanup deletes entries after 12 months.',
    'Our management system, hosted on Amazon Web Services in the United States, collects and decrypts contact, demo and order entries so we can act on them. Contact and demo records there are deleted after 12 months; orders are kept. Write to us to have yours deleted sooner.',
    'Meeting bookings are made on Google Calendar, under Google’s own privacy terms.',
    'Assessment: your history stays in your browser. Completed answers are recorded without your name; if you request a roadmap, your name, email, company, message and answers are stored.',
    'Free scans: your email (to send a code and count scans), the domains you scan and the result’s key-exchange group.',
    'Orders: company, billing email, country and province and, for self-hosted licences, tenant name, tenant ID and hardware ID. Card payments are handled entirely by Stripe.',
    'Records kept by our online service are encrypted at rest (AES-256-GCM). Only an administrator can decrypt them, and each access is logged.',
    'Network addresses are used for rate limiting as keyed hashes. Administrator sign-ins record the address.',
    'The assessment, scan and roadmap records kept by our online service are deleted after its retention period (one year by default); orders are kept.',
  ], [
    'Prix locaux : à l’ouverture de la page des forfaits, votre navigateur transmet votre adresse réseau (IP) à GeoJS (get.geojs.io, diffusé par Cloudflare) pour estimer votre pays et votre province, et télécharge les taux de change d’ExchangeRate-API (open.er-api.com). Ces services sont indépendants de nous et peuvent être situés hors du Québec et du Canada. Le résultat sert uniquement à afficher sur cette page des prix et des taxes estimés ; nous ne le conservons pas et ne l’ajoutons pas à votre commande.',
    'Téléchargement du rapport : votre courriel et votre rôle, pour vous recontacter.',
    'Formulaire de contact : votre nom complet, courriel professionnel, organisation (facultatif), type de demande et message, pour vous répondre.',
    'Demande de démonstration : votre nom, courriel professionnel, organisation, rôle, secteur (facultatif), mode de déploiement souhaité (facultatif) et principale préoccupation (facultatif), pour préparer et planifier votre démonstration.',
    'Communications promotionnelles : les formulaires de contact et de démonstration indiquent si vous avez coché la case facultative. Nous n’envoyons des nouvelles que dans ce cas, et vous pouvez retirer votre consentement en tout temps en nous écrivant.',
    'Commande de licence (auto-hébergée) : entreprise, courriel de facturation, pays et province (pour les taxes de vente), forfait choisi et, si vous les indiquez, nom et identifiant de l’organisation et identifiant matériel, pour vous facturer et délivrer votre licence.',
    'Les données de ces formulaires sont chiffrées dans votre navigateur puis conservées dans une feuille Google, sur des serveurs de Google qui peuvent être situés hors du Québec et du Canada. Google voit le texte chiffré, l’heure et le formulaire utilisé ; nous seuls détenons la clé. Nous recevons un avis par courriel qui ne contient aucun renseignement personnel. Un nettoyage quotidien supprime les entrées après 12 mois.',
    'Notre système de gestion, hébergé chez Amazon Web Services aux États-Unis, recueille et déchiffre les messages, les demandes de démonstration et les commandes afin d’y donner suite. Les messages et demandes de démonstration y sont supprimés après 12 mois ; les commandes sont conservées. Écrivez-nous pour supprimer les vôtres plus tôt.',
    'Les rendez-vous sont pris dans Google Agenda, selon les conditions de confidentialité de Google.',
    'Évaluation : votre historique reste dans votre navigateur. Les réponses terminées sont enregistrées sans votre nom ; si vous demandez une feuille de route, vos nom, courriel, entreprise, message et réponses sont conservés.',
    'Analyses gratuites : votre courriel (envoi du code et décompte), les domaines analysés et le groupe d’échange de clés obtenu.',
    'Commandes : entreprise, courriel de facturation, pays et province et, pour les licences auto-hébergées, le nom et l’identifiant de l’organisation et l’identifiant matériel. Les paiements par carte sont entièrement traités par Stripe.',
    'Les enregistrements de notre service en ligne sont chiffrés au repos (AES-256-GCM). Seul un administrateur peut les déchiffrer, et chaque accès est journalisé.',
    'Les adresses réseau servent à limiter le débit sous forme d’empreintes calculées avec une clé secrète. Les connexions administrateur enregistrent l’adresse.',
    'Les évaluations, analyses et demandes de feuille de route conservées par notre service en ligne sont supprimées après sa période de conservation (un an par défaut) ; les commandes sont conservées.',
  ]);
  return (
    <div className="wrap max-w-3xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">{t('Privacy', 'Confidentialité')}</h1>
      {online === false && <p className="card">{t('Online scans, orders and roadmap requests are not open yet, so apart from the local-price lookup described below, the only information this website sends us is what you enter in the report download, contact, demo and license order forms. If you email us, we receive it in our mailbox. The points below about scans and orders apply once those services open.', 'Les analyses, commandes et demandes de feuille de route en ligne ne sont pas encore ouvertes : à part la recherche des prix locaux décrite ci-dessous, les seuls renseignements que ce site nous envoie sont ceux que vous saisissez dans les formulaires de téléchargement de rapport, de contact, de démonstration et de commande de licence. Si vous nous écrivez, nous les recevons dans notre boîte courriel. Les points ci-dessous sur les analyses et les commandes s’appliqueront à l’ouverture de ces services.')}</p>}
      <ul className="card list-disc space-y-2 pl-10">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      <p>{PRIVACY_OFFICER ? t(`Person responsible for the protection of personal information: ${PRIVACY_OFFICER.name}, ${PRIVACY_OFFICER.en}.`, `Personne responsable de la protection des renseignements personnels : ${PRIVACY_OFFICER.name}, ${PRIVACY_OFFICER.fr}.`) : t('To reach the person responsible for the protection of personal information, use the address below.', 'Pour joindre la personne responsable de la protection des renseignements personnels, utilisez l’adresse ci-dessous.')}</p>
      <p>{t('To see, correct or delete your information, write to', 'Pour consulter, corriger ou supprimer vos renseignements, écrivez à')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a>.</p>
    </div>
  );
}
