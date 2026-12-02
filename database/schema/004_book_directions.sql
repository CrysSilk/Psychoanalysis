CREATE TABLE book_direction_relations (
    book_id INTEGER NOT NULL,
    direction_id INTEGER NOT NULL,
    relation_type TEXT NOT NULL DEFAULT 'related',
    note TEXT,
    PRIMARY KEY (book_id, direction_id),
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (direction_id) REFERENCES psychic_directions(id) ON DELETE CASCADE
);

CREATE INDEX idx_book_directions_direction
    ON book_direction_relations(direction_id);
