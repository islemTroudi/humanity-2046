import { ref, computed } from 'vue'

const USERS_KEY = 'humanity-2046-users'
const SESSION_KEY = 'humanity-2046-session'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,24}$/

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

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim())
}

export function isValidUsername(username) {
  return USERNAME_REGEX.test(String(username || '').trim())
}

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(currentUser.value))

  function signUp({ firstName, username, email, password }) {
    const cleanFirstName = String(firstName || '').trim()
    const cleanUsername = String(username || '').trim()
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (cleanFirstName.length < 2) {
      return { ok: false, error: 'Le prénom doit contenir au moins 2 caractères.' }
    }
    if (!isValidUsername(cleanUsername)) {
      return {
        ok: false,
        error: "Le nom d'utilisateur doit contenir 3 à 24 caractères (lettres, chiffres, _ ou -).",
      }
    }
    if (!isValidEmail(cleanEmail)) {
      return {
        ok: false,
        error: 'Adresse e-mail invalide (exemple : prenom@domaine.com).',
      }
    }
    if (cleanPassword.length < 6) {
      return { ok: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' }
    }

    const users = readJson(USERS_KEY, [])
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'Un compte existe déjà avec cette adresse e-mail.' }
    }
    if (users.some((u) => String(u.username || '').toLowerCase() === cleanUsername.toLowerCase())) {
      return { ok: false, error: "Ce nom d'utilisateur est déjà utilisé." }
    }

    const newUser = {
      id: `user-${Date.now()}`,
      firstName: cleanFirstName,
      name: cleanFirstName,
      username: cleanUsername,
      email: cleanEmail,
      password: cleanPassword,
      createdAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]))
    } catch {
      return { ok: false, error: 'Impossible de sauvegarder le compte localement.' }
    }

    saveSession({
      id: newUser.id,
      firstName: newUser.firstName,
      name: newUser.firstName,
      username: newUser.username,
      email: newUser.email,
    })
    return { ok: true, user: currentUser.value }
  }

  function signIn({ identifier, password }) {
    const cleanIdentifier = String(identifier || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (!cleanIdentifier || !cleanPassword) {
      return {
        ok: false,
        error: "Veuillez saisir votre e-mail ou nom d'utilisateur ainsi que votre mot de passe.",
      }
    }

    if (cleanIdentifier.includes('@') && !isValidEmail(cleanIdentifier)) {
      return { ok: false, error: 'Format d’adresse e-mail invalide.' }
    }

    const users = readJson(USERS_KEY, [])
    const found = users.find(
      (u) =>
        (u.email === cleanIdentifier ||
          String(u.username || '').toLowerCase() === cleanIdentifier) &&
        u.password === cleanPassword
    )

    if (!found) {
      return { ok: false, error: 'Identifiant ou mot de passe incorrect.' }
    }

    const displayName = found.firstName || found.name || found.username
    saveSession({
      id: found.id,
      firstName: displayName,
      name: displayName,
      username: found.username,
      email: found.email,
    })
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
