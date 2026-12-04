<script setup>
import { onMounted } from 'vue'
import { Bot } from 'lucide-vue-next'
import CopilotWidget from './copilot/CopilotWidget.vue'
import { checkHealth, isCopilotEnabled } from './copilot/store'

onMounted(() => {
  if (isCopilotEnabled()) checkHealth()
})
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-white">
    <nav aria-label="Navigation principale" class="border-b border-slate-800 px-4 py-3">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2">
        <RouterLink to="/" class="text-lg font-bold tracking-wide focus-visible:outline-2 focus-visible:outline-sky-400 rounded">
          HUMANITY <span class="text-sky-400">2046</span>
        </RouterLink>
        <RouterLink to="/salles" class="rounded px-1 py-0.5 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400">Salles</RouterLink>
        <RouterLink to="/galerie" class="rounded px-1 py-0.5 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400">Galerie</RouterLink>
        <RouterLink to="/chronologie" class="rounded px-1 py-0.5 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400">Chronologie</RouterLink>
        <RouterLink to="/copilote" class="ml-auto inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-sm text-slate-300 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400">
          <Bot class="h-4 w-4" aria-hidden="true" /> Comment marche le copilote ?
        </RouterLink>
      </div>
    </nav>
    <main class="mx-auto max-w-6xl p-4 md:p-6">
      <RouterView />
    </main>
    <CopilotWidget />
  </div>
</template>
