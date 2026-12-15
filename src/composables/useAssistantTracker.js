import { onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAssistantStore } from '../stores/useAssistantStore'

// 全站只初始化一次：记录路由访问次数与页面可见时的有效停留时长
export function useAssistantTracker() {
  const router = useRouter()
  const route = useRoute()
  const store = useAssistantStore()

  let activePath = ''
  let segmentStartedAt = 0

  function isVisible() {
    return typeof document === 'undefined' || document.visibilityState !== 'hidden'
  }

  function flush() {
    if (!activePath || !segmentStartedAt) return
    const elapsed = performance.now() - segmentStartedAt
    segmentStartedAt = 0
    if (elapsed >= 100 && store.trackingEnabled) {
      store.recordRouteDwell(activePath, elapsed)
    }
  }

  function begin(path) {
    if (typeof path !== 'string' || !path.startsWith('/')) return

    if (activePath === path) {
      if (isVisible() && !segmentStartedAt && store.trackingEnabled) {
        segmentStartedAt = performance.now()
      }
      return
    }

    flush()
    activePath = path
    segmentStartedAt = isVisible() && store.trackingEnabled ? performance.now() : 0
    if (store.trackingEnabled) store.recordRouteVisit(path)
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'hidden') {
      flush()
    } else if (activePath && !segmentStartedAt && store.trackingEnabled) {
      segmentStartedAt = performance.now()
    }
  }

  function onPageHide() {
    flush()
    store.persistNow()
  }

  const removeAfterEach = router.afterEach((to, _from, failure) => {
    if (!failure) begin(to.path)
  })

  watch(
    () => store.trackingEnabled,
    (enabled) => {
      if (!enabled) {
        segmentStartedAt = 0
      } else if (activePath && isVisible() && !segmentStartedAt) {
        segmentStartedAt = performance.now()
      }
    }
  )

  onMounted(() => {
    begin(route.path)
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', onPageHide)
  })

  onUnmounted(() => {
    flush()
    store.persistNow()
    removeAfterEach()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', onPageHide)
  })
}
