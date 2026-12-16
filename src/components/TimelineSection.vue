<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { fetchApi } from '../services/api'
import { useAssistantStore } from '../stores/useAssistantStore'
import { usePsychoStore } from '../stores/usePsychoStore'

const assistant = useAssistantStore()
const psychoStore = usePsychoStore()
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

// 天体皮肤：ringed（星环）/ gas（气态条纹）/ moon（伴星）/ pulsar（脉冲星）/ rock（星云岩质）
const PLANET_SKINS = {
  弗洛伊德: { type: 'ringed', tone: 'gold', size: 'lg' },
  荣格: { type: 'ringed', tone: 'violet', size: 'lg' },
  拉康: { type: 'ringed', tone: 'cyan', size: 'lg' },
  梅兰妮·克莱因: { type: 'ringed', tone: 'rose', size: 'md' },
  阿德勒: { type: 'gas', tone: 'amber', size: 'md' },
  安娜·弗洛伊德: { type: 'pulsar', tone: 'gold', size: 'md' },
  温尼科特: { type: 'moon', tone: 'teal', size: 'md' },
  霍妮: { type: 'gas', tone: 'coral', size: 'md' },
  弗洛姆: { type: 'moon', tone: 'sky', size: 'sm' },
  鲍尔比: { type: 'moon', tone: 'teal', size: 'sm' },
  科胡特: { type: 'pulsar', tone: 'violet', size: 'sm' },
  比昂: { type: 'gas', tone: 'indigo', size: 'sm' },
  埃里克森: { type: 'rock', tone: 'blue', size: 'md' },
  克恩贝格: { type: 'rock', tone: 'violet', size: 'sm' },
  布洛伊尔: { type: 'rock', tone: 'slate', size: 'sm' },
  卡尔·亚伯拉罕: { type: 'rock', tone: 'amber', size: 'sm' },
  费伦齐: { type: 'moon', tone: 'rose', size: 'sm' },
  奥托·兰克: { type: 'pulsar', tone: 'cyan', size: 'sm' },
  欧内斯特·琼斯: { type: 'gas', tone: 'sky', size: 'sm' },
  沙利文: { type: 'rock', tone: 'teal', size: 'sm' }
}
const FALLBACK_SKINS = [
  { type: 'gas', tone: 'violet', size: 'md' },
  { type: 'moon', tone: 'cyan', size: 'sm' },
  { type: 'rock', tone: 'rose', size: 'sm' }
]

function skinFor(item, groupIndex) {
  return PLANET_SKINS[item.name] || FALLBACK_SKINS[groupIndex] || FALLBACK_SKINS[0]
}

// 思想脉络关联（无向边；每位人物在悬停/选中时最多点亮 3 条光束）
const LINEAGE_EDGES = [
  ['弗洛伊德', '布洛伊尔'],
  ['弗洛伊德', '安娜·弗洛伊德'],
  ['弗洛伊德', '拉康'],
  ['荣格', '阿德勒'],
  ['荣格', '弗洛伊德'],
  ['阿德勒', '霍妮'],
  ['阿德勒', '弗洛姆'],
  ['梅兰妮·克莱因', '温尼科特'],
  ['梅兰妮·克莱因', '比昂'],
  ['梅兰妮·克莱因', '克恩贝格'],
  ['温尼科特', '鲍尔比'],
  ['温尼科特', '比昂'],
  ['比昂', '克恩贝格'],
  ['安娜·弗洛伊德', '埃里克森'],
  ['埃里克森', '鲍尔比'],
  ['霍妮', '弗洛姆'],
  ['霍妮', '沙利文'],
  ['弗洛姆', '沙利文'],
  ['卡尔·亚伯拉罕', '费伦齐'],
  ['卡尔·亚伯拉罕', '梅兰妮·克莱因'],
  ['费伦齐', '奥托·兰克'],
  ['费伦齐', '弗洛伊德'],
  ['奥托·兰克', '弗洛伊德'],
  ['欧内斯特·琼斯', '弗洛伊德'],
  ['欧内斯特·琼斯', '卡尔·亚伯拉罕'],
  ['科胡特', '克恩贝格'],
  ['科胡特', '温尼科特']
]

const LINEAGE_MAP = LINEAGE_EDGES.reduce((map, [left, right]) => {
  if (!map[left]) map[left] = []
  if (!map[right]) map[right] = []
  if (!map[left].includes(right)) map[left].push(right)
  if (!map[right].includes(left)) map[right].push(left)
  return map
}, {})

const exploredThinkerIds = computed(() => {
  const viewed = assistant.profile.implicit.thinkers || {}
  return new Set(
    Object.entries(viewed)
      .filter(([, count]) => Number(count) > 0)
      .map(([id]) => Number(id))
  )
})

function isExplored(id) {
  return exploredThinkerIds.value.has(id)
}

// 星象仪刻度环：外圈 72 格细刻度，每 6 格为长刻度 + 星点
const astrolabeTicks = Array.from({ length: 72 }, (_, index) => {
  const angle = (index / 72) * Math.PI * 2 - Math.PI / 2
  const major = index % 6 === 0
  const inner = major ? 124 : 130
  const outer = 138
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    major,
    x1: (150 + cos * inner).toFixed(2),
    y1: (150 + sin * inner).toFixed(2),
    x2: (150 + cos * outer).toFixed(2),
    y2: (150 + sin * outer).toFixed(2),
    dotX: (150 + cos * 118).toFixed(2),
    dotY: (150 + sin * 118).toFixed(2)
  }
})

// 外圈星象刻度：与最外轨道同心，外延约 10% 缓冲区
const OUTER_GUIDE = { cx: 390, cy: 320, rx: 367, ry: 301 }
const outerAstrolabeTicks = Array.from({ length: 48 }, (_, index) => {
  const angle = (index / 48) * Math.PI * 2 - Math.PI / 2
  const major = index % 4 === 0
  const inner = major ? 0.962 : 0.982
  const outer = major ? 1.012 : 1.003
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    major,
    x1: (OUTER_GUIDE.cx + cos * OUTER_GUIDE.rx * inner).toFixed(2),
    y1: (OUTER_GUIDE.cy + sin * OUTER_GUIDE.ry * inner).toFixed(2),
    x2: (OUTER_GUIDE.cx + cos * OUTER_GUIDE.rx * outer).toFixed(2),
    y2: (OUTER_GUIDE.cy + sin * OUTER_GUIDE.ry * outer).toFixed(2)
  }
})

const outerAstrolabeNodes = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2 - Math.PI / 2
  const major = index % 2 === 0
  return {
    cx: (OUTER_GUIDE.cx + Math.cos(angle) * OUTER_GUIDE.rx).toFixed(2),
    cy: (OUTER_GUIDE.cy + Math.sin(angle) * OUTER_GUIDE.ry).toFixed(2),
    major,
    tone: major ? 'gold' : 'blue',
    halo: major ? 9 : 6.5,
    core: major ? 2.1 : 1.4
  }
})

function createDustLayer(count, seed, minRadius, maxRadius) {
  let state = seed
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
  const tones = ['silver', 'silver', 'gold', 'violet', 'gold']
  return Array.from({ length: count }, (_, index) => {
    const angle = next() * Math.PI * 2
    const radius = minRadius + next() * (maxRadius - minRadius)
    const size = 0.42 + Math.pow(next(), 2.2) * 1.18
    return {
      id: `${seed}-${index}`,
      cx: (390 + Math.cos(angle) * radius).toFixed(2),
      cy: (320 + Math.sin(angle) * radius).toFixed(2),
      r: size.toFixed(2),
      tone: tones[Math.floor(next() * tones.length)],
      opacity: (0.24 + next() * 0.54).toFixed(2),
      glint: size > 1.18
    }
  })
}

// 中圈与外圈之间的环形星尘带：两层错位微粒，以相反方向缓慢旋转
const stardustSilver = createDustLayer(112, 20261216, 236, 266)
const stardustGold = createDustLayer(62, 91827364, 246, 271)

