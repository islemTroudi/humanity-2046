<script setup>
import { categories, getByCategory } from '../data'
</script>

<template>
  <div class="space-y-8">
    <header>
      <h1 class="text-3xl font-bold">Salles thématiques</h1>
      <p class="mt-2 text-slate-400">Cinq univers pour explorer les réussites de l'humanité.</p>
    </header>

    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="room in categories" :key="room.id" class="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 class="text-lg font-semibold">{{ room.label }}</h2>
        <p class="mt-1 text-sm text-slate-400">
          {{ getByCategory(room.id).length }} réalisation{{ getByCategory(room.id).length > 1 ? 's' : '' }} exposée{{ getByCategory(room.id).length > 1 ? 's' : '' }}
        </p>
        <ul class="mt-4 space-y-2">
          <li v-for="a in getByCategory(room.id)" :key="a.id">
            <RouterLink
              :to="`/realisation/${a.id}`"
              class="block rounded-lg border border-slate-800 px-3 py-2 text-sm hover:border-sky-600 hover:bg-slate-950 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <span class="font-medium">{{ a.title }}</span>
              <span class="ml-2 text-xs text-slate-500">{{ a.year }}</span>
            </RouterLink>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
