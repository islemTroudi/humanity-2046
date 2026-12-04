// server/ws.js — relais de signalisation WebRTC (« Débranchez le serveur »).
// Ne fait que transférer les messages join/offer/answer/ice entre pairs
// d'une même salle. Ne stocke rien : les salles vivent en mémoire et sont
// supprimées dès qu'elles se vident.
import { WebSocketServer } from 'ws'
import { config } from './config.js'

const MAX_ROOMS = 100
const MAX_PEERS_PER_ROOM = 20
const MAX_PAYLOAD = 16 * 1024 // 16 Ko par message de signalisation
const ALLOWED_TYPES = new Set(['join', 'offer', 'answer', 'ice', 'leave'])
const ROOM_CODE = /^[A-Z0-9]{4,8}$/

// rooms: Map<code, Map<peerId, ws>>
const rooms = new Map()

function broadcast(room, fromId, payload) {
  const peers = rooms.get(room)
  if (!peers) return
  const msg = JSON.stringify({ from: fromId, ...payload })
  for (const [id, ws] of peers) {
    if (id !== fromId && ws.readyState === ws.OPEN) ws.send(msg)
  }
}

function removePeer(room, peerId) {
  const peers = rooms.get(room)
  if (!peers) return
  const ws = peers.get(peerId)
  peers.delete(peerId)
  if (peers.size === 0) rooms.delete(room)
  else broadcast(room, peerId, { type: 'leave' })
  try {
    ws?.close()
  } catch {}
}

export function attachWebSocket(httpServer) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD })

  httpServer.on('upgrade', (req, socket, head) => {
    let url
    try {
      url = new URL(req.url, 'http://localhost')
    } catch {
      socket.destroy()
      return
    }
    if (url.pathname !== '/ws') {
      return // autres chemins (ex. /signal) gérés par d'autres handlers
    }

    // Contrôle d'origine : seul le frontend autorisé peut ouvrir un canal.
    const origin = req.headers.origin
    if (origin && origin !== config.frontendOrigin) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n')
      socket.destroy()
      return
    }

    const room = (url.searchParams.get('room') || '').toUpperCase()
    if (!ROOM_CODE.test(room)) {
      socket.write('HTTP/1.1 400 Bad Request\r\n\r\n')
      socket.destroy()
      return
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      let peers = rooms.get(room)
      if (!peers) {
        if (rooms.size >= MAX_ROOMS) {
          ws.close(4000, 'room_limit')
          return
        }
        peers = new Map()
        rooms.set(room, peers)
      }
      if (peers.size >= MAX_PEERS_PER_ROOM) {
        ws.send(JSON.stringify({ type: 'error', code: 'room_full' }))
        ws.close(4000, 'room_full')
        return
      }

      const peerId = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
      peers.set(peerId, ws)

      // Présente la salle au nouveau pair : qui est déjà là.
      ws.send(
        JSON.stringify({
          type: 'welcome',
          peerId,
          room,
          peers: [...peers.keys()].filter((id) => id !== peerId),
        })
      )
      broadcast(room, peerId, { type: 'join' })

      ws.on('message', (data) => {
        let msg
        try {
          msg = JSON.parse(data.toString())
        } catch {
          return
        }
        if (!msg || typeof msg !== 'object' || !ALLOWED_TYPES.has(msg.type)) return
        // On relaie le message tel quel (borné par maxPayload) en préfixant
        // l'expéditeur ; aucun contenu n'est conservé.
        broadcast(room, peerId, msg)
      })

      ws.on('close', () => removePeer(room, peerId))
      ws.on('error', () => removePeer(room, peerId))
    })
  })

  return wss
}
