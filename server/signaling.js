// server/signaling.js — serveur de signalisation pub/sub compatible avec
// l'ancienne version P2P (feature/p2p, server/server.js).
// Protocole : {type:'subscribe'|'unsubscribe', topics:[...]} et
// {type:'publish', topic, ...payload} relayé à tous les abonnés du topic.
// Ne stocke rien : les topics vivent en mémoire et meurent avec le serveur.
import { WebSocketServer } from 'ws'
import { config } from './config.js'

const MAX_TOPICS = 200
const MAX_SUBS_PER_CLIENT = 20
const MAX_PAYLOAD = 64 * 1024 // 64 Ko (presence + petites données de signalisation)
const TOPIC_NAME = /^[\w-]{1,40}$/

// topics: Map<name, Set<ws>>
const topics = new Map()
const clientSubs = new WeakMap() // ws -> Set<topic>

function send(ws, msg) {
  if (ws.readyState !== ws.OPEN) return
  try {
    ws.send(JSON.stringify(msg))
  } catch {
    ws.close()
  }
}

function subscribe(ws, name) {
  let subs = clientSubs.get(ws)
  if (!subs) {
    subs = new Set()
    clientSubs.set(ws, subs)
  }
  if (subs.has(name) || subs.size >= MAX_SUBS_PER_CLIENT) return
  if (!topics.has(name)) {
    if (topics.size >= MAX_TOPICS) return
    topics.set(name, new Set())
  }
  topics.get(name).add(ws)
  subs.add(name)
}

function unsubscribe(ws, name) {
  const subs = clientSubs.get(ws)
  if (!subs) return
  subs.delete(name)
  const receivers = topics.get(name)
  if (receivers) {
    receivers.delete(ws)
    if (receivers.size === 0) topics.delete(name)
  }
}

function dropClient(ws) {
  const subs = clientSubs.get(ws)
  if (!subs) return
  for (const name of subs) {
    const receivers = topics.get(name)
    if (receivers) {
      receivers.delete(ws)
      if (receivers.size === 0) topics.delete(name)
    }
  }
  subs.clear()
}

const LOCAL_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/

export function attachSignaling(httpServer) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD })

  httpServer.on('upgrade', (req, socket, head) => {
    let url
    try {
      url = new URL(req.url, 'http://localhost')
    } catch {
      socket.destroy()
      return
    }
    if (url.pathname !== '/signal') {
      return // laisser /ws gérer les autres upgrades
    }

    const origin = req.headers.origin
    const allowed =
      !origin ||
      origin === config.frontendOrigin ||
      (process.env.NODE_ENV !== 'production' && LOCAL_ORIGIN_RE.test(origin))
    if (!allowed) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n')
      socket.destroy()
      return
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      let alive = true
      const ping = setInterval(() => {
        if (!alive) {
          ws.terminate()
          return clearInterval(ping)
        }
        alive = false
        try {
          ws.ping()
        } catch {
          ws.terminate()
        }
      }, 30_000)
      ws.on('pong', () => {
        alive = true
      })

      ws.on('close', () => {
        clearInterval(ping)
        dropClient(ws)
      })
      ws.on('error', () => dropClient(ws))

      ws.on('message', (raw) => {
        let msg
        try {
          msg = JSON.parse(raw.toString())
        } catch {
          return
        }
        if (!msg || typeof msg !== 'object' || !msg.type) return

        switch (msg.type) {
          case 'subscribe':
            for (const t of Array.isArray(msg.topics) ? msg.topics : []) {
              if (typeof t === 'string' && TOPIC_NAME.test(t)) subscribe(ws, t)
            }
            break
          case 'unsubscribe':
            for (const t of Array.isArray(msg.topics) ? msg.topics : []) {
              if (typeof t === 'string') unsubscribe(ws, t)
            }
            break
          case 'publish': {
            const topic = typeof msg.topic === 'string' ? msg.topic : ''
            if (!TOPIC_NAME.test(topic)) return
            const receivers = topics.get(topic)
            if (!receivers) return
            // Le message est relayé à tous les abonnés, expéditeur compris
            // (comme y-webrtc : chacun filtre ses propres messages).
            receivers.forEach((r) => send(r, msg))
            break
          }
          case 'ping':
            send(ws, { type: 'pong' })
            break
        }
      })
    })
  })

  return wss
}
