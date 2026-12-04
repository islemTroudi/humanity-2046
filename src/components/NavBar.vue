
<script setup>
import { ref } from 'vue'

const menuOpen = ref(false)

const links = [
  { label: 'Accueil', href: '#accueil' },
  { label: 'Musée', href: '#musee' },
  { label: 'Salles', href: '#salles' },
  { label: 'Galerie', href: '#reussites' },
  { label: 'Chronologie', href: '#chronologie' }
]

function closeMenu() {
  menuOpen.value = false
}
</script>

<template>
  <header class="navbar">
    <a href="#accueil" class="brand" @click="closeMenu">
      <span class="brand-icon">🏛</span>
      <span>
        <strong>HUMANITY <em>2046</em></strong>
        <small>Le Musée du Futur</small>
      </span>
    </a>

    <button
      class="menu-toggle"
      @click="menuOpen = !menuOpen"
      :aria-expanded="menuOpen"
      aria-label="Ouvrir le menu"
    >
      {{ menuOpen ? '✕' : '☰' }}
    </button>

    <nav :class="{ 'nav-open': menuOpen }">
      <a
        v-for="link in links"
        :key="link.href"
        :href="link.href"
        :class="{ active: link.label === 'Accueil' }"
        @click="closeMenu"
      >
        {{ link.label }}
      </a>

      <a href="#visite" class="nav-visit" @click="closeMenu">
        Visite guidée
      </a>
    </nav>

    <a href="#reussites" class="search-link" aria-label="Rechercher">⌕</a>
  </header>
</template>

<style scoped>
.navbar {
  min-height: 85px;
  padding: 12px 4%;
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid var(--border);
  background: #071833;
  position: sticky;
  top: 0;
  z-index: 100;
}

.brand {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-right: auto;
}

.brand-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border: 2px solid var(--halo);
  border-radius: 50%;
  font-size: 28px;
}

.brand strong {
  display: block;
  font-family: var(--font-title);
  font-size: 22px;
}

.brand em {
  color: var(--halo);
  font-style: normal;
}

.brand small {
  color: var(--secondary);
  font-size: 12px;
}

.navbar nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

.navbar nav a {
  font-weight: 600;
  font-size: 14px;
  transition: .3s;
  padding: 10px 14px;
}

.navbar nav a.active {
  color: var(--halo);
  border: 1px solid var(--halo);
  border-radius: 999px;
  box-shadow: inset 0 0 12px #FFE15A20;
}

.navbar nav a:hover {
  color: var(--halo);
}

.navbar nav .nav-visit {
  color: var(--halo);
}

.navbar nav .nav-visit::before {
  content: '';
  display: inline-block;
  width: 1px;
  height: 32px;
  margin-right: 24px;
  background: var(--border);
  vertical-align: middle;
}

.search-link {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-left: 1px solid var(--border);
  font-size: 30px;
  line-height: 1;
}

.menu-toggle {
  display: none;
  background: transparent;
  border: 1px solid var(--border);
  color: white;
  font-size: 24px;
  padding: 5px 12px;
  border-radius: 8px;
}

@media (max-width: 850px) {
  .menu-toggle {
    display: block;
  }

  .navbar nav {
    display: none;
    position: absolute;
    top: 85px;
    left: 0;
    width: 100%;
    padding: 25px;
    background: #071833;
    flex-direction: column;
    align-items: flex-start;
    border-bottom: 1px solid var(--border);
  }

  .navbar nav.nav-open {
    display: flex;
  }
}
</style>
