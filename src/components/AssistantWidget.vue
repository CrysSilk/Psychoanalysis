<script setup>
import { nextTick, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAssistantStore } from '../stores/useAssistantStore'
import AssistantPanel from './AssistantPanel.vue'

const store = useAssistantStore()
const route = useRoute()
const launcherRef = ref(null)
const drawerRef = ref(null)
const closeButtonRef = ref(null)

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',')

let previousFocus = null
let previousBodyOverflow = ''
let scrollLocked = false
let lastRoutePath = route.fullPath

function lockBodyScroll() {
  if (scrollLocked) return
  previousBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  scrollLocked = true
}

function unlockBodyScroll() {
  if (!scrollLocked) return
  document.body.style.overflow = previousBodyOverflow
  scrollLocked = false
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    store.closeDrawer()
    return
  }
  if (event.key !== 'Tab') return

  const container = drawerRef.value
  if (!container) return

  const focusable = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) => element.offsetParent !== null || element === document.activeElement
  )

  if (!focusable.length) {
    event.preventDefault()
    container.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(
  () => store.drawerOpen,
  async (open) => {
    if (open) {
      previousFocus = document.activeElement
      lockBodyScroll()
      await nextTick()
      ;(closeButtonRef.value || drawerRef.value)?.focus()
    } else {
      unlockBodyScroll()
      const target = previousFocus && document.contains(previousFocus) ? previousFocus : launcherRef.value
      previousFocus = null
      await nextTick()
      target?.focus?.()
    }
  }
)

watch(
  () => route.fullPath,
  (path) => {
    if (path !== lastRoutePath) {
      lastRoutePath = path
      if (store.drawerOpen) store.closeDrawer()
    }
  }
)

onUnmounted(() => {
  unlockBodyScroll()
  store.drawerOpen = false
})
</script>

<template>
  <Teleport to="body">
    <button
      v-show="!store.drawerOpen"
      ref="launcherRef"
      type="button"
      class="assistant-launcher"
      :aria-label="`打开随身助手${store.recordCount ? `，已有 ${store.recordCount} 条记录` : ''}`"
      aria-haspopup="dialog"
      @click="store.openDrawer()"
    >
      <span class="assistant-launcher-icon" aria-hidden="true">✦</span>
      <span class="assistant-launcher-text">随身助手</span>
      <span v-if="store.recordCount" class="assistant-launcher-badge" aria-hidden="true">
        {{ store.recordCount > 99 ? '99+' : store.recordCount }}
      </span>
    </button>

    <Transition name="assistant-backdrop">
      <div v-if="store.drawerOpen" class="assistant-backdrop" @click.self="store.closeDrawer()">
        <aside
          ref="drawerRef"
          class="assistant-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-drawer-title"
          tabindex="-1"
          @keydown="handleKeydown"
        >
          <header class="assistant-drawer-header">
            <div>
              <p class="assistant-drawer-kicker">✦ CONSTANT COMPANION</p>
              <h2 id="assistant-drawer-title">随身助手</h2>
              <p class="assistant-drawer-subtitle">记录此刻，也记录你在这片星空里走过的路径。</p>
            </div>
            <button
              ref="closeButtonRef"
              type="button"
              class="assistant-drawer-close"
              aria-label="关闭随身助手"
              @click="store.closeDrawer()"
            >
              ×
            </button>
          </header>

          <div class="assistant-drawer-scroll">
            <AssistantPanel />
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.assistant-launcher {
  position: fixed;
  right: max(22px, env(safe-area-inset-right));
  bottom: max(22px, env(safe-area-inset-bottom));
  z-index: 900;
  display: inline-flex;
  min-height: 46px;
  align-items: center;
  gap: 9px;
  padding: 10px 17px 10px 14px;
  border: 1px solid rgba(182, 168, 255, 0.44);
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(34, 33, 62, 0.95), rgba(15, 20, 36, 0.95));
  color: #ece8fb;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.02em;
  box-shadow:
    0 14px 36px rgba(3, 5, 14, 0.46),
    0 0 26px rgba(169, 154, 244, 0.18),
    inset 0 0 0 1px rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(14px);
  cursor: pointer;
  transition: transform 0.22s, border-color 0.22s, box-shadow 0.22s;
}

.assistant-launcher:hover {
  border-color: rgba(214, 205, 255, 0.76);
  box-shadow:
    0 18px 40px rgba(3, 5, 14, 0.52),
    0 0 32px rgba(169, 154, 244, 0.3);
  transform: translateY(-2px);
}

.assistant-launcher:focus-visible,
.assistant-drawer-close:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.78);
  outline-offset: 3px;
}

