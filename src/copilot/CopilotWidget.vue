<script setup>
import { ref, nextTick, watch, onMounted } from 'vue'
import { Bot, X, Send, ThumbsUp, ThumbsDown, AlertTriangle, RotateCcw } from 'lucide-vue-next'
import { copilot, ui, ask, resetConversation, isCopilotEnabled, setCopilotEnabled, checkHealth } from './store'
import { getById } from '../data'

const input = ref('')
const inputEl = ref(null)
const logEl = ref(null)
const enabled = ref(isCopilotEnabled())
const feedback = ref({}) // index -> 'useful' | 'not_useful'

const suggestions = [
  'Où voir la conquête de Mars ?',
  'Je cherche quelque chose sur la médecine',
  'Quel temps fait-il demain ?',
]

async function send(text) {
  const q = (text ?? input.value).trim()
  if (!q) return
  input.value = ''
  ui.open = true
  await ask(q)
}

function toggle() {
  ui.open = !ui.open
  if (ui.open) nextTick(() => inputEl.value?.focus())
}

function onKeydown(e) {
  if (e.key === 'Escape' && ui.open) {
    ui.open = false
    document.getElementById('copilot-toggle')?.focus()
  }
}

function toggleEnabled() {
  enabled.value = !enabled.value
  setCopilotEnabled(enabled.value)
  if (!enabled.value) ui.open = false
}

function markFeedback(i, value) {
  feedback.value[i] = feedback.value[i] === value ? null : value
}

function sourceTitle(id) {
  return getById(id)?.title || `Réalisation #${id}`
}

watch(() => copilot.messages.length, async () => {
  await nextTick()
  if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight
})

onMounted(checkHealth)
</script>

