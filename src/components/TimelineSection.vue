<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { fetchApi } from '../services/api'

const theories = ref([])
const loading = ref(true)
const error = ref('')
const selectedId = ref(null)
const detailsById = ref({})
const detailLoading = ref(false)
const detailError = ref('')

// 三条椭圆轨道：由内到外 = 由奠基到当代
const ORBITS = [
  { rx: 92, ry: 80 },
  { rx: 178, ry: 152 },
  { rx: 262, ry: 222 }
]
const SYSTEM_W = 720
const SYSTEM_H = 560
const GROUP_SIZES = [6, 7, 7]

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
      const angle = -Math.PI / 2 + (i / slice.length) * Math.PI * 2
      return {
        ...item,
        x: SYSTEM_W / 2 + orbit.rx * Math.cos(angle),
        y: SYSTEM_H / 2 + orbit.ry * Math.sin(angle)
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
  try {
    theories.value = await fetchApi('thinkers')
  } catch (requestError) {
    console.error('Failed to load thinker profiles:', requestError)
    error.value = '理论人物资料暂时无法加载，请稍后重试。'
  } finally {
    loading.value = false
  }
})

onUnmounted(() => window.removeEventListener('keydown', onKeydown))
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
          v-for="orbit in ORBITS"
          :key="orbit.rx"
          class="orbit-ring"
          :style="{ width: orbit.rx * 2 + 'px', height: orbit.ry * 2 + 'px' }"
        ></div>

        <!-- 中心巨大行星 -->
        <button type="button" class="core-planet" aria-label="精神分析中心" @click="closeDetail">
          <span class="core-cn">精神分析</span>
          <span class="core-en">PSYCHOANALYSIS</span>
          <span class="core-count">{{ theories.length }} 位思想家</span>
        </button>

        <!-- 环绕的小行星 -->
        <button
          v-for="item in allPlanets"
          :key="item.id"
          type="button"
          class="planet"
          :class="{ selected: selectedId === item.id }"
          :style="{ left: item.x + 'px', top: item.y + 'px' }"
          :aria-label="`${item.era} ${item.name}`"
          @click="selectPerson(item)"
        >
          <span class="planet-label">{{ item.name }}</span>
        </button>
      </div>

      <!-- 轨道图例 -->
      <div class="orbit-legend">
        <span v-for="group in orbitGroups" :key="group.index" class="legend-item">
          <i class="legend-dot" :class="`orbit-${group.index}`"></i>
          {{ group.label }}
        </span>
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

          <div class="modal-head">
            <span class="modal-era">{{ selectedPerson.era }}</span>
            <h3>{{ selectedPerson.name }}</h3>
            <span class="modal-school">{{ selectedPerson.school }}</span>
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
  width: 720px;
  max-width: 100%;
  height: 560px;
  margin: 0 auto;
}

/* 轨道环：仅描边，不拦截点击 */
.orbit-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border: 1px dashed rgba(182, 168, 255, 0.22);
  border-radius: 50%;
  pointer-events: none;
}

/* 中心巨大行星 */
.core-planet {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 132px;
  height: 132px;
  border-radius: 50%;
  border: 1px solid rgba(182, 168, 255, 0.5);
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.28), transparent 42%),
    radial-gradient(circle at 60% 65%, #6d5bd0, #2a2350 70%, #171331);
  box-shadow:
    0 0 0 10px rgba(169, 154, 244, 0.06),
    0 0 48px rgba(139, 116, 236, 0.5),
    inset -12px -14px 30px rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  z-index: 2;
  transition: box-shadow 0.3s, transform 0.3s;
}

.core-planet:hover {
  transform: translate(-50%, -50%) scale(1.04);
  box-shadow:
    0 0 0 14px rgba(169, 154, 244, 0.09),
    0 0 64px rgba(139, 116, 236, 0.65),
    inset -12px -14px 30px rgba(0, 0, 0, 0.45);
}

.core-cn {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 18px;
  letter-spacing: 0.08em;
}

.core-en {
  font-size: 8px;
  letter-spacing: 0.18em;
  color: #c6bcef;
}

.core-count {
  margin-top: 4px;
  font-size: 10px;
  color: #a9a0d8;
}

/* 小行星 */
.planet {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid rgba(214, 204, 255, 0.7);
  background: radial-gradient(circle at 32% 30%, #d6ccff, #8f7ce8 55%, #5746a8);
  box-shadow: 0 0 12px rgba(143, 124, 232, 0.55), inset -3px -3px 6px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  padding: 0;
  z-index: 3;
  transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s;
}

.planet:nth-child(3n) {
  background: radial-gradient(circle at 32% 30%, #bfe9ff, #6fb4e8 55%, #35689c);
  box-shadow: 0 0 12px rgba(111, 180, 232, 0.5), inset -3px -3px 6px rgba(0, 0, 0, 0.35);
}

.planet:nth-child(4n) {
  background: radial-gradient(circle at 32% 30%, #ffd6e8, #e88fb4 55%, #9c3568);
  box-shadow: 0 0 12px rgba(232, 143, 180, 0.5), inset -3px -3px 6px rgba(0, 0, 0, 0.35);
}

.planet:hover {
  transform: translate(-50%, -50%) scale(1.35);
  border-color: #fff;
  box-shadow: 0 0 22px rgba(214, 204, 255, 0.9);
}

.planet.selected {
  transform: translate(-50%, -50%) scale(1.4);
  border-color: #fff;
  animation: planet-pulse 1.8s ease-out infinite;
}

@keyframes planet-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(182, 168, 255, 0.6), 0 0 20px rgba(214, 204, 255, 0.7); }
  70%  { box-shadow: 0 0 0 14px rgba(182, 168, 255, 0), 0 0 20px rgba(214, 204, 255, 0.7); }
  100% { box-shadow: 0 0 0 0 rgba(182, 168, 255, 0), 0 0 20px rgba(214, 204, 255, 0.7); }
}

.planet-label {
  position: absolute;
  top: calc(100% + 7px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 12px;
  color: #c9c5dd;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9);
  pointer-events: none;
}

.planet.selected .planet-label {
  color: #fff;
  font-weight: 600;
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

.modal-head {
  margin-bottom: 18px;
}

.modal-era {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--purple-soft);
}

.modal-head h3 {
  margin: 6px 0 4px;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 26px;
  font-weight: 400;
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
}

/* 尊重系统的"减少动态效果"设置（无障碍） */
@media (prefers-reduced-motion: reduce) {
  .meteor,
  .planet.selected,
  .core-planet {
    animation: none;
  }
}
</style>
