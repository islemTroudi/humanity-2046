# 🏛️ Musée des réussites de l'Humanité (2006 → 2046)

> **Nuit de l'Info 2026** · Sujet national n°1 « Le musée des réussites de l'Humanité » · Défi **AXOPEN — « Débranchez le serveur ! »** (Peer-2-Peer, Éco-conception)
>
> Un musée collaboratif où **les visiteurs construisent le musée ensemble, de navigateur à navigateur, sans serveur applicatif.**

- 🌐 Démo : `[URL Vercel]`
- 💻 Code : `[URL du dépôt]`
- 👥 Équipe : `[nom de l'équipe]`

---

## 1. Le projet

De retour de 2046, nous ouvrons un musée qui raconte les réussites de l'Humanité entre 2006 et 2046 :

- **Salles thématiques** : Santé & Vivant, Espace & Sciences, Climat & Énergie, Humain & Culture.
- **Collection permanente** : 13 œuvres, dont des réussites réelles (2006–2026 : CRISPR, boson de Higgs, accord de Paris, vaccins à ARNm, télescope James Webb…) et des **souvenirs du futur** (2027–2046, fictifs et signalés comme tels).
- **Expositions éphémères** : chaque visiteur peut ajouter sa propre exposition, visible en direct par tous les autres.
- **Visites guidées partagées** : un visiteur devient guide ; les autres peuvent le suivre et voient les œuvres s'enchaîner en temps réel.
- **Livre d'or** et **likes** partagés.
- **Présence** : nombre de visiteurs et visiteurs par salle, en direct.
- **Ouvert à toutes et tous** : navigation au clavier, lecteurs d'écran (rôles ARIA, zones `aria-live`), mode **contraste élevé**, **texte agrandi**, respect de `prefers-reduced-motion` et du mode sombre, aucune image (emoji et texte seulement), fonctionne **hors ligne**.

### Fonctionnalités P2P

| Fonctionnalité | Données échangées | Passe par un serveur ? |
|---|---|---|
| Expositions éphémères | titre, année, salle, texte | ❌ Non (WebRTC) |
| Visite guidée partagée | œuvre en cours du guide | ❌ Non (WebRTC) |
| Livre d'or | messages | ❌ Non (WebRTC) |
| Likes | votes | ❌ Non (WebRTC) |
| Présence | pseudo, salle visitée | ❌ Non (WebRTC) |

---

## 2. Architecture

```
┌────────────┐        WebRTC (DataChannel, chiffré DTLS)        ┌────────────┐
│ Visiteur A │ <──────────────────────────────────────────────> │ Visiteur B │
│ Yjs + IDB  │                                                   │ Yjs + IDB  │
└─────┬──────┘                                                   └─────┬──────┘
      │  mise en relation uniquement (SDP / ICE)                        │
      └─────────────► Serveur de signalisation (Render) ◄──────────────┘
                      ne voit jamais les données du musée

   HTML/CSS/JS : un seul fichier statique servi par Vercel
```

| Brique | Rôle | Choix |
|---|---|---|
| Front | Interface du musée | 1 fichier HTML/CSS/JS, sans build ni framework |
| Hébergement | Servir le fichier | **Vercel** (statique, offre gratuite) |
| Synchronisation | État partagé sans conflit | **Yjs** (CRDT) |
| Transport | Échange direct entre navigateurs | **WebRTC** via `y-webrtc` |
| Persistance | Chaque visiteur garde sa copie | **IndexedDB** via `y-indexeddb` |
| Mise en relation | Les visiteurs se trouvent | **Serveur de signalisation maison** (85 lignes Node.js) sur **Render** |

### Flux d'une modification