const orbitOffsets = [0, 0, 0]
const planetElements = new Map()
const isHoveringPlanet = ref(false)
const hoveredPlanetId = ref(null)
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
  if (activePlanetId.value) updateLineageBeams()
}

function onPlanetEnter(item) {
  hoveredPlanetId.value = item.id
  isHoveringPlanet.value = true
}

function onPlanetLeave(item) {
  if (hoveredPlanetId.value === item.id) hoveredPlanetId.value = null
  isHoveringPlanet.value = false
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
        baseAngle,
        skin: skinFor(item, gi)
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

const activePlanetId = computed(() => hoveredPlanetId.value ?? selectedId.value)
const lineageBeams = ref([])

const lineageRelatedIdSet = computed(() => {
  const activeId = activePlanetId.value
  if (!activeId) return new Set()
  const source = allPlanets.value.find((item) => item.id === activeId)
  if (!source) return new Set()
  const relatedNames = new Set((LINEAGE_MAP[source.name] || []).slice(0, 3))
  return new Set(
    allPlanets.value
      .filter((item) => item.id !== activeId && relatedNames.has(item.name))
      .map((item) => item.id)
  )
})

function planetPoint(item) {
  const angle = item.baseAngle + orbitOffsets[item.orbitIndex]
  return {
    x: 390 + item.rx * Math.cos(angle),
    y: 320 + item.ry * Math.sin(angle)
  }
}

function updateLineageBeams() {
  const activeId = activePlanetId.value
  if (!activeId) {
    lineageBeams.value = []
    return
  }
  const source = allPlanets.value.find((item) => item.id === activeId)
  if (!source) {
    lineageBeams.value = []
    return
  }
  const relatedNames = (LINEAGE_MAP[source.name] || []).slice(0, 3)
  const related = relatedNames
    .map((name) => allPlanets.value.find((item) => item.name === name))
    .filter(Boolean)
  const start = planetPoint(source)

  lineageBeams.value = related.map((target, index) => {
    const end = planetPoint(target)
    const dx = end.x - start.x
    const dy = end.y - start.y
    const length = Math.hypot(dx, dy) || 1
    const bend = (index % 2 === 0 ? 1 : -1) * Math.min(34, length * 0.12)
    const cx = (start.x + end.x) / 2 - (dy / length) * bend
    const cy = (start.y + end.y) / 2 + (dx / length) * bend
    return {
      key: `${source.id}-${target.id}`,
      path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      targetId: target.id,
      x2: end.x.toFixed(1),
      y2: end.y.toFixed(1)
    }
  })
}

watch(
  [activePlanetId, () => theories.value.length],
  () => updateLineageBeams()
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

function openThinkerByName(name) {
  const target = String(name || '').trim()
  if (!target) return false
  const item = allPlanets.value.find((planet) => planet.name === target)
  if (!item) return false
  selectPerson(item)
  return true
}

function applyPendingThinkerFocus() {
  const request = psychoStore.pendingThinkerFocus
  if (!request || !theories.value.length) return
  openThinkerByName(request.name)
  psychoStore.clearThinkerFocus()
}

watch(
  () => psychoStore.pendingThinkerFocus?.token,
  () => applyPendingThinkerFocus()
)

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
  applyPendingThinkerFocus()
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
        <!-- 多层径向星云盘：核心暖金紫 → 中圈靛紫 → 外圈幽蓝 → 羽化透明 -->
        <div class="galaxy-nebula" aria-hidden="true"></div>

        <!-- 中圈与外圈之间的环形星尘微粒带 -->
        <svg class="galaxy-stardust" viewBox="0 0 780 640" aria-hidden="true">
          <defs>
            <filter id="stardustGlint" x="-150%" y="-150%" width="400%" height="400%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle cx="390" cy="320" r="252" class="galaxy-stardust-guide" />
          <g class="galaxy-stardust-rotor galaxy-stardust-rotor--cw">
            <circle
              v-for="particle in stardustSilver"
              :key="particle.id"
              :cx="particle.cx"
              :cy="particle.cy"
              :r="particle.r"
              :opacity="particle.opacity"
              class="galaxy-dust"
              :class="[
                `galaxy-dust--${particle.tone}`,
                { 'galaxy-dust--glint': particle.glint }
              ]"
            />
          </g>
          <g class="galaxy-stardust-rotor galaxy-stardust-rotor--ccw">
            <circle
              v-for="particle in stardustGold"
              :key="particle.id"
              :cx="particle.cx"
              :cy="particle.cy"
              :r="particle.r"
              :opacity="particle.opacity"
              class="galaxy-dust"
              :class="[
                `galaxy-dust--${particle.tone}`,
                { 'galaxy-dust--glint': particle.glint }
              ]"
            />
          </g>
        </svg>

        <!-- 轨道环 -->
        <div
          v-for="(orbit, oi) in ORBITS"
          :key="orbit.rx"
          class="orbit-ring"
          :class="`orbit-${oi}`"
          :style="{ width: orbit.rx * 2 + 'px', height: orbit.ry * 2 + 'px' }"
        >
          <span v-if="oi > 0" class="orbit-ring-echo" aria-hidden="true"></span>
        </div>

        <!-- 外圈星象刻度虚线环与方位节点 -->
        <svg class="galaxy-astrolabe" viewBox="0 0 780 640" aria-hidden="true">
          <defs>
            <linearGradient id="outerAstrolabeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f3dfb2" stop-opacity="0.76" />
              <stop offset="34%" stop-color="#a696ff" stop-opacity="0.16" />
              <stop offset="68%" stop-color="#7ea9ff" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#e8c678" stop-opacity="0.34" />
            </linearGradient>
            <filter id="outerAstrolabeGlow" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <ellipse cx="390" cy="320" rx="367" ry="301" class="galaxy-astrolabe-dash" />
          <ellipse cx="390" cy="320" rx="357" ry="293" class="galaxy-astrolabe-dash galaxy-astrolabe-dash--inner" />
          <ellipse cx="390" cy="320" rx="373" ry="307" class="galaxy-astrolabe-halo" />
          <line
            v-for="(tick, index) in outerAstrolabeTicks"
            :key="index"
            :x1="tick.x1"
            :y1="tick.y1"
            :x2="tick.x2"
            :y2="tick.y2"
            class="galaxy-astrolabe-tick"
            :class="{ 'galaxy-astrolabe-tick--major': tick.major }"
          />
          <g
            v-for="(node, index) in outerAstrolabeNodes"
            :key="`node-${index}`"
            class="galaxy-astrolabe-node"
            :class="`galaxy-astrolabe-node--${node.tone}`"
          >
            <circle :cx="node.cx" :cy="node.cy" :r="node.halo" class="galaxy-astrolabe-node-halo" />
            <circle :cx="node.cx" :cy="node.cy" :r="node.core" class="galaxy-astrolabe-node-core" />
          </g>
        </svg>

        <!-- 悬停 / 选中人物时的思想脉络光束 -->
        <svg class="galaxy-lineage" viewBox="0 0 780 640" aria-hidden="true">
          <defs>
            <linearGradient id="lineageBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#f3d99f" stop-opacity="0.92" />
              <stop offset="46%" stop-color="#c5b8ff" stop-opacity="0.74" />
              <stop offset="100%" stop-color="#8b6df2" stop-opacity="0.56" />
            </linearGradient>
            <filter id="lineageBeamGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <Transition name="lineage-fade">
            <g v-if="lineageBeams.length" class="galaxy-lineage-group">
              <path
                v-for="(beam, index) in lineageBeams"
                :key="beam.key"
                :d="beam.path"
                class="galaxy-lineage-beam"
                :style="{ animationDelay: `${index * -0.45}s` }"
              />
              <circle
                v-for="(beam, index) in lineageBeams"
                :key="`spark-${beam.key}`"
                :cx="beam.x2"
                :cy="beam.y2"
                r="2.2"
                class="galaxy-lineage-spark"
                :style="{ animationDelay: `${index * 0.3}s` }"
              />
            </g>
          </Transition>
        </svg>

        <!-- 潜意识引力星核：星象仪刻度环 + 日冕 + 玻璃星核 -->
        <div class="core-system">
          <svg class="core-astrolabe" viewBox="0 0 300 300" aria-hidden="true">
            <defs>
              <linearGradient id="coreRingGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f8e6bb" stop-opacity="0.92" />
                <stop offset="46%" stop-color="#e8c678" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#8b6df2" stop-opacity="0.78" />
              </linearGradient>
              <linearGradient id="coreRingViolet" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#8b6df2" stop-opacity="0.12" />
                <stop offset="52%" stop-color="#d9cbff" stop-opacity="0.78" />
                <stop offset="100%" stop-color="#e8c678" stop-opacity="0.58" />
              </linearGradient>
            </defs>

            <g class="core-ring core-ring--outer">
              <circle cx="150" cy="150" r="146" class="core-ring-line core-ring-line--dust" />
              <circle cx="150" cy="150" r="138" class="core-ring-line core-ring-line--gold" />
              <line
                v-for="(tick, idx) in astrolabeTicks"
                :key="idx"
                :x1="tick.x1"
                :y1="tick.y1"
                :x2="tick.x2"
                :y2="tick.y2"
                class="core-tick"
                :class="{ 'core-tick--major': tick.major }"
              />
              <circle
                v-for="(tick, idx) in astrolabeTicks.filter((item) => item.major)"
                :key="`dot-${idx}`"
                :cx="tick.dotX"
                :cy="tick.dotY"
                r="1.15"
                class="core-tick-dot"
              />
              <path d="M150 12 A138 138 0 0 1 288 150" class="core-ring-arc core-ring-arc--gold" />
              <path d="M150 288 A138 138 0 0 1 12 150" class="core-ring-arc core-ring-arc--violet" />
            </g>

            <g class="core-ring core-ring--mid">
              <circle cx="150" cy="150" r="112" class="core-ring-line core-ring-line--violet" />
              <circle cx="150" cy="150" r="106" class="core-ring-line core-ring-line--dash" />
              <path d="M54 116 A112 112 0 0 1 246 116" class="core-ring-arc core-ring-arc--gold" />
              <path d="M246 184 A112 112 0 0 1 54 184" class="core-ring-arc core-ring-arc--violet" />
              <circle cx="150" cy="38" r="2" class="core-ring-node core-ring-node--violet" />
              <circle cx="150" cy="262" r="1.4" class="core-ring-node core-ring-node--gold" />
              <path d="M150 28 L154.5 38 L150 48 L145.5 38 Z" class="core-ring-diamond" />
            </g>

            <g class="core-ring core-ring--inner">
              <circle cx="150" cy="150" r="86" class="core-ring-line core-ring-line--gold-soft" />
              <circle cx="150" cy="150" r="80" class="core-ring-line core-ring-line--dash-violet" />
              <path d="M150 64 A86 86 0 0 1 236 150" class="core-ring-arc core-ring-arc--thin" />
              <path d="M150 236 A86 86 0 0 1 64 150" class="core-ring-arc core-ring-arc--thin-violet" />
              <circle cx="236" cy="150" r="1.8" class="core-ring-node core-ring-node--gold" />
              <circle cx="64" cy="150" r="1.4" class="core-ring-node core-ring-node--violet" />
            </g>
          </svg>

          <span class="core-corona core-corona--wide" aria-hidden="true"></span>
          <span class="core-corona core-corona--near" aria-hidden="true"></span>

          <button type="button" class="core-planet" aria-label="精神分析中心" @click="closeDetail">
            <span class="core-nebula" aria-hidden="true"></span>
            <span class="core-glass" aria-hidden="true"></span>
            <span class="core-flare" aria-hidden="true"></span>
            <span class="core-content">
              <span class="core-eyebrow">PSYCHIC GRAVITY</span>
              <span class="core-cn">精神分析</span>
              <span class="core-en">PSYCHOANALYSIS</span>
              <span class="core-count">{{ theories.length }} 位思想家</span>
            </span>
          </button>
        </div>

        <!-- 环绕的小行星 -->
        <button
          v-for="item in allPlanets"
          :key="item.id"
          :ref="(el) => setPlanetRef(item.id, el)"
          type="button"
          class="planet"
          :class="[
            `orbit-${item.orbitIndex}`,
            `planet--${item.skin.type}`,
            `planet--tone-${item.skin.tone}`,
            `planet--size-${item.skin.size}`,
            {
              selected: selectedId === item.id,
              'is-explored': isExplored(item.id),
              'is-lineage-source': activePlanetId === item.id,
              'is-lineage-related': lineageRelatedIdSet.has(item.id)
            }
          ]"
          :aria-label="`${item.era} ${item.name}${isExplored(item.id) ? '，已探索' : ''}`"
          @mouseenter="onPlanetEnter(item)"
          @mouseleave="onPlanetLeave(item)"
          @focus="onPlanetEnter(item)"
          @blur="onPlanetLeave(item)"
          @click="selectPerson(item)"
        >
          <span class="planet-aura" aria-hidden="true"></span>
          <span class="planet-visual" aria-hidden="true">
            <template v-if="item.skin.type === 'ringed'">
              <span class="planet-ring planet-ring--back"></span>
              <span class="planet-ring planet-ring--inner planet-ring--back"></span>
            </template>
            <span class="planet-body">
              <span class="planet-surface"></span>
              <span class="planet-bands"></span>
              <span class="planet-craters"></span>
              <span class="planet-terminator"></span>
              <span class="planet-highlight"></span>
            </span>
            <template v-if="item.skin.type === 'ringed'">
              <span class="planet-ring planet-ring--front"></span>
              <span class="planet-ring planet-ring--inner planet-ring--front"></span>
            </template>
            <span v-if="item.skin.type === 'moon'" class="planet-moon-orbit">
              <i class="planet-moon"></i>
            </span>
            <span v-if="item.skin.type === 'pulsar'" class="planet-pulsar-flare"></span>
          </span>
          <span class="planet-target-ring" aria-hidden="true"></span>
          <span v-if="isExplored(item.id)" class="planet-explored" aria-hidden="true">✦</span>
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
              :class="{ selected: selectedId === item.id, 'is-explored': isExplored(item.id) }"
              @click="selectPerson(item)"
            >
              <span class="mobile-planet-top">
                <span class="mobile-planet-name">{{ item.name }}</span>
                <span v-if="isExplored(item.id)" class="mobile-planet-explored" aria-label="已探索">✦</span>
              </span>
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
  padding: 40px 0 44px;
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
  margin-bottom: 36px;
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

