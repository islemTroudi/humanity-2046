// scripts/measure-memory.js — mesure la mémoire de l'API sous charge.
// Démarre le serveur, envoie ~2000 requêtes avec 50 connexions simultanées
// via fetch (aucun outil externe), puis affiche le RSS au repos et au pic.
// Usage : node scripts/measure-memory.js
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import net from 'node:net'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const serverDir = join(root, 'server')

const TOTAL = 2000
const CONCURRENCY = 50

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer()
    s.listen(0, '127.0.0.1', () => {
      const port = s.address().port
      s.close(() => resolve(port))
    })
    s.on('error', reject)
  })
}

async function waitFor(url, tries = 100) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 100))
  }
  throw new Error('Serveur non démarré')
}

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1)

async function main() {
  const port = await freePort()
  const tmp = mkdtempSync(join(tmpdir(), 'h2046-'))
  const readyFile = join(tmp, 'ready')
  const child = spawn(
    process.execPath,
    ['--max-old-space-size=200', 'index.js'],
    {
      cwd: serverDir,
      env: {
        ...process.env,
        PORT: String(port),
        FRONTEND_ORIGIN: 'http://localhost:5173',
        DB_PATH: join(tmp, 'app.db'),
        ADMIN_TOKEN: 'measure-admin-token',
        AUTH_SECRET: 'measure-secret',
        SERVER_READY_FILE: readyFile,
        // AI_API_URL absent → les endpoints IA utilisent le repli plein-texte.
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  )
  child.stderr.on('data', (d) => process.stderr.write(d))

  try {
    await waitFor(`http://127.0.0.1:${port}/health`)
    // Petit temps de stabilisation pour mesurer le repos.
    await new Promise((r) => setTimeout(r, 500))

    const rss = async () => {
      const r = await fetch(`http://127.0.0.1:${port}/api/mem`)
      return (await r.json()).rssBytes
    }

    const idle = await rss()
    console.log(`RSS au repos : ${mb(idle)} Mo`)

    // Un token valide pour les appels authentifiés.
    const reg = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: 'loadtest', password: 'motdepasse12345' }),
    })
    const { token } = await reg.json()
    const auth = { authorization: `Bearer ${token}` }

    const endpoints = [
      () => fetch(`http://127.0.0.1:${port}/health`),
      () => fetch(`http://127.0.0.1:${port}/api/achievements`),
      () => fetch(`http://127.0.0.1:${port}/api/achievements/sci-001`),
      () => fetch(`http://127.0.0.1:${port}/api/achievements?category=environnement`),
      () => fetch(`http://127.0.0.1:${port}/api/guide`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: 'exploration spatiale Mars Lune' }),
      }),
      () => fetch(`http://127.0.0.1:${port}/api/favorites`, { headers: auth }),
      () => fetch(`http://127.0.0.1:${port}/api/check`, {
        headers: { authorization: 'Bearer measure-admin-token' },
      }),
    ]

    let done = 0
    let peak = idle
    const worker = async () => {
      while (done < TOTAL) {
        const fn = endpoints[done % endpoints.length]
        done += 1
        try {
          await fn()
        } catch {}
        const r = await rss().catch(() => 0)
        if (r > peak) peak = r
      }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker))

    // Laisse le temps au GC / aux caches de se stabiliser.
    await new Promise((r) => setTimeout(r, 1000))
    const after = await rss()

    console.log(`Requêtes envoyées : ${done} (${CONCURRENCY} connexions simultanées)`)
    console.log(`RSS au pic (pendant la charge) : ${mb(peak)} Mo`)
    console.log(`RSS après stabilisation        : ${mb(after)} Mo`)
    console.log(`Limite budgétaire              : 300 Mo`)
    console.log(peak < 300 * 1024 * 1024 ? '✔ Dans le budget.' : '✖ DÉPASSEMENT du budget !')
  } finally {
    child.kill('SIGTERM')
    // Attendre la sortie du process : sous Windows, SQLite garde le .db
    // verrouillé quelques instants après SIGTERM.
    await new Promise((resolve) => {
      if (child.exitCode !== null) return resolve()
      child.once('exit', resolve)
      setTimeout(resolve, 5000)
    })
    try {
      rmSync(tmp, { recursive: true, force: true })
    } catch {
      // Fichier encore verrouillé : on laisse le tmpdir au système.
    }
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