1. Un visiteur ajoute une exposition : elle est appliquée **localement** (affichage immédiat, même hors ligne).
2. Yjs encode un petit *delta* binaire.
3. Le delta part **directement** vers les autres visiteurs par DataChannel WebRTC.
4. Chaque pair fusionne le delta : le CRDT garantit que tout le monde converge vers le même musée, quel que soit l'ordre d'arrivée.
5. Chaque pair sauvegarde dans IndexedDB.

---

## 3. Conformité aux règles du défi

| Règle | Notre réponse |
|---|---|
| Répondre au sujet national | Musée des réussites de l'Humanité 2006–2046 (sujet n°1) |
| Vraie partie collaborative en P2P | Expositions, visites guidées, livre d'or, likes, présence : tout passe de pair à pair |
| Back-end réduit au minimum et justifié | **Aucun back-end applicatif.** Seul composant serveur : la signalisation (ci-dessous) |
| Le back-end ne relaie pas les données | Vrai : le serveur ne gère que `subscribe`, `unsubscribe`, `publish` (échanges SDP/ICE) et `ping` |
| Hébergement statique | Vercel, un seul fichier `index.html` |
| Services P2P autorisés | Serveur de signalisation (le nôtre) et serveurs STUN publics fournis par défaut par la bibliothèque (simple-peer, utilisée par y-webrtc) |

### Justification du seul composant serveur

`server/server.js` (85 lignes, une dépendance : `ws`) est un **serveur de signalisation**. Il permet à deux navigateurs de s'échanger leurs « cartes de visite » réseau (offres/réponses SDP, candidats ICE) pour ouvrir une connexion directe. Il ne stocke rien et ne contient aucune logique du musée.

**Preuve :** après la connexion de deux visiteurs, coupez le service Render : ils continuent d'échanger expositions, likes et messages. Seuls les *nouveaux* visiteurs ne pourraient plus rejoindre la salle.

> L'esprit du défi : le serveur aide les pairs à se trouver, il ne relaie pas leurs données. C'est exactement son rôle ici.

---

## 4. Ce que le P2P nous fait gagner

### 4.1 Temps et code

Mesures réelles de ce dépôt :

| Fichier | Lignes | Taille |
|---|---|---|
| `web/index.html` (HTML + CSS + JS, tout le musée) | 187 | 14,8 Ko (6,2 Ko compressé) |
| `server/server.js` (signalisation) | 85 | 2,6 Ko |

Comparaison avec une architecture client-serveur classique équivalente (estimation, non mesurée) :

