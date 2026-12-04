// server/ai.js — appels LLM (endpoint compatible OpenAI) avec timeout strict,
// repli par recherche plein-texte quand l'IA est indisponible, et plafond
// journalier pour protéger le quota.
import { config } from './config.js'
import { searchEntries } from './data.js'

const TIMEOUT_MS = 10_000

// Compteur journalier borné (un seul compteur, réinitialisé à minuit UTC).
let daily = { day: '', count: 0 }
export function aiBudgetOk() {
  const today = new Date().toISOString().slice(0, 10)
  if (daily.day !== today) daily = { day: today, count: 0 }
  if (daily.count >= config.aiDailyCap) return false
  daily.count += 1
  return true
}

async function callLLM(messages) {
  if (!config.aiApiUrl) return null
  try {
    const res = await fetch(config.aiApiUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(config.aiApiKey ? { authorization: `Bearer ${config.aiApiKey}` } : {}),
      },
      body: JSON.stringify({
        ...(config.aiModel ? { model: config.aiModel } : {}),
        messages,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return null
    const json = await res.json()
    const text = json?.choices?.[0]?.message?.content
    return typeof text === 'string' && text.trim() ? text : null
  } catch {
    return null
  }
}

function describeEntry(e) {
  const kind = e.type === 'projection' ? 'SCÉNARIO IMAGINAIRE (fiction, ne pas présenter comme réel)' : 'Réalisation historique'
  return `- [${e.id}] ${e.title} (${e.year}, ${e.category}) — ${kind}\n  ${e.description}\n  Impact : ${e.impact}`
}

// --- Copilote Responsable ---------------------------------------------------
export async function guide(question) {
  const matches = searchEntries(question, 6)

  // Repli : réponse honnête construite depuis le JSON.
  const fallback = () => {
    if (!matches.length) {
      return {
        answer:
          "Je ne connais pas encore d'exposition sur ce sujet dans le musée. " +
          "Je ne peux parler que des réalisations 2006-2046 du parcours.",
        source: 'fallback',
        matches: [],
      }
    }
    const lines = matches.map((e) => {
      const tag = e.type === 'projection' ? ' (scénario imaginaire)' : ''
      return `• ${e.title} (${e.year})${tag} — ${e.impact}`
    })
    return {
      answer:
        `Voici ce que le musée présente à ce sujet :\n${lines.join('\n')}\n` +
        `(Réponse automatique : le service IA est indisponible.)`,
      source: 'fallback',
      matches: matches.map((e) => e.id),
    }
  }

  if (!config.aiApiUrl || !aiBudgetOk()) return fallback()

  const context = matches.map(describeEntry).join('\n') || '(aucune exposition correspondante trouvée)'
  const messages = [
    {
      role: 'system',
      content:
        "Tu es le guide du musée « HUMANITY 2046 ». Tu réponds UNIQUEMENT à partir " +
        "des expositions fournies en contexte. Règles strictes : ne jamais inventer " +
        "d'exposition ; si la réponse n'est pas dans le contexte, dis-le honnêtement ; " +
        "les entrées marquées SCÉNARIO IMAGINAIRE sont de la fiction — présente-les " +
        "toujours comme imaginaires, jamais comme des faits ni des annonces réelles ; " +
        "réponds en français, en 3 phrases maximum.",
    },
    {
      role: 'user',
      content:
        `Question du visiteur : ${question}\n\nExpositions du musée (contexte) :\n${context}`,
    },
  ]

  const answer = await callLLM(messages)
  if (!answer) return fallback()
  return { answer, source: 'ai', matches: matches.map((e) => e.id) }
}

// --- DocAgent ----------------------------------------------------------------
export async function docAgent(text) {
  const fallback = () => ({
    corrected: text,
    summary: null,
    inconsistencies: [],
    fallback: true,
    message:
      "Le service IA est indisponible : voici le texte original. " +
      "Aucune correction n'a pu être effectuée.",
  })

  if (!config.aiApiUrl || !aiBudgetOk()) return fallback()

  const messages = [
    {
      role: 'system',
      content:
        "Tu es DocAgent, assistant éditorial d'un musée. À partir du texte fourni, " +
        "réponds UNIQUEMENT avec un objet JSON valide : " +
        '{"correction": "texte corrigé et simplifié pour le grand public", ' +
        '"resume": "résumé en une phrase", ' +
        '"incoherences": [{"type": "date|fait|manque", "detail": "explication courte"}]}. ' +
        "Signale les dates contradictoires, faits invraisemblables et informations " +
        "manquantes. Pas de texte hors du JSON.",
    },
    { role: 'user', content: text },
  ]

  const raw = await callLLM(messages)
  if (!raw) return fallback()

  try {
    const start = raw.indexOf('{')
    const end = raw.lastIndexOf('}')
    const parsed = JSON.parse(raw.slice(start, end + 1))
    return {
      corrected: typeof parsed.correction === 'string' ? parsed.correction : text,
      summary: typeof parsed.resume === 'string' ? parsed.resume : null,
      inconsistencies: Array.isArray(parsed.incoherences) ? parsed.incoherences : [],
      fallback: false,
    }
  } catch {
    // Réponse non-JSON : on la renvoie comme correction brute.
    return { corrected: raw, summary: null, inconsistencies: [], fallback: false }
  }
}
