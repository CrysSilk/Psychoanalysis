<script setup>
import { computed, ref } from 'vue'

// 冰山三层：意识（水上）/ 前意识（水面附近）/ 潜意识（水下巨大）
const layers = [
  {
    key: 'conscious',
    name: '意识',
    en: 'CONSCIOUS',
    ratio: '约 5%',
    color: '#f0e6c8',
    lead: '此刻你正在想、正在感受的部分。',
    desc: '意识是心灵浮出水面的那一小角：你此刻的知觉、念头与情绪。它清晰、可被直接察觉，却只是全部心理活动里很小的一部分。',
    example: '你正在读这段文字，知道自己此刻在想什么——这就是意识在运作。'
  },
  {
    key: 'preconscious',
    name: '前意识',
    en: 'PRECONSCIOUS',
    ratio: '水面附近',
    color: '#9ec9ff',
    lead: '不在当下注意里，但很容易被想起。',
    desc: '前意识像水面附近的一层：此刻没有被想到，但只要稍微努力就能被带回意识。它连接着记忆、知识与经验。',
    example: '问你“昨天晚饭吃了什么”，你稍一回想就能说出来——那信息此前就在前意识里。'
  },
  {
    key: 'unconscious',
    name: '潜意识',
    en: 'UNCONSCIOUS',
    ratio: '约 95%',
    color: '#b6a8ff',
    lead: '巨大、隐蔽，却深刻影响着我们。',
    desc: '潜意识是冰山水面之下庞大的山体：被压抑的愿望、早期经验与冲突储存在这里。它不被直接察觉，却通过梦、口误、情绪反应等方式显露痕迹。',
    example: '你莫名对某种情境感到强烈不安，却说不清原因——精神分析会好奇潜意识里是否藏着相关的早期经验。'
  }
]

const activeKey = ref('unconscious')
const active = computed(() => layers.find((l) => l.key === activeKey.value))

function selectLayer(key) {
  activeKey.value = key
}
</script>

<template>
  <section class="iceberg page-width" aria-labelledby="iceberg-title">
    <div class="ice-head">
      <span class="eyebrow">INTERACTIVE / 冰山隐喻</span>
      <h2 id="iceberg-title">看见水面之下的自己</h2>
      <p class="lead">精神分析常把心灵比作冰山。点击冰山的不同层次，看看每一层藏着什么。</p>
    </div>

    <div class="ice-layout">
      <!-- 左：可点击的分层冰山 -->
      <div class="ice-stage">
        <svg viewBox="0 0 560 400" role="img" aria-label="意识冰山分层图：意识、前意识、潜意识">
          <defs>
            <linearGradient id="ice-above" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f3ead2" stop-opacity="0.95" />
              <stop offset="100%" stop-color="#cdd9e6" stop-opacity="0.6" />
            </linearGradient>
            <linearGradient id="ice-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#9ec9ff" stop-opacity="0.55" />
              <stop offset="100%" stop-color="#6f9bd8" stop-opacity="0.4" />
            </linearGradient>
            <linearGradient id="ice-deep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7d6fc4" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#3d3568" stop-opacity="0.7" />
            </linearGradient>
          </defs>

          <!-- 水面线 -->
          <line class="water-line" x1="20" y1="132" x2="540" y2="132" />
          <text class="water-label" x="34" y="122">意识 surface</text>
          <text class="water-label water-label-right" x="526" y="122" text-anchor="end">水面</text>

          <!-- 意识：水上尖顶 -->
          <g
            class="ice-layer"
            :class="{ active: activeKey === 'conscious' }"
            role="button"
            tabindex="0"
            aria-label="查看意识层"
            @click="selectLayer('conscious')"
            @keydown.enter.prevent="selectLayer('conscious')"
            @keydown.space.prevent="selectLayer('conscious')"
          >
            <polygon points="280,28 344,132 216,132" fill="url(#ice-above)" />
            <text class="ice-text ice-text-dark" x="280" y="92" text-anchor="middle">意识</text>
          </g>

          <!-- 前意识：水面下浅层 -->
          <g
            class="ice-layer"
            :class="{ active: activeKey === 'preconscious' }"
            role="button"
            tabindex="0"
            aria-label="查看前意识层"
            @click="selectLayer('preconscious')"
            @keydown.enter.prevent="selectLayer('preconscious')"
            @keydown.space.prevent="selectLayer('preconscious')"
          >
            <polygon points="216,132 344,132 402,224 158,224" fill="url(#ice-mid)" />
            <text class="ice-text" x="280" y="186" text-anchor="middle">前意识</text>
          </g>

          <!-- 潜意识：水下巨大山体 -->
          <g
            class="ice-layer"
            :class="{ active: activeKey === 'unconscious' }"
            role="button"
            tabindex="0"
            aria-label="查看潜意识层"
            @click="selectLayer('unconscious')"
            @keydown.enter.prevent="selectLayer('unconscious')"
            @keydown.space.prevent="selectLayer('unconscious')"
          >
            <polygon points="158,224 402,224 476,384 84,384" fill="url(#ice-deep)" />
            <text class="ice-text" x="280" y="312" text-anchor="middle">潜意识</text>
          </g>
        </svg>
        <p class="stage-hint">点击冰山的某一层查看详情 ↗</p>
      </div>

      <!-- 右：分层详情 -->
      <div class="ice-detail" :style="{ '--layer-color': active.color }">
        <div class="detail-top">
          <span class="detail-en">{{ active.en }}</span>
          <span class="detail-ratio">{{ active.ratio }}</span>
        </div>
        <h3>{{ active.name }}</h3>
        <p class="detail-lead">{{ active.lead }}</p>
        <p class="detail-desc">{{ active.desc }}</p>
        <div class="detail-example">
          <span class="example-tag">生活中的例子</span>
          <p>{{ active.example }}</p>
        </div>
        <div class="layer-switch" role="group" aria-label="切换冰山层次">
          <button
            v-for="layer in layers"
            :key="layer.key"
            type="button"
            :class="{ active: activeKey === layer.key }"
            @click="selectLayer(layer.key)"
          >{{ layer.name }}</button>
        </div>
      </div>
    </div>

    <p class="disclaimer">* 冰山是帮助理解意识层次的比喻，不同理论对“潜意识”的具体看法并不完全相同。</p>
  </section>