/* ===== 多层径向星云盘：覆盖最外轨并外延约 10% 羽化 ===== */
.galaxy-nebula {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 0;
  width: 760px;
  height: 630px;
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  background:
    radial-gradient(
      ellipse at 50% 49%,
      rgba(236, 204, 144, 0.16) 0%,
      rgba(156, 122, 242, 0.21) 12%,
      rgba(98, 70, 180, 0.14) 32%,
      rgba(45, 75, 145, 0.08) 55%,
      rgba(24, 34, 78, 0.03) 72%,
      transparent 87%
    );
  filter: blur(10px);
  opacity: 0.96;
}

.galaxy-nebula::before {
  position: absolute;
  inset: 4%;
  border-radius: 50%;
  background:
    radial-gradient(ellipse at 34% 38%, rgba(169, 154, 244, 0.15), transparent 40%),
    radial-gradient(ellipse at 68% 63%, rgba(86, 126, 224, 0.13), transparent 42%),
    radial-gradient(ellipse at 52% 18%, rgba(230, 201, 148, 0.07), transparent 34%),
    radial-gradient(ellipse at 48% 82%, rgba(98, 70, 180, 0.11), transparent 38%);
  content: '';
  filter: blur(16px);
  animation: galaxy-nebula-breathe 13s ease-in-out infinite;
}

.galaxy-nebula::after {
  position: absolute;
  inset: 17%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 40% 38%, rgba(232, 198, 120, 0.11), transparent 36%),
    radial-gradient(circle at 61% 60%, rgba(139, 109, 242, 0.18), transparent 48%),
    radial-gradient(circle at 70% 32%, rgba(88, 134, 224, 0.1), transparent 34%);
  content: '';
  filter: blur(24px);
}

