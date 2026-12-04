#!/usr/bin/env node
/**
 * Validation des données du musée HUMANITY 2046.
 * Usage : node scripts/validate-data.js
 * Aucune dépendance.
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_PATH = join(ROOT, 'src', 'data', 'achievements.json')
const SOURCES_PATH = join(ROOT, 'src', 'data', 'sources.json')
const IMAGES_DIR = join(ROOT, 'public', 'images')

const CATEGORIES = [
  'sciences-technologies',
  'medecine-sante',
  'environnement',
  'exploration-spatiale',
  'societe-culture-education',
]
const PREFIX = {
  'sciences-technologies': 'sci',
  'medecine-sante': 'med',
  'environnement': 'env',
  'exploration-spatiale': 'esp',
  'societe-culture-education': 'soc',
}
const REQUIRED_FIELDS = ['id', 'title', 'year', 'category', 'description', 'impact', 'image', 'type']
const MIN_YEAR = 2006
const MAX_YEAR = 2026
const MIN_PROJ_YEAR = 2027
const MAX_YEAR_ABS = 2046

const errors = []
const warnings = []

function fail(msg) {
  errors.push(msg)
}

let entries
try {
  entries = JSON.parse(readFileSync(DATA_PATH, 'utf8'))
} catch (e) {
  console.error(`Impossible de lire ${DATA_PATH} : ${e.message}`)
  process.exit(1)
}

if (!Array.isArray(entries)) {
  console.error('achievements.json doit contenir un tableau.')
  process.exit(1)
}

let sources = {}
try {
  sources = JSON.parse(readFileSync(SOURCES_PATH, 'utf8'))
} catch (e) {
  fail(`Impossible de lire sources.json : ${e.message}`)
}

const seen = new Set()

for (const e of entries) {
  const label = e && e.id ? e.id : JSON.stringify(e)

  for (const field of REQUIRED_FIELDS) {
    if (e[field] === undefined || e[field] === null || e[field] === '') {
      fail(`${label} : champ manquant ou vide « ${field} »`)
    }
  }
  if (Object.keys(e).length !== REQUIRED_FIELDS.length) {
    const extra = Object.keys(e).filter((k) => !REQUIRED_FIELDS.includes(k))
    const missing = REQUIRED_FIELDS.filter((k) => !(k in e))
    if (extra.length) warnings.push(`${label} : champs supplémentaires ${extra.join(', ')}`)
    if (missing.length) warnings.push(`${label} : champs manquants ${missing.join(', ')}`)
  }

  if (seen.has(e.id)) fail(`${label} : id en double`)
  seen.add(e.id)

  if (typeof e.id !== 'string' || !/^[a-z]{3}-\d{3}$/.test(e.id)) {
    fail(`${label} : id mal formé (attendu xxx-000)`)
  } else if (CATEGORIES.includes(e.category) && !e.id.startsWith(PREFIX[e.category] + '-')) {
    fail(`${label} : préfixe d'id incompatible avec la catégorie « ${e.category} »`)
  }

  if (!CATEGORIES.includes(e.category)) {
    fail(`${label} : catégorie invalide « ${e.category} »`)
  }

  if (!['historique', 'projection'].includes(e.type)) {
    fail(`${label} : type invalide « ${e.type} »`)
  } else if (typeof e.year === 'number') {
    if (e.year < MIN_YEAR || e.year > MAX_YEAR_ABS) {
      fail(`${label} : année ${e.year} hors de la plage ${MIN_YEAR}-${MAX_YEAR_ABS}`)
    } else if (e.type === 'historique' && e.year > MAX_YEAR) {
      fail(`${label} : entrée historique avec année > ${MAX_YEAR} (${e.year})`)
    } else if (e.type === 'projection' && e.year < MIN_PROJ_YEAR) {
      fail(`${label} : entrée projection avec année < ${MIN_PROJ_YEAR} (${e.year})`)
    }
  } else {
    fail(`${label} : year n'est pas un nombre`)
  }

  if (typeof e.image === 'string' && e.image.startsWith('/images/')) {
    const file = join(IMAGES_DIR, e.image.slice('/images/'.length))
    if (!existsSync(file)) {
      fail(`${label} : image introuvable ${e.image}`)
    }
  } else if (e.image) {
    warnings.push(`${label} : image « ${e.image} » ne suit pas le format /images/<id>.webp`)
  }

  if (e.type === 'historique') {
    const s = sources[e.id]
    if (!s) {
      fail(`${label} : aucune source dans sources.json`)
    } else if (!Array.isArray(s.sources) || s.sources.length === 0) {
      fail(`${label} : sources.json sans URL pour une entrée historique`)
    } else {
      for (const src of s.sources) {
        if (!src.url || !/^https?:\/\//.test(src.url)) {
          fail(`${label} : URL de source invalide « ${src.url} »`)
        }
        if (!src.accessed) {
          warnings.push(`${label} : source sans date d'accès`)
        }
      }
    }
  }

  if (e.type === 'projection') {
    if (!sources[e.id] || sources[e.id].source !== 'fiction') {
      warnings.push(`${label} : projection sans "source": "fiction" dans sources.json`)
    }
    if (typeof e.description === 'string' && !/imaginaire/i.test(e.description)) {
      warnings.push(`${label} : projection sans mention « imaginaire » dans la description`)
    }
  }
}

// Couverture des années
const years = entries.map((e) => e.year).filter((y) => typeof y === 'number')
if (years.length) {
  const min = Math.min(...years)
  const max = Math.max(...years)
  warnings.push(`Plage d'années couverte : ${min} → ${max} (${entries.length} entrées)`)
}

const hist = entries.filter((e) => e.type === 'historique').length
const proj = entries.filter((e) => e.type === 'projection').length
warnings.push(`Répartition : ${hist} historiques / ${proj} projections`)

for (const w of warnings) console.warn(`⚠ ${w}`)

if (errors.length) {
  for (const e of errors) console.error(`✖ ${e}`)
  console.error(`\n${errors.length} erreur(s), ${warnings.length} avertissement(s).`)
  process.exit(1)
}

console.log(`✔ ${entries.length} entrées valides (${hist} historiques, ${proj} projections).`)
console.log(`${warnings.length} avertissement(s).`)