.assistant-launcher-icon {
  color: var(--gold-soft);
  font-size: 15px;
  line-height: 1;
  text-shadow: 0 0 12px rgba(230, 201, 148, 0.55);
}

.assistant-launcher-text {
  white-space: nowrap;
}

.assistant-launcher-badge {
  display: inline-flex;
  min-width: 20px;
  height: 20px;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.26);
  color: #e5dfff;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1;
}

.assistant-backdrop {
  position: fixed;
  z-index: 1100;
  inset: 0;
  display: flex;
  justify-content: flex-end;
  background: rgba(4, 7, 15, 0.62);
  backdrop-filter: blur(3px);
}

.assistant-drawer {
  position: relative;
  display: flex;
  width: min(412px, 100vw);
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  border-left: 1px solid rgba(182, 168, 255, 0.26);
  background:
    radial-gradient(ellipse at 100% 0%, rgba(92, 73, 152, 0.24), transparent 42%),
    linear-gradient(165deg, rgba(21, 25, 43, 0.985), rgba(9, 13, 24, 0.985));
  box-shadow: -22px 0 64px rgba(0, 0, 0, 0.5);
  animation: assistant-drawer-in 0.28s ease;
}

.assistant-drawer:focus {
  outline: none;
}

.assistant-drawer-header {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 24px 22px 18px;
  border-bottom: 1px solid var(--line);
}

.assistant-drawer-kicker {
  margin: 0 0 8px;
  color: var(--purple-soft);
  font-size: 10.5px;
  letter-spacing: 0.18em;
}

.assistant-drawer-header h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 25px;
  font-weight: 400;
  letter-spacing: -0.01em;
}

.assistant-drawer-subtitle {
  margin: 8px 0 0;
  color: #8f96aa;
  font-size: 12px;
  line-height: 1.65;
}

.assistant-drawer-close {
  flex-shrink: 0;
  display: inline-flex;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(18, 23, 39, 0.72);
  color: #b8bdd0;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}

.assistant-drawer-close:hover {
  border-color: var(--line-strong);
  background: rgba(169, 154, 244, 0.14);
  color: #fff;
}

.assistant-drawer-scroll {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 18px 22px calc(20px + env(safe-area-inset-bottom));
  scrollbar-width: thin;
  scrollbar-color: rgba(169, 154, 244, 0.35) transparent;
}

.assistant-backdrop-enter-active,
.assistant-backdrop-leave-active {
  transition: opacity 0.24s ease;
}

.assistant-backdrop-enter-from,
.assistant-backdrop-leave-to {
  opacity: 0;
}

.assistant-backdrop-enter-active .assistant-drawer,
.assistant-backdrop-leave-active .assistant-drawer {
  transition: transform 0.28s ease;
}

.assistant-backdrop-enter-from .assistant-drawer,
.assistant-backdrop-leave-to .assistant-drawer {
  transform: translateX(24px);
}

@keyframes assistant-drawer-in {
  from {
    transform: translateX(24px);
    opacity: 0.6;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 640px) {
  .assistant-launcher {
    right: max(16px, env(safe-area-inset-right));
    bottom: max(16px, env(safe-area-inset-bottom));
    width: 52px;
    height: 52px;
    min-height: 52px;
    justify-content: center;
    padding: 0;
  }

  .assistant-launcher-text {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .assistant-launcher-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 19px;
    height: 19px;
    border: 1px solid rgba(20, 24, 42, 0.95);
    background: #8f7ce8;
    color: #fff;
  }

  .assistant-backdrop {
    align-items: flex-end;
  }

  .assistant-drawer {
    width: 100%;
    height: min(88dvh, 760px);
    border-top: 1px solid rgba(182, 168, 255, 0.3);
    border-left: 0;
    border-radius: 20px 20px 0 0;
    box-shadow: 0 -22px 64px rgba(0, 0, 0, 0.52);
    animation: assistant-sheet-in 0.28s ease;
  }

  .assistant-drawer-header {
    padding: 18px 18px 14px;
  }

  .assistant-drawer-scroll {
    padding: 16px 18px calc(18px + env(safe-area-inset-bottom));
  }

  .assistant-backdrop-enter-from .assistant-drawer,
  .assistant-backdrop-leave-to .assistant-drawer {
    transform: translateY(28px);
  }
}

@keyframes assistant-sheet-in {
  from {
    transform: translateY(28px);
    opacity: 0.6;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .assistant-drawer,
  .assistant-launcher,
  .assistant-backdrop-enter-active,
  .assistant-backdrop-leave-active,
  .assistant-backdrop-enter-active .assistant-drawer,
  .assistant-backdrop-leave-active .assistant-drawer {
    animation: none;
    transition: none;
  }
}
</style>
