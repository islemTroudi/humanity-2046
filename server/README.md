# humanity-2046 — API backend

API Node.js 20+ (ESM) pour le musée : Hono + `@hono/node-server`,
SQLite via `better-sqlite3`, relais WebRTC via `ws`.

## Démarrage

```bash
cd server
npm install
cp .env.example .env   # puis remplir AUTH_SECRET et ADMIN_TOKEN
node --env-file=.env --max-old-space-size=200 index.js
```

Ou sans fichier env (variables d'environnement du shell / Render) :

```bash
node --max-old-space-size=200 index.js
```

## Dépendances et justification

| Paquet | Rôle |
|---|---|
| `hono` | Routage HTTP minimaliste, empreinte mémoire très faible (~50 Ko) |
| `@hono/node-server` | Adaptateur Node officiel pour Hono, sans couche Express |
| `better-sqlite3` | SQLite synchrone embarqué, requêtes préparées, mode WAL |
| `ws` | Serveur WebSocket standard pour le relais de signalisation P2P |

Aucune dépendance de token JWT (HMAC-SHA256 via `node:crypto`), aucun ORM,
aucun framework de test (tests via `node --test` natif).

## Base de données

`DB_PATH` (défaut `server/data/app.db`). **Le fichier doit vivre sur un
disque persistant** — sinon comptes et favoris sont perdus à chaque
redémarrage (voir `render.yaml`, disque monté sur `/var/data`).

Seules les données `username` + `password_hash` (scrypt) et les favoris
sont stockés. Rien d'autre.

## Endpoints

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/health` | public | Sonde de vie (Render, uptime pinger) |
| GET | `/api/mem` | public | RSS/heap courant (mesure mémoire) |
| GET | `/api/achievements` | public | Liste filtrable `?category=`, `?type=` |
| GET | `/api/achievements/:id` | public | Une exposition |
| POST | `/api/guide` | public, 20 req/min/IP | Copilote Responsable (repli plein-texte si IA absente) |
| WS | `/ws?room=CODE` | public | Signalisation WebRTC (max 20 pairs/salle, 100 salles) |
| POST | `/api/auth/register` | public, 10/15 min/IP | Inscription → token 7 jours |
| POST | `/api/auth/login` | public, 10/15 min/IP | Connexion → token 7 jours |
| GET | `/api/favorites` | bearer | Favoris de l'utilisateur |
| PUT | `/api/favorites/:id` | bearer | Ajouter un favori |
| DELETE | `/api/favorites/:id` | bearer | Retirer un favori |
| POST | `/api/favorites/merge` | bearer | Fusion localStorage ↔ serveur |
| DELETE | `/api/account` | bearer | Supprime compte + favoris |
| POST | `/api/docagent` | `Bearer ADMIN_TOKEN` | Correction/résumé/incohérences d'un texte |
| GET | `/api/check` | `Bearer ADMIN_TOKEN` | Rapport Data Detective sur le JSON |

## Tests

```bash
npm test   # node --test : API, auth, favoris, admin, WebSocket
```

## Mesure mémoire

Voir `MEMORY.md` à la racine du dépôt et `scripts/measure-memory.js`.
