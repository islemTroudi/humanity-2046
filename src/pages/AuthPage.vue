<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRight, AtSign, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-vue-next'
import { useAuth, isValidEmail, isValidUsername } from '../composables/useAuth'

const route = useRoute()
const router = useRouter()
const { signIn, signUp, isAuthenticated, currentUser, signOut } = useAuth()

const mode = ref(route.path === '/inscription' ? 'signup' : 'signin')
const firstName = ref('')
const username = ref('')
const email = ref('')
const identifier = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

const emailValid = computed(() => isValidEmail(email.value))
const usernameValid = computed(() => isValidUsername(username.value))

watch(
  () => route.path,
  (path) => {
    mode.value = path === '/inscription' ? 'signup' : 'signin'
    errorMsg.value = ''
    successMsg.value = ''
  }
)

function switchMode(nextMode) {
  mode.value = nextMode
  errorMsg.value = ''
  successMsg.value = ''
  router.replace(nextMode === 'signup' ? '/inscription' : '/connexion')
}

function handleSubmit() {
  errorMsg.value = ''
  successMsg.value = ''

  const result =
    mode.value === 'signup'
      ? signUp({
          firstName: firstName.value,
          username: username.value,
          email: email.value,
          password: password.value,
        })
      : signIn({
          identifier: identifier.value,
          password: password.value,
        })

  if (!result.ok) {
    errorMsg.value = result.error
    return
  }

  successMsg.value =
    mode.value === 'signup'
      ? `Bienvenue ${result.user.firstName} (@${result.user.username}) !`
      : `Connexion réussie. Bon retour ${result.user.firstName} !`

  setTimeout(() => {
    router.push('/chronologie')
  }, 600)
}
</script>

