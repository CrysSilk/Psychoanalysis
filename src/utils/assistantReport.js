import {
  THEME_AFFINITY,
  THEME_LABELS,
  THINKER_AFFINITY,
  SCHOOL_DIRECTION_HINTS,
  BOOK_HINTS,
  DREAM_SYMBOL_SYNONYMS,
  CRISIS_KEYWORDS,
  REPORT_WEIGHTS,
  FOCUS_OPTIONS,
  IMAGERY_CARDS,
  MECHANISM_PLAIN,
  MECHANISM_NAMES,
  THINKER_PLAIN,
  BOOK_PLAIN
} from '../data/assistantLexicon.js'
import { hasExplicitContent } from './assistantProfile.js'

const DIRECTION_CODES = ['id', 'ego', 'superego']
const DIRECTION_NAMES = { id: '本我', ego: '自我', superego: '超我' }

const DIRECTION_PLAIN = {
  id: '想要就立刻要，快乐原则推着你走。',
  ego: '在愿望和现实之间，你负责找平衡。',
  superego: '心里有个声音，总在说“你应该”。'
}

const ROUTE_INFO = {
  '/': '首页',
  '/guide': '基础概念',
  '/theories': '理论脉络',
  '/personality': '人格结构',
  '/dreams': '梦境探索',
  '/references': '参考资料',
  '/portrait': '探索画像'
}

const ROUTE_ORDER = ['/', '/guide', '/theories', '/personality', '/dreams', '/references', '/portrait']

const ROUTE_THEMES = {
  '/guide': { knowledge: 1, self_identity: 0.15 },
  '/theories': { knowledge: 0.8, self_identity: 0.15 },
  '/personality': { self_identity: 0.5, knowledge: 0.25 },
  '/dreams': { sleep_dreams: 1 },
  '/references': { knowledge: 0.7, self_identity: 0.15 }
}

const DIRECTION_MECH_FALLBACK = {
  id: { 'wish-fulfillment': 0.8, condensation: 0.6, displacement: 0.4 },
  ego: { rationalization: 0.6, sublimation: 0.5, repression: 0.4 },
  superego: { 'reaction-formation': 0.6, 'turning-against-self': 0.5, projection: 0.4 }
}

const DEFAULT_DIRECTIONS = { id: 1 / 3, ego: 1 / 3, superego: 1 / 3 }

const CLOUD_THEME_LABELS = {
  academic_career: '学业工作',
  relationships: '亲密关系',
  family: '原生家庭',
  self_identity: '自我认同',
  emotion_regulation: '情绪压力',
  sleep_dreams: '梦境',
  future_choice: '方向选择',
  knowledge: '好奇探索',
  calm: '平稳',
  stressed: '压力',
  tired: '疲惫',
  confused: '迷茫',
  relation_tension: '关系紧张',
  sleep_issue: '睡眠',
  low_mood: '低落',
  curious: '好奇',
  dream_fear: '恐惧',
  dream_anxiety: '焦虑',
  dream_calm: '平静',
  dream_nostalgia: '怀念',
  dream_joy: '愉悦',
  dream_confusion: '困惑'
}

const DREAM_MECHANISM_CODES = new Set([
  'condensation',
  'displacement',
  'symbolization',
  'secondary-revision',
  'wish-fulfillment',
  'dream-compensation',
  'archetypal-image'
])

const ARCHETYPE_TITLES = {
  id: {
    dream: ['深海造梦的漫游者', '炽热星云的造梦者', '本能潮汐的捕梦人'],
    defense: ['自由意志漫游者', '暗潮里的率真旅人', '不设防的星火旅人'],
    insight: ['深海本能的翻译者', '潮汐深处的译者', '把冲动写成星图的潜航者'],
    open: ['自由意志漫游者', '炽热星火的旅人', '不设防的潜航者']
  },
  ego: {
    dream: ['清醒的造梦者', '星海摆渡人', '月光下的造梦建筑师'],
    defense: ['温柔的秩序建筑师', '清醒的守门人', '暗流上的平衡者'],
    insight: ['深海秩序建筑师', '把情绪译成星光的人', '内在地图的测绘师'],
    open: ['清醒的平衡者', '星海间的摆渡人', '现实与梦境的建筑师']
  },
  superego: {
    dream: ['静夜造梦的守夜人', '星轨上的理想造梦者', '月光里的守则诗人'],
    defense: ['星轨守夜人', '内心圣殿的雕塑师', '温柔而坚定的守则编织者'],
    insight: ['静默星轨的诠释者', '把规范写成诗的人', '内心理想的守夜人'],
    open: ['静默的星轨守夜人', '内心理想的雕塑师', '温柔的守则编织者']
  }
}

const ARCHETYPE_TAGLINES = {
  id: '你心里有一团不肯熄灭的火，既想立刻出发，也怕灼伤自己。',
  ego: '你总在别人的期待和自己的愿望之间，悄悄寻找第三条路。',
  superego: '你对自己比谁都严格，却常在深夜听见另一个想被允许的声音。'
}

const ARCHETYPE_INSIGHTS = {
  id: '你靠真实的感受辨认方向，冲动不是缺点，只是需要被温柔地看见。',
  ego: '你习惯先权衡再行动，这让你可靠，也让你偶尔忘了自己真正想要什么。',
  superego: '你把“应该”背得很稳，却很少问一句：这些标准里，哪些真正属于我？'
}

function addValue(map, key, value) {
  if (!key || !Number.isFinite(value) || value <= 0) return
  map[key] = (map[key] || 0) + value
}

function hasPositive(map) {
  return Object.values(map || {}).some((value) => Number.isFinite(value) && value > 0.0001)
}

function normalizeScores(raw) {
  const keys = Object.keys(raw || {})
  if (!keys.length) return {}
  const max = Math.max(...keys.map((key) => Number(raw[key]) || 0), 0)
  const result = {}
  for (const key of keys) {
    result[key] = max > 0 ? Math.max(0, Number(raw[key]) || 0) / max : 0
  }
  return result
}

function weightedFuse(terms) {
  const active = terms
    .filter((term) => term && term.weight > 0 && hasPositive(term.scores))
    .map((term) => ({
      weight: term.weight,
      scores: normalizeScores(term.scores)
    }))

  if (!active.length) return {}

  const totalWeight = active.reduce((sum, term) => sum + term.weight, 0)
  const keys = new Set(active.flatMap((term) => Object.keys(term.scores)))
  const fused = {}

  for (const key of keys) {
    fused[key] = active.reduce(
      (sum, term) => sum + term.weight * (term.scores[key] || 0),
      0
    ) / totalWeight
  }

  return normalizeScores(fused)
}

function matchTextThemes(text) {
  const source = String(text || '').toLowerCase()
  const hits = {}
  if (!source.trim()) return hits

  for (const [themeId, item] of Object.entries(THEME_AFFINITY)) {
    let count = 0
    for (const keyword of item.keywords || []) {
      if (source.includes(keyword.toLowerCase())) count += 1
      if (count >= 3) break
    }
    if (count > 0) hits[themeId] = count
  }
  return hits
}

function average(values) {
  const valid = values.filter((value) => Number.isFinite(value))
  if (!valid.length) return 0
  return valid.reduce((sum, value) => sum + value, 0) / valid.length
}

function cosineSimilarity(a, b) {
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})])
  let dot = 0
  let magA = 0
  let magB = 0
  for (const key of keys) {
    const va = Number(a?.[key]) || 0
    const vb = Number(b?.[key]) || 0
    dot += va * vb
    magA += va * va
    magB += vb * vb
  }
  if (!magA || !magB) return 0
  return dot / Math.sqrt(magA * magB)
}

function clampPercent(value, fallback = 50) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(100, Math.max(0, Math.round(number)))
}