@keyframes galaxy-nebula-breathe {
  0%,
  100% {
    opacity: 0.76;
    transform: scale(0.985) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.025) rotate(2deg);
  }
}

/* ===== 环形星尘微粒带：中圈与外圈之间的双速反向微粒 ===== */
.galaxy-stardust {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 1;
  width: 780px;
  height: 640px;
  overflow: visible;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.galaxy-stardust-guide {
  fill: none;
  stroke: rgba(208, 200, 255, 0.14);
  stroke-width: 0.8;
  stroke-dasharray: 0.5 10;
  stroke-linecap: round;
}

.galaxy-stardust-rotor {
  transform-box: view-box;
  transform-origin: 390px 320px;
  will-change: transform;
}

.galaxy-stardust-rotor--cw {
  animation: galaxy-dust-cw 190s linear infinite;
}

.galaxy-stardust-rotor--ccw {
  animation: galaxy-dust-ccw 250s linear infinite;
}

.galaxy-dust--silver {
  fill: #e8ebff;
}

.galaxy-dust--gold {
  fill: #e8c678;
}

.galaxy-dust--violet {
  fill: #b6a8ff;
}

.galaxy-dust--glint {
  filter: drop-shadow(0 0 2.5px rgba(244, 226, 190, 0.78));
}

@keyframes galaxy-dust-cw {
  to {
    transform: rotate(360deg);
  }
}

@keyframes galaxy-dust-ccw {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}

/* ===== 外圈原生 SVG 星象刻度虚线环与方位节点 ===== */
.galaxy-astrolabe {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 3;
  width: 780px;
  height: 640px;
  overflow: visible;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.galaxy-astrolabe-dash {
  fill: none;
  stroke: url(#outerAstrolabeGrad);
  stroke-width: 0.95;
  stroke-dasharray: 1.4 7.4;
  stroke-linecap: round;
  opacity: 0.68;
  animation: galaxy-astrolabe-flow 70s linear infinite;
}

.galaxy-astrolabe-dash--inner {
  stroke: rgba(207, 197, 255, 0.26);
  stroke-width: 0.75;
  stroke-dasharray: 18 28 2 13;
  opacity: 0.55;
  animation-direction: reverse;
  animation-duration: 105s;
}

.galaxy-astrolabe-halo {
  fill: none;
  stroke: rgba(232, 198, 120, 0.11);
  stroke-width: 0.7;
}

@keyframes galaxy-astrolabe-flow {
  to {
    stroke-dashoffset: -240;
  }
}

.galaxy-astrolabe-tick {
  stroke: rgba(190, 180, 240, 0.26);
  stroke-width: 0.7;
}

.galaxy-astrolabe-tick--major {
  stroke: rgba(232, 198, 120, 0.52);
  stroke-width: 1;
}

.galaxy-astrolabe-node-halo {
  opacity: 0.24;
  transform-box: fill-box;
  transform-origin: center;
  animation: galaxy-node-pulse 5.5s ease-in-out infinite;
}

.galaxy-astrolabe-node-core {
  filter: url(#outerAstrolabeGlow);
}

.galaxy-astrolabe-node--gold .galaxy-astrolabe-node-halo {
  fill: #e8c678;
}

.galaxy-astrolabe-node--gold .galaxy-astrolabe-node-core {
  fill: #f4dca8;
}

.galaxy-astrolabe-node--blue .galaxy-astrolabe-node-halo {
  fill: #8fb4ff;
}

.galaxy-astrolabe-node--blue .galaxy-astrolabe-node-core {
  fill: #c7dcff;
}

.galaxy-astrolabe-node:nth-child(2n) .galaxy-astrolabe-node-halo {
  animation-delay: -2.1s;
}

.galaxy-astrolabe-node:nth-child(3n) .galaxy-astrolabe-node-halo {
  animation-delay: -3.4s;
}

@keyframes galaxy-node-pulse {
  0%,
  100% {
    opacity: 0.16;
    transform: scale(0.86);
  }
  50% {
    opacity: 0.46;
    transform: scale(1.18);
  }
}

/* ===== 悬停 / 选中：思想脉络光束连线 ===== */
.galaxy-lineage {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 4;
  width: 780px;
  height: 640px;
  overflow: visible;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.galaxy-lineage-group {
  pointer-events: none;
}

.galaxy-lineage-beam {
  fill: none;
  stroke: url(#lineageBeamGrad);
  stroke-width: 1.15;
  stroke-linecap: round;
  stroke-dasharray: 4 8;
  filter: drop-shadow(0 0 4px rgba(190, 168, 255, 0.45));
  animation: galaxy-lineage-flow 2.8s linear infinite;
}

.galaxy-lineage-spark {
  fill: #f5dfad;
  filter: drop-shadow(0 0 5px rgba(232, 198, 120, 0.9));
  transform-box: fill-box;
  transform-origin: center;
  animation: galaxy-lineage-spark 2.4s ease-in-out infinite;
}

@keyframes galaxy-lineage-flow {
  to {
    stroke-dashoffset: -36;
  }
}

@keyframes galaxy-lineage-spark {
  0%,
  100% {
    opacity: 0.45;
    transform: scale(0.78);
  }
  50% {
    opacity: 1;
    transform: scale(1.22);
  }
}

.lineage-fade-enter-active,
.lineage-fade-leave-active {
  transition: opacity 0.36s ease;
}

.lineage-fade-enter-from,
.lineage-fade-leave-to {
  opacity: 0;
}

/* 星轨：渐变透明度双线光环 + 极细星尘虚线，不拦截点击 */
.orbit-ring {
  --orbit-rgb: 169, 154, 244;
  --orbit-start: 12deg;
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 2;
  transform: translate(-50%, -50%);
  border: 0;
  border-radius: 50%;
  pointer-events: none;
  box-shadow: inset 0 0 40px rgba(var(--orbit-rgb), 0.055);
}

.orbit-ring::before {
  position: absolute;
  inset: 5px;
  border: 1px dashed rgba(var(--orbit-rgb), 0.23);
  border-radius: 50%;
  content: '';
  opacity: 0.72;
}

.orbit-ring::after {
  position: absolute;
  inset: -1px;
  border-radius: 50%;
  background: conic-gradient(
    from var(--orbit-start),
    transparent 0deg,
    rgba(var(--orbit-rgb), 0.08) 34deg,
    rgba(var(--orbit-rgb), 0.76) 88deg,
    rgba(232, 198, 120, 0.46) 116deg,
    rgba(255, 255, 255, 0.32) 136deg,
    rgba(var(--orbit-rgb), 0.12) 174deg,
    transparent 224deg,
    rgba(232, 198, 120, 0.28) 260deg,
    rgba(var(--orbit-rgb), 0.55) 302deg,
    transparent 354deg
  );
  content: '';
  filter: drop-shadow(0 0 5px rgba(var(--orbit-rgb), 0.4));
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 1.9px), #000 calc(100% - 0.8px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 1.9px), #000 calc(100% - 0.8px));
}

/* 中圈 / 外圈：双线能量轨道 + 暗金/紫蓝微光交替 */
.orbit-ring-echo {
  position: absolute;
  inset: 10px;
  border: 1px solid rgba(232, 198, 120, 0.15);
  border-radius: 50%;
  box-shadow:
    0 0 14px rgba(112, 134, 236, 0.11),
    inset 0 0 16px rgba(112, 134, 236, 0.07);
  pointer-events: none;
}

.orbit-ring.orbit-0 {
  --orbit-rgb: 174, 155, 255;
  --orbit-start: 8deg;
}

.orbit-ring.orbit-1 {
  --orbit-rgb: 118, 162, 246;
  --orbit-start: 132deg;
  box-shadow:
    inset 0 0 56px rgba(111, 150, 236, 0.055),
    0 0 26px rgba(111, 150, 236, 0.04);
}

.orbit-ring.orbit-1::before {
  inset: 6px;
  border-color: rgba(144, 178, 255, 0.26);
}

.orbit-ring.orbit-1 .orbit-ring-echo {
  inset: 12px;
  border-color: rgba(146, 182, 255, 0.2);
  box-shadow:
    0 0 16px rgba(111, 150, 236, 0.13),
    inset 0 0 18px rgba(111, 150, 236, 0.08);
}

.orbit-ring.orbit-2 {
  --orbit-rgb: 204, 164, 246;
  --orbit-start: 238deg;
  box-shadow:
    inset 0 0 90px rgba(152, 136, 228, 0.045),
    0 0 34px rgba(150, 170, 255, 0.035);
}

.orbit-ring.orbit-2::before {
  inset: 8px;
  border-color: rgba(214, 196, 255, 0.2);
}

.orbit-ring.orbit-2 .orbit-ring-echo {
  inset: 14px;
  border-color: rgba(232, 198, 120, 0.2);
  box-shadow:
    0 0 20px rgba(232, 198, 120, 0.08),
    inset 0 0 20px rgba(123, 139, 228, 0.08);
}

.orbit-ring.orbit-2::after {
  filter: drop-shadow(0 0 6px rgba(174, 156, 255, 0.44));
}

/* ===== 潜意识引力星核 ===== */
.core-system {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 6;
  display: flex;
  width: 124px;
  height: 124px;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
}

.core-astrolabe {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 1;
  width: 294px;
  height: 294px;
  overflow: visible;
  pointer-events: none;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 0 5px rgba(169, 154, 244, 0.25));
}

.core-ring {
  transform-box: view-box;
  transform-origin: 150px 150px;
  will-change: transform;
}

.core-ring--outer {
  animation: core-ring-cw 48s linear infinite;
}

.core-ring--mid {
  animation: core-ring-ccw 36s linear infinite;
}

.core-ring--inner {
  animation: core-ring-cw 26s linear infinite;
}

.core-ring-line,
.core-ring-arc {
  fill: none;
  stroke-linecap: round;
}

.core-ring-line--dust {
  stroke: rgba(182, 168, 255, 0.16);
  stroke-width: 0.7;
}

.core-ring-line--gold {
  stroke: url(#coreRingGold);
  stroke-width: 1.1;
  stroke-dasharray: 1.5 5.5;
  opacity: 0.76;
}

.core-ring-line--gold-soft {
  stroke: url(#coreRingGold);
  stroke-width: 0.8;
  opacity: 0.46;
}

.core-ring-line--violet {
  stroke: url(#coreRingViolet);
  stroke-width: 1;
  opacity: 0.68;
}

.core-ring-line--dash {
  stroke: rgba(216, 201, 255, 0.26);
  stroke-width: 0.8;
  stroke-dasharray: 1 6;
}

.core-ring-line--dash-violet {
  stroke: rgba(166, 144, 255, 0.3);
  stroke-width: 0.8;
  stroke-dasharray: 2 5;
}

.core-ring-arc {
  stroke-width: 1.4;
}

.core-ring-arc--gold {
  stroke: url(#coreRingGold);
  opacity: 0.82;
}

.core-ring-arc--violet {
  stroke: url(#coreRingViolet);
  opacity: 0.66;
}

.core-ring-arc--thin {
  stroke: rgba(232, 198, 120, 0.48);
  stroke-width: 1;
}

.core-ring-arc--thin-violet {
  stroke: rgba(169, 154, 244, 0.52);
  stroke-width: 1;
}

.core-tick {
  stroke: rgba(204, 188, 255, 0.26);
  stroke-width: 0.65;
}

.core-tick--major {
  stroke: rgba(232, 198, 120, 0.62);
  stroke-width: 0.95;
}

.core-tick-dot {
  fill: rgba(246, 226, 178, 0.72);
}

.core-ring-node {
  filter: drop-shadow(0 0 3px currentColor);
}

.core-ring-node--gold {
  fill: #f1d59d;
  color: #e8c678;
}

.core-ring-node--violet {
  fill: #bfb0ff;
  color: #a99af4;
}

.core-ring-diamond {
  fill: rgba(232, 198, 120, 0.62);
  stroke: rgba(255, 244, 216, 0.75);
  stroke-width: 0.6;
}

.core-corona {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 0;
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: filter 0.35s ease;
}

.core-corona--wide {
  width: 286px;
  height: 286px;
  background: radial-gradient(
    circle,
    rgba(230, 201, 148, 0.2) 0%,
    rgba(157, 132, 255, 0.25) 28%,
    rgba(112, 74, 202, 0.13) 48%,
    transparent 70%
  );
  filter: blur(20px);
  animation: core-breathe 6.2s ease-in-out infinite;
}

.core-corona--near {
  width: 178px;
  height: 178px;
  background: radial-gradient(
    circle,
    rgba(255, 242, 205, 0.42) 0%,
    rgba(230, 201, 148, 0.24) 28%,
    rgba(169, 154, 244, 0.32) 48%,
    transparent 70%
  );
  filter: blur(9px);
  animation: core-breathe 4.4s ease-in-out -1.8s infinite;
}

@keyframes core-breathe {
  0%,
  100% {
    opacity: 0.56;
    transform: translate(-50%, -50%) scale(0.93);
  }
  50% {
    opacity: 0.96;
    transform: translate(-50%, -50%) scale(1.08);
  }
}

@keyframes core-ring-cw {
  to {
    transform: rotate(360deg);
  }
}

@keyframes core-ring-ccw {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}

@keyframes core-spin {
  to {
    transform: rotate(360deg);
  }
}

.core-planet {
  position: relative;
  z-index: 2;
  display: flex;
  width: 124px;
  height: 124px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid rgba(255, 242, 213, 0.58);
  border-radius: 50%;
  background:
    radial-gradient(circle at 30% 24%, rgba(255, 251, 238, 0.88) 0%, rgba(255, 235, 190, 0.28) 13%, transparent 29%),
    radial-gradient(circle at 68% 72%, rgba(232, 198, 120, 0.5) 0%, transparent 44%),
    conic-gradient(
      from 214deg at 52% 48%,
      #16102f 0deg,
      #3a267e 70deg,
      #7654d6 140deg,
      #e5bf82 194deg,
      #53319c 250deg,
      #1a123d 320deg,
      #16102f 360deg
    );
  box-shadow:
    inset 0 0 0 1px rgba(255, 244, 215, 0.2),
    inset 0 0 24px rgba(216, 194, 255, 0.34),
    inset 0 0 8px rgba(255, 236, 190, 0.3),
    inset -14px -18px 28px rgba(5, 3, 18, 0.86),
    inset 12px 12px 24px rgba(230, 198, 148, 0.14),
    0 0 0 7px rgba(169, 154, 244, 0.08),
    0 0 30px rgba(139, 109, 242, 0.58),
    0 0 68px rgba(230, 201, 148, 0.18);
  color: #fff;
  cursor: pointer;
  overflow: visible;
  transition:
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.32s ease,
    border-color 0.32s ease;
}

.core-nebula {
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  overflow: hidden;
  background:
    conic-gradient(
      from 30deg at 46% 54%,
      transparent 0deg,
      rgba(139, 109, 242, 0.46) 52deg,
      rgba(230, 201, 148, 0.3) 112deg,
      transparent 170deg,
      rgba(99, 102, 241, 0.36) 240deg,
      transparent 310deg
    );
  opacity: 0.82;
  filter: blur(5px);
  animation: core-spin 30s linear infinite;
  mask: radial-gradient(circle, #000 42%, rgba(0, 0, 0, 0.68) 62%, transparent 80%);
  -webkit-mask: radial-gradient(circle, #000 42%, rgba(0, 0, 0, 0.68) 62%, transparent 80%);
}

.core-glass {
  position: absolute;
  inset: 6px;
  z-index: 2;
  border-radius: 50%;
  background:
    linear-gradient(142deg, rgba(255, 255, 255, 0.16) 0%, transparent 30%, transparent 64%, rgba(7, 4, 20, 0.3) 100%),
    radial-gradient(circle at 34% 26%, rgba(255, 255, 255, 0.18) 0%, transparent 14%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    inset 0 0 18px rgba(214, 194, 255, 0.2),
    inset -4px -6px 12px rgba(5, 3, 18, 0.5);
  pointer-events: none;
}

.core-flare {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 1;
  width: 156%;
  height: 156%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  opacity: 0.62;
  animation: core-flare-breathe 5.2s ease-in-out infinite;
}

.core-flare::before,
.core-flare::after {
  position: absolute;
  content: '';
  border-radius: 999px;
}

.core-flare::before {
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 240, 206, 0.12) 24%, rgba(255, 248, 228, 0.85) 50%, rgba(255, 240, 206, 0.12) 76%, transparent 100%);
  transform: translateY(-50%);
}

.core-flare::after {
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background: linear-gradient(180deg, transparent 0%, rgba(198, 180, 255, 0.12) 24%, rgba(240, 228, 255, 0.78) 50%, rgba(198, 180, 255, 0.12) 76%, transparent 100%);
  transform: translateX(-50%);
}

@keyframes core-flare-breathe {
  0%,
  100% {
    opacity: 0.36;
    transform: translate(-50%, -50%) scale(0.92);
  }
  50% {
    opacity: 0.68;
    transform: translate(-50%, -50%) scale(1.04);
  }
}

.core-content {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  pointer-events: none;
  text-align: center;
}

.core-eyebrow {
  margin-bottom: 2px;
  color: #f0d7a2;
  font-size: 6.5px;
  font-weight: 500;
  letter-spacing: 0.18em;
  opacity: 0.82;
  text-shadow: 0 0 8px rgba(230, 201, 148, 0.45);
}

.core-cn {
  color: #fff8e9;
  font-family: 'Playfair Display', 'Noto Serif SC', 'Songti SC', Georgia, serif;
  font-size: 20px;
  font-weight: 500;
  letter-spacing: 0.1em;
  line-height: 1.25;
  text-shadow:
    0 0 10px rgba(255, 236, 190, 0.78),
    0 0 24px rgba(169, 154, 244, 0.58),
    0 2px 5px rgba(2, 2, 10, 0.7);
}

.core-en {
  color: #e2d8ff;
  font-size: 6.5px;
  letter-spacing: 0.18em;
  line-height: 1.4;
  opacity: 0.86;
}

.core-count {
  margin-top: 3px;
  padding: 1px 7px;
  border: 1px solid rgba(230, 201, 148, 0.24);
  border-radius: 999px;
  background: rgba(10, 8, 24, 0.38);
  color: #e4cfa8;
  font-size: 8.5px;
  letter-spacing: 0.05em;
  line-height: 1.5;
}

.core-system:hover .core-planet,
.core-planet:focus-visible {
  border-color: rgba(255, 246, 222, 0.86);
  box-shadow:
    inset 0 0 0 1px rgba(255, 244, 215, 0.34),
    inset 0 0 28px rgba(224, 204, 255, 0.46),
    inset 0 0 10px rgba(255, 238, 196, 0.38),
    inset -14px -18px 28px rgba(5, 3, 18, 0.82),
    inset 12px 12px 24px rgba(236, 204, 152, 0.2),
    0 0 0 10px rgba(169, 154, 244, 0.11),
    0 0 42px rgba(139, 109, 242, 0.74),
    0 0 92px rgba(230, 201, 148, 0.28);
  transform: scale(1.045);
}

.core-system:hover .core-corona--wide,
.core-system:focus-within .core-corona--wide {
  filter: blur(20px) brightness(1.2);
}

.core-system:hover .core-corona--near,
.core-system:focus-within .core-corona--near {
  filter: blur(9px) brightness(1.22);
}

/* ===== 思想者行星：颜色 / 纹理 / 星环 / 卫星 / 星芒 / 瞄准环 ===== */
.planet {
  --planet-size: 28px;
  --planet-light: #d8c9ff;
  --planet-mid: #7c5ce0;
  --planet-deep: #251459;
  --planet-glow: rgba(158, 132, 255, 0.62);
  --planet-rim: rgba(220, 208, 255, 0.62);
  --ring-strong: rgba(216, 190, 255, 0.72);
  --ring-soft: rgba(182, 168, 255, 0.34);
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--planet-size);
  height: var(--planet-size);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  will-change: transform;
}

.planet--size-sm { --planet-size: 26px; }
.planet--size-md { --planet-size: 32px; }
.planet--size-lg { --planet-size: 38px; }

/* 行星色调 */
.planet--tone-violet {
  --planet-light: #e0d2ff;
  --planet-mid: #7c5ce0;
  --planet-deep: #251459;
  --planet-glow: rgba(158, 132, 255, 0.64);
  --planet-rim: rgba(226, 214, 255, 0.66);
  --ring-strong: rgba(218, 194, 255, 0.78);
  --ring-soft: rgba(182, 168, 255, 0.36);
}

.planet--tone-gold {
  --planet-light: #fff2cd;
  --planet-mid: #d2a057;
  --planet-deep: #4d2c18;
  --planet-glow: rgba(230, 201, 148, 0.62);
  --planet-rim: rgba(255, 241, 208, 0.74);
  --ring-strong: rgba(244, 218, 160, 0.84);
  --ring-soft: rgba(230, 201, 148, 0.38);
}

.planet--tone-cyan {
  --planet-light: #dbf7ff;
  --planet-mid: #3397cd;
  --planet-deep: #0c3352;
  --planet-glow: rgba(86, 188, 246, 0.64);
  --planet-rim: rgba(198, 239, 255, 0.7);
  --ring-strong: rgba(184, 235, 255, 0.78);
  --ring-soft: rgba(125, 211, 252, 0.36);
}

.planet--tone-rose {
  --planet-light: #ffe2ef;
  --planet-mid: #cf5990;
  --planet-deep: #4b1133;
  --planet-glow: rgba(244, 114, 182, 0.6);
  --planet-rim: rgba(255, 207, 232, 0.7);
  --ring-strong: rgba(255, 200, 228, 0.78);
  --ring-soft: rgba(244, 114, 182, 0.36);
}

.planet--tone-teal {
  --planet-light: #d6fff5;
  --planet-mid: #27978c;
  --planet-deep: #0a393b;
  --planet-glow: rgba(94, 234, 212, 0.56);
  --planet-rim: rgba(192, 255, 243, 0.68);
  --ring-strong: rgba(173, 243, 230, 0.74);
  --ring-soft: rgba(94, 234, 212, 0.32);
}

.planet--tone-amber {
  --planet-light: #fff1c6;
  --planet-mid: #d4913b;
  --planet-deep: #4d2810;
  --planet-glow: rgba(251, 191, 36, 0.55);
  --planet-rim: rgba(255, 234, 182, 0.7);
  --ring-strong: rgba(252, 214, 90, 0.76);
  --ring-soft: rgba(251, 191, 36, 0.32);
}

.planet--tone-coral {
  --planet-light: #ffe4da;
  --planet-mid: #d26756;
  --planet-deep: #4a1715;
  --planet-glow: rgba(251, 146, 120, 0.56);
  --planet-rim: rgba(255, 216, 203, 0.68);
  --ring-strong: rgba(255, 194, 178, 0.7);
  --ring-soft: rgba(251, 146, 120, 0.32);
}

.planet--tone-indigo {
  --planet-light: #dcd9ff;
  --planet-mid: #4c58d0;
  --planet-deep: #131645;
  --planet-glow: rgba(99, 102, 241, 0.66);
  --planet-rim: rgba(208, 205, 255, 0.68);
  --ring-strong: rgba(184, 182, 255, 0.7);
  --ring-soft: rgba(99, 102, 241, 0.34);
}

.planet--tone-blue {
  --planet-light: #d7ecff;
  --planet-mid: #3576cf;
  --planet-deep: #0f2858;
  --planet-glow: rgba(96, 165, 250, 0.64);
  --planet-rim: rgba(201, 229, 255, 0.68);
  --ring-strong: rgba(172, 216, 255, 0.74);
  --ring-soft: rgba(96, 165, 250, 0.34);
}

.planet--tone-sky {
  --planet-light: #e2f6ff;
  --planet-mid: #57a4d8;
  --planet-deep: #113958;
  --planet-glow: rgba(125, 211, 252, 0.58);
  --planet-rim: rgba(217, 245, 255, 0.68);
  --ring-strong: rgba(188, 231, 254, 0.72);
  --ring-soft: rgba(125, 211, 252, 0.32);
}

.planet--tone-slate {
  --planet-light: #dbe1f0;
  --planet-mid: #62718c;
  --planet-deep: #1a2235;
  --planet-glow: rgba(148, 163, 184, 0.46);
  --planet-rim: rgba(228, 234, 244, 0.58);
  --ring-strong: rgba(206, 216, 230, 0.58);
  --ring-soft: rgba(148, 163, 184, 0.28);
}

/* 中圈 / 外圈行星：轨道局部柔光背板，增强在轨锚定感 */
.planet.orbit-1 {
  box-shadow:
    0 0 20px 5px rgba(62, 102, 212, 0.2),
    0 0 6px 1px rgba(145, 180, 255, 0.16);
}

.planet.orbit-2 {
  box-shadow:
    0 0 24px 6px rgba(64, 76, 168, 0.2),
    0 0 8px 2px rgba(188, 168, 255, 0.14);
}

.planet.orbit-1 .planet-aura {
  opacity: 0.64;
}

.planet.orbit-2 .planet-aura {
  opacity: 0.6;
}

.planet-aura {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 0;
  width: 200%;
  height: 200%;
  border-radius: 50%;
  background: radial-gradient(circle, var(--planet-glow) 0%, transparent 66%);
  opacity: 0.52;
  filter: blur(3px);
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: opacity 0.3s ease, transform 0.3s ease, filter 0.3s ease;
}

.planet-visual {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.planet-body {
  position: relative;
  z-index: 2;
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--planet-rim);
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 26%, var(--planet-light) 0%, transparent 32%),
    linear-gradient(138deg, var(--planet-light) 0%, var(--planet-mid) 48%, var(--planet-deep) 100%);
  box-shadow:
    0 0 13px var(--planet-glow),
    inset -4px -5px 8px rgba(4, 4, 16, 0.8),
    inset 2px 2px 5px rgba(255, 255, 255, 0.26);
  transition: box-shadow 0.3s ease, border-color 0.3s ease, filter 0.3s ease;
}

.planet-surface,
.planet-bands,
.planet-craters,
.planet-terminator,
.planet-highlight {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
}

.planet-surface {
  background:
    radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.52) 0%, transparent 26%),
    radial-gradient(circle at 66% 70%, var(--planet-mid) 0%, transparent 62%),
    linear-gradient(136deg, var(--planet-light) 0%, var(--planet-mid) 46%, var(--planet-deep) 100%);
}

.planet-bands,
.planet-craters {
  display: none;
}

.planet-terminator {
  background: radial-gradient(
    circle at 30% 27%,
    transparent 0%,
    transparent 32%,
    rgba(4, 5, 16, 0.18) 52%,
    rgba(4, 5, 16, 0.68) 80%,
    rgba(2, 3, 10, 0.92) 100%
  );
}

.planet-highlight {
  top: 13%;
  left: 21%;
  width: 25%;
  height: 19%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.92) 0%, transparent 72%);
  transform: rotate(-24deg);
  opacity: 0.82;
}

/* 2. 气态纹理行星：斜向条纹 + 大气边缘高光 */
.planet--gas .planet-bands {
  display: block;
  inset: -14%;
  background: repeating-linear-gradient(
    172deg,
    transparent 0 9%,
    rgba(255, 255, 255, 0.26) 9% 13%,
    rgba(255, 255, 255, 0.02) 13% 20%,
    rgba(8, 10, 28, 0.3) 20% 27%,
    transparent 27% 35%
  );
  mix-blend-mode: overlay;
  opacity: 0.9;
  transform: rotate(-9deg);
}

.planet--gas .planet-body {
  box-shadow:
    0 0 15px var(--planet-glow),
    inset -5px -6px 10px rgba(4, 4, 16, 0.72),
    inset 3px 3px 7px rgba(255, 255, 255, 0.34),
    inset 0 0 10px var(--planet-rim);
}

.planet--gas .planet-surface {
  background:
    radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.6) 0%, transparent 24%),
    linear-gradient(170deg, var(--planet-light) 0%, var(--planet-mid) 44%, var(--planet-deep) 100%);
}

/* 5. 星云岩质行星：双色撞色 + 强明暗交界线 + 陨石坑 */
.planet--rock .planet-surface {
  background:
    radial-gradient(circle at 60% 68%, var(--planet-mid) 0%, transparent 52%),
    radial-gradient(circle at 26% 20%, var(--planet-light) 0%, transparent 30%),
    linear-gradient(142deg, var(--planet-mid) 0%, var(--planet-deep) 78%);
}

.planet--rock .planet-craters {
  display: block;
  background:
    radial-gradient(circle at 34% 64%, rgba(3, 4, 14, 0.38) 0 7%, transparent 8%),
    radial-gradient(circle at 55% 45%, rgba(3, 4, 14, 0.3) 0 5%, transparent 6%),
    radial-gradient(circle at 69% 69%, rgba(3, 4, 14, 0.25) 0 4%, transparent 5%),
    radial-gradient(circle at 25% 38%, rgba(255, 255, 255, 0.18) 0 3%, transparent 4%),
    radial-gradient(circle at 73% 33%, rgba(255, 255, 255, 0.14) 0 3%, transparent 4%);
}

.planet--rock .planet-terminator {
  background: radial-gradient(
    circle at 29% 27%,
    transparent 0%,
    transparent 26%,
    rgba(3, 4, 13, 0.24) 46%,
    rgba(3, 4, 14, 0.8) 76%,
    rgba(2, 2, 8, 0.97) 100%
  );
}

/* 4. 脉冲恒星：十字星芒 + 细腻光晕 */
.planet--pulsar .planet-surface {
  background:
    radial-gradient(circle at 37% 34%, #ffffff 0%, var(--planet-light) 16%, var(--planet-mid) 44%, var(--planet-deep) 100%);
}

.planet--pulsar .planet-body {
  border-color: rgba(255, 250, 236, 0.88);
  box-shadow:
    0 0 10px rgba(255, 248, 226, 0.92),
    0 0 24px var(--planet-glow),
    inset 0 0 10px rgba(255, 255, 255, 0.55),
    inset -3px -4px 7px rgba(4, 4, 16, 0.52);
  animation: planet-pulsar-body 3.4s ease-in-out infinite;
}

.planet--pulsar .planet-terminator {
  opacity: 0.56;
}

.planet-pulsar-flare {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 1;
  width: 280%;
  height: 280%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: planet-pulsar-flare 3.4s ease-in-out infinite;
}

.planet-pulsar-flare::before,
.planet-pulsar-flare::after {
  position: absolute;
  content: '';
  border-radius: 999px;
  filter: drop-shadow(0 0 5px rgba(255, 248, 226, 0.9));
}

.planet-pulsar-flare::before {
  top: 50%;
  left: 0;
  width: 100%;
  height: 1.5px;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 244, 214, 0.18) 18%, rgba(255, 250, 236, 0.96) 50%, rgba(255, 244, 214, 0.18) 82%, transparent 100%);
  transform: translateY(-50%);
}

.planet-pulsar-flare::after {
  top: 0;
  left: 50%;
  width: 1.5px;
  height: 100%;
  background: linear-gradient(180deg, transparent 0%, rgba(255, 244, 214, 0.18) 18%, rgba(255, 250, 236, 0.96) 50%, rgba(255, 244, 214, 0.18) 82%, transparent 100%);
  transform: translateX(-50%);
}

/* 1. 土星式星环行星：双层倾斜星环，穿前绕后 */
.planet-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 214%;
  height: 64%;
  border: 1.6px solid var(--ring-strong);
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%) rotate(-24deg);
  opacity: 0.88;
  transition: opacity 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.planet-ring--inner {
  width: 178%;
  height: 48%;
  border-width: 1px;
  border-color: var(--ring-soft);
  opacity: 0.72;
}

