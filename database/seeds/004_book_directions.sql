INSERT OR IGNORE INTO book_direction_relations
    (book_id, direction_id, relation_type, note)
SELECT b.id, d.id, relations.relation_type, relations.note
FROM (
    SELECT '梦的解析' AS book_title, 'id' AS direction_code, 'related' AS relation_type,
           '讨论梦与潜意识欲望的关系。' AS note
    UNION ALL
    SELECT '自我与防御机制', 'ego', 'related', '重点讨论自我与心理防御机制。'
    UNION ALL
    SELECT '通识：学问的门类', 'id', 'overview', '精神分析学章节的概览资料。'
    UNION ALL
    SELECT '通识：学问的门类', 'ego', 'overview', '精神分析学章节的概览资料。'
    UNION ALL
    SELECT '通识：学问的门类', 'superego', 'overview', '精神分析学章节的概览资料。'
) AS relations
JOIN books b ON b.title = relations.book_title
JOIN psychic_directions d ON d.code = relations.direction_code;
