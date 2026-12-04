<script setup>
import { ArrowRight, Atom, BookOpen, HeartPulse, Leaf, Rocket } from 'lucide-vue-next'
import { getByCategory, getCategories } from '../composables/useAchievements.js'

const categories = getCategories()
const icons = { Atom, HeartPulse, Leaf, Rocket, BookOpen }
</script>

<template>
  <section class="text-white">
    <div class="mx-auto flex min-h-[70vh] max-w-7xl items-center px-4 py-16 sm:px-6 lg:py-20">
      <div class="max-w-xl animate-[rise-in_600ms_ease-out_both]">
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-halo">
          Musée virtuel du futur
        </p>
        <h1 class="font-titre text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
          Bienvenue en
          <span class="block text-halo">2046</span>
        </h1>
        <p class="mt-5 max-w-lg text-lg leading-relaxed text-white/90">
          Explorez les grandes réussites de l’Humanité, des faits marquants de 2006 à 2026
          jusqu’aux projections imaginaires de demain.
        </p>
        <RouterLink
          to="/salles"
          class="mt-7 inline-flex items-center gap-3 rounded-full bg-halo px-6 py-3.5 font-semibold text-nuit shadow-[0_8px_28px_rgba(255,225,90,0.18)] transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_34px_rgba(255,225,90,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-nuit"
        >
          Commencer la visite
          <ArrowRight :size="18" aria-hidden="true" />
        </RouterLink>
      </div>
    </div>

    <div class="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
      <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-widest text-halo">À découvrir</p>
          <h2 class="mt-1 font-titre text-3xl sm:text-4xl">Cinq salles à explorer</h2>
        </div>
        <RouterLink
          to="/salles"
          class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-texte2 transition hover:text-halo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
        >
          Toutes les salles
          <ArrowRight :size="16" aria-hidden="true" />
        </RouterLink>
      </div>

      <div class="stagger-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <RouterLink
          v-for="category in categories"
          :key="category.slug"
          :to="`/salles/${category.slug}`"
          :style="{ '--card-index': category.room - 1 }"
          class="group rounded-[20px] border border-lumiere/80 bg-marbre/85 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.18)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:border-halo hover:shadow-[0_0_24px_rgba(255,225,90,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
        >
          <div class="mb-4 flex items-center justify-between gap-3">
            <span class="text-[10px] font-semibold uppercase tracking-widest text-halo">
              Salle {{ category.room }}
            </span>
            <span class="grid size-10 shrink-0 place-items-center rounded-full border border-halo/60 text-halo shadow-[0_0_14px_rgba(255,225,90,0.12)] transition group-hover:bg-halo group-hover:text-nuit">
              <component :is="icons[category.icon]" :size="19" aria-hidden="true" />
            </span>
          </div>
          <h3 class="font-titre text-lg leading-snug text-white">{{ category.name }}</h3>
          <p class="mt-2 text-xs leading-relaxed text-texte2">
            {{ getByCategory(category.slug).length }} réalisations à découvrir
          </p>
          <ArrowRight
            :size="17"
            class="mt-4 text-halo transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </RouterLink>
      </div>
    </div>

  </section>
</template>