function getThinkerAffinity(thinker) {
  const fixed = THINKER_AFFINITY[thinker.name]
  if (fixed) return fixed

  const text = [thinker.school, thinker.core_theory, thinker.intro].filter(Boolean).join(' ')
  const hits = matchTextThemes(text)
  const themes = Object.entries(hits)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => id)

  let directions = null
  for (const [keyword, affinity] of Object.entries(SCHOOL_DIRECTION_HINTS)) {
    if (thinker.school && thinker.school.includes(keyword)) {
      directions = affinity
      break
    }
  }

  return {
    directions: directions || DEFAULT_DIRECTIONS,
    themes
  }
}

function getFocusLabel(focus) {
  return FOCUS_OPTIONS.find((item) => item.id === focus)?.label || '均衡探索'
}

function getImageryCard(id) {
  return IMAGERY_CARDS.find((item) => item.id === id) || null
}

export function computeExplorationProgress(profile) {
  const explicit = profile?.explicit || {}
  const implicit = profile?.implicit || {}
  const routes = implicit.routes || {}
  const hasRoute = (path) => {
    const stat = routes[path]
    return Boolean(stat && ((Number(stat.visits) || 0) > 0 || (Number(stat.activeMs) || 0) > 0))
  }

  const personalitySelected = DIRECTION_CODES.reduce(
    (sum, code) => sum + (Number(implicit.personality?.counts?.[code]) || 0),
    0
  )
  const dreamSignals =
    Object.keys(implicit.dreams?.filters || {}).length +
    (implicit.dreams?.searches?.length || 0) +
    (implicit.dreams?.resonated?.length || 0)
  const referenceSignals =
    Object.keys(implicit.references?.expanded || {}).length +
    (implicit.references?.searches?.length || 0) +
    Object.keys(implicit.references?.filters?.direction || {}).length

  const domains = [
    { id: 'foundations', label: '基础概念', lit: hasRoute('/guide') || Boolean(implicit.guide?.videoPlayed) },
    { id: 'theories', label: '理论脉络', lit: hasRoute('/theories') || hasPositive(implicit.thinkers || {}) },
    { id: 'personality', label: '人格结构', lit: hasRoute('/personality') || personalitySelected > 0 },
    { id: 'dreams', label: '梦境探索', lit: hasRoute('/dreams') || dreamSignals > 0 },
    { id: 'references', label: '参考资料', lit: hasRoute('/references') || referenceSignals > 0 },
    { id: 'self', label: '自我觉察', lit: hasExplicitContent(profile) || Boolean(explicit.todayImagery) }
  ]

  const litCount = domains.filter((item) => item.lit).length
  return {
    domains,
    litCount,
    total: domains.length,
    percent: Math.round((litCount / domains.length) * 100)
  }
}

function buildThemeWeights(profile) {
  const explicit = profile.explicit || {}
  const implicit = profile.implicit || {}
  const explicitWeights = {}
  const behaviorTextWeights = {}
  const routeWeights = {}

  for (const id of explicit.concerns || []) addValue(explicitWeights, id, 1.25)
  for (const id of explicit.states || []) addValue(explicitWeights, id, 1)
  for (const id of explicit.dreamEmotions || []) addValue(explicitWeights, id, 0.85)

  for (const [id, count] of Object.entries(matchTextThemes(explicit.selfText))) {
    addValue(explicitWeights, id, Math.min(count, 3) * 0.45)
  }
  for (const [id, count] of Object.entries(matchTextThemes(explicit.dreamText))) {
    addValue(explicitWeights, id, Math.min(count, 3) * 0.4)
  }
  if (typeof explicit.dreamText === 'string' && explicit.dreamText.trim()) {
    addValue(explicitWeights, 'sleep_dreams', 0.5)
  }

  for (const tag of [...(explicit.customConcerns || []), ...(explicit.customStates || [])]) {
    for (const [id, count] of Object.entries(matchTextThemes(tag))) {
      addValue(explicitWeights, id, Math.min(count, 2) * 0.55)
    }
  }

  const imageryCard = getImageryCard(explicit.todayImagery)
  if (imageryCard) {
    for (const [id, value] of Object.entries(imageryCard.themes || {})) {
      addValue(explicitWeights, id, value * 0.85)
    }
  }

  for (const search of implicit.dreams?.searches || []) {
    for (const [id, count] of Object.entries(matchTextThemes(search.q))) {
      addValue(behaviorTextWeights, id, Math.min(count, 2) * 0.12)
    }
  }
  for (const search of implicit.references?.searches || []) {
    for (const [id, count] of Object.entries(matchTextThemes(search.q))) {
      addValue(behaviorTextWeights, id, Math.min(count, 2) * 0.1)
    }
  }

  const routes = implicit.routes || {}
  for (const [path, themeMap] of Object.entries(ROUTE_THEMES)) {
    const stat = routes[path]
    if (!stat) continue
    const visits = Math.max(0, Number(stat.visits) || 0)
    const activeMs = Math.max(0, Number(stat.activeMs) || 0)
    const signal = Math.log1p(visits) + Math.min(activeMs, 180000) / 180000
    if (signal <= 0) continue
    for (const [themeId, multiplier] of Object.entries(themeMap)) {
      addValue(routeWeights, themeId, signal * multiplier * 0.22)
    }
  }

  const weights = {}
  for (const source of [explicitWeights, behaviorTextWeights, routeWeights]) {
    for (const [id, value] of Object.entries(source)) addValue(weights, id, value)
  }

  return { weights, explicitWeights, behaviorTextWeights, routeWeights }
}

function buildSpectrumSignals(profile) {
  const spectrum = profile.explicit?.spectrum || {}
  const reasonIntuition = clampPercent(spectrum.reasonIntuition, 50)
  const energy = clampPercent(spectrum.energy, 50)
  const t = (reasonIntuition - 50) / 50
  const directionRaw = {
    id: Math.max(0, t) * 0.8,
    ego: Math.max(0, -t) * 0.7,
    superego: Math.max(0, -t) * 0.25
  }
  const mechanismRaw = {}

  if (t > 0) {
    addValue(mechanismRaw, 'symbolization', t * 0.6)
    addValue(mechanismRaw, 'condensation', t * 0.45)
    addValue(mechanismRaw, 'displacement', t * 0.25)
  } else if (t < 0) {
    addValue(mechanismRaw, 'rationalization', -t * 0.6)
    addValue(mechanismRaw, 'sublimation', -t * 0.45)
    addValue(mechanismRaw, 'isolation', -t * 0.25)
  }

  const notes = []
  if (reasonIntuition >= 65) notes.push('此刻更愿意相信直觉与感受')
  else if (reasonIntuition <= 35) notes.push('此刻更习惯用思考安放情绪')
  else notes.push('此刻在感性与理性之间保持弹性')

  if (energy >= 65) notes.push('能量水位偏高，适合把想法落到行动')
  else if (energy <= 35) notes.push('能量水位偏低，先给自己留一点休息')
  else notes.push('能量水位平稳，按自己的节奏前进')

  return {
    reasonIntuition,
    energy,
    directionRaw,
    mechanismRaw,
    notes
  }
}

