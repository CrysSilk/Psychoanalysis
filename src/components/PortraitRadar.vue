<script setup>
import { computed } from 'vue'

const props = defineProps({
  directions: { type: Array, default: () => [] }
})

const CENTER = { x: 130, y: 124 }
const AXES = [
  { code: 'id', name: '本我', en: 'ID', x: 130, y: 38, labelX: 130, labelY: 18, enY: 30, tone: 'id' },
  { code: 'ego', name: '自我', en: 'EGO', x: 204.5, y: 167, labelX: 208, labelY: 195, enY: 207, tone: 'ego' },
  { code: 'superego', name: '超我', en: 'SUPEREGO', x: 55.5, y: 167, labelX: 52, labelY: 195, enY: 207, tone: 'superego' }
]

function clampScore(value) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return 0
  return Math.min(1, number)
}

const scores = computed(() => {
  const map = new Map(props.directions.map((item) => [item.code, item.score]))
  return {
    id: clampScore(map.get('id')),
    ego: clampScore(map.get('ego')),
    superego: clampScore(map.get('superego'))
  }
})

function buildPoints(factorLookup) {
  return AXES.map((axis) => {
    const factor = factorLookup(axis.code)
    const x = CENTER.x + (axis.x - CENTER.x) * factor
    const y = CENTER.y + (axis.y - CENTER.y) * factor
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
}

const rings = [0.25, 0.5, 0.75, 1].map((scale) => buildPoints(() => scale))
const areaPoints = computed(() => buildPoints((code) => scores.value[code] || 0))

function dataPoint(code) {
  const axis = AXES.find((item) => item.code === code)
  const factor = scores.value[code] || 0
  return {
    x: CENTER.x + (axis.x - CENTER.x) * factor,
    y: CENTER.y + (axis.y - CENTER.y) * factor
  }
}

const legend = computed(() => {
  const total = AXES.reduce((sum, axis) => sum + (scores.value[axis.code] || 0), 0)
  return AXES.map((axis) => {
    const score = scores.value[axis.code] || 0
    const share = total > 0 ? Math.round((score / total) * 100) : 0
    return { ...axis, share }
  })
})

const ariaLabel = computed(() => {
  const parts = legend.value.map((item) => `${item.name} ${item.share}%`)
  return `精神结构三元能量图，相对分布：${parts.join('，')}`
})
</script>

<template>
  <div class="portrait-radar">
    <svg
      class="portrait-radar-svg"
      viewBox="0 0 260 222"
      role="img"
      :aria-label="ariaLabel"
    >
      <defs>
        <radialGradient id="portraitRadarFill" cx="50%" cy="48%" r="62%">
          <stop offset="0%" stop-color="rgba(230, 201, 148, 0.42)" />
          <stop offset="55%" stop-color="rgba(169, 154, 244, 0.28)" />
          <stop offset="100%" stop-color="rgba(126, 148, 220, 0.1)" />
        </radialGradient>
        <linearGradient id="portraitRadarStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e6c994" />
          <stop offset="52%" stop-color="#b6a8ff" />
          <stop offset="100%" stop-color="#8fb2ff" />
        </linearGradient>
        <filter id="portraitRadarGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g class="portrait-radar-rings" aria-hidden="true">
        <polygon
          v-for="(ring, index) in rings"
          :key="index"
          :points="ring"
          class="portrait-radar-ring"
        />
        <line
          v-for="axis in AXES"
          :key="axis.code"
          :x1="CENTER.x"
          :y1="CENTER.y"
          :x2="axis.x"
          :y2="axis.y"
          class="portrait-radar-axis"
        />
        <circle :cx="CENTER.x" :cy="CENTER.y" r="2" class="portrait-radar-center" />
      </g>

      <g aria-hidden="true">
        <polygon :points="areaPoints" class="portrait-radar-area portrait-radar-area--glow" />
        <polygon :points="areaPoints" class="portrait-radar-area" />

        <g v-for="(axis, index) in AXES" :key="axis.code">
          <circle :cx="axis.x" :cy="axis.y" r="2.2" class="portrait-radar-vertex" />
          <circle
            :cx="dataPoint(axis.code).x"
            :cy="dataPoint(axis.code).y"
            r="4.2"
            class="portrait-radar-point"
            :class="`portrait-radar-point--${axis.tone}`"
            :style="{ animationDelay: `${index * 0.45}s` }"
          />
        </g>
      </g>

      <g aria-hidden="true">
        <g v-for="axis in AXES" :key="`${axis.code}-label`">
          <text
            :x="axis.labelX"
            :y="axis.labelY"
            text-anchor="middle"
            class="portrait-radar-label"
          >{{ axis.name }}</text>
          <text
            :x="axis.labelX"
            :y="axis.enY"
            text-anchor="middle"
            class="portrait-radar-en"
          >{{ axis.en }}</text>
        </g>
      </g>
    </svg>

    <div class="portrait-radar-legend" aria-hidden="true">
      <div
        v-for="item in legend"
        :key="item.code"
        class="portrait-radar-legend-item"
        :class="`portrait-radar-legend-item--${item.tone}`"
      >
        <span class="portrait-radar-dot"></span>
        <span class="portrait-radar-legend-name">{{ item.name }}</span>
        <strong>{{ item.share }}%</strong>
      </div>
    </div>
  </div>
</template>

<style scoped>
.portrait-radar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.portrait-radar-svg {
  display: block;
  width: 100%;
  max-width: 290px;
  height: auto;
  overflow: visible;
}

.portrait-radar-ring {
  fill: rgba(169, 154, 244, 0.025);
  stroke: rgba(182, 168, 255, 0.18);
  stroke-width: 1;
}

.portrait-radar-axis {
  stroke: rgba(182, 168, 255, 0.16);
  stroke-width: 1;
}

.portrait-radar-center {
  fill: rgba(230, 201, 148, 0.72);
  filter: url(#portraitRadarGlow);
}

.portrait-radar-vertex {
  fill: rgba(182, 168, 255, 0.45);
}

.portrait-radar-area {
  fill: url(#portraitRadarFill);
  stroke: url(#portraitRadarStroke);
  stroke-width: 2;
  stroke-linejoin: round;
  filter: url(#portraitRadarGlow);
  stroke-dasharray: 540;
  stroke-dashoffset: 540;
  transform-origin: 130px 124px;
  animation: portrait-radar-draw 1.15s ease-out forwards;
}

.portrait-radar-area--glow {
  fill: rgba(169, 154, 244, 0.08);
  stroke-width: 5;
  opacity: 0.35;
  filter: none;
  animation-delay: 0.12s;
}

.portrait-radar-point {
  stroke: rgba(9, 13, 24, 0.85);
  stroke-width: 1.2;
  filter: url(#portraitRadarGlow);
  transform-box: fill-box;
  transform-origin: center;
  animation: portrait-radar-pulse 2.8s ease-in-out infinite;
}

.portrait-radar-point--id {
  fill: #f2d7a4;
}

.portrait-radar-point--ego {
  fill: #c9bfff;
}

.portrait-radar-point--superego {
  fill: #9dc0ff;
}

.portrait-radar-label {
  fill: #e9e5f8;
  font-family: 'DM Sans', Arial, 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  font-weight: 500;
}

.portrait-radar-en {
  fill: #8188a0;
  font-family: 'DM Sans', Arial, sans-serif;
  font-size: 7.5px;
  letter-spacing: 0.12em;
}

.portrait-radar-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 14px;
}

.portrait-radar-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #9097ad;
  font-size: 11.5px;
}

.portrait-radar-legend-item strong {
  color: #e8e4f6;
  font-size: 12px;
  font-weight: 500;
}

.portrait-radar-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c9bfff;
  box-shadow: 0 0 8px currentColor;
}

.portrait-radar-legend-item--id .portrait-radar-dot {
  background: #f2d7a4;
  color: #f2d7a4;
}

.portrait-radar-legend-item--ego .portrait-radar-dot {
  background: #c9bfff;
  color: #c9bfff;
}

.portrait-radar-legend-item--superego .portrait-radar-dot {
  background: #9dc0ff;
  color: #9dc0ff;
}

@keyframes portrait-radar-draw {
  from {
    stroke-dashoffset: 540;
    opacity: 0.2;
    transform: scale(0.72);
  }
  to {
    stroke-dashoffset: 0;
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes portrait-radar-pulse {
  0%,
  100% {
    opacity: 0.82;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.16);
  }
}

@media (prefers-reduced-motion: reduce) {
  .portrait-radar-area,
  .portrait-radar-area--glow,
  .portrait-radar-point {
    animation: none;
    stroke-dashoffset: 0;
  }
}
</style>
