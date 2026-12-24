import * as Accordion from '@radix-ui/react-accordion';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CONTACT } from '../components/Layout';
import { Architecture, CbomGraph, HndlTimeline } from '../components/Visuals';
import { useT, useService } from '../lib';

export default function Home() {
  const { t } = useT();
  const online = useService();
  const still = useReducedMotion();
  const rise = still ? {} : { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.4 } };

  const deadlines: [string, string][] = [
    ['2030', t('NIST IR 8547: RSA, ECDSA, EdDSA and ECDH are deprecated after 2030.', 'NIST IR 8547 : RSA, ECDSA, EdDSA et ECDH sont dépréciés après 2030.')],
    ['31.12.2030', t('US federal high-value and high-impact systems: key establishment.', 'Systèmes fédéraux américains à forte valeur ou à fort impact : établissement de clés.')],
    ['31.12.2031', t('The same systems: digital signatures.', 'Les mêmes systèmes : signatures numériques.')],
    ['2033', t('CNSA 2.0 (US National Security Systems): web servers use it exclusively.', 'CNSA 2.0 (systèmes de sécurité nationale américains) : usage exclusif par les serveurs Web.')],
    ['2035', t('NIST IR 8547: those algorithms are disallowed after 2035.', 'NIST IR 8547 : ces algorithmes sont interdits après 2035.')],
  ];
  const services: [string, string][] = [
    [t('Secure network and service architecture', 'Architecture réseau et services sécurisée'), t('Zero-trust network design and integration of cryptographic protocols, with end-to-end service security.', 'Conception réseau « zero trust » et intégration de protocoles cryptographiques, avec une sécurité des services de bout en bout.')],
    [t('Post-quantum migration strategy', 'Stratégie de migration post-quantique'), t('Crypto-agile frameworks based on the NIST PQC standards: roadmaps, CBOM analysis and migration paths.', 'Cadres crypto-agiles fondés sur les normes PQC du NIST : feuilles de route, analyse CBOM et trajectoires de migration.')],
    [t('Risk, governance and compliance', 'Risque, gouvernance et conformité'), t('Threat modelling, risk assessment and governance for long-term cryptographic resilience.', 'Modélisation des menaces, évaluation des risques et gouvernance pour une résilience cryptographique durable.')],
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
      <section className="wrap grid items-center gap-10 py-16 lg:grid-cols-2">
        <motion.div {...rise}>
          <p className="text-sm font-bold uppercase tracking-widest text-teal-700">{t('Post-quantum cryptography readiness', 'Préparation à la cryptographie post-quantique')}</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">{t('Know your cryptographic exposure before it becomes a deadline.', 'Connaissez votre exposition cryptographique avant qu’elle ne devienne une échéance.')}</h1>
          <p className="mt-4 text-lg text-slate-600">{t('QuantumGuard Bridge helps you find where quantum-vulnerable cryptography is used, decide what to fix first and keep evidence of progress.', 'QuantumGuard Bridge vous aide à repérer la cryptographie vulnérable au quantique, à décider quoi corriger en premier et à conserver la preuve des progrès.')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {online !== false && <a className="btn-primary" href="/scan/">{t('Try 5 Free Scans', 'Essayer 5 analyses gratuites')} <ArrowRight className="h-4 w-4" /></a>}
            <a className={online === false ? 'btn-primary' : 'btn-secondary'} href="/assessment/">{t('Start the readiness assessment', 'Commencer l’évaluation')}</a>
          </div>
        </motion.div>
        <div className="card"><Architecture label={t('From what you run to a prioritised migration plan', 'De vos systèmes à un plan de migration priorisé')} /></div>
      </section>

      <section id="platform" className="wrap grid gap-5 md:grid-cols-2">
        {feature('01', t('Global PQC migration deadlines', 'Échéances mondiales de migration PQC'), t('Dates that already shape procurement and planning.', 'Des dates qui orientent déjà les achats et la planification.'), (
          <ul className="space-y-2 border-l-2 border-cobalt-600 pl-4 text-sm">
            {deadlines.map(([when, what]) => <li key={when + what}><b className="tabular-nums">{when}</b> · {what}</li>)}
          </ul>
        ))}
        {feature('02', t('PQC intelligence', 'Renseignement PQC'), t('Scan your TLS endpoints and source code, then get a CycloneDX cryptographic bill of materials showing what depends on what.', 'Analysez vos points de terminaison TLS et votre code source, puis obtenez une nomenclature cryptographique CycloneDX montrant les dépendances.'), <CbomGraph label={t('Illustrative cryptographic dependency graph', 'Graphe de dépendances cryptographiques (illustration)')} />)}
        {feature('03', t('Quantum threat: harvest now, decrypt later', 'Menace quantique : collecter maintenant, déchiffrer plus tard'), t('Traffic recorded today can be read once a capable quantum computer exists. If data must stay secret for years, key exchange is the first thing to change.', 'Le trafic enregistré aujourd’hui pourra être lu lorsqu’un ordinateur quantique suffisant existera. Si des données doivent rester secrètes des années, l’échange de clés est à changer en premier.'), <HndlTimeline label={t('Harvest now, decrypt later timeline', 'Chronologie « collecter maintenant, déchiffrer plus tard »')} today={t('recorded today', 'enregistré')} record={t('stored until it can be decrypted', 'conservé jusqu’au déchiffrement')} later={t('possible decryption', 'déchiffrement possible')} />)}
        {feature('04', t('8-dimension readiness assessment', 'Évaluation sur 8 dimensions'), t('24 questions, about 10 minutes: a score, a radar chart, a heatmap and a 30-60-90 day starting plan. (The questionnaire is in English.)', '24 questions, environ 10 minutes : un score, un graphique radar, une carte de chaleur et un plan de départ sur 30-60-90 jours. (Le questionnaire est en anglais.)'), <a className="btn-primary" href="/assessment/">{t('Start Assessment', 'Commencer')} <ArrowRight className="h-4 w-4" /></a>)}
      </section>

      <section id="consulting" className="wrap py-16">
        <h2 className="text-3xl font-bold">{t('Expert consulting', 'Conseil expert')}</h2>
        <p className="mt-2 text-slate-600">{t('Led by our Founder and Lead Architect, winner of the Polytechnique Montréal Cybersecurity Competition.', 'Dirigé par notre fondateur et architecte principal, lauréat de la compétition de cybersécurité de Polytechnique Montréal.')}</p>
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
            <h2 className="text-2xl font-bold">{t('Contact the QGB team', 'Contactez l’équipe QGB')}</h2>
            <p className="mt-2 text-slate-600">{t('Ask about the platform, request a demo or discuss your modernisation roadmap.', 'Renseignez-vous sur la plateforme, demandez une démo ou discutez de votre feuille de route.')}</p>
          </div>
          <ul className="space-y-2 text-sm">
            <li><b>{t('Company', 'Entreprise')}:</b> <a className="text-cobalt-600 underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a></li>
            <li><b>{t('Founder', 'Fondateur')}:</b> Mohammad-Reza Gerami · <a className="text-cobalt-600 underline" href={`mailto:${CONTACT.founder}`}>{CONTACT.founder}</a></li>
            <li className="flex gap-4"><a className="text-cobalt-600 underline" href={CONTACT.founderLinkedIn} target="_blank" rel="noopener noreferrer">LinkedIn</a><a className="text-cobalt-600 underline" href={CONTACT.meet30} target="_blank" rel="noopener noreferrer">{t('Book a meeting', 'Prendre rendez-vous')}</a></li>
          </ul>
        </div>
      </section>
    </>
  );
}