function collectDreamSignals(profile, context) {
  const symbols = context.symbols || []
  const symbolById = new Map(symbols.map((symbol) => [symbol.id, symbol]))
  const hits = new Map()

  const addSymbol = (id, weight, reason) => {
    const symbol = symbolById.get(id)
    if (!symbol) return
    const current = hits.get(id) || { weight: 0, reasons: [] }
    current.weight += weight
    if (reason && !current.reasons.includes(reason)) current.reasons.push(reason)
    hits.set(id, current)
  }

  const dreamText = String(profile.explicit?.dreamText || '').toLowerCase()
  if (dreamText.trim()) {
    for (const symbol of symbols) {
      const synonyms = DREAM_SYMBOL_SYNONYMS[symbol.title] || [symbol.title]
      if (synonyms.some((word) => word && dreamText.includes(word.toLowerCase()))) {
        addSymbol(symbol.id, 1.6, `梦境片段提及“${symbol.title}”`)
      }
    }
  }

  for (const search of profile.implicit?.dreams?.searches || []) {
    for (const id of search.matchedIds || []) {
      const symbol = symbolById.get(id)
      if (symbol) addSymbol(id, 0.65, `搜索“${search.q}”时命中“${symbol.title}”`)
    }
  }

  for (const id of profile.implicit?.dreams?.resonated || []) {
    const symbol = symbolById.get(id)
    if (symbol) addSymbol(id, 2.4, `你标记了“${symbol.title}”与你有共鸣`)
  }

  const symbolMechRaw = {}
  const matchedSymbols = []

  for (const [id, hit] of hits.entries()) {
    const symbol = symbolById.get(id)
    if (!symbol) continue
    const weight = Math.min(4.5, hit.weight)
    addValue(symbolMechRaw, symbol.mechanism_code, weight)
    matchedSymbols.push({
      id,
      title: symbol.title,
      mechanism: symbol.mechanism,
      mechanism_code: symbol.mechanism_code,
      weight,
      reasons: hit.reasons.slice(0, 2)
    })
  }

  matchedSymbols.sort((a, b) => b.weight - a.weight)

  const nameToCode = new Map((context.mechanisms || []).map((item) => [item.name, item.code]))
  const filterRaw = {}
  for (const [name, count] of Object.entries(profile.implicit?.dreams?.filters || {})) {
    const code = nameToCode.get(name)
    if (code && Number(count) > 0) {
      addValue(filterRaw, code, Math.log1p(Number(count)))
    }
  }

  return {
    filterRaw,
    symbolMechRaw,
    matchedSymbols: matchedSymbols.slice(0, 6),
    symbolById
  }
}

function collectImplicitSignals(profile, dreamSignals) {
  const implicit = profile.implicit || {}
  const directionRaw = { id: 0, ego: 0, superego: 0 }

  for (const code of DIRECTION_CODES) {
    const count = Number(implicit.personality?.counts?.[code]) || 0
    if (count > 0) directionRaw[code] += Math.log1p(count)
  }
  if (implicit.personality?.last && DIRECTION_CODES.includes(implicit.personality.last)) {
    const lastCount = Number(implicit.personality?.counts?.[implicit.personality.last]) || 0
    if (lastCount > 0) directionRaw[implicit.personality.last] += 0.35
  }
  for (const [code, count] of Object.entries(implicit.references?.filters?.direction || {})) {
    if (DIRECTION_CODES.includes(code) && Number(count) > 0) {
      directionRaw[code] += Math.log1p(Number(count)) * 0.6
    }
  }

  const thinkerRaw = {}
  for (const [id, count] of Object.entries(implicit.thinkers || {})) {
    if (Number(count) > 0) thinkerRaw[String(id)] = Math.log1p(Number(count))
  }

  const bookRaw = {}
  for (const [id, count] of Object.entries(implicit.references?.expanded || {})) {
    if (Number(count) > 0) bookRaw[String(id)] = Math.log1p(Number(count))
  }

  return {
    directionRaw,
    mechanismRaw: dreamSignals.filterRaw,
    thinkerRaw,
    bookRaw
  }
}

function buildThemeAffinityScores(themeWeights, context) {
  const directionRaw = { id: 0, ego: 0, superego: 0 }
  const mechanismRaw = {}
  const thinkerRaw = {}

  for (const [themeId, weight] of Object.entries(themeWeights)) {
    if (!(weight > 0)) continue
    const affinity = THEME_AFFINITY[themeId]
    if (!affinity) continue

    for (const code of DIRECTION_CODES) {
      addValue(directionRaw, code, weight * (affinity.directions?.[code] || 0))
    }
    for (const [code, value] of Object.entries(affinity.mechanisms || {})) {
      addValue(mechanismRaw, code, weight * value)
    }
  }

  for (const thinker of context.thinkers || []) {
    const affinity = getThinkerAffinity(thinker)
    let score = 0
    for (const themeId of affinity.themes || []) score += themeWeights[themeId] || 0
    if (score > 0) thinkerRaw[String(thinker.id)] = score
  }

  return { directionRaw, mechanismRaw, thinkerRaw }
}

function sortedThemeLabels(themeWeights, limit = 3) {
  return Object.entries(themeWeights)
    .filter(([, weight]) => weight > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => THEME_LABELS[id] || id)
}

function buildDirections({
  profile,
  context,
  themeWeights,
  implicitSignals,
  themeAffinity,
  spectrumSignals
}) {
  const fused = weightedFuse([
    { scores: implicitSignals.directionRaw, weight: REPORT_WEIGHTS.direction.implicit },
    { scores: themeAffinity.directionRaw, weight: REPORT_WEIGHTS.direction.theme },
    { scores: spectrumSignals.directionRaw, weight: 0.2 }
  ])

  const normalized = hasPositive(fused) ? fused : DEFAULT_DIRECTIONS
  const directionMeta = new Map((context.directions || []).map((item) => [item.code, item]))

  const results = DIRECTION_CODES.map((code) => {
    const meta = directionMeta.get(code)
    const name = meta?.name || DIRECTION_NAMES[code]
    const reasons = []
    const personalityCount = Number(profile.implicit?.personality?.counts?.[code]) || 0
    const filterCount = Number(profile.implicit?.references?.filters?.direction?.[code]) || 0

    if (personalityCount > 0) reasons.push(`你 ${personalityCount} 次选择了“${name}”方向`)
    if (filterCount > 0) reasons.push(`筛选参考资料时关注过“${name}”方向`)

    let topTheme = null
    let topThemeContribution = 0
    for (const [themeId, weight] of Object.entries(themeWeights)) {
      const contribution = weight * (THEME_AFFINITY[themeId]?.directions?.[code] || 0)
      if (contribution > topThemeContribution) {
        topThemeContribution = contribution
        topTheme = themeId
      }
    }
    if (topTheme && topThemeContribution > 0.05) {
      reasons.push(`你的自述与记录中出现了“${THEME_LABELS[topTheme]}”相关主题`)
    }
    if (!reasons.length) {
      if (hasPositive(themeWeights)) {
        reasons.push(`基于你在“${sortedThemeLabels(themeWeights, 1)[0] || '站内探索'}”上的浏览与记录`)
      } else {
        reasons.push('基于你在站内的探索轨迹')
      }
    }

    return {
      id: meta?.id ?? code,
      code,
      name,
      nameEn: meta?.name_en || '',
      plain: DIRECTION_PLAIN[code],
      principle: meta?.principle || '',
      description: meta?.description || '',
      detail: meta?.detail || '',
      tension: meta?.tension || '',
      concepts: meta?.concepts || [],
      score: Math.max(0, Number(normalized[code]) || 0),
      reasons: reasons.slice(0, 2)
    }
  })

  return results.sort(
    (a, b) => b.score - a.score || DIRECTION_CODES.indexOf(a.code) - DIRECTION_CODES.indexOf(b.code)
  )
}

