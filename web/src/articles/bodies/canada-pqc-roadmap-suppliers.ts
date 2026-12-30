import type { ArticleBody } from '../types';
import { R } from '../refs';

export const body: ArticleBody = {
  refs: [R.itsm, R.ir8547],
  en: `The Canadian Centre for Cyber Security published its roadmap for migrating Government of Canada systems to post-quantum cryptography (ITSM.40.001) on June 23, 2025 [1]. It is the Cyber Centre’s recommended roadmap, addressed to departments and agencies. Suppliers should still read it, because departments are asked to involve their vendors. This article keeps what the document states apart from what we infer from it.

## What the roadmap states

Scope. It covers non-classified systems, meaning those that handle UNCLASSIFIED, PROTECTED A and PROTECTED B information. For classified and PROTECTED C systems, departments must contact the Cyber Centre [1].

Milestones [1]:

- April 2026: each department develops an initial migration plan.
- From April 2026, every year: departments report on progress.
- End of 2031: migration of high-priority systems is complete.
- End of 2035: migration of the remaining systems is complete.

Procurement. The roadmap says departments should ensure that new procurements have requirements that support post-quantum cryptography. It suggests, as a best practice, contract clauses under which the vendor will include support that complies with the Cyber Centre's recommendations in ITSP.40.111. It also suggests requiring cryptographic modules certified by the Cryptographic Module Validation Program, and support for cryptographic agility. For systems containing cryptographic modules, the Cyber Centre also has recommended contract clauses, available on request [1].

Vendors. The roadmap says departments should use their cryptographic inventory to engage IT vendors and contractors and determine their plans. The inventory the roadmap describes includes relevant service contracts and their expiry dates [1].

## What the roadmap does not state

The page we read sets no deadline that applies to suppliers directly. It does not publish the text of the recommended contract clauses, and it does not say that a particular product certification is mandatory for every purchase [1]. Your obligations will come from the contracts and solicitations you sign, not from this article.

## Dates already passed

The April 2026 date for initial departmental plans has passed. The roadmap page does not report whether departments met it, and we make no claim either way. Annual progress reporting follows from that date, so a supplier can reasonably ask a federal customer where its plan stands and which of the supplier's products it covers. The roadmap also says the Treasury Board Secretariat will issue the policy instruments that require the plans and reports [1].

## Our interpretation

Everything in this section is our reading, not a government requirement.

A department that must list its contracts and ask vendors for their plans will probably ask you within a renewal cycle. A vague answer is likely to count against you, especially for a system the department treats as high priority, because its end-of-2031 date leaves little room for late deliveries.

We would prepare the following:

- A list of each product and service you provide to federal customers, with the public-key algorithms it uses and what each one protects.
- For every item, whether the change depends on your own code, a third-party library, a hardware module or a cloud provider.
- A dated plan naming the post-quantum algorithms and parameter sets you expect to support, and the release in which each arrives.
- The validation status of your cryptographic modules, stated precisely. Do not describe a module as validated unless you can point to its certificate.
- A named contact who can answer technical questions from a departmental team.

## Look beyond Canada

Suppliers that also sell in the United States face other dates. NIST's IR 8547 deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035, and describes earlier deadlines for U.S. federal high value and high impact systems [2]. Keep one inventory and map each market's dates onto it, not one spreadsheet per customer.

## Questions to put to your own suppliers

Your answer to a department is only as good as the answers you get from upstream. Ask your library, hardware and cloud suppliers when they will support the algorithms you need, and record what they say and when they said it.`,
  fr: `Le 23 juin 2025, le Centre canadien pour la cybersécurité a publié sa feuille de route pour la migration des systèmes du gouvernement du Canada vers la cryptographie post-quantique (ITSM.40.001) [1]. Il s’agit d’une feuille de route recommandée, qui s’adresse aux ministères et aux organismes. Les fournisseurs ont tout de même intérêt à la lire, puisque les ministères sont invités à associer leurs fournisseurs à la démarche. Cet article distingue ce que le document énonce de ce que nous en déduisons.

## Ce que la feuille de route énonce

Portée. Elle vise les systèmes non classifiés, soit ceux qui traitent des renseignements NON CLASSIFIÉ, PROTÉGÉ A et PROTÉGÉ B. Pour les systèmes classifiés et PROTÉGÉ C, les ministères doivent communiquer avec le Centre pour la cybersécurité [1].

Jalons [1] :

- Avril 2026 : chaque ministère élabore un premier plan de migration.
- À compter d’avril 2026, chaque année : les ministères rendent compte des progrès.
- Fin de 2031 : la migration des systèmes hautement prioritaires est terminée.
- Fin de 2035 : la migration des autres systèmes est terminée.

Approvisionnement. Selon la feuille de route, les ministères devraient veiller à ce que les nouveaux achats comportent des exigences favorisant la cryptographie post-quantique. Elle suggère, à titre de pratique exemplaire, des clauses contractuelles par lesquelles le fournisseur prend en charge des mécanismes conformes aux recommandations du Centre (ITSP.40.111). Elle suggère aussi d’exiger des modules cryptographiques certifiés par le Programme de validation des modules cryptographiques et la prise en charge de l’agilité cryptographique. Pour les systèmes comportant des modules cryptographiques, le Centre offre aussi, sur demande, des clauses contractuelles recommandées [1].

Fournisseurs. Selon la feuille de route, les ministères devraient se servir de leur inventaire cryptographique pour consulter leurs fournisseurs de TI et leurs entrepreneurs et connaître leurs plans. L’inventaire décrit comprend les contrats de service pertinents et leurs dates d’échéance [1].

## Ce que la feuille de route n’énonce pas

La page que nous avons consultée ne fixe aucune échéance applicable directement aux fournisseurs. Elle ne publie pas le texte des clauses recommandées et n’indique pas qu’une certification de produit donnée est obligatoire pour tout achat [1]. Vos obligations découleront des contrats et des appels d’offres que vous signez, et non du présent article.

## Des dates déjà passées

La date d’avril 2026 prévue pour les premiers plans ministériels est passée. La page de la feuille de route n’indique pas si les ministères l’ont respectée, et nous ne l’affirmons pas non plus. Comme les rapports d’avancement annuels partent de cette date, un fournisseur peut raisonnablement demander à son client fédéral où en est son plan et quels produits du fournisseur il couvre. La feuille de route précise aussi que le Secrétariat du Conseil du Trésor publiera les instruments de politique qui exigeront les plans et les rapports [1].

## Notre interprétation

Tout ce qui suit dans cette section est notre lecture, et non une exigence du gouvernement.

Un ministère qui doit recenser ses contrats et demander leurs plans à ses fournisseurs vous interrogera probablement d’ici un cycle de renouvellement. Une réponse vague jouera vraisemblablement contre vous, surtout pour un système jugé hautement prioritaire, car l’échéance de la fin de 2031 laisse peu de place aux retards.

Nous préparerions ceci :

- La liste des produits et services offerts à vos clients fédéraux, avec les algorithmes à clé publique utilisés et ce que chacun protège.
- Pour chaque élément, la dépendance du changement : votre code, une bibliothèque tierce, un module matériel ou un fournisseur infonuagique.
- Un plan daté qui nomme les algorithmes et les jeux de paramètres post-quantiques que vous comptez prendre en charge, et la version qui les livrera.
- L’état de validation de vos modules cryptographiques, énoncé avec précision. Ne dites pas qu’un module est validé si vous ne pouvez pas en montrer le certificat.
- Une personne désignée pour répondre aux questions techniques d’une équipe ministérielle.

## Regardez au-delà du Canada

Les fournisseurs qui vendent aussi aux États-Unis font face à d’autres dates. Le rapport IR 8547 du NIST rend désuets après 2030 et interdit après 2035 les algorithmes à clé publique vulnérables au quantique, et décrit des échéances plus rapprochées pour les actifs de grande valeur et les systèmes à incidence élevée du gouvernement fédéral américain [2]. Tenez un seul inventaire et reportez-y les dates de chaque marché, plutôt qu’un chiffrier par client.

## Les questions à poser à vos propres fournisseurs

Votre réponse à un ministère ne vaudra que ce que valent les réponses obtenues en amont. Demandez à vos fournisseurs de bibliothèques, de matériel et de services infonuagiques quand ils prendront en charge les algorithmes dont vous avez besoin, et consignez leurs réponses et leur date.`,
};
