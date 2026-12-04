// server/test/ws.test.js — tests du relais WebSocket /ws.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import WebSocket from 'ws'
import { startServer } from './helpers.mjs'

let srv

before(async () => {
  srv = await startServer()
})
after(async () => srv?.stop())

function connect(room, origin = 'http://localhost:5173') {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${srv.port}/ws?room=${room}`, {
      headers: { origin },
    })
    const inbox = []
    ws.on('message', (d) => inbox.push(JSON.parse(d.toString())))
    ws.on('open', () => resolve({ ws, inbox }))
    ws.on('unexpected-response', (req, res) => reject(new Error(`HTTP ${res.statusCode}`)))
    ws.on('error', reject)
  })
}

const waitFor = (inbox, pred, ms = 3000) =>
  new Promise((resolve, reject) => {
    const t0 = Date.now()
    const iv = setInterval(() => {
      const hit = inbox.find(pred)
      if (hit) {
        clearInterval(iv)
        resolve(hit)
      } else if (Date.now() - t0 > ms) {
        clearInterval(iv)
        reject(new Error('timeout en attendant un message WS'))
      }
    }, 20)
  })

test('deux pairs échangent des signaux offer/answer/ice', async () => {
  const a = await connect('ROOM1')
  const b = await connect('ROOM1')

  await waitFor(a.inbox, (m) => m.type === 'welcome')
  await waitFor(b.inbox, (m) => m.type === 'welcome')

  // B vient de rejoindre : A est notifié, pas B lui-même.
  await waitFor(a.inbox, (m) => m.type === 'join' && m.from !== undefined)

  const offer = { type: 'offer', sdp: 'fake-sdp' }
  a.ws.send(JSON.stringify(offer))
  const got = await waitFor(b.inbox, (m) => m.type === 'offer')
  assert.equal(got.sdp, 'fake-sdp')
  assert.ok(got.from)

  // Un message hors liste blanche n'est pas relayé.
  a.ws.send(JSON.stringify({ type: 'hack', data: 1 }))
  await new Promise((r) => setTimeout(r, 150))
  assert.ok(!b.inbox.some((m) => m.type === 'hack'))

  a.ws.close()
  b.ws.close()
})

test('salles isolées : pas de fuite entre rooms', async () => {
  const a = await connect('AAA1')
  const b = await connect('BBB2')
  await waitFor(a.inbox, (m) => m.type === 'welcome')
  await waitFor(b.inbox, (m) => m.type === 'welcome')

  a.ws.send(JSON.stringify({ type: 'ice', candidate: 'x' }))
  await new Promise((r) => setTimeout(r, 150))
  assert.ok(!b.inbox.some((m) => m.type === 'ice'))

  a.ws.close()
  b.ws.close()
})

test('code de salle invalide → connexion refusée', async () => {
  await assert.rejects(connect('x'), /HTTP 400|error/i)
})

test('origine non autorisée → 403', async () => {
  await assert.rejects(connect('ROOM9', 'https://evil.example'), /HTTP 403|error/i)
})

test('limite de 20 pairs par salle', async () => {
  const conns = []
  for (let i = 0; i < 21; i++) {
    try {
      conns.push(await connect('FULL1'))
    } catch {
      // le 21e peut être refusé à la poignée de main ou juste après
      break
    }
  }
  // Le 21e pair reçoit {type:'error',code:'room_full'} puis est fermé.
  await new Promise((r) => setTimeout(r, 400))
  const gotError = conns.some((c) =>
    c.inbox.some((m) => m.type === 'error' && m.code === 'room_full')
  )
  const openCount = conns.filter((c) => c.ws.readyState === WebSocket.OPEN).length
  assert.ok(gotError || openCount <= 20, 'la limite de 20 pairs doit être appliquée')
  for (const c of conns) c.ws.close()
})