function buildMechanisms({
  profile,
  context,
  themeWeights,
  implicitSignals,
  themeAffinity,
  dreamSignals,
  directionResults,
  spectrumSignals
}) {
  const directionFallback = {}
  for (const direction of directionResults) {
    const mapping = DIRECTION_MECH_FALLBACK[direction.code] || {}
    for (const [code, weight] of Object.entries(mapping)) {
      addValue(directionFallback, code, (direction.score || 0) * weight)
    }
  }

  const baseTerms = [
    { scores: implicitSignals.mechanismRaw, weight: REPORT_WEIGHTS.mechanism.implicit },
    { scores: themeAffinity.mechanismRaw, weight: REPORT_WEIGHTS.mechanism.theme },
    { scores: dreamSignals.symbolMechRaw, weight: REPORT_WEIGHTS.mechanism.symbol },
    { scores: spectrumSignals.mechanismRaw, weight: 0.15 }
  ]
  const hasDirectSignal = baseTerms.some((term) => hasPositive(term.scores))
  if (!hasDirectSignal) baseTerms.push({ scores: directionFallback, weight: 0.3 })

  const fused = weightedFuse(baseTerms)
  if (!hasPositive(fused)) return []

  const mechanisms = context.mechanisms || []
  const byCode = new Map(mechanisms.map((item) => [item.code, item]))
  const filterCounts = profile.implicit?.dreams?.filters || {}

  return Object.entries(fused)
    .filter(([code, score]) => score > 0.0001 && byCode.has(code))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([code, score]) => {
      const meta = byCode.get(code)
      const reasons = []

      if (Number(filterCounts[meta.name]) > 0) {
        reasons.push(`你在梦境筛选中关注过“${meta.name}”`)
      }

      let topTheme = null
      let topContribution = 0
      for (const [themeId, weight] of Object.entries(themeWeights)) {
        const contribution = weight * (THEME_AFFINITY[themeId]?.mechanisms?.[code] || 0)
        if (contribution > topContribution) {
          topContribution = contribution
          topTheme = themeId
        }
      }
      if (topTheme && topContribution > 0.05) {
        reasons.push(`你的记录中包含“${THEME_LABELS[topTheme]}”相关线索`)
      }

      const matchedTitles = dreamSignals.matchedSymbols
        .filter((item) => item.mechanism_code === code)
        .slice(0, 2)
        .map((item) => `“${item.title}”`)
      if (matchedTitles.length) {
        reasons.push(`梦境记录或共鸣意象包含${matchedTitles.join('、')}`)
      }

      if (!hasDirectSignal) {
        const topDirection = directionResults[0]
        if (topDirection) {
          reasons.push(`与你在“${DIRECTION_NAMES[topDirection.code]}”方向上的关注相近`)
        }
      }

      if (!reasons.length) reasons.push('作为理解心理机制的常见入口')

      return {
        id: meta.id,
        code: meta.code,
        name: meta.name,
        plain: MECHANISM_PLAIN[meta.code] || meta.desc,
        desc: meta.desc,
        category: meta.category,
        proposer: meta.proposer,
        image: meta.image || '',
        score,
        reasons: reasons.slice(0, 1)
      }
    })
}

function buildThinkers({
  profile,
  context,
  themeWeights,
  implicitSignals,
  themeAffinity,
  directionResults
}) {
  const directionNormalized = Object.fromEntries(directionResults.map((item) => [item.code, item.score]))
  const affinityByThinkerId = new Map()
  const directionAlignRaw = {}

  for (const thinker of context.thinkers || []) {
    const affinity = getThinkerAffinity(thinker)
    affinityByThinkerId.set(thinker.id, affinity)
    const directionSum = DIRECTION_CODES.reduce(
      (sum, code) => sum + (Number(affinity.directions?.[code]) || 0),
      0
    )
    if (directionSum > 0) {
      const dot = DIRECTION_CODES.reduce(
        (sum, code) => sum + (directionNormalized[code] || 0) * ((Number(affinity.directions?.[code]) || 0) / directionSum),
        0
      )
      if (dot > 0) directionAlignRaw[String(thinker.id)] = dot
    }
  }

  const fused = weightedFuse([
    { scores: implicitSignals.thinkerRaw, weight: REPORT_WEIGHTS.thinker.implicit },
    { scores: themeAffinity.thinkerRaw, weight: REPORT_WEIGHTS.thinker.theme },
    { scores: directionAlignRaw, weight: REPORT_WEIGHTS.thinker.direction }
  ])

  if (!hasPositive(fused)) return []

  const thinkerById = new Map((context.thinkers || []).map((item) => [String(item.id), item]))
  const topDirection = directionResults[0]

  return Object.entries(fused)
    .filter(([id, score]) => score > 0.0001 && thinkerById.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, score]) => {
      const thinker = thinkerById.get(id)
      const affinity = affinityByThinkerId.get(thinker.id) || getThinkerAffinity(thinker)
      const reasons = []
      const viewCount = Number(profile.implicit?.thinkers?.[id]) || 0

      if (viewCount > 0) reasons.push('你曾查看过 ta 的人物卡片')

      const overlapThemes = (affinity.themes || [])
        .filter((themeId) => (themeWeights[themeId] || 0) > 0)
        .sort((a, b) => (themeWeights[b] || 0) - (themeWeights[a] || 0))
        .slice(0, 2)
        .map((themeId) => THEME_LABELS[themeId] || themeId)
      if (overlapThemes.length) {
        reasons.push(`你对“${overlapThemes.join('、')}”等主题的关注，与 ta 的理论侧重相近`)
      }

      if (topDirection && Number(affinity.directions?.[topDirection.code]) >= 0.3) {
        reasons.push(`ta 的讨论常与“${DIRECTION_NAMES[topDirection.code]}”相关`)
      }

      if (!reasons.length) reasons.push('ta 的关注点与你的探索方向有交集')

      return {
        id: thinker.id,
        name: thinker.name,
        name_en: thinker.name_en || '',
        era: thinker.era || '',
        school: thinker.school || '',
        plain: THINKER_PLAIN[thinker.name] || (thinker.core_theory || '').slice(0, 25) || '顺着 ta 的问题继续往下读。',
        core_theory: thinker.core_theory || '',
        intro: thinker.intro || '',
        quote: thinker.quote || '',
        reference: thinker.reference || '',
        portrait_url: thinker.portrait_url || '',
        portrait_alt: thinker.portrait_alt || `${thinker.name}人物画像`,
        score,
        reasons: reasons.slice(0, 1)
      }
    })
}

function buildBookProfile(book, context) {
  const hint = BOOK_HINTS[book.title] || {}
  const themes = {}
  for (const [id, value] of Object.entries(hint.themes || {})) addValue(themes, id, value)

  const authorNames = (book.authors || []).map((item) => item.name).filter(Boolean)
  const chapterText = (book.chapters || [])
    .map((chapter) => `${chapter.title || ''} ${chapter.summary || ''}`)
    .join(' ')
  const text = [
    book.title,
    book.original_title,
    book.subtitle,
    book.description,
    ...authorNames,
    chapterText
  ]
    .filter(Boolean)
    .join(' ')

  for (const [id, count] of Object.entries(matchTextThemes(text))) {
    addValue(themes, id, Math.min(count, 2) * 0.5)
  }

  const mechanismCodes = new Set(hint.mechanisms || [])
  for (const mechanism of context.mechanisms || []) {
    if (mechanism.name && text.includes(mechanism.name)) mechanismCodes.add(mechanism.code)
  }

  return { themes, mechanismCodes, text }
}

