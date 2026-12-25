import { CONTACT } from '../components/Layout';
import LeadForm from '../components/LeadForm';
import { useT } from '../lib';

/** FR: à réviser. */
export default function Contact() {
  const { t } = useT();
  const cards: [string, string, string, string][] = [
    [t('30-minute meeting', 'Rencontre de 30 minutes'), t('A first conversation or a quick question.', 'Un premier échange ou une question rapide.'), CONTACT.meet30, t('Book 30 minutes', 'Réserver 30 minutes')],
    [t('1-hour meeting', 'Rencontre d’une heure'), t('A deeper discussion of your migration.', 'Une discussion approfondie de votre migration.'), CONTACT.meet60, t('Book 1 hour', 'Réserver 1 heure')],
    [t('Email', 'Courriel'), CONTACT.company, `mailto:${CONTACT.company}`, t('Write an email', 'Écrire un courriel')],
    ['LinkedIn', t('Follow the company and send a message.', 'Suivez l’entreprise et écrivez-nous.'), CONTACT.companyLinkedIn, t('Open LinkedIn', 'Ouvrir LinkedIn')],
  ];
  return (
    <div className="wrap space-y-8 py-10">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-bold">{t('Talk to the QGB team', 'Parlez à l’équipe QGB')}</h1>
        <p className="text-lg text-slate-700">{t('Write to us if you are planning a post-quantum migration, want to try the platform, work with us as a partner or researcher, or need to report a security or privacy matter.', 'Écrivez-nous si vous préparez une migration post-quantique, souhaitez essayer la plateforme, collaborer comme partenaire ou chercheur, ou signaler un enjeu de sécurité ou de confidentialité.')}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([title, body, href, action]) => (
          <li key={title} className="card flex flex-col gap-3">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="break-words text-sm text-slate-600">{body}</p>
            <a className="btn-secondary mt-auto" href={href} {...(href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{action}</a>
          </li>
        ))}
      </ul>
      <section aria-labelledby="send" className="max-w-3xl space-y-4">
        <h2 id="send" className="text-2xl font-bold">{t('Send us a message', 'Envoyez-nous un message')}</h2>
        <LeadForm kind="contact" submitLabel={['Send message', 'Envoyer le message']}
          done={<p className="font-semibold">{t('Thank you. Your message was saved and we will reply by email.', 'Merci. Votre message a été enregistré et nous vous répondrons par courriel.')}</p>} />
      </section>
    </div>
  );
}
