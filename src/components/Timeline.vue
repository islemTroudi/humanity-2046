<script setup>
import { computed, reactive, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Atom,
  Bookmark,
  Calendar,
  Compass,
  Eye,
  HeartPulse,
  Leaf,
  Rocket,
  RotateCcw,
  Users,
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
  viewMode: {
    type: String,
    default: 'timeline',
  },
  startYear: {
    type: Number,
    default: 2006,
  },
  endYear: {
    type: Number,
    default: 2046,
  },
})

const emit = defineEmits(['reset-filters', 'preview', 'focus-item'])

const router = useRouter()
const { isFavorite, toggleFavorite } = useFavorites()
const failedImages = reactive({})
const revealedIds = reactive({})
let revealObserver = null

const eras = [
  { id: 'era-2006', label: '2006–2015', min: 2006, max: 2015, isFuture: false },
  { id: 'era-2016', label: '2016–2026', min: 2016, max: 2026, isFuture: false },
  { id: 'era-2027', label: '2027–2036', min: 2027, max: 2036, isFuture: true },
  { id: 'era-2037', label: '2037–2046', min: 2037, max: 2046, isFuture: true },
]

const categoryConfig = {
  sciences: { label: 'Sciences et technologies', icon: Atom },
  'sciences-technologies': { label: 'Sciences et technologies', icon: Atom },
  medecine: { label: 'Médecine et santé', icon: HeartPulse },
  'medecine-sante': { label: 'Médecine et santé', icon: HeartPulse },
  environnement: { label: 'Environnement et développement durable', icon: Leaf },
  espace: { label: 'Exploration spatiale', icon: Rocket },
  'exploration-spatiale': { label: 'Exploration spatiale', icon: Rocket },
  societe: { label: 'Société, culture et éducation', icon: Users },
  'societe-culture-education': { label: 'Société, culture et éducation', icon: Users },
}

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

const windowRangeStyle = computed(() => {
  const left = ((props.startYear - 2006) / 40) * 100
  const width = Math.max(2, ((props.endYear - props.startYear) / 40) * 100)
  return {
    left: `${left}%`,
    width: `${width}%`,
  }
})

function yearPosition(year) {
  const clamped = Math.min(2046, Math.max(2006, year))
  return `${((clamped - 2006) / 40) * 100}%`
}

function categoryLabel(catId) {
  return (
    categoryConfig[catId]?.label ||
    categories.find((c) => c.id === catId)?.label ||
    catId
  )
}

