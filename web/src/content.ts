// News: our own short summaries. Each entry was checked against the linked primary source on 2026-12-24.
export interface News { date: string; source: string; url: string; title: { en: string; fr: string }; body: { en: string; fr: string } }
export const NEWS: News[] = [
  { date: '2026-12-03', source: 'NIST', url: 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security',
    title: { en: 'NIST asks organisations to speed up their post-quantum transition', fr: 'Le NIST demande d’accélérer la transition post-quantique' },
    body: { en: 'NIST says organisations should accelerate their planned move to post-quantum cryptography and that a revised, more aggressive deprecation timeline is coming. The statement gives no new dates.', fr: 'Selon le NIST, les organisations devraient accélérer leur passage à la cryptographie post-quantique ; un calendrier de dépréciation révisé et plus serré est annoncé. Aucune nouvelle date n’est donnée.' } },
  { date: '2026-10-27', source: 'NIST', url: 'https://csrc.nist.gov/pubs/ir/8547/final',
    title: { en: 'NIST publishes its final transition report, IR 8547', fr: 'Le NIST publie son rapport final de transition, IR 8547' },
    body: { en: 'RSA and elliptic-curve signatures are deprecated after 2030 and disallowed after 2035. US federal high-value and high-impact systems face earlier dates: key establishment by 2030 and signatures by 2031.', fr: 'Les signatures RSA et à courbes elliptiques sont dépréciées après 2030 et interdites après 2035. Les systèmes fédéraux américains à forte valeur ou à fort impact ont des échéances plus proches : 2030 pour l’établissement de clés, 2031 pour les signatures.' } },
  { date: '2025-06-23', source: 'Canadian Centre for Cyber Security', url: 'https://www.cyber.gc.ca/en/guidance/roadmap-migration-post-quantum-cryptography-government-canada-itsm40001',
    title: { en: 'Canada sets a federal migration roadmap', fr: 'Le Canada publie une feuille de route fédérale' },
    body: { en: 'For non-classified federal systems: an initial departmental plan by April 2026, yearly progress reports, high-priority systems migrated by the end of 2031 and the rest by the end of 2035.', fr: 'Pour les systèmes fédéraux non classifiés : un premier plan ministériel d’ici avril 2026, des rapports d’avancement annuels, les systèmes prioritaires migrés d’ici la fin de 2031 et les autres d’ici la fin de 2035.' } },
  { date: '2025-06-23', source: 'European Commission', url: 'https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography',
    title: { en: 'EU roadmap: start by the end of 2026', fr: 'Feuille de route de l’UE : commencer d’ici la fin de 2026' },
    body: { en: 'All Member States should start the transition by the end of 2026, and critical infrastructure should be moved no later than the end of 2030.', fr: 'Tous les États membres devraient entamer la transition d’ici la fin de 2026 et les infrastructures critiques au plus tard à la fin de 2030.' } },
];

export interface Article { slug: string; title: string; summary: string; sections: [string, string[]][] }
export const ARTICLES: Article[] = [
  { slug: 'first-90-days', title: 'Where to start: your first 90 days of post-quantum work', summary: 'What to do before buying or changing anything.', sections: [
    ['Days 1 to 30: decide who owns it', ['Name one accountable executive and a small team from security, infrastructure, applications and procurement.', 'List the systems you would least like to lose and the data that must stay secret the longest.', 'Take a self-assessment so you can show movement later.']],
    ['Days 31 to 60: find the cryptography', ['Scan public endpoints first: they are the easiest to reach and the most exposed to traffic collection.', 'Scan source code and dependencies for libraries and algorithms.', 'Record what you could not scan. An honest gap is more useful than an assumed pass.']],
    ['Days 61 to 90: ask and plan', ['Ask each important supplier when their product supports post-quantum algorithms, and write down the answer.', 'Pick one low-risk service for a hybrid key-exchange trial with a rollback plan.', 'Publish a first roadmap with owners, dates and the assumptions behind them.']],
  ] },
  { slug: 'what-is-a-cbom', title: 'What a CBOM is, and why the inventory comes first', summary: 'You cannot migrate cryptography you cannot see.', sections: [
    ['A bill of materials for cryptography', ['A cryptographic bill of materials (CBOM) lists the algorithms, keys, certificates, protocols and libraries your systems use, and how they depend on each other.', 'CycloneDX is an open format that can express it, so the list can move between tools.']],
    ['What makes an entry useful', ['Where it was found, how it was verified and when.', 'What it protects and who owns the system.', 'Whether it is quantum-vulnerable, and what would replace it.']],
    ['What a scan cannot tell you', ['A network scan sees what a server offers, not what happens behind it.', 'A code scan sees references, which are not proof that the code runs.', 'Keys held by vendors and embedded devices often need to be asked about, not scanned.']],
  ] },
  { slug: 'harvest-now-decrypt-later', title: 'Harvest now, decrypt later: which data is at risk', summary: 'A simple inequality that tells you what to move first.', sections: [
    ['The threat', ['Someone can record encrypted traffic today and keep it until a quantum computer can break the key exchange.', 'Changing algorithms later does not protect traffic that was already recorded.']],
    ['Mosca’s inequality', ['Add the years your data must stay secret to the years your migration will take.', 'If the total exceeds the years until such a computer exists, that data is exposed.', 'Nobody knows that last number. State your assumption, write it down and revisit it.']],
    ['What to do first', ['Move key exchange for long-lived sensitive data to hybrid post-quantum modes.', 'Shorten retention where you can: data you no longer keep cannot be exposed later.']],
  ] },
];
