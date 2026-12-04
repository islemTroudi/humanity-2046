<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight, Menu, Sparkles, X } from 'lucide-vue-next'

const route = useRoute()
const appRoot = ref(null)
const menuOpen = ref(false)
let pointerFrame = 0
let pointerX = 0
let pointerY = 0
const navigation = [
  { label: 'Salles', to: '/salles' },
  { label: 'Galerie', to: '/galerie' },
]

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

function updatePointer(event) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

  pointerX = event.clientX
  pointerY = event.clientY
  if (pointerFrame) return

  pointerFrame = requestAnimationFrame(() => {
    appRoot.value?.style.setProperty('--pointer-x', `${pointerX}px`)
    appRoot.value?.style.setProperty('--pointer-y', `${pointerY}px`)
    pointerFrame = 0
  })
}

onBeforeUnmount(() => {
  if (pointerFrame) cancelAnimationFrame(pointerFrame)
})
</script>

<template>
  <a
    href="#main-content"
    class="sr-only z-[60] rounded-full bg-halo px-5 py-3 font-semibold text-nuit focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
  >
    Aller au contenu
  </a>

  <div
    ref="appRoot"
    class="app-shell isolate flex min-h-screen flex-col bg-nuit text-white"
    @pointermove="updatePointer"
  >
    <div class="ambient-background" aria-hidden="true" />
    <div class="pointer-glow" aria-hidden="true" />

    <header class="sticky top-0 z-50 border-b border-lumiere/60 bg-nuit/90 backdrop-blur-xl">
      <nav class="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Navigation principale">
        <div class="flex min-h-[76px] items-center justify-between gap-4">
          <RouterLink
            to="/"
            class="group inline-flex min-w-0 items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
            aria-label="HUMANITY 2046, accueil"
          >
            <span class="grid size-11 shrink-0 place-items-center rounded-full border border-halo/70 text-halo shadow-[0_0_16px_rgba(255,225,90,0.16)] transition group-hover:rotate-12 group-hover:shadow-[0_0_22px_rgba(255,225,90,0.35)]">
              <Sparkles :size="21" aria-hidden="true" />
            </span>
            <span class="min-w-0 leading-none">
              <span class="block font-titre text-lg tracking-wide text-white sm:text-xl">HUMANITY 2046</span>
              <span class="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-texte2 sm:block">
                Le Musée du Futur
              </span>
            </span>
          </RouterLink>

          <div class="hidden items-center gap-1 md:flex">
            <RouterLink
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              class="rounded-full border border-transparent px-4 py-2.5 text-sm font-semibold text-texte2 transition duration-200 hover:border-lumiere/70 hover:bg-marbre/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
              active-class="!border-lumiere !bg-marbre !text-halo"
            >
              {{ item.label }}
            </RouterLink>
            <RouterLink
              to="/salles"
              class="ml-3 inline-flex items-center gap-2 rounded-full bg-halo px-5 py-2.5 text-sm font-semibold text-nuit transition duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-nuit"
            >
              Explorer
              <ArrowRight :size="16" aria-hidden="true" />
            </RouterLink>
          </div>

          <button
            type="button"
            class="grid size-11 shrink-0 place-items-center rounded-full border border-lumiere text-white transition hover:border-halo hover:text-halo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo md:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mobile-navigation"
            :aria-label="menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
            @click="menuOpen = !menuOpen"
          >
            <X v-if="menuOpen" :size="20" aria-hidden="true" />
            <Menu v-else :size="20" aria-hidden="true" />
          </button>
        </div>

        <Transition name="menu">
          <div
            v-if="menuOpen"
            id="mobile-navigation"
            class="grid gap-2 overflow-hidden border-t border-lumiere/50 py-4 md:hidden"
          >
            <RouterLink
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              class="rounded-2xl border border-transparent px-4 py-3 font-semibold text-texte2 transition hover:border-lumiere hover:bg-marbre hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
              active-class="!border-lumiere !bg-marbre !text-halo"
            >
              {{ item.label }}
            </RouterLink>
            <RouterLink
              to="/salles"
              class="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-halo px-5 py-3 font-semibold text-nuit transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Explorer les salles
              <ArrowRight :size="16" aria-hidden="true" />
            </RouterLink>
          </div>
        </Transition>
      </nav>
    </header>

    <main id="main-content" class="relative z-10 flex-1 scroll-mt-24">
      <RouterView v-slot="{ Component, route: currentRoute }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="currentRoute.fullPath" />
        </Transition>
      </RouterView>
    </main>

    <footer class="relative z-10 border-t border-lumiere/50 bg-nuit/90 px-4 py-6 backdrop-blur sm:px-6">
      <div class="mx-auto flex max-w-7xl flex-col gap-2 text-sm text-texte2 sm:flex-row sm:items-center sm:justify-between">
        <p class="font-titre text-base text-white">HUMANITY 2046</p>
        <p>Un regard sur les réussites d’hier et les possibles de demain.</p>
        <p class="text-xs">Des réalisations humaines, d’hier et de demain.</p>
      </div>
    </footer>
  </div>
</template>