function categoryIcon(catId) {
  return categoryConfig[catId]?.icon || Atom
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
  emit('focus-item', id)
  const el = document.getElementById(`milestone-${id}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function openAchievement(id) {
  router.push(`/realisation/${id}`)
}

function isProjection(item) {
  return item.type === 'projection'
}

function observeMilestones() {
  if (typeof IntersectionObserver === 'undefined') {
    props.items.forEach((item) => {
      revealedIds[item.id] = true
    })
    return
  }

  if (revealObserver) {
    revealObserver.disconnect()
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('data-milestone-id')
          if (id) revealedIds[id] = true
          revealObserver?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.08, rootMargin: '40px 0px' }
  )

  nextTick(() => {
    document.querySelectorAll('[data-milestone-id]').forEach((el) => {
      const id = el.getAttribute('data-milestone-id')
      if (id && !revealedIds[id]) {
        revealObserver?.observe(el)
      }
    })
  })
}

watch(
  () => [props.items, props.viewMode],
  () => {
    observeMilestones()
  },
  { deep: false }
)

onMounted(() => {
  observeMilestones()
})

onBeforeUnmount(() => {
  revealObserver?.disconnect()
})
</script>

<template>
  <section aria-label="Frise chronologique des réussites de 2006 à 2046" class="space-y-6">
    <!-- Ligne du temps interactive 2006–2046 -->
    <div
      v-if="items.length > 0"
      class="space-y-4 rounded-[20px] border border-[#3F73B5]/45 bg-[#0D224A]/75 p-4 backdrop-blur-md sm:p-5"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B6C8F2]">
            <Compass class="h-4 w-4 text-[#FFE15A]" aria-hidden="true" />
            <span>Ligne du temps 2006 — 2046</span>
          </div>
          <div class="mt-1 h-0.5 w-14 bg-[#FFE15A]" aria-hidden="true" />
        </div>

        <div class="flex flex-wrap gap-1.5 sm:gap-2">
          <button
            v-for="era in eraCounts"
            :key="era.id"
            type="button"
            :disabled="era.count === 0"
            class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#FFE15A] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0 sm:px-3"
            :class="
              era.isFuture
                ? 'border-dashed border-[#FF9A6D]/80 bg-[#0A1C3D]/60 text-[#FF9A6D] hover:bg-[#0A1C3D]'
                : 'border-[#9BD6FF]/60 bg-[#0A1C3D]/60 text-[#9BD6FF] hover:bg-[#0A1C3D]'
            "
            @click="jumpToItem(era.firstId)"
          >
            <span>{{ era.label }}</span>
            <span class="rounded-full bg-[#17407A] px-1.5 py-0.5 text-[10px] text-white">{{ era.count }}</span>
          </button>
        </div>
      </div>

      <!-- Rail horizontal interactif -->
      <div class="relative px-2 pb-3 pt-3">
        <div class="relative h-2 w-full rounded-full bg-[#0A1C3D] ring-1 ring-[#3F73B5]/40">
          <div
            class="absolute inset-y-0 rounded-full bg-[#2A6BBA]/80 transition-all duration-500 ease-out"
            :style="windowRangeStyle"
          />

          <div
            class="absolute -top-1.5 bottom-0 z-10 w-0.5 bg-[#FFE15A]/80"
            style="left: 50%"
            title="2026 : Passage vers les projections imaginaires"
          />

          <button
            v-for="item in items"
            :key="`radar-${item.id}`"
            type="button"
            :title="`${item.year} · ${item.title}`"
            :aria-label="`Aller à ${item.year} : ${item.title}`"
            class="group absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full p-1 transition duration-200 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
            :style="{ left: yearPosition(item.year) }"
            @click="jumpToItem(item.id)"
          >
            <span
              class="block h-3 w-3 rounded-full border-2 border-[#0A1C3D] transition sm:h-3.5 sm:w-3.5"
              :class="[
                isProjection(item) ? 'bg-[#FF9A6D]' : 'bg-[#9BD6FF]',
                activeId === item.id ? 'scale-125 ring-2 ring-[#FFE15A]' : '',
              ]"
            />
            <span
              class="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#3F73B5]/60 bg-[#0A1C3D] px-2.5 py-1 text-[11px] font-medium text-white shadow-md md:group-hover:block"
            >
              {{ item.year }} · {{ item.title }}
            </span>
          </button>
        </div>

        <div class="mt-2.5 flex items-center justify-between text-[11px] font-medium text-[#B6C8F2]">
          <span class="text-[#9BD6FF]">2006</span>
          <span class="rounded-full border border-[#FFE15A]/50 bg-[#0A1C3D] px-2.5 py-0.5 text-[10px] text-[#FFE15A]">
            2026 · Présent
          </span>
          <span class="text-[#FF9A6D]">2046</span>
        </div>
      </div>
    </div>

    <!-- État vide -->
    <div
      v-if="items.length === 0"
      class="rounded-[20px] border border-[#3F73B5]/45 bg-[#142B45] p-10 text-center sm:p-12"
      role="status"
    >
      <Calendar class="mx-auto mb-3 h-10 w-10 text-[#9BD6FF]/70" aria-hidden="true" />
      <h3 class="font-museum-title text-2xl text-white">Aucune œuvre ne correspond à cette sélection</h3>
      <p class="mx-auto mt-2 max-w-md text-sm text-[#B6C8F2]">
        Élargissez la plage d'années, changez de salle thématique ou effacez votre recherche.
      </p>
      <button
        type="button"
        class="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FFE15A] px-5 py-2.5 text-sm font-semibold text-[#0A1C3D] transition hover:bg-[#f7d43b] focus:outline-none focus:ring-2 focus:ring-white"
        @click="emit('reset-filters')"
      >
        <RotateCcw class="h-4 w-4" aria-hidden="true" />
        Réinitialiser les filtres
      </button>
    </div>

    <!-- MODE GRILLE -->
    <TransitionGroup
      v-else-if="viewMode === 'grid'"
      name="museum-card"
      tag="div"
      class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <article
        v-for="(item, idx) in items"
        :id="`milestone-${item.id}`"
        :key="`grid-${item.id}`"
        :data-milestone-id="item.id"
        role="link"
        tabindex="0"
        :aria-label="`Ouvrir la fiche de ${item.title} (${item.year})`"
        class="museum-reveal group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] border transition duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
        :class="[
          isProjection(item)
            ? 'border-dashed border-[#FF9A6D]/70 bg-[#0D224A]/85 hover:border-[#FF9A6D]'
            : 'border-[#3F73B5]/50 bg-[#123363]/85 hover:border-[#9BD6FF]',
          activeId === item.id ? 'ring-2 ring-[#FFE15A]' : '',
          revealedIds[item.id] ? 'is-visible' : '',
        ]"
        :style="{ transitionDelay: `${Math.min(idx % 6, 5) * 45}ms` }"
        @click="openAchievement(item.id)"
        @keydown.enter.self="openAchievement(item.id)"
      >
        <div class="relative h-44 w-full overflow-hidden bg-[#0A1C3D]">
          <img
            v-if="item.image && !failedImages[item.id]"
            :src="imageSrc(item.image)"
            :alt="item.title"
            loading="lazy"
            class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            @error="failedImages[item.id] = true"
          />
          <div
            v-else
            class="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B132B] p-5"
          >
            <div
              class="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full border-2 border-[#FFE15A]/40 transition duration-500 group-hover:scale-110"
              aria-hidden="true"
            />
            <div class="flex items-center justify-between pt-6">
              <component :is="categoryIcon(item.category)" class="h-7 w-7 text-[#9BD6FF]" aria-hidden="true" />
              <span class="font-museum-title text-4xl text-white/15">{{ item.year }}</span>
            </div>
            <span class="text-xs font-medium text-[#B6C8F2]">
              {{ categoryLabel(item.category) }}
            </span>
          </div>

          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142B45] via-transparent to-black/25" />

          <div class="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
            <span
              class="rounded-full px-3 py-1 text-xs font-semibold"
              :class="
                isProjection(item)
                  ? 'border border-dashed border-[#FF9A6D] bg-[#0A1C3D]/90 text-[#FF9A6D]'
                  : 'bg-[#9BD6FF] text-[#0A1C3D]'
              "
            >
              {{ item.year }} · {{ isProjection(item) ? 'Projection imaginaire' : 'Fait historique' }}
            </span>

            <button
              type="button"
              :aria-pressed="isFavorite(item.id)"
              :aria-label="isFavorite(item.id) ? `Retirer ${item.title} des favoris` : `Ajouter ${item.title} aux favoris`"
              class="inline-flex h-8 w-8 items-center justify-center rounded-full border transition focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
              :class="
                isFavorite(item.id)
                  ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
                  : 'border-white/25 bg-[#0A1C3D]/75 text-white hover:border-[#FFE15A]'
              "
              @click.stop="toggleFavorite(item.id)"
            >
              <Bookmark class="h-4 w-4" :class="isFavorite(item.id) ? 'fill-current' : ''" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div class="flex flex-1 flex-col justify-between space-y-4 p-5">
          <div class="space-y-2.5">
            <span class="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BD6FF]">
              <component :is="categoryIcon(item.category)" class="h-3.5 w-3.5" aria-hidden="true" />
              {{ categoryLabel(item.category) }}
            </span>
            <h3 class="font-museum-title text-xl leading-snug text-white transition group-hover:text-[#FFE15A]">
              {{ item.title }}
            </h3>
            <p class="line-clamp-3 text-sm leading-relaxed text-[#B6C8F2]">{{ item.description }}</p>
            <div class="rounded-2xl border border-[#3F73B5]/35 bg-[#0A1C3D]/70 px-3.5 py-2.5 text-xs text-[#F4F7FA]">
              <span class="font-semibold text-[#FFE15A]">Impact : </span>
              {{ item.impact }}
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/70 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-white"
              @click.stop="emit('preview', item)"
            >
              <Eye class="h-3.5 w-3.5" aria-hidden="true" />
              Aperçu
            </button>

            <RouterLink
              :to="`/realisation/${item.id}`"
              class="inline-flex items-center gap-1.5 rounded-full bg-[#FFE15A] px-4 py-1.5 text-xs font-semibold text-[#0A1C3D] transition hover:bg-[#f7d43b]"
              @click.stop
            >
              Voir la fiche
              <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </RouterLink>
          </div>
        </div>
      </article>
    </TransitionGroup>

    <!-- MODE FRISE CHRONOLOGIQUE -->
    <div v-else class="relative pl-6 sm:pl-7 md:pl-0">
      <div
        class="pointer-events-none absolute bottom-0 left-2.5 top-0 w-0.5 bg-[#3F73B5]/65 md:left-1/2 md:-translate-x-1/2"
        aria-hidden="true"
      />

      <TransitionGroup name="museum-card" tag="ol" class="space-y-8 sm:space-y-9">
        <li
          v-for="(item, index) in items"
          :id="`milestone-${item.id}`"
          :key="item.id"
          :data-milestone-id="item.id"
          class="museum-reveal space-y-8"
          :class="revealedIds[item.id] ? 'is-visible' : ''"
          :style="{ transitionDelay: `${Math.min(index % 5, 4) * 55}ms` }"
        >
          <!-- Séparateur historique / projection -->
          <div
            v-if="showFrontierBefore(index)"
            class="relative z-10 flex items-center justify-center py-2"
          >
            <div
              class="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-dashed border-[#FF9A6D] bg-[#0A1C3D] px-4 py-2 text-center text-xs font-semibold text-[#FF9A6D] sm:px-5"
            >
              <span v-if="sortOrder === 'asc'">
                2026 → Entrée dans les projections imaginaires (2027–2046)
              </span>
              <span v-else>
                2027 ← Retour aux faits historiques (2026–2006)
              </span>
            </div>
          </div>

          <div class="relative md:grid md:grid-cols-2 md:gap-12">
            <!-- Repère animé sur la ligne -->
            <div
              class="absolute -left-[22px] top-7 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-[#0A1C3D] transition duration-300 sm:-left-[25px] md:left-1/2 md:-translate-x-1/2"
              :class="[
                isProjection(item) ? 'border-[#FF9A6D]' : 'border-[#9BD6FF]',
                activeId === item.id ? 'scale-125 ring-4 ring-[#FFE15A]/55' : '',
              ]"
              aria-hidden="true"
            >
              <span
                class="h-2 w-2 rounded-full transition-transform duration-300"
                :class="[
                  isProjection(item) ? 'bg-[#FF9A6D]' : 'bg-[#9BD6FF]',
                  activeId === item.id ? 'animate-ping' : '',
                ]"
              />
            </div>

            <!-- Année éditoriale -->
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
                  class="font-museum-title text-3xl tracking-tight transition duration-300 sm:text-4xl md:text-5xl"
                  :class="isProjection(item) ? 'text-[#FF9A6D]' : 'text-[#9BD6FF]'"
                >
                  {{ item.year }}
                </span>
                <span class="text-xs font-medium text-[#B6C8F2]/80">
                  {{ isProjection(item) ? 'Projection imaginaire' : 'Fait historique' }}
                </span>
              </div>
            </div>

            <!-- Carte cliquable vers /realisation/ID -->
            <article
              role="link"
              tabindex="0"
              :aria-label="`Ouvrir la fiche de ${item.title} (${item.year})`"
              class="group relative cursor-pointer overflow-hidden rounded-[20px] border transition duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
              :class="[
                index % 2 === 0 ? 'md:ml-4' : 'md:order-1 md:mr-4',
                isProjection(item)
                  ? 'border-dashed border-[#FF9A6D]/75 bg-[#0D224A]/85 hover:border-[#FF9A6D]'
                  : 'border-[#3F73B5]/55 bg-[#123363]/85 hover:border-[#9BD6FF]',
                activeId === item.id ? 'ring-2 ring-[#FFE15A]' : '',
              ]"
              @click="openAchievement(item.id)"
              @keydown.enter.self="openAchievement(item.id)"
            >
              <div class="relative h-44 w-full overflow-hidden bg-[#0B132B]">
                <img
                  v-if="item.image && !failedImages[item.id]"
                  :src="imageSrc(item.image)"
                  :alt="item.title"
                  loading="lazy"
                  class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  @error="failedImages[item.id] = true"
                />
                <div
                  v-else
                  class="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B132B] p-5"
                >
                  <div
                    class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-2 border-[#FFE15A]/45 transition duration-500 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <div class="flex items-center justify-between pt-6">
                    <component
                      :is="categoryIcon(item.category)"
                      class="h-8 w-8 text-[#9BD6FF]"
                      aria-hidden="true"
                    />
                    <span class="font-museum-title text-5xl text-white/15">
                      {{ item.year }}
                    </span>
                  </div>
                  <span class="text-xs font-medium text-[#B6C8F2]">
                    {{ categoryLabel(item.category) }}
                  </span>
                </div>

                <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142B45]/95 via-transparent to-black/25" />

                <div class="absolute left-3.5 right-3.5 top-3.5 flex items-start justify-between gap-2">
                  <span
                    class="rounded-full px-3 py-1 text-xs font-semibold"
                    :class="
                      isProjection(item)
                        ? 'border border-dashed border-[#FF9A6D] bg-[#0A1C3D]/90 text-[#FF9A6D]'
                        : 'bg-[#9BD6FF] text-[#0A1C3D]'
                    "
                  >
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
                    class="inline-flex h-8 w-8 items-center justify-center rounded-full border transition focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
                    :class="
                      isFavorite(item.id)
                        ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
                        : 'border-white/25 bg-[#0A1C3D]/75 text-white hover:border-[#FFE15A]'
                    "
                    @click.stop="toggleFavorite(item.id)"
                  >
                    <Bookmark
                      class="h-4 w-4"
                      :class="isFavorite(item.id) ? 'fill-current' : ''"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div class="space-y-3.5 p-5 sm:p-6">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BD6FF]">
                    <component
                      :is="categoryIcon(item.category)"
                      class="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    {{ categoryLabel(item.category) }}
                  </span>
                  <span v-if="isProjection(item)" class="text-[11px] font-medium text-[#FF9A6D]">
                    Scénario prospectif · {{ item.year }}
                  </span>
                </div>

                <h3 class="font-museum-title text-xl leading-snug text-white transition group-hover:text-[#FFE15A] sm:text-2xl">
                  {{ item.title }}
                </h3>

                <p class="text-sm leading-relaxed text-[#F4F7FA]/90">
                  {{ item.description }}
                </p>

                <div class="rounded-2xl border border-[#3F73B5]/35 bg-[#0A1C3D]/75 px-4 py-3 text-xs leading-relaxed text-[#B6C8F2]">
                  <span class="font-semibold text-[#FFE15A]">Impact sur l'Humanité : </span>
                  {{ item.impact }}
                </div>

                <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/70 px-4 py-2 text-xs font-medium text-white transition hover:border-white focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
                    @click.stop="emit('preview', item)"
                  >
                    <Eye class="h-3.5 w-3.5" aria-hidden="true" />
                    Aperçu rapide
                  </button>

                  <RouterLink
                    :to="`/realisation/${item.id}`"
                    class="inline-flex items-center gap-1.5 rounded-full bg-[#FFE15A] px-4 py-2 text-xs font-semibold text-[#0A1C3D] transition hover:bg-[#f7d43b] focus:outline-none focus:ring-2 focus:ring-white"
                    @click.stop
                  >
                    Voir la fiche
                    <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </RouterLink>
                </div>
              </div>
            </article>
          </div>
        </li>
      </TransitionGroup>
    </div>
  </section>
</template>

<style scoped>
.museum-reveal {
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.museum-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.museum-card-enter-active,
.museum-card-leave-active {
  transition: all 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}

.museum-card-enter-from,
.museum-card-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

.museum-card-move {
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .museum-reveal,
  .museum-card-enter-active,
  .museum-card-leave-active,
  .museum-card-move {
    transition: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>
