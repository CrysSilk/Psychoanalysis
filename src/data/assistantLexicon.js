// “随身助手”使用的本地词表与可调权重
// 说明：这些规则只用于匹配站内科普内容偏好，不构成心理测量或诊断。

export const CONCERN_OPTIONS = [
  { id: 'academic_career', label: '学业 / 工作压力' },
  { id: 'relationships', label: '人际与亲密关系' },
  { id: 'family', label: '家庭与成长经历' },
  { id: 'self_identity', label: '自我认同' },
  { id: 'emotion_regulation', label: '情绪与压力' },
  { id: 'sleep_dreams', label: '睡眠与梦' },
  { id: 'future_choice', label: '方向与选择' },
  { id: 'knowledge', label: '纯兴趣探索' }
]

export const STATE_OPTIONS = [
  { id: 'calm', label: '状态平稳' },
  { id: 'stressed', label: '压力偏大' },
  { id: 'tired', label: '有些疲惫' },
  { id: 'confused', label: '有些迷茫' },
  { id: 'relation_tension', label: '关系紧张' },
  { id: 'sleep_issue', label: '睡眠受扰' },
  { id: 'low_mood', label: '情绪低落' },
  { id: 'curious', label: '好奇探索中' }
]

export const DREAM_EMOTION_OPTIONS = [
  { id: 'dream_fear', label: '恐惧' },
  { id: 'dream_anxiety', label: '焦虑' },
  { id: 'dream_calm', label: '平静' },
  { id: 'dream_nostalgia', label: '怀念' },
  { id: 'dream_joy', label: '愉悦' },
  { id: 'dream_confusion', label: '困惑' }
]

export const FOCUS_OPTIONS = [
  { id: 'balanced', label: '均衡探索' },
  { id: 'theory', label: '偏理论学习' },
  { id: 'self', label: '偏自我探索' }
]

