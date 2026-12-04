<script setup>
import { computed } from 'vue'
import { categories, getById, getAll } from '../data'

const props = defineProps({ id: String })

const achievement = computed(() => getById(props.id))
const related = computed(() =>
  achievement.value
    ? getAll().filter((a) => a.category === achievement.value.category && a.id !== achievement.value.id).slice(0, 3)
    : [],
)
const categoryLabel = computed(() =>
  categories.find((c) => c.id === achievement.value?.category)?.label || '',
)
</script>

<template>
  <div v-if="achievement" class="max-w-3xl space-y-8">
    <RouterLink to="/galerie" class="text-sm text-sky-400 hover:underline focus-visible:outline-2 focus-visible:outline-sky-400 rounded">
      ← Retour à la galerie
    </RouterLink>

    <header class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-8">
      <p class="text-sm text-slate-400">{{ achievement.year }} · {{ categoryLabel }} · {{ achievement.type === 'projection' ? 'Projection' : 'Fait historique' }}</p>
      <h1 class="mt-2 text-3xl font-bold">{{ achievement.title }}</h1>
      <p class="mt-4 text-slate-300">{{ achievement.description }}</p>
      <div class="mt-6 rounded-xl border border-slate-700 bg-slate-950 p-4">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-slate-400">Impact</h2>
        <p class="mt-1 text-slate-300">{{ achievement.impact }}</p>
      </div>
    </header>

    <section v-if="related.length" aria-labelledby="related">
      <h2 id="related" class="text-xl font-semibold">Dans la même salle</h2>
      <ul class="mt-3 space-y-2">
        <li v-for="a in related" :key="a.id">
          <RouterLink
            :to="`/realisation/${a.id}`"
            class="block rounded-lg border border-slate-800 px-4 py-3 hover:border-sky-600 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <span class="font-medium">{{ a.title }}</span>
            <span class="ml-2 text-xs text-slate-500">{{ a.year }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>

  <div v-else class="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center">
    <h1 class="text-2xl font-bold">Réalisation introuvable</h1>
    <p class="mt-2 text-slate-400">Cette page n'existe pas ou a été déplacée.</p>
    <RouterLink to="/galerie" class="mt-4 inline-block text-sky-400 hover:underline">Voir la galerie</RouterLink>
  </div>
</template>
