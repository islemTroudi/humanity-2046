// server/test/api.test.js — tests d'intégration de l'API (node --test).
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { startServer, post, auth } from './helpers.mjs'

let srv
let tokenA
let tokenB

before(async () => {
  srv = await startServer()
})
after(async () => srv?.stop())

const J = { headers: { 'content-type': 'application/json' } }

test('GET /health', async () => {
  const r = await fetch(`${srv.base}/health`)
  assert.equal(r.status, 200)
  assert.deepEqual(await r.json(), { status: 'ok' })
})

test('GET /api/achievements + filtres', async () => {
  const all = await (await fetch(`${srv.base}/api/achievements`)).json()
  assert.equal(all.length, 30)

  const cat = await (
    await fetch(`${srv.base}/api/achievements?category=environnement`)
  ).json()
  assert.ok(cat.length > 0)
  assert.ok(cat.every((e) => e.category === 'environnement'))

  const proj = await (
    await fetch(`${srv.base}/api/achievements?type=projection`)
  ).json()
  assert.ok(proj.length > 0)
  assert.ok(proj.every((e) => e.type === 'projection'))

  const one = await (await fetch(`${srv.base}/api/achievements/sci-001`)).json()
  assert.equal(one.id, 'sci-001')

  const missing = await fetch(`${srv.base}/api/achievements/nope-000`)
  assert.equal(missing.status, 404)
})

test('CORS limité à FRONTEND_ORIGIN', async () => {
  const ok = await fetch(`${srv.base}/health`, {
    headers: { origin: 'http://localhost:5173' },
  })
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173')

  const ko = await fetch(`${srv.base}/health`, {
    headers: { origin: 'https://evil.example' },
  })
  assert.equal(ko.headers.get('access-control-allow-origin'), null)
})

test('POST /api/guide : repli sans IA + rate limit', async () => {
  const r = await post(srv.base, '/api/guide', { question: 'trou noir Event Horizon' })
  assert.equal(r.status, 200)
  const data = await r.json()
  assert.equal(data.source, 'fallback')
  assert.ok(data.answer.length > 0)

  const empty = await post(srv.base, '/api/guide', { question: 'zzzzinconnu' })
  assert.equal((await empty.json()).source, 'fallback')

  // 21e requête dans la minute → 429
  let last
  for (let i = 0; i < 21; i++) {
    last = await post(srv.base, '/api/guide', { question: `question test ${i}` })
  }
  assert.equal(last.status, 429)
})

test('auth : register, login, mauvais mot de passe, username invalide', async () => {
  const bad = await post(srv.base, '/api/auth/register', {
    username: 'ab',
    password: 'court',
  })
  assert.equal(bad.status, 400)

  const reg = await post(srv.base, '/api/auth/register', {
    username: 'alice',
    password: 'unMotDePasseTresLong',
  })
  assert.equal(reg.status, 201)
  const { token } = await reg.json()
  tokenA = token
  assert.ok(token)

  const dup = await post(srv.base, '/api/auth/register', {
    username: 'alice',
    password: 'unMotDePasseTresLong',
  })
  assert.equal(dup.status, 409)

  const login = await post(srv.base, '/api/auth/login', {
    username: 'alice',
    password: 'unMotDePasseTresLong',
  })
  assert.equal(login.status, 200)

  const wrong = await post(srv.base, '/api/auth/login', {
    username: 'alice',
    password: 'mauvaisMotDePasse',
  })
  assert.equal(wrong.status, 401)
  assert.equal((await wrong.json()).error, 'Identifiants invalides.')

  const unknown = await post(srv.base, '/api/auth/login', {
    username: 'personne',
    password: 'nimportequoi123',
  })
  assert.equal(unknown.status, 401)
  assert.equal((await unknown.json()).error, 'Identifiants invalides.')

  await post(srv.base, '/api/auth/register', {
    username: 'bob',
    password: 'unAutreMotDePasseLong',
  }).then(async (r) => {
    tokenB = (await r.json()).token
  })
})

test('favoris : CRUD, isolation entre utilisateurs, merge', async () => {
  // Sans token → 401
  assert.equal((await fetch(`${srv.base}/api/favorites`)).status, 401)

  // Ajout / liste
  let r = await fetch(`${srv.base}/api/favorites/sci-001`, {
    method: 'PUT',
    headers: auth(tokenA),
  })
  assert.equal(r.status, 200)
  r = await fetch(`${srv.base}/api/favorites/esp-002`, {
    method: 'PUT',
    headers: auth(tokenA),
  })
  assert.equal(r.status, 200)

  let favs = await (await fetch(`${srv.base}/api/favorites`, { headers: auth(tokenA) })).json()
  assert.deepEqual(favs.sort(), ['esp-002', 'sci-001'])

  // ID inexistant → 404
  assert.equal(
    (await fetch(`${srv.base}/api/favorites/fake-999`, { method: 'PUT', headers: auth(tokenA) })).status,
    404
  )

  // Bob ne voit pas les favoris d'Alice
  favs = await (await fetch(`${srv.base}/api/favorites`, { headers: auth(tokenB) })).json()
  assert.deepEqual(favs, [])

  // Bob ne peut pas supprimer le favori d'Alice (suppression ciblée user_id)
  await fetch(`${srv.base}/api/favorites/sci-001`, { method: 'DELETE', headers: auth(tokenB) })
  favs = await (await fetch(`${srv.base}/api/favorites`, { headers: auth(tokenA) })).json()
  assert.ok(favs.includes('sci-001'))

  // Merge : union des ids locaux + stockés
  r = await post(srv.base, '/api/favorites/merge', { ids: ['sci-001', 'med-003', 'inconnu'] }, auth(tokenA))
  favs = await r.json()
  assert.deepEqual(favs.sort(), ['esp-002', 'med-003', 'sci-001'])

  // Suppression d'un favori
  await fetch(`${srv.base}/api/favorites/esp-002`, { method: 'DELETE', headers: auth(tokenA) })
  favs = await (await fetch(`${srv.base}/api/favorites`, { headers: auth(tokenA) })).json()
  assert.deepEqual(favs.sort(), ['med-003', 'sci-001'])
})

