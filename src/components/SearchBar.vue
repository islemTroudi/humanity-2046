<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Search, X, Sparkles } from 'lucide-vue-next'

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
    default: () => ['Higgs', 'Mars', 'Lune', '2041', 'espace', 'sciences'],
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
  <div class="space-y-2.5">
    <div class="relative flex items-center">
      <Search
        class="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
        aria-hidden="true"
      />
      <input
        ref="inputRef"
        :value="modelValue"
        type="search"
        role="searchbox"
        aria-label="Rechercher une réussite par mot-clé, année ou impact"
        placeholder="Rechercher par titre, mot-clé, impact ou année… (raccourci /)"
        class="w-full rounded-xl border border-slate-700 bg-slate-950/90 py-2.5 pl-10 pr-28 text-sm text-slate-100 placeholder-slate-400 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        @input="onInput"
      />
      <div class="absolute right-2.5 flex items-center gap-1.5">
        <span
          class="hidden rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-xs font-medium text-slate-300 sm:inline-flex"
        >
          {{ resultCount }} résultat{{ resultCount > 1 ? 's' : '' }}
        </span>
        <button
          v-if="modelValue"
          type="button"
          aria-label="Effacer la recherche"
          class="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          @click="clearSearch"
        >
          <X class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-1.5 text-xs">
      <span class="inline-flex items-center gap-1 text-slate-400">
        <Sparkles class="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
        Mots-clés :
      </span>
      <button
        v-for="term in suggestions"
        :key="term"
        type="button"
        :aria-pressed="modelValue.toLowerCase() === term.toLowerCase()"
        class="rounded-full border px-2.5 py-0.5 transition focus:outline-none focus:ring-2 focus:ring-indigo-400"
        :class="
          modelValue.toLowerCase() === term.toLowerCase()
            ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
            : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
        "
        @click="applySuggestion(term)"
      >
        {{ term }}
      </button>
    </div>
  </div>
</template>
