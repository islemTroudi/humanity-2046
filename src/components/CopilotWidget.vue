<script setup>
import { nextTick, ref } from 'vue'
import { Bot, Send, X } from 'lucide-vue-next'
import { getById } from '../data'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const open = ref(false)
const input = ref('')
const sending = ref(false)
const error = ref('')
const messages = ref([])
const listEl = ref(null)

const suggestions = [
  'Quelles découvertes en médecine ?',
  'Parle-moi de l’exploration spatiale',
  'Quelles projections pour 2046 ?',
]

async function scrollToBottom() {
  await nextTick()
  if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
}

function pushMessage(role, content, matches = []) {
  messages.value.push({ role, content, matches })
  scrollToBottom()
}

async function ask(question) {
  const q = String(question || '').trim()
  if (!q || sending.value) return
  input.value = ''
  error.value = ''
  pushMessage('user', q)
  sending.value = true
  try {
    const res = await fetch(`${API_BASE}/api/guide`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question: q.slice(0, 500) }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      pushMessage('assistant', data.error || 'Le copilote est indisponible pour le moment.')
      return
    }
    pushMessage('assistant', data.answer || '', data.matches || [])
  } catch {
    pushMessage(
      'assistant',
      'Impossible de joindre le serveur du musée. Vérifiez que l’API tourne sur http://localhost:3000.'
    )
  } finally {
    sending.value = false
  }
}

function submit() {
  ask(input.value)
}
</script>

<template>
  <!-- Bouton flottant -->
  <button
    type="button"
    aria-label="Ouvrir le copilote du musée"
    class="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-[#FFE15A]/70 bg-[#0A1C3D] text-[#FFE15A] shadow-2xl transition hover:scale-105 hover:bg-[#142B45]"
    @click="open = !open"
  >
    <Bot class="h-7 w-7" />
  </button>

  <!-- Panneau du copilote -->
  <Transition name="copilot-fade">
    <div
      v-if="open"
      class="fixed bottom-20 right-4 z-50 flex h-[32rem] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-[20px] border border-[#3F73B5]/60 bg-[#0A1C3D]/95 shadow-2xl backdrop-blur-md"
      role="dialog"
      aria-label="Copilote du musée"
    >
      <div class="flex items-center justify-between border-b border-[#3F73B5]/40 bg-[#142B45] px-4 py-3">
        <div class="flex items-center gap-2.5">
          <Bot class="h-5 w-5 text-[#FFE15A]" aria-hidden="true" />
          <div class="leading-tight">
            <p class="text-sm font-semibold text-white">Copilote du musée</p>
            <p class="text-[11px] text-[#B6C8F2]">Guide virtuel · HUMANITY 2046</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Fermer le copilote"
          class="rounded-full p-1.5 text-[#B6C8F2] transition hover:bg-[#0A1C3D] hover:text-white"
          @click="open = false"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <div ref="listEl" class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div
          v-if="messages.length === 0"
          class="space-y-3 text-sm text-[#B6C8F2]"
        >
          <p>Bonjour ! Je suis le guide du musée. Posez-moi une question sur les réalisations 2006–2046.</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="s in suggestions"
              :key="s"
              type="button"
              class="rounded-full border border-[#3F73B5]/60 px-3 py-1.5 text-xs text-[#9BD6FF] transition hover:border-[#FFE15A] hover:text-[#FFE15A]"
              @click="ask(s)"
            >
              {{ s }}
            </button>
          </div>
        </div>

        <div
          v-for="(m, i) in messages"
          :key="i"
          class="flex"
          :class="m.role === 'user' ? 'justify-end' : 'justify-start'"
        >
          <div
            class="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
            :class="
              m.role === 'user'
                ? 'bg-[#FFE15A] text-[#0A1C3D]'
                : 'border border-[#3F73B5]/50 bg-[#142B45] text-[#F4F7FA]'
            "
          >
            <p class="whitespace-pre-line">{{ m.content }}</p>
            <div v-if="m.matches?.length" class="mt-2 flex flex-wrap gap-1.5">
              <RouterLink
                v-for="id in m.matches"
                :key="id"
                :to="`/realisation/${id}`"
                class="rounded-full border border-[#9BD6FF]/60 px-2.5 py-0.5 text-[11px] font-medium text-[#9BD6FF] transition hover:bg-[#9BD6FF] hover:text-[#0A1C3D]"
                @click="open = false"
              >
                {{ getById(id)?.title || id }}
              </RouterLink>
            </div>
          </div>
        </div>

        <p v-if="sending" class="text-xs italic text-[#B6C8F2]">Le copilote réfléchit…</p>
        <p v-if="error" class="text-xs text-[#FF9A6D]">{{ error }}</p>
      </div>

      <form class="flex items-center gap-2 border-t border-[#3F73B5]/40 bg-[#142B45] p-3" @submit.prevent="submit">
        <input
          v-model="input"
          type="text"
          maxlength="500"
          placeholder="Posez votre question…"
          aria-label="Question pour le copilote"
          class="min-w-0 flex-1 rounded-full border border-[#3F73B5]/60 bg-[#071530] px-4 py-2 text-sm text-white placeholder-[#B6C8F2]/60 focus:border-[#FFE15A] focus:outline-none"
        />
        <button
          type="submit"
          :disabled="sending || !input.trim()"
          aria-label="Envoyer la question"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFE15A] text-[#0A1C3D] transition hover:bg-[#f7d43b] disabled:opacity-40"
        >
          <Send class="h-4 w-4" />
        </button>
      </form>
    </div>
  </Transition>
</template>

<style scoped>
.copilot-fade-enter-active,
.copilot-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.copilot-fade-enter-from,
.copilot-fade-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
</style>
