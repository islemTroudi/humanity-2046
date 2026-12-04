// server/config.js — lecture des variables d'environnement.
// Aucune valeur secrète n'est codée en dur : tout passe par process.env.
// En local : node --env-file=server/.env --max-old-space-size=200 server/index.js
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))

export const config = {
  port: Number(process.env.PORT || 3000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  aiApiKey: process.env.AI_API_KEY || '',
  aiApiUrl: process.env.AI_API_URL || '',
  aiModel: process.env.AI_MODEL || '',
  aiDailyCap: Number(process.env.AI_DAILY_CAP || 1000),
  adminToken: process.env.ADMIN_TOKEN || '',
  authSecret: process.env.AUTH_SECRET || 'dev-only-insecure-secret',
  // Les chemins relatifs sont résolus depuis le dossier server/ pour que le
  // serveur fonctionne quel que soit le cwd de lancement.
  dbPath: process.env.DB_PATH
    ? resolve(process.env.DB_PATH)
    : resolve(here, 'data', 'app.db'),
  achievementsPath: process.env.ACHIEVEMENTS_PATH
    ? resolve(process.env.ACHIEVEMENTS_PATH)
    : resolve(here, '..', 'src', 'data', 'achievements.json'),
  imagesDir: process.env.IMAGES_DIR
    ? resolve(process.env.IMAGES_DIR)
    : resolve(here, '..', 'public', 'images'),
  serverDir: here,
}

if (!process.env.AUTH_SECRET) {
  console.warn('[config] AUTH_SECRET absent : secret de développement utilisé (à définir en prod).')
}
