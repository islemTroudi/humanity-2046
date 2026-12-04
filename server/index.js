// server/index.js — API du musée HUMANITY 2046 (Hono + @hono/node-server).
// Démarrage : node --max-old-space-size=200 server/index.js
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { config } from './config.js'
import { openDb } from './db.js'
import { achievements, getById, hasId, guideCache } from './data.js'
import { guide, docAgent } from './ai.js'
import { buildReport } from './check.js'
import { attachWebSocket } from './ws.js'
import { attachSignaling } from './signaling.js'
import {
  BODY_LIMIT,
  DOCAGENT_BODY_LIMIT,
  LRUCache,
  createRateLimiter,
  hashPassword,
  readBodyLimited,
  safeEqual,
  signToken,
  verifyPassword,
  verifyToken,
} from './util.js'

const { db, stmts } = openDb(config.dbPath)

const app = new Hono()

// --- CORS limité à FRONTEND_ORIGIN (+ origines locales en dev) ---------------
const LOCAL_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
const corsAllowed = (origin) =>
  origin === config.frontendOrigin ||
  (process.env.NODE_ENV !== 'production' && LOCAL_ORIGIN_RE.test(origin || ''))

app.use('*', async (c, next) => {
  const origin = c.req.header('origin')
  if (origin && corsAllowed(origin)) {
    c.header('Access-Control-Allow-Origin', origin)
    c.header('Vary', 'Origin')
    c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    c.header('Access-Control-Max-Age', '600')
  }
  if (c.req.method === 'OPTIONS') return c.body(null, 204)
  await next()
})

// --- Rate limits bornés ------------------------------------------------------
const clientIp = (c) =>
  c.req.header('x-forwarded-for')?.split(',')[0].trim() || 'local'

const guideLimit = createRateLimiter({ windowMs: 60_000, max: 20 }) // 20/min/IP
const authLimit = createRateLimiter({ windowMs: 15 * 60_000, max: 10 }) // 10/15min/IP

// --- Helpers -----------------------------------------------------------------
async function parseJson(c, limit = BODY_LIMIT) {
  const len = Number(c.req.header('content-length') || 0)
  if (len > limit) return { error: 413, message: 'Corps de requête trop volumineux.' }
  const buf = await readBodyLimited(c.req.raw, limit)
  if (buf === null) return { error: 413, message: 'Corps de requête trop volumineux.' }
  try {
    return { data: JSON.parse(buf.toString('utf8') || '{}') }
  } catch {
    return { error: 400, message: 'JSON invalide.' }
  }
}

