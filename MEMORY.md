# Mesure mémoire — humanity-2046 API

Mesure effectuée avec `node scripts/measure-memory.js` (Node.js v22.21.0,
Windows, `better-sqlite3` + `hono` + `ws`).

## Résultats

| État | RSS |
|---|---|
| Au repos (après démarrage) | **56,2 Mo** |
| Au pic (2000 requêtes, 50 connexions simultanées) | **75,3 Mo** |
| Après stabilisation | **73,1 Mo** |

Budget : **300 Mo** → marge d'environ **225 Mo** au pic.

La charge couvrait `/health`, `/api/achievements` (+ filtres et détail),
`/api/guide` (repli plein-texte, l'IA n'étant pas configurée),
`/api/favorites` authentifié et `/api/check` (admin).

## Techniques utilisées pour rester sous 300 Mo

- **Heap plafonné** : démarrage avec `node --max-old-space-size=200` — le GC
  est forcé avant que le processus ne puisse gonfler.
- **Données en mémoire une seule fois** : `achievements.json` (~30 entrées)
  est lu une fois au démarrage ; les requêtes ne re-parsent jamais le fichier.
- **Cache LRU borné** (`server/util.js`) : cache des réponses `/api/guide`
  plafonné à 200 entrées ; index de recherche plafonné par construction.
- **Rate limiting en mémoire borné** : maps `IP → compteur` plafonnées à
  5000 clés avec éviction des entrées expirées — la mémoire ne croît pas avec
  le nombre d'IP distinctes.
- **Tokens stateless** : sessions utilisateur = JWT HMAC-SHA256 signé
  (7 jours), **aucun stockage serveur** → la mémoire ne dépend pas du nombre
  de visiteurs connectés.
- **WebSockets sans état** : `/ws` ne stocke que les sockets des salles
  actives (max 100 salles × 20 pairs) ; rien n'est persisté, les salles vides
  sont supprimées. `maxPayload` = 16 Ko par message.
- **Corps de requête limités** : 10 Ko par défaut (32 Ko pour DocAgent),
  lecture en flux avec annulation — les gros corps sont rejetés sans être
  bufferisés entièrement.
- **SQLite embarqué, une seule connexion** : `better-sqlite3` en mode WAL,
  requêtes préparées réutilisées — pas de pool, pas d'ORM, empreinte minimale.
- **Peu de dépendances** : `hono`, `@hono/node-server`, `ws`, `better-sqlite3`.
  Pas de framework lourd, pas de transpilation, pas de node_modules superflu.
- **Appels IA bornés** : timeout 10 s (`AbortSignal.timeout`), plafond
  journalier configurable (`AI_DAILY_CAP`) et cache LRU des réponses —
  une IA lente ou en panne ne peut pas faire gonfler la mémoire ni les coûts.

## Reproduire

```bash
node scripts/measure-memory.js
```

Le script démarre le serveur sur un port libre avec une base SQLite
temporaire, envoie 2000 requêtes (50 en parallèle) via `fetch`, puis affiche
le RSS mesuré via `GET /api/mem`.
