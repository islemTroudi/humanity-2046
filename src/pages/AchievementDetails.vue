<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Info,
  Layers,
} from 'lucide-vue-next'
import { getAll, categories } from '../data'
import { useFavorites } from '../composables/useFavorites'

const props = defineProps({
  id: {
    type: String,
    default: '',
  },
})

const route = useRoute()
const { isFavorite, toggleFavorite } = useFavorites()
const imageFailed = ref(false)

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

const currentId = computed(() => String(props.id || route.params.id || ''))
const allItems = computed(() => getAll())

const achievement = computed(() =>
  allItems.value.find((item) => String(item.id) === currentId.value) || null
)

const categoryName = computed(() => {
  const cat = achievement.value?.category
  if (!cat) return ''
  return categoryLabels[cat] || categories.find((c) => c.id === cat)?.label || cat
})

const neighbors = computed(() => {
  if (!achievement.value) return { prev: null, next: null }
  const idx = allItems.value.findIndex((item) => String(item.id) === currentId.value)
  return {
    prev: idx > 0 ? allItems.value[idx - 1] : null,
    next: idx >= 0 && idx < allItems.value.length - 1 ? allItems.value[idx + 1] : null,
  }
})

function imageSrc(imagePath) {
  if (!imagePath) return ''
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${imagePath.replace(/^\/+/, '')}`
}

watch(currentId, () => {
  imageFailed.value = false
})
</script>

<template>
  <div class="museum-shell museum-atmosphere -m-4 min-h-[calc(100vh-3.5rem)] w-[calc(100%+2rem)] overflow-x-hidden text-white">
    <div class="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-8">
      <!-- Barre d'actions -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <RouterLink
          to="/chronologie"
          class="inline-flex items-center gap-2 rounded-full border border-[#3F73B5]/70 bg-[#0D224A]/80 px-4 py-2 text-sm font-medium text-white transition hover:border-[#FFE15A] hover:text-[#FFE15A]"
        >
          <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          Retour à la chronologie
        </RouterLink>

        <button
          v-if="achievement"
          type="button"
          :aria-pressed="isFavorite(achievement.id)"
          class="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition"
          :class="
            isFavorite(achievement.id)
              ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
              : 'border-[#3F73B5]/70 bg-[#0D224A]/80 text-white hover:border-[#FFE15A]'
          "
          @click="toggleFavorite(achievement.id)"
        >
          <Bookmark
            class="h-4 w-4"
            :class="isFavorite(achievement.id) ? 'fill-current' : ''"
            aria-hidden="true"
          />
          {{ isFavorite(achievement.id) ? 'Enregistrée en favoris' : 'Ajouter aux favoris' }}
        </button>
      </div>

      <!-- Fiche détaillée -->
      <article
        v-if="achievement"
        class="overflow-hidden rounded-[20px] border bg-[#0D224A]/85 backdrop-blur-md"
        :class="
          achievement.type === 'projection'
            ? 'border-dashed border-[#FF9A6D]/75'
            : 'border-[#3F73B5]/55'
        "
      >
        <div class="relative aspect-[16/9] max-h-[26rem] w-full overflow-hidden bg-[#071530]">
          <img
            v-if="achievement.image && !imageFailed"
            :src="imageSrc(achievement.image)"
            :alt="achievement.title"
            class="h-full w-full object-cover"
            @error="imageFailed = true"
          />
          <div
            v-else
            class="relative flex h-full w-full items-end overflow-hidden bg-[#071530] p-8"
          >
            <div
              class="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border-2 border-[#FFE15A]/55"
              aria-hidden="true"
            />
            <span class="font-museum-title text-6xl text-white/20">{{ achievement.year }}</span>
          </div>

          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D224A] via-transparent to-black/25" />

          <div class="absolute bottom-5 left-6 right-6 flex flex-wrap items-center gap-2.5">
            <span
              class="rounded-full px-3.5 py-1 text-xs font-semibold"
              :class="
                achievement.type === 'projection'
                  ? 'border border-dashed border-[#FF9A6D] bg-[#0A1C3D]/95 text-[#FF9A6D]'
                  : 'bg-[#9BD6FF] text-[#0A1C3D]'
              "
            >
              {{ achievement.year }} ·
              {{ achievement.type === 'projection' ? 'Projection imaginaire' : 'Fait historique' }}
            </span>

            <span
              class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/60 bg-[#0A1C3D]/85 px-3.5 py-1 text-xs font-medium text-[#B6C8F2]"
            >
              <Layers class="h-3.5 w-3.5 text-[#FFE15A]" aria-hidden="true" />
              {{ categoryName }}
            </span>
          </div>
        </div>

        <div class="space-y-6 p-6 sm:p-9">
          <div
            v-if="achievement.type === 'projection'"
            class="flex items-start gap-3 rounded-[16px] border border-dashed border-[#FF9A6D]/75 bg-[#071530]/75 p-4 text-xs leading-relaxed text-[#F4F7FA] sm:text-sm"
            role="note"
          >
            <Info class="mt-0.5 h-5 w-5 shrink-0 text-[#FF9A6D]" aria-hidden="true" />
            <p>
              <strong class="font-semibold text-[#FF9A6D]">Scénario prospectif imaginaire :</strong>
              cette réalisation (2027–2046) est une projection d'anticipation et non un fait
              historique avéré.
            </p>
          </div>

          <div class="space-y-2">
            <h1 class="font-museum-title text-3xl leading-tight text-white sm:text-5xl">
              {{ achievement.title }}
            </h1>
            <div class="h-0.5 w-20 bg-[#FFE15A]" aria-hidden="true" />
          </div>

          <section class="space-y-2">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-[#9BD6FF]">
              Description de la réussite
            </h2>
            <p class="text-base leading-relaxed text-[#F4F7FA]/90">
              {{ achievement.description }}
            </p>
          </section>

          <section class="rounded-[16px] border border-[#3F73B5]/45 bg-[#071530]/80 p-5">
            <h2 class="mb-2 text-xs font-semibold uppercase tracking-wider text-[#FFE15A]">
              Impact sur l'Humanité
            </h2>
            <p class="text-base leading-relaxed text-white">
              {{ achievement.impact }}
            </p>
          </section>

          <!-- Navigation chronologique entre fiches -->
          <nav
            aria-label="Navigation entre réalisations"
            class="grid gap-3 border-t border-[#3F73B5]/35 pt-6 sm:grid-cols-2"
          >
            <RouterLink
              v-if="neighbors.prev"
              :to="`/realisation/${neighbors.prev.id}`"
              class="flex items-center gap-3 rounded-[16px] border border-[#3F73B5]/45 bg-[#071530]/75 p-4 text-left transition hover:border-[#9BD6FF]"
            >
              <ArrowLeft class="h-4 w-4 shrink-0 text-[#9BD6FF]" aria-hidden="true" />
              <div class="min-w-0">
                <p class="text-xs text-[#B6C8F2]">Précédent ({{ neighbors.prev.year }})</p>
                <p class="truncate text-sm font-semibold text-white">{{ neighbors.prev.title }}</p>
              </div>
            </RouterLink>
            <div v-else />

            <RouterLink
              v-if="neighbors.next"
              :to="`/realisation/${neighbors.next.id}`"
              class="flex items-center justify-end gap-3 rounded-[16px] border border-[#3F73B5]/45 bg-[#071530]/75 p-4 text-right transition hover:border-[#FFE15A]"
            >
              <div class="min-w-0">
                <p class="text-xs text-[#B6C8F2]">Suivant ({{ neighbors.next.year }})</p>
                <p class="truncate text-sm font-semibold text-white">{{ neighbors.next.title }}</p>
              </div>
              <ArrowRight class="h-4 w-4 shrink-0 text-[#FFE15A]" aria-hidden="true" />
            </RouterLink>
          </nav>
        </div>
      </article>

      <!-- Introuvable -->
      <div
        v-else
        class="rounded-[20px] border border-[#3F73B5]/45 bg-[#0D224A]/85 p-10 text-center"
      >
        <h1 class="font-museum-title text-3xl text-white">Réalisation introuvable</h1>
        <p class="mt-2 text-sm text-[#B6C8F2]">
          Aucune réalisation ne correspond à l'identifiant « {{ currentId }} ».
        </p>
        <RouterLink
          to="/chronologie"
          class="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFE15A] px-5 py-2.5 text-sm font-semibold text-[#0A1C3D] hover:bg-[#f7d43b]"
        >
          Retourner à la chronologie
        </RouterLink>
      </div>
    </div>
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
    radial-gradient(1000px 520px at 78% -5%, rgba(42, 107, 186, 0.34), transparent 65%),
    radial-gradient(750px 460px at 15% 15%, rgba(23, 64, 122, 0.36), transparent 65%),
    linear-gradient(180deg, #071530 0%, #0a1c3d 55%, #061128 100%);
}

.font-museum-title {
  font-family: 'Abril Fatface', Georgia, 'Times New Roman', serif;
  font-weight: 400;
}
</style>
