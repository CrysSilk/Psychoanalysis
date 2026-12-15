<script setup>
/**
 * 环形画廊（3D 旋转木马）
 * ------------------------------------------------------------------
 * 把一组卡片沿圆周排布，旋转切换，当前卡片居中高亮、两侧透视缩小。
 * 支持：左右箭头、按钮点选、拖拽滑动、键盘方向键。
 */
import { computed, ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  items: { type: Array, required: true }
})

const index = ref(0)
const count = computed(() => props.items.length)

// 每张卡片相对当前卡片的偏移量（-2 到 +2 等）
function offset(i) {
  const n = count.value
  let d = i - index.value
  // 取最短环绕距离
  if (d > n / 2) d -= n
  if (d < -n / 2) d += n
  return d
}

// 根据偏移量生成 3D 环形变换（数值在 JS 内算好，避免 CSS calc/abs 兼容问题）
function cardTransform(i) {
  const d = offset(i)
  const a = Math.abs(d)
  const spread = 300   // 相邻卡片侧向间距 px
  const depth = 220    // 后退距离 px
  const tilt = 38      // 旋转角度 deg
  const scale = Math.max(0.2, 1 - a * 0.16)
  const x = d * spread
  const z = -a * a * depth
  const ry = d * tilt
  return `translateX(${x}px) translateZ(${z}px) rotateY(${ry}deg) scale(${scale})`
}

function cardOpacity(i) {
  const a = Math.abs(offset(i))
  return Math.max(0.15, 1 - a * 0.34)
}

function cardBrightness(i) {
  const a = Math.abs(offset(i))
  return Math.max(0.5, 1 - a * 0.18)
}

function rotateTo(i) {
  const n = count.value
  if (!n) return
  index.value = ((i % n) + n) % n
}
function next() { rotateTo(index.value + 1) }
function prev() { rotateTo(index.value - 1) }

// 拖拽旋转
const drag = ref(null)
function onPointerDown(e) {
  drag.value = { x: e.clientX, moved: false }
}
function onPointerMove(e) {
  if (!drag.value) return
  const dx = e.clientX - drag.value.x
  if (Math.abs(dx) > 12) drag.value.moved = true
}
function onPointerUp(e) {
  if (!drag.value) return
  const dx = e.clientX - drag.value.x
  if (drag.value.moved && Math.abs(dx) > 40) {
    if (dx < 0) next()
    else prev()
  }
  drag.value = null
}

function onKeydown(e) {
  if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    class="ring-gallery"
    tabindex="0"
    role="region"
    aria-label="环形画廊"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <div class="ring-stage">
      <div class="ring-track">
        <div
          v-for="(item, i) in items"
          :key="item.name || i"
          class="ring-card"
          :class="{ active: offset(i) === 0 }"
          :style="{
            transform: cardTransform(i),
            opacity: cardOpacity(i),
            filter: `brightness(${cardBrightness(i)})`
          }"
          :aria-hidden="offset(i) !== 0"
          @click="rotateTo(i)"
        >
          <div v-if="item.image" class="ring-image">
            <img :src="item.image" :alt="`${item.name}的意象插画`" loading="lazy" />
          </div>
          <div class="ring-text">
            <h4 class="ring-name">{{ item.name }}</h4>
            <p class="ring-proposer">{{ item.proposer }}</p>
            <p class="ring-desc">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="ring-controls">
      <button type="button" class="ring-arrow" aria-label="上一项" @click="prev">‹</button>
      <div class="ring-dots" role="tablist" aria-label="画廊分页">
        <button
          v-for="(_, i) in items"
          :key="i"
          type="button"
          class="ring-dot"
          :class="{ active: i === index }"
          role="tab"
          :aria-selected="i === index"
          :aria-label="`第 ${i + 1} 项`"
          @click="rotateTo(i)"
        ></button>
      </div>
      <button type="button" class="ring-arrow" aria-label="下一项" @click="next">›</button>
    </div>

    <p class="ring-count" aria-live="polite">{{ index + 1 }} / {{ count }}</p>
  </div>
</template>

<style scoped>
.ring-gallery {
  position: relative;
  z-index: 1;
  outline: none;
  --perspective: 1200px;
  --card-w: 300px;
  --card-h: 400px;
}

.ring-stage {
  perspective: var(--perspective);
  height: var(--card-h);
  margin: 0 auto;
  overflow: visible;
}

.ring-track {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.ring-card {
  position: absolute;
  top: 0;
  left: 50%;
  width: var(--card-w);
  height: var(--card-h);
  margin-left: calc(var(--card-w) / -2);
  transform-origin: center center;
  transition: transform 0.7s cubic-bezier(0.22, 0.68, 0.28, 1), opacity 0.5s ease, filter 0.5s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(14, 18, 34, 0.92);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.ring-card.active {
  opacity: 1;
  filter: none;
  border-color: var(--line-strong);
  box-shadow: 0 18px 44px rgba(8, 10, 22, 0.5), 0 0 30px rgba(169, 154, 244, 0.18);
  z-index: 2;
}

.ring-image {
  width: 100%;
  height: 190px;
  overflow: hidden;
  background: #0e1222;
  flex-shrink: 0;
}

.ring-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ring-text {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ring-name {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--purple-soft);
}

.ring-proposer {
  margin: 0;
  font-size: 11.5px;
  color: #747b91;
}

.ring-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: #9ba1b3;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ring-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin-top: 26px;
}

.ring-arrow {
  width: 42px;
  height: 42px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(20, 25, 40, 0.6);
  color: #c9c6dc;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s, transform 0.2s;
}

.ring-arrow:hover {
  border-color: var(--line-strong);
  background: rgba(169, 154, 244, 0.14);
  color: #f0eef8;
  transform: translateY(-2px);
}

.ring-dots {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ring-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(154, 160, 177, 0.35);
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.ring-dot.active {
  background: var(--purple-soft);
  transform: scale(1.3);
}

.ring-count {
  margin: 12px 0 0;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}

@media (max-width: 700px) {
  .ring-gallery {
    --card-w: 240px;
    --card-h: 360px;
  }
}

@media (max-width: 480px) {
  .ring-gallery {
    --card-w: 210px;
    --card-h: 340px;
  }
}
</style>