<template>
  <div class="museum-shell museum-atmosphere -m-4 flex min-h-[calc(100vh-4rem)] w-[calc(100%+2rem)] items-center justify-center px-4 py-10 text-white">
    <div class="w-full max-w-md rounded-[20px] border border-[#3F73B5]/55 bg-[#0D224A]/90 p-6 shadow-2xl backdrop-blur-md sm:p-8">
      <!-- Visiteur déjà connecté -->
      <div v-if="isAuthenticated && currentUser" class="space-y-5 text-center">
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FFE15A] bg-[#0A1C3D] text-[#FFE15A]">
          <User class="h-6 w-6" aria-hidden="true" />
        </div>
        <div class="space-y-1">
          <h1 class="font-museum-title text-3xl text-white">
            {{ currentUser.firstName || currentUser.name }}
          </h1>
          <p v-if="currentUser.username" class="text-xs font-semibold text-[#FFE15A]">
            @{{ currentUser.username }}
          </p>
          <p class="text-sm text-[#B6C8F2]">{{ currentUser.email }}</p>
        </div>
        <div class="flex flex-col gap-2.5 pt-2">
          <RouterLink
            to="/chronologie"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFE15A] px-5 py-2.5 text-sm font-semibold text-[#0A1C3D] hover:bg-[#f7d43b]"
          >
            Aller à la chronologie
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </RouterLink>
          <button
            type="button"
            class="rounded-full border border-[#3F73B5]/70 px-5 py-2.5 text-sm font-medium text-[#B6C8F2] hover:border-[#FF9A6D] hover:text-[#FF9A6D]"
            @click="signOut"
          >
            Se déconnecter
          </button>
        </div>
      </div>

      <!-- Formulaire Connexion / Inscription -->
      <div v-else class="space-y-6">
        <div class="space-y-2 text-center">
          <p class="text-xs font-semibold uppercase tracking-[0.18em] text-[#9BD6FF]">
            Passe Visiteur · HUMANITY 2046
          </p>
          <h1 class="font-museum-title text-3xl text-white">
            {{ mode === 'signup' ? 'Créer un compte' : 'Connexion' }}
          </h1>
          <div class="mx-auto h-0.5 w-14 bg-[#FFE15A]" aria-hidden="true" />
        </div>

        <!-- Onglets Sign In / Sign Up -->
        <div class="grid grid-cols-2 rounded-full border border-[#3F73B5]/55 bg-[#071530] p-1">
          <button
            type="button"
            :aria-pressed="mode === 'signin'"
            class="rounded-full py-2 text-xs font-semibold transition"
            :class="mode === 'signin' ? 'bg-[#FFE15A] text-[#0A1C3D]' : 'text-[#B6C8F2] hover:text-white'"
            @click="switchMode('signin')"
          >
            Connexion
          </button>
          <button
            type="button"
            :aria-pressed="mode === 'signup'"
            class="rounded-full py-2 text-xs font-semibold transition"
            :class="mode === 'signup' ? 'bg-[#FFE15A] text-[#0A1C3D]' : 'text-[#B6C8F2] hover:text-white'"
            @click="switchMode('signup')"
          >
            Inscription
          </button>
        </div>

        <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
          <!-- Champs Inscription -->
          <template v-if="mode === 'signup'">
            <div class="space-y-1.5">
              <label for="auth-firstname" class="block text-xs font-medium text-[#B6C8F2]">
                Prénom
              </label>
              <div class="relative">
                <User class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6C8F2]" aria-hidden="true" />
                <input
                  id="auth-firstname"
                  v-model="firstName"
                  type="text"
                  required
                  placeholder="Ex : Aziz"
                  class="w-full rounded-full border border-[#3F73B5]/60 bg-[#071530] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#B6C8F2]/50 focus:border-[#FFE15A] focus:outline-none"
                />
              </div>
            </div>

            <div class="space-y-1.5">
              <label for="auth-username" class="flex items-center justify-between text-xs font-medium text-[#B6C8F2]">
                <span>Nom d'utilisateur (username)</span>
                <span v-if="username" :class="usernameValid ? 'text-[#9BD6FF]' : 'text-[#FF9A6D]'">
                  {{ usernameValid ? 'Valide' : '3–24 car. (a-z, 0-9, _, -)' }}
                </span>
              </label>
              <div class="relative">
                <AtSign class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6C8F2]" aria-hidden="true" />
                <input
                  id="auth-username"
                  v-model="username"
                  type="text"
                  required
                  placeholder="Ex : aziz_2046"
                  class="w-full rounded-full border bg-[#071530] py-2.5 pl-10 pr-10 text-sm text-white placeholder-[#B6C8F2]/50 focus:outline-none"
                  :class="
                    username
                      ? usernameValid
                        ? 'border-[#9BD6FF]'
                        : 'border-[#FF9A6D]'
                      : 'border-[#3F73B5]/60 focus:border-[#FFE15A]'
                  "
                />
                <CheckCircle2
                  v-if="usernameValid"
                  class="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BD6FF]"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div class="space-y-1.5">
              <label for="auth-email" class="flex items-center justify-between text-xs font-medium text-[#B6C8F2]">
                <span>Adresse e-mail</span>
                <span v-if="email" :class="emailValid ? 'text-[#9BD6FF]' : 'text-[#FF9A6D]'">
                  {{ emailValid ? 'E-mail valide' : 'Format invalide' }}
                </span>
              </label>
              <div class="relative">
                <Mail class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6C8F2]" aria-hidden="true" />
                <input
                  id="auth-email"
                  v-model="email"
                  type="email"
                  required
                  placeholder="prenom@domaine.com"
                  class="w-full rounded-full border bg-[#071530] py-2.5 pl-10 pr-10 text-sm text-white placeholder-[#B6C8F2]/50 focus:outline-none"
                  :class="
                    email
                      ? emailValid
                        ? 'border-[#9BD6FF]'
                        : 'border-[#FF9A6D]'
                      : 'border-[#3F73B5]/60 focus:border-[#FFE15A]'
                  "
                />
                <CheckCircle2
                  v-if="emailValid"
                  class="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BD6FF]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </template>

          <!-- Champ Connexion : E-mail ou Username -->
          <div v-else class="space-y-1.5">
            <label for="auth-identifier" class="block text-xs font-medium text-[#B6C8F2]">
              E-mail ou nom d'utilisateur
            </label>
            <div class="relative">
              <User class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6C8F2]" aria-hidden="true" />
              <input
                id="auth-identifier"
                v-model="identifier"
                type="text"
                required
                placeholder="Ex : aziz_2046 ou prenom@domaine.com"
                class="w-full rounded-full border border-[#3F73B5]/60 bg-[#071530] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#B6C8F2]/50 focus:border-[#FFE15A] focus:outline-none"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="auth-password" class="block text-xs font-medium text-[#B6C8F2]">
              Mot de passe
            </label>
            <div class="relative">
              <Lock class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6C8F2]" aria-hidden="true" />
              <input
                id="auth-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="6"
                placeholder="Minimum 6 caractères"
                class="w-full rounded-full border border-[#3F73B5]/60 bg-[#071530] py-2.5 pl-10 pr-10 text-sm text-white placeholder-[#B6C8F2]/50 focus:border-[#FFE15A] focus:outline-none"
              />
              <button
                type="button"
                :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-[#B6C8F2] hover:text-white"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="h-4 w-4" />
                <Eye v-else class="h-4 w-4" />
              </button>
            </div>
          </div>

          <p
            v-if="errorMsg"
            role="alert"
            class="rounded-2xl border border-dashed border-[#FF9A6D] bg-[#071530]/80 px-4 py-2.5 text-xs font-medium text-[#FF9A6D]"
          >
            {{ errorMsg }}
          </p>

          <p
            v-if="successMsg"
            role="status"
            class="rounded-2xl border border-[#9BD6FF] bg-[#9BD6FF]/15 px-4 py-2.5 text-xs font-medium text-[#9BD6FF]"
          >
            {{ successMsg }}
          </p>

          <button
            type="submit"
            class="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFE15A] px-5 py-3 text-sm font-semibold text-[#0A1C3D] transition hover:bg-[#f7d43b] focus:outline-none focus:ring-2 focus:ring-white"
          >
            {{ mode === 'signup' ? "S'inscrire et entrer au musée" : 'Se connecter' }}
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
