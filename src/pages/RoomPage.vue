<script setup>
import { computed } from 'vue'
import { ArrowLeft, Radio, Users } from 'lucide-vue-next'
import { getByCategory, getCategories } from '../composables/useAchievements.js'
import { useSignaling } from '../composables/useSignaling.js'
import AchievementCard from '../components/AchievementCard.vue'

const props = defineProps({
  slug: {
    type: String,
    required: true,
  },
})

const category = computed(() => getCategories().find((item) => item.slug === props.slug))
const achievements = computed(() => (category.value ? getByCategory(props.slug) : []))

// Présence P2P : topic = slug de la salle, signalisation via /signal.
const { connected, peers } = useSignaling(`salle-${props.slug}`)
</script>

<template>
  <section class="px-4 py-12 text-white sm:px-6 lg:py-16">
    <div class="mx-auto max-w-7xl">
      <template v-if="category">
        <header class="mb-10 max-w-3xl">
          <RouterLink
            to="/salles"
            class="mb-7 inline-flex items-center gap-2 rounded-full border border-lumiere px-4 py-2 text-sm font-semibold text-texte2 transition hover:border-halo hover:text-halo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
          >
            <ArrowLeft :size="16" aria-hidden="true" />
            Toutes les salles
          </RouterLink>
          <p class="mb-3 text-xs font-semibold uppercase tracking-widest text-halo">
            Salle {{ category.room }}
          </p>
          <h1 class="font-titre text-4xl leading-tight sm:text-5xl">{{ category.name }}</h1>
          <p class="mt-4 leading-relaxed text-texte2">{{ category.description }}</p>

          <!-- Présence P2P dans la salle -->
          <div class="mt-6 flex items-center gap-3 rounded-[16px] border border-lumiere bg-marbre px-4 py-3">
            <span
              class="flex h-9 w-9 items-center justify-center rounded-full border p-2"
              :class="connected ? 'border-halo text-halo' : 'border-lumiere text-texte2'"
              aria-hidden="true"
            >
              <Radio :size="16" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="flex items-center gap-1.5 text-sm font-semibold">
                <Users :size="14" class="text-halo" aria-hidden="true" />
                {{ peers.length + 1 }}
                {{ peers.length === 0 ? 'visiteur' : 'visiteurs' }} dans cette salle
              </p>
              <p class="truncate text-xs text-texte2">
                <template v-if="peers.length">
                  {{ peers.map((p) => p.name).join(', ') }}
                </template>
                <template v-else>Vous êtes le seul pour le moment.</template>
              </p>
            </div>
            <span
              class="rounded-full px-2.5 py-1 text-[11px] font-semibold"
              :class="connected ? 'bg-halo/15 text-halo' : 'bg-lumiere/40 text-texte2'"
            >
              {{ connected ? 'P2P en ligne' : 'Hors ligne' }}
            </span>
          </div>
        </header>

        <div class="stagger-grid grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          <AchievementCard
            v-for="(achievement, index) in achievements"
            :key="achievement.id"
            :style="{ '--card-index': index % 5 }"
            :achievement="achievement"
          />
        </div>
      </template>

      <div v-else class="max-w-2xl rounded-[20px] border border-lumiere bg-marbre p-8">
        <h1 class="font-titre text-3xl">Salle introuvable</h1>
        <p class="mt-3 text-texte2">
          Cette salle n’existe pas ou son adresse est incorrecte.
        </p>
        <RouterLink
          to="/salles"
          class="mt-6 inline-flex rounded-full border border-lumiere px-5 py-3 font-semibold text-white transition hover:border-halo hover:text-halo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo"
        >
          Retour aux salles
        </RouterLink>
      </div>
    </div>
  </section>
</template>
