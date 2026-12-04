import achievements from '../data/achievements.json'
import categories from '../data/categories.json'

export function getAll() {
  return [...achievements].sort((a, b) => a.year - b.year)
}

export function getById(id) {
  return achievements.find((achievement) => achievement.id === Number(id))
}

export function getByCategory(slug) {
  return getAll().filter((achievement) => achievement.category === slug)
}

export function getCategories() {
  return [...categories]
}
