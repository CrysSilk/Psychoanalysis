PRAGMA foreign_keys = ON;

UPDATE psychic_directions
SET detail = '本我是人格中最原始、深层的部分，位于潜意识之中。它不考虑现实条件与道德限制，只追求冲动的即时释放与满足。',
    tension = '常与超我的道德要求产生冲突，需要自我在现实中寻找妥协的出口。',
    principle_en = 'Pleasure Principle'
WHERE code = 'id';

UPDATE psychic_directions
SET detail = '自我是人格中面向外部现实的协调者，横跨意识与潜意识。它通过理性思考、延迟满足与防御机制，在可行范围内回应本我的需求。',
    tension = '在“本我的冲动”、“超我的理想”与“外部现实的限制”三者之间持续寻求动态平衡。',
    principle_en = 'Reality Principle'
WHERE code = 'ego';

UPDATE psychic_directions
SET detail = '超我源于童年期对父母与社会规范的内化，包含“良心”与“自我理想”两个面向，用来评估行为是否符合道德与理想标准。',
    tension = '当自我或本我偏离其理想标准时，超我可能通过内疚感或自豪感来施加影响。',
    principle_en = 'Moral Principle'
WHERE code = 'superego';

INSERT OR IGNORE INTO thinker_profiles
    (author_id, era, school, core_theory, intro, quote, reference_note, sort_order)
SELECT id, '1880s-1890s', '精神分析学派（先驱）', '宣泄疗法（谈话疗法）、癔症的催眠治疗',
    '维也纳医生，弗洛伊德的挚友与合作者。与安娜·O 的治疗让他发现：让患者说出被压抑的记忆与情绪，症状便可缓解——这一“谈话治疗”成为精神分析的起点。',
    '谈话治疗：让被压抑的话语重见天日。', '《癔症研究》（与弗洛伊德合著）1895', 1
FROM authors WHERE name = '布洛伊尔';

INSERT OR IGNORE INTO thinker_profiles
    (author_id, era, school, core_theory, intro, quote, reference_note, sort_order)
SELECT id, '1890s-1930s', '精神分析学派', '潜意识（无意识）理论、梦的解析、人格结构（本我/自我/超我）',
    '精神分析学派创始人，原为维也纳神经科临床医生。通过对癔症与神经症患者的临床观察，创立“自由联想”疗法，提出“无意识”机制。梦在经典精神分析中被视为探索潜意识的重要入口。',
    '梦是通往潜意识的皇家大道。', '《癔症研究》（与布洛伊尔合著）；《梦的解析》1900', 2
FROM authors WHERE name = '弗洛伊德';

INSERT OR IGNORE INTO thinker_profiles
    (author_id, era, school, core_theory, intro, quote, reference_note, sort_order)
SELECT id, '1900s-1960s', '分析心理学', '集体潜意识、原型理论',
    '在弗洛伊德基础上发展出分析心理学。更关注人类共通的普遍性无意识——即“集体无意识”，并认为神话与梦是集体无意识的反映，扩展了梦的象征意义解读。',
    '向外看的人做着梦，向内看的人才是清醒的。', '《人及其象征》1964', 3
FROM authors WHERE name = '荣格';

INSERT OR IGNORE INTO thinker_profiles
    (author_id, era, school, core_theory, intro, quote, reference_note, sort_order)
SELECT id, '1910s-1930s', '个体心理学', '自卑与超越、生活风格',
    '弗洛伊德之后的重要继承者之一。阿德勒更注重社会性研究，强调社会因素与个人目标对心理发展的作用。',
    '重要的不是我们生来如何，而是我们如何使用与生俱来的东西。', '《自卑与超越》1932', 4
FROM authors WHERE name = '阿德勒';

INSERT OR IGNORE INTO thinker_profiles
    (author_id, era, school, core_theory, intro, quote, reference_note, sort_order)
SELECT id, '1930s-1980s', '自我心理学', '防御机制的系统化、儿童分析',
    '安娜·弗洛伊德将理论重心从“本我”转向“自我”，系统整理了压抑、投射、升华等防御机制，并把精神分析应用于儿童心理治疗。',
    '自我并非只是本我与外界之间的调停者，它有自己的防御与智慧。', '《自我与防御机制》1936', 5
FROM authors WHERE name = '安娜·弗洛伊德';

INSERT OR IGNORE INTO thinker_profiles
    (author_id, era, school, core_theory, intro, quote, reference_note, sort_order)
SELECT id, '1930s-1980s', '结构主义精神分析', '镜像阶段、无意识像语言一样结构',
    '20 世纪 50 年代以后，拉康以结构主义与符号论视点重新解读弗洛伊德，代表了对弗洛伊德理论的新的理解尝试。',
    '无意识像语言一样被结构化。', '《镜像阶段》1949', 6
FROM authors WHERE name = '拉康';
