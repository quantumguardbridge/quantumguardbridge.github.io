import { CONTACT } from '../components/Layout';
import { useT } from '../lib';

// Name and title of the person responsible for the protection of personal information (Quebec, Law 25). Fill in before publishing.
const PRIVACY_OFFICER: { name: string; en: string; fr: string } | null = null;

/** FR: à réviser. */
export default function Privacy() {
  const { t } = useT();
  const items = t([
    'What you send us: the contact, demo, report download and licence order forms collect what you type in them, such as your name, work email and organization. We use it only to answer you, or to invoice you and issue your licence. We send news only if you tick the optional box, and you can withdraw at any time.',
    'Where it goes: your browser encrypts these forms before sending them. They are stored in a Google Sheet, then collected by our management system on Amazon Web Services in the United States, so they may be kept outside Quebec and Canada. Contact and demo entries are deleted after 12 months; orders are kept. Meeting bookings are made on Google Calendar.',
    'Local prices: the plans page sends your IP address to GeoJS (get.geojs.io) to estimate your country and province, and downloads exchange rates from ExchangeRate-API (open.er-api.com). Both may be outside Canada. We do not store the result.',
    'Readiness assessment: your history stays in your browser. Completed answers are recorded without your name; if you request a roadmap, your name, email, company, message and answers are stored.',
    'Online scans and card payments, when open: we keep your email, the domains you scan, the results and your order details, encrypted at rest. Card payments are handled by Stripe. Network addresses are used to limit abuse, and administrator sign-ins record them.',
  ], [
    'Ce que vous nous envoyez : les formulaires de contact, de démonstration, de téléchargement de rapport et de commande de licence recueillent ce que vous y saisissez, comme votre nom, votre courriel professionnel et votre organisation. Nous l’utilisons uniquement pour vous répondre, ou pour vous facturer et délivrer votre licence. Nous n’envoyons des nouvelles que si vous cochez la case facultative, et vous pouvez retirer votre consentement en tout temps.',
    'Où vont ces renseignements : votre navigateur chiffre ces formulaires avant l’envoi. Ils sont conservés dans une feuille Google, puis recueillis par notre système de gestion chez Amazon Web Services aux États-Unis ; ils peuvent donc être conservés hors du Québec et du Canada. Les messages et demandes de démonstration sont supprimés après 12 mois ; les commandes sont conservées. Les rendez-vous sont pris dans Google Agenda.',
    'Prix locaux : la page des forfaits transmet votre adresse IP à GeoJS (get.geojs.io) pour estimer votre pays et votre province, et télécharge les taux de change d’ExchangeRate-API (open.er-api.com). Ces services peuvent être situés hors du Canada. Nous ne conservons pas le résultat.',
    'Autoévaluation : votre historique reste dans votre navigateur. Les réponses terminées sont enregistrées sans votre nom ; si vous demandez une feuille de route, vos nom, courriel, entreprise, message et réponses sont conservés.',
    'Analyses en ligne et paiements par carte, à leur ouverture : nous conservons votre courriel, les domaines analysés, les résultats et les renseignements de commande, chiffrés au repos. Les paiements par carte sont traités par Stripe. Les adresses réseau servent à limiter les abus, et les connexions administrateur les enregistrent.',
  ]);
  return (
    <div className="wrap max-w-3xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">{t('Privacy', 'Confidentialité')}</h1>
      <ul className="card list-disc space-y-2 pl-10">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      <p>{PRIVACY_OFFICER ? t(`Person responsible for the protection of personal information: ${PRIVACY_OFFICER.name}, ${PRIVACY_OFFICER.en}.`, `Personne responsable de la protection des renseignements personnels : ${PRIVACY_OFFICER.name}, ${PRIVACY_OFFICER.fr}.`) : t('To reach the person responsible for the protection of personal information, use the address below.', 'Pour joindre la personne responsable de la protection des renseignements personnels, utilisez l’adresse ci-dessous.')}</p>
      <p>{t('To see, correct or delete your information, write to', 'Pour consulter, corriger ou supprimer vos renseignements, écrivez à')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a>.</p>
    </div>
  );
}
