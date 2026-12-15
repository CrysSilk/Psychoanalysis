import {
  CONCERN_OPTIONS,
  STATE_OPTIONS,
  DREAM_EMOTION_OPTIONS,
  FOCUS_OPTIONS,
  IMAGERY_CARDS
} from '../data/assistantLexicon.js'

export const PROFILE_STORAGE_KEY = 'psycho-assistant:profile:v1'
export const PROFILE_VERSION = 1
export const TEXT_MAX_LENGTH = 300
export const DREAM_TEXT_MAX_LENGTH = 300
export const SEARCH_MAX_LENGTH = 50
export const SEARCH_HISTORY_LIMIT = 20
export const CUSTOM_TAG_MAX_LENGTH = 14
export const CUSTOM_TAG_LIMIT = 8

const CONCERN_IDS = new Set(CONCERN_OPTIONS.map((item) => item.id))
const IMAGERY_IDS = new Set(IMAGERY_CARDS.map((item) => item.id))
const STATE_IDS = new Set(STATE_OPTIONS.map((item) => item.id))
const DREAM_EMOTION_IDS = new Set(DREAM_EMOTION_OPTIONS.map((item) => item.id))
const FOCUS_IDS = new Set(FOCUS_OPTIONS.map((item) => item.id))
const DIRECTION_CODES = ['id', 'ego', 'superego']
const DIRECTION_SET = new Set(DIRECTION_CODES)
const ROUTE_KEYS = [
  '/',
  '/guide',
  '/theories',
  '/personality',
  '/dreams',
  '/references',
  '/portrait'
]

function defaultStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function toCount(value, max = 9999) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return 0
  return Math.min(max, Math.floor(number))
}

function toDuration(value) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return 0
  return Math.min(86_400_000, Math.round(number))
}

function toBoolean(value, fallback) {
  return typeof value === 'boolean' ? value : fallback
}

export function clampText(value, maxLength) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, maxLength)
}

function sanitizeOptionList(value, allowed) {
  if (!Array.isArray(value)) return []
  const result = []
  for (const item of value) {
    if (typeof item === 'string' && allowed.has(item) && !result.includes(item)) {
      result.push(item)
    }
  }
  return result
}

function sanitizeCustomTags(value) {
  if (!Array.isArray(value)) return []
  const result = []
  for (const item of value) {
    const tag = clampText(typeof item === 'string' ? item : '', CUSTOM_TAG_MAX_LENGTH).trim()
    if (tag && !result.includes(tag)) result.push(tag)
    if (result.length >= CUSTOM_TAG_LIMIT) break
  }
  return result
}

function toRangePercent(value, fallback = 50) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(100, Math.max(0, Math.round(number)))
}

function sanitizeCountMap(value, keyValidator, limit = 120) {
  const result = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result

  let added = 0
  for (const [key, raw] of Object.entries(value)) {
    if (added >= limit) break
    const safeKey = keyValidator(key)
    if (safeKey === null) continue
    const count = toCount(raw)
    if (count > 0) {
      result[safeKey] = count
      added += 1
    }
  }
  return result
}

function sanitizeSearchHistory(value, withMatches = false) {
  if (!Array.isArray(value)) return []
  const result = []

  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const q = clampText(typeof item.q === 'string' ? item.q : '', SEARCH_MAX_LENGTH).trim()
    const at = Number.isFinite(Number(item.at)) ? Number(item.at) : Date.now()
    if (!q) continue

    if (withMatches) {
      const matchedIds = Array.isArray(item.matchedIds)
        ? [...new Set(item.matchedIds.map((id) => toCount(id)).filter((id) => id > 0))].slice(0, 10)
        : []
      result.push({ q, matchedIds, at })
    } else {
      result.push({ q, at })
    }
  }

  return result.slice(-SEARCH_HISTORY_LIMIT)
}

function sanitizeIdList(value, limit = 200) {
  if (!Array.isArray(value)) return []
  const result = []
  for (const item of value) {
    const id = toCount(item)
    if (id > 0 && !result.includes(id)) result.push(id)
    if (result.length >= limit) break
  }
  return result
}

function sanitizeRoutes(value) {
  const result = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result

  for (const path of ROUTE_KEYS) {
    const item = value[path]
    if (!item || typeof item !== 'object') continue
    const visits = toCount(item.visits)
    const activeMs = toDuration(item.activeMs)
    if (visits > 0 || activeMs > 0) {
      result[path] = { visits, activeMs }
    }
  }
  return result
}

export function createDefaultProfile() {
  return {
    version: PROFILE_VERSION,
    createdAt: 0,
    updatedAt: 0,
    explicit: {
      concerns: [],
      states: [],
      selfText: '',
      dreamText: '',
      dreamEmotions: [],
      focus: 'balanced',
      customConcerns: [],
      customStates: [],
      spectrum: {
        reasonIntuition: 50,
        energy: 50
      },
      todayImagery: ''
    },
    implicit: {
      routes: {},
      personality: {
        counts: { id: 0, ego: 0, superego: 0 },
        last: null
      },
      thinkers: {},
      dreams: {
        filters: {},
        searches: [],
        resonated: []
      },
      references: {
        expanded: {},
        searches: [],
        filters: { direction: {} }
      },
      guide: {
        videoPlayed: false
      }
    },
    settings: {
      trackingEnabled: true,
      aiConsent: false,
      aiIncludeRawText: false
    }
  }
}

