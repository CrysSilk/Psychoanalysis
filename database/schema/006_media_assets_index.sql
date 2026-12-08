CREATE UNIQUE INDEX IF NOT EXISTS idx_media_assets_unique_portrait
    ON media_assets(entity_type, entity_id, file_type, title);