| | Classique | Notre approche |
|---|---|---|
| Services à écrire | API REST + WebSocket + base de données + gestion des conflits | **0** (Yjs fait la synchronisation) |
| Modèle de données serveur, migrations, auth | Oui | **Aucun** |
| Coordination front / back | Contrats d'API, mocks, versions | **Inexistante** |
| Code serveur lié au musée | plusieurs centaines de lignes | **0** (les 85 lignes de signalisation sont génériques et réutilisables pour n'importe quelle appli) |

### 4.2 Coût d'infrastructure

| Poste | Classique | Notre approche |
|---|---|---|
| Serveur applicatif | ~5–20 €/mois | **0 €** |
| Base de données managée | ~10–30 €/mois | **0 €** (IndexedDB chez chaque visiteur) |
| Bande passante des échanges | à l'usage | **0 €** (portée par les visiteurs) |
| Front statique | ~0–5 €/mois | **0 €** (Vercel, offre gratuite) |
| Signalisation | incluse dans le serveur | **0 €** (Render, offre gratuite, voir limites) |

Plus il y a de visiteurs, plus le musée est robuste, et la facture reste à zéro. *(Ordres de grandeur indicatifs pour la colonne « Classique ».)*

### 4.3 Éco-conception

- Aucun serveur applicatif allumé en permanence pour des données.
- Aucune image, aucune police externe : emoji et polices système.
- Un seul fichier de 6,2 Ko compressé, hors bibliothèques (Yjs, y-webrtc, y-indexeddb) chargées depuis un CDN et mises en cache par le navigateur.
- Pas de polling : du trafic uniquement quand quelque chose change, par petits deltas binaires.
- Fonctionne hors ligne : moins de requêtes réseau.
- Mode sombre et animations réduites selon les préférences du système.
- Mesures à ajouter avant le rendu : `[score Lighthouse]`, `[EcoIndex]`, `[poids total de la page]`.

---

## 5. Redonner du pouvoir aux visiteurs

- **Pas de propriétaire central** : personne ne peut monétiser, censurer ou supprimer le musée d'un clic.
- **Pas de point unique de panne** : si la signalisation tombe, les visiteurs déjà connectés continuent.
- **Les données restent chez ceux qui les produisent** : chaque visiteur garde une copie dans son navigateur et peut l'**exporter** en JSON (bouton « Exporter »).
- **Pas de compte, pas de profil à revendre** : un pseudo local suffit.
- **Transport chiffré** : les DataChannel WebRTC sont chiffrés (DTLS).
- **Salles privées** : le nom de la salle fait partie du lien (`#nom-de-salle`), on partage le lien avec ceux qu'on veut inviter.
- **Un musée vraiment ouvert** : accessibilité clavier, lecteurs d'écran, contraste, taille du texte.

---

## 6. Limites assumées

| Limite | Explication | Pistes |
|---|---|---|
| **Modération** | Sans serveur, personne ne peut supprimer un contenu chez tous les visiteurs. Nous proposons seulement un bouton **« Masquer (pour moi) »** qui agit localement. | Signalements votés par les pairs, rôles de conservateur signés, salle sur invitation |
| **Persistance** | Si plus aucun visiteur n'est en ligne, les nouveaux arrivants ne récupèrent pas les expositions ajoutées (la collection permanente, elle, est dans le code). | Pair « gardien » toujours en ligne, import/export, stockage décentralisé |
| **Confiance entre pairs** | Les pseudos ne sont pas authentifiés ; un pair malveillant peut usurper un pseudo ou publier du contenu indésirable. | Signatures cryptographiques, liste d'invités |
| **Vie privée** | WebRTC peut révéler l'adresse IP aux autres visiteurs. | Relais TURN pour la masquer |
| **Réseaux restrictifs** | Certains pare-feu bloquent WebRTC. | TURN en secours |
| **Passage à l'échelle** | Le maillage complet se dégrade au-delà de quelques dizaines de visiteurs simultanés par salle. | Topologie en étoile ou relais élus, plusieurs salles |
| **Cold start Render** | Sur l'offre gratuite, le service s'endort : la première connexion peut prendre environ une minute. | Réveil automatique au chargement de la page, offre payante, serveurs de secours |
| **Dépendance à la signalisation** | Si Render tombe, de nouveaux visiteurs ne peuvent plus se trouver. | Plusieurs URL dans `SIGNALING`, auto-hébergement possible |

---

## 7. Lancer, tester et déployer (pas à pas)

Prérequis : Node.js ≥ 18, Git, un compte GitHub, un compte Render et un compte Vercel (gratuits). WebRTC demande **HTTPS ou localhost** (c'est le cas sur Vercel).

### 7.1 Test en local

```bash
# Terminal 1 : serveur de signalisation
cd server
npm install
npm start                      # affiche : Signaling server on :4444

# Terminal 2 : front, depuis la racine du dépôt
npx serve web                  # http://localhost:3000
```

Dans `web/index.html`, mettez temporairement :

```js
const SIGNALING = ["ws://localhost:4444"];
```

Ouvrez `http://localhost:3000/#musee-2046` dans **deux onglets** et vérifiez :

1. Ajoutez une exposition dans l'onglet A : elle apparaît dans B.
2. Le compteur « visiteurs » passe à 2.
3. Dans A : ouvrez une œuvre, « Guider les autres ». Dans B : « Suivre le guide ». Changez d'œuvre dans A : B suit.
4. Livre d'or et ❤️ fonctionnent dans les deux sens.
5. **Preuve P2P** : arrêtez le serveur (Ctrl+C dans le terminal 1). Les deux onglets continuent d'échanger.

### 7.2 Mettre le code sur GitHub

Remettez `SIGNALING` à `["wss://p2p-signaling.onrender.com"]` (à corriger en 7.4), créez un dépôt vide sur github.com, puis :

```bash
git init
git add .
git commit -m "Musée des réussites de l'Humanité - P2P"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/musee-2046.git
git push -u origin main
```

### 7.3 Déployer la signalisation sur Render

1. render.com → *New → Blueprint* → choisissez le dépôt (le fichier `render.yaml` crée le service `p2p-signaling`, offre gratuite).
   Alternative : *New → Web Service*, Root Directory `server`, Build `npm install`, Start `npm start`, offre Free.
2. Attendez le statut « Live » et copiez l'URL, par exemple `https://p2p-signaling-xxxx.onrender.com`.
3. Ouvrez-la dans le navigateur : elle doit afficher `signaling ok`.

### 7.4 Brancher Render dans le front

Dans `web/index.html`, mettez **votre** URL en `wss://` :

```js
const SIGNALING = ["wss://p2p-signaling-xxxx.onrender.com"];
```

```bash
git add . && git commit -m "URL de signalisation" && git push
```

### 7.5 Déployer le front sur Vercel

1. vercel.com → *Add New → Project* → importez le dépôt.
2. Framework Preset « Other », aucune commande de build (`vercel.json` pointe déjà sur `web`).
3. *Deploy* → URL du type `https://musee-2046.vercel.app`.

### 7.6 Tester en ligne

Ouvrez l'URL Vercel sur **deux appareils** (par exemple PC + téléphone) et refaites les tests de 7.1. Le badge doit afficher « signalisation OK ». La première connexion peut prendre jusqu'à environ une minute (réveil de Render).

### 7.7 Mesures à ajouter au README

```bash
npx cloc web server/server.js          # lignes de code
```

- **Lighthouse** : Chrome → F12 → Lighthouse → *Analyze* sur l'URL Vercel.
- **EcoIndex** : saisir l'URL sur ecoindex.fr.

Reportez les scores dans la section 4.3, puis :

```bash
git add . && git commit -m "README final" && git push
```

> 💡 Avant une démo, ouvrez l'URL Render dans un onglet 1 à 2 minutes avant : elle réveille le serveur gratuit.

---

## 8. Stack

- Front : HTML / CSS / JavaScript natif (modules ES, sans build)
- CRDT : [Yjs](https://yjs.dev) · Transport : [y-webrtc](https://github.com/yjs/y-webrtc) · Persistance : [y-indexeddb](https://github.com/yjs/y-indexeddb)
- Signalisation : Node.js + [ws](https://github.com/websockets/ws) sur Render
- Hébergement : Vercel

## 9. Structure

```
.
├── web/index.html     # tout le musée (HTML + CSS + JS)
├── server/            # serveur de signalisation (server.js, package.json)
├── render.yaml        # déploiement Render
├── vercel.json        # déploiement Vercel
└── README.md
```

## 10. Pistes d'amélioration

- Salles à thème créées par les visiteurs, et visites guidées enregistrées.
- Signature des expositions et signalement voté par les pairs.
- Pair « gardien » facultatif pour la persistance.
- Audio (lecture à voix haute) et description longue des œuvres.
- Plusieurs serveurs de signalisation pour la tolérance aux pannes.

## 11. Équipe

| Nom | Rôle |
|---|---|
| `[Nom]` | `[Rôle]` |

## 12. Licence

`[MIT]`

---

*Les « souvenirs du futur » (2027–2046) sont des fictions imaginées pour le sujet. Les réussites de 2006 à 2026 sont des faits réels, présentés de manière simplifiée.*