function buildBooks({
  profile,
  context,
  themeWeights,
  implicitSignals,
  directionResults,
  mechanismResults
}) {
  const books = context.references || []
  if (!books.length) return []

  const userThemeVector = normalizeScores(themeWeights)
  const directionNormalized = Object.fromEntries(directionResults.map((item) => [item.code, item.score]))
  const mechanismNormalized = Object.fromEntries(mechanismResults.map((item) => [item.code, item.score]))
  const behaviorNormalized = normalizeScores(implicitSignals.bookRaw)
  const mechanismByCode = new Map((context.mechanisms || []).map((item) => [item.code, item]))
  const expandedCounts = profile.implicit?.references?.expanded || {}
  const clamp01 = (value) => Math.min(1, Math.max(0, Number(value) || 0))

  const candidates = books.map((book) => {
    const bookProfile = buildBookProfile(book, context)
    const contentScore = cosineSimilarity(userThemeVector, normalizeScores(bookProfile.themes))

    const linkedCodes = (book.directions || []).map((item) => item.code).filter(Boolean)
    let directionScore = 0
    if (linkedCodes.length) {
      directionScore = average(linkedCodes.map((code) => directionNormalized[code] || 0))
    } else {
      const firstAuthor = (book.authors || [])[0]?.name
      const authorAffinity = THINKER_AFFINITY[firstAuthor]?.directions
      if (authorAffinity) {
        const sum = DIRECTION_CODES.reduce((acc, code) => acc + (Number(authorAffinity[code]) || 0), 0)
        if (sum > 0) {
          directionScore = DIRECTION_CODES.reduce(
            (acc, code) => acc + (directionNormalized[code] || 0) * ((Number(authorAffinity[code]) || 0) / sum),
            0
          )
        }
      }
    }

    const mechanismCodes = [...bookProfile.mechanismCodes]
    const mechanismScore = mechanismCodes.length
      ? average(mechanismCodes.map((code) => mechanismNormalized[code] || 0))
      : 0
    const behaviorScore = Number(behaviorNormalized[String(book.id)]) || 0

    const fusedScore =
      clamp01(contentScore) * REPORT_WEIGHTS.book.content +
      clamp01(directionScore) * REPORT_WEIGHTS.book.direction +
      clamp01(mechanismScore) * REPORT_WEIGHTS.book.mechanism +
      clamp01(behaviorScore) * REPORT_WEIGHTS.book.behavior

    return { book, bookProfile, score: fusedScore, linkedCodes, behaviorScore }
  })

  const sorted = [...candidates].sort((a, b) => b.score - a.score || a.book.id - b.book.id)
  const selected = []
  const directionCounts = new Map()
  const authorCounts = new Map()
  const primaryDirection = (candidate) => candidate.linkedCodes[0] || null
  const primaryAuthor = (candidate) => (candidate.book.authors || [])[0]?.name || ''

  for (let pass = 0; pass < 2 && selected.length < 4; pass += 1) {
    for (const candidate of sorted) {
      if (selected.length >= 4) break
      if (selected.some((item) => item.book.id === candidate.book.id)) continue
      if (candidate.score <= 0.0001) continue

      const dir = primaryDirection(candidate)
      const author = primaryAuthor(candidate)
      if (
        pass === 0 &&
        ((dir && (directionCounts.get(dir) || 0) >= 2) ||
          (author && (authorCounts.get(author) || 0) >= 2))
      ) {
        continue
      }

      selected.push(candidate)
      if (dir) directionCounts.set(dir, (directionCounts.get(dir) || 0) + 1)
      if (author) authorCounts.set(author, (authorCounts.get(author) || 0) + 1)
    }
  }

  return selected.map(({ book, bookProfile, linkedCodes, behaviorScore, score }) => {
    const reasons = []
    const overlapThemes = Object.entries(bookProfile.themes)
      .map(([themeId, value]) => ({
        themeId,
        overlap: (userThemeVector[themeId] || 0) * value
      }))
      .filter((item) => item.overlap > 0.001)
      .sort((a, b) => b.overlap - a.overlap)
      .slice(0, 2)
      .map((item) => THEME_LABELS[item.themeId] || item.themeId)
    if (overlapThemes.length) {
      reasons.push(`适合正在关注“${overlapThemes.join('、')}”的你`)
    }

    if (linkedCodes.length) {
      const bestDirection = [...linkedCodes].sort(
        (a, b) => (directionNormalized[b] || 0) - (directionNormalized[a] || 0)
      )[0]
      if (bestDirection && (directionNormalized[bestDirection] || 0) > 0.15) {
        reasons.push(`与你在“${DIRECTION_NAMES[bestDirection]}”方向上的关注相呼应`)
      }
    }

    const matchedMechanisms = [...bookProfile.mechanismCodes]
      .filter((code) => (mechanismNormalized[code] || 0) > 0.1)
      .sort((a, b) => (mechanismNormalized[b] || 0) - (mechanismNormalized[a] || 0))
      .slice(0, 2)
      .map((code) => mechanismByCode.get(code)?.name)
      .filter(Boolean)
    if (matchedMechanisms.length) {
      reasons.push(`涉及你关注的“${matchedMechanisms.join('、')}”等机制`)
    }

    if (behaviorScore > 0 || Number(expandedCounts[String(book.id)]) > 0) {
      reasons.push('你曾在参考资料中展开过这本书')
    }

    if (!reasons.length) reasons.push('作为该主题的通识延伸阅读')

    const year = book.publication_year || book.year || null
    return {
      id: book.id,
      title: book.title,
      original_title: book.original_title || '',
      subtitle: book.subtitle || '',
      year,
      publication_year: year,
      publisher: book.publisher || '',
      plain: BOOK_PLAIN[book.title] || (book.description || '').slice(0, 25) || '作为这个主题的延伸阅读。',
      description: book.description || '',
      author: (book.authors || []).map((item) => item.name).filter(Boolean).join('、'),
      authors: book.authors || [],
      chapters: book.chapters || [],
      directions: book.directions || [],
      score,
      reasons: reasons.slice(0, 1)
    }
  })
}

function buildArchetype({ directions, mechanisms, themeWeights, spectrum }) {
  const primary = directions[0]?.code || 'ego'
  const topMechanism = mechanisms[0] || null
  let group = 'open'
  if (topMechanism) {
    if (DREAM_MECHANISM_CODES.has(topMechanism.code)) group = 'dream'
    else if (topMechanism.code === 'alpha-function') group = 'insight'
    else group = 'defense'
  }

  const pools = ARCHETYPE_TITLES[primary] || ARCHETYPE_TITLES.ego
  const pool = pools[group] || pools.open
  const variantIndex =
    ((topMechanism?.code?.length || 0) +
      Math.floor(spectrum.reasonIntuition / 34) +
      (directions[1]?.code?.length || 0)) %
    pool.length
  const title = pool[variantIndex]

  const topThemeLabel = sortedThemeLabels(themeWeights, 1)[0] || ''
  const tagline = ARCHETYPE_TAGLINES[primary] || ARCHETYPE_TAGLINES.ego
  const insight1 = ARCHETYPE_INSIGHTS[primary] || ARCHETYPE_INSIGHTS.ego
  let insight2

  if (group === 'dream') {
    insight2 = '梦境是你整理情绪与愿望的暗房，反复出现的意象往往比道理更早抵达你。'
  } else if (topMechanism) {
    insight2 = `你常调动的“${topMechanism.name}”，像是在替${topThemeLabel ? `“${topThemeLabel}”` : '那些说不出口的感受'}找一个安全的出口。`
  } else if (topThemeLabel) {
    insight2 = `最近“${topThemeLabel}”占据了你不少心力，先照顾好它，再谈改变。`
  } else {
    insight2 = '继续记录那些让你停顿的瞬间，它们会慢慢拼出更清晰的自己。'
  }

  return {
    title,
    tagline,
    insights: [insight1, insight2],
    emblem: primary === 'id' ? '☾' : primary === 'superego' ? '◇' : '✦',
    spectrumNotes: spectrum.notes,
    primaryDirection: primary,
    group
  }
}

