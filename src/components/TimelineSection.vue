<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { fetchApi } from '../services/api'
import { useAssistantStore } from '../stores/useAssistantStore'

const assistant = useAssistantStore()
const theories = ref([])
const loading = ref(true)
const error = ref('')
const selectedId = ref(null)
const detailsById = ref({})
const detailLoading = ref(false)
const detailError = ref('')

// 三条椭圆轨道：拉大内圈与中心球体的间距，避免与文字标签相互遮蔽
const ORBITS = [
  { rx: 138, ry: 118, speed: 0.00014 },
  { rx: 236, ry: 196, speed: -0.000095 },
  { rx: 334, ry: 274, speed: 0.000065 }
]
const GROUP_SIZES = [6, 7, 7]

const orbitOffsets = [0, 0, 0]
const planetElements = new Map()
const isHoveringPlanet = ref(false)
const isManualPaused = ref(false)
const systemReducedMotion = ref(false)
const isOrbitPaused = computed(
  () => isManualPaused.value || isHoveringPlanet.value || selectedId.value !== null
)

let rafId = null
let lastFrameTime = 0

function setPlanetRef(id, el) {
  if (el) {
    planetElements.set(id, el)
  } else {
    planetElements.delete(id)
  }
}

function applyPlanetPositions() {
  for (const item of allPlanets.value) {
    const el = planetElements.get(item.id)
    if (!el) continue

    const angle = item.baseAngle + orbitOffsets[item.orbitIndex]
    const sin = Math.sin(angle)
    const dx = item.rx * Math.cos(angle)
    const dy = item.ry * sin
    const depthScale = 0.92 + ((sin + 1) / 2) * 0.14

    el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`
    el.style.zIndex = selectedId.value === item.id ? '25' : String(Math.round(10 + sin * 5))
  }
}

function tickOrbit(now) {
  if (lastFrameTime && !isOrbitPaused.value) {
    const dt = Math.min(now - lastFrameTime, 64)
    for (let i = 0; i < ORBITS.length; i += 1) {
      orbitOffsets[i] += dt * ORBITS[i].speed
    }
    applyPlanetPositions()
  }
  lastFrameTime = now
  rafId = window.requestAnimationFrame(tickOrbit)
}

function toggleOrbitPause() {
  isManualPaused.value = !isManualPaused.value
}

function eraStart(era) {
  return Number(String(era || '').match(/^\d{4}/)?.[0] ?? 9999)
}
function eraEnd(era) {
  const m = String(era || '').match(/(\d{4})s?$/)
  return m ? m[1] : ''
}

const sortedTheories = computed(() =>
  [...theories.value].sort((a, b) => eraStart(a.era) - eraStart(b.era) || a.id - b.id)
)

const orbitGroups = computed(() => {
  const list = sortedTheories.value
  const groups = []
  let idx = 0

  GROUP_SIZES.forEach((size, gi) => {
    const slice = list.slice(idx, idx + size)
    idx += size
    if (!slice.length) return

    const orbit = ORBITS[gi]
    const items = slice.map((item, i) => {
      const baseAngle = -Math.PI / 2 + (i / slice.length) * Math.PI * 2
      return {
        ...item,
        orbitIndex: gi,
        rx: orbit.rx,
        ry: orbit.ry,
        baseAngle
      }
    })

    groups.push({
      index: gi,
      label: `${eraStart(slice[0].era)}s — ${eraEnd(slice[slice.length - 1].era)}s`,
      items
    })
  })

  return groups
})

const allPlanets = computed(() => orbitGroups.value.flatMap((g) => g.items))

const selectedPerson = computed(() =>
  allPlanets.value.find((item) => item.id === selectedId.value) || null
)

async function selectPerson(item) {
  selectedId.value = item.id
  assistant.recordThinker(item.id)
  detailError.value = ''
  if (detailsById.value[item.id]) return

  detailLoading.value = true
  try {
    detailsById.value[item.id] = await fetchApi(`thinkers/${item.id}`)
  } catch (requestError) {
    console.error(`Failed to load thinker ${item.id}:`, requestError)
    detailError.value = '人物详情暂时无法加载。'
  } finally {
    detailLoading.value = false
  }
}

function closeDetail() {
  selectedId.value = null
}

async function retryDetail() {
  if (!selectedId.value) return
  delete detailsById.value[selectedId.value]
  await selectPerson({ id: selectedId.value })
}

function onKeydown(event) {
  if (event.key === 'Escape') closeDetail()
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  systemReducedMotion.value = reducedMotion
  // 尊重系统"减少动态效果"设置：默认暂停，但保留手动开启入口
  if (reducedMotion) isManualPaused.value = true
  try {
    theories.value = await fetchApi('thinkers')
  } catch (requestError) {
    console.error('Failed to load thinker profiles:', requestError)
    error.value = '理论人物资料暂时无法加载，请稍后重试。'
  } finally {
    loading.value = false
  }
  await nextTick()
  applyPlanetPositions()
  // 循环始终运行：系统减少动态时 isManualPaused 为 true，点击"继续公转"即可启动
  if (theories.value.length) {
    rafId = window.requestAnimationFrame(tickOrbit)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId)
  }
})
</script>

<template>
  <section id="timeline" class="timeline">
    <!-- 流星装饰 -->
    <span class="meteor" style="--d: 0s; --x: 12%; --y: 8%"></span>
    <span class="meteor" style="--d: 2.8s; --x: 55%; --y: 4%"></span>
    <span class="meteor" style="--d: 5.2s; --x: 80%; --y: 16%"></span>

    <div class="timeline-header">
      <span class="section-tag">TIMELINE</span>
      <h2>精神分析发展史</h2>
      <p class="section-desc">点击环绕的小行星，查看对应人物的理论卡片。</p>
    </div>

    <p v-if="loading" class="section-desc data-message" role="status">正在加载理论人物资料…</p>
    <p v-else-if="error" class="section-desc data-message" role="alert">{{ error }}</p>

    <div v-else-if="theories.length" class="universe">
      <!-- 桌面端：行星环绕系统 -->
      <div class="orbit-system">
        <!-- 轨道环 -->
        <div
          v-for="(orbit, oi) in ORBITS"
          :key="orbit.rx"
          class="orbit-ring"
          :class="`orbit-${oi}`"
          :style="{ width: orbit.rx * 2 + 'px', height: orbit.ry * 2 + 'px' }"
        ></div>

        <!-- 中心巨大行星 -->
        <button type="button" class="core-planet" aria-label="精神分析中心" @click="closeDetail">
          <span class="core-aura" aria-hidden="true"></span>
          <span class="core-cn">精神分析</span>
          <span class="core-en">PSYCHOANALYSIS</span>
          <span class="core-count">{{ theories.length }} 位思想家</span>
        </button>

        <!-- 环绕的小行星 -->
        <button
          v-for="item in allPlanets"
          :key="item.id"
          :ref="(el) => setPlanetRef(item.id, el)"
          type="button"
          class="planet"
          :class="[`orbit-${item.orbitIndex}`, { selected: selectedId === item.id }]"
          :aria-label="`${item.era} ${item.name}`"
          @mouseenter="isHoveringPlanet = true"
          @mouseleave="isHoveringPlanet = false"
          @focus="isHoveringPlanet = true"
          @blur="isHoveringPlanet = false"
          @click="selectPerson(item)"
        >
          <span class="planet-visual" aria-hidden="true">
            <span class="planet-ring"></span>
            <span class="planet-core"></span>
          </span>
          <span class="planet-label">{{ item.name }}</span>
        </button>
      </div>

      <!-- 轨道图例 -->
      <div class="orbit-legend">
        <span v-for="group in orbitGroups" :key="group.index" class="legend-item">
          <i class="legend-dot" :class="`orbit-${group.index}`"></i>
          {{ group.label }}
        </span>
        <button
          type="button"
          class="orbit-toggle"
          :title="systemReducedMotion ? '系统已开启减少动态效果，点击可手动开启或暂停公转' : '暂停或继续小行星公转'"
          @click="toggleOrbitPause"
        >
          {{ isManualPaused ? '继续公转' : '暂停公转' }}
        </button>
      </div>

      <!-- 移动端：按轨道分组的列表 -->
      <div class="mobile-groups">
        <div v-for="group in orbitGroups" :key="group.index" class="mobile-group">
          <h3 class="mobile-group-title">{{ group.label }}</h3>
          <div class="mobile-planet-grid">
            <button
              v-for="item in group.items"
              :key="item.id"
              type="button"
              class="mobile-planet"
              :class="{ selected: selectedId === item.id }"
              @click="selectPerson(item)"
            >
              <span class="mobile-planet-name">{{ item.name }}</span>
              <span class="mobile-planet-school">{{ item.school }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    <p v-else class="section-desc data-message" role="status">数据库中暂无理论人物资料。</p>

    <!-- 详情浮层 -->
    <Transition name="modal">
      <div v-if="selectedPerson" class="modal-overlay" @click.self="closeDetail">
        <div class="detail-modal" role="dialog" aria-modal="true" :aria-label="`${selectedPerson.name}的理论卡片`">
          <button type="button" class="modal-close" aria-label="关闭" @click="closeDetail">×</button>

          <div class="modal-hero">
            <div class="modal-head">
              <span class="modal-era">{{ selectedPerson.era }}</span>
              <h3>{{ selectedPerson.name }}</h3>
              <span v-if="selectedPerson.name_en" class="modal-name-en">{{ selectedPerson.name_en }}</span>
              <span class="modal-school">{{ selectedPerson.school }}</span>
            </div>
            <div v-if="detailsById[selectedId]?.portrait_url" class="modal-portrait">
              <img
                :src="detailsById[selectedId].portrait_url"
                :alt="detailsById[selectedId].portrait_alt || `${selectedPerson.name}人物画像`"
                width="110"
                height="138"
              />
            </div>
          </div>

          <p v-if="detailLoading" class="detail-message" role="status">正在加载人物详情…</p>
          <div v-else-if="detailError" class="detail-message" role="alert">
            <span>{{ detailError }}</span>
            <button type="button" class="retry-button" @click="retryDetail">重试</button>
          </div>
          <template v-else-if="detailsById[selectedId]">
            <div class="modal-section">
              <h4>核心理论</h4>
              <p class="theory">{{ detailsById[selectedId].core_theory }}</p>
            </div>
            <blockquote class="quote">“{{ detailsById[selectedId].quote }}”</blockquote>
            <div class="modal-section">
              <h4>人物简介</h4>
              <p class="intro">{{ detailsById[selectedId].intro }}</p>
            </div>
            <p class="ref">参考资料：{{ detailsById[selectedId].reference }}</p>
          </template>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.timeline {
  position: relative;
  padding: 40px 0 20px;
  overflow-x: clip;
}

/* ===== 流星 ===== */
.meteor {
  position: absolute;
  top: var(--y, 10%);
  left: var(--x, 20%);
  width: 120px;
  height: 1.5px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(214, 204, 255, 0.78));
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  animation: meteor 8s linear infinite;
  animation-delay: var(--d, 0s);
}

@keyframes meteor {
  0%   { opacity: 0; transform: translate(0, 0) rotate(-32deg); }
  4%   { opacity: 0.85; }
  16%  { opacity: 0; transform: translate(220px, 140px) rotate(-32deg); }
  100% { opacity: 0; transform: translate(220px, 140px) rotate(-32deg); }
}

/* 标题区 */
.timeline-header {
  position: relative;
  z-index: 1;
  margin-bottom: 10px;
  text-align: center;
}

.section-tag {
  font-size: 12px;
  letter-spacing: 0.2em;
  color: var(--purple);
}

.timeline-header h2 {
  margin: 10px 0 8px;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.8vw, 38px);
  font-weight: 400;
}

.section-desc {
  margin: 0;
  font-size: 14px;
  color: var(--muted);
}

.data-message {
  margin-top: 20px;
}

/* ===== 行星系统 ===== */
.universe {
  position: relative;
  z-index: 1;
}

.orbit-system {
  position: relative;
  width: 780px;
  max-width: 100%;
  height: 640px;
  margin: 0 auto;
  contain: layout style;
}

/* 轨道环：仅描边 + 细腻星环微光，不拦截点击 */
.orbit-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border: 1px dashed rgba(182, 168, 255, 0.2);
  border-radius: 50%;
  pointer-events: none;
}

.orbit-ring.orbit-0 {
  border-color: rgba(167, 139, 250, 0.34);
  box-shadow: inset 0 0 28px rgba(139, 92, 246, 0.08);
}

.orbit-ring.orbit-1 {
  border-color: rgba(96, 165, 250, 0.28);
  box-shadow: inset 0 0 32px rgba(59, 130, 246, 0.06);
}

.orbit-ring.orbit-2 {
  border-color: rgba(244, 114, 182, 0.24);
  box-shadow: inset 0 0 36px rgba(236, 72, 153, 0.05);
}

/* 中心巨大行星：深空恒星核 */
.core-planet {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 112px;
  height: 112px;
  border-radius: 50%;
  border: 1px solid rgba(233, 213, 255, 0.6);
  background:
    radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.45), transparent 36%),
    radial-gradient(circle at 62% 68%, #9333ea 0%, #4c1d95 54%, #1e1b4b 88%, #0f0a24 100%);
  box-shadow:
    0 0 0 8px rgba(167, 139, 250, 0.08),
    0 0 42px rgba(139, 92, 246, 0.55),
    inset 0 0 18px rgba(216, 180, 254, 0.35),
    inset -12px -14px 26px rgba(8, 5, 24, 0.65);
  color: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  z-index: 6;
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}

.core-planet::before {
  content: '';
  position: absolute;
  inset: -24px;
  border-radius: 50%;
  border: 1px dashed rgba(196, 181, 253, 0.22);
  pointer-events: none;
  animation: core-spin 34s linear infinite reverse;
}

.core-aura {
  position: absolute;
  inset: -13px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    rgba(216, 180, 254, 0.45),
    transparent 28%,
    rgba(125, 211, 252, 0.32) 52%,
    transparent 76%,
    rgba(216, 180, 254, 0.45)
  );
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px));
  pointer-events: none;
  animation: core-spin 20s linear infinite;
}

@keyframes core-spin {
  to {
    transform: rotate(360deg);
  }
}

.core-planet:hover {
  transform: translate(-50%, -50%) scale(1.05);
  box-shadow:
    0 0 0 12px rgba(167, 139, 250, 0.12),
    0 0 58px rgba(139, 92, 246, 0.72),
    inset 0 0 22px rgba(233, 213, 255, 0.42),
    inset -12px -14px 26px rgba(8, 5, 24, 0.65);
}

.core-cn {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 16px;
  letter-spacing: 0.08em;
}

.core-en {
  font-size: 7.5px;
  letter-spacing: 0.16em;
  color: #ddd6fe;
}

.core-count {
  margin-top: 3px;
  font-size: 9.5px;
  color: #c4b5fd;
}

/* 小行星：GPU transform 定位，零重排卡顿 */
.planet {
  --planet-glow: rgba(167, 139, 250, 0.55);
  --planet-ring: rgba(221, 214, 254, 0.45);
  position: absolute;
  left: 50%;
  top: 50%;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 0;
  background: transparent;
  cursor: pointer;
  padding: 0;
  will-change: transform;
}

.planet-visual {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transition: transform 0.22s ease;
}

.planet-core {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.52);
  background:
    radial-gradient(circle at 28% 24%, rgba(255, 255, 255, 0.85), transparent 34%),
    radial-gradient(circle at 66% 70%, #a78bfa 0%, #6d28d9 58%, #2e1065 100%);
  box-shadow:
    0 0 12px var(--planet-glow),
    inset -4px -5px 7px rgba(8, 5, 24, 0.62);
  transition: box-shadow 0.22s ease, border-color 0.22s ease;
}

.planet-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 38px;
  height: 12px;
  border-radius: 50%;
  border: 1px solid var(--planet-ring);
  transform: translate(-50%, -50%) rotate(-24deg);
  opacity: 0.62;
  pointer-events: none;
  transition: opacity 0.22s ease, transform 0.22s ease, border-color 0.22s ease;
}

.planet.orbit-1 {
  --planet-glow: rgba(56, 189, 248, 0.55);
  --planet-ring: rgba(186, 230, 253, 0.48);
}

.planet.orbit-1 .planet-core {
  background:
    radial-gradient(circle at 28% 24%, rgba(255, 255, 255, 0.85), transparent 34%),
    radial-gradient(circle at 66% 70%, #7dd3fc 0%, #0284c7 58%, #0c4a6e 100%);
}

.planet.orbit-2 {
  --planet-glow: rgba(244, 114, 182, 0.55);
  --planet-ring: rgba(251, 207, 232, 0.48);
}

.planet.orbit-2 .planet-core {
  background:
    radial-gradient(circle at 28% 24%, rgba(255, 255, 255, 0.85), transparent 34%),
    radial-gradient(circle at 66% 70%, #f9a8d4 0%, #db2777 58%, #500724 100%);
}

.planet:hover .planet-visual {
  transform: scale(1.36);
}

.planet:hover .planet-core {
  border-color: #fff;
  box-shadow:
    0 0 20px var(--planet-glow),
    0 0 30px rgba(255, 255, 255, 0.35),
    inset -4px -5px 7px rgba(8, 5, 24, 0.5);
}

.planet:hover .planet-ring {
  opacity: 0.96;
  border-color: rgba(255, 255, 255, 0.82);
  transform: translate(-50%, -50%) rotate(-16deg) scale(1.1);
}

.planet.selected .planet-visual {
  transform: scale(1.42);
}

.planet.selected .planet-core {
  border-color: #fff;
  animation: planet-pulse 1.8s ease-out infinite;
}

.planet.selected .planet-ring {
  opacity: 1;
  border-color: #fff;
}

@keyframes planet-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(196, 181, 253, 0.65), 0 0 20px var(--planet-glow); }
  70%  { box-shadow: 0 0 0 12px rgba(196, 181, 253, 0), 0 0 20px var(--planet-glow); }
  100% { box-shadow: 0 0 0 0 rgba(196, 181, 253, 0), 0 0 20px var(--planet-glow); }
}

.planet-label {
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
  font-size: 11.5px;
  line-height: 1.35;
  color: #e2ddf5;
  background: rgba(10, 13, 24, 0.72);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95);
  pointer-events: none;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.planet:hover .planet-label,
.planet.selected .planet-label {
  color: #fff;
  font-weight: 600;
  background: rgba(18, 22, 42, 0.92);
  box-shadow: 0 0 0 1px rgba(216, 180, 254, 0.42);
}

/* 轨道图例 */
.orbit-legend {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 4px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--muted);
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.legend-dot.orbit-0 { background: #8f7ce8; }
.legend-dot.orbit-1 { background: #6fb4e8; }
.legend-dot.orbit-2 { background: #e88fb4; }

.orbit-toggle {
  padding: 4px 12px;
  border: 1px solid rgba(182, 168, 255, 0.35);
  border-radius: 999px;
  background: rgba(20, 25, 42, 0.65);
  color: #cfc9ec;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s, color 0.2s;
}

.orbit-toggle:hover {
  border-color: rgba(214, 204, 255, 0.7);
  background: rgba(143, 124, 232, 0.2);
  color: #fff;
}

/* 移动端分组列表：默认隐藏 */
.mobile-groups {
  display: none;
}

/* ===== 详情浮层 ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(6, 8, 18, 0.78);
  backdrop-filter: blur(6px);
}

.detail-modal {
  position: relative;
  width: min(560px, 100%);
  max-height: 86vh;
  overflow-y: auto;
  background: var(--surface-card, rgba(24, 28, 46, 0.96));
  border: 1px solid rgba(182, 168, 255, 0.4);
  border-radius: var(--radius-md, 16px);
  padding: 28px 30px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.6), 0 0 40px rgba(139, 116, 236, 0.18);
}

.modal-close {
  position: absolute;
  top: 14px;
  right: 18px;
  border: 0;
  background: none;
  color: #9da3b5;
  font-size: 26px;
  line-height: 1;
  cursor: pointer;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #fff;
}

.modal-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding-right: 30px;
  margin-bottom: 20px;
}

.modal-portrait {
  position: relative;
  flex: 0 0 auto;
  width: 110px;
  aspect-ratio: 4 / 5;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(196, 181, 253, 0.38);
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.48),
    0 0 20px rgba(139, 92, 246, 0.18),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  background: rgba(12, 14, 28, 0.9);
}

.modal-portrait img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 16%;
  filter: contrast(1.03) saturate(0.92);
}

.modal-head {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.modal-era {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--purple-soft);
}

.modal-head h3 {
  margin: 4px 0 2px;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 26px;
  font-weight: 400;
}

.modal-name-en {
  font-size: 12.5px;
  letter-spacing: 0.04em;
  color: #b7b2d4;
}

.modal-school {
  font-size: 13px;
  color: var(--muted);
}

.modal-section {
  margin-bottom: 16px;
}

.modal-section h4 {
  margin: 0 0 6px;
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--purple-soft);
  font-weight: 600;
}

.theory {
  margin: 0;
  color: #e4e1f5;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.7;
}

.quote {
  font-style: italic;
  color: #c6bcef;
  font-size: 14px;
  border-left: 2px solid rgba(182, 168, 255, 0.6);
  padding-left: 14px;
  margin: 0 0 18px;
  line-height: 1.7;
}

.intro {
  margin: 0;
  color: #a9afbf;
  font-size: 14px;
  line-height: 1.8;
}

.ref {
  margin: 0;
  font-size: 12.5px;
  color: #7c8399;
}

.detail-message {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.retry-button {
  border: 0;
  background: none;
  color: var(--purple-soft);
  cursor: pointer;
  font: inherit;
}

/* 浮层过渡 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active .detail-modal,
.modal-leave-active .detail-modal {
  transition: transform 0.25s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .detail-modal,
.modal-leave-to .detail-modal {
  transform: translateY(14px) scale(0.97);
}

/* 窄屏：回退为分组列表 */
@media (max-width: 760px) {
  .orbit-system,
  .orbit-legend {
    display: none;
  }

  .mobile-groups {
    display: block;
  }

  .mobile-group {
    margin-bottom: 26px;
  }

  .mobile-group-title {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--purple-soft);
    letter-spacing: 0.06em;
  }

  .mobile-planet-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .mobile-planet {
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-align: left;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--radius-sm, 10px);
    background: rgba(20, 25, 40, 0.5);
    color: inherit;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
  }

  .mobile-planet.selected {
    border-color: rgba(182, 168, 255, 0.7);
    background: rgba(169, 154, 244, 0.16);
  }

  .mobile-planet-name {
    color: #f0eef8;
    font-size: 15px;
    font-weight: 600;
  }

  .mobile-planet-school {
    color: var(--muted);
    font-size: 12px;
  }

  .detail-modal {
    padding: 24px 22px;
  }

  .modal-hero {
    gap: 14px;
    padding-right: 22px;
  }

  .modal-portrait {
    width: 82px;
  }
}

/* 尊重系统的"减少动态效果"设置（无障碍） */
@media (prefers-reduced-motion: reduce) {
  .meteor,
  .core-aura,
  .core-planet::before,
  .planet.selected .planet-core,
  .core-planet {
    animation: none;
  }
}
</style>
