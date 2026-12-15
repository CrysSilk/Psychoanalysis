import { defineStore } from 'pinia'
import {
  SEARCH_HISTORY_LIMIT,
  SEARCH_MAX_LENGTH,
  TEXT_MAX_LENGTH,
  DREAM_TEXT_MAX_LENGTH,
  CUSTOM_TAG_MAX_LENGTH,
  CUSTOM_TAG_LIMIT,
  clampText,
  clearStoredProfile,
  createDefaultProfile,
  loadProfile,
  saveProfile
} from '../utils/assistantProfile'
import {
  CONCERN_OPTIONS,
  STATE_OPTIONS,
  DREAM_EMOTION_OPTIONS,
  FOCUS_OPTIONS,
  IMAGERY_CARDS
} from '../data/assistantLexicon'

const SAVE_DEBOUNCE_MS = 300
const DIRECTION_CODES = ['id', 'ego', 'superego']
const CONCERN_IDS = new Set(CONCERN_OPTIONS.map((item) => item.id))
const STATE_IDS = new Set(STATE_OPTIONS.map((item) => item.id))
const DREAM_EMOTION_IDS = new Set(DREAM_EMOTION_OPTIONS.map((item) => item.id))
const FOCUS_IDS = new Set(FOCUS_OPTIONS.map((item) => item.id))
const IMAGERY_IDS = new Set(IMAGERY_CARDS.map((item) => item.id))
const CUSTOM_TAG_FIELDS = ['customConcerns', 'customStates']
const MAX_COUNT = 9999

let saveTimer = 0

function toBoundedCount(value) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return 0
  return Math.min(MAX_COUNT, Math.floor(number))
}

function incrementMap(map, key) {
  map[key] = toBoundedCount((map[key] || 0) + 1)
}

