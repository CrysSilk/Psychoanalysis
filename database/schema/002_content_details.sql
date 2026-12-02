ALTER TABLE psychic_directions ADD COLUMN detail TEXT;
ALTER TABLE psychic_directions ADD COLUMN tension TEXT;
ALTER TABLE psychic_directions ADD COLUMN principle_en TEXT;

CREATE TABLE thinker_profiles (
    author_id INTEGER PRIMARY KEY,
    era TEXT NOT NULL,
    school TEXT NOT NULL,
    core_theory TEXT NOT NULL,
    intro TEXT NOT NULL,
    quote TEXT NOT NULL,
    reference_note TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE
);
