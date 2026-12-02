PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS dream_mechanisms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dream_symbols (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL UNIQUE,
    manifest TEXT NOT NULL,
    latent TEXT NOT NULL,
    mechanism_id INTEGER NOT NULL,
    source_id INTEGER,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mechanism_id) REFERENCES dream_mechanisms(id) ON DELETE RESTRICT,
    FOREIGN KEY (source_id) REFERENCES source_items(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_dream_symbols_mechanism
    ON dream_symbols(mechanism_id);
