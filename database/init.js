import Database from 'better-sqlite3'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const databaseDirectory = path.dirname(fileURLToPath(import.meta.url))
const databasePath = path.join(databaseDirectory, 'psychoanalysis.db')
const database = new Database(databasePath)

try {
  database.pragma('foreign_keys = ON')
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  const migrationFiles = (await readdir(path.join(databaseDirectory, 'schema')))
    .filter((name) => name.endsWith('.sql'))
    .sort()

  for (const name of migrationFiles) {
    const applied = database
      .prepare('SELECT 1 FROM schema_migrations WHERE name = ?')
      .get(name)

    if (applied) continue

    const sql = await readFile(path.join(databaseDirectory, 'schema', name), 'utf8')
    database.transaction(() => {
      database.exec(sql)
      database.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(name)
    })()
    console.log(`Applied database migration: ${name}`)
  }

  const seedFiles = (await readdir(path.join(databaseDirectory, 'seeds')))
    .filter((name) => name.endsWith('.sql'))
    .sort()

  for (const name of seedFiles) {
    const sql = await readFile(path.join(databaseDirectory, 'seeds', name), 'utf8')
    database.exec(sql)
    console.log(`Loaded database seed: ${name}`)
  }

  console.log(`SQLite database ready: ${databasePath}`)
} finally {
  database.close()
}