function buildCloudWords(profile, themeWeights, dreamSignals, directions, spectrum) {
  const explicit = profile.explicit || {}
  const implicit = profile.implicit || {}
  const map = new Map()

  const add = (label, weight, kind) => {
    const clean = String(label || '').trim()
    if (!clean) return
    const existing = map.get(clean)
    if (!existing || weight > existing.weight) map.set(clean, { label: clean, weight, kind })
  }

  for (const id of explicit.concerns || []) {
    add(CLOUD_THEME_LABELS[id] || THEME_LABELS[id] || id, 1, 'theme')
  }
  for (const id of explicit.states || []) {
    add(CLOUD_THEME_LABELS[id] || THEME_LABELS[id] || id, 1.05, 'emotion')
  }
  for (const id of explicit.dreamEmotions || []) {
    add(CLOUD_THEME_LABELS[id] || (THEME_LABELS[id] || '').replace('梦中的', ''), 0.95, 'emotion')
  }
  for (const tag of explicit.customConcerns || []) add(tag, 1.05, 'custom')
  for (const tag of explicit.customStates || []) add(tag, 1.05, 'custom')

  const imageryCard = getImageryCard(explicit.todayImagery)
  if (imageryCard) add(imageryCard.label, 1.15, 'imagery')

  const maxTheme = Math.max(...Object.values(themeWeights), 0)
  if (maxTheme > 0) {
    for (const [id, weight] of Object.entries(themeWeights)
      .filter(([, value]) => value > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)) {
      add(
        CLOUD_THEME_LABELS[id] || THEME_LABELS[id] || id,
        0.55 + (weight / maxTheme) * 0.35,
        'theme'
      )
    }
  }

  for (const symbol of (dreamSignals?.matchedSymbols || []).slice(0, 5)) {
    add(symbol.title, Math.min(1, 0.55 + symbol.weight / 4), 'dream')
  }

  const routes = implicit.routes || {}
  const routeCloud = [
    ['/guide', '基础概念'],
    ['/theories', '理论人物'],
    ['/personality', '人格结构'],
    ['/dreams', '梦境探索'],
    ['/references', '参考资料']
  ]
  for (const [path, label] of routeCloud) {
    const stat = routes[path]
    if (!stat) continue
    const visits = Number(stat.visits) || 0
    const active = Math.min(Number(stat.activeMs) || 0, 180000) / 180000
    const signal = Math.log1p(visits) + active
    if (signal > 0) add(label, 0.55 + Math.min(0.35, signal * 0.12), 'route')
  }

  if (spectrum.reasonIntuition >= 65) add('感性直觉', 0.78, 'spectrum')
  else if (spectrum.reasonIntuition <= 35) add('理性思辨', 0.78, 'spectrum')
  if (spectrum.energy >= 65) add('能量充盈', 0.68, 'spectrum')
  else if (spectrum.energy <= 35) add('需要充电', 0.78, 'spectrum')

  if (map.size < 4) {
    for (const direction of directions.slice(0, 2)) {
      add(direction.name, 0.72, 'direction')
    }
  }

  const sorted = [...map.values()].sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label)).slice(0, 16)
  const maxWeight = Math.max(...sorted.map((item) => item.weight), 0)
  return sorted.map((item) => ({
    ...item,
    weight: maxWeight > 0 ? Math.max(0.45, item.weight / maxWeight) : 0.45
  }))
}

function buildSuggestions({ themeWeights, directionResults, mechanismResults, spectrum }) {
  const actions = []
  const push = (id, title, text) => {
    if (actions.length < 3 && !actions.some((item) => item.id === id)) {
      actions.push({ id, title, text })
    }
  }

  const primaryDirection = directionResults[0]?.code || 'ego'
  const topMechCode = mechanismResults[0]?.code || ''
  const orderedThemes = Object.entries(themeWeights)
    .filter(([, weight]) => weight > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)
  const has = (id) => orderedThemes.includes(id)

  if (has('sleep_dreams') || has('sleep_issue')) {
    push('dream-journal', '睡前 2 分钟记梦', '今晚睡前把手机放远一点，醒后只记下一个画面或一个词，不急着解释。')
  }
  if (has('low_mood') || has('tired') || has('stressed') || spectrum.energy <= 35) {
    push('low-energy-break', '留 10 分钟低耗能时间', '今天找一个不被打扰的 10 分钟，做一件不需要表现好的小事：散步、听歌或发呆都可以。')
  }
  if (has('academic_career') || has('future_choice') || has('stressed')) {
    push('pressure-sort', '给压力源分个类', '把最近的压力分成“能做一小步”和“暂时管不了”两列，只挑一件小事今天完成。')
  }
  if (has('relationships') || has('family') || has('relation_tension')) {
    push('relationship-perspective', '写下一次互动的两种可能', '回想最近一次在意的互动，用一句话写下你的期待，再写下对方可能的处境。')
  }

  if (primaryDirection === 'superego') {
    push('should-soften', '给一条“我应该”松绑', '挑一句你常对自己说的“我应该”，试着改成“我可以……”，看看身体有没有松一点。')
  } else if (primaryDirection === 'id') {
    push('impulse-pause', '停 10 秒再回应冲动', '今天当你想立刻做某件事时，先停 10 秒，在备忘录写下一个词：我在渴望什么？')
  } else {
    push('third-path', '画出你的第三条路', '遇到小纠结时，写下“我想要 / 我担心 / 我可以先做的一小步”，只选那一小步。')
  }

  if (has('self_identity') || has('confused') || topMechCode === 'isolation') {
    push('self-moment', '用一个具体时刻描述自己', '今晚写下“我在____的时候，最像自己”，不给自己贴性格标签。')
  }
  if (has('knowledge') || has('curious') || has('calm')) {
    push('micro-reading', '读一小节，留一个问题', '从推荐书单里挑一本，只读一小节，记下一个你想继续追问的问题。')
  }

  push('emotion-image', '给今天的情绪起个意象名', '睡前花 2 分钟，用一个画面或意象给今天最强烈的一种感受命名。')
  push('one-line-journal', '写下一句今日注脚', '用一句话记下“今天我最想被理解的是什么”，不需要给任何人看。')
  push('three-breaths', '做三次慢呼吸', '在下次感到紧绷时，吸气 4 秒、呼气 6 秒，做三轮，只观察身体的变化。')

  return actions.slice(0, 3)
}

function computeCompleteness(profile, themeWeights) {
  const explicit = profile.explicit || {}
  const implicit = profile.implicit || {}
  const usedSignals = []
  const missingSignals = []
  let points = 0

  if (explicit.concerns?.length || explicit.customConcerns?.length) {
    points += 1
    usedSignals.push(explicit.customConcerns?.length ? '关注主题与自定义标签' : '关注主题')
  } else missingSignals.push('勾选近期关注的主题')

  if (explicit.states?.length || explicit.customStates?.length) {
    points += 1
    usedSignals.push(explicit.customStates?.length ? '近期状态与自定义标签' : '近期状态')
  } else missingSignals.push('选择几条近期状态')

  if (explicit.dreamText?.trim()) {
    points += 1
    usedSignals.push('梦境片段')
  } else missingSignals.push('记录一段梦境片段')

  if (explicit.selfText?.trim()) {
    points += 1
    usedSignals.push('简短自述')
  } else missingSignals.push('写一句简短自述')

  if (explicit.dreamEmotions?.length) {
    points += 1
    usedSignals.push('梦境情绪')
  }

  const spectrumChanged =
    Number(explicit.spectrum?.reasonIntuition) !== 50 || Number(explicit.spectrum?.energy) !== 50
  if (explicit.todayImagery || spectrumChanged) {
    points += 1
    usedSignals.push('当下光谱 / 今日意象')
  }

  if (hasPositive(implicit.personality?.counts || {})) {
    points += 1
    usedSignals.push('人格选择')
  } else missingSignals.push('浏览人格结构并选择方向')

  if (hasPositive(implicit.thinkers || {})) {
    points += 1
    usedSignals.push('理论人物浏览')
  }

  const dreamSignalCount =
    Object.keys(implicit.dreams?.filters || {}).length +
    (implicit.dreams?.searches?.length || 0) +
    (implicit.dreams?.resonated?.length || 0)
  if (dreamSignalCount > 0) {
    points += 1
    usedSignals.push('梦境互动')
  }

  const referenceSignalCount =
    Object.keys(implicit.references?.expanded || {}).length +
    (implicit.references?.searches?.length || 0) +
    Object.keys(implicit.references?.filters?.direction || {}).length
  if (referenceSignalCount > 0) {
    points += 1
    usedSignals.push('参考资料浏览')
  }

  if (implicit.guide?.videoPlayed) {
    points += 1
    usedSignals.push('科普视频')
  }

  if (!usedSignals.length && hasPositive(themeWeights)) usedSignals.push('浏览路径')

  const score = Math.min(1, points / 10)
  const level = points <= 2 ? 'initial' : points <= 5 ? 'clear' : 'rich'
  const label = level === 'initial' ? '初步线索' : level === 'clear' ? '较清晰' : '丰富'

  return {
    level,
    label,
    score,
    points,
    usedSignals,
    missingSignals: missingSignals.slice(0, 3)
  }
}

