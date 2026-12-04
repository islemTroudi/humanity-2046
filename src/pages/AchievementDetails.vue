<script setup>
import { computed, ref, watch } from 'vue'
import { ImageOff } from 'lucide-vue-next'
import { getById, getCategories } from '../composables/useAchievements.js'

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
})

const achievement = computed(() => getById(props.id))
const categoryName = computed(() =>
  getCategories().find((category) => category.slug === achievement.value?.category)?.name,
)
const imageFailed = ref(false)

watch(
  () => achievement.value?.image,
  () => {
    imageFailed.value = false
  },
)
</script>

<template>
  <section class="px-4 py-10 text-white sm:px-6 lg:py-16">
    <div class="mx-auto max-w-5xl">
      <article
        v-if="achievement"
        class="overflow-hidden rounded-[20px] border border-lumiere bg-marbre"
      >
        <div class="aspect-[16/9] max-h-[34rem] overflow-hidden bg-nuit">
          <img
            v-if="achievement.image && !imageFailed"
            :src="achievement.image"
            :alt="`Illustration : ${achievement.title}`"
            class="h-full w-full object-cover"
            @error="imageFailed = true"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center text-texte2"
            role="img"
            :aria-label="`Illustration indisponible : ${achievement.title}`"
          >
            <ImageOff :size="48" aria-hidden="true" />
          </div>
        </div>

        <div class="space-y-6 p-6 sm:p-9">
          <div class="flex flex-wrap items-center gap-3">
            <span class="font-semibold text-texte2">{{ achievement.year }}</span>
            <span
              v-if="achievement.type === 'historique'"
              class="rounded-full bg-historique px-4 py-2 text-sm font-semibold text-nuit"
            >
              Historique
            </span>
            <span
              v-else
              class="rounded-full border border-dashed border-projection px-4 py-2 text-sm font-semibold text-projection"
            >
              Projection imaginaire
            </span>
            <span class="text-sm text-texte2">{{ categoryName }}</span>
          </div>

          <h1 class="font-titre text-3xl leading-tight sm:text-5xl">{{ achievement.title }}</h1>

          <div
            v-if="achievement.type === 'projection'"
            class="rounded-[20px] border-2 border-dashed border-projection bg-nuit/40 p-5 text-white"
            role="note"
          >
            <p class="font-semibold text-projection">
              Scénario prospectif imaginaire, ce n’est pas un fait historique
            </p>
            <p class="mt-2 text-sm leading-relaxed text-texte2">
              Cette réalisation est une projection pour le futur et ne décrit pas un événement avéré.
            </p>
          </div>

          <div class="space-y-5 leading-relaxed">
            <div>
              <h2 class="font-titre text-2xl">Description</h2>
              <p class="mt-2 text-texte2">{{ achievement.description }}</p>
            </div>
            <div>
              <h2 class="font-titre text-2xl">Impact sur l’Humanité</h2>
              <p class="mt-2 text-texte2">{{ achievement.impact }}</p>
            </div>
          </div>

          <RouterLink
            to="/galerie"
            class="inline-flex rounded-full border border-lumiere px-5 py-3 font-semibold text-white transition hover:border-halo hover:text-halo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo focus-visible:ring-offset-2 focus-visible:ring-offset-marbre"
          >
            Retour à la galerie
          </RouterLink>
        </div>
      </article>

      <div v-else class="rounded-[20px] border border-lumiere bg-marbre p-8">
        <h1 class="font-titre text-3xl">Réalisation introuvable</h1>
        <p class="mt-3 text-texte2">
          Aucune réalisation ne correspond à cet identifiant.
        </p>
        <RouterLink
          to="/galerie"
          class="mt-6 inline-flex rounded-full border border-lumiere px-5 py-3 font-semibold text-white transition hover:border-halo hover:text-halo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo focus-visible:ring-offset-2 focus-visible:ring-offset-marbre"
        >
          Retour à la galerie
        </RouterLink>
      </div>
    </div>
  </section>
</template>