.planet-ring--back {
  z-index: 1;
}

.planet-ring--front {
  z-index: 4;
  clip-path: polygon(0 51%, 100% 51%, 100% 100%, 0 100%);
}

.planet--ringed .planet-body {
  box-shadow:
    0 0 16px var(--planet-glow),
    0 0 30px rgba(0, 0, 0, 0.24),
    inset -5px -6px 10px rgba(4, 4, 16, 0.78),
    inset 3px 3px 7px rgba(255, 255, 255, 0.36);
}

/* 3. 带卫星双星系统：围绕自身公转的微型高亮卫星 */
.planet-moon-orbit {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 3;
  width: 184%;
  height: 142%;
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: planet-moon-orbit 7s linear infinite;
}

.planet-moon {
  position: absolute;
  top: -8%;
  left: 50%;
  width: 21%;
  height: 21%;
  margin-left: -10.5%;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 30%, #ffffff 0%, #e2f3ff 38%, #93c5fd 74%, #1e3a8a 100%);
  box-shadow:
    0 0 8px rgba(219, 239, 255, 0.95),
    0 0 16px rgba(125, 211, 252, 0.58);
}

/* ===== 悬停 / 聚焦 / 选中 ===== */
.planet:hover,
.planet:focus-visible {
  z-index: 35 !important;
}

