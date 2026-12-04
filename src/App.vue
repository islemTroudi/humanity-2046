<script setup>
import { ref } from 'vue'
import { Landmark, LogIn, LogOut, Menu, User, UserPlus, X } from 'lucide-vue-next'
import { useAuth } from './composables/useAuth'

const mobileOpen = ref(false)
const { currentUser, isAuthenticated, signOut } = useAuth()

const navLinks = [
  { to: '/', label: 'Accueil' },
  { to: '/salles', label: 'Salles' },
  { to: '/galerie', label: 'Galerie' },
  { to: '/chronologie', label: 'Chronologie' },
]
</script>

<template>
  <div class="min-h-screen bg-[#06122A] text-white">
    <header class="sticky top-0 z-40 border-b border-[#3F73B5]/35 bg-[#071530]/90 backdrop-blur-md">
      <div class="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-12">
        <!-- Logo HUMANITY 2046 -->
        <RouterLink to="/" class="flex items-center gap-3">
          <span
            class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FFE15A] bg-[#0A1C3D] text-[#FFE15A] shadow-[0_0_14px_rgba(255,225,90,0.22)]"
          >
            <Landmark class="h-5 w-5" aria-hidden="true" />
          </span>
          <div class="leading-tight">
            <p class="font-museum-title text-lg tracking-wide text-white sm:text-xl">
              HUMANITY <span class="text-[#FFE15A]">2046</span>
            </p>
            <p class="text-[11px] font-medium text-[#B6C8F2]">Le Musée du Futur</p>
          </div>
        </RouterLink>

        <!-- Navigation desktop -->
        <nav aria-label="Navigation principale" class="hidden items-center gap-2 md:flex">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            exact-active-class="border-[#FFE15A] bg-[#0A1C3D] text-[#FFE15A]"
            class="rounded-full border border-transparent px-4 py-1.5 text-sm font-medium text-[#F4F7FA] transition hover:border-[#3F73B5]/70 hover:text-[#FFE15A]"
          >
            {{ link.label }}
          </RouterLink>
        </nav>

        <!-- Auth desktop -->
        <div class="hidden items-center gap-2 md:flex">
          <template v-if="isAuthenticated && currentUser">
            <RouterLink
              to="/connexion"
              class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/60 bg-[#0A1C3D] px-3.5 py-1.5 text-xs font-semibold text-[#9BD6FF] hover:border-[#FFE15A]"
            >
              <User class="h-3.5 w-3.5" aria-hidden="true" />
              {{ currentUser.name }}
            </RouterLink>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/60 px-3.5 py-1.5 text-xs font-medium text-[#B6C8F2] transition hover:border-[#FF9A6D] hover:text-[#FF9A6D]"
              @click="signOut"
            >
              <LogOut class="h-3.5 w-3.5" aria-hidden="true" />
              Déconnexion
            </button>
          </template>
          <template v-else>
            <RouterLink
              to="/connexion"
              exact-active-class="border-[#FFE15A] text-[#FFE15A]"
              class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/65 bg-[#0A1C3D] px-4 py-1.5 text-xs font-semibold text-white transition hover:border-[#FFE15A] hover:text-[#FFE15A]"
            >
              <LogIn class="h-3.5 w-3.5" aria-hidden="true" />
              Connexion
            </RouterLink>
            <RouterLink
              to="/inscription"
              class="inline-flex items-center gap-1.5 rounded-full bg-[#FFE15A] px-4 py-1.5 text-xs font-semibold text-[#0A1C3D] transition hover:bg-[#f7d43b]"
            >
              <UserPlus class="h-3.5 w-3.5" aria-hidden="true" />
              Inscription
            </RouterLink>
          </template>
        </div>

        <!-- Bouton menu mobile -->
        <button
          type="button"
          class="rounded-full border border-[#3F73B5]/60 bg-[#0A1C3D] p-2 text-white md:hidden"
          :aria-expanded="mobileOpen"
          aria-label="Ouvrir le menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>

      <!-- Navigation mobile -->
      <nav
        v-if="mobileOpen"
        aria-label="Navigation mobile"
        class="border-t border-[#3F73B5]/35 bg-[#0A1C3D] px-4 py-3 md:hidden"
      >
        <div class="flex flex-col gap-1.5">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            exact-active-class="border-[#FFE15A] bg-[#142B45] text-[#FFE15A]"
            class="rounded-full border border-transparent px-4 py-2 text-sm font-medium text-[#F4F7FA] hover:text-[#FFE15A]"
            @click="mobileOpen = false"
          >
            {{ link.label }}
          </RouterLink>

          <div class="mt-2 flex flex-wrap gap-2 border-t border-[#3F73B5]/30 pt-3">
            <template v-if="isAuthenticated && currentUser">
              <RouterLink
                to="/connexion"
                class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/60 px-4 py-2 text-xs font-semibold text-[#9BD6FF]"
                @click="mobileOpen = false"
              >
                <User class="h-3.5 w-3.5" aria-hidden="true" />
                {{ currentUser.name }}
              </RouterLink>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border border-[#FF9A6D]/70 px-4 py-2 text-xs font-semibold text-[#FF9A6D]"
                @click="signOut(); mobileOpen = false"
              >
                <LogOut class="h-3.5 w-3.5" aria-hidden="true" />
                Déconnexion
              </button>
            </template>
            <template v-else>
              <RouterLink
                to="/connexion"
                class="inline-flex items-center gap-1.5 rounded-full border border-[#3F73B5]/65 px-4 py-2 text-xs font-semibold text-white"
                @click="mobileOpen = false"
              >
                <LogIn class="h-3.5 w-3.5" aria-hidden="true" />
                Connexion
              </RouterLink>
              <RouterLink
                to="/inscription"
                class="inline-flex items-center gap-1.5 rounded-full bg-[#FFE15A] px-4 py-2 text-xs font-semibold text-[#0A1C3D]"
                @click="mobileOpen = false"
              >
                <UserPlus class="h-3.5 w-3.5" aria-hidden="true" />
                Inscription
              </RouterLink>
            </template>
          </div>
        </div>
      </nav>
    </header>

    <main class="p-4">
      <RouterView />
    </main>
  </div>
</template>
