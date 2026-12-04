<script setup>
import { computed, ref, watch } from 'vue'
import { ImageOff } from 'lucide-vue-next'
import { getCategories } from '../composables/useAchievements.js'

const props = defineProps({
  achievement: {
    type: Object,
    required: true,
  },
})

const imageFailed = ref(false)
const categories = getCategories()
const categoryName = computed(
  () => categories.find((category) => category.slug === props.achievement.category)?.name
    ?? props.achievement.category,
)

watch(
  () => props.achievement.image,
  () => {
    imageFailed.value = false
  },
)
</script>

<template>
  <RouterLink
    :to="`/realisation/${achievement.id}`"
    class="group block overflow-hidden rounded-[20px] border border-lumiere bg-marbre text-white transition duration-200 hover:-translate-y-1 hover:ring-2 hover:ring-halo hover:shadow-[0_0_22px_rgba(255,225,90,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-halo focus-visible:ring-offset-2 focus-visible:ring-offset-nuit"
  >
    <div class="aspect-[16/10] overflow-hidden bg-nuit">
      <img
        v-if="achievement.image && !imageFailed"
        :src="achievement.image"
        :alt="`Illustration : ${achievement.title}`"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        @error="imageFailed = true"
      />
      <div
        v-else
        class="flex h-full w-full items-center justify-center text-texte2"
        role="img"
        :aria-label="`Illustration indisponible : ${achievement.title}`"
      >
        <ImageOff :size="36" aria-hidden="true" />
      </div>
    </div>

    <div class="space-y-3 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-sm font-semibold text-texte2">{{ achievement.year }}</span>
        <span
          v-if="achievement.type === 'historique'"
          class="rounded-full bg-historique px-3 py-1 text-xs font-semibold text-nuit"
        >
          Historique
        </span>
        <span
          v-else
          class="rounded-full border border-dashed border-projection px-3 py-1 text-xs font-semibold text-projection"
        >
          Projection imaginaire
        </span>
      </div>
      <h2 class="font-titre text-xl leading-snug text-white">{{ achievement.title }}</h2>
      <p class="text-sm text-texte2">{{ categoryName }}</p>
    </div>
  </RouterLink>
</template>