.planet:hover .planet-visual,
.planet:focus-visible .planet-visual,
.planet.selected .planet-visual {
  transform: scale(1.26);
}

.planet:hover .planet-body,
.planet:focus-visible .planet-body {
  border-color: rgba(255, 255, 255, 0.86);
  filter: brightness(1.1);
  box-shadow:
    0 0 18px var(--planet-glow),
    0 0 32px rgba(255, 255, 255, 0.28),
    inset -4px -5px 8px rgba(4, 4, 16, 0.7),
    inset 2px 2px 6px rgba(255, 255, 255, 0.42);
}

.planet:hover .planet-aura,
.planet:focus-visible .planet-aura,
.planet.selected .planet-aura {
  opacity: 0.9;
  filter: blur(3px) brightness(1.18);
  transform: translate(-50%, -50%) scale(1.18);
}

.planet:hover .planet-ring,
.planet:focus-visible .planet-ring,
.planet.selected .planet-ring {
  border-color: rgba(255, 246, 224, 0.95);
  opacity: 1;
  box-shadow: 0 0 12px rgba(232, 198, 120, 0.34);
}

.planet.selected .planet-visual {
  transform: scale(1.3);
}

.planet.selected .planet-body {
  border-color: rgba(255, 255, 255, 0.92);
  animation: planet-pulse 1.8s ease-out infinite;
}

