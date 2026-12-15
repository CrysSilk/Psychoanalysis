<script setup>
import { computed, ref } from 'vue'

// ===== 三股力量（0-100）=====
const id = ref(70)        // 本我：欲望强度
const superego = ref(55)  // 超我：道德强度
const reality = ref(45)   // 现实约束：外部条件限制

// 天平倾斜角度：本我越强左端越沉（逆时针为负）
// superego - id > 0 时角度为正 → 顺时针 → 右端(超我)下沉
const tilt = computed(() => ((superego.value - id.value) / 100) * 22)

// 托盘里"重量块"的高度，直观反映强弱
const idWeight = computed(() => 10 + (id.value / 100) * 34)
const superegoWeight = computed(() => 10 + (superego.value / 100) * 34)

// ===== 行为判定：根据三方力量对比给出结果 =====
const result = computed(() => {
  const gap = id.value - superego.value          // 欲望 - 道德
  const conflict = Math.min(id.value, superego.value) // 双方都强 → 冲突大
  const r = reality.value

  // 现实约束最高优先：外部条件卡死时，欲望和道德都要让步
  if (r >= 75) {
    return {
      label: '现实妥协', en: 'REALITY CHECK', tone: 'teal',
      behavior: '自我按下暂停键，权衡利弊后做出现实可行的选择。',
      desc: '现实约束足够强，欲望与道德都要让步——这正是「延迟满足」。'
    }
  }
  // 本我明显压过超我
  if (gap > 22) {
    return {
      label: '欲望占上风', en: 'ID DOMINANT', tone: 'gold',
      behavior: '本我推动即时满足，倾向于「先要了再说」。',
      desc: '本我力量明显压过超我，行为遵循快乐原则。'
    }
  }
  // 超我明显压过本我
  if (gap < -22) {
    return {
      label: '道德占上风', en: 'SUPEREGO DOMINANT', tone: 'blue',
      behavior: '超我发出禁令，欲望被压下，甚至带来内疚感。',
      desc: '超我力量占优，行为遵循道德原则并自我约束。'
    }
  }
  // 势均力敌：看冲突强度
  if (conflict >= 60) {
    return {
      label: '内心冲突', en: 'INNER CONFLICT', tone: 'purple',
      behavior: '欲望与禁令都很强，自我被夹在中间，焦虑上升。',
      desc: '两股力量都不弱，冲突激烈——防御机制可能启动。'
    }
  }
  return {
    label: '平静权衡', en: 'BALANCED', tone: 'neutral',
    behavior: '欲望与道德都温和，自我从容地做折中选择。',
    desc: '三方力量较为协调，行为是多因素平衡的结果。'
  }
})

// ===== 预设场景：一键填入典型的力量组合 =====
const scenarios = [
  { name: '想吃第二块蛋糕', id: 88, superego: 58, reality: 40 },
  { name: '考试想作弊', id: 72, superego: 82, reality: 70 },
  { name: '深夜想发泄', id: 92, superego: 28, reality: 20 },
  { name: '预算有限想购物', id: 70, superego: 50, reality: 90 }
]

function applyScenario(s) {
  id.value = s.id
  superego.value = s.superego
  reality.value = s.reality
}
</script>

