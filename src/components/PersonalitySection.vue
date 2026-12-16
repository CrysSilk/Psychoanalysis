<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  FrontSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer
} from 'three'
import { usePsychoStore } from '../stores/usePsychoStore'
import { useAssistantStore } from '../stores/useAssistantStore'
import { fetchApi } from '../services/api'
import PersonalityRelationFace from './PersonalityRelationFace.vue'

const store = usePsychoStore()
const assistant = useAssistantStore()
const directions = ref([])
const loading = ref(true)
const error = ref('')

/* ────────────────────────────────────────────────────────────
 * 唯一数据源：faces 数组
 * 索引固定：0=本我 1=自我 2=超我 3=横向对照
 * 同一索引同时驱动：
 *   - 骰子几何第 N 个面（buildDice 里按 faces 顺序显式构造）
 *   - 骰子要旋转到的目标姿态（FACE_QUATERNIONS[N]，由该面法线推导）
 *   - 右侧面板内容（current / isCompare / 编号）
 * 禁止任何地方各自维护顺序。
 * ──────────────────────────────────────────────────────────── */
const FACE_COUNT = 4
const ANIM_DURATION = 720

// 状态：'idle' 或 0..3
const currentIndex = ref(-1) // -1 = idle
const isAnimating = ref(false)
const reduceMotion = ref(false)

let diceTimer = null
let mediaQuery = null
let touchStartX = null

const isIdle = computed(() => currentIndex.value < 0)
const faceIndex = computed(() => (isIdle.value ? -1 : currentIndex.value))
const isCompare = computed(() => currentIndex.value === FACE_COUNT - 1)

// 四个面（与 directions 顺序一致；对照为第 4 面）
const faces = computed(() => {
  const list = directions.value.slice(0, FACE_COUNT - 1).map((item, i) => ({
    key: item.code,
    index: i + 1,
    name: item.name,
    name_en: item.name_en,
    symbol: item.symbol || 'circle',
    slogan: item.slogan,
    role: item.role,
    principle: item.principle,
    principle_en: item.principle_en,
    traits: item.traits,
    code: item.code
  }))
  list.push({
    key: 'comparison',
    index: 4,
    name: '对照',
    name_en: 'Comparison',
    symbol: 'diamond'
  })
  return list
})

// 当前面对应的完整数据（人格面），对照面返回 null
const current = computed(() => {
  const i = faceIndex.value
  if (i < 0 || i >= FACE_COUNT - 1) return null
  return directions.value[i] ?? null
})

const faceTheme = computed(() => {
  const map = ['gold', 'purple', 'blue', 'teal']
  return map[faceIndex.value] ?? 'purple'
})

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
  if (isIdle.value || isCompare.value) return
  const item = directions.value[faceIndex.value]
  if (item && typeof item.code === 'string') {
    store.setActivePersonality(item.code)
    assistant.recordPersonality(item.code)
  }
}

function resetInnerFace() {
  relationTab.value = 'static'
  dynamicStep.value = 0
}

function isBusy() {
  return isAnimating.value
}

/* ── 关系图子视图状态 ── */
const relationTab = ref('static')
const dynamicStep = ref(0)

/* ═══════════════════════════════════════════════════════════
 * Three.js 渲染层：闭合正四面体（D4 三角锥）
 * ═══════════════════════════════════════════════════════════ */
const diceCanvas = ref(null)

let renderer = null
let scene = null
let camera = null
let diceGroup = null
let faceMeshes = [] // 与 faces.value 索引一一对应
let rafId = 0
let idleT = 0
let spinAnim = null // { from: Quaternion, to: Quaternion, start, duration }

// 四个面的主题色（深色主题强调色）
const FACE_COLORS = [0xe6c994, 0xb6a8ff, 0x8db8ff, 0x7fd4c1]

/* ── 正四面体几何常量 ──
 * 外接球半径 R，顶点坐标取规范正四面体四顶点：
 *   v0 = ( 1, 1, 1)
 *   v1 = ( 1,-1,-1)
 *   v2 = (-1, 1,-1)
 *   v3 = (-1,-1, 1)
 * 归一化后乘 R。四个面分别为「不含对应顶点的对面三角形」，
 * 法线分别指向四个顶点方向（朝外）。
 */
const R = 1.6

