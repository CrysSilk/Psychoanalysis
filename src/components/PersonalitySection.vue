<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { usePsychoStore } from '../stores/usePsychoStore'
import { useAssistantStore } from '../stores/useAssistantStore'
import { fetchApi } from '../services/api'
import PersonalityRelationFace from './PersonalityRelationFace.vue'

const store = usePsychoStore()
const assistant = useAssistantStore()
const directions = ref([])
const loading = ref(true)
const error = ref('')

/* ── 3D 单卡翻转状态机 ────────────────────────────────────────
 * 舞台只放一个 .flipper：front = 当前面，back = 目标面。
 * 切换时目标内容预渲染到 back，整体绕 Y 轴翻转，半程交换正反，
 * 动画结束只有目标面正对用户。任何时刻至多两张卡（一正一反），
 * 无侧壁干扰，不会"跳面"。
 */
const FLIP_DURATION = 720        // ms，与 CSS transition 时长一致
const FACE_COUNT = 4             // 3 人格 + 1 对照
const currentIndex = ref(0)
const direction = ref(1)         // 1 = 右翻（下一张），-1 = 左翻
const isFlipping = ref(false)
const faceFlipped = ref(false)   // 关系图子视图（背面子层）
const relationTab = ref('static')
const dynamicStep = ref(0)
const reduceMotion = ref(false)

let flipTimer = null
let swapTimer = null
let mediaQuery = null
let touchStartX = null

const total = computed(() => FACE_COUNT)
const current = computed(() => directions.value[currentIndex.value] ?? null)
const isCompare = computed(() => currentIndex.value === FACE_COUNT - 1)
const isBusy = computed(() => isFlipping.value)

// 目标面内容（预渲染到 back 面）
const targetIndex = ref(1)
const target = computed(() => directions.value[targetIndex.value] ?? null)
const targetIsCompare = computed(() => targetIndex.value === FACE_COUNT - 1)

const compareRows = computed(() => {
  const map = {
    id: { principle: '快乐', level: '潜意识', born: '天生', one: '要' },
    ego: { principle: '现实', level: '三层横跨', born: '2–3 岁', one: '权衡' },
    superego: { principle: '道德', level: '部分意识', born: '4–6 岁', one: '该不该' }
  }
  const cols = directions.value.map((d) => map[d.code] ?? {})
  return [
    ['遵循原则', ...cols.map((c) => c.principle ?? '')],
    ['意识层次', ...cols.map((c) => c.level ?? '')],
    ['形成时间', ...cols.map((c) => c.born ?? '')],
    ['一句话', ...cols.map((c) => c.one ?? '')]
  ]
})

function parseTraits(item) {
  return Array.isArray(item?.traits) ? item.traits : []
}

function syncStore() {
  if (isCompare.value) return
  const item = directions.value[currentIndex.value]
  if (item && typeof item.code === 'string') {
    store.setActivePersonality(item.code)
    assistant.recordPersonality(item.code)
  }
}

function resetInnerFace() {
  faceFlipped.value = false
  relationTab.value = 'static'
  dynamicStep.value = 0
}

// 翻转后的落定：把目标定为当前
function settleToTarget() {
  currentIndex.value = targetIndex.value
  resetInnerFace()
  syncStore()
}

function requestSwitch(step) {
  if (isBusy.value || total.value < 2) return
  isFlipping.value = true
  direction.value = step >= 0 ? 1 : -1
  // 目标索引
  targetIndex.value = (currentIndex.value + (step >= 0 ? 1 : -1) + total.value) % total.value
  resetInnerFace()

  const wait = reduceMotion.value ? 0 : FLIP_DURATION
  // 半程（wait/2）交换正反面；全程（wait）解锁
  window.clearTimeout(swapTimer)
  window.clearTimeout(flipTimer)
  swapTimer = window.setTimeout(() => { settleToTarget() }, wait / 2)
  flipTimer = window.setTimeout(() => { isFlipping.value = false }, wait)

  if (reduceMotion.value) {
    // 减少动效：直接落定，无动画
    settleToTarget()
    isFlipping.value = false
  }
}

function goTo(index) {
  if (isBusy.value || index === currentIndex.value || total.value < 2) return
  let diff = (index - currentIndex.value + total.value) % total.value
  if (diff > total.value / 2) diff -= total.value
  requestSwitch(diff > 0 ? 1 : -1)
}

