// server/db.js — SQLite via better-sqlite3 : une seule connexion, WAL,
// requêtes préparées réutilisées. Aucune dépendance ORM.
import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export function openDb(dbPath) {
  mkdirSync(dirname(dbPath), { recursive: true })
  const db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('synchronous = NORMAL')

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL,
      achievement_id TEXT NOT NULL,
      PRIMARY KEY (user_id, achievement_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
  `)

  const stmts = {
    insertUser: db.prepare(
      'INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)'
    ),
    getUserByName: db.prepare('SELECT * FROM users WHERE username = ?'),
    getUserById: db.prepare('SELECT * FROM users WHERE id = ?'),
    addFavorite: db.prepare(
      'INSERT OR IGNORE INTO favorites (user_id, achievement_id) VALUES (?, ?)'
    ),
    removeFavorite: db.prepare(
      'DELETE FROM favorites WHERE user_id = ? AND achievement_id = ?'
    ),
    hasFavorite: db.prepare(
      'SELECT 1 FROM favorites WHERE user_id = ? AND achievement_id = ?'
    ),
    listFavorites: db.prepare(
      'SELECT achievement_id FROM favorites WHERE user_id = ? ORDER BY achievement_id'
    ),
    deleteUserFavorites: db.prepare('DELETE FROM favorites WHERE user_id = ?'),
    deleteUser: db.prepare('DELETE FROM users WHERE id = ?'),
  }

  return { db, stmts }
}
