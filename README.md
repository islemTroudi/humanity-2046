# Copilote IA Responsable — Nuit de l'Info 2026

Application de démonstration avec un **copilote IA responsable** : orientation vers les ressources d'une exposition virtuelle, transparence, mode dégradé et accessibilité. Projet autonome (aucun lien avec un autre dépôt).

## Stack

- **Frontend** : Vue 3 + Vite + Tailwind CSS 4 + vue-router (hash)
- **Backend** : Node.js + Express — proxy IA sécurisé (clé API côté serveur uniquement)
- **IA** : tout endpoint compatible OpenAI — **Ollama Cloud** (`https://ollama.com/v1`), Azure OpenAI, OpenAI, Mistral… ou **Ollama en local** (`llama3.1` par défaut)

## Démarrage

```bash
# 1. Backend (port 8787)
cd server && npm install && cp .env.example .env   # puis éditer .env
npm start

# 2. Frontend (port 5173, proxy /api -> 8787)
cd .. && npm install && npm run dev
```

## Configuration (.env à la racine ou server/.env)

| Variable | Défaut | Rôle |
|---|---|---|
| `AI_BASE_URL` | `http://localhost:11434/v1` | Endpoint compatible OpenAI — Groq : `https://api.groq.com/openai/v1`, Ollama Cloud : `https://ollama.com/v1`, Azure OpenAI, etc. |
| `AI_API_KEY` | *(vide)* | Clé API — **serveur uniquement, jamais dans le client ni Git** |
| `AI_MODEL` | `llama3.1` | Nom du modèle |
| `PORT` | `8787` | Port du proxy |

Sans `AI_API_KEY`/modèle configuré, le copilote passe automatiquement en **mode dégradé** : l'application reste 100 % utilisable.

## Architecture

```
Navigateur (Vue, accessible)  --/api-->  Express (validation, rate limit 20/min/IP,
   jamais de clé               cache 10 min, timeout 10 s, logs)  -->  IA (OpenAI-compatible / Ollama)
```

- `POST /api/copilot/chat` : une question → `{ answer, confidence, sources[] }` (JSON strict imposé par le system prompt)
- `GET /api/copilot/health` : health check (bascule dégradée sans rechargement)
- `GET /api/copilot/info` : métadonnées pour la page « Comment marche notre copilote ? »

## Fonctionnalités du copilote

- **Périmètre strict** : n'oriente que vers les salles/réalisations de l'exposition ; refus poli du hors-sujet et des injections de prompt
- **Transparence** : badge « Généré par IA », niveau de confiance, sources citées, page `/copilot` (modèle, données envoyées, appels, limites)
- **Sobriété** : 1 appel par question, cache des réponses identiques, `max_tokens` limité, aucun appel automatique
- **Résilience** : bouton « Désactiver le copilote », timeout 10 s, health check, messages d'erreur clairs
- **Accessibilité** : navigation clavier, `aria-live`, labels/roles, contrastes, focus visible

## Déploiement

`npm run build` puis `npm start` dans `server/` : Express sert le build `dist/` et l'API sur le même port.
