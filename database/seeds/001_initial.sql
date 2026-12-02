PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO psychic_directions
    (code, name_cn, name_en, principle, description, sort_order)
VALUES
    ('id', '本我', 'Id', '快乐原则', '代表原始欲望、本能需求与即时满足的倾向。', 1),
    ('ego', '自我', 'Ego', '现实原则', '协调本能需求、现实环境与内在规范。', 2),
    ('superego', '超我', 'Superego', '道德原则', '代表内化的道德规范、理想与价值要求。', 3);

INSERT OR IGNORE INTO concepts
    (direction_id, slug, title, description, sort_order)
SELECT id, 'instant-gratification', '即时满足', '本我追求欲望与冲动的即时释放，不考虑现实条件与道德限制。', 1
FROM psychic_directions WHERE code = 'id';

INSERT OR IGNORE INTO concepts
    (direction_id, slug, title, description, sort_order)
SELECT id, 'primary-instinct', '原始本能', '本我代表人格中最原始、深层的本能与欲望。', 2
FROM psychic_directions WHERE code = 'id';

INSERT OR IGNORE INTO concepts
    (direction_id, slug, title, description, sort_order)
SELECT id, 'reality-coordination', '现实协调', '自我负责在本能需求、现实限制和内在规范之间寻找可行的平衡。', 1
FROM psychic_directions WHERE code = 'ego';

INSERT OR IGNORE INTO concepts
    (direction_id, slug, title, description, sort_order)
SELECT id, 'defense-mechanisms', '心理防御机制', '压抑、投射、升华等机制用于应对冲突、不适感和焦虑。', 2
FROM psychic_directions WHERE code = 'ego';

INSERT OR IGNORE INTO concepts
    (direction_id, slug, title, description, sort_order)
SELECT id, 'moral-standard', '道德规范', '超我代表从父母与社会内化而来的道德要求和理想标准。', 1
FROM psychic_directions WHERE code = 'superego';

INSERT OR IGNORE INTO concepts
    (direction_id, slug, title, description, sort_order)
SELECT id, 'guilt-and-ideal', '内疚与理想自我', '超我通过良心、内疚感和理想自我评估行为与标准是否一致。', 2
FROM psychic_directions WHERE code = 'superego';

INSERT OR IGNORE INTO authors
    (name, name_en, nationality)
VALUES
    ('布洛伊尔', 'Josef Breuer', '奥地利'),
    ('弗洛伊德', 'Sigmund Freud', '奥地利'),
    ('荣格', 'Carl Gustav Jung', '瑞士'),
    ('阿德勒', 'Alfred Adler', '奥地利'),
    ('安娜·弗洛伊德', 'Anna Freud', '奥地利'),
    ('拉康', 'Jacques Lacan', '法国'),
    ('茂木健一郎', 'Kenichiro Mogi', '日本');

INSERT OR IGNORE INTO books
    (title, original_title, publication_year, publisher, language, description)
VALUES
    ('癔症研究', NULL, 1895, NULL, '德语', '布洛伊尔与弗洛伊德合著。'),
    ('梦的解析', NULL, 1900, NULL, '德语', '弗洛伊德关于梦与潜意识的经典著作。'),
    ('自我与防御机制', NULL, 1936, NULL, '德语', '安娜·弗洛伊德系统整理心理防御机制及其儿童分析应用。'),
    ('镜像阶段', NULL, 1949, NULL, '法语', '拉康以结构主义和符号论重新理解精神分析。'),
    ('自卑与超越', NULL, 1932, NULL, '德语', '阿德勒讨论自卑感、生活目标与个人超越。'),
    ('人及其象征', NULL, 1964, NULL, '英语', '荣格阐释集体潜意识、梦与原型象征。'),
    ('通识：学问的门类', NULL, NULL, NULL, '日语', '精神分析学章节收录了精神分析的基本问题与人物脉络。');

INSERT OR IGNORE INTO book_authors (book_id, author_id, role, author_order)
SELECT b.id, a.id, 'author', 1
FROM books b
JOIN authors a ON (
    (b.title = '癔症研究' AND a.name = '弗洛伊德')
    OR (b.title = '梦的解析' AND a.name = '弗洛伊德')
    OR (b.title = '自我与防御机制' AND a.name = '安娜·弗洛伊德')
    OR (b.title = '镜像阶段' AND a.name = '拉康')
    OR (b.title = '自卑与超越' AND a.name = '阿德勒')
    OR (b.title = '人及其象征' AND a.name = '荣格')
);

INSERT OR IGNORE INTO book_authors (book_id, author_id, role, author_order)
SELECT b.id, a.id, 'editor', 1
FROM books b
JOIN authors a ON a.name = '茂木健一郎'
WHERE b.title = '通识：学问的门类';

DELETE FROM book_authors
WHERE role = 'author'
  AND author_id = (SELECT id FROM authors WHERE name = '茂木健一郎')
  AND book_id = (SELECT id FROM books WHERE title = '通识：学问的门类');

INSERT OR IGNORE INTO book_authors (book_id, author_id, role, author_order)
SELECT b.id, a.id, 'co_author', 1
FROM books b
JOIN authors a ON a.name = '布洛伊尔'
WHERE b.title = '癔症研究';

INSERT OR IGNORE INTO chapters
    (book_id, title, chapter_number, page_start, page_end, summary, sort_order)
SELECT id, '精神分析学', NULL, 84, 88, '介绍精神分析学的基本概念、人物与理论发展。', 1
FROM books WHERE title = '通识：学问的门类';

INSERT OR IGNORE INTO chapters
    (book_id, title, chapter_number, page_start, page_end, summary, sort_order)
SELECT id, '精神分析学补充资料', NULL, 100, 100, '精神分析学相关补充资料。', 2
FROM books WHERE title = '通识：学问的门类';
