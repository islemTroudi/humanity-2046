# 🏛️ Musée des réussites de l'Humanité (2006 → 2046)

## Projet
Réponse au sujet national 2026 « Le musée des réussites de l'Humanité » : un musée avec quatre salles thématiques, une collection permanente (réussites réelles 2006–2026 et « souvenirs du futur » fictifs jusqu'en 2046) et des expositions éphémères ajoutées par les visiteurs. Pour tous les publics : clavier, lecteurs d'écran, contraste élevé, texte agrandi, hors ligne.

## Fonctionnalité collaborative P2P
Les visiteurs ajoutent des expositions, likent, écrivent dans le livre d'or et **guident une visite** que les autres peuvent suivre en direct. Ces données sont transmises **directement entre navigateurs** (WebRTC, canal chiffré) et fusionnées par le CRDT **Yjs** (`y-webrtc`). Les pairs se retrouvent en rejoignant la même salle, identifiée par l'URL (`#musee-2046`).

## Rôle des serveurs
- **Backend applicatif :** aucun. Pas d'API, pas de base de données, pas de compte.
- **Signalisation :** `server/server.js` (85 lignes, Node + `ws`) sur Render. Il fait seulement se rencontrer les pairs (échange SDP/ICE, nom de salle). Il ne stocke rien et ne relaie ni expositions, ni messages, ni likes, ni visites guidées.
- **STUN :** serveurs publics par défaut de la bibliothèque. **Pas de TURN** : si une connexion directe est impossible (pare-feu strict), le pair ne peut pas rejoindre.
- **Hébergement :** un fichier statique `web/index.html` sur Vercel. Les bibliothèques Yjs sont chargées depuis le CDN esm.sh.

## Données et limites
Chaque pair garde une copie dans **IndexedDB** (jusqu'à effacement des données du navigateur) ; le pseudo et la liste des expositions masquées sont dans `localStorage`. Limites :
- **Persistance :** si plus aucun pair n'est en ligne, un nouvel arrivant ne récupère pas les expositions ajoutées (la collection permanente est dans le code).
- **Modération :** seulement un bouton « Masquer » **local** ; personne ne peut supprimer un contenu chez les autres.
- **Confiance :** pseudos non authentifiés, donc usurpation possible.
- **Disponibilité :** Render gratuit s'endort (première connexion jusqu'à ~1 min) ; sans signalisation, aucun nouveau pair ne rejoint, mais les pairs déjà connectés continuent.

## Lancer et tester
Prérequis : Node.js ≥ 18.
```sh
cd server && npm install && npm start     # ws://localhost:4444
npx serve web                             # autre terminal, depuis la racine
```
Dans `web/index.html`, mettre `SIGNALING = ["ws://localhost:4444"]`. Ouvrir `http://localhost:3000/#musee-2046` dans deux navigateurs ou appareils :
1. Ajouter une exposition dans le premier : elle apparaît dans le second.
2. Dans le premier, ouvrir une œuvre puis « Guider les autres » ; dans le second, « Suivre le guide » : il suit chaque changement d'œuvre.
3. **Preuve P2P :** arrêter le serveur (Ctrl+C) : les échanges continuent entre les deux pairs.

**Vérification réalisée :** test automatisé de la logique de l'app avec deux pairs simulés (ajout, likes, livre d'or, visite guidée, masquage) et test du serveur de signalisation (relais des messages de mise en relation). Test réel sur deux navigateurs : `[à compléter après votre essai]`.

📄 Détails (architecture, coûts, éco-conception, déploiement pas à pas) : [`docs/DETAILS.md`](docs/DETAILS.md)
