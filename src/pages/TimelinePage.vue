<script setup>
import { getAll, categories } from '../data'

const labelOf = (id) => categories.find((c) => c.id === id)?.label || id
const items = getAll().sort((a, b) => b.year - a.year)
</script>

<template>
  <div class="space-y-8">
    <header>
      <h1 class="text-3xl font-bold">Chronologie</h1>
      <p class="mt-2 text-slate-400">Les grandes étapes de l'humanité, de nos jours vers le futur imaginé.</p>
    </header>

    <ol class="relative space-y-6 border-l-2 border-slate-800 pl-6">
      <li v-for="a in items" :key="a.id" class="relative">
        <span class="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-sky-500" aria-hidden="true"></span>
        <RouterLink
          :to="`/realisation/${a.id}`"
          class="block rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-sky-600 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <p class="text-sm font-bold text-sky-400">{{ a.year }} · {{ labelOf(a.category) }}</p>
          <h2 class="mt-1 font-semibold">{{ a.title }}</h2>
          <p class="mt-1 text-sm text-slate-400">{{ a.description }}</p>
        </RouterLink>
      </li>
    </ol>
  </div>
</template>