export const useAssistantStore = defineStore('assistant', {
  state: () => ({
    profile: loadProfile(),
    drawerOpen: false,
    lastSavedAt: 0,
    storageAvailable: true
  }),

  getters: {
    trackingEnabled: (state) => state.profile.settings.trackingEnabled,
    recordCount: (state) => {
      const explicit = state.profile.explicit
      const implicit = state.profile.implicit
      let count = 0

      count += explicit.concerns.length
      count += explicit.states.length
      count += explicit.dreamEmotions.length
      count += explicit.customConcerns?.length || 0
      count += explicit.customStates?.length || 0
      if (explicit.selfText.trim()) count += 1
      if (explicit.dreamText.trim()) count += 1
      if (explicit.todayImagery) count += 1
      if (explicit.spectrum?.reasonIntuition !== 50 || explicit.spectrum?.energy !== 50) count += 1

      count += DIRECTION_CODES.reduce((sum, code) => sum + (implicit.personality.counts[code] || 0), 0)
      count += Object.values(implicit.thinkers).reduce((sum, value) => sum + value, 0)
      count += Object.values(implicit.dreams.filters).reduce((sum, value) => sum + value, 0)
      count += implicit.dreams.searches.length
      count += implicit.dreams.resonated.length
      count += Object.values(implicit.references.expanded).reduce((sum, value) => sum + value, 0)
      count += implicit.references.searches.length
      count += Object.values(implicit.references.filters.direction).reduce((sum, value) => sum + value, 0)
      if (implicit.guide.videoPlayed) count += 1

      return Math.min(MAX_COUNT, count)
    }
  },

  actions: {
    openDrawer() {
      this.drawerOpen = true
    },

    closeDrawer() {
      this.drawerOpen = false
    },

    toggleDrawer() {
      this.drawerOpen = !this.drawerOpen
    },

    schedulePersist() {
      if (saveTimer) window.clearTimeout(saveTimer)
      saveTimer = window.setTimeout(() => {
        saveTimer = 0
        this.persistNow()
      }, SAVE_DEBOUNCE_MS)
    },

    persistNow() {
      if (saveTimer) {
        window.clearTimeout(saveTimer)
        saveTimer = 0
      }
      const now = Date.now()
      if (!this.profile.createdAt) this.profile.createdAt = now
      this.profile.version = 1
      this.profile.updatedAt = now
      const saved = saveProfile(this.profile)
      this.storageAvailable = saved
      if (saved) this.lastSavedAt = now
      return saved
    },

    setExplicitText(field, value) {
      if (field !== 'selfText' && field !== 'dreamText') return
      const maxLength = field === 'selfText' ? TEXT_MAX_LENGTH : DREAM_TEXT_MAX_LENGTH
      this.profile.explicit[field] = clampText(typeof value === 'string' ? value : '', maxLength)
      this.schedulePersist()
    },

    toggleExplicitOption(field, id) {
      const allowedMap = {
        concerns: CONCERN_IDS,
        states: STATE_IDS,
        dreamEmotions: DREAM_EMOTION_IDS
      }
      const allowed = allowedMap[field]
      if (!allowed || !allowed.has(id)) return

      const list = this.profile.explicit[field]
      const index = list.indexOf(id)
      if (index >= 0) list.splice(index, 1)
      else list.push(id)
      this.schedulePersist()
    },

    setFocus(focus) {
      if (!FOCUS_IDS.has(focus)) return
      this.profile.explicit.focus = focus
      this.schedulePersist()
    },

    addCustomTag(field, rawValue) {
      if (!CUSTOM_TAG_FIELDS.includes(field)) return { ok: false, reason: 'invalid' }
      const value = clampText(typeof rawValue === 'string' ? rawValue : '', CUSTOM_TAG_MAX_LENGTH)
        .replace(/\s+/g, ' ')
        .trim()
      if (!value) return { ok: false, reason: 'empty' }

      const list = this.profile.explicit[field]
      const optionIds = field === 'customConcerns' ? CONCERN_IDS : STATE_IDS
      const optionLabels = (field === 'customConcerns' ? CONCERN_OPTIONS : STATE_OPTIONS).map((item) => item.label)
      if (list.some((item) => item.toLowerCase() === value.toLowerCase())) {
        return { ok: false, reason: 'duplicate' }
      }
      if (optionIds.has(value) || optionLabels.includes(value)) {
        return { ok: false, reason: 'duplicate' }
      }
      if (list.length >= CUSTOM_TAG_LIMIT) return { ok: false, reason: 'limit' }
      list.push(value)
      this.schedulePersist()
      return { ok: true }
    },

    removeCustomTag(field, tag) {
      if (!CUSTOM_TAG_FIELDS.includes(field)) return
      const list = this.profile.explicit[field]
      const index = list.indexOf(tag)
      if (index < 0) return
      list.splice(index, 1)
      this.schedulePersist()
    },

    setSpectrum(key, value) {
      if (key !== 'reasonIntuition' && key !== 'energy') return
      const number = Number(value)
      if (!Number.isFinite(number)) return
      this.profile.explicit.spectrum[key] = Math.min(100, Math.max(0, Math.round(number)))
      this.schedulePersist()
    },

    setTodayImagery(id) {
      if (id && !IMAGERY_IDS.has(id)) return false
      this.profile.explicit.todayImagery = id || ''
      // 抽卡结果需要立即落盘，避免防抖期间刷新或关闭抽屉导致状态丢失
      this.persistNow()
      return true
    },

    setSetting(key, value) {
      if (!['trackingEnabled', 'aiConsent', 'aiIncludeRawText'].includes(key)) return
      this.profile.settings[key] = Boolean(value)
      if (key === 'aiConsent' && !this.profile.settings.aiConsent) {
        this.profile.settings.aiIncludeRawText = false
      }
      this.schedulePersist()
    },

    recordRouteVisit(path) {
      if (!this.profile.settings.trackingEnabled) return
      if (typeof path !== 'string' || !path.startsWith('/')) return
      const routes = this.profile.implicit.routes
      if (!routes[path]) routes[path] = { visits: 0, activeMs: 0 }
      routes[path].visits = toBoundedCount(routes[path].visits + 1)
      this.schedulePersist()
    },

    recordRouteDwell(path, elapsedMs) {
      if (!this.profile.settings.trackingEnabled) return
      if (typeof path !== 'string' || !path.startsWith('/')) return
      const elapsed = Math.round(Number(elapsedMs))
      if (!Number.isFinite(elapsed) || elapsed <= 0) return
      const routes = this.profile.implicit.routes
      if (!routes[path]) routes[path] = { visits: 0, activeMs: 0 }
      routes[path].activeMs = Math.min(86_400_000, Math.round((routes[path].activeMs || 0) + elapsed))
      this.schedulePersist()
    },

    recordPersonality(code) {
      if (!this.profile.settings.trackingEnabled) return
      if (!DIRECTION_CODES.includes(code)) return
      incrementMap(this.profile.implicit.personality.counts, code)
      this.profile.implicit.personality.last = code
      this.schedulePersist()
    },

    recordThinker(id) {
      if (!this.profile.settings.trackingEnabled) return
      const thinkerId = toBoundedCount(id)
      if (!thinkerId) return
      incrementMap(this.profile.implicit.thinkers, String(thinkerId))
      this.schedulePersist()
    },

    recordDreamFilter(name) {
      if (!this.profile.settings.trackingEnabled) return
      if (typeof name !== 'string' || !name.trim() || name === '全部') return
      incrementMap(this.profile.implicit.dreams.filters, clampText(name, 30).trim())
      this.schedulePersist()
    },

    recordDreamSearch(query, matchedIds = []) {
      if (!this.profile.settings.trackingEnabled) return
      const q = clampText(typeof query === 'string' ? query : '', SEARCH_MAX_LENGTH).trim()
      if (!q) return
      const uniqueIds = [...new Set(
        (Array.isArray(matchedIds) ? matchedIds : [])
          .map((id) => toBoundedCount(id))
          .filter((id) => id > 0)
      )].slice(0, 10)
      const searches = this.profile.implicit.dreams.searches
      searches.push({ q, matchedIds: uniqueIds, at: Date.now() })
      if (searches.length > SEARCH_HISTORY_LIMIT) {
        searches.splice(0, searches.length - SEARCH_HISTORY_LIMIT)
      }
      this.schedulePersist()
    },

    toggleDreamResonance(id) {
      if (!this.profile.settings.trackingEnabled) return false
      const dreamId = toBoundedCount(id)
      if (!dreamId) return false
      const resonated = this.profile.implicit.dreams.resonated
      const index = resonated.indexOf(dreamId)
      if (index >= 0) {
        resonated.splice(index, 1)
        this.schedulePersist()
        return false
      }
      if (resonated.length < 100) resonated.push(dreamId)
      this.schedulePersist()
      return true
    },

    recordReferenceOpen(id) {
      if (!this.profile.settings.trackingEnabled) return
      const bookId = toBoundedCount(id)
      if (!bookId) return
      incrementMap(this.profile.implicit.references.expanded, String(bookId))
      this.schedulePersist()
    },

    recordReferenceSearch(query) {
      if (!this.profile.settings.trackingEnabled) return
      const q = clampText(typeof query === 'string' ? query : '', SEARCH_MAX_LENGTH).trim()
      if (!q) return
      const searches = this.profile.implicit.references.searches
      searches.push({ q, at: Date.now() })
      if (searches.length > SEARCH_HISTORY_LIMIT) {
        searches.splice(0, searches.length - SEARCH_HISTORY_LIMIT)
      }
      this.schedulePersist()
    },

    recordReferenceDirectionFilter(direction) {
      if (!this.profile.settings.trackingEnabled) return
      if (!DIRECTION_CODES.includes(direction)) return
      incrementMap(this.profile.implicit.references.filters.direction, direction)
      this.schedulePersist()
    },

    recordGuideVideoPlayed() {
      if (!this.profile.settings.trackingEnabled) return
      if (this.profile.implicit.guide.videoPlayed) return
      this.profile.implicit.guide.videoPlayed = true
      this.schedulePersist()
    },

    clearAll() {
      if (saveTimer) {
        window.clearTimeout(saveTimer)
        saveTimer = 0
      }
      const cleared = clearStoredProfile()
      this.profile = createDefaultProfile()
      this.lastSavedAt = 0
      this.storageAvailable = cleared
    }
  }
})
