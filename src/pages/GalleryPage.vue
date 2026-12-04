<script setup>
import { computed, ref } from 'vue'
import { useFavorites } from '../composables/useFavorites'
import AchievementCard from '../components/AchievementCard.vue'
import { getAll, getCategories } from '../composables/useAchievements.js'

const categories = getCategories()
const selectedCategory = ref('toutes')
const sortOrder = ref('asc')
const query = ref('')
const onlyFavorites = ref(false)
const { isFavorite } = useFavorites()

const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const achievements = computed(() => {
  const filtered = getAll().filter((achievement) =>
    selectedCategory.value === 'toutes'
      || achievement.category === selectedCategory.value,
  ).filter((a) =>
    normalize(`${a.title} ${a.description} ${a.year}`).includes(normalize(query.value.trim()))
      && (!onlyFavorites.value || isFavorite(a.id)),
  )

  return filtered.sort((a, b) =>
    sortOrder.value === 'asc' ? a.year - b.year : b.year - a.year,
  )
})
</script>

<template>
  <section class="px-4 py-12 text-white sm:px-6 lg:py-16">
    <div class="mx-auto max-w-7xl">
      <header class="mb-8 max-w-3xl">
        <p class="mb-3 text-sm font-semibold uppercase tracking-widest text-halo">Collection complète</p>
        <h1 class="font-titre text-4xl leading-tight sm:text-5xl">Galerie des réussites</h1>
        <p class="mt-4 leading-relaxed text-texte2">
          Les projections de 2027 à 2046 sont des scénarios prospectifs imaginaires, et non des faits historiques.
        </p>
      </header>

      <div class="mb-6 space-y-5 rounded-[20px] border border-lumiere/70 bg-marbre/40 p-5 sm:p-6">
        <div>
          <h2 class="mb-3 font-titre text-xl">Filtrer par salle</h2>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Filtres par catégorie">
            <button
              type="button"
              :aria-pressed="selectedCategory === 'toutes'"
              class="rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo focus-visible:ring-offset-2 focus-visible:ring-offset-nuit"
              :class="selectedCategory === 'toutes'
                ? 'border-halo bg-halo text-nuit'
                : 'border-lumiere bg-transparent text-white hover:border-halo hover:text-halo'"
              @click="selectedCategory = 'toutes'"
            >
              Toutes
            </button>
            <button
              v-for="category in categories"
              :key="category.slug"
              type="button"
              :aria-pressed="selectedCategory === category.slug"
              class="rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo focus-visible:ring-offset-2 focus-visible:ring-offset-nuit"
              :class="selectedCategory === category.slug
                ? 'border-halo bg-halo text-nuit'
                : 'border-lumiere bg-transparent text-white hover:border-halo hover:text-halo'"
              @click="selectedCategory = category.slug"
            >
              {{ category.name }}
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <input v-model="query" type="search" aria-label="Rechercher par mot-clé" placeholder="Rechercher par mot-clé…" class="w-full rounded-full border border-lumiere bg-nuit px-4 py-2 text-sm text-white sm:w-72" />
          <label class="flex items-center gap-2 text-sm text-texte2"><input v-model="onlyFavorites" type="checkbox" /> Mes favoris</label>
        </div>

        <div class="flex items-center gap-3">
          <label for="year-order" class="text-sm font-semibold text-texte2">Trier par année</label>
          <select
            id="year-order"
            v-model="sortOrder"
            class="rounded-full border border-lumiere bg-marbre px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
          >
            <option value="asc">Croissante</option>
            <option value="desc">Décroissante</option>
          </select>
        </div>
      </div>

      <p class="mb-4 text-sm text-texte2" aria-live="polite">
        {{ achievements.length }} {{ achievements.length === 1 ? 'réussite affichée' : 'réussites affichées' }}
      </p>

      <div v-if="achievements.length" class="stagger-grid grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <AchievementCard
          v-for="(achievement, index) in achievements"
          :key="achievement.id"
          :style="{ '--card-index': index % 8 }"
          :achievement="achievement"
        />
      </div>
      <p v-else class="rounded-[20px] border border-lumiere bg-marbre p-6 text-texte2" role="status">
        Aucune réussite ne correspond à ce filtre.
      </p>
    </div>
  </section>
</template>