// 4 个顶点（归一化 × R）
function tetraVertices() {
  const raw = [
    new Vector3(1, 1, 1),
    new Vector3(1, -1, -1),
    new Vector3(-1, 1, -1),
    new Vector3(-1, -1, 1)
  ]
  return raw.map((v) => v.normalize().multiplyScalar(R))
}

// 每个面的三个顶点索引（保证法线朝外，逆时针看向外）
// 面 i 由「除顶点 i 外的另三个顶点」构成
const FACE_VERTS = [
  [1, 2, 3], // 面0
  [0, 3, 2], // 面1
  [0, 1, 3], // 面2
  [0, 2, 1]  // 面3
]

// 每个面的法线（单位向量，朝外）= 归一化的第 i 个顶点方向
function faceNormals(verts) {
  const normals = []
  for (let i = 0; i < 4; i++) {
    normals.push(verts[i].clone().normalize())
  }
  return normals
}

// 每个面内「文字朝上」的方向：从底边中点指向顶角（单位向量）
// 顶角 = FACE_VERTS[f][0]（显式指定，与 UV 映射的「顶点0=顶角」严格一致）。
// 正四面体所有面都是等边三角形，故顶角由约定指定而非距离判断，
// 保证 UV 顶部、四元数 upDir、面局部"上"三者指向同一顶点。
function faceUpDirs(verts) {
  const ups = []
  for (let f = 0; f < 4; f++) {
    const [a, b, c] = FACE_VERTS[f]
    const apexV = verts[a] // 顶点0 = 顶角
    const baseMid = verts[b].clone().add(verts[c]).multiplyScalar(0.5)
    ups.push(apexV.clone().sub(baseMid).normalize())
  }
  return ups
}

function drawFaceTexture(face) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)

  // 深蓝灰底色（非纯黑），保证材质不依赖灯光也能看清
  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2 + 60)
  grad.addColorStop(0, '#2a3048')
  grad.addColorStop(1, '#1a1f33')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // 三角形边框描边（画进纹理，随面片被 FrontSide 正确遮挡，杜绝棱线穿帮）
  const accent = FACE_COLORS[face.index - 1]
  const rgb = `rgb(${(accent >> 16) & 255},${(accent >> 8) & 255},${accent & 255})`
  ctx.strokeStyle = rgb
  ctx.lineWidth = 5
  ctx.lineJoin = 'round'
  ctx.beginPath()
  // 等边三角形：顶角在上，底边水平（与几何三角形一致，占满 Canvas）
  const tx = size / 2
  const triTop = 8
  const triBottom = size - 8
  const triH = triBottom - triTop
  const half = triH * 0.577 // 半底边长（等边三角 高:底半 = √3:1）
  ctx.moveTo(tx, triTop)
  ctx.lineTo(tx + half, triBottom)
  ctx.lineTo(tx - half, triBottom)
  ctx.closePath()
  ctx.stroke()

  // ── 内容布局：集中在三角形内切安全区，避免被顶角/边裁切 ──
  // 内切圆圆心约在三角形高 2/3 处（自上而下），半径 ≈ 高/3
  const cy0 = triTop + triH * (2 / 3) // 内切圆圆心 y
  const safeR = triH / 3.2 // 安全区半径（略小于内切圆）

  // 序号（顶部安全区）
  ctx.fillStyle = '#d8d4f0'
  ctx.font = '700 26px "DM Sans", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`0${face.index}`, tx, cy0 - safeR * 0.72)

  // 符号（中心，缩小半径放进安全区）
  ctx.strokeStyle = rgb
  ctx.lineWidth = 6
  ctx.shadowColor = rgb
  ctx.shadowBlur = 8
  const sr = safeR * 0.62
  ctx.beginPath()
  if (face.symbol === 'circle') ctx.arc(tx, cy0, sr, 0, Math.PI * 2)
  else if (face.symbol === 'square') ctx.rect(tx - sr, cy0 - sr, sr * 2, sr * 2)
  else if (face.symbol === 'triangle') {
    ctx.moveTo(tx, cy0 - sr)
    ctx.lineTo(tx + sr, cy0 + sr * 0.8)
    ctx.lineTo(tx - sr, cy0 + sr * 0.8)
    ctx.closePath()
  } else {
    ctx.moveTo(tx, cy0 - sr)
    ctx.lineTo(tx + sr, cy0)
    ctx.lineTo(tx, cy0 + sr)
    ctx.lineTo(tx - sr, cy0)
    ctx.closePath()
  }
  ctx.stroke()
  ctx.shadowBlur = 0

  // 名称（底部安全区）
  ctx.fillStyle = '#f4f2ff'
  ctx.font = '600 26px "Playfair Display", Georgia, serif'
  ctx.fillText(face.name, tx, cy0 + safeR * 0.72)

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = 'srgb'
  tex.anisotropy = 4
  // 用默认 flipY=true：Canvas 顶部（文字"上"）对应 UV v=1（顶角），
  // 与上方 UV 映射 [顶角→(0.5,1)] 一致，文字正立、不镜像、不倒置。
  tex.needsUpdate = true
  return tex
}

