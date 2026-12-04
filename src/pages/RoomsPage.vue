<script setup>
import { ArrowRight, Atom, BookOpen, HeartPulse, Leaf, Rocket } from 'lucide-vue-next'
import { getByCategory, getCategories } from '../composables/useAchievements.js'

const categories = getCategories()
const icons = { Atom, HeartPulse, Leaf, Rocket, BookOpen }

function achievementCount(slug) {
  return getByCategory(slug).length
}
</script>

<template>
  <section class="px-4 py-12 text-white sm:px-6 lg:py-16">
    <div class="mx-auto max-w-7xl">
      <header class="mb-10 max-w-2xl">
        <p class="mb-3 text-sm font-semibold uppercase tracking-widest text-halo">HUMANITY 2046</p>
        <h1 class="font-titre text-4xl leading-tight sm:text-5xl">Cinq salles à explorer</h1>
        <p class="mt-4 text-base leading-relaxed text-texte2">
          Parcourez les grandes réussites de l’Humanité, des faits historiques aux projections imaginaires.
        </p>
      </header>

      <div class="stagger-grid grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <RouterLink
          v-for="category in categories"
          :key="category.slug"
          :to="`/salles/${category.slug}`"
          :style="{ '--card-index': category.room - 1 }"
          class="group rounded-[20px] border border-lumiere bg-marbre p-6 transition duration-200 hover:-translate-y-1 hover:ring-2 hover:ring-halo hover:shadow-[0_0_22px_rgba(255,225,90,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo focus-visible:ring-offset-2 focus-visible:ring-offset-nuit"
        >
          <div class="mb-5 flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-widest text-halo">
              Salle {{ category.room }}
            </span>
            <span class="rounded-full border border-halo/70 p-3 text-halo shadow-[0_0_14px_rgba(255,225,90,0.18)]">
              <component :is="icons[category.icon]" :size="24" aria-hidden="true" />
            </span>
          </div>
          <h2 class="font-titre text-2xl leading-snug">{{ category.name }}</h2>
          <p class="mt-3 min-h-12 leading-relaxed text-texte2">{{ category.description }}</p>
          <div class="mt-6 flex items-center justify-between border-t border-lumiere/70 pt-4">
            <span class="text-sm text-texte2">
              {{ achievementCount(category.slug) }}
              {{ achievementCount(category.slug) === 1 ? 'réussite' : 'réussites' }}
            </span>
            <ArrowRight
              :size="20"
              class="text-halo transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>