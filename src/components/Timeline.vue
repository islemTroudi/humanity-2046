<script setup>
import { computed, reactive } from 'vue'
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Compass,
  Eye,
  History,
  RotateCcw,
  Sparkles,
} from 'lucide-vue-next'
import { categories } from '../data'
import { useFavorites } from '../composables/useFavorites'

const props = defineProps({
  items: {
    type: Array,
    required: true,
  },
  activeId: {
    type: [Number, String],
    default: null,
  },
  sortOrder: {
    type: String,
    default: 'asc',
  },
})

const emit = defineEmits(['reset-filters', 'preview'])

const { isFavorite, toggleFavorite } = useFavorites()
const failedImages = reactive({})

const eras = [
  { id: 'era-2006', label: '2006–2015', min: 2006, max: 2015, isFuture: false },
  { id: 'era-2016', label: '2016–2026', min: 2016, max: 2026, isFuture: false },
  { id: 'era-2027', label: '2027–2036', min: 2027, max: 2036, isFuture: true },
  { id: 'era-2037', label: '2037–2046', min: 2037, max: 2046, isFuture: true },
]

const eraCounts = computed(() =>
  eras.map((era) => {
    const matches = props.items.filter((item) => item.year >= era.min && item.year <= era.max)
    return {
      ...era,
      count: matches.length,
      firstId: matches[0]?.id ?? null,
    }
  })
)

function categoryLabel(catId) {
  return categories.find((c) => c.id === catId)?.label || catId
}