// 人格面翻面进入关系图（对照面不提供）
function toggleFlip() {
  if (isBusy.value || isCompare.value) return
  faceFlipped.value = !faceFlipped.value
}

function setTab(tab) {
  if (isBusy.value || !faceFlipped.value) return
  relationTab.value = tab
  if (tab === 'dynamic') dynamicStep.value = 0
}

function nextStep() {
  if (isBusy.value) return
  dynamicStep.value = Math.min(4, dynamicStep.value + 1)
}

function replaySteps() {
  if (isBusy.value) return
  dynamicStep.value = 0
  window.setTimeout(() => { if (!isBusy.value) dynamicStep.value = 4 }, reduceMotion.value ? 20 : 300)
}

function onTouchStart(event) {
  touchStartX = event.changedTouches?.[0]?.clientX ?? null
}

function onTouchEnd(event) {
  if (touchStartX === null) return
  const endX = event.changedTouches?.[0]?.clientX ?? 0
  const deltaX = endX - touchStartX
  touchStartX = null
  if (Math.abs(deltaX) < 50) return
  requestSwitch(deltaX < 0 ? 1 : -1)
}

function onMotionChange(event) {
  reduceMotion.value = event.matches
}

onMounted(async () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduceMotion.value = mediaQuery.matches
    mediaQuery.addEventListener?.('change', onMotionChange)
  }
  try {
    const data = await fetchApi('directions')
    directions.value = Array.isArray(data) ? data : []
    if (directions.value.length) {
      const index = directions.value.findIndex((item) => item.code === store.activePersonality)
      currentIndex.value = index >= 0 ? index : 0
      targetIndex.value = (currentIndex.value + 1) % total.value
      syncStore()
    }
  } catch (requestError) {
    console.error('Failed to load personality directions:', requestError)
    error.value = '人格结构资料暂时无法加载，请稍后重试。'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  window.clearTimeout(flipTimer)
  window.clearTimeout(swapTimer)
  if (mediaQuery) mediaQuery.removeEventListener?.('change', onMotionChange)
})
</script>