export const THEME_AFFINITY = {
  academic_career: {
    label: '学业 / 工作压力',
    keywords: ['学业', '学习', '考试', '成绩', '作业', '论文', '工作', '加班', '绩效', '职场', '任务', 'ddl', 'deadline', '升学', '竞争'],
    directions: { ego: 0.75, superego: 0.25, id: 0 },
    mechanisms: { rationalization: 0.6, displacement: 0.35, sublimation: 0.25, repression: 0.2 }
  },
  relationships: {
    label: '人际与亲密关系',
    keywords: ['人际', '朋友', '同学', '恋人', '恋爱', '分手', '亲密', '社交', '关系', '相处', '孤独', '被评价', '同事', '误解'],
    directions: { ego: 0.45, superego: 0.35, id: 0.2 },
    mechanisms: { projection: 0.6, 'reaction-formation': 0.45, displacement: 0.25, 'turning-against-self': 0.25, 'projective-identification': 0.25 }
  },
  family: {
    label: '家庭与成长经历',
    keywords: ['家庭', '父母', '爸妈', '母亲', '父亲', '童年', '原生家庭', '小时候', '亲人', '长大', '管教', '期待'],
    directions: { superego: 0.55, ego: 0.3, id: 0.15 },
    mechanisms: { repression: 0.45, 'reaction-formation': 0.35, projection: 0.35, isolation: 0.2 }
  },
  self_identity: {
    label: '自我认同',
    keywords: ['自我', '我是谁', '认同', '身份', '价值', '意义', '自尊', '自信', '性格', '内在', '真实', '成为自己'],
    directions: { ego: 0.5, superego: 0.25, id: 0.25 },
    mechanisms: { isolation: 0.3, projection: 0.3, sublimation: 0.25, undoing: 0.15 }
  },
  emotion_regulation: {
    label: '情绪与压力',
    keywords: ['情绪', '焦虑', '紧张', '难过', '低落', '烦躁', '生气', '愤怒', '委屈', '压抑', '崩溃', '内耗', '疲惫', '不安', '恐惧'],
    directions: { ego: 0.5, id: 0.3, superego: 0.2 },
    mechanisms: { repression: 0.55, displacement: 0.45, denial: 0.35, rationalization: 0.3, 'reaction-formation': 0.3, sublimation: 0.35 }
  },
  sleep_dreams: {
    label: '睡眠与梦',
    keywords: ['梦', '噩梦', '失眠', '睡眠', '睡不着', '多梦', '醒来', '重复梦', '坠落', '飞翔', '蛇', '牙齿', '追赶', '水'],
    directions: { id: 0.5, ego: 0.25, superego: 0.25 },
    mechanisms: { condensation: 0.45, displacement: 0.45, symbolization: 0.45, 'secondary-revision': 0.35, 'wish-fulfillment': 0.3, 'archetypal-image': 0.25 }
  },
  future_choice: {
    label: '方向与选择',
    keywords: ['未来', '选择', '方向', '迷茫', '规划', '目标', '毕业', '转行', '决定', '不确定', '出路', '纠结'],
    directions: { ego: 0.65, superego: 0.2, id: 0.15 },
    mechanisms: { displacement: 0.3, sublimation: 0.35, rationalization: 0.3 }
  },
  knowledge: {
    label: '纯兴趣探索',
    keywords: ['了解', '学习', '科普', '理论', '精神分析', '知识', '阅读', '书', '兴趣', '学派'],
    directions: { ego: 0.34, id: 0.33, superego: 0.33 },
    mechanisms: { symbolization: 0.25, condensation: 0.25, sublimation: 0.2 }
  },
  calm: {
    label: '状态平稳',
    keywords: ['平稳', '平静', '放松', '稳定', '还好'],
    directions: { ego: 0.5, id: 0.25, superego: 0.25 },
    mechanisms: { sublimation: 0.25 }
  },
  stressed: {
    label: '压力偏大',
    keywords: ['压力', '紧绷', '喘不过气', '忙碌', '压得', '撑不住'],
    directions: { ego: 0.7, superego: 0.3, id: 0 },
    mechanisms: { rationalization: 0.45, displacement: 0.35, repression: 0.3 }
  },
  tired: {
    label: '有些疲惫',
    keywords: ['累', '疲惫', '没力气', '精疲力尽', '睡不醒', '耗竭'],
    directions: { ego: 0.6, id: 0.25, superego: 0.15 },
    mechanisms: { repression: 0.35, regression: 0.35, denial: 0.25 }
  },
  confused: {
    label: '有些迷茫',
    keywords: ['混乱', '不知道', '找不到方向', '犹豫', '没头绪'],
    directions: { ego: 0.55, superego: 0.25, id: 0.2 },
    mechanisms: { displacement: 0.35, isolation: 0.3, undoing: 0.2 }
  },
  relation_tension: {
    label: '关系紧张',
    keywords: ['吵架', '冲突', '冷战', '矛盾', '关系紧张', '分手', '被误解'],
    directions: { ego: 0.45, superego: 0.35, id: 0.2 },
    mechanisms: { projection: 0.6, 'reaction-formation': 0.45, 'projective-identification': 0.35, displacement: 0.25 }
  },
  sleep_issue: {
    label: '睡眠受扰',
    keywords: ['睡不着', '早醒', '睡眠不好', '熬夜', '惊醒', '睡不好'],
    directions: { ego: 0.4, id: 0.35, superego: 0.25 },
    mechanisms: { condensation: 0.35, displacement: 0.35, symbolization: 0.3, 'secondary-revision': 0.25 }
  },
  low_mood: {
    label: '情绪低落',
    keywords: ['低落', '开心不起来', '没兴趣', '无助', '沮丧', '想哭', '消沉'],
    directions: { ego: 0.4, superego: 0.3, id: 0.3 },
    mechanisms: { repression: 0.45, 'turning-against-self': 0.45, denial: 0.3, isolation: 0.3 }
  },
  curious: {
    label: '好奇探索中',
    keywords: ['好奇', '想了解', '探索', '有意思', '新鲜'],
    directions: { ego: 0.34, id: 0.33, superego: 0.33 },
    mechanisms: { symbolization: 0.3, condensation: 0.3, sublimation: 0.25 }
  },
  dream_fear: {
    label: '梦中的恐惧',
    keywords: ['害怕', '毛骨悚然', '吓醒', '惊恐'],
    directions: { ego: 0.5, id: 0.3, superego: 0.2 },
    mechanisms: { symbolization: 0.4, displacement: 0.35 }
  },
  dream_anxiety: {
    label: '梦中的焦虑',
    keywords: ['着急', '慌张', '焦虑', '担心'],
    directions: { ego: 0.55, superego: 0.25, id: 0.2 },
    mechanisms: { displacement: 0.4, repression: 0.3, symbolization: 0.3 }
  },
  dream_calm: {
    label: '梦中的平静',
    keywords: ['安宁', '安心', '舒服'],
    directions: { ego: 0.45, id: 0.3, superego: 0.25 },
    mechanisms: { sublimation: 0.3, 'wish-fulfillment': 0.25 }
  },
  dream_nostalgia: {
    label: '梦中的怀念',
    keywords: ['思念', '怀念', '想念', '过去'],
    directions: { ego: 0.4, id: 0.3, superego: 0.3 },
    mechanisms: { condensation: 0.35, symbolization: 0.3 }
  },
  dream_joy: {
    label: '梦中的愉悦',
    keywords: ['开心', '快乐', '自由', '轻松', '愉快'],
    directions: { id: 0.5, ego: 0.3, superego: 0.2 },
    mechanisms: { 'wish-fulfillment': 0.45, symbolization: 0.2, sublimation: 0.2 }
  },
  dream_confusion: {
    label: '梦中的困惑',
    keywords: ['奇怪', '荒诞', '困惑', '离奇'],
    directions: { ego: 0.4, id: 0.3, superego: 0.3 },
    mechanisms: { condensation: 0.4, displacement: 0.35, 'secondary-revision': 0.25 }
  }
}