</template>

<style scoped>
.iceberg {
  padding: 8px 0 40px;
}

.ice-head {
  margin-bottom: 24px;
}

.ice-head .eyebrow {
  margin: 0 0 10px;
}

.ice-head h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 400;
}

.ice-head .lead {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.ice-layout {
  display: grid;
  grid-template-columns: minmax(300px, 1.05fr) minmax(300px, 0.95fr);
  gap: 28px;
  align-items: stretch;
}

.ice-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: radial-gradient(ellipse at 50% 70%, rgba(70, 62, 122, 0.18), transparent 70%), rgba(12, 16, 30, 0.7);
}

.ice-stage svg {
  width: 100%;
  max-width: 520px;
  height: auto;
}

.water-line {
  stroke: rgba(158, 201, 255, 0.42);
  stroke-width: 1.5;
  stroke-dasharray: 6 5;
}

.water-label {
  fill: #8fb6e8;
  font-size: 11px;
  letter-spacing: 0.08em;
}

.water-label-right {
  fill: #7c8399;
}

.ice-layer {
  cursor: pointer;
  outline: none;
  transition: opacity 0.25s, filter 0.25s;
  opacity: 0.62;
}

.ice-layer:hover {
  opacity: 0.9;
}

.ice-layer.active {
  opacity: 1;
  filter: drop-shadow(0 0 14px rgba(182, 168, 255, 0.4));
}

.ice-layer:focus-visible polygon {
  stroke: var(--purple-soft);
  stroke-width: 2px;
}

.ice-layer.active polygon {
  stroke: var(--layer-stroke, rgba(255, 255, 255, 0.5));
  stroke-width: 1.5px;
}

.ice-text {
  fill: #eef0fb;
  font-size: 18px;
  font-family: 'Playfair Display', Georgia, serif;
  letter-spacing: 0.05em;
  pointer-events: none;
}

.ice-text-dark {
  fill: #3a3348;
}

.stage-hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 12px;
}

.ice-detail {
  display: flex;
  flex-direction: column;
  padding: 28px;
  border: 1px solid var(--line);
  border-top: 2px solid var(--layer-color);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  transition: border-color 0.3s;
}

.detail-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.detail-en {
  color: var(--layer-color);
  font-size: 11px;
  letter-spacing: 0.18em;
}

.detail-ratio {
  padding: 3px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 11px;
}

.ice-detail h3 {
  margin: 14px 0 8px;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 30px;
  font-weight: 400;
}

.detail-lead {
  margin: 0 0 14px;
  color: var(--layer-color);
  font-size: 14px;
  line-height: 1.6;
}

.detail-desc {
  margin: 0;
  color: #a9afbe;
  font-size: 14px;
  line-height: 1.9;
}

.detail-example {
  margin-top: 18px;
  padding: 14px 16px;
  border-left: 2px solid var(--layer-color);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: rgba(255, 255, 255, 0.03);
}

.example-tag {
  color: var(--layer-color);
  font-size: 11px;
  letter-spacing: 0.1em;
}

.detail-example p {
  margin: 8px 0 0;
  color: #c2c6d4;
  font-size: 13.5px;
  line-height: 1.75;
}

.layer-switch {
  display: flex;
  gap: 8px;
  margin-top: auto;
  padding-top: 22px;
}

.layer-switch button {
  flex: 1;
  padding: 9px 6px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.6);
  color: #a9afbe;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background 0.2s;
}

.layer-switch button:hover {
  color: #ebe6ff;
  border-color: var(--line-strong);
}

.layer-switch button.active {
  color: #0e1020;
  border-color: var(--layer-color);
  background: var(--layer-color);
  font-weight: 600;
}

.disclaimer {
  margin: 22px 0 0;
  color: #7c8399;
  font-size: 12.5px;
  line-height: 1.7;
}

@media (max-width: 900px) {
  .ice-layout {
    grid-template-columns: 1fr;
  }
}
</style>