<template>
  <section id="personality" class="personality-section page-width">
    <div class="section-head">
      <p class="eyebrow">TRIPARTITE MODEL</p>
      <h2>人格的三元结构</h2>
      <p class="subtitle">点击箭头、圆点或左右滑动，卡片翻转到本我 / 自我 / 超我 / 横向对照；点击人格卡可查看关系图</p>
    </div>

    <p v-if="loading" class="data-message" role="status">正在加载人格结构资料…</p>
    <p v-else-if="error" class="data-message" role="alert">{{ error }}</p>
    <p v-else-if="!directions.length" class="data-message" role="status">数据库中暂无人格结构资料。</p>

    <template v-else>
      <div
        class="carousel-region"
        role="region"
        aria-roledescription="翻转卡片"
        aria-label="人格结构模型"
        tabindex="0"
        @keydown.left.prevent="requestSwitch(-1)"
        @keydown.right.prevent="requestSwitch(1)"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div class="stage" :class="{ 'reduce-motion': reduceMotion }">
          <div
            class="flipper"
            :class="{ flipping: isFlipping, 'dir-left': direction < 0 }"
          >
            <!-- 正面：当前面 -->
            <div class="card-face card-front">
              <!-- 人格面：内层翻转 属性卡 ↔ 关系图 -->
              <div v-if="!isCompare" class="relation-toggle" :class="{ flipped: faceFlipped }">
                <div class="face-inner rel-front">
                  <div class="card-top">
                    <span class="card-index">0{{ currentIndex + 1 }}</span>
                    <span class="card-en">{{ (current?.name_en || '').toUpperCase() }}</span>
                  </div>
                  <div class="symbol-row">
                    <svg class="symbol" viewBox="0 0 120 120" role="img" :aria-label="`${current?.name}的符号`">
                      <circle v-if="current?.symbol === 'circle'" cx="60" cy="60" r="46" class="symbol-shape" />
                      <circle v-if="current?.symbol === 'circle'" cx="60" cy="60" r="33" class="symbol-inner" />
                      <rect v-if="current?.symbol === 'square'" x="18" y="18" width="84" height="84" rx="10" class="symbol-shape" />
                      <polygon v-if="current?.symbol === 'triangle'" points="60,18 104,96 16,96" class="symbol-shape" />
                      <text x="60" y="60" text-anchor="middle" dominant-baseline="central" class="symbol-text">{{ current?.name }}</text>
                    </svg>
                    <div class="symbol-meta">
                      <h3>{{ current?.name }} <span class="card-en">{{ current?.name_en }}</span></h3>
                      <p class="card-principle">{{ current?.principle }} · {{ current?.principle_en }}</p>
                    </div>
                  </div>
                  <p class="slogan">{{ current?.slogan }}</p>
                  <p class="role">{{ current?.role }}</p>
                  <ul v-if="parseTraits(current).length" class="traits" aria-label="四项属性">
                    <li v-for="[label, value] in parseTraits(current)" :key="label">
                      <strong>{{ label }}</strong><span>{{ value }}</span>
                    </li>
                  </ul>
                  <button class="flip-cta" type="button" @click="toggleFlip">查看关系图 ›</button>
                </div>

                <!-- 关系图背面 -->
                <div class="face-inner rel-back">
                  <div class="back-head">
                    <button class="back-return" type="button" aria-label="返回人格卡片" @click="toggleFlip">‹ 返回</button>
                    <div class="rel-tabs" role="tablist" aria-label="关系视图">
                      <button class="rel-tab" type="button" role="tab" :aria-selected="relationTab === 'static'" :class="{ active: relationTab === 'static' }" @click="setTab('static')">静态结构</button>
                      <button class="rel-tab" type="button" role="tab" :aria-selected="relationTab === 'dynamic'" :class="{ active: relationTab === 'dynamic' }" @click="setTab('dynamic')">动态过程</button>
                    </div>
                  </div>
                  <div class="back-body">
                    <PersonalityRelationFace
                      :directions="directions"
                      :current-code="current?.code || ''"
                      :tab="relationTab"
                      :dynamic-step="dynamicStep"
                      @select="goTo"
                    />
                    <div v-if="relationTab === 'dynamic'" class="step-controls">
                      <button type="button" :disabled="dynamicStep >= 4" @click="nextStep">下一步</button>
                      <button type="button" @click="replaySteps">重播</button>
                      <span class="step-count" aria-live="polite">{{ dynamicStep + 1 }} / 5</span>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 对照面 -->
              <div v-else class="face-inner compare-inner">
                <div class="card-top">
                  <span class="card-index">04</span>
                  <span class="card-en">COMPARISON</span>
                </div>
                <h3>横向对照</h3>
                <p class="compare-note">同一个维度、三种答案 —— 记住三者最快的方式。</p>
                <div class="table-wrap">
                  <table class="compare-table">
                    <thead>
                      <tr><th scope="col">维度</th><th scope="col" class="col-gold">本我</th><th scope="col" class="col-purple">自我</th><th scope="col" class="col-blue">超我</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in compareRows" :key="row[0]">
                        <th scope="row">{{ row[0] }}</th>
                        <td v-for="(cell, i) in row.slice(1)" :key="i">{{ cell }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- 背面：目标面（预渲染，翻转后成为新正面） -->
            <div class="card-face card-back">
              <div v-if="!targetIsCompare" class="face-inner">
                <div class="card-top">
                  <span class="card-index">0{{ targetIndex + 1 }}</span>
                  <span class="card-en">{{ (target?.name_en || '').toUpperCase() }}</span>
                </div>
                <div class="symbol-row">
                  <svg class="symbol" viewBox="0 0 120 120" role="img" :aria-label="`${target?.name}的符号`">
                    <circle v-if="target?.symbol === 'circle'" cx="60" cy="60" r="46" class="symbol-shape" />
                    <circle v-if="target?.symbol === 'circle'" cx="60" cy="60" r="33" class="symbol-inner" />
                    <rect v-if="target?.symbol === 'square'" x="18" y="18" width="84" height="84" rx="10" class="symbol-shape" />
                    <polygon v-if="target?.symbol === 'triangle'" points="60,18 104,96 16,96" class="symbol-shape" />
                    <text x="60" y="60" text-anchor="middle" dominant-baseline="central" class="symbol-text">{{ target?.name }}</text>
                  </svg>
                  <div class="symbol-meta">
                    <h3>{{ target?.name }} <span class="card-en">{{ target?.name_en }}</span></h3>
                    <p class="card-principle">{{ target?.principle }} · {{ target?.principle_en }}</p>
                  </div>
                </div>
                <p class="slogan">{{ target?.slogan }}</p>
                <p class="role">{{ target?.role }}</p>
                <ul v-if="parseTraits(target).length" class="traits" aria-label="四项属性">
                  <li v-for="[label, value] in parseTraits(target)" :key="label">
                    <strong>{{ label }}</strong><span>{{ value }}</span>
                  </li>
                </ul>
              </div>
              <div v-else class="face-inner compare-inner">
                <div class="card-top">
                  <span class="card-index">04</span>
                  <span class="card-en">COMPARISON</span>
                </div>
                <h3>横向对照</h3>
                <p class="compare-note">同一个维度、三种答案 —— 记住三者最快的方式。</p>
                <div class="table-wrap">
                  <table class="compare-table">
                    <thead>
                      <tr><th scope="col">维度</th><th scope="col" class="col-gold">本我</th><th scope="col" class="col-purple">自我</th><th scope="col" class="col-blue">超我</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in compareRows" :key="row[0]">
                        <th scope="row">{{ row[0] }}</th>
                        <td v-for="(cell, i) in row.slice(1)" :key="i">{{ cell }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="controls">
        <button class="nav-arrow" type="button" aria-label="上一个面" @click="requestSwitch(-1)">‹</button>
        <div class="dots" role="group" aria-label="选择视图">
          <button
            v-for="(item, index) in directions"
            :key="`dot-${item.code ?? item.id}`"
            class="dot"
            type="button"
            :aria-label="`切换到${item.name}`"
            :aria-current="index === currentIndex ? 'true' : undefined"
            @click="goTo(index)"
          ></button>
          <button
            class="dot"
            type="button"
            aria-label="切换到横向对照"
            :aria-current="currentIndex === FACE_COUNT - 1 ? 'true' : undefined"
            @click="goTo(FACE_COUNT - 1)"
          ></button>
        </div>
        <button class="nav-arrow" type="button" aria-label="下一个面" @click="requestSwitch(1)">›</button>
      </div>

      <p class="sr-only" aria-live="polite">当前显示：{{ isCompare ? '横向对照' : current?.name }}</p>
    </template>
  </section>
</template>

<style scoped>
.data-message { color: var(--muted); font-size: 14px; }
.personality-section { padding-top: 12px; padding-bottom: 90px; }
.section-head { margin-bottom: 28px; }
.section-head .eyebrow { margin: 0 0 10px; }
.section-head h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.6vw, 38px);
  font-weight: 400;
}
.subtitle { margin: 10px 0 0; color: var(--muted); font-size: 14px; line-height: 1.7; }