export const THEME_LABELS = Object.fromEntries(
  [...CONCERN_OPTIONS, ...STATE_OPTIONS, ...DREAM_EMOTION_OPTIONS].map((item) => [item.id, item.label])
)

// 用于从人物/书籍文本中补充主题线索的关键词（与主题定义保持一致）
export const THEME_KEYWORDS = Object.fromEntries(
  Object.entries(THEME_AFFINITY).map(([id, item]) => [id, item.keywords || []])
)

// 20 位理论人物的主题侧重与人格方向偏好（以数据库 name 字段关联）
export const THINKER_AFFINITY = {
  布洛伊尔: {
    directions: { ego: 0.55, superego: 0.25, id: 0.2 },
    themes: ['emotion_regulation', 'family', 'relationships']
  },
  弗洛伊德: {
    directions: { id: 0.5, ego: 0.3, superego: 0.2 },
    themes: ['sleep_dreams', 'emotion_regulation', 'family', 'self_identity']
  },
  荣格: {
    directions: { id: 0.4, ego: 0.3, superego: 0.3 },
    themes: ['sleep_dreams', 'self_identity', 'knowledge']
  },
  阿德勒: {
    directions: { ego: 0.55, superego: 0.15, id: 0.3 },
    themes: ['academic_career', 'future_choice', 'self_identity', 'family']
  },
  '安娜·弗洛伊德': {
    directions: { ego: 0.65, superego: 0.25, id: 0.1 },
    themes: ['emotion_regulation', 'academic_career', 'relationships']
  },
  拉康: {
    directions: { ego: 0.35, superego: 0.35, id: 0.3 },
    themes: ['self_identity', 'relationships', 'knowledge']
  },
  卡尔·亚伯拉罕: {
    directions: { id: 0.5, ego: 0.25, superego: 0.25 },
    themes: ['emotion_regulation', 'family']
  },
  费伦齐: {
    directions: { ego: 0.4, id: 0.3, superego: 0.3 },
    themes: ['relationships', 'family', 'emotion_regulation']
  },
  奥托·兰克: {
    directions: { ego: 0.35, id: 0.35, superego: 0.3 },
    themes: ['family', 'self_identity', 'future_choice']
  },
  欧内斯特·琼斯: {
    directions: { id: 0.4, ego: 0.35, superego: 0.25 },
    themes: ['sleep_dreams', 'knowledge']
  },
  梅兰妮·克莱因: {
    directions: { ego: 0.35, superego: 0.35, id: 0.3 },
    themes: ['family', 'relationships', 'emotion_regulation']
  },
  温尼科特: {
    directions: { ego: 0.45, superego: 0.35, id: 0.2 },
    themes: ['family', 'relationships', 'self_identity', 'sleep_dreams']
  },
  霍妮: {
    directions: { ego: 0.45, superego: 0.35, id: 0.2 },
    themes: ['relationships', 'academic_career', 'emotion_regulation', 'self_identity']
  },
  沙利文: {
    directions: { ego: 0.4, superego: 0.3, id: 0.3 },
    themes: ['relationships', 'self_identity']
  },
  弗洛姆: {
    directions: { ego: 0.4, superego: 0.3, id: 0.3 },
    themes: ['relationships', 'future_choice', 'self_identity', 'knowledge']
  },
  埃里克森: {
    directions: { ego: 0.6, superego: 0.2, id: 0.2 },
    themes: ['self_identity', 'future_choice', 'family', 'academic_career']
  },
  鲍尔比: {
    directions: { ego: 0.45, superego: 0.3, id: 0.25 },
    themes: ['family', 'relationships', 'emotion_regulation']
  },
  科胡特: {
    directions: { ego: 0.5, superego: 0.3, id: 0.2 },
    themes: ['self_identity', 'relationships', 'emotion_regulation']
  },
  比昂: {
    directions: { ego: 0.35, superego: 0.35, id: 0.3 },
    themes: ['sleep_dreams', 'emotion_regulation', 'self_identity']
  },
  克恩贝格: {
    directions: { ego: 0.35, superego: 0.35, id: 0.3 },
    themes: ['relationships', 'self_identity', 'emotion_regulation']
  }
}