function buildOverview(profile, themeWeights, dreamSignals, completeness, spectrum, progress) {
  const implicit = profile.implicit || {}
  const routes = implicit.routes || {}

  const visitedRoutes = ROUTE_ORDER
    .filter((path) => routes[path])
    .map((path) => {
      const stat = routes[path]
      return {
        path,
        label: ROUTE_INFO[path] || path,
        visits: Number(stat.visits) || 0,
        activeMinutes: Math.round((Number(stat.activeMs) || 0) / 6000) / 10
      }
    })
    .filter((item) => item.visits > 0 || item.activeMinutes > 0)

  const totalActiveMinutes = Math.round(
    visitedRoutes.reduce((sum, item) => sum + item.activeMinutes, 0) * 10
  ) / 10

  const personalityCounts = {
    id: Number(implicit.personality?.counts?.id) || 0,
    ego: Number(implicit.personality?.counts?.ego) || 0,
    superego: Number(implicit.personality?.counts?.superego) || 0
  }
  const personalitySelected = DIRECTION_CODES.reduce((sum, code) => sum + personalityCounts[code], 0)

  const dreamFilterSummary = Object.entries(implicit.dreams?.filters || {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }))

  const bookExpandedCount = Object.values(implicit.references?.expanded || {}).reduce(
    (sum, count) => sum + (Number(count) || 0),
    0
  )
  const imageryCard = getImageryCard(profile.explicit?.todayImagery)

  return {
    visitedRoutes,
    totalVisits: visitedRoutes.reduce((sum, item) => sum + item.visits, 0),
    totalActiveMinutes,
    themeLabels: sortedThemeLabels(themeWeights, 8),
    personalityCounts,
    personalitySelected,
    dreamFilterCount: dreamFilterSummary.reduce((sum, item) => sum + item.count, 0),
    dreamFilters: dreamFilterSummary.slice(0, 5),
    matchedDreams: dreamSignals.matchedSymbols,
    resonatedCount: implicit.dreams?.resonated?.length || 0,
    bookExpandedCount,
    guideVideoPlayed: Boolean(implicit.guide?.videoPlayed),
    focusLabel: getFocusLabel(profile.explicit?.focus),
    completeness,
    progress,
    spectrum: {
      reasonIntuition: spectrum.reasonIntuition,
      energy: spectrum.energy
    },
    todayImagery: imageryCard
      ? { label: imageryCard.label, glyph: imageryCard.glyph, phrase: imageryCard.phrase }
      : null
  }
}

function buildReport({ profile, context, now }) {
  const { weights: themeWeights } = buildThemeWeights(profile)
  const spectrumSignals = buildSpectrumSignals(profile)
  const dreamSignals = collectDreamSignals(profile, context)
  const implicitSignals = collectImplicitSignals(profile, dreamSignals)
  const themeAffinity = buildThemeAffinityScores(themeWeights, context)

  const directions = buildDirections({
    profile,
    context,
    themeWeights,
    implicitSignals,
    themeAffinity,
    spectrumSignals
  })
  const mechanisms = buildMechanisms({
    profile,
    context,
    themeWeights,
    implicitSignals,
    themeAffinity,
    dreamSignals,
    directionResults: directions,
    spectrumSignals
  })
  const thinkers = buildThinkers({
    profile,
    context,
    themeWeights,
    implicitSignals,
    themeAffinity,
    directionResults: directions
  })
  const books = buildBooks({
    profile,
    context,
    themeWeights,
    implicitSignals,
    directionResults: directions,
    mechanismResults: mechanisms
  })
  const archetype = buildArchetype({ directions, mechanisms, themeWeights, spectrum: spectrumSignals })
  const cloudWords = buildCloudWords(profile, themeWeights, dreamSignals, directions, spectrumSignals)
  const suggestions = buildSuggestions({
    themeWeights,
    directionResults: directions,
    mechanismResults: mechanisms,
    spectrum: spectrumSignals
  })
  const completeness = computeCompleteness(profile, themeWeights)
  const progress = computeExplorationProgress(profile)
  const overview = {
    ...buildOverview(profile, themeWeights, dreamSignals, completeness, spectrumSignals, progress),
    cloudWords
  }

  const states = profile.explicit?.states || []
  const combinedText = `${profile.explicit?.selfText || ''} ${profile.explicit?.dreamText || ''} ${(profile.explicit?.customStates || []).join(' ')} ${(profile.explicit?.customConcerns || []).join(' ')}`.toLowerCase()
  const crisisFlag = CRISIS_KEYWORDS.some((keyword) => combinedText.includes(keyword))
  const supportFlag = states.includes('low_mood') || states.includes('sleep_issue') || spectrumSignals.energy <= 25

  return {
    hasData: true,
    isDefault: false,
    generatedAt: now,
    completeness,
    overview,
    archetype,
    directions,
    mechanisms,
    thinkers,
    books,
    suggestions,
    supportFlag,
    crisisFlag
  }
}

function hasAnySignal(profile, themeWeights) {
  const explicit = profile.explicit || {}
  const implicit = profile.implicit || {}
  if (hasExplicitContent(profile)) return true
  if (hasPositive(themeWeights)) return true
  if (hasPositive(implicit.personality?.counts || {})) return true
  if (hasPositive(implicit.thinkers || {})) return true
  if (hasPositive(implicit.dreams?.filters || {})) return true
  if ((implicit.dreams?.searches?.length || 0) > 0) return true
  if ((implicit.dreams?.resonated?.length || 0) > 0) return true
  if (hasPositive(implicit.references?.expanded || {})) return true
  if ((implicit.references?.searches?.length || 0) > 0) return true
  if (hasPositive(implicit.references?.filters?.direction || {})) return true
  if (implicit.guide?.videoPlayed) return true
  if (explicit.dreamEmotions?.length) return true
  return false
}

export function buildPortraitReport(profile, context, now = Date.now()) {
  const safeContext = {
    directions: context?.directions || [],
    thinkers: context?.thinkers || [],
    mechanisms: context?.mechanisms || [],
    symbols: context?.symbols || [],
    references: context?.references || []
  }

  const themeWeights = buildThemeWeights(profile).weights
  if (!hasAnySignal(profile, themeWeights)) {
    return {
      hasData: false,
      isDefault: false,
      generatedAt: now,
      completeness: computeCompleteness(profile, themeWeights)
    }
  }

  return buildReport({ profile, context: safeContext, now })
}

