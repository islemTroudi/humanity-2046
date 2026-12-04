// server/util.js — petits utilitaires bornés : LRU, rate limiting, tokens
// signés HMAC-SHA256, mots de passe scrypt, lecture de corps limitée.
import crypto from 'node:crypto'

// --- LRU borné (Map conserve l'ordre d'insertion) -------------------------
export class LRUCache {
  constructor(max = 100) {
    this.max = max
    this.map = new Map()
  }
  get(key) {
    const v = this.map.get(key)
    if (v === undefined) return undefined
    this.map.delete(key)
    this.map.set(key, v)
    return v
  }
  set(key, value) {
    if (this.map.has(key)) this.map.delete(key)
    this.map.set(key, value)
    if (this.map.size > this.max) {
      this.map.delete(this.map.keys().next().value)
    }
  }
  has(key) {
    return this.map.has(key)
  }
}

// --- Rate limiter en mémoire borné -----------------------------------------
// key -> { count, reset }. La map est plafonnée (maxKeys) : au-delà on
// évince d'abord les entrées expirées puis les plus anciennes.
export function createRateLimiter({ windowMs, max, maxKeys = 5000 }) {
  const hits = new Map()
  return function allow(key) {
    const now = Date.now()
    let e = hits.get(key)
    if (!e || e.reset <= now) {
      e = { count: 0, reset: now + windowMs }
      hits.set(key, e)
    }
    e.count += 1
    if (hits.size > maxKeys) {
      for (const [k, v] of hits) {
        if (v.reset <= now) hits.delete(k)
        if (hits.size <= maxKeys) break
      }
      while (hits.size > maxKeys) hits.delete(hits.keys().next().value)
    }
    return e.count <= max
  }
}

// --- Tokens signés HMAC-SHA256 (sans dépendance) ---------------------------
// Format : base64url(payload JSON) '.' base64url(HMAC-SHA256)
// Stateless : rien n'est stocké côté serveur, la mémoire ne croît pas
// avec le nombre de visiteurs connectés.
const b64u = (buf) =>
  Buffer.from(buf).toString('base64url')

export function signToken(payload, secret, ttlSeconds = 7 * 24 * 3600) {
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds }
  const data = b64u(JSON.stringify(body))
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifyToken(token, secret) {
  if (typeof token !== 'string') return null
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return null
  const data = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = crypto.createHmac('sha256', secret).update(data).digest()
  const given = Buffer.from(sig, 'base64url')
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) {
    return null
  }
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
    if (!payload.exp || payload.exp * 1000 < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

// Comparaison en temps constant pour l'ADMIN_TOKEN (longueurs hashées pour
// éviter toute fuite par timing).
export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest()
  const hb = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(ha, hb)
}

// --- Mots de passe : scrypt + sel aléatoire --------------------------------
export function hashPassword(password) {
  const salt = crypto.randomBytes(16)
  const hash = crypto.scryptSync(password, salt, 64)
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`
}

export function verifyPassword(password, stored) {
  try {
    const [algo, saltHex, hashHex] = String(stored).split('$')
    if (algo !== 'scrypt' || !saltHex || !hashHex) return false
    const expected = Buffer.from(hashHex, 'hex')
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length)
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual)
  } catch {
    return false
  }
}

// --- Corps de requête limité ----------------------------------------------
// Lit le flux en bornant la taille : renvoie null si la limite est dépassée.
export async function readBodyLimited(request, limitBytes) {
  if (!request.body) return Buffer.alloc(0)
  const reader = request.body.getReader()
  const chunks = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limitBytes) {
        await reader.cancel().catch(() => {})
        return null
      }
      chunks.push(Buffer.from(value))
    }
  } finally {
    reader.releaseLock?.()
  }
  return Buffer.concat(chunks)
}

export const BODY_LIMIT = 10 * 1024 // 10 Ko par défaut
export const DOCAGENT_BODY_LIMIT = 32 * 1024 // un texte d'exposition est plus long
