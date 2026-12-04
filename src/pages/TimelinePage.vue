<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, reactive } from 'vue'
import {
  ArrowUpDown,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  History,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-vue-next'
import { getAll, categories } from '../data'
import { useFavorites } from '../composables/useFavorites'
import SearchBar from '../components/SearchBar.vue'
import Timeline from '../components/Timeline.vue'

const allItems = computed(() => getAll())
const { isFavorite, toggleFavorite, favoritesCount } = useFavorites()

const searchQuery = ref('')
const selectedType = ref('all')
const selectedCategory = ref('all')
const selectedPeriod = ref('all')
const startYear = ref(2006)
const endYear = ref(2046)
const sortOrder = ref('asc')
const onlyFavorites = ref(false)

const previewItem = ref(null)
const previewImageFailed = reactive({})
const guidedActive = ref(false)
const guidedIndex = ref(0)
const autoPlaying = ref(false)
let autoPlayTimer = null

const periodPresets = [
  { id: 'all', label: '2006–2046', start: 2006, end: 2046 },
  { id: '2006-2015', label: '2006–2015', start: 2006, end: 2015 },
  { id: '2016-2026', label: '2016–2026', start: 2016, end: 2026 },
  { id: '2027-2036', label: '2027–2036 · Projection', start: 2027, end: 2036 },
  { id: '2037-2046', label: '2037–2046 · Projection', start: 2037, end: 2046 },
]

function categoryLabel(catId) {
  return categories.find((c) => c.id === catId)?.label || catId
}

function selectPeriod(preset) {
  selectedPeriod.value = preset.id
  startYear.value = preset.start
  endYear.value = preset.end
}

watch([startYear, endYear], ([minY, maxY]) => {
  if (Number(minY) > Number(maxY)) {
    endYear.value = Number(minY)
  }
  const match = periodPresets.find(
    (p) => p.start === Number(startYear.value) && p.end === Number(endYear.value)
  )
  selectedPeriod.value = match ? match.id : 'custom'
})

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const filtered = allItems.value.filter((item) => {
    if (selectedType.value !== 'all' && item.type !== selectedType.value) {
      return false
    }
    if (selectedCategory.value !== 'all' && item.category !== selectedCategory.value) {
      return false
    }
    if (item.year < Number(startYear.value) || item.year > Number(endYear.value)) {
      return false
    }
    if (onlyFavorites.value && !isFavorite(item.id)) {
      return false
    }
    if (q) {
      const catText = categoryLabel(item.category)
      const haystack = `${item.title} ${item.description} ${item.impact} ${item.category} ${catText} ${item.year}`.toLowerCase()
      if (!haystack.includes(q)) {
        return false
      }
    }
    return true
  })

  return [...filtered].sort((a, b) =>
    sortOrder.value === 'asc' ? a.year - b.year : b.year - a.year
  )
})

const stats = computed(() => {
  const hist = filteredItems.value.filter((i) => i.type === 'historique').length
  const proj = filteredItems.value.filter((i) => i.type === 'projection').length
  return {
    total: filteredItems.value.length,
    historique: hist,
    projection: proj,
  }
})

const hasActiveFilters = computed(() => {
  return (
    searchQuery.value.trim() !== '' ||
    selectedType.value !== 'all' ||
    selectedCategory.value !== 'all' ||
    Number(startYear.value) !== 2006 ||
    Number(endYear.value) !== 2046 ||
    onlyFavorites.value
  )
})

function resetFilters() {
  searchQuery.value = ''
  selectedType.value = 'all'
  selectedCategory.value = 'all'
  selectedPeriod.value = 'all'
  startYear.value = 2006
  endYear.value = 2046
  onlyFavorites.value = false
}

const activeGuidedItem = computed(() => {
  if (!guidedActive.value || filteredItems.value.length === 0) return null
  return filteredItems.value[guidedIndex.value] || filteredItems.value[0]
})

