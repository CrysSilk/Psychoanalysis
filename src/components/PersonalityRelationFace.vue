<script setup>
/* 关系视图内容：静态结构图 + 动态过程图。
 * 本我/自我/超我的名称与原则来自 /api/directions（经 props 传入），不在此硬编码；
 * 连线标签（推动/约束/持续对抗/产生）与"蛋糕例子"文案为图示内容，保持与原文一致。
 */
const props = defineProps({
  directions: { type: Array, default: () => [] },
  currentCode: { type: String, default: '' },
  tab: { type: String, default: 'static' },
  dynamicStep: { type: Number, default: 0 }
})
const emit = defineEmits(['select'])

const MAX_STEP = 4

function dir(code) {
  return props.directions.find((item) => item?.code === code) || null
}

function titleOf(code, fallback) {
  const item = dir(code)
  return item ? `${item.name}${item.name_en ? ' ' + item.name_en : ''}` : fallback
}

function principleOf(code, suffix, fallback) {
  const item = dir(code)
  return `${item?.principle || fallback} · ${suffix}`
}

// 动态过程逐级显现
const shown = (step) => props.dynamicStep >= step
</script>

<template>
  <div class="relation-face">
    <!-- 公共箭头 marker：静态/动态两图共用，组件级仅一份，避免 id 重复 -->
    <svg class="rel-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <marker id="rel-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-linecap="round"/>
        </marker>
      </defs>
    </svg>

    <!-- 静态结构：两股力量，一个调解员 -->
    <template v-if="tab === 'static'">
      <div class="rel-head">
        <h4>静态结构：两股力量，一个调解员</h4>
        <p>本我以欲望推动自我，超我以道德约束自我，两者持续对抗；自我依据现实原则调和双方，输出最终行为。</p>
      </div>
      <svg class="diagram" viewBox="0 0 680 310" role="img" aria-label="本我推动自我、超我约束自我，自我调解后产生行为的结构关系图">
        <g class="node-gold" :class="{ 'node-highlight': currentCode === 'id' }" role="button" tabindex="0" aria-label="切换到本我" @click="emit('select', 'id')">
          <rect x="40" y="50" width="200" height="56" rx="8" class="node-fill" stroke-width="1"/>
          <text x="140" y="72" text-anchor="middle" dominant-baseline="central" class="node-title">{{ titleOf('id', '本我 Id') }}</text>
          <text x="140" y="90" text-anchor="middle" dominant-baseline="central" class="node-sub">{{ principleOf('id', '欲望驱动', '快乐原则') }}</text>
        </g>
        <g class="node-blue" :class="{ 'node-highlight': currentCode === 'superego' }" role="button" tabindex="0" aria-label="切换到超我" @click="emit('select', 'superego')">
          <rect x="40" y="210" width="200" height="56" rx="8" class="node-fill" stroke-width="1"/>
          <text x="140" y="232" text-anchor="middle" dominant-baseline="central" class="node-title">{{ titleOf('superego', '超我 Superego') }}</text>
          <text x="140" y="250" text-anchor="middle" dominant-baseline="central" class="node-sub">{{ principleOf('superego', '规范约束', '道德原则') }}</text>
        </g>
        <line x1="140" y1="110" x2="140" y2="204" class="conflict-line"/>
        <text x="152" y="160" class="edge-label">持续对抗</text>
        <line x1="242" y1="88" x2="296" y2="146" class="edge" marker-end="url(#rel-arrow)"/>
        <text x="250" y="102" class="edge-label">推动</text>
        <line x1="242" y1="228" x2="296" y2="170" class="edge" marker-end="url(#rel-arrow)"/>
        <text x="250" y="222" class="edge-label">约束</text>
        <g class="node-purple" :class="{ 'node-highlight': currentCode === 'ego' }" role="button" tabindex="0" aria-label="切换到自我" @click="emit('select', 'ego')">
          <rect x="300" y="130" width="170" height="56" rx="8" class="node-fill" stroke-width="1"/>
          <text x="385" y="152" text-anchor="middle" dominant-baseline="central" class="node-title">{{ titleOf('ego', '自我 Ego') }}</text>
          <text x="385" y="170" text-anchor="middle" dominant-baseline="central" class="node-sub">{{ principleOf('ego', '居中调解', '现实原则') }}</text>
        </g>
        <line x1="472" y1="158" x2="526" y2="158" class="edge" marker-end="url(#rel-arrow)"/>
        <text x="488" y="144" class="edge-label">产生</text>
        <g class="node-teal">
          <rect x="530" y="130" width="110" height="56" rx="8" class="node-fill" stroke-width="1"/>
          <text x="585" y="152" text-anchor="middle" dominant-baseline="central" class="node-title">行为</text>
          <text x="585" y="170" text-anchor="middle" dominant-baseline="central" class="node-sub">妥协产物</text>
        </g>
      </svg>
      <ul class="legend" aria-label="图例">
        <li><i class="dot-gold"></i>本我 · 欲望</li>
        <li><i class="dot-purple"></i>自我 · 权衡</li>
        <li><i class="dot-blue"></i>超我 · 道德</li>
        <li><i class="dot-teal"></i>行为 · 妥协</li>
      </ul>
    </template>

    <!-- 动态过程：一个生活例子看懂三者博弈 -->
    <template v-else>
      <div class="rel-head">
        <h4>动态过程：一个生活例子看懂三者博弈</h4>
        <p>“晚上想吃第二块蛋糕” —— 三股力量依次登场，最终落到妥协行为。</p>
      </div>
      <svg class="diagram" viewBox="0 0 680 340" role="img" aria-label="想吃第二块蛋糕的例子：本我想吃、超我反对、产生焦虑、自我权衡、最后吃一半">
        <g class="node-gold dyn" :class="{ visible: shown(0) }">
          <rect x="40" y="40" width="250" height="56" rx="8" class="node-fill" stroke-width="1"/>
          <text x="165" y="62" text-anchor="middle" dominant-baseline="central" class="node-title">本我：想吃第二块</text>
          <text x="165" y="80" text-anchor="middle" dominant-baseline="central" class="node-sub">快乐原则 · 即时满足</text>
        </g>
        <g class="node-blue dyn" :class="{ visible: shown(0) }">
          <rect x="390" y="40" width="250" height="56" rx="8" class="node-fill" stroke-width="1"/>
          <text x="515" y="62" text-anchor="middle" dominant-baseline="central" class="node-title">超我：浪费可耻</text>
          <text x="515" y="80" text-anchor="middle" dominant-baseline="central" class="node-sub">道德原则 · 自我理想</text>
        </g>
        <g class="dyn" :class="{ visible: shown(1) }">
          <line x1="292" y1="68" x2="386" y2="68" class="edge" marker-end="url(#rel-arrow)"/>
          <text x="339" y="56" text-anchor="middle" class="edge-label">冲突</text>
        </g>
        <g class="dyn" :class="{ visible: shown(2) }">
          <line x1="165" y1="98" x2="310" y2="133" class="edge" marker-end="url(#rel-arrow)"/>
          <line x1="515" y1="98" x2="370" y2="133" class="edge" marker-end="url(#rel-arrow)"/>
          <g class="node-neutral">
            <rect x="270" y="135" width="140" height="44" rx="8" class="node-fill" stroke-width="1"/>
            <text x="340" y="157" text-anchor="middle" dominant-baseline="central" class="node-title">焦虑</text>
          </g>
        </g>
        <g class="dyn" :class="{ visible: shown(3) }">
          <line x1="340" y1="181" x2="340" y2="215" class="edge" marker-end="url(#rel-arrow)"/>
          <g class="node-purple">
            <rect x="200" y="219" width="280" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="340" y="241" text-anchor="middle" dominant-baseline="central" class="node-title">自我：查体检报告，权衡现实</text>
            <text x="340" y="259" text-anchor="middle" dominant-baseline="central" class="node-sub">现实原则 · 启动防御与延迟满足</text>
          </g>
        </g>
        <g class="dyn" :class="{ visible: shown(4) }">
          <line x1="340" y1="277" x2="340" y2="299" class="edge" marker-end="url(#rel-arrow)"/>
          <g class="node-teal">
            <rect x="250" y="303" width="180" height="34" rx="8" class="node-fill" stroke-width="1"/>
            <text x="340" y="320" text-anchor="middle" dominant-baseline="central" class="node-title">行为：吃一半</text>
          </g>
        </g>
      </svg>
      <ul class="legend" aria-label="图例">
        <li><i class="dot-gold"></i>本我 · 欲望</li>
        <li><i class="dot-purple"></i>自我 · 权衡</li>
        <li><i class="dot-blue"></i>超我 · 道德</li>
        <li><i class="dot-teal"></i>行为 · 妥协</li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.relation-face {
  color: #cfd3e0;
  font-size: 13px;
}

