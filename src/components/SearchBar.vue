<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Search, X } from 'lucide-vue-next'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  resultCount: {
    type: Number,
    default: 0,
  },
  suggestions: {
    type: Array,
    default: () => ['Higgs', 'CRISPR', 'Mars', 'Webb', 'RGPD', '2046'],
  },
})

const emit = defineEmits(['update:modelValue'])

const inputRef = ref(null)

function onInput(event) {
  emit('update:modelValue', event.target.value)
}

function clearSearch() {
  emit('update:modelValue', '')
  inputRef.value?.focus()
}

function applySuggestion(term) {
  emit('update:modelValue', props.modelValue.toLowerCase() === term.toLowerCase() ? '' : term)
}

function handleKeydown(event) {
  const tag = event.target?.tagName
  if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
    event.preventDefault()
    inputRef.value?.focus()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="space-y-3">
    <div class="relative flex items-center">
      <Search
        class="pointer-events-none absolute left-4 h-4 w-4 text-[#B6C8F2]"
        aria-hidden="true"
      />
      <input
        ref="inputRef"
        :value="modelValue"
        type="search"
        role="searchbox"
        aria-label="Rechercher une réussite par mot-clé, année ou impact"
        placeholder="Rechercher une œuvre, un thème, une année ou un impact…"
        class="w-full rounded-full border border-[#3F73B5]/60 bg-[#0A1C3D] py-3 pl-11 pr-28 text-sm text-[#F4F7FA] placeholder-[#B6C8F2]/60 transition duration-200 focus:border-[#FFE15A] focus:outline-none focus:ring-2 focus:ring-[#FFE15A]/25 sm:pr-36"
        @input="onInput"
      />
      <div class="absolute right-3 flex items-center gap-2">
        <span
          class="hidden rounded-full border border-[#3F73B5]/50 bg-[#142B45] px-3 py-1 text-xs font-medium text-[#B6C8F2] sm:inline-flex"
        >
          {{ resultCount }} œuvre{{ resultCount > 1 ? 's' : '' }}
        </span>
        <kbd
          v-if="!modelValue"
          class="hidden rounded-md border border-[#3F73B5]/50 bg-[#142B45] px-1.5 py-0.5 font-mono text-[11px] text-[#B6C8F2] md:inline-block"
          title="Appuyez sur / pour rechercher"
        >
          /
        </kbd>
        <button
          v-else
          type="button"
          aria-label="Effacer la recherche"
          class="rounded-full p-1 text-[#B6C8F2] transition hover:bg-[#17407A] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
          @click="clearSearch"
        >
          <X class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-medium text-[#B6C8F2]/80">Pistes de visite :</span>
      <button
        v-for="term in suggestions"
        :key="term"
        type="button"
        :aria-pressed="modelValue.toLowerCase() === term.toLowerCase()"
        class="rounded-full border px-3 py-1 font-medium transition duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#FFE15A]"
        :class="
          modelValue.toLowerCase() === term.toLowerCase()
            ? 'border-[#FFE15A] bg-[#FFE15A] text-[#0A1C3D]'
            : 'border-[#3F73B5]/45 bg-[#142B45]/80 text-[#B6C8F2] hover:border-[#9BD6FF] hover:text-white'
        "
        @click="applySuggestion(term)"
      >
        {{ term }}
      </button>
    </div>
  </div>
</template>
