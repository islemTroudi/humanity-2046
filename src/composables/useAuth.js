import { ref, computed } from 'vue'

const USERS_KEY = 'humanity-2046-users'
const SESSION_KEY = 'humanity-2046-session'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const currentUser = ref(readJson(SESSION_KEY, null))

function saveSession(user) {
  currentUser.value = user
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(currentUser.value))

  function signUp({ name, email, password }) {
    const cleanName = String(name || '').trim()
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (cleanName.length < 2) {
      return { ok: false, error: 'Le nom doit contenir au moins 2 caractères.' }
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, error: 'Veuillez saisir une adresse e-mail valide.' }
    }
    if (cleanPassword.length < 6) {
      return { ok: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' }
    }

    const users = readJson(USERS_KEY, [])
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'Un compte existe déjà avec cette adresse e-mail.' }
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      createdAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]))
    } catch {
      return { ok: false, error: 'Impossible de sauvegarder le compte localement.' }
    }

    saveSession({ id: newUser.id, name: newUser.name, email: newUser.email })
    return { ok: true, user: currentUser.value }
  }

  function signIn({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (!cleanEmail || !cleanPassword) {
      return { ok: false, error: 'Veuillez remplir votre e-mail et votre mot de passe.' }
    }

    const users = readJson(USERS_KEY, [])
    const found = users.find((u) => u.email === cleanEmail && u.password === cleanPassword)

    if (!found) {
      return { ok: false, error: 'E-mail ou mot de passe incorrect.' }
    }

    saveSession({ id: found.id, name: found.name, email: found.email })
    return { ok: true, user: currentUser.value }
  }

  function signOut() {
    saveSession(null)
  }

  return {
    currentUser,
    isAuthenticated,
    signUp,
    signIn,
    signOut,
  }
}