// 人物未列入上表时的兜底：按学派的粗粒度方向映射
export const SCHOOL_DIRECTION_HINTS = {
  精神分析: { id: 0.45, ego: 0.3, superego: 0.25 },
  分析心理学: { id: 0.4, ego: 0.3, superego: 0.3 },
  个体心理学: { ego: 0.55, superego: 0.15, id: 0.3 },
  自我心理学: { ego: 0.65, superego: 0.25, id: 0.1 },
  客体关系: { ego: 0.4, superego: 0.35, id: 0.25 },
  社会文化: { ego: 0.45, superego: 0.35, id: 0.2 },
  依恋理论: { ego: 0.45, superego: 0.3, id: 0.25 },
  自体心理学: { ego: 0.5, superego: 0.3, id: 0.2 },
  后克莱因: { ego: 0.35, superego: 0.35, id: 0.3 },
  结构主义: { ego: 0.35, superego: 0.35, id: 0.3 }
}

// 书籍主题提示：标题 -> 主题与机制；没有命中的新书会退回数据库文本匹配
export const BOOK_HINTS = {
  癔症研究: {
    themes: { emotion_regulation: 1, relationships: 0.7, family: 0.6, knowledge: 0.3 },
    mechanisms: ['conversion', 'repression']
  },
  梦的解析: {
    themes: { sleep_dreams: 1, emotion_regulation: 0.5, self_identity: 0.4, knowledge: 0.3 },
    mechanisms: ['condensation', 'displacement', 'symbolization', 'wish-fulfillment']
  },
  自卑与超越: {
    themes: { academic_career: 0.8, future_choice: 0.9, self_identity: 0.9, relationships: 0.5 },
    mechanisms: ['sublimation']
  },
  自我与防御机制: {
    themes: { emotion_regulation: 1, academic_career: 0.6, relationships: 0.6, self_identity: 0.4 },
    mechanisms: ['repression', 'projection', 'rationalization', 'sublimation', 'denial', 'reaction-formation']
  },
  镜像阶段: {
    themes: { self_identity: 1, relationships: 0.6, knowledge: 0.4 },
    mechanisms: []
  },
  人及其象征: {
    themes: { sleep_dreams: 1, self_identity: 0.8, knowledge: 0.4 },
    mechanisms: ['symbolization', 'archetypal-image', 'dream-compensation']
  },
  '通识：学问的门类': {
    themes: { knowledge: 1, sleep_dreams: 0.3, self_identity: 0.3 },
    mechanisms: ['symbolization', 'condensation']
  }
}

