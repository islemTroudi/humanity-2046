<script setup>
import { categories, getAll } from '../data'

const labelOf = (id) => categories.find((c) => c.id === id)?.label || id
</script>

<template>
  <div class="space-y-8">
    <header>
      <h1 class="text-3xl font-bold">Galerie des réussites</h1>
      <p class="mt-2 text-slate-400">Toutes les réalisations de l'exposition, du passé aux projections.</p>
    </header>

    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="a in getAll()" :key="a.id">
        <RouterLink
          :to="`/realisation/${a.id}`"
          class="block h-full rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-sky-600 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <div class="flex items-center justify-between text-xs text-slate-400">
            <span>{{ a.year }}</span>
            <span class="rounded-full bg-slate-800 px-2 py-0.5">{{ labelOf(a.category) }}</span>
          </div>
          <h2 class="mt-2 text-lg font-semibold">{{ a.title }}</h2>
          <p class="mt-1 line-clamp-3 text-sm text-slate-400">{{ a.description }}</p>
          <p class="mt-3 text-xs text-sky-400">
            {{ a.type === 'projection' ? 'Projection' : 'Fait historique' }}
          </p>
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