export function buildLiveTendencyPreview(profile) {
  const { weights } = buildThemeWeights(profile)
  const spectrum = buildSpectrumSignals(profile)
  const implicit = profile.implicit || {}
  const dreamSignals = collectDreamSignals(profile, { symbols: [], mechanisms: [] })
  const implicitSignals = collectImplicitSignals(profile, dreamSignals)
  const themeAffinity = buildThemeAffinityScores(weights, { thinkers: [] })

  const nameToCode = new Map(Object.entries(MECHANISM_NAMES).map(([code, name]) => [name, code]))
  const filterRaw = {}
  for (const [name, count] of Object.entries(implicit.dreams?.filters || {})) {
    const code = nameToCode.get(name)
    if (code && Number(count) > 0) addValue(filterRaw, code, Math.log1p(Number(count)))
  }

  const directionFused = weightedFuse([
    { scores: implicitSignals.directionRaw, weight: REPORT_WEIGHTS.direction.implicit },
    { scores: themeAffinity.directionRaw, weight: REPORT_WEIGHTS.direction.theme },
    { scores: spectrum.directionRaw, weight: 0.2 }
  ])
  const mechanismFused = weightedFuse([
    { scores: filterRaw, weight: REPORT_WEIGHTS.mechanism.implicit },
    { scores: themeAffinity.mechanismRaw, weight: REPORT_WEIGHTS.mechanism.theme },
    { scores: spectrum.mechanismRaw, weight: 0.15 }
  ])

  const topMechanismCode = Object.entries(mechanismFused)
    .sort((a, b) => b[1] - a[1])[0]?.[0]

  return {
    hasSignal: hasAnySignal(profile, weights),
    directions: DIRECTION_CODES.map((code) => ({
      code,
      name: DIRECTION_NAMES[code],
      score: hasPositive(directionFused) ? Math.max(0, Number(directionFused[code]) || 0) : 0
    })),
    topMechanismName: topMechanismCode ? MECHANISM_NAMES[topMechanismCode] || topMechanismCode : '',
    topThemeLabel: sortedThemeLabels(weights, 1)[0] || ''
  }
}

export function buildDefaultReport(context, now = Date.now()) {
  const safeContext = {
    directions: context?.directions || [],
    thinkers: context?.thinkers || [],
    mechanisms: context?.mechanisms || [],
    symbols: context?.symbols || [],
    references: context?.references || []
  }

  const directionByCode = new Map(safeContext.directions.map((item) => [item.code, item]))
  const directions = DIRECTION_CODES.map((code) => {
    const meta = directionByCode.get(code)
    return {
      id: meta?.id ?? code,
      code,
      name: meta?.name || DIRECTION_NAMES[code],
      nameEn: meta?.name_en || '',
      plain: DIRECTION_PLAIN[code],
      principle: meta?.principle || '',
      description: meta?.description || '',
      detail: meta?.detail || '',
      tension: meta?.tension || '',
      concepts: meta?.concepts || [],
      score: 1,
      reasons: ['通识起点：先了解人格结构的基本框架']
    }
  }).filter((item) => directionByCode.has(item.code))

  const preferredMechanismNames = ['象征化', '凝缩', '投射']
  const mechanismPool = safeContext.mechanisms || []
  const mechanisms = preferredMechanismNames
    .map((name) => mechanismPool.find((item) => item.name === name))
    .filter(Boolean)
    .concat(mechanismPool)
    .filter((item, index, list) => list.findIndex((candidate) => candidate.code === item.code) === index)
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
      plain: MECHANISM_PLAIN[item.code] || item.desc,
      desc: item.desc,
      category: item.category,
      proposer: item.proposer,
      image: item.image || '',
      score: 1,
      reasons: ['理解梦境与心理机制的常见入口']
    }))

  const preferredThinkerNames = ['弗洛伊德', '荣格', '安娜·弗洛伊德']
  const thinkerPool = safeContext.thinkers || []
  const thinkers = preferredThinkerNames
    .map((name) => thinkerPool.find((item) => item.name === name))
    .filter(Boolean)
    .concat(thinkerPool)
    .filter((item, index, list) => list.findIndex((candidate) => candidate.id === item.id) === index)
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      name: item.name,
      name_en: item.name_en || '',
      era: item.era || '',
      school: item.school || '',
      plain: THINKER_PLAIN[item.name] || (item.core_theory || '').slice(0, 25) || '顺着 ta 的问题继续往下读。',
      core_theory: item.core_theory || '',
      intro: item.intro || '',
      quote: item.quote || '',
      reference: item.reference || '',
      portrait_url: item.portrait_url || '',
      portrait_alt: item.portrait_alt || `${item.name}人物画像`,
      score: 1,
      reasons: ['精神分析发展中的常见起点人物']
    }))

  const preferredBookTitles = ['梦的解析', '自我与防御机制', '人及其象征', '自卑与超越']
  const bookPool = safeContext.references || []
  const books = preferredBookTitles
    .map((title) => bookPool.find((item) => item.title === title))
    .filter(Boolean)
    .concat(bookPool)
    .filter((item, index, list) => list.findIndex((candidate) => candidate.id === item.id) === index)
    .slice(0, 4)
    .map((item) => {
      const year = item.publication_year || item.year || null
      return {
        id: item.id,
        title: item.title,
        original_title: item.original_title || '',
        subtitle: item.subtitle || '',
        year,
        publication_year: year,
        publisher: item.publisher || '',
        plain: BOOK_PLAIN[item.title] || (item.description || '').slice(0, 25) || '作为这个主题的延伸阅读。',
        description: item.description || '',
        author: (item.authors || []).map((author) => author.name).filter(Boolean).join('、'),
        authors: item.authors || [],
        chapters: item.chapters || [],
        directions: item.directions || [],
        score: 1,
        reasons: ['作为精神分析主题的通识延伸阅读']
      }
    })

  const emptyProgress = computeExplorationProgress({ explicit: {}, implicit: {} })

  return {
    hasData: true,
    isDefault: true,
    generatedAt: now,
    completeness: {
      level: 'initial',
      label: '通识推荐',
      score: 0,
      points: 0,
      usedSignals: [],
      missingSignals: ['记录此刻的状态或关注主题', '浏览人格、人物或梦境页面']
    },
    overview: {
      visitedRoutes: [],
      totalVisits: 0,
      totalActiveMinutes: 0,
      themeLabels: [],
      personalityCounts: { id: 0, ego: 0, superego: 0 },
      personalitySelected: 0,
      dreamFilterCount: 0,
      dreamFilters: [],
      matchedDreams: [],
      resonatedCount: 0,
      bookExpandedCount: 0,
      guideVideoPlayed: false,
      focusLabel: '均衡探索',
      progress: emptyProgress,
      spectrum: { reasonIntuition: 50, energy: 50 },
      todayImagery: null,
      cloudWords: [
        { label: '潜意识', weight: 1, kind: 'theme' },
        { label: '梦', weight: 0.9, kind: 'dream' },
        { label: '自我', weight: 0.86, kind: 'theme' },
        { label: '关系', weight: 0.78, kind: 'spectrum' },
        { label: '象征', weight: 0.72, kind: 'dream' },
        { label: '防御', weight: 0.66, kind: 'emotion' },
        { label: '成长', weight: 0.6, kind: 'route' },
        { label: '自由', weight: 0.56, kind: 'custom' }
      ]
    },
    archetype: {
      title: '均衡的星图旅人',
      tagline: '你愿意沿着一个问题慢慢向内走，也愿意让不同的声音在心里并存。',
      insights: [
        '还没有哪一种固定的倾向把你框住，这正好给了你自由探索的空间。',
        '先从最让你好奇的一页开始，你的星图会在记录中慢慢亮起来。'
      ],
      emblem: '✦',
      spectrumNotes: ['此刻在感性与理性之间保持弹性', '能量水位平稳，按自己的节奏前进'],
      primaryDirection: 'ego',
      group: 'open'
    },
    directions,
    mechanisms,
    thinkers,
    books,
    suggestions: [
      {
        id: 'emotion-image',
        title: '给今天的情绪起个意象名',
        text: '睡前花 2 分钟，用一个画面或意象给今天最强烈的一种感受命名。'
      },
      {
        id: 'micro-reading',
        title: '读一小节，留一个问题',
        text: '从推荐书单里挑一本，只读一小节，记下一个你想继续追问的问题。'
      },
      {
        id: 'one-line-journal',
        title: '写下一句今日注脚',
        text: '用一句话记下“今天我最想被理解的是什么”，不需要给任何人看。'
      }
    ],
    supportFlag: false,
    crisisFlag: false
  }
}
