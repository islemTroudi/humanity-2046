import { ref, computed } from 'vue'

const STORAGE_KEY = 'humanity-2046-favorites'

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const favoriteIds = ref(loadFavorites())

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds.value))
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function useFavorites() {
  const favoritesCount = computed(() => favoriteIds.value.length)

  function isFavorite(id) {
    return favoriteIds.value.includes(id)
  }

  function toggleFavorite(id) {
    if (isFavorite(id)) {
      favoriteIds.value = favoriteIds.value.filter((item) => item !== id)
    } else {
      favoriteIds.value = [...favoriteIds.value, id]
    }
    persist()
  }

  function clearFavorites() {
    favoriteIds.value = []
    persist()
  }

  return {
    favoriteIds,
    favoritesCount,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  }
}