function buildDice() {
  diceGroup = new Group()
  faceMeshes = []

  const verts = tetraVertices()
  const faceList = faces.value
  if (faceList.length < FACE_COUNT) return

  for (let f = 0; f < FACE_COUNT; f++) {
    const [a, b, c] = FACE_VERTS[f]
    const p0 = verts[a]
    const p1 = verts[b]
    const p2 = verts[c]

    const fgeo = new BufferGeometry()
    const positions = new Float32Array([
      p0.x, p0.y, p0.z,
      p1.x, p1.y, p1.z,
      p2.x, p2.y, p2.z
    ])
    fgeo.setAttribute('position', new BufferAttribute(positions, 3))

    // UV：顶角(顶点0) → (0.5, 1)=纹理顶部；底边两顶点 → v=0=底部
    // 配合默认 flipY=true（Canvas 顶部 = v=1），文字顶朝顶角、正立不镜像。
    const uvs = new Float32Array([0.5, 1.0, 0.0, 0.0, 1.0, 0.0])
    fgeo.setAttribute('uv', new BufferAttribute(uvs, 2))
    fgeo.computeVertexNormals()

    const mat = new MeshStandardMaterial({
      map: drawFaceTexture(faceList[f]),
      color: 0xffffff,
      roughness: 0.75,
      metalness: 0.05,
      side: FrontSide,
      transparent: false
    })
    const mesh = new Mesh(fgeo, mat)
    mesh.userData.faceIndex = f // 与 faces[f] 严格对应
    faceMeshes.push(mesh)
    diceGroup.add(mesh)
  }

  // 不再用独立 LineSegments 描边（会透出被 FrontSide 剔除的背面棱线，造成穿帮）。
  // 描边改为画进每个面的 CanvasTexture 内，随面片一起被正确遮挡。
}

/* 每面「正对镜头 + 文字朝上」的目标四元数。
 * 相机正对 +Z（无俯视）。分两步：
 *   q1 = setFromUnitVectors(面法线, +Z)  → 面平行屏幕（已验证精确到 +Z）
 *   qz = 绕 +Z 转 theta → 让面内"上"方向对齐世界 +Y（文字水平正立）
 *   theta = PI/2 - atan2(upAfter.y, upAfter.x)
 * 最终 q = qz · q1（先 q1 后 qz）。
 */
function faceTargetQuaternion(normal, upDir) {
  const targetZ = new Vector3(0, 0, 1)
  const q1 = new Quaternion().setFromUnitVectors(normal, targetZ)
  const upAfter = upDir.clone().applyQuaternion(q1)
  const theta = Math.PI / 2 - Math.atan2(upAfter.y, upAfter.x)
  const qz = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), theta)
  return new Quaternion().multiplyQuaternions(qz, q1)
}

let FACE_QUATERNIONS = []

function computeFaceQuaternions() {
  const verts = tetraVertices()
  const normals = faceNormals(verts)
  const ups = faceUpDirs(verts)
  FACE_QUATERNIONS = normals.map((n, i) => faceTargetQuaternion(n, ups[i]))
}