export function sanitizeProfile(raw) {
  const base = createDefaultProfile()
  if (!raw || typeof raw !== 'object') return base

  const explicit = raw.explicit && typeof raw.explicit === 'object' ? raw.explicit : {}
  const implicit = raw.implicit && typeof raw.implicit === 'object' ? raw.implicit : {}
  const personality = implicit.personality && typeof implicit.personality === 'object' ? implicit.personality : {}
  const dreams = implicit.dreams && typeof implicit.dreams === 'object' ? implicit.dreams : {}
  const references = implicit.references && typeof implicit.references === 'object' ? implicit.references : {}
  const guide = implicit.guide && typeof implicit.guide === 'object' ? implicit.guide : {}
  const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {}

  const personalityCounts = {}
  for (const code of DIRECTION_CODES) {
    personalityCounts[code] = toCount(personality.counts?.[code])
  }

  const directionFilterSource =
    references.filters && typeof references.filters === 'object' ? references.filters.direction : {}

  base.createdAt = Number.isFinite(Number(raw.createdAt)) && Number(raw.createdAt) > 0 ? Number(raw.createdAt) : 0
  base.updatedAt = Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0 ? Number(raw.updatedAt) : 0

  const spectrumSource = explicit.spectrum && typeof explicit.spectrum === 'object' ? explicit.spectrum : {}

  base.explicit = {
    concerns: sanitizeOptionList(explicit.concerns, CONCERN_IDS),
    states: sanitizeOptionList(explicit.states, STATE_IDS),
    selfText: clampText(typeof explicit.selfText === 'string' ? explicit.selfText : '', TEXT_MAX_LENGTH),
    dreamText: clampText(typeof explicit.dreamText === 'string' ? explicit.dreamText : '', DREAM_TEXT_MAX_LENGTH),
    dreamEmotions: sanitizeOptionList(explicit.dreamEmotions, DREAM_EMOTION_IDS),
    focus: FOCUS_IDS.has(explicit.focus) ? explicit.focus : base.explicit.focus,
    customConcerns: sanitizeCustomTags(explicit.customConcerns),
    customStates: sanitizeCustomTags(explicit.customStates),
    spectrum: {
      reasonIntuition: toRangePercent(spectrumSource.reasonIntuition, 50),
      energy: toRangePercent(spectrumSource.energy, 50)
    },
    todayImagery: IMAGERY_IDS.has(explicit.todayImagery) ? explicit.todayImagery : ''
  }

  base.implicit = {
    routes: sanitizeRoutes(implicit.routes),
    personality: {
      counts: personalityCounts,
      last: DIRECTION_SET.has(personality.last) ? personality.last : null
    },
    thinkers: sanitizeCountMap(implicit.thinkers, (key) => {
      const id = toCount(key)
      return id > 0 ? String(id) : null
    }),
    dreams: {
      filters: sanitizeCountMap(dreams.filters, (key) => {
        const name = clampText(key, 30).trim()
        return name || null
      }),
      searches: sanitizeSearchHistory(dreams.searches, true),
      resonated: sanitizeIdList(dreams.resonated)
    },
    references: {
      expanded: sanitizeCountMap(references.expanded, (key) => {
        const id = toCount(key)
        return id > 0 ? String(id) : null
      }),
      searches: sanitizeSearchHistory(references.searches, false),
      filters: {
        direction: sanitizeCountMap(directionFilterSource, (key) => (DIRECTION_SET.has(key) ? key : null), 10)
      }
    },
    guide: {
      videoPlayed: toBoolean(guide.videoPlayed, false)
    }
  }

  base.settings = {
    trackingEnabled: toBoolean(settings.trackingEnabled, true),
    aiConsent: toBoolean(settings.aiConsent, false),
    aiIncludeRawText: toBoolean(settings.aiIncludeRawText, false)
  }

  return base
}

export function loadProfile(storage = defaultStorage()) {
  if (!storage) return createDefaultProfile()
  try {
    const raw = storage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return createDefaultProfile()
    return sanitizeProfile(JSON.parse(raw))
  } catch {
    return createDefaultProfile()
  }
}

export function saveProfile(profile, storage = defaultStorage()) {
  if (!storage) return false
  try {
    storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}

export function clearStoredProfile(storage = defaultStorage()) {
  if (!storage) return false
  try {
    storage.removeItem(PROFILE_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

export function hasExplicitContent(profile) {
  const explicit = profile?.explicit
  if (!explicit) return false
  const spectrum = explicit.spectrum || {}
  const spectrumChanged =
    Number(spectrum.reasonIntuition) !== 50 || Number(spectrum.energy) !== 50
  return Boolean(
    explicit.concerns?.length ||
      explicit.states?.length ||
      explicit.dreamEmotions?.length ||
      explicit.customConcerns?.length ||
      explicit.customStates?.length ||
      explicit.selfText?.trim() ||
      explicit.dreamText?.trim() ||
      explicit.todayImagery ||
      spectrumChanged
  )
}