function imageSrc(imagePath) {
  if (!imagePath) return ''
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${imagePath.replace(/^\/+/, '')}`
}

function showFrontierBefore(index) {
  if (index === 0) return false
  const prev = props.items[index - 1]
  const curr = props.items[index]
  return prev.type !== curr.type
}

function jumpToItem(id) {
  if (id === null || id === undefined) return
  const el = document.getElementById(`milestone-${id}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function isProjection(item) {
  return item.type === 'projection'
}
</script>

<template>
  <section aria-label="Frise chronologique des réussites de 2006 à 2046" class="space-y-6">
    <!-- Saut rapide par décennie -->
    <div
      v-if="items.length > 0"
      class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-3 backdrop-blur"
    >
      <div class="flex items-center gap-2 text-xs font-medium text-slate-300">
        <Compass class="h-4 w-4 text-indigo-400" aria-hidden="true" />
        <span>Accès rapide par période :</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="era in eraCounts"
          :key="era.id"
          type="button"
          :disabled="era.count === 0"
          class="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
          :class="
            era.isFuture
              ? 'border-teal-500/35 bg-teal-500/10 text-teal-200 hover:border-teal-400 hover:bg-teal-500/20'
              : 'border-amber-500/35 bg-amber-500/10 text-amber-200 hover:border-amber-400 hover:bg-amber-500/20'
          "
          @click="jumpToItem(era.firstId)"
        >
          <span>{{ era.label }}</span>
          <span class="rounded-full bg-black/35 px-1.5 py-0.5 text-[11px]">{{ era.count }}</span>
        </button>
      </div>
    </div>

    <!-- État vide -->
    <div
      v-if="items.length === 0"
      class="rounded-2xl border border-slate-800 bg-slate-900/75 p-10 text-center"
      role="status"
    >
      <Calendar class="mx-auto mb-3 h-10 w-10 text-slate-500" aria-hidden="true" />
      <h3 class="text-lg font-semibold text-white">Aucune réalisation ne correspond à vos filtres</h3>
      <p class="mx-auto mt-1 max-w-md text-sm text-slate-400">
        Élargissez la plage d'années, changez de salle thématique ou effacez la recherche.
      </p>
      <button
        type="button"
        class="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        @click="emit('reset-filters')"
      >
        <RotateCcw class="h-4 w-4" aria-hidden="true" />
        Réinitialiser les filtres
      </button>
    </div>

    <!-- Rail chronologique -->
    <div v-else class="relative pl-6 md:pl-0">
      <div
        class="pointer-events-none absolute bottom-0 left-2.5 top-0 w-0.5 bg-gradient-to-b from-amber-500/70 via-indigo-500/60 to-teal-400/80 md:left-1/2 md:-translate-x-1/2"
        aria-hidden="true"
      />

      <ol class="space-y-8">
        <template v-for="(item, index) in items" :key="item.id">
          <!-- Frontière entre faits historiques et projections futures -->
          <li
            v-if="showFrontierBefore(index)"
            class="relative z-10 flex items-center justify-center py-2"
          >
            <div
              class="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-teal-400/50 bg-slate-950 px-4 py-2 text-xs font-semibold tracking-wide text-teal-200 shadow-lg"
            >
              <Sparkles class="h-4 w-4 text-teal-400" aria-hidden="true" />
              <span v-if="sortOrder === 'asc'">
                FRONTIÈRE 2026 → PROJECTIONS FUTURES IMAGINAIRES (2027–2046)
              </span>
              <span v-else>
                RETOUR AU PRÉSENT ← FAITS HISTORIQUES (2026–2006)
              </span>
            </div>
          </li>

          <li
            :id="`milestone-${item.id}`"
            class="relative md:grid md:grid-cols-2 md:gap-10"
          >
            <!-- Nœud sur l'axe -->
            <div
              class="absolute -left-[22px] top-6 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-slate-950 md:left-1/2 md:-translate-x-1/2"
              :class="[
                isProjection(item)
                  ? 'border-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.75)]'
                  : 'border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.55)]',
                activeId === item.id ? 'scale-125 ring-4 ring-indigo-400/40' : '',
              ]"
              aria-hidden="true"
            >
              <span
                class="h-2 w-2 rounded-full"
                :class="isProjection(item) ? 'animate-pulse bg-teal-300' : 'bg-amber-400'"
              />
            </div>

            <!-- Colonne année -->
            <div
              class="mb-2 flex items-center gap-2 md:mb-0"
              :class="
                index % 2 === 0
                  ? 'md:justify-end md:pr-4 md:text-right'
                  : 'md:order-2 md:justify-start md:pl-4 md:text-left'
              "
            >
              <div class="inline-flex flex-col md:pt-3">
                <span
                  class="text-3xl font-bold tracking-tight md:text-4xl"
                  :class="isProjection(item) ? 'text-teal-300' : 'text-amber-300'"
                >
                  {{ item.year }}
                </span>
                <span class="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {{ isProjection(item) ? 'Horizon prospectif' : 'Archive historique' }}
                </span>
              </div>
            </div>

            <!-- Carte -->
            <article
              class="group relative overflow-hidden rounded-2xl border transition duration-200"
              :class="[
                index % 2 === 0 ? 'md:ml-4' : 'md:order-1 md:mr-4',
                isProjection(item)
                  ? 'border-dashed border-teal-400/45 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/40 hover:border-teal-300'
                  : 'border-slate-800 bg-slate-900/90 hover:border-indigo-400/70',
                activeId === item.id ? 'ring-2 ring-indigo-400 shadow-xl' : 'shadow-lg',
              ]"
            >
              <!-- Visuel avec fallback si l'image n'est pas encore présente -->
              <div class="relative h-40 w-full overflow-hidden bg-slate-950">
                <img
                  v-if="item.image && !failedImages[item.id]"
                  :src="imageSrc(item.image)"
                  :alt="item.title"
                  loading="lazy"
                  class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  @error="failedImages[item.id] = true"
                />
                <div
                  v-else
                  class="flex h-full w-full flex-col justify-end p-4"
                  :class="
                    isProjection(item)
                      ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900/70'
                      : 'bg-gradient-to-br from-slate-900 via-indigo-950 to-amber-900/40'
                  "
                >
                  <span class="text-4xl font-black text-white/15">{{ item.year }}</span>
                  <span class="text-xs font-medium text-slate-300">
                    {{ categoryLabel(item.category) }}
                  </span>
                </div>

                <div
                  class="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/30"
                />

                <!-- Badges -->
                <div class="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-md"
                    :class="
                      isProjection(item)
                        ? 'border-teal-300/50 bg-teal-950/80 text-teal-200'
                        : 'border-amber-300/50 bg-amber-950/80 text-amber-200'
                    "
                  >
                    <Sparkles v-if="isProjection(item)" class="h-3.5 w-3.5" aria-hidden="true" />
                    <History v-else class="h-3.5 w-3.5" aria-hidden="true" />
                    {{ isProjection(item) ? 'Projection imaginaire' : 'Fait historique' }}
                  </span>

                  <button
                    type="button"
                    :aria-pressed="isFavorite(item.id)"
                    :aria-label="
                      isFavorite(item.id)
                        ? `Retirer ${item.title} des favoris`
                        : `Ajouter ${item.title} aux favoris`
                    "
                    class="inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    :class="
                      isFavorite(item.id)
                        ? 'border-rose-400 bg-rose-500/30 text-rose-200'
                        : 'border-white/20 bg-black/45 text-slate-200 hover:border-rose-300 hover:text-rose-200'
                    "
                    @click="toggleFavorite(item.id)"
                  >
                    <Bookmark
                      class="h-4 w-4"
                      :class="isFavorite(item.id) ? 'fill-current' : ''"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <!-- Contenu -->
              <div class="space-y-3 p-5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span
                    class="inline-flex items-center rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-200"
                  >
                    {{ categoryLabel(item.category) }}
                  </span>
                  <span v-if="isProjection(item)" class="text-[11px] font-medium text-teal-300">
                    Scénario prospectif · {{ item.year }}
                  </span>
                </div>

                <h3 class="text-lg font-bold leading-snug text-white">
                  {{ item.title }}
                </h3>

                <p class="text-sm leading-relaxed text-slate-300">
                  {{ item.description }}
                </p>

                <div class="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
                  <span class="font-semibold text-indigo-300">Impact : </span>
                  {{ item.impact }}
                </div>

                <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    @click="emit('preview', item)"
                  >
                    <Eye class="h-3.5 w-3.5" aria-hidden="true" />
                    Aperçu rapide
                  </button>

                  <RouterLink
                    :to="`/realisation/${item.id}`"
                    class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    :class="
                      isProjection(item)
                        ? 'bg-teal-600 hover:bg-teal-500'
                        : 'bg-indigo-600 hover:bg-indigo-500'
                    "
                  >
                    Voir la fiche
                    <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </li>
        </template>
      </ol>
    </div>
  </section>
</template>
