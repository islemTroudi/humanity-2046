// server/check.js — « Data Detective » : valide le JSON partagé et produit
// un rapport compréhensible pour le jury. Lecture seule, aucune écriture.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { config } from './config.js'
import { achievements } from './data.js'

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
const REQUIRED = ['id', 'title', 'year', 'category', 'description', 'impact', 'image', 'type']
const SOURCE = 'src/data/achievements.json'

export function buildReport() {
  const problems = []
  const add = (id, field, detail, impact) =>
    problems.push({ id: id ?? null, field, detail, impact, source: SOURCE })

  const ids = new Set()
  const titles = new Map()
  const perCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]))
  const perType = { historique: 0, projection: 0 }

  for (const e of achievements) {
    const label = e?.id ?? '(sans id)'

    for (const f of REQUIRED) {
      if (e[f] === undefined || e[f] === null || e[f] === '') {
        add(label, f, `Champ « ${f} » manquant ou vide.`,
          `La fiche serait incomplète à l'écran : la page détail ou la carte galerie pourrait afficher une valeur vide.`)
      }
    }

    if (ids.has(e.id)) {
      add(label, 'id', `Identifiant « ${e.id} » en double.`,
        `Deux expositions partageraient la même URL et la même image : l'une masquerait l'autre.`)
    }
    ids.add(e.id)

    if (titles.has(e.title)) {
      add(label, 'title', `Titre « ${e.title} » identique à ${titles.get(e.title)}.`,
        `Deux cartes auraient le même titre : le visiteur ne pourrait pas les distinguer.`)
    } else {
      titles.set(e.title, label)
    }

    if (!CATEGORIES.includes(e.category)) {
      add(label, 'category', `Catégorie invalide « ${e.category} » (attendu : ${CATEGORIES.join(', ')}).`,
        `L'exposition n'apparaîtrait dans aucune salle du musée.`)
    } else {
      perCategory[e.category] += 1
    }

    if (!['historique', 'projection'].includes(e.type)) {
      add(label, 'type', `Type invalide « ${e.type} » (attendu : historique ou projection).`,
        `Le filtre chronologie et le badge « scénario imaginaire » ne fonctionneraient pas.`)
    } else {
      perType[e.type] += 1
    }

    if (typeof e.year !== 'number' || e.year < 2006 || e.year > 2046) {
      add(label, 'year', `Année invalide « ${e.year} » (attendu : nombre entre 2006 et 2046).`,
        `L'exposition serait mal placée sur la frise chronologique.`)
    } else if (e.type === 'historique' && e.year > 2026) {
      add(label, 'year', `Entrée « historique » datée de ${e.year} (> 2026).`,
        `Un événement présenté comme réel mais daté dans le futur perdrait toute crédibilité.`)
    } else if (e.type === 'projection' && e.year < 2027) {
      add(label, 'year', `Entrée « projection » datée de ${e.year} (< 2027).`,
        `Un scénario imaginaire pourrait être confondu avec un fait historique.`)
    }

    if (e.image && typeof e.image === 'string' && e.image.startsWith('/images/')) {
      const file = join(config.imagesDir, e.image.slice('/images/'.length))
      if (!existsSync(file)) {
        problems.push({
          id: label, field: 'image',
          detail: `Image « ${e.image} » introuvable sur le disque.`,
          impact: `La carte galerie et la page détail afficheraient une image cassée.`,
          source: `public/images/ (${e.image})`,
        })
      }
    }
  }

  return {
    ok: problems.length === 0,
    total: achievements.length,
    stats: { perCategory, perType },
    problems,
    checkedAt: new Date().toISOString(),
  }
}