<template>
  <section class="simulator page-width" aria-labelledby="sim-title">
    <div class="sim-head">
      <span class="eyebrow">EXPERIMENT / 03</span>
      <h2 id="sim-title">动手试试：调出一场内心博弈</h2>
      <p class="lead">拖动三根滑块，改变本我、超我与现实约束的力量，看看自我会交出怎样的行为。</p>
    </div>

    <div class="sim-layout">
      <!-- 左：三根力量滑块 -->
      <div class="sim-controls">
        <div class="slider-row tone-gold">
          <div class="slider-label">
            <span class="dot"></span>
            <strong>本我 · 欲望</strong>
            <em>{{ id }}</em>
          </div>
          <input v-model.number="id" type="range" min="0" max="100" aria-label="本我欲望强度" />
          <span class="slider-hint">快乐原则 ·「我想要」</span>
        </div>

        <div class="slider-row tone-blue">
          <div class="slider-label">
            <span class="dot"></span>
            <strong>超我 · 道德</strong>
            <em>{{ superego }}</em>
          </div>
          <input v-model.number="superego" type="range" min="0" max="100" aria-label="超我道德强度" />
          <span class="slider-hint">道德原则 ·「我不该」</span>
        </div>

        <div class="slider-row tone-teal">
          <div class="slider-label">
            <span class="dot"></span>
            <strong>现实 · 约束</strong>
            <em>{{ reality }}</em>
          </div>
          <input v-model.number="reality" type="range" min="0" max="100" aria-label="现实约束强度" />
          <span class="slider-hint">现实原则 ·「行不通」</span>
        </div>

        <div class="scenarios">
          <span class="scenarios-label">试试这些场景：</span>
          <button
            v-for="s in scenarios"
            :key="s.name"
            type="button"
            class="scenario-btn"
            @click="applyScenario(s)"
          >{{ s.name }}</button>
        </div>
      </div>

      <!-- 右：天平动画 + 行为结果 -->
      <div class="sim-stage">
        <svg class="balance" viewBox="0 0 460 260" role="img" aria-label="本我与超我的力量天平">
          <!-- 现实约束：顶部下压的横杆 -->
          <g class="reality-bar">
            <line x1="60" :y1="24 + reality * 0.32" x2="400" :y2="24 + reality * 0.32" />
            <text x="230" :y="18 + reality * 0.32" text-anchor="middle">现实约束 {{ reality }}%</text>
          </g>

          <!-- 支点 -->
          <polygon class="fulcrum" points="230,214 208,250 252,250" />
          <line class="post" x1="230" y1="120" x2="230" y2="214" />

          <!-- 横梁 + 两个托盘，整体按 tilt 旋转 -->
          <g :transform="`rotate(${tilt} 230 120)`" class="beam-group">
            <line class="beam" x1="70" y1="120" x2="390" y2="120" />
            <circle class="pivot" cx="230" cy="120" r="6" />

            <!-- 左盘：本我 -->
            <line class="hanger" x1="70" y1="120" x2="70" y2="168" />
            <path class="pan pan-gold" d="M34 172 Q70 200 106 172 Z" />
            <rect class="weight weight-gold" x="56" :y="168 - idWeight" width="28" :height="idWeight" rx="4" />
            <text class="pan-label pan-label-gold" x="70" y="222" text-anchor="middle">本我</text>

            <!-- 右盘：超我 -->
            <line class="hanger" x1="390" y1="120" x2="390" y2="168" />
            <path class="pan pan-blue" d="M354 172 Q390 200 426 172 Z" />
            <rect class="weight weight-blue" x="376" :y="168 - superegoWeight" width="28" :height="superegoWeight" rx="4" />
            <text class="pan-label pan-label-blue" x="390" y="222" text-anchor="middle">超我</text>
          </g>
        </svg>

        <!-- 行为结果卡片 -->
        <div class="sim-result" :class="`tone-${result.tone}`">
          <div class="result-top">
            <span class="result-en">{{ result.en }}</span>
            <h3>{{ result.label }}</h3>
          </div>
          <p class="result-behavior">{{ result.behavior }}</p>
          <p class="result-desc">{{ result.desc }}</p>
        </div>
      </div>
    </div>

    <p class="disclaimer">* 这是一个帮助理解理论的简化模型，并非真实的人格测量或心理诊断工具。</p>
  </section>
</template>

<style scoped>
.simulator {
  padding: 8px 0 40px;
}

.sim-head {
  margin-bottom: 24px;
}

.sim-head .eyebrow {
  margin: 0 0 10px;
}

.sim-head h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 400;
}