.carousel-region { position: relative; outline: none; }
.carousel-region:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 8px;
  border-radius: var(--radius-md);
}

/* 3D 单卡舞台：只翻转一张卡，正反两面承载旧/新内容 */
.stage {
  --card-w: min(680px, 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 560px;
  perspective: 1600px;
  perspective-origin: 50% 46%;
}

.flipper {
  position: relative;
  width: var(--card-w);
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.72s cubic-bezier(0.2, 0.75, 0.2, 1);
  will-change: transform;
}

.stage.reduce-motion .flipper { transition: none; }

/* 翻转：右翻 rotateY(-180)，左翻 rotateY(180) */
.flipper.flipping { transform: rotateY(-180deg); }
.flipper.flipping.dir-left { transform: rotateY(180deg); }

.card-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: linear-gradient(145deg, rgba(30, 35, 56, 0.97), rgba(16, 21, 34, 0.95));
  box-shadow: 0 20px 46px rgba(6, 8, 18, 0.55), inset 0 0 46px rgba(169, 154, 244, 0.05);
}

.card-front { border-color: rgba(182, 168, 255, 0.5); }

/* 背面先转 180°，使文字不被镜像 */
.card-back { transform: rotateY(180deg); }

.face-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 26px 30px;
  overflow-y: auto;
}

