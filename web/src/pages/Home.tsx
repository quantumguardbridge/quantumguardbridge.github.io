import * as Accordion from '@radix-ui/react-accordion';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import Hero from '../components/Hero';
import { CONTACT } from '../components/Layout';
import { ArticleCards, NewsList } from './Insights';
import { CbomGraph, HndlTimeline } from '../components/Visuals';
import { useT } from '../lib';
import { money, ORDERABLE } from '../components/Plans';

const ENTRY_PRICE = Math.min(...ORDERABLE.flatMap((p) => (p.price_year ? [p.price_year] : [])));

export default function Home() {
  const { t, to } = useT();
  const still = useReducedMotion();
  const rise = still ? {} : { initial: { y: 14 }, whileInView: { y: 0 }, viewport: { once: true }, transition: { duration: 0.4 } };

  const steps = [t('Governance', 'Gouvernance'), t('Discovery', 'Repérage'), t('Inventory and CBOM', 'Inventaire et CBOM'), t('Data and risk', 'Données et risques'), t('Suppliers', 'Fournisseurs'), t('Priorities and roadmap', 'Priorités et feuille de route'), t('Testing', 'Tests'), t('Deployment', 'Déploiement'), t('Verification and agility', 'Vérification et crypto-agilité'), t('Reporting', 'Reddition de comptes')];
  const audiences: [string, string][] = [
    [t('Individuals', 'Particuliers'), t('One module for consultants and researchers.', 'Un module, pour les consultants et les chercheurs.')],
    [t('Small and medium business', 'PME'), t('Network and code, sized to your team.', 'Réseau et code source, selon la taille de votre équipe.')],
    [t('Enterprise', 'Grandes entreprises'), t('Every module, integrations and no monthly limits.', 'Tous les modules et toutes les intégrations, sans limite mensuelle.')],
    [t('Government', 'Gouvernement'), t('Self-hosted with offline licensing.', 'Sur vos serveurs, avec une licence hors ligne.')],
    [t('Education', 'Éducation'), t('For universities, colleges and labs.', 'Pour les universités, les collèges et les laboratoires.')],
  ];
  const deadlines: [string, string][] = [
    ['2030', t('NIST IR 8547: RSA, ECDSA, EdDSA and ECDH are deprecated after 2030.', 'NIST IR 8547 : RSA, ECDSA, EdDSA et ECDH sont désuets après 2030.')],
    ['31.12.2030', t('US federal high-value and high-impact systems: key establishment.', 'Systèmes fédéraux américains critiques : échange de clés post-quantique exigé.')],
    ['31.12.2031', t('The same systems: digital signatures.', 'Les mêmes systèmes : signatures post-quantiques exigées.')],
    ['2033', t('CNSA 2.0 (US National Security Systems): web servers use it exclusively.', 'CNSA 2.0 (systèmes de sécurité nationale américains) : les serveurs Web doivent l’utiliser exclusivement.')],
    ['2035', t('NIST IR 8547: those algorithms are disallowed after 2035.', 'NIST IR 8547 : ces algorithmes sont interdits après 2035.')],
  ];
  const services: [string, string][] = [
    [t('Secure network and service architecture', 'Architecture sécurisée des réseaux et des services'), t('Zero-trust network design and integration of cryptographic protocols, with end-to-end service security.', 'Conception de réseaux à vérification systématique (« zero trust »), intégration des protocoles cryptographiques et sécurité de bout en bout.')],
    [t('Post-quantum migration strategy', 'Stratégie de migration post-quantique'), t('Crypto-agile frameworks based on the NIST PQC standards: roadmaps, CBOM analysis and migration paths.', 'Démarche crypto-agile fondée sur les normes post-quantiques du NIST : feuille de route, analyse du CBOM et plan de migration.')],
    [t('Risk, governance and compliance', 'Risque, gouvernance et conformité'), t('Threat modelling, risk assessment and governance for long-term cryptographic resilience.', 'Modélisation des menaces, analyse des risques et gouvernance, pour une protection cryptographique durable.')],
  ];
  const feature = (number: string, title: string, body: string, visual: JSX.Element) => (
    <motion.article {...rise} className="card flex flex-col gap-4">
      <p className="font-serif text-3xl font-bold text-cobalt-600">{number}</p>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="text-slate-600">{body}</p>
      <div className="mt-auto">{visual}</div>
    </motion.article>
  );

  return (
    <>
      <Hero />

      <section aria-labelledby="journey" className="wrap py-14">
        <h2 id="journey" className="text-3xl font-bold">{t('The whole migration, in ten steps', 'La migration complète en dix étapes')}</h2>
        <p className="mt-2 text-slate-600">{t('The platform tracks each step with an owner, a date and the evidence it holds. Testing, deployment and verification remain your team’s work: the platform records them, it does not claim them.', 'Pour chaque étape, la plateforme indique le responsable, l’échéance et les preuves disponibles. Les tests, le déploiement et la vérification relèvent de votre équipe : la plateforme en garde la trace, sans les effectuer à sa place.')}</p>
        <ol className="mt-8 grid gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((name, i) => (
            <li key={name} className="border-t-2 border-teal-700 pr-4 pt-3"><span className="font-serif text-xl font-bold text-teal-700">{i + 1}</span><span className="block font-semibold">{name}</span></li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="who" className="wrap pb-14">
        <h2 id="who" className="text-3xl font-bold">{t('A plan for every size', 'Un forfait pour chaque type d’organisation')}</h2>
        <p className="mt-2 text-slate-600">{t(`Available today: self-hosted on your own servers, from ${money(ENTRY_PRICE, 'en')} a year.`, `Offert dès maintenant : installation sur vos serveurs, à partir de ${money(ENTRY_PRICE, 'fr')} par an.`)} <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{t('Cloud SaaS: Coming Soon', 'SaaS : bientôt offert')}</span></p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {audiences.map(([name, body]) => <li key={name} className="card !p-4"><a className="block" href={to('/upgrade/')}><b className="block">{name}</b><span className="text-sm text-slate-600">{body}</span></a></li>)}
        </ul>
      </section>

      <section id="platform" className="wrap grid gap-5 md:grid-cols-2">
        {feature('01', t('Global PQC migration deadlines', 'Les grandes échéances de la migration post-quantique'), t('Dates that already shape procurement and planning.', 'Ces dates influencent déjà les achats et la planification.'), (
          <ul className="space-y-2 border-l-2 border-cobalt-600 pl-4 text-sm">
            {deadlines.map(([when, what]) => <li key={when + what}><b className="tabular-nums">{when}</b> · {what}</li>)}
          </ul>
        ))}
        {feature('02', t('PQC intelligence', 'Analyse et inventaire'), t('Scan your TLS endpoints and source code, then get a CycloneDX cryptographic bill of materials showing what depends on what.', 'Analysez vos serveurs TLS et votre code source, puis obtenez un inventaire cryptographique au format CycloneDX (CBOM) qui montre les dépendances.'), <CbomGraph label={t('Illustrative cryptographic dependency graph', 'Graphe de dépendances cryptographiques (illustration)')} />)}
        {feature('03', t('Quantum threat: harvest now, decrypt later', 'La menace : récolter aujourd’hui, déchiffrer demain'), t('Traffic recorded today can be read once a capable quantum computer exists. If data must stay secret for years, key exchange is the first thing to change.', 'Les communications interceptées aujourd’hui pourront être déchiffrées dès qu’un ordinateur quantique assez puissant existera. Si vos données doivent rester secrètes pendant des années, commencez par remplacer l’échange de clés.'), <HndlTimeline label={t('Harvest now, decrypt later timeline', 'Chronologie : récolter aujourd’hui, déchiffrer demain')} today={t('recorded today', 'enregistré')} record={t('stored until it can be decrypted', 'conservé jusqu’au déchiffrement')} later={t('possible decryption', 'déchiffrement possible')} />)}
        {feature('04', t('8-dimension readiness assessment', 'Autoévaluation en 8 dimensions'), t('24 questions, about 10 minutes: a score, a radar chart, a heatmap and a 30-60-90 day starting plan. (The questionnaire is in English.)', '24 questions, environ 10 minutes : vous obtenez une note, un graphique radar, une carte thermique et un premier plan d’action sur 30, 60 et 90 jours. (Le questionnaire est offert en anglais seulement.)'), <a className="btn-primary" href={to('/assessment/')}>{t('Start Assessment', 'Commencer')} <ArrowRight className="h-4 w-4" /></a>)}
      </section>

      <section aria-labelledby="new" className="wrap pt-16">
        <h2 id="new" className="text-3xl font-bold">{t('AI assistant and team access', 'Assistant IA et travail en équipe')}</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <article className="card space-y-3">
            <h3 className="text-xl font-semibold">{t('AI assistant for your inventory', 'Un assistant IA pour votre inventaire')}</h3>
            <p className="text-sm font-semibold text-teal-700">{t('Included in every standard paid plan; optional with Custom.', 'Compris dans tous les forfaits payants standards; en option avec le forfait Sur mesure.')}</p>
            <p className="text-slate-600">{t('Draft an executive summary and a migration roadmap, find discovery gaps, get suggestions for missing labels, have a finding explained or ask a question about your inventory.', 'Préparez un sommaire à l’intention de la direction et une feuille de route de migration, repérez les angles morts, obtenez des suggestions pour les renseignements manquants, faites expliquer un constat ou posez une question sur votre inventaire.')}</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>{t('The platform computes the figures; the model only puts them into words.', 'La plateforme calcule les chiffres; le modèle ne fait que les mettre en mots.')}</li>
              <li>{t('Nothing in your inventory changes until a person accepts it.', 'Rien ne change dans votre inventaire tant qu’une personne ne l’a pas accepté.')}</li>
              <li>{t('Off, local model, or online with your own API key. You supply the model or the key; online mode sends data to the provider you choose.', 'Désactivé, modèle local ou service en ligne avec votre propre clé d’API. Le modèle ou la clé sont fournis par vous; en mode en ligne, des données sont transmises au fournisseur choisi.')}</li>
              <li>{t('AI text can be wrong: review it before you rely on it.', 'Un texte produit par l’IA peut contenir des erreurs : vérifiez-le avant de vous y fier.')}</li>
            </ul>
          </article>
          <article className="card space-y-3">
            <h3 className="text-xl font-semibold">{t('One organisation, many users', 'Une organisation, plusieurs utilisateurs')}</h3>
            <p className="text-slate-600">{t('Invite your colleagues, give each person a role, and keep an audit log of activity.', 'Invitez vos collègues, attribuez un rôle à chaque personne et conservez un journal d’audit des activités.')}</p>
            <p className="text-sm text-slate-600">{t('Each plan includes a number of users, and you can add more. The Individual plan is for one user.', 'Chaque forfait comprend un certain nombre d’utilisateurs, et vous pouvez en ajouter. Le forfait Individuel est réservé à une seule personne.')}</p>
            <a className="text-sm font-semibold underline" href={to('/upgrade/')}>{t('Compare the plans', 'Comparer les forfaits')}</a>
          </article>
        </div>
      </section>

      <section id="insights" className="wrap space-y-4 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl font-bold">{t('Latest news', 'Dernières nouvelles')}</h2>
          <a className="text-sm font-semibold underline" href={to('/insights/')}>{t('All news and articles', 'Toutes les actualités et les articles')}</a>
        </div>
        <NewsList limit={4} />
        <ArticleCards />
      </section>

      <section id="consulting" className="wrap py-16">
        <h2 className="text-3xl font-bold">{t('Expert consulting', 'Conseil expert')}</h2>
        <p className="mt-2 text-slate-600">{t('Led by our Founder and Lead Architect, winner of the Polytechnique Montréal Cybersecurity Competition.', 'Nos mandats sont dirigés par notre fondateur et architecte principal, lauréat de la compétition de cybersécurité de Polytechnique Montréal.')}</p>
        <Accordion.Root type="single" collapsible defaultValue="0" className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {services.map(([title, body], index) => (
            <Accordion.Item key={title} value={String(index)}>
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 p-5 text-left font-semibold">{title}<ChevronDown className="h-5 w-5 shrink-0 transition group-data-[state=open]:rotate-180" /></Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="px-5 pb-5 text-slate-600">{body}</Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn-primary" href={CONTACT.meet30} target="_blank" rel="noopener noreferrer">{t('Book a 30-minute meeting', 'Réserver une rencontre de 30 minutes')}</a>
          <a className="btn-secondary" href={CONTACT.meet60} target="_blank" rel="noopener noreferrer">{t('Book a 1-hour meeting', 'Réserver une rencontre d’une heure')}</a>
        </div>
      </section>

      <section id="contact" className="wrap">
        <div className="card grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">{t('Contact the QGB team', 'Communiquez avec l’équipe QGB')}</h2>
            <p className="mt-2 text-slate-600">{t('Ask about the platform, request a demo or discuss your modernisation roadmap.', 'Posez vos questions sur la plateforme, demandez une démonstration ou parlons de votre feuille de route.')}</p>
          </div>
          <ul className="space-y-2 text-sm">
            <li><b>{t('Company', 'Entreprise')}:</b> <a className="text-cobalt-600 underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a></li>
            <li><b>{t('Founder', 'Fondateur')}:</b> Mohammad-Reza Gerami</li>
            <li className="flex gap-4"><a className="text-cobalt-600 underline" href={CONTACT.founderLinkedIn} target="_blank" rel="noopener noreferrer">LinkedIn</a><a className="text-cobalt-600 underline" href={CONTACT.meet30} target="_blank" rel="noopener noreferrer">{t('Book a meeting', 'Prendre un rendez-vous')}</a><a className="text-cobalt-600 underline" href={to('/contact/')}>{t('Contact form', 'Formulaire de contact')}</a></li>
          </ul>
        </div>
      </section>
    </>
  );
}