function bearerUser(c) {
  const header = c.req.header('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const payload = verifyToken(token, config.authSecret)
  if (!payload?.sub) return null
  return stmts.getUserById.get(payload.sub) || null
}

function requireUser(c) {
  const user = bearerUser(c)
  if (!user) return { error: c.json({ error: 'Authentification requise.' }, 401) }
  return { user }
}

function requireAdmin(c) {
  const header = c.req.header('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!config.adminToken || !safeEqual(token, config.adminToken)) {
    return { error: c.json({ error: 'Non autorisé.' }, 401) }
  }
  return {}
}

// --- Public ------------------------------------------------------------------
app.get('/health', (c) => c.json({ status: 'ok' }))

// RSS courant : utilisé par scripts/measure-memory.js (sonde interne).
app.get('/api/mem', (c) =>
  c.json({ rssBytes: process.memoryUsage().rss, heapUsed: process.memoryUsage().heapUsed })
)

app.get('/api/achievements', (c) => {
  const { category, type } = c.req.query()
  let list = achievements
  if (category) list = list.filter((e) => e.category === category)
  if (type) list = list.filter((e) => e.type === type)
  return c.json([...list].sort((a, b) => a.year - b.year))
})

app.get('/api/achievements/:id', (c) => {
  const e = getById(c.req.param('id'))
  if (!e) return c.json({ error: 'Introuvable.' }, 404)
  return c.json(e)
})

// --- Copilote Responsable ----------------------------------------------------
app.post('/api/guide', async (c) => {
  if (!guideLimit(clientIp(c))) {
    return c.json({ error: 'Trop de requêtes, réessayez dans une minute.' }, 429)
  }
  const { data, error } = await parseJson(c)
  if (error) return c.json({ error: 'Requête invalide.' }, error)
  const question = String(data?.question || '').trim()
  if (!question || question.length > 500) {
    return c.json({ error: 'Question requise (500 caractères max).' }, 400)
  }
  const key = question.toLowerCase()
  let result = guideCache.get(key)
  if (!result) {
    result = await guide(question)
    guideCache.set(key, result)
  }
  return c.json(result)
})

// --- Comptes (optionnels : le musée fonctionne sans) -------------------------
const USERNAME_RE = /^[a-zA-Z0-9_-]{3,30}$/

app.post('/api/auth/register', async (c) => {
  if (!authLimit(clientIp(c))) {
    return c.json({ error: 'Trop de tentatives, réessayez plus tard.' }, 429)
  }
  const { data, error } = await parseJson(c)
  if (error) return c.json({ error: 'Requête invalide.' }, error)
  const username = String(data?.username || '').trim()
  const password = String(data?.password || '')
  if (!USERNAME_RE.test(username)) {
    return c.json({ error: 'Nom d’utilisateur : 3 à 30 caractères (lettres, chiffres, _ et -).' }, 400)
  }
  if (password.length < 10) {
    return c.json({ error: 'Mot de passe : 10 caractères minimum.' }, 400)
  }
  if (stmts.getUserByName.get(username)) {
    return c.json({ error: 'Ce nom d’utilisateur est déjà pris.' }, 409)
  }
  const info = stmts.insertUser.run(username, hashPassword(password), new Date().toISOString())
  const user = stmts.getUserById.get(info.lastInsertRowid)
  const token = signToken({ sub: user.id, name: user.username }, config.authSecret)
  return c.json({ token, username: user.username }, 201)
})

app.post('/api/auth/login', async (c) => {
  if (!authLimit(clientIp(c))) {
    return c.json({ error: 'Trop de tentatives, réessayez plus tard.' }, 429)
  }
  const { data, error } = await parseJson(c)
  if (error) return c.json({ error: 'Requête invalide.' }, error)
  const username = String(data?.username || '').trim()
  const password = String(data?.password || '')
  const user = stmts.getUserByName.get(username)
  // Même erreur générique et même coût en temps pour user inconnu ou mot de
  // passe faux : pas d'énumération de comptes.
  const ok = user ? verifyPassword(password, user.password_hash) : verifyPassword(password, 'scrypt$' + '0'.repeat(32) + '$' + '0'.repeat(128))
  if (!user || !ok) {
    return c.json({ error: 'Identifiants invalides.' }, 401)
  }
  const token = signToken({ sub: user.id, name: user.username }, config.authSecret)
  return c.json({ token, username: user.username })
})

// --- Favoris synchronisés -----------------------------------------------------
app.get('/api/favorites', (c) => {
  const { user, error } = requireUser(c)
  if (error) return error
  return c.json(stmts.listFavorites.all(user.id).map((r) => r.achievement_id))
})

app.put('/api/favorites/:id', (c) => {
  const { user, error } = requireUser(c)
  if (error) return error
  const id = c.req.param('id')
  if (!hasId(id)) return c.json({ error: 'Réalisation inconnue.' }, 404)
  stmts.addFavorite.run(user.id, id)
  return c.json({ id })
})

app.delete('/api/favorites/:id', (c) => {
  const { user, error } = requireUser(c)
  if (error) return error
  const id = c.req.param('id')
  if (!hasId(id)) return c.json({ error: 'Réalisation inconnue.' }, 404)
  stmts.removeFavorite.run(user.id, id)
  return c.json({ ok: true })
})

app.post('/api/favorites/merge', async (c) => {
  const { user, error } = requireUser(c)
  if (error) return error
  const { data, err } = await parseJson(c)
  if (err) return c.json({ error: 'Requête invalide.' }, err)
  const ids = Array.isArray(data?.ids) ? data.ids.filter((x) => typeof x === 'string' && hasId(x)) : []
  const insert = db.transaction((list) => {
    for (const id of list) stmts.addFavorite.run(user.id, id)
  })
  insert(ids.slice(0, 1000))
  return c.json(stmts.listFavorites.all(user.id).map((r) => r.achievement_id))
})

app.delete('/api/account', (c) => {
  const { user, error } = requireUser(c)
  if (error) return error
  db.transaction(() => {
    stmts.deleteUserFavorites.run(user.id)
    stmts.deleteUser.run(user.id)
  })()
  return c.json({ ok: true })
})

// --- Staff ---------------------------------------------------------------------
app.post('/api/docagent', async (c) => {
  const { error } = requireAdmin(c)
  if (error) return error
  const { data, error: bodyErr } = await parseJson(c, DOCAGENT_BODY_LIMIT)
  if (bodyErr) return c.json({ error: 'Requête invalide.' }, bodyErr)
  const text = String(data?.text || '')
  if (!text.trim() || text.length > 30_000) {
    return c.json({ error: 'Texte requis (30 000 caractères max).' }, 400)
  }
  return c.json(await docAgent(text))
})

app.get('/api/check', (c) => {
  const { error } = requireAdmin(c)
  if (error) return error
  return c.json(buildReport())
})

app.notFound((c) => c.json({ error: 'Introuvable.' }, 404))
app.onError((err, c) => {
  console.error('[error]', err?.message || err)
  return c.json({ error: 'Erreur interne.' }, 500)
})

// --- Démarrage -----------------------------------------------------------------
const server = serve({ fetch: app.fetch, port: config.port })
attachWebSocket(server)
attachSignaling(server)

console.log(`[humanity-2046] API prête sur http://localhost:${config.port}`)
console.log(`[humanity-2046] ${achievements.length} expositions chargées, DB: ${config.dbPath}`)

// Permet aux tests de savoir quand le serveur écoute.
if (process.env.SERVER_READY_FILE) {
  const { writeFileSync } = await import('node:fs')
  writeFileSync(process.env.SERVER_READY_FILE, String(config.port))
}
