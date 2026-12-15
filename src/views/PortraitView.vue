<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PageBridge from '../components/PageBridge.vue'
import ChapterNav from '../components/ChapterNav.vue'
import PortraitReport from '../components/PortraitReport.vue'
import { fetchApi } from '../services/api'
import { useAssistantStore } from '../stores/useAssistantStore'
import { buildDefaultReport, buildPortraitReport } from '../utils/assistantReport'
import {
  isAssistantAiEnabled,
  requestAiNarrative
} from '../services/assistantAi'

const store = useAssistantStore()

const context = ref(null)
const loading = ref(true)
const error = ref('')
const usingDefault = ref(false)

const aiNarrative = ref(null)
const aiLoading = ref(false)
const aiError = ref('')

let contextRequestId = 0
let contextController = null
let aiRequestId = 0

const personalReport = computed(() => {
  if (!context.value) return null
  return buildPortraitReport(store.profile, context.value)
})

const hasPersonal = computed(() => Boolean(personalReport.value?.hasData))

const displayReport = computed(() => {
  if (!context.value) return null
  if (usingDefault.value) return buildDefaultReport(context.value)
  return personalReport.value
})

async function loadContext() {
  const requestId = ++contextRequestId
  if (contextController) contextController.abort()
  contextController = new AbortController()

  loading.value = true
  error.value = ''

  try {
    const data = await fetchApi('assistant/context', { signal: contextController.signal })
    if (requestId !== contextRequestId) return
    context.value = data
    usingDefault.value = false
  } catch (requestError) {
    if (requestId !== contextRequestId || requestError?.name === 'AbortError') return
    console.error('Failed to load assistant context:', requestError)
    error.value = '画像资料暂时无法加载。请确认后端 API 已启动，然后重试。'
  } finally {
    if (requestId === contextRequestId) loading.value = false
  }
}

function showDefaultReport() {
  if (context.value) usingDefault.value = true
}

function usePersonalReport() {
  usingDefault.value = false
}

function handleClear() {
  store.clearAll()
  usingDefault.value = false
  aiNarrative.value = null
  aiError.value = ''
}

async function handleRequestAi() {
  if (!personalReport.value || !isAssistantAiEnabled) return
  if (!store.profile.settings.aiConsent) {
    aiError.value = '请先在随身助手“我的足迹”中勾选“允许发送结构化画像摘要以润色文案”。'
    return
  }
  const requestId = ++aiRequestId
  aiLoading.value = true
  aiError.value = ''

  try {
    const result = await requestAiNarrative(personalReport.value, store.profile)
    if (requestId !== aiRequestId) return
    if (!result) {
      aiNarrative.value = null
      aiError.value = 'AI 接口暂未返回可用内容，已继续显示本地画像。'
    } else {
      aiNarrative.value = result
    }
  } catch (requestError) {
    if (requestId !== aiRequestId) return
    console.error('Failed to request AI narrative:', requestError)
    aiError.value = 'AI 润色暂时不可用，已继续显示本地画像结果。'
  } finally {
    if (requestId === aiRequestId) aiLoading.value = false
  }
}

onMounted(loadContext)

onUnmounted(() => {
  contextRequestId += 1
  aiRequestId += 1
  contextController?.abort()
})
</script>

