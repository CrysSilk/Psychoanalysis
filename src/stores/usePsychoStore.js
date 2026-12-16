import { defineStore } from 'pinia'

export const usePsychoStore = defineStore('psycho', {
  state: () => ({
    depth: 0,
    activePersonality: 'ego',
    audioPlaying: false,
    pendingThinkerFocus: null
  }),

  actions: {
    setDepth(val) {
      const depth = Number(val)

      if (!Number.isFinite(depth)) return

      this.depth = Math.min(100, Math.max(0, depth))
    },

    setActivePersonality(layer) {
      const validLayers = ['id', 'ego', 'superego']

      if (!validLayers.includes(layer)) return

      this.activePersonality = layer
    },

    toggleAudio() {
      this.audioPlaying = !this.audioPlaying
    },

    setAudioPlaying(val) {
      this.audioPlaying = Boolean(val)
    },

    requestThinkerFocus(name) {
      const target = typeof name === 'string' ? name.trim() : ''
      if (!target) return
      this.pendingThinkerFocus = {
        name: target,
        token: Date.now() + Math.random()
      }
    },

    clearThinkerFocus() {
      this.pendingThinkerFocus = null
    }
  }
})