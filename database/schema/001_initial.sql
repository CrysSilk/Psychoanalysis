PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS psychic_directions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name_cn TEXT NOT NULL,
    name_en TEXT,
    principle TEXT,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    name_en TEXT,
    sort_name TEXT,
    birth_year INTEGER,
    death_year INTEGER,
    nationality TEXT,
    biography TEXT,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL UNIQUE,
    original_title TEXT,
    subtitle TEXT,
    publication_year INTEGER,
    publisher TEXT,
    language TEXT,
    isbn TEXT,
    cover_url TEXT,
    description TEXT,
    source_url TEXT,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS book_authors (
    book_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    role TEXT NOT NULL DEFAULT 'author',
    author_order INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (book_id, author_id, role),
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    parent_id INTEGER,
    title TEXT NOT NULL,
    chapter_number TEXT,
    section_number TEXT,
    page_start INTEGER,
    page_end INTEGER,
    summary TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES chapters(id) ON DELETE SET NULL,
    UNIQUE(book_id, title)
);

CREATE TABLE IF NOT EXISTS concepts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    direction_id INTEGER NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (direction_id) REFERENCES psychic_directions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS concept_relations (
    concept_id INTEGER NOT NULL,
    direction_id INTEGER NOT NULL,
    relation_type TEXT NOT NULL DEFAULT 'related',
    PRIMARY KEY (concept_id, direction_id),
    FOREIGN KEY (concept_id) REFERENCES concepts(id) ON DELETE CASCADE,
    FOREIGN KEY (direction_id) REFERENCES psychic_directions(id) ON DELETE CASCADE
);`

CREATE TABLE IF NOT EXISTS source_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER,
    chapter_id INTEGER,
    author_id INTEGER,
    original_text TEXT,
    summary TEXT,
    page_start INTEGER,
    page_end INTEGER,
    source_url TEXT,
    license TEXT,
    verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0, 1)),
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE SET NULL,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE SET NULL,
    FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS direction_source_relations (
    direction_id INTEGER NOT NULL,
    source_id INTEGER NOT NULL,
    concept_id INTEGER,
    relation_type TEXT NOT NULL DEFAULT 'supports',
    note TEXT,
    PRIMARY KEY (direction_id, source_id, relation_type),
    FOREIGN KEY (direction_id) REFERENCES psychic_directions(id) ON DELETE CASCADE,
    FOREIGN KEY (source_id) REFERENCES source_items(id) ON DELETE CASCADE,
    FOREIGN KEY (concept_id) REFERENCES concepts(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS media_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    title TEXT,
    file_type TEXT NOT NULL,
    mime_type TEXT,
    file_url TEXT NOT NULL,
    alt_text TEXT,
    license TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_concepts_direction
    ON concepts(direction_id);

CREATE INDEX IF NOT EXISTS idx_chapters_book
    ON chapters(book_id);

CREATE INDEX IF NOT EXISTS idx_source_items_book
    ON source_items(book_id);

CREATE INDEX IF NOT EXISTS idx_source_items_chapter
    ON source_items(chapter_id);

CREATE INDEX IF NOT EXISTS idx_direction_source_direction
    ON direction_source_relations(direction_id);