/* 金色外圈瞄准星环 */
.planet-target-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 5;
  width: calc(100% + 20px);
  height: calc(100% + 20px);
  border: 1px solid rgba(232, 198, 120, 0.86);
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -50%) rotate(0deg) scale(0.7);
  transition: opacity 0.25s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease;
  box-shadow:
    0 0 12px rgba(232, 198, 120, 0.42),
    inset 0 0 8px rgba(232, 198, 120, 0.2);
}

.planet-target-ring::before {
  position: absolute;
  inset: -4px;
  border: 1px dashed rgba(232, 198, 120, 0.5);
  border-radius: 50%;
  content: '';
}

.planet:hover .planet-target-ring,
.planet:focus-visible .planet-target-ring,
.planet.selected .planet-target-ring {
  border-color: rgba(255, 232, 180, 0.96);
  opacity: 1;
  transform: translate(-50%, -50%) rotate(45deg) scale(1);
}

.planet.selected .planet-target-ring {
  animation: planet-target-spin 10s linear infinite;
}

@keyframes planet-target-spin {
  from {
    transform: translate(-50%, -50%) rotate(0deg) scale(1.04);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg) scale(1.04);
  }
}

@keyframes planet-moon-orbit {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

@keyframes planet-pulsar-flare {
  0%,
  100% {
    opacity: 0.55;
    transform: translate(-50%, -50%) scale(0.9) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.08) rotate(4deg);
  }
}

