import type { ArticleBody } from '../types';
import { R } from '../refs';

export const body: ArticleBody = {
  refs: [R.rfc10024, R.rfc9954, R.fips203, R.ncscTls, R.iana, R.ir8547],
  en: `Hybrid key exchange combines a traditional elliptic-curve exchange with a post-quantum one, so that a connection does not rely on either alone. For TLS 1.3 the mechanism is now published: RFC 9954 describes the general construction [2], and RFC 10024, a Proposed Standard dated August 2026, defines three groups that use ML-KEM [1].

## Why start with key exchange

Traffic recorded today could be decrypted later if its key exchange relied only on a quantum-vulnerable algorithm. Changing the key exchange protects connections made from that moment on. Certificate signatures matter too, but a forged signature is a risk only once a capable computer exists, not for traffic already captured. That is our reason for suggesting key exchange as the first TLS change for data that must stay secret for years.

## The three groups

RFC 10024 defines [1]:

- X25519MLKEM768, code point 4588 (0x11EC);
- SecP256r1MLKEM768, code point 4587 (0x11EB);
- SecP384r1MLKEM1024, code point 4589 (0x11ED).

The IANA registry lists TLS supported groups and marks whether each is recommended [5]. ML-KEM itself is specified in FIPS 203 [3].

For X25519MLKEM768, the client sends a key share of 1,216 bytes (1,184 for ML-KEM-768 and 32 for X25519) and the server replies with 1,120 bytes (1,088 and 32). The two shared secrets are concatenated, ML-KEM first, into 64 bytes that feed the normal TLS 1.3 key schedule [1].

## Check 1: are you on TLS 1.3?

These groups are defined for TLS 1.3 [1]. The UK National Cyber Security Centre notes that TLS 1.3 is the only TLS version that supports post-quantum cryptography [4]. A service still limited to TLS 1.2 needs that upgrade first.

## Check 2: can the path carry larger messages?

A client key share of 1,216 bytes is far larger than the 32 bytes of X25519 alone, and the ClientHello that carries it may no longer fit in a single network packet. Larger handshakes can expose assumptions in equipment along the way. Test through the real path: load balancers, inspection devices, firewalls and any middlebox that parses the handshake. Test from the networks your users are actually on.

## Check 3: what terminates each connection?

A browser may negotiate a hybrid group with your content delivery network while the connection from that network to your own server stays classical. List every segment: client to edge, edge to origin, service to service, and administrative access. Record for each which group was actually negotiated, not which one is configured.

## Check 4: libraries and configuration

Confirm which version of your TLS library or appliance supports the group you want, whether it is enabled by default, and whether your configuration pins an older list of groups. A pinned list can leave an upgraded library negotiating a classical exchange.

## Check 5: validation requirements

If your organisation requires FIPS-validated modules, check what is validated, not only what is implemented. The ordering of the two secrets differs between the groups for FIPS reasons [1].

## Expect the work to continue

NIST IR 8547 describes hybrid solutions as a hedge that adds complexity, and says they are typically expected to be temporary measures leading to a later transition [6]. Record each place you enable a hybrid group, so that you can find it again when that next step comes.

## What hybrid key exchange does not do

It protects the key exchange. It does not change the certificate or its signature, which remain RSA or ECDSA unless you replace them separately. It does not protect data at rest, and it does nothing for traffic recorded before you enabled it. Do not report a system as "post-quantum" because one handshake negotiated a hybrid group.

## A careful rollout

Start with one low-risk service whose clients you know well. Keep the classical groups available so that older clients still connect, and watch handshake failures and latency. Decide beforehand what would make you roll back, and keep the evidence: the negotiated group, the date and the client types tested.`,
  fr: `L’échange de clés hybride associe un échange traditionnel sur courbe elliptique à un échange post-quantique, de sorte qu’une connexion ne repose sur aucun des deux seulement. Pour TLS 1.3, le mécanisme est maintenant publié : la RFC 9954 décrit la construction générale [2], et la RFC 10024, norme proposée datée d’août 2026, définit trois groupes fondés sur ML-KEM [1].

## Pourquoi commencer par l’échange de clés

Le trafic enregistré aujourd’hui pourrait être déchiffré plus tard si son échange de clés ne reposait que sur un algorithme vulnérable au quantique. Changer l’échange de clés protège les connexions établies à partir de ce moment. Les signatures de certificats comptent aussi, mais une signature contrefaite ne devient un risque qu’une fois un ordinateur assez puissant disponible, et non pour le trafic déjà capté. C’est pourquoi nous suggérons de commencer par l’échange de clés pour les données qui doivent rester secrètes pendant des années.

## Les trois groupes

La RFC 10024 définit [1] :

- X25519MLKEM768, code 4588 (0x11EC) ;
- SecP256r1MLKEM768, code 4587 (0x11EB) ;
- SecP384r1MLKEM1024, code 4589 (0x11ED).

Le registre de l’IANA énumère les groupes TLS pris en charge et indique s’ils sont recommandés [5]. ML-KEM est lui-même défini dans la norme FIPS 203 [3].

Avec X25519MLKEM768, le client envoie une part de clé de 1 216 octets (1 184 pour ML-KEM-768 et 32 pour X25519) et le serveur répond avec 1 120 octets (1 088 et 32). Les deux secrets partagés sont concaténés, celui de ML-KEM en premier, en 64 octets qui alimentent la dérivation de clés habituelle de TLS 1.3 [1].

## Vérification 1 : utilisez-vous TLS 1.3 ?

Ces groupes sont définis pour TLS 1.3 [1]. Le Centre national de cybersécurité du Royaume-Uni souligne que TLS 1.3 est la seule version de TLS qui prend en charge la cryptographie post-quantique [4]. Un service limité à TLS 1.2 doit d’abord franchir ce pas.

## Vérification 2 : le trajet supporte-t-il de plus gros messages ?

Une part de clé de 1 216 octets est bien plus grosse que les 32 octets de X25519 seul, et le message ClientHello qui la transporte peut ne plus tenir dans un seul paquet réseau. Des messages de négociation plus gros peuvent révéler des limites dans les équipements traversés. Testez le trajet réel : répartiteurs de charge, appareils d’inspection, pare-feu et tout intermédiaire qui analyse la négociation. Testez depuis les réseaux que vos utilisateurs emploient réellement.

## Vérification 3 : où se termine chaque connexion ?

Un navigateur peut négocier un groupe hybride avec votre réseau de diffusion de contenu alors que la connexion de ce réseau à votre serveur reste classique. Énumérez chaque segment : du client à la périphérie, de la périphérie au serveur d’origine, de service à service et pour l’accès d’administration. Consignez pour chacun le groupe réellement négocié, et non celui qui est configuré.

## Vérification 4 : bibliothèques et configuration

Confirmez quelle version de votre bibliothèque ou appliance TLS prend en charge le groupe voulu, s’il est activé par défaut et si votre configuration impose une ancienne liste de groupes. Avec une liste figée, une bibliothèque mise à jour peut continuer de négocier un échange classique.

## Vérification 5 : exigences de validation

Si votre organisation exige des modules validés FIPS, vérifiez ce qui est validé, et pas seulement ce qui est mis en œuvre. L’ordre des deux secrets diffère d’un groupe à l’autre pour des raisons liées aux FIPS [1].

## Le travail ne s’arrête pas là

Le rapport NIST IR 8547 décrit les solutions hybrides comme une protection qui ajoute de la complexité et indique qu’elles sont généralement appelées à être temporaires, avant une transition ultérieure [6]. Consignez chaque endroit où vous activez un groupe hybride, pour le retrouver le moment venu.

## Ce que l’échange hybride ne fait pas

Il protège l’échange de clés. Il ne modifie ni le certificat ni sa signature, qui restent RSA ou ECDSA tant que vous ne les remplacez pas séparément. Il ne protège pas les données au repos et ne change rien au trafic enregistré avant son activation. Ne déclarez pas un système « post-quantique » parce qu’une négociation a retenu un groupe hybride.

## Un déploiement prudent

Commencez par un service peu risqué dont vous connaissez bien les clients. Conservez les groupes classiques pour que les anciens clients puissent encore se connecter, et surveillez les échecs de négociation et la latence. Décidez à l’avance ce qui justifierait un retour en arrière et conservez les preuves : le groupe négocié, la date et les types de clients testés.`,
};
