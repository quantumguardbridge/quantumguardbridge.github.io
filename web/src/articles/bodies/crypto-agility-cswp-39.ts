import type { ArticleBody } from '../types';
import { R } from '../refs';

export const body: ArticleBody = {
  refs: [R.cswp39],
  en: `NIST defines cryptographic agility as the capabilities needed to replace and adapt cryptographic algorithms in protocols, applications, software, hardware, firmware and infrastructure while preserving security and ongoing operations [1]. Its white paper CSWP 39, Considerations for Achieving Crypto Agility, was published in December 2025 and updated in June 2026 [1].

The paper makes a point that is easy to miss: the post-quantum transition is large, but it will not be the last one [1]. Replacing RSA with a new algorithm that is just as deeply embedded would only postpone the problem.

## Why it belongs in a migration plan

A migration project has an end date. Agility is a property that has to be kept: systems are replaced, suppliers change and standards are revised. We suggest writing agility requirements into the same plan as the post-quantum migration, so that each system you touch leaves the project easier to change than it was before. Doing both at once avoids opening the same code and the same contracts twice. The sections below follow the levels the paper discusses: protocols, software, constrained and legacy systems, and the organisation.

## In protocols

A protocol normally names algorithms that every implementation must support, so that two parties can always interoperate. Over time those choices must change. The paper stresses that algorithm negotiation needs integrity protection; without it, an attacker can push both sides toward a weaker choice, a downgrade attack. It also advises planning for much larger public keys, signatures and ciphertexts [1].

What to check: can your protocols add an algorithm and retire one without a new protocol version, and is the negotiation itself protected?

## In software

A cryptographic programming interface separates the application from the implementation of the algorithm, so that a provider or library can support old and new algorithms during a transition. The paper warns that such mechanisms add complexity, so the interface must be easy to use and well documented [1].

What to check: search your code for algorithm names, key sizes and signature formats written directly into application logic, database columns and message layouts. Each one is a place where a change will break something.

## Where change is hard

Embedded systems often include only a few cryptographic primitives, chosen for memory and timing limits, and fixed when the software is built. For legacy systems that cannot be modified, the paper describes a cryptographic gateway, sometimes called a "bump in the wire", which performs modern cryptography outside the old component [1]. This reduces exposure but does not remove the old code, so record it as a mitigation, not a completed migration.

## In the organisation

Section 5 of the paper proposes a strategic plan that repeats [1]:

- Governance: name a responsible official and set expectations for data owners, developers and suppliers.
- Inventory: record where cryptography protects data, starting from the most critical assets.
- Tooling gaps: find what current asset, configuration and vulnerability tools cannot see.
- Priorities: rank assets using a risk assessment informed by a cryptographic policy.
- Action: migrate what can change, and apply compensating controls to what cannot.

The paper also places technology supply chains inside this plan: you can only be as agile as the components you buy [1].

## A first month of work

The following steps are our suggestion, not part of the NIST paper.

- Choose one application that matters and trace every place where it chooses an algorithm.
- Ask whether each choice is configuration or code.
- Try changing one non-production setting and record what failed.
- Add three questions to your purchase process: which algorithms does the product use, how are they updated, and how long will updates be provided?

The result is a short list of concrete obstacles with owners. That is more useful than a general statement that the organisation "is crypto-agile", a claim that only a tested change can support.`,
  fr: `Le NIST définit l’agilité cryptographique comme les capacités nécessaires pour remplacer et adapter des algorithmes cryptographiques dans les protocoles, les applications, les logiciels, le matériel, les micrologiciels et les infrastructures, tout en préservant la sécurité et la continuité des activités [1]. Son livre blanc CSWP 39, Considerations for Achieving Crypto Agility, a été publié en décembre 2025 et mis à jour en juin 2026 [1].

Le document rappelle un point facile à oublier : la transition post-quantique est vaste, mais elle ne sera pas la dernière [1]. Remplacer RSA par un nouvel algorithme tout aussi enfoui ne ferait que reporter le problème.

## Pourquoi l’inscrire dans le plan de migration

Un projet de migration a une date de fin. L’agilité, elle, doit être entretenue : les systèmes sont remplacés, les fournisseurs changent et les normes sont révisées. Nous suggérons d’inscrire les exigences d’agilité dans le même plan que la migration post-quantique, pour que chaque système touché en sorte plus facile à modifier. Faire les deux à la fois évite d’ouvrir deux fois le même code et les mêmes contrats. Les sections suivantes reprennent les niveaux abordés par le document : les protocoles, les logiciels, les systèmes contraints ou anciens et l’organisation.

## Dans les protocoles

Un protocole désigne habituellement des algorithmes que toute mise en œuvre doit prendre en charge, afin que deux parties puissent toujours communiquer. Avec le temps, ces choix doivent changer. Le document insiste sur la protection de l’intégrité de la négociation des algorithmes ; sans elle, un attaquant peut pousser les deux parties vers un choix plus faible, par une attaque par repli. Il conseille aussi de prévoir des clés publiques, des signatures et des cryptogrammes beaucoup plus gros [1].

À vérifier : vos protocoles permettent-ils d’ajouter un algorithme et d’en retirer un sans nouvelle version, et la négociation elle-même est-elle protégée ?

## Dans les logiciels

Une interface de programmation cryptographique sépare l’application de la mise en œuvre de l’algorithme, de sorte qu’un fournisseur ou une bibliothèque puisse prendre en charge l’ancien et le nouveau pendant la transition. Le document prévient que ces mécanismes ajoutent de la complexité : l’interface doit être simple à utiliser et bien documentée [1].

À vérifier : cherchez dans votre code les noms d’algorithmes, les tailles de clés et les formats de signature inscrits directement dans la logique applicative, les colonnes de bases de données et les structures de messages. Chacun est un endroit où un changement brisera quelque chose.

## Là où le changement est difficile

Les systèmes embarqués ne comprennent souvent que quelques primitives cryptographiques, choisies selon les limites de mémoire et de temps d’exécution, et figées à la compilation. Pour les anciens systèmes qu’on ne peut modifier, le document décrit une passerelle cryptographique, parfois appelée « bump in the wire », qui réalise une cryptographie moderne à l’extérieur de l’ancien composant [1]. L’exposition diminue, mais l’ancien code demeure : consignez-la comme une mesure d’atténuation, et non comme une migration terminée.

## Dans l’organisation

La section 5 du document propose un plan stratégique qui se répète [1] :

- Gouvernance : désigner un responsable et fixer les attentes envers les responsables des données, les développeurs et les fournisseurs.
- Inventaire : consigner où la cryptographie protège des données, en commençant par les actifs les plus critiques.
- Lacunes des outils : repérer ce que les outils actuels de gestion des actifs, des configurations et des vulnérabilités ne voient pas.
- Priorités : classer les actifs au moyen d’une analyse des risques guidée par une politique cryptographique.
- Action : migrer ce qui peut changer et appliquer des mesures compensatoires au reste.

Le document inscrit aussi la chaîne d’approvisionnement technologique dans ce plan : votre agilité ne dépasse pas celle des composants que vous achetez [1].

## Un premier mois de travail

Les étapes suivantes sont notre suggestion et ne font pas partie du document du NIST.

- Choisissez une application importante et repérez chaque endroit où elle choisit un algorithme.
- Demandez-vous si chaque choix relève de la configuration ou du code.
- Essayez de modifier un réglage hors production et notez ce qui a échoué.
- Ajoutez trois questions à votre processus d’achat : quels algorithmes le produit utilise-t-il, comment sont-ils mis à jour et pendant combien de temps les mises à jour seront-elles fournies ?

Le résultat est une courte liste d’obstacles concrets, chacun avec un responsable. C’est plus utile qu’une déclaration générale selon laquelle l’organisation « est crypto-agile », que seul un changement éprouvé peut appuyer.`,
};
