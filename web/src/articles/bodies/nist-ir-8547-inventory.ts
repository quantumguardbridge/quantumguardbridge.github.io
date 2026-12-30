import type { ArticleBody } from '../types';
import { R } from '../refs';

export const body: ArticleBody = {
  refs: [R.ir8547, R.nistStatement, R.rfc10024],
  en: `NIST published the final version of Internal Report 8547, Transition to Post-Quantum Cryptography Standards, in October 2026 [1]. It sets out which quantum-vulnerable public-key algorithms NIST will phase out, and when. For an enterprise, the practical question is simple: can you list where those algorithms are used, and who will replace them?

## What the report decides

The report covers both digital signatures and key establishment [1].

- Signatures: ECDSA, EdDSA and RSA are deprecated after 2030 and disallowed after 2035.
- Key establishment: finite-field DH and MQV, elliptic-curve DH and MQV, and RSA are deprecated after 2030 and disallowed after 2035.

These entries apply to parameter sets of at least 112 bits of classical security strength (at least 128 bits for EdDSA). In the terms NIST uses, a deprecated algorithm may still be used, but there is some security risk, and the data owner must examine that risk and decide. A disallowed algorithm is no longer allowed for the stated purpose [1].

Symmetric cryptography is treated differently. NIST does not expect to need to move away from its symmetric standards as part of this migration, although the few at the 112-bit level will be disallowed in 2030 [1].

## Earlier dates for some U.S. federal systems

The 2030 to 2035 window does not apply to every system equally. Under Executive Order 14412 and OMB Memorandum M-26-15, federal agencies must move high value assets and high impact systems to post-quantum key establishment by December 31, 2030, and to post-quantum digital signatures by December 31, 2031. The same guidance requires support for TLS 1.3 no later than January 2, 2030 [1].

The dates may also move. On December 3, 2026, NIST asked organisations to accelerate their planned transition and said it will soon release a revised, more aggressive deprecation timeline. It gave no new dates [2]. Treat 2030 and 2035 as the latest dates to plan around, not as comfortable targets.

## Why starting early matters

The report notes that past cryptographic migrations have taken over a decade, and that this one, being more complex, will likely take at least that long. There will be an extended period in which quantum-vulnerable algorithms and their post-quantum replacements coexist [1]. An inventory therefore has to show both, system by system, for years.

## What this asks of an inventory

An inventory that records only "uses TLS" cannot answer the report. Each entry should let you decide which rule applies. We suggest recording:

- the algorithm and parameter set, or key length;
- its purpose: signature or key establishment;
- where it was found, how it was verified and when;
- the system, its owner and its criticality;
- how long the protected data must stay secret;
- the dependency that controls the change: your code, a library, a device or a supplier.

The distinction between signatures and key establishment matters because the two are often changed separately. In TLS 1.3, for example, a hybrid post-quantum group changes the key exchange and leaves the certificate signature as it was [3].

## Data with a long life comes first

The report recalls Mosca's theorem. If X is the number of years data must stay secure and Y is the time needed to complete the transition, organisations must start before X + Y exceeds Z, the expected time until a cryptanalytically relevant quantum computer exists [1]. Nobody knows Z. Write your assumption down next to the inventory, so that it can be challenged and revised.

## Three checks for this quarter

The following is our advice, not a requirement of the report.

- Count the entries that use an algorithm in the lists above, and count separately those you could not identify.
- For each critical system, name the person who owns the replacement and the thing it depends on.
- Ask each important supplier for a dated plan that names the parameter sets they will ship.

An honest list of unknowns is more useful than a clean report that skipped them.`,
  fr: `En octobre 2026, le NIST a publié la version finale du rapport interne 8547, Transition to Post-Quantum Cryptography Standards [1]. Il précise quels algorithmes à clé publique vulnérables au quantique le NIST retirera, et à quel moment. Pour une organisation, la question pratique est simple : pouvez-vous dire où ces algorithmes sont utilisés et qui les remplacera ?

## Ce que décide le rapport

Le rapport vise à la fois les signatures numériques et l’établissement de clés [1].

- Signatures : ECDSA, EdDSA et RSA sont désuets après 2030 et interdits après 2035.
- Établissement de clés : DH et MQV sur corps finis, DH et MQV sur courbes elliptiques, et RSA sont désuets après 2030 et interdits après 2035.

Ces mentions visent les jeux de paramètres offrant au moins 112 bits de sécurité classique (au moins 128 bits pour EdDSA). Au sens du NIST, un algorithme désuet peut encore être utilisé, mais il comporte un certain risque : le responsable des données doit l’examiner et décider. Un algorithme interdit n’est plus permis pour l’usage indiqué [1].

La cryptographie symétrique est traitée autrement. Le NIST ne prévoit pas devoir abandonner ses normes symétriques dans le cadre de cette migration, même si les quelques normes au niveau de 112 bits seront interdites en 2030 [1].

## Des dates plus rapprochées pour certains systèmes fédéraux américains

La fenêtre de 2030 à 2035 ne s’applique pas à tous les systèmes de la même façon. En vertu du décret 14412 et de la note M-26-15 de l’OMB, les agences fédérales doivent faire passer leurs actifs de grande valeur et leurs systèmes à incidence élevée à l’établissement de clés post-quantique au plus tard le 31 décembre 2030, et aux signatures post-quantiques au plus tard le 31 décembre 2031. Les mêmes orientations exigent la prise en charge de TLS 1.3 au plus tard le 2 janvier 2030 [1].

Les dates pourraient aussi changer. Le 3 décembre 2026, le NIST a invité les organisations à accélérer leur transition et annoncé qu’il publiera bientôt un calendrier de désuétude révisé et plus serré, sans préciser de nouvelles dates [2]. Considérez 2030 et 2035 comme des limites, et non comme des cibles confortables.

## Pourquoi commencer tôt

Le rapport rappelle que les migrations cryptographiques passées ont pris plus de dix ans et que celle-ci, plus complexe, prendra probablement au moins autant de temps. Pendant une longue période, les algorithmes vulnérables au quantique et leurs remplaçants post-quantiques coexisteront [1]. L’inventaire doit donc montrer les deux, système par système, pendant des années.

## Ce que cela exige d’un inventaire

Un inventaire qui se limite à la mention « utilise TLS » ne permet pas de répondre au rapport. Chaque entrée devrait indiquer quelle règle s’applique. Nous suggérons de consigner :

- l’algorithme et son jeu de paramètres, ou la longueur de clé ;
- son usage : signature ou établissement de clés ;
- l’endroit où il a été trouvé, la méthode de vérification et la date ;
- le système, son responsable et sa criticité ;
- la durée pendant laquelle les données protégées doivent rester secrètes ;
- la dépendance qui commande le changement : votre code, une bibliothèque, un appareil ou un fournisseur.

La distinction entre signature et établissement de clés compte, car les deux se modifient souvent séparément. Dans TLS 1.3, par exemple, un groupe hybride post-quantique change l’échange de clés et laisse la signature du certificat telle quelle [3].

## Les données à longue durée de vie d’abord

Le rapport rappelle le théorème de Mosca. Si X est le nombre d’années pendant lesquelles les données doivent rester protégées et Y le temps nécessaire à la transition, les organisations doivent commencer avant que X + Y dépasse Z, le délai prévu avant l’existence d’un ordinateur quantique capable de casser la cryptographie [1]. Personne ne connaît Z. Consignez votre hypothèse à côté de l’inventaire, afin qu’elle puisse être contestée et révisée.

## Trois vérifications pour ce trimestre

Ce qui suit est notre conseil, et non une exigence du rapport.

- Comptez les entrées qui utilisent un algorithme des listes ci-dessus, et comptez à part celles que vous n’avez pas pu identifier.
- Pour chaque système critique, nommez le responsable du remplacement et l’élément dont il dépend.
- Demandez à chaque fournisseur important un plan daté qui nomme les jeux de paramètres qu’il livrera.

Une liste honnête des inconnues est plus utile qu’un rapport sans tache qui les a ignorées.`,
};