<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
    <!-- Panneau copilote -->
    <section
      v-if="ui.open && enabled"
      role="dialog"
      aria-modal="false"
      aria-labelledby="copilot-title"
      class="w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-slate-700 bg-slate-900 shadow-2xl flex flex-col max-h-[70vh]"
      @keydown="onKeydown"
    >
      <header class="flex items-center justify-between gap-2 border-b border-slate-700 px-4 py-3">
        <div class="flex items-center gap-2">
          <Bot class="h-5 w-5 text-sky-400" aria-hidden="true" />
          <h2 id="copilot-title" class="font-semibold">Copilote HUMANITY 2046</h2>
        </div>
        <div class="flex items-center gap-1">
          <span
            class="rounded-full px-2 py-0.5 text-xs"
            :class="copilot.status === 'online' ? 'bg-emerald-900/60 text-emerald-300' : 'bg-amber-900/60 text-amber-300'"
          >
            {{ copilot.status === 'online' ? 'IA active' : 'IA indisponible' }}
          </span>
          <button
            type="button"
            class="rounded p-1 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-400"
            aria-label="Réinitialiser la conversation"
            @click="resetConversation"
          >
            <RotateCcw class="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="rounded p-1 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-400"
            aria-label="Fermer le copilote"
            @click="ui.open = false"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref="logEl"
        class="flex-1 overflow-y-auto px-4 py-3 space-y-3"
        aria-live="polite"
        aria-label="Conversation avec le copilote"
      >
        <p v-if="copilot.messages.length === 0" class="text-sm text-slate-400">
          Je peux vous orienter vers la bonne salle, la bonne réalisation ou la bonne page de l'exposition.
          Posez-moi une question sur HUMANITY 2046.
        </p>

        <div v-for="(m, i) in copilot.messages" :key="i" class="space-y-1">
          <p class="text-xs font-medium" :class="m.role === 'user' ? 'text-sky-300' : 'text-slate-300'">
            {{ m.role === 'user' ? 'Vous' : 'Copilote' }}
          </p>
          <div
            class="rounded-lg px-3 py-2 text-sm whitespace-pre-line"
            :class="m.degraded ? 'bg-amber-950/50 border border-amber-800 text-amber-100' : m.role === 'user' ? 'bg-sky-950/60 border border-sky-900' : 'bg-slate-800 border border-slate-700'"
          >
            <p class="flex items-start gap-2">
              <AlertTriangle v-if="m.degraded" class="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{{ m.text }}</span>
            </p>

            <template v-if="m.role === 'assistant' && !m.degraded">
              <p class="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span class="rounded bg-slate-700 px-1.5 py-0.5 text-slate-300">Généré par IA</span>
                <span class="rounded px-1.5 py-0.5" :class="{
                  'bg-emerald-900/70 text-emerald-300': m.confidence === 'eleve',
                  'bg-amber-900/70 text-amber-300': m.confidence === 'moyen',
                  'bg-red-900/70 text-red-300': m.confidence === 'faible',
                }">
                  Confiance : {{ { eleve: 'élevée', moyen: 'moyenne', faible: 'faible' }[m.confidence] }}
                </span>
              </p>
              <p v-if="m.sources?.length" class="mt-2 text-xs">
                <span class="text-slate-400">Sources : </span>
                <RouterLink
                  v-for="id in m.sources"
                  :key="id"
                  :to="`/realisation/${id}`"
                  class="mr-2 text-sky-400 underline underline-offset-2 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                  @click="ui.open = false"
                >{{ sourceTitle(id) }}</RouterLink>
              </p>
              <div class="mt-2 flex items-center gap-1" role="group" aria-label="Évaluer cette réponse">
                <span class="text-xs text-slate-400 mr-1">Utile ?</span>
                <button
                  type="button"
                  class="rounded p-1 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-sky-400"
                  :aria-pressed="feedback[i] === 'useful'"
                  :aria-label="`Réponse utile (message ${i + 1})`"
                  @click="markFeedback(i, 'useful')"
                ><ThumbsUp class="h-4 w-4" :class="feedback[i] === 'useful' ? 'text-emerald-400' : 'text-slate-400'" aria-hidden="true" /></button>
                <button
                  type="button"
                  class="rounded p-1 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-sky-400"
                  :aria-pressed="feedback[i] === 'not_useful'"
                  :aria-label="`Réponse pas utile (message ${i + 1})`"
                  @click="markFeedback(i, 'not_useful')"
                ><ThumbsDown class="h-4 w-4" :class="feedback[i] === 'not_useful' ? 'text-red-400' : 'text-slate-400'" aria-hidden="true" /></button>
              </div>
            </template>
          </div>
        </div>

        <p v-if="copilot.pending" class="text-sm text-slate-400" role="status">
          Le copilote réfléchit…
        </p>
      </div>

      <form class="border-t border-slate-700 p-3 flex gap-2" @submit.prevent="send()">
        <label for="copilot-input" class="sr-only">Votre question pour le copilote</label>
        <input
          id="copilot-input"
          ref="inputEl"
          v-model="input"
          type="text"
          maxlength="500"
          placeholder="Où trouver… ?"
          class="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-sky-400"
        />
        <button
          type="submit"
          :disabled="copilot.pending || !input.trim()"
          class="rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium hover:bg-sky-500 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-sky-300"
          aria-label="Envoyer la question"
        >
          <Send class="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </section>

    <!-- Suggestions rapides -->
    <div v-if="ui.open && enabled && copilot.messages.length === 0" class="flex flex-wrap justify-end gap-2 max-w-[24rem]">
      <button
        v-for="s in suggestions"
        :key="s"
        type="button"
        class="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:border-sky-600 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400"
        @click="send(s)"
      >{{ s }}</button>
    </div>

    <!-- Bouton flottant + interrupteur -->
    <div class="flex items-center gap-2">
      <button
        v-if="enabled"
        id="copilot-toggle"
        type="button"
        class="flex items-center gap-2 rounded-full bg-sky-600 px-4 py-2.5 text-sm font-semibold shadow-lg hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-sky-300"
        :aria-expanded="ui.open"
        aria-controls="copilot-panel"
        @click="toggle"
      >
        <Bot class="h-5 w-5" aria-hidden="true" />
        Copilote IA
      </button>
      <button
        v-else
        type="button"
        class="flex items-center gap-2 rounded-full border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-semibold hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-sky-400"
        @click="toggleEnabled"
      >
        <Bot class="h-5 w-5" aria-hidden="true" />
        Activer le copilote
      </button>
      <button
        v-if="enabled"
        type="button"
        class="rounded-full border border-slate-600 bg-slate-900/90 px-3 py-2 text-xs text-slate-300 hover:border-red-500 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-sky-400"
        @click="toggleEnabled"
      >
        Désactiver le copilote
      </button>
    </div>
  </div>
</template>