.card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.card-index { color: #9e91d8; font-size: 11px; font-weight: 500; letter-spacing: 0.14em; }
.card-en { color: var(--purple-soft); font-size: 11px; letter-spacing: 0.16em; }

.symbol-row { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
.symbol { width: 72px; height: 72px; flex-shrink: 0; }
.symbol-shape { fill: rgba(18, 23, 42, 0.7); stroke: var(--purple-soft); stroke-width: 1.5; }
.symbol-inner { fill: none; stroke: var(--purple-soft); stroke-width: 0.8; stroke-dasharray: 3 3; }
.symbol-text { fill: var(--purple-soft); font-size: 16px; font-weight: 600; }
.symbol-meta h3 { margin: 0; color: #f0eef8; font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: 400; }
.card-principle { margin: 6px 0 0; color: var(--purple-soft); font-size: 12px; letter-spacing: 0.04em; }

.slogan { margin: 10px 0 4px; color: #f0eef8; font-size: 15px; font-weight: 500; }
.role { margin: 0 0 16px; color: var(--muted); font-size: 13px; }

.traits { margin: 0; padding-top: 14px; border-top: 1px solid var(--line); list-style: none; }
.traits li { padding: 4px 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
.traits strong { margin-right: 10px; color: #cfd3e0; font-weight: 500; }

.flip-cta {
  align-self: flex-start;
  margin-top: auto;
  padding-top: 16px;
  border: 0;
  background: none;
  color: var(--purple-soft);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

/* 关系图翻面（保留静态/动态图）：正面人格卡内嵌第二层 flipper */
.relation-toggle {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.72s cubic-bezier(0.2, 0.75, 0.2, 1);
}
.relation-toggle.flipped { transform: rotateY(180deg); }
.stage.reduce-motion .relation-toggle { transition: none; }

.rel-front,
.rel-back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
}
.rel-back { transform: rotateY(180deg); }

.back-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  border-bottom: 1px solid var(--line);
}
.back-return {
  padding: 6px 0;
  border: 0;
  background: none;
  color: var(--purple-soft);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.rel-tabs { display: flex; gap: 6px; }
.rel-tab {
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.65);
  color: #9ba1b3;
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.rel-tab.active {
  border-color: rgba(182, 168, 255, 0.5);
  background: rgba(169, 154, 244, 0.14);
  color: #eeeaff;
}
.back-body {
  flex: 1;
  padding: 18px 22px 22px;
  overflow-y: auto;
}
.step-controls { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
.step-controls button {
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.65);
  color: #d7d9e5;
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.step-controls button:disabled { opacity: 0.45; cursor: not-allowed; }
.step-count { color: var(--muted); font-size: 12.5px; }

.compare-inner h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 28px;
  font-weight: 400;
}
.compare-note { margin: 8px 0 18px; color: var(--muted); font-size: 13px; }
.table-wrap { overflow-x: auto; }
.compare-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.compare-table th, .compare-table td { padding: 12px 14px; text-align: center; border-bottom: 1px solid var(--line); }
.compare-table thead th { color: #f0eef8; font-weight: 500; }
.compare-table tbody th { color: var(--muted); font-weight: 400; text-align: left; }
.compare-table td { color: #cfd3e0; }
.col-gold { color: var(--gold-soft) !important; }
.col-purple { color: var(--purple-soft) !important; }
.col-blue { color: #8db8ff !important; }

.controls { display: flex; align-items: center; justify-content: center; gap: 22px; margin-top: 8px; }
.nav-arrow {
  display: inline-flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(20, 25, 40, 0.75);
  color: #c9c2e6;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}
.nav-arrow:hover { border-color: var(--line-strong); background: rgba(169, 154, 244, 0.14); color: #eeeaff; }

.dots { display: flex; align-items: center; gap: 10px; }
.dot {
  width: 14px;
  height: 14px;
  padding: 0;
  border: 1px solid var(--purple-soft);
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.dot:hover { transform: scale(1.2); }
.dot[aria-current='true'] { background: var(--purple-soft); box-shadow: 0 0 10px rgba(182, 168, 255, 0.6); }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 860px) {
  .stage { height: 620px; }
}

@media (max-width: 600px) {
  .stage { height: 680px; }
  .face-inner { padding: 22px 20px; }
  .symbol-row { flex-direction: column; align-items: flex-start; }
  .symbol-meta h3 { font-size: 24px; }
}

@media (prefers-reduced-motion: reduce) {
  .flipper { transition: none; }
}
</style>
