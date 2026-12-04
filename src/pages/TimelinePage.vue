<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, reactive } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Info,
  LayoutGrid,
  ListTree,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
} from 'lucide-vue-next'
import { getAll, categories } from '../data'
import { useFavorites } from '../composables/useFavorites'
import SearchBar from '../components/SearchBar.vue'
import Timeline from '../components/Timeline.vue'

const route = useRoute()
const allItems = computed(() => getAll())
const { isFavorite, toggleFavorite, favoritesCount } = useFavorites()

const searchQuery = ref('')
const selectedType = ref('all')
const selectedCategory = ref(String(route.query.category || 'all'))

watch(
  () => route.query.category,
  (val) => {
    selectedCategory.value = val ? String(val) : 'all'
  }
)
const selectedPeriod = ref('all')
const startYear = ref(2006)
const endYear = ref(2046)
const sortOrder = ref('asc')
const viewMode = ref('timeline')
const onlyFavorites = ref(false)
const focusedId = ref(null)

const previewItem = ref(null)
const previewImageFailed = reactive({})
const guidedActive = ref(false)
const guidedIndex = ref(0)
const autoPlaying = ref(false)
let autoPlayTimer = null

const categoryLabels = {
  sciences: 'Sciences et technologies',
  'sciences-technologies': 'Sciences et technologies',
  medecine: 'Médecine et santé',
  'medecine-sante': 'Médecine et santé',
  environnement: 'Environnement et développement durable',
  espace: 'Exploration spatiale',
  'exploration-spatiale': 'Exploration spatiale',
  societe: 'Société, culture et éducation',
  'societe-culture-education': 'Société, culture et éducation',
}

const availableCategories = computed(() => {
  const seen = []
  const presentIds = new Set(allItems.value.map((item) => item.category))

  for (const catId of presentIds) {
    seen.push({
      id: catId,
      label: categoryLabels[catId] || categories.find((c) => c.id === catId)?.label || catId,
    })
  }

  return seen.length > 0 ? seen : categories
})

const periodPresets = [
  { id: 'all', label: '2006–2046', sub: 'Tout', start: 2006, end: 2046, isFuture: false },
  { id: '2006-2014', label: '2006–2014', sub: 'Ère fondatrice', start: 2006, end: 2014, isFuture: false },
  { id: '2015-2019', label: '2015–2019', sub: 'Accélération', start: 2015, end: 2019, isFuture: false },
  { id: '2020-2026', label: '2020–2026', sub: 'Tournant décisif', start: 2020, end: 2026, isFuture: false },
  { id: '2027-2036', label: '2027–2036', sub: 'Demain proche', start: 2027, end: 2036, isFuture: true },
  { id: '2037-2046', label: '2037–2046', sub: 'Horizon 2046', start: 2037, end: 2046, isFuture: true },
]

const yearTicks = [2006, 2010, 2015, 2020, 2026, 2030, 2035, 2040, 2046]

const periodCounts = computed(() =>
  periodPresets.map((preset) => ({
    ...preset,
    count: allItems.value.filter(
      (item) => item.year >= preset.start && item.year <= preset.end
    ).length,
  }))
)

const activeRangeHistoricalStyle = computed(() => {
  const histStart = Math.max(2006, Number(startYear.value))
  const histEnd = Math.min(2026, Number(endYear.value))
  if (histEnd < histStart) return { left: '0%', width: '0%' }
  return {
    left: `${((histStart - 2006) / 40) * 100}%`,
    width: `${((histEnd - histStart) / 40) * 100}%`,
  }
})

const activeRangeProjectionStyle = computed(() => {
  const projStart = Math.max(2026, Number(startYear.value))
  const projEnd = Math.min(2046, Number(endYear.value))
  if (projEnd <= projStart) return { left: '50%', width: '0%' }
  return {
    left: `${((projStart - 2006) / 40) * 100}%`,
    width: `${((projEnd - projStart) / 40) * 100}%`,
  }
})

function categoryLabel(catId) {
  return categoryLabels[catId] || categories.find((c) => c.id === catId)?.label || catId
}

function selectPeriod(preset) {
  selectedPeriod.value = preset.id
  startYear.value = preset.start
  endYear.value = preset.end
}

function onStartSliderInput(event) {
  const val = Number(event.target.value)
  startYear.value = Math.min(val, Number(endYear.value))
}

