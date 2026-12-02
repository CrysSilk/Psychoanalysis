PRAGMA foreign_keys = ON;

-- 1. 梦的改装四种机制
INSERT OR IGNORE INTO dream_mechanisms
    (code, name, description, sort_order)
VALUES
    ('condensation', '凝缩', '将多个隐性元素压缩、合并为一个梦的意象。', 1),
    ('displacement', '移置', '将心理能量或重点从重要对象转移到不重要对象，以规避审查。', 2),
    ('symbolization', '象征化', '以象征性意象替代被压抑的隐性内容。', 3),
    ('secondary-revision', '润饰', '对梦的零散材料进行整理、合理化，使梦显得连贯。', 4);

-- 2. 文献摘录（source_items）
INSERT OR IGNORE INTO source_items
    (id, book_id, chapter_id, author_id, original_text, summary, page_start, page_end, verified, status)
SELECT
    1,
    b.id,
    c.id,
    a.id,
    '梦的工作通过凝缩、移置、象征化与润饰，将隐性梦思转化为显性梦境。',
    '《通识：学问的门类》“精神分析学”章节对梦的改装四种机制的归纳。',
    87,
    87,
    1,
    'published'
FROM books b
JOIN chapters c ON c.book_id = b.id AND c.title = '精神分析学'
JOIN authors a ON a.name = '茂木健一郎'
WHERE b.title = '通识：学问的门类';

INSERT OR IGNORE INTO source_items
    (id, book_id, author_id, original_text, summary, page_start, page_end, verified, status)
SELECT
    2,
    b.id,
    a.id,
    '梦是（被压抑的）愿望的满足。',
    '弗洛伊德在《梦的解析》中提出梦的本质是潜意识愿望的伪装满足。',
    NULL,
    NULL,
    1,
    'published'
FROM books b
JOIN authors a ON a.name = '弗洛伊德'
WHERE b.title = '梦的解析';

INSERT OR IGNORE INTO source_items
    (id, book_id, author_id, original_text, summary, page_start, page_end, verified, status)
SELECT
    3,
    b.id,
    a.id,
    '自我通过压抑、投射、升华等防御机制，在本我的冲动、超我的要求与外部现实之间维持平衡。',
    '安娜·弗洛伊德在《自我与防御机制》中系统化整理了自我的防御机制。',
    NULL,
    NULL,
    1,
    'published'
FROM books b
JOIN authors a ON a.name = '安娜·弗洛伊德'
WHERE b.title = '自我与防御机制';

-- 3. 人格维度与文献关联（direction_source_relations）
INSERT OR IGNORE INTO direction_source_relations
    (direction_id, source_id, concept_id, relation_type, note)
SELECT d.id, 2, NULL, 'supports', '梦作为潜意识与本我愿望的象征性出口'
FROM psychic_directions d WHERE d.code = 'id';

INSERT OR IGNORE INTO direction_source_relations
    (direction_id, source_id, concept_id, relation_type, note)
SELECT d.id, 3, c.id, 'supports', '自我在面对冲突时启用心理防御机制'
FROM psychic_directions d
LEFT JOIN concepts c ON c.direction_id = d.id AND c.slug = 'defense-mechanisms'
WHERE d.code = 'ego';

-- 4. 梦境意象（dream_symbols）
INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '坠落',
       '梦见从高处坠落，惊醒时身体一颤。',
       '在精神分析视角下，坠落常被视为对失控、失去支撑或安全感的焦虑的象征化表达。',
       m.id, 1, 1
FROM dream_mechanisms m WHERE m.code = 'symbolization';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '飞翔',
       '梦见在空中自由飞翔。',
       '可能关联渴望摆脱现实束缚、追求自由的愿望；相关心理能量被移置到“飞翔”这一中性意象上。',
       m.id, 1, 2
FROM dream_mechanisms m WHERE m.code = 'displacement';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '俄狄浦斯情结',
       '梦见与双亲之间出现矛盾、占有或对抗的情节。',
       '借古希腊神话《俄狄浦斯王》阐述儿童对双亲的矛盾心理（爱与憎）：对母亲一方的依恋与对同性父方的敌意，是所有文化中普遍存在的心理现象。',
       m.id, 1, 3
FROM dream_mechanisms m WHERE m.code = 'symbolization';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '被追赶',
       '梦见被不明的人或事物追赶，不停逃跑。',
       '可能关联现实压力、回避中的冲突或情绪。',
       m.id, 1, 4
FROM dream_mechanisms m WHERE m.code = 'displacement';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '牙齿脱落',
       '梦见牙齿松动、掉落。',
       '在理论视角下常被联系到失去控制感或形象焦虑（各流派解释差异较大）。',
       m.id, 1, 5
FROM dream_mechanisms m WHERE m.code = 'symbolization';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '考试迟到',
       '梦见考试找不到考场，或交卷前题目没做完。',
       '可能关联对评价的焦虑、对未完成事项的担忧。',
       m.id, 1, 6
FROM dream_mechanisms m WHERE m.code = 'condensation';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '溺水',
       '梦见沉入水中，无法呼吸，挣扎着向上。',
       '可能关联被情绪淹没的感受、现实中难以承受的压力。',
       m.id, 1, 7
FROM dream_mechanisms m WHERE m.code = 'symbolization';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '赤身裸体',
       '梦见在公众场合没有穿衣服，感到羞耻。',
       '可能关联害怕暴露缺点、担心被他人评价的焦虑。',
       m.id, 1, 8
FROM dream_mechanisms m WHERE m.code = 'symbolization';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '无法动弹',
       '梦见想逃跑或呼救，但身体僵住动不了。',
       '可能关联现实中的无力感、感到被束缚的处境。',
       m.id, 1, 9
FROM dream_mechanisms m WHERE m.code = 'displacement';

INSERT OR IGNORE INTO dream_symbols
    (title, manifest, latent, mechanism_id, source_id, sort_order)
SELECT '回到过去的家',
       '梦见回到童年住过的老房子。',
       '可能关联对过去的怀念、童年经历对现在的影响。',
       m.id, 1, 10
FROM dream_mechanisms m WHERE m.code = 'condensation';

-- 5. 补全思想家生卒年份
UPDATE authors SET birth_year = 1842, death_year = 1925 WHERE name = '布洛伊尔' AND birth_year IS NULL;
UPDATE authors SET birth_year = 1856, death_year = 1939 WHERE name = '弗洛伊德' AND birth_year IS NULL;
UPDATE authors SET birth_year = 1875, death_year = 1961 WHERE name = '荣格' AND birth_year IS NULL;
UPDATE authors SET birth_year = 1870, death_year = 1937 WHERE name = '阿德勒' AND birth_year IS NULL;
UPDATE authors SET birth_year = 1895, death_year = 1982 WHERE name = '安娜·弗洛伊德' AND birth_year IS NULL;
UPDATE authors SET birth_year = 1901, death_year = 1981 WHERE name = '拉康' AND birth_year IS NULL;