// 梦境意象常见表达，用于从用户梦境片段中做本地匹配
export const DREAM_SYMBOL_SYNONYMS = {
  坠落: ['坠落', '掉下', '跌落', '从高处'],
  飞翔: ['飞翔', '飞行', '飞起来', '在空中飞'],
  俄狄浦斯情结: ['俄狄浦斯', '恋母', '恋父'],
  被追赶: ['追赶', '被追', '逃跑', '逃命'],
  牙齿脱落: ['牙齿', '牙掉', '掉牙'],
  考试迟到: ['考试', '迟到', '考场', '交卷'],
  溺水: ['溺水', '沉入水', '淹水', '无法呼吸'],
  赤身裸体: ['赤身', '裸体', '没穿衣服', '赤裸'],
  无法动弹: ['无法动弹', '动不了', '僵住', '僵硬'],
  回到过去的家: ['老家', '老房子', '过去的家', '童年住过'],
  迷路: ['迷路', '找不到路'],
  被蛇缠绕: ['蛇'],
  多出的密室: ['密室', '多出一间', '额外房间'],
  与逝去的亲人重逢: ['逝去', '去世', '已故', '重逢'],
  电梯坠落: ['电梯'],
  坐过站: ['坐过站', '错过站', '坐错车', '下错车'],
  找不到厕所: ['厕所', '洗手间'],
  同一幕反复重演: ['反复', '重演', '循环'],
  情节无缝衔接: ['衔接', '跳转', '突兀'],
  洪水上涨: ['洪水', '大水', '水漫', '上涨']
}

// 20 个心理机制的白话短句与中文名（用于画像卡片与实时预览）
export const MECHANISM_PLAIN = {
  condensation: '把几件事悄悄揉进同一个画面。',
  displacement: '真正的在意，常被转移到别处。',
  symbolization: '用一幅画面，替说不出口的感受发言。',
  'secondary-revision': '醒来后，大脑把梦整理成故事。',
  repression: '把太难受的念头推到意识门外。',
  denial: '不是不知道，是暂时还不敢承认。',
  projection: '把不愿面对的部分，看成别人的样子。',
  'reaction-formation': '越在意，越用相反的态度保护自己。',
  rationalization: '为难以接受的事找个合理说法。',
  sublimation: '把无处安放的能量变成创作与行动。',
  regression: '压力太大时，退回更安全的旧方式。',
  undoing: '用一个小动作，抵消心里的不安。',
  isolation: '把想法和感受分开，只留下道理。',
  'turning-against-self': '本该朝外的气，最后落在自己身上。',
  'wish-fulfillment': '梦里如愿的片刻，藏着白天的愿望。',
  'dream-compensation': '梦补上白天忽略的那一面。',
  'archetypal-image': '梦里的形象，像古老故事里的角色。',
  'alpha-function': '把难消化的情绪，变成可思考的东西。',
  conversion: '心理冲突有时会借身体发出声音。',
  'projective-identification': '把自己的感受放进关系，期待对方也懂。'
}

export const THINKER_PLAIN = {
  布洛伊尔: '把说不出的痛苦，说成可以听见的话。',
  弗洛伊德: '梦是通往潜意识的一条路。',
  荣格: '梦里的原型，连着集体无意识。',
  阿德勒: '自卑可以成为向前的动力。',
  '安娜·弗洛伊德': '看见防御，就多了一种选择。',
  拉康: '无意识像语言一样被结构。',
  卡尔·亚伯拉罕: '抑郁背后，常藏着说不出的失落。',
  费伦齐: '治疗里，真实的关系本身就有力量。',
  奥托·兰克: '出生时的分离，是焦虑的原型。',
  欧内斯特·琼斯: '噩梦，是心灵在深夜的回声。',
  梅兰妮·克莱因: '婴儿用游戏，说出还不会说的话。',
  温尼科特: '足够好的抱持，让自我慢慢长出。',
  霍妮: '焦虑常来自文化与人际的拉扯。',
  沙利文: '自我，是在他人目光里长成的。',
  弗洛姆: '逃避自由，是因为害怕孤独。',
  埃里克森: '一生都在寻找“我是谁”。',
  鲍尔比: '依恋，是与生俱来的生存策略。',
  科胡特: '共情，让自体重新长出力量。',
  比昂: '梦，把经验变成可以思考的东西。',
  克恩贝格: '分裂与投射，写在关系的拉扯里。'
}

export const BOOK_PLAIN = {
  癔症研究: '从谈话开始，让被压抑的情绪有出口。',
  梦的解析: '读懂梦，是走近潜意识的第一步。',
  自卑与超越: '把自卑，变成向前的力量。',
  自我与防御机制: '看懂内心常用的保护方式。',
  镜像阶段: '在镜像里，重新认识“我是谁”。',
  人及其象征: '从梦与象征里，读懂集体无意识。',
  '通识：学问的门类': '快速认识精神分析的来龙去脉。'
}

