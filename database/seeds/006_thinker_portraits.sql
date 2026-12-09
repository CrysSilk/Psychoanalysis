PRAGMA foreign_keys = ON;

DELETE FROM media_assets WHERE entity_type = 'author' AND file_type = 'portrait';

-- 真实人物画像（来源：Wikipedia / Wikimedia Commons）
INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '布洛伊尔人物画像', 'portrait', 'image/jpeg', '/images/portraits/breuer.jpg', '布洛伊尔真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Josef_Breuer)', 1, 'published'
FROM authors WHERE name = '布洛伊尔';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '弗洛伊德人物画像', 'portrait', 'image/jpeg', '/images/portraits/freud.jpg', '弗洛伊德真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Sigmund_Freud)', 2, 'published'
FROM authors WHERE name = '弗洛伊德';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '荣格人物画像', 'portrait', 'image/jpeg', '/images/portraits/jung.jpg', '荣格真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Carl_Jung)', 3, 'published'
FROM authors WHERE name = '荣格';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '阿德勒人物画像', 'portrait', 'image/png', '/images/portraits/adler.png', '阿德勒真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Alfred_Adler)', 4, 'published'
FROM authors WHERE name = '阿德勒';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '安娜·弗洛伊德人物画像', 'portrait', 'image/jpeg', '/images/portraits/anna-freud.jpg', '安娜·弗洛伊德真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Anna_Freud)', 5, 'published'
FROM authors WHERE name = '安娜·弗洛伊德';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '拉康人物画像', 'portrait', 'image/jpeg', '/images/portraits/lacan.jpg', '拉康真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Jacques_Lacan)', 6, 'published'
FROM authors WHERE name = '拉康';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '卡尔·亚伯拉罕人物画像', 'portrait', 'image/jpeg', '/images/portraits/abraham.jpg', '卡尔·亚伯拉罕真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Karl_Abraham)', 7, 'published'
FROM authors WHERE name = '卡尔·亚伯拉罕';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '费伦齐人物画像', 'portrait', 'image/jpeg', '/images/portraits/ferenczi.jpg', '费伦齐真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/S%C3%A1ndor_Ferenczi)', 8, 'published'
FROM authors WHERE name = '费伦齐';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '奥托·兰克人物画像', 'portrait', 'image/png', '/images/portraits/rank.png', '奥托·兰克真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Otto_Rank)', 9, 'published'
FROM authors WHERE name = '奥托·兰克';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '欧内斯特·琼斯人物画像', 'portrait', 'image/png', '/images/portraits/jones.png', '欧内斯特·琼斯真实历史肖像', 'User provided historical portrait', 10, 'published'
FROM authors WHERE name = '欧内斯特·琼斯';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '梅兰妮·克莱因人物画像', 'portrait', 'image/jpeg', '/images/portraits/klein.jpg', '梅兰妮·克莱因真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Melanie_Klein)', 11, 'published'
FROM authors WHERE name = '梅兰妮·克莱因';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '温尼科特人物画像', 'portrait', 'image/jpeg', '/images/portraits/winnicott.jpg', '温尼科特真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Donald_Winnicott)', 12, 'published'
FROM authors WHERE name = '温尼科特';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '霍妮人物画像', 'portrait', 'image/jpeg', '/images/portraits/horney.jpg', '霍妮真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Karen_Horney)', 13, 'published'
FROM authors WHERE name = '霍妮';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '沙利文人物画像', 'portrait', 'image/png', '/images/portraits/sullivan.png', '沙利文真实历史肖像', 'User provided historical portrait', 14, 'published'
FROM authors WHERE name = '沙利文';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '弗洛姆人物画像', 'portrait', 'image/jpeg', '/images/portraits/fromm.jpg', '弗洛姆真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Erich_Fromm)', 15, 'published'
FROM authors WHERE name = '弗洛姆';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '埃里克森人物画像', 'portrait', 'image/jpeg', '/images/portraits/erikson.jpg', '埃里克森真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Erik_Erikson)', 16, 'published'
FROM authors WHERE name = '埃里克森';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '鲍尔比人物画像', 'portrait', 'image/jpeg', '/images/portraits/bowlby.jpg', '鲍尔比真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/John_Bowlby)', 17, 'published'
FROM authors WHERE name = '鲍尔比';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '科胡特人物画像', 'portrait', 'image/jpeg', '/images/portraits/kohut.jpg', '科胡特真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Heinz_Kohut)', 18, 'published'
FROM authors WHERE name = '科胡特';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '比昂人物画像', 'portrait', 'image/jpeg', '/images/portraits/bion.jpg', '比昂真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Wilfred_Bion)', 19, 'published'
FROM authors WHERE name = '比昂';

INSERT OR IGNORE INTO media_assets
    (entity_type, entity_id, title, file_type, mime_type, file_url, alt_text, license, sort_order, status)
SELECT 'author', id, '克恩贝格人物画像', 'portrait', 'image/jpeg', '/images/portraits/kernberg.jpg', '克恩贝格真实历史肖像', 'Wikipedia / Wikimedia Commons (https://en.wikipedia.org/wiki/Otto_F._Kernberg)', 20, 'published'
FROM authors WHERE name = '克恩贝格';

