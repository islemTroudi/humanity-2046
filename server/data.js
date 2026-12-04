// server/data.js — chargement en mémoire du JSON partagé (lecture seule)
// et index bornés pour la recherche plein-texte simple.
import { readFileSync } from 'node:fs'
import { config } from './config.js'
import { LRUCache } from './util.js'

const raw = JSON.parse(readFileSync(config.achievementsPath, 'utf8'))

// Normalisation pour la recherche : minuscules, sans accents.
const fold = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export const achievements = raw

const byId = new Map(raw.map((e) => [e.id, e]))
export const getById = (id) => byId.get(id)
export const hasId = (id) => byId.has(id)

// Index inversé borné : mot -> ids d'expositions. Suffisant pour un musée de
// ~30 entrées et évite de re-parcourir le JSON à chaque question.
const index = new Map()
const tokenize = (text) => fold(text).match(/[a-z0-9]{3,}/g) || []
for (const e of raw) {
  const words = new Set(tokenize(`${e.title} ${e.description} ${e.impact} ${e.category}`))
  for (const w of words) {
    if (!index.has(w)) index.set(w, [])
    index.get(w).push(e.id)
  }
}

export function searchEntries(query, max = 8) {
  const words = [...new Set(tokenize(query))]
  const scores = new Map()
  for (const w of words) {
    for (const id of index.get(w) || []) {
      scores.set(id, (scores.get(id) || 0) + 1)
    }
  }
  // Les mots du titre comptent double.
  const titleWords = new Set(words)
  for (const e of raw) {
    if (titleWords.size && [...titleWords].some((w) => fold(e.title).includes(w))) {
      scores.set(e.id, (scores.get(e.id) || 0) + 2)
    }
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([id]) => byId.get(id))
    .filter(Boolean)
}

// Cache LRU des réponses guide par question normalisée (évite de rappeler
// l'IA pour des questions répétées).
export const guideCache = new LRUCache(200)
