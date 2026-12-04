<script setup>
import {
  ArrowRight,
  Atom,
  ChevronRight,
  HeartPulse,
  Landmark,
  Leaf,
  Rocket,
  Users,
} from 'lucide-vue-next'
import { getAll } from '../data'

const rooms = [
  {
    id: 'sciences-technologies',
    title: 'Sciences et technologies',
    icon: Atom,
    tint: 'from-indigo-900/50 via-[#0D224A]/80 to-[#0A1C3D]/90',
  },
  {
    id: 'medecine-sante',
    title: 'Médecine et santé',
    icon: HeartPulse,
    tint: 'from-sky-900/50 via-[#0D224A]/80 to-[#0A1C3D]/90',
  },
  {
    id: 'environnement',
    title: 'Environnement et durable',
    icon: Leaf,
    tint: 'from-teal-900/50 via-[#0D224A]/80 to-[#0A1C3D]/90',
  },
  {
    id: 'exploration-spatiale',
    title: 'Exploration spatiale',
    icon: Rocket,
    tint: 'from-blue-900/50 via-[#0D224A]/80 to-[#0A1C3D]/90',
  },
  {
    id: 'societe-culture-education',
    title: 'Société, culture et éducation',
    icon: Users,
    tint: 'from-slate-800/60 via-[#0D224A]/80 to-[#0A1C3D]/90',
  },
]

const totalWorks = getAll().length
</script>

<template>
  <div class="museum-shell home-atmosphere -m-4 flex min-h-[calc(100vh-4rem)] w-[calc(100%+2rem)] flex-col justify-between overflow-x-hidden text-white">
    <div class="w-full space-y-12 px-4 pb-10 pt-10 sm:px-8 lg:px-12 lg:pt-14">
      <!-- Hero « Bienvenue en 2046 » -->
      <section class="max-w-xl space-y-5">
        <div class="space-y-1.5">
          <p class="text-sm font-medium tracking-wide text-[#B6C8F2]">
            Musée virtuel du futur · {{ totalWorks }} réalisations
          </p>
          <div class="h-0.5 w-16 bg-[#FFE15A]" aria-hidden="true" />
        </div>

        <h1 class="font-museum-title text-5xl leading-[1.02] text-white sm:text-7xl">
          Bienvenue en
          <span class="block text-[#FFE15A]">2046</span>
        </h1>

        <p class="max-w-md text-base leading-relaxed text-[#F4F7FA]/90">
          Explorez les grandes réussites de l'Humanité de 2006 à 2046 à travers un musée
          interactif et immersif.
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <RouterLink
            to="/chronologie"
            class="inline-flex items-center gap-2 rounded-full bg-[#FFE15A] px-6 py-3 text-sm font-semibold text-[#0A1C3D] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#f7d43b]"
          >
            Commencer la visite
            <ChevronRight class="h-4 w-4" aria-hidden="true" />
          </RouterLink>

          <RouterLink
            to="/galerie"
            class="inline-flex items-center gap-2 rounded-full border border-[#3F73B5]/70 bg-[#0A1C3D]/70 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:border-[#FFE15A] hover:text-[#FFE15A]"
          >
            Explorer la galerie
          </RouterLink>
        </div>
      </section>

      <!-- Cinq salles à explorer -->
      <section aria-label="Cinq salles à explorer" class="space-y-5 pt-2">
        <div class="space-y-1.5">
          <h2 class="font-museum-title text-2xl text-white sm:text-3xl">
            Cinq salles à explorer
          </h2>
          <div class="h-0.5 w-20 bg-[#FFE15A]" aria-hidden="true" />
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <RouterLink
            v-for="room in rooms"
            :key="room.id"
            :to="{ path: '/chronologie', query: { category: room.id } }"
            class="group relative flex min-h-[9.5rem] flex-col justify-between overflow-hidden rounded-[18px] border border-[#3F73B5]/55 bg-gradient-to-br p-5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#FFE15A]/80"
            :class="room.tint"
          >
            <component
              :is="room.icon"
              class="h-8 w-8 text-white/90 transition duration-300 group-hover:scale-110 group-hover:text-[#FFE15A]"
              aria-hidden="true"
            />

            <div class="flex items-end justify-between gap-2 pt-4">
              <h3 class="text-sm font-semibold leading-snug text-white sm:text-base">
                {{ room.title }}
              </h3>
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFE15A] text-[#0A1C3D] transition group-hover:translate-x-0.5"
              >
                <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </RouterLink>
        </div>
      </section>

      <!-- Aperçu Chronologie 2006 – 2046 -->
      <section aria-label="Aperçu de la chronologie 2006 à 2046" class="space-y-4">
        <div class="space-y-1.5">
          <h2 class="font-museum-title text-2xl text-white sm:text-3xl">
            Chronologie 2006 – 2046
          </h2>
          <div class="h-0.5 w-20 bg-[#FFE15A]" aria-hidden="true" />
        </div>

        <div class="relative flex flex-col items-stretch gap-4 py-2 sm:flex-row sm:items-center">
          <RouterLink
            to="/chronologie"
            class="inline-flex items-center justify-center rounded-full bg-[#9BD6FF] px-6 py-2.5 text-center text-xs font-semibold text-[#0A1C3D] transition hover:brightness-105 sm:text-sm"
          >
            2006 – 2026 : Faits historiques
          </RouterLink>

          <div class="hidden flex-1 items-center sm:flex" aria-hidden="true">
            <div class="h-px flex-1 bg-white/60" />
            <div class="h-3.5 w-3.5 rounded-full bg-[#FFE15A] shadow-[0_0_12px_rgba(255,225,90,0.9)]" />
            <div class="h-0 flex-1 border-t border-dashed border-[#FFE15A]/70" />
          </div>

          <RouterLink
            to="/chronologie"
            class="inline-flex items-center justify-center rounded-full border border-dashed border-[#FF9A6D] bg-[#0A1C3D]/70 px-6 py-2.5 text-center text-xs font-semibold text-[#FF9A6D] transition hover:bg-[#FF9A6D] hover:text-[#0A1C3D] sm:text-sm"
          >
            2027 – 2046 : Projections imaginaires
          </RouterLink>

          <div class="hidden w-12 border-t border-dashed border-[#FFE15A]/60 lg:block" aria-hidden="true" />
        </div>
      </section>
    </div>

    <!-- Pied de page fidèle à la maquette -->
    <footer class="border-t border-[#3F73B5]/35 bg-[#06122A]/85 px-4 py-4 backdrop-blur-md sm:px-8 lg:px-12">
      <div class="flex flex-col items-center justify-between gap-2 text-xs text-[#B6C8F2] sm:flex-row">
        <div class="flex items-center gap-2">
          <Landmark class="h-4 w-4 text-[#FFE15A]" aria-hidden="true" />
          <span class="font-semibold text-white">HUMANITY <span class="text-[#FFE15A]">2046</span></span>
          <span class="text-[#3F73B5]">|</span>
          <span>Le Musée du Futur</span>
        </div>

        <div class="flex items-center gap-3">
          <span class="italic">Découvrir • Explorer • Imaginer</span>
          <span class="text-[#3F73B5]">|</span>
          <span>© 2046 Humanity 2046</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.home-atmosphere {
  background-color: #06122a;
  background-image:
    linear-gradient(90deg, rgba(6, 18, 42, 0.88) 0%, rgba(10, 28, 61, 0.55) 55%, rgba(6, 18, 42, 0.4) 100%),
    url('/images/museum-statue-bg.jpg');
  background-size: cover;
  background-position: center top;
  background-attachment: fixed;
}
</style>
