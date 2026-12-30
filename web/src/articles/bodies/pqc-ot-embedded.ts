import type { ArticleBody } from '../types';
import { R } from '../refs';

export const body: ArticleBody = {
  refs: [R.cisaOt, R.rfc7228, R.fips203, R.sp208, R.cswp39],
  en: `Operational technology runs physical processes, and its equipment often stays in service far longer than office IT. The U.S. Cybersecurity and Infrastructure Security Agency (CISA) expects post-quantum cryptography for OT to be a significant and enduring challenge [1].

## Where public-key cryptography hides

OT uses asymmetric cryptography less than IT does, but not never. CISA lists remote access and VPNs, access to historians and engineering data, permissions to change control logic, verification of software and firmware updates, and certificate-based protocols such as OPC UA and Modbus TCP security [1]. It also describes risks: unauthorised remote access, altered messages between devices, persistent malware where secure boot is defeated, and later decryption of intercepted data [1].

## The constraints

Lifetimes and change control. Some platforms need extensive safety testing after an update, run software that is no longer supported, or must remain as validated for decades [1].

Processing power. Added cryptographic work may exceed what existing OT hardware can do, and some equipment may have to be replaced or surrounded by capable architecture [1].

Memory and size. RFC 7228 describes constrained devices by class; a Class 1 device has about 10 KiB of RAM and about 100 KiB of code space [2]. Compare that with ML-KEM-768, whose encapsulation key is 1,184 bytes and ciphertext 1,088 bytes [3]. These sizes do not rule a device out, but they have to be measured on the actual hardware, together with the protocol stack.

Fixed algorithms. Embedded systems often include only a minimal set of primitives chosen at build time, and may not support loading new cryptographic modules after deployment [5].

## Not every device needs the same answer

A sensor that sends unauthenticated readings on an isolated segment and a gateway that accepts remote maintenance sessions carry very different exposure. CISA notes that risks vary significantly between organisations because OT implementations are often unique [1]. Judge each device by what its cryptography protects, how it can be reached and how long it will remain in service, rather than by its type alone.

## A phased approach

The phases below are our proposal, built on the sources cited.

Phase 1: inventory and classify. List devices, firmware signing keys, remote-access paths and certificates. For each, record what it protects, how it is updated, when it is due for replacement and which supplier controls the change. CISA identifies inventory and prioritisation as critical steps for OT [1].

Phase 2: reduce exposure. CISA recommends strong network segmentation, fewer OT devices at the perimeter and layered controls, and notes that devices communicating over the internet are likely to be priority candidates for mitigation [1]. These measures help now and do not wait for new device firmware. Where an old system cannot change, a cryptographic gateway outside it can perform modern cryptography on its behalf [5].

Phase 3: protect firmware trust. Signatures that verify firmware may have to remain trustworthy for the whole life of a device. NIST SP 800-208 specifies two stateful hash-based signature schemes, LMS and XMSS [4]. They require careful state management: a one-time key must never sign two messages, so the signing process needs a highly controlled environment [4]. Ask suppliers which scheme they will use and how they manage that state.

Phase 4: procure and replace. CISA advises asking for crypto-agile features when buying control equipment [1]. Put the request in purchase specifications now, because the equipment you buy next may still be running well past 2035.

## What to tell management

Do not promise a single completion date for every device. Report three figures instead: devices with a supplier plan, devices protected only by surrounding controls, and devices still unknown. Each should have an owner and a review date. Safety comes first: test every cryptographic change under the same discipline as any other change to a live process.`,
  fr: `Les technologies opérationnelles (TO) pilotent des procédés physiques, et leurs équipements restent souvent en service bien plus longtemps que ceux des TI de bureau. La Cybersecurity and Infrastructure Security Agency (CISA) des États-Unis s’attend à ce que la mise en œuvre de la cryptographie post-quantique dans les TO constitue un défi important et durable [1].

## Où se cache la cryptographie à clé publique

Les TO recourent moins à la cryptographie asymétrique que les TI, mais elles y recourent. La CISA cite l’accès à distance et les RPV, l’accès aux historiques et aux données d’ingénierie, les permissions de modification de la logique de commande, la vérification des mises à jour de logiciels et de micrologiciels et les protocoles à certificats tels qu’OPC UA et Modbus TCP sécurisé [1]. Elle décrit aussi les risques : accès à distance non autorisé, altération des messages entre appareils, logiciels malveillants persistants lorsque le démarrage sécurisé est contourné et déchiffrement ultérieur de données interceptées [1].

## Les contraintes

Durée de vie et gestion des changements. Certaines plateformes exigent des essais de sûreté poussés après une mise à jour, exécutent des logiciels qui ne sont plus pris en charge ou doivent demeurer telles que validées pendant des décennies [1].

Puissance de calcul. La charge cryptographique supplémentaire peut dépasser les capacités du matériel existant ; certains équipements devront être remplacés ou entourés d’une architecture plus capable [1].

Mémoire et taille. La RFC 7228 classe les appareils contraints ; un appareil de classe 1 dispose d’environ 10 Kio de mémoire vive et 100 Kio de code [2]. Comparez avec ML-KEM-768, dont la clé d’encapsulation fait 1 184 octets et le cryptogramme 1 088 octets [3]. Ces tailles n’excluent pas un appareil, mais elles doivent être mesurées sur le matériel réel, avec la pile protocolaire.

Algorithmes figés. Les systèmes embarqués ne contiennent souvent qu’un ensemble minimal de primitives choisi à la compilation et ne permettent pas toujours de charger de nouveaux modules après le déploiement [5].

## Tous les appareils n’appellent pas la même réponse

Un capteur qui transmet des mesures non authentifiées sur un segment isolé et une passerelle qui accepte des séances de maintenance à distance ne présentent pas du tout la même exposition. La CISA souligne que les risques varient beaucoup d’une organisation à l’autre, les mises en œuvre de TO étant souvent uniques [1]. Jugez chaque appareil selon ce que sa cryptographie protège, la façon de l’atteindre et la durée pendant laquelle il restera en service, plutôt que selon son seul type.

## Une approche par phases

Les phases ci-dessous sont notre proposition, fondée sur les sources citées.

Phase 1 : inventorier et classer. Recensez les appareils, les clés de signature des micrologiciels, les accès à distance et les certificats. Pour chacun, notez ce qu’il protège, son mode de mise à jour, sa date de remplacement et le fournisseur qui maîtrise le changement. La CISA considère l’inventaire et la priorisation comme des étapes essentielles pour les TO [1].

Phase 2 : réduire l’exposition. La CISA recommande une segmentation rigoureuse du réseau, moins d’appareils de TO en périphérie et des contrôles en couches, et signale que les appareils communiquant par Internet seront probablement prioritaires [1]. Ces mesures agissent dès maintenant, sans attendre de nouveaux micrologiciels. Lorsqu’un ancien système ne peut changer, une passerelle cryptographique placée devant lui peut réaliser une cryptographie moderne à sa place [5].

Phase 3 : protéger la confiance envers les micrologiciels. Les signatures qui vérifient les micrologiciels doivent parfois rester fiables pendant toute la vie de l’appareil. La publication NIST SP 800-208 définit deux schémas de signature à base de hachage avec état, LMS et XMSS [4]. Ils exigent une gestion rigoureuse de cet état : une clé à usage unique ne doit jamais signer deux messages, et la signature doit se faire dans un environnement très contrôlé [4]. Demandez aux fournisseurs quel schéma ils utiliseront et comment ils gèrent cet état.

Phase 4 : acheter et remplacer. La CISA conseille d’exiger des fonctions d’agilité cryptographique à l’achat d’équipements de commande [1]. Inscrivez cette exigence dans vos devis dès maintenant : le matériel acheté aujourd’hui pourrait encore fonctionner bien après 2035.

## Que dire à la direction

Ne promettez pas une date unique pour tous les appareils. Présentez plutôt trois chiffres : les appareils couverts par un plan du fournisseur, ceux protégés seulement par des mesures périphériques et ceux qui restent inconnus. Chacun doit avoir un responsable et une date de révision. La sûreté passe d’abord : soumettez tout changement cryptographique à la même discipline que les autres modifications d’un procédé en service.`,
};
