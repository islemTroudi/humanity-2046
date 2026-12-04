import { onBeforeUnmount, ref } from 'vue'

const SIGNALING_URL =
  (import.meta.env.VITE_SIGNALING_URL || 'ws://localhost:3000') + '/signal'

const RECONNECT_DELAY = 2000
const PRESENCE_INTERVAL = 5000
const PRESENCE_TTL = 15000

// État global partagé entre toutes les instances du composable.
const connected = ref(false)
let socket = null
let reconnectTimer = null
const subscribers = new Map() // topic -> Set<handler>
const lastSeen = new Map() // topic -> Map<clientId, {state, ts}>
const presenceTimers = new Map() // topic -> intervalId
const ownId =
  (typeof crypto !== 'undefined' && crypto.randomUUID?.()) ||
  `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function ensureSocket() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return socket
  }
  try {
    socket = new WebSocket(SIGNALING_URL)
  } catch {
    scheduleReconnect()
    return null
  }

  socket.onopen = () => {
    connected.value = true
    // Re-souscrit tous les topics connus.
    for (const topic of subscribers.keys()) {
      socket.send(JSON.stringify({ type: 'subscribe', topics: [topic] }))
    }
  }
  socket.onclose = () => {
    connected.value = false
    socket = null
    scheduleReconnect()
  }
  socket.onerror = () => socket?.close()
  socket.onmessage = (event) => {
    let msg
    try {
      msg = JSON.parse(event.data)
    } catch {
      return
    }
    if (!msg?.topic || msg.type === 'pong') return
    if (msg.clientId && msg.clientId === ownId) return // ignorer ses propres messages
    dispatch(msg.topic, msg)
  }
  return socket
}

function scheduleReconnect() {
  if (reconnectTimer) return
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    ensureSocket()
  }, RECONNECT_DELAY)
}

function dispatch(topic, msg) {
  const handlers = subscribers.get(topic)
  handlers?.forEach((fn) => {
    try {
      fn(msg)
    } catch {
      // Un handler défaillant ne doit pas casser les autres.
    }
  })
}

/**
 * Connexion P2P à un topic de signalisation.
 * @param {string} topic ex. 'salle-sciences-technologies'
 * @param {(msg: object) => void} onMessage appelé pour chaque message reçu
 */
export function useSignaling(topic, onMessage) {
  const peers = ref([]) // [{id, name, ts}] présence dédupliquée

  function trackPresence(msg) {
    if (msg.kind !== 'presence' || !msg.clientId || !msg.name) return
    const map = lastSeen.get(topic) || new Map()
    map.set(msg.clientId, { name: msg.name, ts: Date.now() })
    lastSeen.set(topic, map)
    peers.value = [...map.entries()]
      .filter(([, v]) => Date.now() - v.ts < PRESENCE_TTL)
      .map(([id, v]) => ({ id, name: v.name }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  const handler = (msg) => {
    trackPresence(msg)
    onMessage?.(msg)
  }

  ensureSocket()
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'subscribe', topics: [topic] }))
  }
  if (!subscribers.has(topic)) subscribers.set(topic, new Set())
  subscribers.get(topic).add(handler)

  // Heartbeat de présence : annonce notre nom toutes les 5 s.
  const name =
    typeof localStorage !== 'undefined'
      ? JSON.parse(localStorage.getItem('humanity-2046-session') || 'null')?.name ||
        'Visiteur'
      : 'Visiteur'
  const beat = () => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: 'publish',
          topic,
          kind: 'presence',
          clientId: ownId,
          name,
          ts: Date.now(),
        })
      )
    }
  }
  beat()
  const timer = setInterval(beat, PRESENCE_INTERVAL)
  presenceTimers.set(topic, timer)

  function publish(payload) {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({ type: 'publish', topic, clientId: ownId, ...payload })
      )
    }
  }

  onBeforeUnmount(() => {
    clearInterval(timer)
    presenceTimers.delete(topic)
    subscribers.get(topic)?.delete(handler)
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'unsubscribe', topics: [topic] }))
    }
    lastSeen.delete(topic)
    peers.value = []
  })

  return { connected, peers, publish, ownId }
}