function setupThree() {
  const canvas = diceCanvas.value
  if (!canvas) return
  const width = canvas.clientWidth || 400
  const height = canvas.clientHeight || 400

  renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(width, height)

  scene = new Scene()

  camera = new PerspectiveCamera(34, width / height, 0.1, 50)
  camera.position.set(0, 0, 5)
  camera.lookAt(0, 0, 0)

  // 灯光：柔和主光 + 均匀环境光 + 温和补光，避免过曝与死黑
  const dir = new DirectionalLight(0xffffff, 1.6)
  dir.position.set(2, 3, 5)
  scene.add(dir)

  const fill = new DirectionalLight(0xcfe0ff, 0.9)
  fill.position.set(-2, -1, 4)
  scene.add(fill)

  scene.add(new AmbientLight(0xaabbdd, 1.5))

  computeFaceQuaternions()
  buildDice()
  scene.add(diceGroup)

  renderer.render(scene, camera)
  startLoop()
}

function startLoop() {
  const loop = () => {
    rafId = requestAnimationFrame(loop)

    if (spinAnim) {
      const now = performance.now()
      const t = Math.min(1, (now - spinAnim.start) / spinAnim.duration)
      const e = 1 - Math.pow(1 - t, 3) // easeOutCubic
      diceGroup.quaternion.slerpQuaternions(spinAnim.from, spinAnim.to, e)
      if (t >= 1) {
        diceGroup.quaternion.copy(spinAnim.to)
        spinAnim = null
      }
    } else if (isIdle.value && !reduceMotion.value) {
      // idle：三轴轻微复合慢转，呈现体积
      idleT += 0.006
      const rx = 0.25 * Math.sin(idleT * 0.6)
      const ry = idleT
      const rz = 0.12 * Math.sin(idleT * 0.4)
      diceGroup.rotation.set(rx, ry, rz)
    }

    renderer.render(scene, camera)
  }
  loop()
}

function rotateToFace(index) {
  const target = FACE_QUATERNIONS[index] || FACE_QUATERNIONS[0]
  if (reduceMotion.value) {
    diceGroup.quaternion.copy(target)
    spinAnim = null
    return
  }
  spinAnim = {
    from: diceGroup.quaternion.clone(),
    to: target.clone(),
    start: performance.now(),
    duration: ANIM_DURATION
  }
}

function resizeRenderer() {
  if (!renderer || !diceCanvas.value) return
  const w = diceCanvas.value.clientWidth
  const h = diceCanvas.value.clientHeight
  if (!w || !h) return
  renderer.setSize(w, h)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}

/* ── 交互 ── */
function goToFace(index) {
  if (isBusy()) return
  if (faces.value.length < FACE_COUNT) return

  if (index === 'idle' || index < 0) {
    currentIndex.value = -1
    resetInnerFace()
    return
  }

  const clamped = Math.min(Math.max(index, 0), FACE_COUNT - 1)
  if (clamped === currentIndex.value) return

  currentIndex.value = clamped
  resetInnerFace()
  syncStore()
  rotateToFace(clamped)

  if (reduceMotion.value) return

  isAnimating.value = true
  window.clearTimeout(diceTimer)
  diceTimer = window.setTimeout(() => {
    isAnimating.value = false
  }, ANIM_DURATION)
}

function advance() {
  if (isBusy()) return
  if (isIdle.value) {
    goToFace(0)
  } else if (currentIndex.value >= FACE_COUNT - 1) {
    goToFace('idle')
  } else {
    goToFace(currentIndex.value + 1)
  }
}

function goBack() {
  if (isBusy()) return
  if (isIdle.value) {
    goToFace(FACE_COUNT - 1)
  } else if (currentIndex.value === 0) {
    goToFace('idle')
  } else {
    goToFace(currentIndex.value - 1)
  }
}

function goTo(index) {
  if (isBusy()) return
  if (isIdle.value) {
    goToFace(index)
    return
  }
  if (index === currentIndex.value) return
  goToFace(index)
}

function onDiceClick() {
  advance()
}

function setTab(tab) {
  if (isBusy() || isCompare.value) return
  relationTab.value = tab
  if (tab === 'dynamic') dynamicStep.value = 0
}

function nextStep() {
  if (isBusy()) return
  dynamicStep.value = Math.min(4, dynamicStep.value + 1)
}

function replaySteps() {
  if (isBusy()) return
  dynamicStep.value = 0
  window.setTimeout(() => {
    if (!isBusy()) dynamicStep.value = 4
  }, reduceMotion.value ? 20 : 300)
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
  if (deltaX < 0) advance()
  else goBack()
}

function onKeydown(event) {
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    advance()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    goBack()
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    advance()
  }
}