.sim-head .lead {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.sim-layout {
  display: grid;
  grid-template-columns: minmax(280px, 0.9fr) minmax(360px, 1.1fr);
  gap: 28px;
  align-items: stretch;
}

/* ===== 滑块区 ===== */
.sim-controls {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 26px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
}

.tone-gold { --accent: var(--gold-soft); }
.tone-blue { --accent: #8db8ff; }
.tone-teal { --accent: #7fd4c1; }
.tone-purple { --accent: var(--purple-soft); }
.tone-neutral { --accent: #b8bccb; }

.slider-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.slider-label .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent);
}

.slider-label strong {
  color: #e8e7ef;
  font-size: 14px;
  font-weight: 500;
}

.slider-label em {
  margin-left: auto;
  color: var(--accent);
  font-size: 18px;
  font-style: normal;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.slider-row input[type='range'] {
  width: 100%;
  height: 6px;
  margin: 0;
  border-radius: 999px;
  appearance: none;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
}

.slider-row input[type='range']::-webkit-slider-thumb {
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid #0b0f19;
  box-shadow: 0 0 0 2px var(--accent), 0 0 12px var(--accent);
}

.slider-row input[type='range']::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid #0b0f19;
}

.slider-hint {
  display: block;
  margin-top: 8px;
  color: var(--muted);
  font-size: 12px;
}

.scenarios {
  margin-top: 4px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.scenarios-label {
  display: block;
  margin-bottom: 12px;
  color: var(--muted);
  font-size: 12.5px;
}

.scenario-btn {
  margin: 0 8px 8px 0;
  padding: 7px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(20, 25, 40, 0.6);
  color: #cfd3e0;
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}

.scenario-btn:hover {
  border-color: var(--purple-soft);
  color: #f0eef8;
  background: rgba(169, 154, 244, 0.16);
}

/* ===== 天平 + 结果区 ===== */
.sim-stage {
  display: flex;
  flex-direction: column;
  padding: 22px 26px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
}

.balance {
  width: 100%;
  height: auto;
  display: block;
}

.reality-bar line {
  stroke: #7fd4c1;
  stroke-width: 2;
  stroke-dasharray: 5 5;
  opacity: 0.6;
}

.reality-bar text {
  fill: #7fd4c1;
  font-size: 11px;
  opacity: 0.85;
}

.fulcrum { fill: rgba(169, 154, 244, 0.18); stroke: var(--purple-soft); stroke-width: 1; }
.post { stroke: var(--purple-soft); stroke-width: 3; stroke-linecap: round; }
.beam { stroke: #c9c5dc; stroke-width: 4; stroke-linecap: round; }
.pivot { fill: #f0eef8; }
.hanger { stroke: #8a90a4; stroke-width: 1.5; }

.pan { stroke-width: 2; fill: rgba(18, 23, 42, 0.7); }
.pan-gold { stroke: var(--gold-soft); }
.pan-blue { stroke: #8db8ff; }

.weight { opacity: 0.9; }
.weight-gold { fill: var(--gold-soft); }
.weight-blue { fill: #8db8ff; }

.pan-label { font-size: 13px; font-weight: 600; }
.pan-label-gold { fill: var(--gold-soft); }
.pan-label-blue { fill: #8db8ff; }

.beam-group {
  transition: transform 0.45s cubic-bezier(0.34, 1.35, 0.64, 1);
}
.weight { transition: y 0.3s ease, height 0.3s ease; }
.reality-bar line, .reality-bar text { transition: y1 0.3s ease, y2 0.3s ease, y 0.3s ease; }

.sim-result {
  margin-top: auto;
  padding: 18px 20px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--accent);
  border-radius: var(--radius-md);
  background: var(--surface-glass);
  transition: border-color 0.3s;
}

.result-top {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.result-en {
  color: var(--accent);
  font-size: 11px;
  letter-spacing: 0.14em;
}

.sim-result h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
  font-weight: 400;
}

.result-behavior {
  margin: 12px 0 0;
  color: #e2e0ee;
  font-size: 14px;
  line-height: 1.7;
}

.result-desc {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 12.5px;
  line-height: 1.6;
}

.disclaimer {
  margin: 18px 0 0;
  color: #747b91;
  font-size: 12px;
}

@media (max-width: 860px) {
  .sim-layout {
    grid-template-columns: 1fr;
  }
}
</style>