@keyframes planet-pulsar-body {
  0%,
  100% {
    filter: brightness(0.98);
  }
  50% {
    filter: brightness(1.14);
  }
}

@keyframes planet-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(232, 198, 120, 0.62), 0 0 20px var(--planet-glow);
  }
  70% {
    box-shadow: 0 0 0 13px rgba(232, 198, 120, 0), 0 0 20px var(--planet-glow);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(232, 198, 120, 0), 0 0 20px var(--planet-glow);
  }
}

/* 已探索星标徽记 */
.planet-explored {
  position: absolute;
  top: -5px;
  right: -5px;
  z-index: 6;
  display: inline-flex;
  width: 15px;
  height: 15px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 240, 206, 0.72);
  border-radius: 50%;
  background: radial-gradient(circle, #fff3d4 0%, #e8c678 62%, #af7f3c 100%);
  color: #2b1c0c;
  font-size: 7px;
  line-height: 1;
  box-shadow: 0 0 8px rgba(230, 201, 148, 0.82);
  pointer-events: none;
  animation: planet-explored-twinkle 3.2s ease-in-out infinite;
}

@keyframes planet-explored-twinkle {
  0%,
  100% {
    opacity: 0.74;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.08);
  }
}

.planet-label {
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  z-index: 6;
  transform: translateX(-50%);
  padding: 3px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  white-space: nowrap;
  font-size: 11.5px;
  line-height: 1.35;
  color: #e2ddf5;
  background: rgba(10, 13, 24, 0.7);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95);
  pointer-events: none;
  transition: background 0.22s ease, color 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease, transform 0.22s ease;
}

.planet:hover .planet-label,
.planet:focus-visible .planet-label,
.planet.selected .planet-label {
  color: #fffdf6;
  font-weight: 600;
  border-color: rgba(232, 198, 120, 0.48);
  background: linear-gradient(135deg, rgba(32, 28, 60, 0.96), rgba(14, 18, 34, 0.96));
  box-shadow:
    0 5px 16px rgba(0, 0, 0, 0.38),
    0 0 16px rgba(169, 154, 244, 0.18);
  transform: translateX(-50%) translateY(-1px);
}

/* 思想脉络关联人物：名字卡片微亮 */
.planet.is-lineage-related .planet-label {
  color: #f7edd5;
  font-weight: 500;
  border-color: rgba(232, 198, 120, 0.32);
  background: linear-gradient(135deg, rgba(33, 28, 58, 0.9), rgba(14, 18, 34, 0.9));
  box-shadow: 0 0 14px rgba(169, 154, 244, 0.16);
}

.planet.is-lineage-related .planet-aura {
  opacity: 0.84;
  filter: blur(3px) brightness(1.1);
  transform: translate(-50%, -50%) scale(1.08);
}

.planet.is-lineage-source .planet-label {
  border-color: rgba(232, 198, 120, 0.44);
}

/* 轨道图例 */
.orbit-legend {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 14px 24px;
  margin-top: 26px;
  padding: 0 12px;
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

  .timeline-header {
    margin-bottom: 22px;
  }

  .mobile-groups {
    display: block;
    padding-bottom: 10px;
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

  .mobile-planet.is-explored:not(.selected) {
    border-color: rgba(232, 198, 120, 0.28);
  }

  .mobile-planet-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .mobile-planet-explored {
    flex-shrink: 0;
    color: #e8c678;
    font-size: 10px;
    text-shadow: 0 0 8px rgba(232, 198, 120, 0.7);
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
  .core-ring,
  .core-nebula,
  .core-corona,
  .core-flare,
  .galaxy-nebula::before,
  .galaxy-stardust-rotor,
  .galaxy-astrolabe-dash,
  .galaxy-astrolabe-node-halo,
  .galaxy-lineage-beam,
  .galaxy-lineage-spark,
  .lineage-fade-enter-active,
  .lineage-fade-leave-active,
  .planet.selected .planet-body,
  .planet--pulsar .planet-body,
  .planet-pulsar-flare,
  .planet-moon-orbit,
  .planet-target-ring,
  .planet-explored {
    animation: none !important;
  }
}
</style>
