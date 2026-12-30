import { draftBodies } from '@drafts-body';
import { body as nistIr8547 } from './bodies/nist-ir-8547-inventory';
import { body as canadaSuppliers } from './bodies/canada-pqc-roadmap-suppliers';
import { body as tlsHybrid } from './bodies/tls-13-hybrid-ml-kem';
import { body as cryptoAgility } from './bodies/crypto-agility-cswp-39';
import { body as otEmbedded } from './bodies/pqc-ot-embedded';
import { R } from './refs';
import type { ArticleBody } from './types';

const published: Record<string, ArticleBody> = {
  'nist-ir-8547-inventory': nistIr8547,
  'canada-pqc-roadmap-suppliers': canadaSuppliers,
  'tls-13-hybrid-ml-kem': tlsHybrid,
  'crypto-agility-cswp-39': cryptoAgility,
  'pqc-ot-embedded': otEmbedded,
  'first-90-days': {
    refs: [R.itsm, R.cisaOt, R.cswp39],
    en: `## Days 1 to 30: decide who owns it

- Name one accountable executive and a small team from security, infrastructure, applications and procurement.
- List the systems you would least like to lose and the data that must stay secret the longest.
- Take a self-assessment so you can show movement later.

## Days 31 to 60: find the cryptography

- Scan public endpoints first: they are the easiest to reach and the most exposed to traffic collection.
- Scan source code and dependencies for libraries and algorithms.
- Record what you could not scan. An honest gap is more useful than an assumed pass.

## Days 61 to 90: ask and plan

- Ask each important supplier when their product supports post-quantum algorithms, and write down the answer.
- Pick one low-risk service for a hybrid key-exchange trial with a rollback plan.
- Publish a first roadmap with owners, dates and the assumptions behind them.`,
    fr: `## Jours 1 à 30 : désigner les responsables

- Nommez un cadre responsable et une petite équipe réunissant la sécurité, l’infrastructure, les applications et l’approvisionnement.
- Dressez la liste des systèmes les plus critiques et des données qui doivent rester secrètes le plus longtemps.
- Faites une autoévaluation afin de pouvoir mesurer vos progrès par la suite.

## Jours 31 à 60 : repérer la cryptographie

- Analysez d’abord les serveurs exposés à Internet : ce sont les plus faciles à joindre et les plus exposés à l’interception.
- Analysez le code source et les dépendances pour repérer les bibliothèques et les algorithmes.
- Notez ce que vous n’avez pas pu analyser. Une lacune avouée vaut mieux qu’une conformité supposée.

## Jours 61 à 90 : interroger et planifier

- Demandez à chaque fournisseur important quand son produit prendra en charge les algorithmes post-quantiques, et consignez sa réponse.
- Choisissez un service peu risqué pour essayer un échange de clés hybride, avec un plan de retour en arrière.
- Publiez une première feuille de route précisant les responsables, les échéances et les hypothèses retenues.`,
  },
  'what-is-a-cbom': {
    refs: [R.cyclonedx],
    en: `## A bill of materials for cryptography

- A cryptographic bill of materials (CBOM) lists the algorithms, keys, certificates, protocols and libraries your systems use, and how they depend on each other.
- CycloneDX is an open format that can express it, so the list can move between tools [1].

## What makes an entry useful

- Where it was found, how it was verified and when.
- What it protects and who owns the system.
- Whether it is quantum-vulnerable, and what would replace it.

## What a scan cannot tell you

- A network scan sees what a server offers, not what happens behind it.
- A code scan sees references, which are not proof that the code runs.
- Keys held by vendors and embedded devices often need to be asked about, not scanned.`,
    fr: `## La nomenclature de votre cryptographie

- Un CBOM (cryptographic bill of materials) recense les algorithmes, les clés, les certificats, les protocoles et les bibliothèques utilisés par vos systèmes, ainsi que leurs liens de dépendance.
- CycloneDX est un format ouvert qui permet de le représenter et de le transférer d’un outil à l’autre [1].

## Ce qui rend une entrée utile

- L’endroit où l’élément a été trouvé, la méthode de vérification et la date.
- Ce qu’il protège et qui est responsable du système.
- Sa vulnérabilité ou non au quantique, et la solution de remplacement.

## Ce qu’une analyse ne peut pas vous dire

- Une analyse réseau voit ce qu’un serveur propose, pas ce qui se passe derrière.
- Une analyse de code trouve des références, qui ne prouvent pas que le code est exécuté.
- Pour les clés détenues par des fournisseurs ou intégrées à des appareils, il faut souvent poser la question plutôt qu’analyser.`,
  },
  'harvest-now-decrypt-later': {
    refs: [R.ir8547],
    en: `## The threat

- Someone can record encrypted traffic today and keep it until a quantum computer can break the key exchange.
- Changing algorithms later does not protect traffic that was already recorded.

## Mosca’s inequality

- Add the years your data must stay secret to the years your migration will take.
- If the total exceeds the years until such a computer exists, that data is exposed [1].
- Nobody knows that last number. State your assumption, write it down and revisit it.

## What to do first

- Move key exchange for long-lived sensitive data to hybrid post-quantum modes.
- Shorten retention where you can: data you no longer keep cannot be exposed later.`,
    fr: `## La menace

- Un adversaire peut enregistrer aujourd’hui des communications chiffrées et les conserver jusqu’à ce qu’un ordinateur quantique puisse casser l’échange de clés.
- Changer d’algorithme plus tard ne protège pas les communications déjà interceptées.

## L’inégalité de Mosca

- Additionnez le nombre d’années pendant lesquelles vos données doivent rester secrètes et la durée prévue de votre migration.
- Si ce total dépasse le nombre d’années avant l’arrivée d’un tel ordinateur, ces données sont exposées [1].
- Personne ne connaît ce dernier chiffre. Formulez votre hypothèse, consignez-la et réévaluez-la.

## Par quoi commencer

- Pour les données sensibles à longue durée de vie, passez à un échange de clés hybride post-quantique.
- Réduisez les durées de conservation lorsque c’est possible : des données supprimées ne pourront pas être exposées plus tard.`,
  },
};

export const BODIES: Record<string, ArticleBody> = { ...published, ...draftBodies };