function onMotionChange(event) {
  reduceMotion.value = event.matches
  if (event.matches && spinAnim) spinAnim = null
}

function onResize() {
  resizeRenderer()
}

onMounted(async () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduceMotion.value = mediaQuery.matches
    mediaQuery.addEventListener?.('change', onMotionChange)
  }
  window.addEventListener('resize', onResize)

  try {
    const data = await fetchApi('directions')
    directions.value = Array.isArray(data) ? data : []
  } catch (requestError) {
    console.error('Failed to load personality directions:', requestError)
    error.value = '人格结构资料暂时无法加载，请稍后重试。'
  } finally {
    loading.value = false
  }

  await nextTick()
  if (diceCanvas.value) setupThree()
})

onBeforeUnmount(() => {
  window.clearTimeout(diceTimer)
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', onResize)
  if (mediaQuery) mediaQuery.removeEventListener?.('change', onMotionChange)
  if (renderer) {
    renderer.dispose()
    renderer = null
  }
})
</script>

<template>
  <section id="personality" class="personality-section page-width">
    <div class="section-head">
      <p class="eyebrow">TRIPARTITE MODEL</p>
      <h2>人格的三元结构</h2>
      <p class="subtitle">点击骰子、箭头或圆点，四面骰依次翻到本我 / 自我 / 超我 / 横向对照；右侧同步展示对应内容</p>
    </div>

    <p v-if="loading" class="data-message" role="status">正在加载人格结构资料…</p>
    <p v-else-if="error" class="data-message" role="alert">{{ error }}</p>
    <p v-else-if="!directions.length" class="data-message" role="status">数据库中暂无人格结构资料。</p>

    <template v-else>
      <div
        class="dice-region"
        :class="{ 'reduce-motion': reduceMotion }"
        role="region"
        aria-roledescription="四面骰"
        aria-label="人格结构模型"
        tabindex="0"
        @keydown="onKeydown"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <!-- 左：四面骰舞台（Three.js 画布） -->
        <div class="dice-stage" :class="{ idle: isIdle }">
          <canvas
            ref="diceCanvas"
            class="dice-canvas"
            role="button"
            tabindex="0"
            :aria-label="isIdle ? '点击开始探索人格结构' : `当前：${isCompare ? '横向对照' : current?.name}，点击翻到下一面`"
            @click="onDiceClick"
            @keydown.enter.prevent="onDiceClick"
            @keydown.space.prevent="onDiceClick"
          ></canvas>

          <div v-if="isIdle" class="idle-hint">点击开始</div>
        </div>

        <!-- 右：当前面内容面板（由 currentIndex 单一驱动） -->
        <transition name="panel" mode="out-in">
          <div v-if="!isIdle" class="detail-panel" :class="`tone-${faceTheme}`" role="tabpanel">
            <div class="panel-top">
              <span class="card-index">0{{ currentIndex + 1 }}</span>
              <span class="card-en">{{ isCompare ? 'COMPARISON' : (current?.name_en || '').toUpperCase() }}</span>
            </div>

            <!-- 人格面 -->
            <template v-if="!isCompare">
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

              <!-- 关系图：静态结构 / 动态过程 -->
              <div class="rel-block">
                <div class="rel-tabs" role="tablist" aria-label="关系视图">
                  <button class="rel-tab" type="button" role="tab" :aria-selected="relationTab === 'static'" :class="{ active: relationTab === 'static' }" @click="setTab('static')">静态结构</button>
                  <button class="rel-tab" type="button" role="tab" :aria-selected="relationTab === 'dynamic'" :class="{ active: relationTab === 'dynamic' }" @click="setTab('dynamic')">动态过程</button>
                </div>
                <div class="rel-body">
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
            </template>

            <!-- 横向对照面 -->
            <template v-else>
              <h3 class="compare-title">横向对照</h3>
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
            </template>
          </div>
        </transition>
      </div>

      <div class="controls">
        <button class="nav-arrow" type="button" aria-label="上一个面" @click="goBack">‹</button>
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
        <button class="nav-arrow" type="button" aria-label="下一个面" @click="advance">›</button>
      </div>

      <p class="sr-only" aria-live="polite">
        {{ isIdle ? '待机状态：四面骰居中慢转' : isCompare ? '当前显示：横向对照' : `当前显示：${current?.name}` }}
      </p>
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

