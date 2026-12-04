// server/test/helpers.mjs — démarre une instance réelle du serveur sur un
// port libre avec une base SQLite temporaire, pour les tests d'intégration.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import net from 'node:net'

const serverDir = join(dirname(fileURLToPath(import.meta.url)), '..')

export function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer()
    s.listen(0, '127.0.0.1', () => {
      const port = s.address().port
      s.close(() => resolve(port))
    })
    s.on('error', reject)
  })
}

export async function startServer(extraEnv = {}) {
  const port = await freePort()
  const tmp = mkdtempSync(join(tmpdir(), 'h2046-test-'))
  const child = spawn(process.execPath, ['index.js'], {
    cwd: serverDir,
    env: {
      ...process.env,
      PORT: String(port),
      FRONTEND_ORIGIN: 'http://localhost:5173',
      DB_PATH: join(tmp, 'app.db'),
      ADMIN_TOKEN: 'test-admin-token',
      AUTH_SECRET: 'test-auth-secret',
      // AI_API_URL volontairement absent → chemins de repli testés.
      AI_API_URL: '',
      ...extraEnv,
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let stderr = ''
  child.stderr.on('data', (d) => (stderr += d))

  const base = `http://127.0.0.1:${port}`
  const deadline = Date.now() + 10_000
  for (;;) {
    try {
      const r = await fetch(`${base}/health`)
      if (r.ok) break
    } catch {}
    if (Date.now() > deadline) {
      child.kill()
      throw new Error(`Serveur de test non démarré. stderr: ${stderr}`)
    }
    await new Promise((r) => setTimeout(r, 100))
  }

  return {
    base,
    port,
    tmp,
    // Attend la sortie du process avant de supprimer le dossier temporaire :
    // sous Windows, SQLite garde le fichier .db verrouillé quelques instants
    // après SIGTERM (EBUSY sinon).
    async stop() {
      if (child.exitCode === null && !child.killed) child.kill('SIGTERM')
      await new Promise((resolve) => {
        if (child.exitCode !== null) return resolve()
        child.once('exit', resolve)
        setTimeout(resolve, 5000)
      })
      rmSync(tmp, { recursive: true, force: true })
    },
  }
}

export const post = (base, path, body, headers = {}) =>
  fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })

export const auth = (token) => ({ authorization: `Bearer ${token}` })