export const MECHANISM_NAMES = {
  condensation: '凝缩',
  displacement: '移置',
  symbolization: '象征化',
  'secondary-revision': '润饰',
  repression: '压抑',
  denial: '否认',
  projection: '投射',
  'reaction-formation': '反向形成',
  rationalization: '合理化',
  sublimation: '升华',
  regression: '退行',
  undoing: '抵消',
  isolation: '隔离',
  'turning-against-self': '转向自身',
  'wish-fulfillment': '愿望满足',
  'dream-compensation': '梦的补偿',
  'archetypal-image': '原型意象',
  'alpha-function': 'α功能',
  conversion: '转换',
  'projective-identification': '投射性认同'
}

// 轻量“今日意象抽卡”卡片：无需打字也能留下一个潜意识线索
export const IMAGERY_CARDS = [
  {
    id: 'moon',
    label: '月光',
    subtitle: '潜意识潮汐',
    glyph: '☾',
    art: '/images/cards/moonlight.svg',
    phrase: '照亮那些白天没说出口的心事',
    themes: { emotion_regulation: 0.6, self_identity: 0.5, sleep_dreams: 0.35 }
  },
  {
    id: 'sea',
    label: '深海',
    subtitle: '沉没的记忆',
    glyph: '≈',
    art: '/images/cards/deep-sea.svg',
    phrase: '表面平静，底下藏着很深的感受',
    themes: { emotion_regulation: 0.7, sleep_dreams: 0.45, self_identity: 0.35 }
  },
  {
    id: 'door',
    label: '门',
    subtitle: '未知的边界',
    glyph: '◇',
    art: '/images/cards/door.svg',
    phrase: '站在选择与改变的门口，想再准备一下',
    themes: { future_choice: 0.8, self_identity: 0.4, academic_career: 0.3 }
  },
  {
    id: 'mirror',
    label: '镜子',
    subtitle: '自我与投射',
    glyph: '◈',
    art: '/images/cards/mirror.svg',
    phrase: '在别人的目光里，重新辨认自己',
    themes: { self_identity: 0.8, relationships: 0.45 }
  },
  {
    id: 'rain',
    label: '雨',
    subtitle: '情绪的释放',
    glyph: '⋮',
    art: '/images/cards/rain.svg',
    phrase: '情绪慢慢落下，需要一点被接住的空间',
    themes: { emotion_regulation: 0.7, tired: 0.3, family: 0.25 }
  },
  {
    id: 'lighthouse',
    label: '灯塔',
    subtitle: '超我的指引',
    glyph: '✦',
    art: '/images/cards/lighthouse.svg',
    phrase: '在不确定里，寻找一处稳定的光',
    themes: { future_choice: 0.65, self_identity: 0.45, knowledge: 0.3 }
  },
  {
    id: 'forest',
    label: '森林',
    subtitle: '迷失与本能',
    glyph: '♧',
    art: '/images/cards/forest.svg',
    phrase: '走进未知，也走进更真实的自己',
    themes: { self_identity: 0.55, family: 0.45, sleep_dreams: 0.3 }
  },
  {
    id: 'bird',
    label: '飞鸟',
    subtitle: '升华与自由',
    glyph: '⌁',
    art: '/images/cards/bird.svg',
    phrase: '想从熟悉的轨道里，飞出去看一看',
    themes: { future_choice: 0.6, relationships: 0.35, curious: 0.4 }
  }
]

export const CARD_BACK_ART = '/images/cards/card-back.svg'

// 仅用于提示支持性资源，不做任何自动推断
export const CRISIS_KEYWORDS = ['不想活', '自杀', '伤害自己', '自残', '活不下去', '结束生命']

// 可集中调节的算法权重
export const REPORT_WEIGHTS = {
  direction: { implicit: 0.35, theme: 0.65 },
  mechanism: { implicit: 0.3, theme: 0.35, symbol: 0.35 },
  thinker: { implicit: 0.25, theme: 0.45, direction: 0.3 },
  book: { content: 0.45, direction: 0.25, mechanism: 0.2, behavior: 0.1 }
}
