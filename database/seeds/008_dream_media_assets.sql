PRAGMA foreign_keys = ON;

-- 将梦境意象与心理机制的配图统一写入 media_assets 表，便于后续集中增删与管理
INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT
    'dream_symbol',
    id,
    title || '梦境配图',
    'illustration',
    'image/png',
    image,
    title || '梦境意象插画',
    'ruya.co (CC BY 4.0)',
    sort_order,
    'published'
FROM dream_symbols
WHERE image IS NOT NULL AND image != '';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT
    'dream_mechanism',
    id,
    name || '机制配图',
    'illustration',
    'image/png',
    image,
    name || '心理机制插画',
    'ruya.co (CC BY 4.0)',
    sort_order,
    'published'
FROM dream_mechanisms
WHERE image IS NOT NULL AND image != '';