test('DELETE /api/account supprime l’utilisateur et ses favoris', async () => {
  const reg = await post(srv.base, '/api/auth/register', {
    username: 'carol',
    password: 'encoreUnMotDePasse',
  })
  const { token } = await reg.json()
  await fetch(`${srv.base}/api/favorites/sci-002`, { method: 'PUT', headers: auth(token) })

  const del = await fetch(`${srv.base}/api/account`, { method: 'DELETE', headers: auth(token) })
  assert.equal(del.status, 200)

  // Le token n'est plus valide (utilisateur supprimé)
  const favs = await fetch(`${srv.base}/api/favorites`, { headers: auth(token) })
  assert.equal(favs.status, 401)

  // Le nom d'utilisateur est libéré
  const reReg = await post(srv.base, '/api/auth/register', {
    username: 'carol',
    password: 'encoreUnMotDePasse',
  })
  assert.equal(reReg.status, 201)
})

test('token expiré / invalide rejeté', async () => {
  const bad = await fetch(`${srv.base}/api/favorites`, { headers: auth('faux.token') })
  assert.equal(bad.status, 401)

  // Token bien signé mais expiré (construit avec le même secret de test).
  const payload = Buffer.from(
    JSON.stringify({ sub: 1, name: 'x', exp: Math.floor(Date.now() / 1000) - 10 })
  ).toString('base64url')
  const sig = crypto
    .createHmac('sha256', 'test-auth-secret')
    .update(payload)
    .digest('base64url')
  const expired = await fetch(`${srv.base}/api/favorites`, {
    headers: auth(`${payload}.${sig}`),
  })
  assert.equal(expired.status, 401)
})

test('staff : 401 sans token, docagent et check avec token', async () => {
  assert.equal((await fetch(`${srv.base}/api/check`)).status, 401)
  assert.equal((await post(srv.base, '/api/docagent', { text: 'x' })).status, 401)
  assert.equal(
    (await fetch(`${srv.base}/api/check`, { headers: auth('mauvais') })).status,
    401
  )

  const check = await fetch(`${srv.base}/api/check`, {
    headers: auth('test-admin-token'),
  })
  assert.equal(check.status, 200)
  const report = await check.json()
  assert.equal(report.ok, true)
  assert.equal(report.total, 30)

  const doc = await post(
    srv.base,
    '/api/docagent',
    { text: 'En 2015, le boson de Higgs a ete decouvert au CERN.' },
    auth('test-admin-token')
  )
  assert.equal(doc.status, 200)
  const out = await doc.json()
  // Sans IA configurée → repli avec le texte original.
  assert.equal(out.fallback, true)
  assert.equal(out.corrected, 'En 2015, le boson de Higgs a ete decouvert au CERN.')
})

test('GET /api/check détecte les données cassées', async () => {
  // JSON volontairement cassé : doublon d'id, catégorie invalide, année
  // historique dans le futur, projection ancienne, image manquante.
  const broken = [
    {
      id: 'sci-001', title: 'Doublon', year: 2030, category: 'inconnue',
      description: 'x', impact: 'y', image: '/images/nope.webp', type: 'historique',
    },
    {
      id: 'sci-001', title: 'Doublon', year: 2020, category: 'sciences-technologies',
      description: 'x', impact: 'y', image: '/images/nope.webp', type: 'projection',
    },
  ]
  const brokenPath = join(srv.tmp, 'broken.json')
  writeFileSync(brokenPath, JSON.stringify(broken))

  const srv2 = await startServer({ ACHIEVEMENTS_PATH: brokenPath })
  try {
    const r = await fetch(`${srv2.base}/api/check`, {
      headers: auth('test-admin-token'),
    })
    const report = await r.json()
    assert.equal(report.ok, false)
    assert.ok(report.problems.length >= 5)
    const fields = report.problems.map((p) => p.field)
    assert.ok(fields.includes('id'))
    assert.ok(fields.includes('category'))
    assert.ok(fields.includes('year'))
    assert.ok(fields.includes('image'))
    assert.ok(report.problems.every((p) => p.impact && p.source))
  } finally {
    await srv2.stop()
  }
})

test('base vide : le serveur démarre et répond', async () => {
  const srv3 = await startServer()
  try {
    const r = await fetch(`${srv3.base}/health`)
    assert.equal(r.status, 200)
    const all = await (await fetch(`${srv3.base}/api/achievements`)).json()
    assert.equal(all.length, 30)
  } finally {
    await srv3.stop()
  }
})