/* ── 布局 ── */
.dice-region {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: center;
  min-height: 560px;
  outline: none;
}
.dice-region:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 8px;
  border-radius: var(--radius-md);
}

.dice-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 480px;
}
.dice-stage.idle {
  grid-column: 1 / -1;
}

.dice-canvas {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 440px;
  max-height: 440px;
  cursor: pointer;
  outline: none;
}
.dice-canvas:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 8px;
  border-radius: var(--radius-md);
}

.idle-hint {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 16px;
  border: 1px solid rgba(182, 168, 255, 0.3);
  border-radius: 999px;
  background: rgba(20, 25, 40, 0.7);
  color: var(--purple-soft);
  font-size: 12px;
  letter-spacing: 0.06em;
  animation: hint-pulse 2.4s ease-in-out infinite;
  pointer-events: none;
}
@keyframes hint-pulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}

/* ── 右侧内容面板 ── */
.detail-panel {
  position: relative;
  padding: 26px 28px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--accent, var(--purple-soft));
  border-radius: var(--radius-md);
  background: var(--surface-card);
  box-shadow: 0 20px 46px rgba(6, 8, 18, 0.55);
  max-height: 560px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: rgba(169, 154, 244, 0.35) transparent;
}
.detail-panel::-webkit-scrollbar { width: 8px; }
.detail-panel::-webkit-scrollbar-thumb {
  background: rgba(169, 154, 244, 0.3);
  border-radius: 8px;
}
.detail-panel::-webkit-scrollbar-track { background: transparent; }
.tone-gold { --accent: var(--gold-soft); }
.tone-purple { --accent: var(--purple-soft); }
.tone-blue { --accent: #8db8ff; }
.tone-teal { --accent: #7fd4c1; }

.panel-enter-active,
.panel-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.panel-enter-from { opacity: 0; transform: translateX(16px); }
.panel-leave-to { opacity: 0; transform: translateX(-16px); }

.panel-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.card-index { color: #9e91d8; font-size: 11px; font-weight: 500; letter-spacing: 0.14em; }
.card-en { color: var(--purple-soft); font-size: 11px; letter-spacing: 0.16em; }

.symbol-row { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
.symbol { width: 72px; height: 72px; flex-shrink: 0; }
.symbol-shape { fill: rgba(18, 23, 42, 0.7); stroke: var(--accent, var(--purple-soft)); stroke-width: 1.5; }
.symbol-inner { fill: none; stroke: var(--accent, var(--purple-soft)); stroke-width: 0.8; stroke-dasharray: 3 3; }
.symbol-text { fill: var(--accent, var(--purple-soft)); font-size: 16px; font-weight: 600; }
.symbol-meta h3 { margin: 0; color: #f0eef8; font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: 400; }
.card-principle { margin: 6px 0 0; color: var(--accent, var(--purple-soft)); font-size: 12px; letter-spacing: 0.04em; }

.slogan { margin: 10px 0 4px; color: #f0eef8; font-size: 15px; font-weight: 500; }
.role { margin: 0 0 16px; color: var(--muted); font-size: 13px; }

.traits { margin: 0; padding-top: 14px; border-top: 1px solid var(--line); list-style: none; }
.traits li { padding: 4px 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
.traits strong { margin-right: 10px; color: #cfd3e0; font-weight: 500; }

.rel-block { margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line); }
.rel-tabs { display: flex; gap: 6px; margin-bottom: 14px; }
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
  border-color: var(--accent, var(--purple-soft));
  background: rgba(169, 154, 244, 0.14);
  color: #eeeaff;
}
.rel-body { color: #cfd3e0; }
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

.compare-title {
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
  .dice-region { grid-template-columns: 1fr; gap: 24px; min-height: 0; }
  .dice-stage { height: 400px; }
  .dice-stage.idle { grid-column: 1; }
  .detail-panel { max-height: none; }
}

@media (max-width: 600px) {
  .dice-stage { height: 320px; }
  .dice-canvas { max-width: 300px; max-height: 300px; }
  .detail-panel { padding: 22px 20px; }
  .symbol-row { flex-direction: column; align-items: flex-start; }
  .symbol-meta h3 { font-size: 24px; }
}

@media (prefers-reduced-motion: reduce) {
  .idle-hint { animation: none; }
}
</style>