function scrollToMilestone(id) {
  if (id === null || id === undefined) return
  requestAnimationFrame(() => {
    const el = document.getElementById(`milestone-${id}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
}

function startGuidedTour() {
  if (filteredItems.value.length === 0) return
  guidedActive.value = true
  guidedIndex.value = 0
  scrollToMilestone(filteredItems.value[0].id)
}

function stopGuidedTour() {
  guidedActive.value = false
  stopAutoPlay()
}

function nextStep() {
  if (filteredItems.value.length === 0) return
  guidedIndex.value = (guidedIndex.value + 1) % filteredItems.value.length
  scrollToMilestone(filteredItems.value[guidedIndex.value].id)
}

function prevStep() {
  if (filteredItems.value.length === 0) return
  guidedIndex.value =
    (guidedIndex.value - 1 + filteredItems.value.length) % filteredItems.value.length
  scrollToMilestone(filteredItems.value[guidedIndex.value].id)
}

function stopAutoPlay() {
  autoPlaying.value = false
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

function toggleAutoPlay() {
  if (autoPlaying.value) {
    stopAutoPlay()
  } else {
    if (!guidedActive.value) startGuidedTour()
    autoPlaying.value = true
    autoPlayTimer = setInterval(() => {
      nextStep()
    }, 3500)
  }
}

function imageSrc(imagePath) {
  if (!imagePath) return ''
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${imagePath.replace(/^\/+/, '')}`
}

watch(filteredItems, (list) => {
  if (list.length === 0) {
    stopGuidedTour()
  } else if (guidedIndex.value >= list.length) {
    guidedIndex.value = 0
  }
})

function onKeydown(event) {
  if (event.key === 'Escape' && previewItem.value) {
    previewItem.value = null
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  stopAutoPlay()
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6 py-4 sm:px-2">
    <!-- En-tête de la chronologie -->
    <header class="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl sm:p-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div class="space-y-3">
          <div class="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-200">
            <Clock class="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
            Exploration temporelle · 40 ans d'avancées
          </div>
          <h1 class="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Chronologie interactive
            <span class="bg-gradient-to-r from-amber-300 via-indigo-300 to-teal-300 bg-clip-text text-transparent">
              2006 — 2046
            </span>
          </h1>
          <p class="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Parcourez les grandes réussites de l'Humanité depuis 2006 et découvrez les
            projections prospectives imaginées jusqu'en 2046.
          </p>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
          <div class="rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3">
            <p class="text-xs text-slate-400">Affichées</p>
            <p class="text-2xl font-bold text-white">{{ stats.total }}</p>
          </div>
          <div class="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
            <p class="text-xs text-amber-200/80">Historiques</p>
            <p class="text-2xl font-bold text-amber-300">{{ stats.historique }}</p>
          </div>
          <div class="rounded-2xl border border-teal-500/30 bg-teal-500/10 px-4 py-3">
            <p class="text-xs text-teal-200/80">Projections</p>
            <p class="text-2xl font-bold text-teal-300">{{ stats.projection }}</p>
          </div>
          <div class="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3">
            <p class="text-xs text-rose-200/80">Favoris</p>
            <p class="text-2xl font-bold text-rose-300">{{ favoritesCount }}</p>
          </div>
        </div>
      </div>

      <!-- Distinction obligatoire -->
      <div
        class="mt-6 flex items-start gap-3 rounded-2xl border border-teal-400/35 bg-teal-950/35 p-4 text-xs leading-relaxed text-teal-100 sm:text-sm"
        role="note"
      >
        <Info class="mt-0.5 h-5 w-5 shrink-0 text-teal-300" aria-hidden="true" />
        <p>
          <strong class="font-semibold text-white">Repère historique et prospectif :</strong>
          les réalisations de <span class="font-semibold text-amber-300">2006 à 2026</span> sont des
          faits historiques avérés. Les jalons de
          <span class="font-semibold text-teal-300">2027 à 2046</span> sont clairement présentés
          comme des <strong>projections imaginaires</strong> et scénarios prospectifs.
        </p>
      </div>
    </header>

    <!-- Recherche & Filtres temporels -->
    <section
      aria-label="Recherche et filtres de la chronologie"
      class="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg sm:p-6"
    >
      <SearchBar v-model="searchQuery" :result-count="filteredItems.length" />

      <div class="grid gap-4 border-t border-slate-800 pt-5 lg:grid-cols-12">
        <!-- Nature -->
        <div class="space-y-2 lg:col-span-5">
          <span class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Filter class="h-3.5 w-3.5" aria-hidden="true" />
            Nature des réalisations
          </span>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrer par nature">
            <button
              type="button"
              :aria-pressed="selectedType === 'all'"
              class="rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-400"
              :class="
                selectedType === 'all'
                  ? 'border-indigo-400 bg-indigo-500/25 text-white'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
              "
              @click="selectedType = 'all'"
            >
              Tout (2006–2046)
            </button>
            <button
              type="button"
              :aria-pressed="selectedType === 'historique'"
              class="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-amber-400"
              :class="
                selectedType === 'historique'
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-amber-500/50'
              "
              @click="selectedType = 'historique'"
            >
              <History class="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              Faits historiques
            </button>
            <button
              type="button"
              :aria-pressed="selectedType === 'projection'"
              class="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-400"
              :class="
                selectedType === 'projection'
                  ? 'border-teal-400 bg-teal-500/25 text-teal-100'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-teal-500/50'
              "
              @click="selectedType = 'projection'"
            >
              <Sparkles class="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              Projections futures
            </button>
          </div>
        </div>

        <!-- Salle thématique -->
        <div class="space-y-2 lg:col-span-4">
          <label
            for="category-filter"
            class="block text-xs font-semibold uppercase tracking-wider text-slate-400"
          >
            Salle thématique
          </label>
          <select
            id="category-filter"
            v-model="selectedCategory"
            class="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value="all">Toutes les salles (5 thèmes)</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.label }}
            </option>
          </select>
        </div>

        <!-- Tri & Favoris -->
        <div class="space-y-2 lg:col-span-3">
          <span class="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Affichage
          </span>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              @click="sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'"
            >
              <ArrowUpDown class="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
              {{ sortOrder === 'asc' ? '2006 → 2046' : '2046 → 2006' }}
            </button>

            <button
              type="button"
              :aria-pressed="onlyFavorites"
              class="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-rose-400"
              :class="
                onlyFavorites
                  ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                  : 'border-slate-700 bg-slate-950/80 text-slate-300 hover:border-rose-400/60'
              "
              @click="onlyFavorites = !onlyFavorites"
            >
              <Bookmark
                class="h-3.5 w-3.5"
                :class="onlyFavorites ? 'fill-current text-rose-300' : 'text-rose-300'"
                aria-hidden="true"
              />
              Favoris ({{ favoritesCount }})
            </button>
          </div>
        </div>
      </div>

      <!-- Filtres par période + curseurs -->
      <div class="space-y-3 border-t border-slate-800 pt-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Filtrer par période
          </span>
          <button
            v-if="hasActiveFilters"
            type="button"
            class="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200 focus:outline-none focus:underline"
            @click="resetFilters"
          >
            <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
            Réinitialiser les filtres
          </button>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="preset in periodPresets"
            :key="preset.id"
            type="button"
            :aria-pressed="selectedPeriod === preset.id"
            class="rounded-xl border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-400"
            :class="
              selectedPeriod === preset.id
                ? 'border-indigo-400 bg-indigo-500/25 text-white'
                : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'
            "
            @click="selectPeriod(preset)"
          >
            {{ preset.label }}
          </button>
        </div>

        <div class="grid gap-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-3.5 sm:grid-cols-2">
          <label class="flex flex-col gap-1.5 text-xs text-slate-300">
            <span class="flex justify-between font-medium">
              <span>Année de début</span>
              <strong class="text-amber-300">{{ startYear }}</strong>
            </span>
            <input
              v-model.number="startYear"
              type="range"
              min="2006"
              max="2046"
              class="accent-indigo-400"
            />
          </label>
          <label class="flex flex-col gap-1.5 text-xs text-slate-300">
            <span class="flex justify-between font-medium">
              <span>Année de fin</span>
              <strong class="text-teal-300">{{ endYear }}</strong>
            </span>
            <input
              v-model.number="endYear"
              type="range"
              min="2006"
              max="2046"
              class="accent-teal-400"
            />
          </label>
        </div>
      </div>

      <!-- Mode Voyage Temporel -->
      <div
        class="flex flex-col gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-950/30 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="space-y-0.5">
          <p class="text-sm font-semibold text-white">
            Mode Voyage Temporel (visite chronologique guidée)
          </p>
          <p v-if="activeGuidedItem" class="text-xs text-indigo-200">
            Étape {{ guidedIndex + 1 }} / {{ filteredItems.length }} :
            <strong>{{ activeGuidedItem.year }} — {{ activeGuidedItem.title }}</strong>
          </p>
          <p v-else class="text-xs text-slate-300">
            Parcourez automatiquement ou étape par étape les réalisations filtrées.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            v-if="!guidedActive"
            type="button"
            :disabled="filteredItems.length === 0"
            class="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-40"
            @click="startGuidedTour"
          >
            <Play class="h-3.5 w-3.5" aria-hidden="true" />
            Démarrer la visite
          </button>

          <template v-else>
            <button
              type="button"
              aria-label="Étape précédente"
              class="rounded-xl border border-indigo-400/40 bg-slate-950/80 p-2 text-slate-200 hover:border-indigo-300"
              @click="prevStep"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/20 px-3 py-2 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30"
              @click="toggleAutoPlay"
            >
              <Pause v-if="autoPlaying" class="h-3.5 w-3.5" />
              <Play v-else class="h-3.5 w-3.5" />
              {{ autoPlaying ? 'Pause' : 'Lecture auto' }}
            </button>
            <button
              type="button"
              aria-label="Étape suivante"
              class="rounded-xl border border-indigo-400/40 bg-slate-950/80 p-2 text-slate-200 hover:border-indigo-300"
              @click="nextStep"
            >
              <ChevronRight class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white"
              @click="stopGuidedTour"
            >
              Quitter
            </button>
          </template>
        </div>
      </div>
    </section>

    <!-- Frise chronologique -->
    <Timeline
      :items="filteredItems"
      :active-id="activeGuidedItem?.id ?? null"
      :sort-order="sortOrder"
      @reset-filters="resetFilters"
      @preview="previewItem = $event"
    />

    <!-- Modale d'aperçu rapide -->
    <div
      v-if="previewItem"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="`preview-title-${previewItem.id}`"
      @click.self="previewItem = null"
    >
      <div
        class="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl"
      >
        <div class="relative h-48 w-full bg-slate-950">
          <img
            v-if="previewItem.image && !previewImageFailed[previewItem.id]"
            :src="imageSrc(previewItem.image)"
            :alt="previewItem.title"
            class="h-full w-full object-cover"
            @error="previewImageFailed[previewItem.id] = true"
          />
          <div
            v-else
            class="flex h-full w-full items-end bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900/60 p-6"
          >
            <span class="text-5xl font-black text-white/20">{{ previewItem.year }}</span>
          </div>

          <button
            type="button"
            aria-label="Fermer l'aperçu"
            class="absolute right-3 top-3 rounded-full border border-white/20 bg-black/60 p-2 text-white transition hover:bg-black"
            @click="previewItem = null"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <div class="space-y-4 p-6">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="rounded-full px-3 py-1 text-xs font-bold"
              :class="
                previewItem.type === 'projection'
                  ? 'bg-teal-500/20 text-teal-200'
                  : 'bg-amber-500/20 text-amber-200'
              "
            >
              {{ previewItem.year }} ·
              {{ previewItem.type === 'projection' ? 'Projection imaginaire' : 'Fait historique' }}
            </span>
            <span class="rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-200">
              {{ categoryLabel(previewItem.category) }}
            </span>
          </div>

          <h2 :id="`preview-title-${previewItem.id}`" class="text-2xl font-bold text-white">
            {{ previewItem.title }}
          </h2>

          <p class="text-sm leading-relaxed text-slate-300">
            {{ previewItem.description }}
          </p>

          <div class="rounded-2xl border border-indigo-400/25 bg-indigo-950/35 p-4 text-sm text-slate-200">
            <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Impact sur l'Humanité
            </p>
            <p>{{ previewItem.impact }}</p>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-200 hover:border-rose-400"
              @click="toggleFavorite(previewItem.id)"
            >
              <Bookmark
                class="h-4 w-4"
                :class="isFavorite(previewItem.id) ? 'fill-current text-rose-400' : 'text-slate-400'"
              />
              {{ isFavorite(previewItem.id) ? 'Dans vos favoris' : 'Ajouter aux favoris' }}
            </button>

            <RouterLink
              :to="`/realisation/${previewItem.id}`"
              class="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400"
              @click="previewItem = null"
            >
              Ouvrir la fiche complète
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