function onEndSliderInput(event) {
  const val = Number(event.target.value)
  endYear.value = Math.max(val, Number(startYear.value))
}

function stepStartYear(delta) {
  const next = Math.min(Number(endYear.value), Math.max(2006, Number(startYear.value) + delta))
  startYear.value = next
}

function stepEndYear(delta) {
  const next = Math.max(Number(startYear.value), Math.min(2046, Number(endYear.value) + delta))
  endYear.value = next
}

function jumpTick(tick) {
  if (tick <= 2026) {
    startYear.value = tick
    if (endYear.value < tick) endYear.value = 2026
  } else {
    endYear.value = tick
    if (startYear.value > tick) startYear.value = 2027
  }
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

const guidedProgress = computed(() => {
  if (!guidedActive.value || filteredItems.value.length === 0) return 0
  return Math.round(((guidedIndex.value + 1) / filteredItems.value.length) * 100)
})

const highlightedId = computed(() => activeGuidedItem.value?.id ?? focusedId.value)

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
    return
  }
  const tag = event.target?.tagName
  if (guidedActive.value && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      nextStep()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prevStep()
    }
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
  <!-- Plein écran sans cadre extérieur (-m-4 annule le padding p-4 de App.vue) -->
  <div class="museum-shell museum-atmosphere -m-4 min-h-[calc(100vh-3.5rem)] w-[calc(100%+2rem)] overflow-x-hidden text-white">
    <div class="w-full space-y-8 px-4 py-6 sm:px-8 lg:px-12">
      <!-- En-tête pleine largeur inspiré de « Bienvenue en 2046 » -->
      <header class="relative overflow-hidden py-4 sm:py-6">
        <!-- Anneau lumineux signature (#FFE15A) inspiré de la statue de l'accueil -->
        <div
          class="halo-ring pointer-events-none absolute -right-10 -top-6 h-52 w-52 rounded-full border-2 border-[#FFE15A]/75 sm:right-6 sm:top-0 sm:h-72 sm:w-72"
          aria-hidden="true"
        >
          <span class="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE15A]" />
        </div>

        <div class="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div class="space-y-4">
            <div class="space-y-1.5">
              <p class="text-sm font-medium tracking-wide text-[#B6C8F2]">
                Musée virtuel du futur
              </p>
              <div class="h-0.5 w-16 bg-[#FFE15A]" aria-hidden="true" />
            </div>

            <h1 class="font-museum-title text-4xl leading-none text-white sm:text-6xl">
              Chronologie
              <span class="block text-[#FFE15A] sm:inline">2006 – 2046</span>
            </h1>

            <p class="text-base leading-relaxed text-[#B6C8F2] lg:max-w-4xl">
              Explorez les grandes réussites de l'Humanité de 2006 à 2046 à travers quarante ans
              d'histoire scientifique, culturelle et de projections prospectives.
            </p>
          </div>

          <!-- Compteurs transparents style verre bleu mat -->
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[24rem] lg:grid-cols-2">
            <div class="rounded-[18px] border border-[#3F73B5]/45 bg-[#0D224A]/70 px-4 py-3 backdrop-blur-sm">
              <p class="text-xs text-[#B6C8F2]">Œuvres visibles</p>
              <p class="font-museum-title mt-0.5 text-2xl text-white">{{ stats.total }}</p>
            </div>
            <div class="rounded-[18px] border border-[#9BD6FF]/45 bg-[#0D224A]/70 px-4 py-3 backdrop-blur-sm">
              <p class="text-xs text-[#9BD6FF]">Historiques</p>
              <p class="font-museum-title mt-0.5 text-2xl text-[#9BD6FF]">{{ stats.historique }}</p>
            </div>
            <div class="rounded-[18px] border border-dashed border-[#FF9A6D]/70 bg-[#0D224A]/70 px-4 py-3 backdrop-blur-sm">
              <p class="text-xs text-[#FF9A6D]">Projections</p>
              <p class="font-museum-title mt-0.5 text-2xl text-[#FF9A6D]">{{ stats.projection }}</p>
            </div>
            <div class="rounded-[18px] border border-[#FFE15A]/55 bg-[#0D224A]/70 px-4 py-3 backdrop-blur-sm">
              <p class="text-xs text-[#FFE15A]">Favoris</p>
              <p class="font-museum-title mt-0.5 text-2xl text-[#FFE15A]">{{ favoritesCount }}</p>
            </div>
          </div>
        </div>

        <!-- Distinction Fait historique / Projection fidèle au bas de l'accueil -->
        <div
          class="relative mt-6 flex flex-col gap-3 rounded-[18px] border border-[#3F73B5]/40 bg-[#0D224A]/75 p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between"
          role="note"
        >
          <div class="flex items-start gap-2.5 text-xs leading-relaxed text-[#B6C8F2] sm:text-sm">
            <Info class="mt-0.5 h-4 w-4 shrink-0 text-[#FFE15A]" aria-hidden="true" />
            <span>
              Les réalisations de 2027 à 2046 sont des scénarios prospectifs et imaginaires, et non
              des faits historiques.
            </span>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-2">
            <span class="rounded-full bg-[#9BD6FF] px-3.5 py-1 text-xs font-semibold text-[#0A1C3D]">
              2006 – 2026 : Faits historiques
            </span>
            <span class="rounded-full border border-dashed border-[#FF9A6D] px-3.5 py-1 text-xs font-semibold text-[#FF9A6D]">
              2027 – 2046 : Projections imaginaires
            </span>
          </div>
        </div>
      </header>

      <!-- Station de recherche & filtre de période réel -->
      <section
        aria-label="Recherche et filtres de la chronologie"
        class="space-y-6 rounded-[20px] border border-[#3F73B5]/45 bg-[#0D224A]/75 p-5 backdrop-blur-md sm:p-7"
      >
        <SearchBar v-model="searchQuery" :result-count="filteredItems.length" />

        <div class="grid gap-4 border-t border-[#3F73B5]/35 pt-5 lg:grid-cols-12">
          <!-- Nature -->
          <div class="space-y-2 lg:col-span-5">
            <span class="block text-xs font-semibold uppercase tracking-wider text-[#B6C8F2]">
              Nature des réalisations
            </span>
            <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrer par nature">
              <button
                type="button"
                :aria-pressed="selectedType === 'all'"
                class="rounded-full border px-3.5 py-2 text-xs font-semibold transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
                :class="
                  selectedType === 'all'
                    ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
                    : 'border-[#3F73B5]/60 bg-[#071530]/80 text-white hover:border-[#9BD6FF]'
                "
                @click="selectedType = 'all'"
              >
                Tout (2006–2046)
              </button>
              <button
                type="button"
                :aria-pressed="selectedType === 'historique'"
                class="rounded-full border px-3.5 py-2 text-xs font-semibold transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#9BD6FF]"
                :class="
                  selectedType === 'historique'
                    ? 'border-[#9BD6FF] bg-[#9BD6FF] text-[#0A1C3D]'
                    : 'border-[#9BD6FF]/50 bg-[#071530]/80 text-[#9BD6FF] hover:border-[#9BD6FF]'
                "
                @click="selectedType = 'historique'"
              >
                Faits historiques
              </button>
              <button
                type="button"
                :aria-pressed="selectedType === 'projection'"
                class="rounded-full border border-dashed px-3.5 py-2 text-xs font-semibold transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#FF9A6D]"
                :class="
                  selectedType === 'projection'
                    ? 'border-[#FF9A6D] bg-[#FF9A6D] text-[#0A1C3D]'
                    : 'border-[#FF9A6D]/75 bg-[#071530]/80 text-[#FF9A6D] hover:border-[#FF9A6D]'
                "
                @click="selectedType = 'projection'"
              >
                Projections imaginaires
              </button>
            </div>
          </div>

          <!-- Salle thématique -->
          <div class="space-y-2 lg:col-span-4">
            <label
              for="category-filter"
              class="block text-xs font-semibold uppercase tracking-wider text-[#B6C8F2]"
            >
              Salle thématique
            </label>
            <select
              id="category-filter"
              v-model="selectedCategory"
              class="w-full rounded-full border border-[#3F73B5]/60 bg-[#071530] px-4 py-2 text-sm text-white focus:border-[#FFE15A] focus:outline-none focus:ring-2 focus:ring-[#FFE15A]/25"
            >
              <option value="all">Toutes les salles (5 thèmes)</option>
              <option v-for="cat in availableCategories" :key="cat.id" :value="cat.id">
                {{ cat.label }}
              </option>
            </select>
          </div>

          <!-- Tri, Vue & Favoris -->
          <div class="space-y-2 lg:col-span-3">
            <span class="block text-xs font-semibold uppercase tracking-wider text-[#B6C8F2]">
              Affichage
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/60 bg-[#071530] px-3 py-2 text-xs font-semibold text-white transition hover:border-[#9BD6FF]"
                @click="sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'"
              >
                <ArrowUpDown class="h-3.5 w-3.5 text-[#9BD6FF]" aria-hidden="true" />
                {{ sortOrder === 'asc' ? '2006→2046' : '2046→2006' }}
              </button>

              <div
                class="inline-flex rounded-full border border-[#3F73B5]/60 bg-[#071530] p-0.5"
                role="group"
                aria-label="Mode d'affichage"
              >
                <button
                  type="button"
                  aria-label="Vue frise"
                  :aria-pressed="viewMode === 'timeline'"
                  class="rounded-full px-2.5 py-1.5 transition"
                  :class="viewMode === 'timeline' ? 'bg-[#FFE15A] text-[#0A1C3D]' : 'text-[#B6C8F2] hover:text-white'"
                  @click="viewMode = 'timeline'"
                >
                  <ListTree class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Vue grille"
                  :aria-pressed="viewMode === 'grid'"
                  class="rounded-full px-2.5 py-1.5 transition"
                  :class="viewMode === 'grid' ? 'bg-[#FFE15A] text-[#0A1C3D]' : 'text-[#B6C8F2] hover:text-white'"
                  @click="viewMode = 'grid'"
                >
                  <LayoutGrid class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                :aria-pressed="onlyFavorites"
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
                :class="
                  onlyFavorites
                    ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
                    : 'border-[#3F73B5]/60 bg-[#071530] text-white hover:border-[#FFE15A]'
                "
                @click="onlyFavorites = !onlyFavorites"
              >
                <Bookmark
                  class="h-3.5 w-3.5"
                  :class="onlyFavorites ? 'fill-current' : ''"
                  aria-hidden="true"
                />
                {{ favoritesCount }}
              </button>
            </div>
          </div>
        </div>

        <!-- FILTRE PAR PÉRIODE RÉEL (Époques historiques + Double curseur unifié 2006–2046) -->
        <div class="space-y-4 border-t border-[#3F73B5]/35 pt-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-museum-title text-xl text-white">Filtrer par période</h2>
              <div class="mt-1 h-0.5 w-14 bg-[#FFE15A]" aria-hidden="true" />
            </div>

            <button
              v-if="hasActiveFilters"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-[#FFE15A]/50 bg-[#071530] px-3.5 py-1.5 text-xs font-medium text-[#FFE15A] transition hover:bg-[#FFE15A] hover:text-[#0A1C3D]"
              @click="resetFilters"
            >
              <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
              Réinitialiser
            </button>
          </div>

          <!-- Cartes d'époques réelles -->
          <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <button
              v-for="preset in periodCounts"
              :key="preset.id"
              type="button"
              :aria-pressed="selectedPeriod === preset.id"
              class="flex flex-col items-start rounded-[16px] border px-3.5 py-2.5 text-left transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
              :class="
                selectedPeriod === preset.id
                  ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
                  : preset.isFuture
                    ? 'border-dashed border-[#FF9A6D]/60 bg-[#071530]/75 text-white hover:border-[#FF9A6D]'
                    : 'border-[#3F73B5]/55 bg-[#071530]/75 text-white hover:border-[#9BD6FF]'
              "
              @click="selectPeriod(preset)"
            >
              <div class="flex w-full items-center justify-between gap-1">
                <span class="text-xs font-bold">{{ preset.label }}</span>
                <span
                  class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                  :class="
                    selectedPeriod === preset.id
                      ? 'bg-[#0A1C3D]/15 text-[#0A1C3D]'
                      : 'bg-[#17407A] text-[#B6C8F2]'
                  "
                >
                  {{ preset.count }}
                </span>
              </div>
              <span
                class="mt-0.5 text-[11px]"
                :class="
                  selectedPeriod === preset.id
                    ? 'text-[#0A1C3D]/80'
                    : preset.isFuture
                      ? 'text-[#FF9A6D]'
                      : 'text-[#B6C8F2]'
                "
              >
                {{ preset.sub }}
              </span>
            </button>
          </div>

          <!-- Double curseur unifié sur une seule frise 2006 — 2026 — 2046 -->
          <div class="rounded-[18px] border border-[#3F73B5]/40 bg-[#071530]/85 p-4 sm:p-5">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <span class="text-xs font-medium text-[#B6C8F2]">De</span>
                <div class="inline-flex items-center gap-1 rounded-full border border-[#9BD6FF]/60 bg-[#0D224A] px-2 py-1">
                  <button
                    type="button"
                    aria-label="Diminuer l'année de début"
                    class="rounded-full p-0.5 text-[#9BD6FF] hover:bg-[#17407A]"
                    @click="stepStartYear(-1)"
                  >
                    <Minus class="h-3 w-3" />
                  </button>
                  <span class="min-w-[3rem] text-center text-sm font-bold text-[#9BD6FF]">
                    {{ startYear }}
                  </span>
                  <button
                    type="button"
                    aria-label="Augmenter l'année de début"
                    class="rounded-full p-0.5 text-[#9BD6FF] hover:bg-[#17407A]"
                    @click="stepStartYear(1)"
                  >
                    <Plus class="h-3 w-3" />
                  </button>
                </div>

                <span class="text-xs font-medium text-[#B6C8F2]">à</span>
                <div class="inline-flex items-center gap-1 rounded-full border border-dashed border-[#FF9A6D]/75 bg-[#0D224A] px-2 py-1">
                  <button
                    type="button"
                    aria-label="Diminuer l'année de fin"
                    class="rounded-full p-0.5 text-[#FF9A6D] hover:bg-[#17407A]"
                    @click="stepEndYear(-1)"
                  >
                    <Minus class="h-3 w-3" />
                  </button>
                  <span class="min-w-[3rem] text-center text-sm font-bold text-[#FF9A6D]">
                    {{ endYear }}
                  </span>
                  <button
                    type="button"
                    aria-label="Augmenter l'année de fin"
                    class="rounded-full p-0.5 text-[#FF9A6D] hover:bg-[#17407A]"
                    @click="stepEndYear(1)"
                  >
                    <Plus class="h-3 w-3" />
                  </button>
                </div>
              </div>

              <span class="text-xs font-medium text-[#B6C8F2]">
                Fenêtre : <strong class="text-white">{{ endYear - startYear + 1 }} ans</strong> ·
                <strong class="text-[#FFE15A]">{{ filteredItems.length }} œuvre{{ filteredItems.length > 1 ? 's' : '' }}</strong>
              </span>
            </div>

            <!-- Piste unifiée style maquette -->
            <div class="relative py-3">
              <!-- Ligne de fond : moitié gauche pleine, moitié droite pointillée -->
              <div class="relative h-2 w-full rounded-full bg-[#142B45]">
                <div
                  class="pointer-events-none absolute right-0 top-1/2 h-0 w-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FF9A6D]/45"
                />

                <!-- Segment historique sélectionné -->
                <div
                  class="pointer-events-none absolute inset-y-0 rounded-l-full bg-[#9BD6FF] transition-all duration-150"
                  :style="activeRangeHistoricalStyle"
                />
                <!-- Segment projection sélectionné -->
                <div
                  class="pointer-events-none absolute inset-y-0 rounded-r-full border-y border-dashed border-[#FF9A6D] bg-[#FF9A6D]/35 transition-all duration-150"
                  :style="activeRangeProjectionStyle"
                />

                <!-- Point jaune 2026 comme sur la maquette -->
                <div
                  class="pointer-events-none absolute left-1/2 top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE15A] shadow-[0_0_12px_rgba(255,225,90,0.85)]"
                />
              </div>

              <!-- Deux curseurs superposés synchronisés -->
              <input
                :value="startYear"
                type="range"
                min="2006"
                max="2046"
                aria-label="Année de début de la période"
                class="dual-range dual-range-start"
                @input="onStartSliderInput"
              />
              <input
                :value="endYear"
                type="range"
                min="2006"
                max="2046"
                aria-label="Année de fin de la période"
                class="dual-range dual-range-end"
                @input="onEndSliderInput"
              />
            </div>

            <!-- Repères d'années cliquables -->
            <div class="mt-2 flex items-center justify-between gap-1 text-[11px]">
              <button
                v-for="tick in yearTicks"
                :key="tick"
                type="button"
                class="rounded px-1 py-0.5 font-medium transition hover:text-white"
                :class="
                  tick === 2026
                    ? 'font-bold text-[#FFE15A]'
                    : tick >= startYear && tick <= endYear
                      ? tick <= 2026
                        ? 'text-[#9BD6FF]'
                        : 'text-[#FF9A6D]'
                      : 'text-[#B6C8F2]/50'
                "
                @click="jumpTick(tick)"
              >
                {{ tick }}
              </button>
            </div>
          </div>
        </div>

        <!-- Visite chronologique guidée -->
        <div
          class="space-y-3 rounded-[18px] border border-[#3F73B5]/45 bg-[#142B45]/90 p-4"
        >
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div class="space-y-0.5">
              <p class="text-sm font-semibold text-white">
                Visite chronologique guidée
              </p>
              <p v-if="activeGuidedItem" class="text-xs text-[#FFE15A]">
                Étape {{ guidedIndex + 1 }} / {{ filteredItems.length }} :
                <strong>{{ activeGuidedItem.year }} — {{ activeGuidedItem.title }}</strong>
                <span class="ml-2 hidden text-[#B6C8F2] sm:inline">(touches ← / →)</span>
              </p>
              <p v-else class="text-xs text-[#B6C8F2]">
                Parcourez étape par étape ou en lecture automatique les œuvres de la période choisie.
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                v-if="!guidedActive"
                type="button"
                :disabled="filteredItems.length === 0"
                class="inline-flex items-center gap-1.5 rounded-full bg-[#FFE15A] px-5 py-2 text-xs font-semibold text-[#0A1C3D] transition hover:-translate-y-0.5 hover:bg-[#f7d43b] disabled:opacity-40"
                @click="startGuidedTour"
              >
                <Play class="h-3.5 w-3.5" aria-hidden="true" />
                Commencer la visite
              </button>

              <template v-else>
                <button
                  type="button"
                  aria-label="Étape précédente"
                  class="rounded-full border border-[#3F73B5] bg-[#071530] p-2 text-white hover:border-white"
                  @click="prevStep"
                >
                  <ChevronLeft class="h-4 w-4" />
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition"
                  :class="
                    autoPlaying
                      ? 'border border-[#FF9A6D] bg-[#FF9A6D] text-[#0A1C3D] hover:bg-[#ff8a54]'
                      : 'bg-[#FFE15A] text-[#0A1C3D] hover:bg-[#f7d43b]'
                  "
                  @click="toggleAutoPlay"
                >
                  <Pause v-if="autoPlaying" class="h-3.5 w-3.5" />
                  <Play v-else class="h-3.5 w-3.5" />
                  {{ autoPlaying ? 'Arrêter lecture auto' : 'Lecture auto' }}
                </button>
                <button
                  type="button"
                  aria-label="Étape suivante"
                  class="rounded-full border border-[#3F73B5] bg-[#071530] p-2 text-white hover:border-white"
                  @click="nextStep"
                >
                  <ChevronRight class="h-4 w-4" />
                </button>
                <RouterLink
                  v-if="activeGuidedItem"
                  :to="`/realisation/${activeGuidedItem.id}`"
                  class="inline-flex items-center gap-1 rounded-full border border-[#9BD6FF] px-3.5 py-2 text-xs font-semibold text-[#9BD6FF] hover:bg-[#9BD6FF] hover:text-[#0A1C3D]"
                >
                  Voir la fiche
                  <ArrowRight class="h-3.5 w-3.5" />
                </RouterLink>
                <button
                  type="button"
                  class="rounded-full border border-[#3F73B5]/60 px-3.5 py-2 text-xs font-medium text-[#B6C8F2] hover:text-white"
                  @click="stopGuidedTour"
                >
                  Quitter
                </button>
              </template>
            </div>
          </div>

          <div
            v-if="guidedActive"
            class="h-1.5 w-full overflow-hidden rounded-full bg-[#071530]"
            role="progressbar"
            :aria-valuenow="guidedProgress"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full bg-[#FFE15A] transition-all duration-500 ease-out"
              :style="{ width: `${guidedProgress}%` }"
            />
          </div>
        </div>
      </section>

      <!-- Frise chronologique / Grille -->
      <Timeline
        :items="filteredItems"
        :active-id="highlightedId"
        :sort-order="sortOrder"
        :view-mode="viewMode"
        :start-year="Number(startYear)"
        :end-year="Number(endYear)"
        @reset-filters="resetFilters"
        @preview="previewItem = $event"
        @focus-item="focusedId = $event"
      />
    </div>

    <!-- Barre flottante de contrôle en bas d'écran pendant la visite / lecture auto -->
    <Transition name="modal-fade">
      <div
        v-if="guidedActive && activeGuidedItem"
        class="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 rounded-[20px] border border-[#FFE15A]/55 bg-[#0A1C3D]/95 p-3.5 shadow-2xl backdrop-blur-md sm:px-5"
        role="region"
        aria-label="Contrôle de la visite guidée"
      >
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-[#9BD6FF]">
              Étape {{ guidedIndex + 1 }} / {{ filteredItems.length }} · {{ activeGuidedItem.year }}
            </p>
            <p class="truncate text-sm font-semibold text-white">
              {{ activeGuidedItem.title }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-label="Étape précédente"
              class="rounded-full border border-[#3F73B5] bg-[#142B45] p-2 text-white hover:border-white"
              @click="prevStep"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition"
              :class="
                autoPlaying
                  ? 'border border-[#FF9A6D] bg-[#FF9A6D] text-[#0A1C3D] hover:bg-[#ff8a54]'
                  : 'bg-[#FFE15A] text-[#0A1C3D] hover:bg-[#f7d43b]'
              "
              @click="toggleAutoPlay"
            >
              <Pause v-if="autoPlaying" class="h-3.5 w-3.5" />
              <Play v-else class="h-3.5 w-3.5" />
              {{ autoPlaying ? 'Arrêter lecture auto' : 'Lecture auto' }}
            </button>

            <button
              type="button"
              aria-label="Étape suivante"
              class="rounded-full border border-[#3F73B5] bg-[#142B45] p-2 text-white hover:border-white"
              @click="nextStep"
            >
              <ChevronRight class="h-4 w-4" />
            </button>

            <RouterLink
              :to="`/realisation/${activeGuidedItem.id}`"
              class="inline-flex items-center gap-1 rounded-full border border-[#9BD6FF] px-3 py-2 text-xs font-semibold text-[#9BD6FF] hover:bg-[#9BD6FF] hover:text-[#0A1C3D]"
            >
              Fiche
              <ArrowRight class="h-3.5 w-3.5" />
            </RouterLink>

            <button
              type="button"
              aria-label="Quitter la visite guidée"
              class="rounded-full border border-[#3F73B5]/60 p-2 text-[#B6C8F2] hover:border-white hover:text-white"
              @click="stopGuidedTour"
            >
              <X class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          class="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[#142B45]"
          role="progressbar"
          :aria-valuenow="guidedProgress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="h-full rounded-full bg-[#FFE15A] transition-all duration-500 ease-out"
            :style="{ width: `${guidedProgress}%` }"
          />
        </div>
      </div>
    </Transition>

    <!-- Modale d'aperçu rapide -->
    <Transition name="modal-fade">
      <div
        v-if="previewItem"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#040B1A]/85 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`preview-title-${previewItem.id}`"
        @click.self="previewItem = null"
      >
        <div
          class="modal-card relative w-full max-w-xl overflow-hidden rounded-[20px] border border-[#3F73B5]/60 bg-[#142B45] shadow-2xl"
        >
          <div class="relative h-48 w-full bg-[#071530]">
            <img
              v-if="previewItem.image && !previewImageFailed[previewItem.id]"
              :src="imageSrc(previewItem.image)"
              :alt="previewItem.title"
              class="h-full w-full object-cover"
              @error="previewImageFailed[previewItem.id] = true"
            />
            <div
              v-else
              class="relative flex h-full w-full items-end overflow-hidden bg-[#071530] p-6"
            >
              <div
                class="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border-2 border-[#FFE15A]/55"
                aria-hidden="true"
              />
              <span class="font-museum-title text-5xl text-white/20">{{ previewItem.year }}</span>
            </div>

            <button
              type="button"
              aria-label="Fermer l'aperçu"
              class="absolute right-3 top-3 rounded-full border border-white/25 bg-[#0A1C3D]/85 p-2 text-white transition hover:border-[#FFE15A]"
              @click="previewItem = null"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <div class="space-y-4 p-5 sm:p-6">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="rounded-full px-3 py-1 text-xs font-semibold"
                :class="
                  previewItem.type === 'projection'
                    ? 'border border-dashed border-[#FF9A6D] bg-[#0A1C3D] text-[#FF9A6D]'
                    : 'bg-[#9BD6FF] text-[#0A1C3D]'
                "
              >
                {{ previewItem.year }} ·
                {{ previewItem.type === 'projection' ? 'Projection imaginaire' : 'Fait historique' }}
              </span>
              <span class="rounded-full border border-[#3F73B5]/50 bg-[#0A1C3D]/70 px-3 py-1 text-xs text-[#B6C8F2]">
                {{ categoryLabel(previewItem.category) }}
              </span>
            </div>

            <h2 :id="`preview-title-${previewItem.id}`" class="font-museum-title text-2xl text-white">
              {{ previewItem.title }}
            </h2>

            <p class="text-sm leading-relaxed text-[#F4F7FA]/90">
              {{ previewItem.description }}
            </p>

            <div class="rounded-[16px] border border-[#3F73B5]/40 bg-[#0A1C3D]/80 p-4 text-sm text-[#B6C8F2]">
              <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-[#FFE15A]">
                Impact sur l'Humanité
              </p>
              <p class="text-[#F4F7FA]">{{ previewItem.impact }}</p>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full border border-[#3F73B5]/70 px-4 py-2 text-sm font-medium text-white hover:border-[#FFE15A]"
                @click="toggleFavorite(previewItem.id)"
              >
                <Bookmark
                  class="h-4 w-4"
                  :class="isFavorite(previewItem.id) ? 'fill-current text-[#FFE15A]' : 'text-[#B6C8F2]'"
                />
                {{ isFavorite(previewItem.id) ? 'Dans vos favoris' : 'Ajouter aux favoris' }}
              </button>

              <RouterLink
                :to="`/realisation/${previewItem.id}`"
                class="inline-flex items-center gap-2 rounded-full bg-[#FFE15A] px-5 py-2 text-sm font-semibold text-[#0A1C3D] hover:bg-[#f7d43b]"
                @click="previewItem = null"
              >
                Ouvrir la fiche complète
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Outfit:wght@400;500;600;700&display=swap');

.museum-shell {
  font-family: 'Outfit', system-ui, -apple-system, sans-serif;
}

.museum-atmosphere {
  background-color: #06122a;
  background-image:
    linear-gradient(180deg, rgba(6, 18, 42, 0.72) 0%, rgba(10, 28, 61, 0.82) 55%, rgba(6, 17, 40, 0.9) 100%),
    url('/images/museum-statue-bg.jpg');
  background-size: cover;
  background-position: center top;
  background-attachment: fixed;
}

.font-museum-title {
  font-family: 'Abril Fatface', Georgia, 'Times New Roman', serif;
  font-weight: 400;
}

@keyframes haloBreathe {
  0%,
  100% {
    transform: scale(1) rotate(0deg);
    box-shadow: 0 0 24px rgba(255, 225, 90, 0.16);
  }
  50% {
    transform: scale(1.03) rotate(180deg);
    box-shadow: 0 0 38px rgba(255, 225, 90, 0.32);
  }
}

.halo-ring {
  animation: haloBreathe 18s linear infinite;
}

/* Double range slider unifié sur une seule frise */
.dual-range {
  position: absolute;
  left: 0;
  top: 50%;
  width: 100%;
  transform: translateY(-50%);
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  pointer-events: none;
  margin: 0;
  height: 24px;
}

.dual-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 9999px;
  cursor: grab;
  border: 2px solid #0a1c3d;
  transition: transform 0.15s ease;
}

.dual-range::-webkit-slider-thumb:hover {
  transform: scale(1.18);
}

.dual-range-start::-webkit-slider-thumb {
  background: #9bd6ff;
  box-shadow: 0 0 0 3px rgba(155, 214, 255, 0.25);
}

.dual-range-end::-webkit-slider-thumb {
  background: #ff9a6d;
  box-shadow: 0 0 0 3px rgba(255, 154, 109, 0.25);
}

.dual-range::-moz-range-thumb {
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 9999px;
  cursor: grab;
  border: 2px solid #0a1c3d;
}

.dual-range-start::-moz-range-thumb {
  background: #9bd6ff;
}

.dual-range-end::-moz-range-thumb {
  background: #ff9a6d;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.24s ease;
}

.modal-fade-enter-active .modal-card,
.modal-fade-leave-active .modal-card {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .modal-card,
.modal-fade-leave-to .modal-card {
  transform: translateY(12px) scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .halo-ring {
    animation: none !important;
  }
}
</style>