.rel-head h4 {
  margin: 0 0 6px;
  color: #f0eef8;
  font-size: 14px;
  font-weight: 500;
}

.rel-head p {
  margin: 0 0 14px;
  color: var(--muted);
  font-size: 12.5px;
  line-height: 1.7;
}

.rel-defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

.diagram {
  width: 100%;
  height: auto;
  display: block;
}

.node-gold { color: var(--gold-soft); }
.node-purple { color: var(--purple-soft); }
.node-blue { color: #8db8ff; }
.node-teal { color: #7fd4c1; }
.node-neutral { color: var(--muted); }

.node-fill {
  fill: rgba(18, 23, 42, 0.72);
  stroke: currentColor;
}

.node-highlight .node-fill {
  stroke-width: 2;
  filter: drop-shadow(0 0 6px rgba(182, 168, 255, 0.45));
}

.node-title {
  fill: currentColor;
  font-size: 14px;
  font-weight: 600;
}

.node-sub {
  fill: #a2a8b8;
  font-size: 12px;
}

.edge {
  stroke: var(--muted);
  stroke-width: 1.5;
  fill: none;
  color: var(--muted);
}

.conflict-line {
  stroke: var(--muted);
  stroke-width: 1;
  stroke-dasharray: 4 4;
}

.edge-label {
  fill: var(--muted);
  font-size: 12px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 12px;
}

.legend i {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-right: 6px;
  vertical-align: middle;
}

.dot-gold { background: var(--gold-soft); }
.dot-purple { background: var(--purple-soft); }
.dot-blue { background: #8db8ff; }
.dot-teal { background: #7fd4c1; }

.dyn {
  opacity: 0;
  transition: opacity 0.35s ease;
}

.dyn.visible {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .dyn {
    transition: none;
  }
}
</style>
