import { reactive } from 'vue'

export const ui = reactive({ open: false })

export const copilot = reactive({
  // 'unknown' | 'online' | 'degraded' | 'disabled'
  status: 'unknown',
  model: null,
  provider: null,
  info: null,
  messages: [],
  pending: false,
  lastError: null,
})

const STORAGE_KEY = 'copilot-enabled'

export function isCopilotEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

export function setCopilotEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, String(enabled))
  } catch { /* stockage indisponible */ }
  if (!enabled) copilot.status = 'disabled'
  else checkHealth()
}

export async function checkHealth() {
  try {
    const res = await fetch('/api/copilot/health', { signal: AbortSignal.timeout(5000) })
    const data = await res.json()
    copilot.model = data.model
    copilot.provider = data.provider
    copilot.status = data.configured ? 'online' : 'degraded'
  } catch {
    copilot.status = 'degraded'
  }
}

export async function loadInfo() {
  try {
    const res = await fetch('/api/copilot/info')
    if (res.ok) copilot.info = await res.json()
  } catch { /* page d'info tolérante */ }
}

export async function ask(message) {
  const text = message.trim()
  if (!text || copilot.pending) return
  if (!isCopilotEnabled() || copilot.status === 'disabled') return

  copilot.messages.push({ role: 'user', text })
  copilot.pending = true
  copilot.lastError = null

  try {
    const res = await fetch('/api/copilot/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
      signal: AbortSignal.timeout(15000),
    })
    const data = await res.json()

    if (!res.ok || data.degraded) {
      copilot.status = 'degraded'
      copilot.messages.push({
        role: 'assistant',
        degraded: true,
        text: data.message || 'Le copilote est indisponible. Vous pouvez continuer à naviguer dans l\u2019exposition.',
      })
      return
    }

    copilot.status = 'online'
    copilot.messages.push({
      role: 'assistant',
      text: data.answer,
      confidence: data.confidence,
      sources: data.sources || [],
    })
  } catch {
    copilot.status = 'degraded'
    copilot.messages.push({
      role: 'assistant',
      degraded: true,
      text: 'Le copilote ne répond pas (délai dépassé ou serveur injoignable). L\u2019exposition reste entièrement utilisable sans lui.',
    })
  } finally {
    copilot.pending = false
  }
}

export async function askFromPage(message) {
  ui.open = true
  await ask(message)
}

export function resetConversation() {
  copilot.messages = []
}