<template>
  <main class="content-page portrait-page">
    <header class="page-intro page-width portrait-intro">
      <p class="eyebrow">06 / YOUR REFLECTION</p>
      <h1>专属探索画像</h1>
      <p class="page-lead">
        走过基础概念、理论人物、人格结构与梦境之后，这里会把你在站内的选择、浏览与自述整理成一份探索侧写，
        并给出可以继续阅读的理论视角与书目建议。
      </p>
      <div class="portrait-intro-actions">
        <button type="button" class="portrait-intro-btn" @click="store.openDrawer()">打开随身助手</button>
        <RouterLink class="portrait-intro-link" to="/references">回看参考资料</RouterLink>
      </div>
    </header>

    <PageBridge />

    <div class="page-width portrait-content">
      <section v-if="loading" class="portrait-state" role="status" aria-live="polite">
        <span class="portrait-state-spinner" aria-hidden="true"></span>
        <h2>正在整理你的探索画像…</h2>
        <p>正在读取站内的人格方向、心理机制、人物与书目资料。</p>
      </section>

      <section v-else-if="error" class="portrait-state portrait-state--error" role="alert">
        <span class="portrait-state-icon" aria-hidden="true">✦</span>
        <h2>画像资料暂时无法加载</h2>
        <p>{{ error }}</p>
        <p class="portrait-state-hint">
          提示：仅启动前端 Vite 时无法读取数据库内容。请在项目根目录运行
          <code>npm run dev</code>，或另开终端运行 <code>npm run dev:api</code> 后再重试。
        </p>
        <button type="button" class="portrait-state-btn" @click="loadContext">重新加载</button>
      </section>

      <template v-else-if="displayReport">
        <section v-if="!usingDefault && !displayReport.hasData" class="portrait-state portrait-state--empty">
          <span class="portrait-state-icon" aria-hidden="true">✦</span>
          <h2>还差一点你的记录</h2>
          <p>
            目前这里还没有足够的个人线索。打开随身助手勾选近期状态、写下关注的主题或一段梦境，
            也可以先去浏览人格结构、理论人物与梦境探索页面。
          </p>
          <div class="portrait-state-actions">
            <button type="button" class="portrait-state-btn" @click="store.openDrawer()">打开随身助手</button>
            <button type="button" class="portrait-state-btn portrait-state-btn--ghost" @click="showDefaultReport">
              先看通识推荐
            </button>
            <RouterLink class="portrait-state-link" to="/dreams">去梦境探索看看</RouterLink>
          </div>
        </section>

        <PortraitReport
          v-else
          :report="displayReport"
          :is-default="usingDefault"
          :has-personal="hasPersonal"
          :ai-enabled="isAssistantAiEnabled"
          :ai-narrative="aiNarrative"
          :ai-loading="aiLoading"
          :ai-error="aiError"
          @open-assistant="store.openDrawer()"
          @use-personal="usePersonalReport"
          @clear="handleClear"
          @request-ai="handleRequestAi"
        />
      </template>
    </div>

    <ChapterNav />
  </main>
</template>

<style scoped>
.portrait-page {
  min-height: 80vh;
}

.portrait-intro-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 22px;
}

.portrait-intro-btn,
.portrait-state-btn {
  display: inline-flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border: 1px solid rgba(196, 184, 255, 0.42);
  border-radius: var(--radius-sm);
  background: rgba(169, 154, 244, 0.14);
  color: #dcd5fb;
  font-size: 12.5px;
  line-height: 1.3;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s, transform 0.2s;
}

.portrait-intro-btn:hover,
.portrait-state-btn:hover {
  border-color: var(--line-strong);
  background: rgba(169, 154, 244, 0.24);
  color: #fff;
  transform: translateY(-1px);
}

.portrait-intro-link,
.portrait-state-link {
  color: #c6bcef;
  font-size: 13px;
  transition: color 0.2s;
}

.portrait-intro-link:hover,
.portrait-state-link:hover {
  color: #e2dcff;
}

.portrait-content {
  min-height: 260px;
}

.portrait-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  max-width: 680px;
  margin: 10px auto 80px;
  padding: 42px 30px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 50% 0%, rgba(91, 72, 154, 0.18), transparent 60%),
    rgba(14, 18, 34, 0.72);
  text-align: center;
}

.portrait-state--error {
  border-color: rgba(226, 157, 157, 0.24);
}

.portrait-state h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(22px, 2.8vw, 30px);
  font-weight: 400;
}

.portrait-state p {
  max-width: 520px;
  margin: 0;
  color: #9da3b5;
  font-size: 13.5px;
  line-height: 1.85;
}

.portrait-state-hint {
  padding: 11px 14px;
  border: 1px dashed rgba(182, 168, 255, 0.25);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.5);
  color: #8c92a5 !important;
  font-size: 12px !important;
}

.portrait-state-hint code {
  padding: 1px 6px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: rgba(169, 154, 244, 0.12);
  color: #cfc7f2;
  font-family: Consolas, Monaco, monospace;
  font-size: 11.5px;
}

.portrait-state-icon {
  color: var(--gold-soft);
  font-size: 24px;
  line-height: 1;
  text-shadow: 0 0 20px rgba(230, 201, 148, 0.4);
}

.portrait-state-spinner {
  width: 34px;
  height: 34px;
  border: 2px solid rgba(169, 154, 244, 0.2);
  border-top-color: var(--purple-soft);
  border-right-color: var(--gold-soft);
  border-radius: 50%;
  animation: portrait-spin 0.9s linear infinite;
}

.portrait-state-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 16px;
  margin-top: 6px;
}

.portrait-state-btn--ghost {
  border-color: var(--line);
  background: rgba(16, 21, 36, 0.62);
  color: #a9afbf;
}

.portrait-intro-btn:focus-visible,
.portrait-state-btn:focus-visible,
.portrait-intro-link:focus-visible,
.portrait-state-link:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 3px;
}

@keyframes portrait-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 600px) {
  .portrait-state {
    padding: 32px 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portrait-state-spinner {
    animation: none;
  }

  .portrait-intro-btn,
  .portrait-state-btn {
    transition: none;
  }
}
</style>
