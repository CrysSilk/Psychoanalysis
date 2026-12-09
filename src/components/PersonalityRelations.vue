<script setup>
// 纯展示组件：人格三元结构的关系图与概念解释
// 使用项目全局 CSS 变量，与现有页面风格保持一致
const aspects = [
  {
    code: 'id',
    name: '本我',
    en: 'Id',
    principle: '快乐原则',
    principleEn: 'Pleasure Principle',
    slogan: '我想要，现在就要',
    role: '人格的原始动力',
    tone: 'gold',
    traits: [
      ['意识位置', '完全在潜意识之中'],
      ['形成时间', '与生俱来'],
      ['核心内容', '原始欲望与本能冲动'],
      ['运作方式', '追求即时满足，不顾现实']
    ]
  },
  {
    code: 'ego',
    name: '自我',
    en: 'Ego',
    principle: '现实原则',
    principleEn: 'Reality Principle',
    slogan: '让我想想，怎样可行',
    role: '人格的调解者',
    tone: 'purple',
    traits: [
      ['意识位置', '横跨意识、前意识、潜意识'],
      ['形成时间', '约 2–3 岁从本我分化'],
      ['核心内容', '协调欲望、道德与现实'],
      ['运作方式', '理性思考、延迟满足、防御机制']
    ]
  },
  {
    code: 'superego',
    name: '超我',
    en: 'Superego',
    principle: '道德原则',
    principleEn: 'Moral Principle',
    slogan: '我应该这样，不该那样',
    role: '人格的法官',
    tone: 'blue',
    traits: [
      ['意识位置', '部分可进入意识'],
      ['形成时间', '约 4–6 岁内化规范'],
      ['核心内容', '良心与自我理想'],
      ['运作方式', '道德评价、自我惩罚']
    ]
  }
]

const compareRows = [
  ['遵循原则', '快乐', '现实', '道德'],
  ['意识层次', '潜意识', '三层横跨', '部分意识'],
  ['形成时间', '天生', '2–3 岁', '4–6 岁'],
  ['一句话', '要', '权衡', '该不该']
]
</script>

<template>
  <section class="personality-relations page-width" aria-labelledby="relations-title">
    <!-- 第一部分：三者之间的关系 -->
    <div class="block">
      <div class="block-head">
        <span class="eyebrow">RELATIONS / 01</span>
        <h2 id="relations-title">三者之间的关系</h2>
        <p class="lead">本我、自我与超我并非三个独立词条，而是一套动态系统里的三个角色。</p>
      </div>

      <div class="panel">
        <h3>静态结构：两股力量，一个调解员</h3>
        <p class="panel-note">本我以欲望推动自我，超我以道德约束自我，两者持续对抗；自我依据现实原则调和双方，输出最终行为。</p>
        <svg class="diagram" viewBox="0 0 680 310" role="img" aria-label="本我推动自我、超我约束自我，自我调解后产生行为的结构关系图">
          <defs>
            <marker id="rel-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M2 1L8 5L2 9" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-linecap="round"/>
            </marker>
          </defs>
          <g class="node-gold">
            <rect x="40" y="50" width="200" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="140" y="72" text-anchor="middle" dominant-baseline="central" class="node-title">本我 Id</text>
            <text x="140" y="90" text-anchor="middle" dominant-baseline="central" class="node-sub">快乐原则 · 欲望驱动</text>
          </g>
          <g class="node-blue">
            <rect x="40" y="210" width="200" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="140" y="232" text-anchor="middle" dominant-baseline="central" class="node-title">超我 Superego</text>
            <text x="140" y="250" text-anchor="middle" dominant-baseline="central" class="node-sub">道德原则 · 规范约束</text>
          </g>
          <line x1="140" y1="110" x2="140" y2="204" class="conflict-line"/>
          <text x="152" y="160" class="edge-label">持续对抗</text>
          <line x1="242" y1="88" x2="296" y2="146" class="edge" marker-end="url(#rel-arrow)"/>
          <text x="250" y="102" class="edge-label">推动</text>
          <line x1="242" y1="228" x2="296" y2="170" class="edge" marker-end="url(#rel-arrow)"/>
          <text x="250" y="222" class="edge-label">约束</text>
          <g class="node-purple">
            <rect x="300" y="130" width="170" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="385" y="152" text-anchor="middle" dominant-baseline="central" class="node-title">自我 Ego</text>
            <text x="385" y="170" text-anchor="middle" dominant-baseline="central" class="node-sub">现实原则 · 居中调解</text>
          </g>
          <line x1="472" y1="158" x2="526" y2="158" class="edge" marker-end="url(#rel-arrow)"/>
          <text x="488" y="144" class="edge-label">产生</text>
          <g class="node-teal">
            <rect x="530" y="130" width="110" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="585" y="152" text-anchor="middle" dominant-baseline="central" class="node-title">行为</text>
            <text x="585" y="170" text-anchor="middle" dominant-baseline="central" class="node-sub">妥协产物</text>
          </g>
        </svg>
      </div>

      <div class="panel">
        <h3>动态过程：一个生活例子看懂三者博弈</h3>
        <p class="panel-note">"晚上想吃第二块蛋糕" —— 三股力量依次登场，最终落到妥协行为。</p>
        <svg class="diagram" viewBox="0 0 680 340" role="img" aria-label="想吃第二块蛋糕的例子：本我想吃、超我反对、产生焦虑、自我权衡、最后吃一半">
          <g class="node-gold">
            <rect x="40" y="40" width="250" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="165" y="62" text-anchor="middle" dominant-baseline="central" class="node-title">本我：想吃第二块</text>
            <text x="165" y="80" text-anchor="middle" dominant-baseline="central" class="node-sub">快乐原则 · 即时满足</text>
          </g>
          <g class="node-blue">
            <rect x="390" y="40" width="250" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="515" y="62" text-anchor="middle" dominant-baseline="central" class="node-title">超我：浪费可耻</text>
            <text x="515" y="80" text-anchor="middle" dominant-baseline="central" class="node-sub">道德原则 · 自我理想</text>
          </g>
          <line x1="292" y1="68" x2="386" y2="68" class="edge" marker-end="url(#rel-arrow)"/>
          <text x="339" y="56" text-anchor="middle" class="edge-label">冲突</text>
          <g class="node-neutral">
            <rect x="270" y="135" width="140" height="44" rx="8" class="node-fill" stroke-width="1"/>
            <text x="340" y="157" text-anchor="middle" dominant-baseline="central" class="node-title">焦虑</text>
          </g>
          <line x1="165" y1="98" x2="310" y2="133" class="edge" marker-end="url(#rel-arrow)"/>
          <line x1="515" y1="98" x2="370" y2="133" class="edge" marker-end="url(#rel-arrow)"/>
          <line x1="340" y1="181" x2="340" y2="215" class="edge" marker-end="url(#rel-arrow)"/>
          <g class="node-purple">
            <rect x="200" y="219" width="280" height="56" rx="8" class="node-fill" stroke-width="1"/>
            <text x="340" y="241" text-anchor="middle" dominant-baseline="central" class="node-title">自我：查体检报告，权衡现实</text>
            <text x="340" y="259" text-anchor="middle" dominant-baseline="central" class="node-sub">现实原则 · 启动防御与延迟满足</text>
          </g>
          <line x1="340" y1="277" x2="340" y2="299" class="edge" marker-end="url(#rel-arrow)"/>
          <g class="node-teal">
            <rect x="250" y="303" width="180" height="34" rx="8" class="node-fill" stroke-width="1"/>
            <text x="340" y="320" text-anchor="middle" dominant-baseline="central" class="node-title">行为：吃一半</text>
          </g>
        </svg>
        <ul class="legend" aria-label="图例">
          <li><i class="dot-gold"></i>本我 · 欲望</li>
          <li><i class="dot-purple"></i>自我 · 权衡</li>
          <li><i class="dot-blue"></i>超我 · 道德</li>
          <li><i class="dot-teal"></i>行为 · 妥协</li>
        </ul>
      </div>
    </div>

    <!-- 第二部分：各自的解释 -->
    <div class="block">
      <div class="block-head">
        <span class="eyebrow">CONCEPTS / 02</span>
        <h2>各自的解释</h2>
        <p class="lead">一个符号、一条原则、四项属性 —— 用同一组维度横向看清三者。</p>
      </div>

      <div class="concept-grid">
        <article v-for="item in aspects" :key="item.code" class="concept-card" :class="`tone-${item.tone}`">
          <svg class="symbol" viewBox="0 0 120 120" role="img" :aria-label="`${item.name}的符号`">
            <circle v-if="item.code === 'id'" cx="60" cy="60" r="46" class="symbol-shape" />
            <circle v-if="item.code === 'id'" cx="60" cy="60" r="33" class="symbol-inner" />
            <rect v-if="item.code === 'ego'" x="18" y="18" width="84" height="84" rx="10" class="symbol-shape" />
            <polygon v-if="item.code === 'superego'" points="60,18 104,96 16,96" class="symbol-shape" />
            <text x="60" y="60" text-anchor="middle" dominant-baseline="central" class="symbol-text">{{ item.name }}</text>
          </svg>
          <h3>{{ item.name }} <span class="card-en">{{ item.en }}</span></h3>
          <p class="principle">{{ item.principle }} · {{ item.principleEn }}</p>
          <p class="slogan">{{ item.slogan }}</p>
          <p class="role">{{ item.role }}</p>
          <ul class="traits">
            <li v-for="[label, value] in item.traits" :key="label">
              <strong>{{ label }}</strong><span>{{ value }}</span>
            </li>
          </ul>
        </article>
      </div>

      <div class="panel compare-panel">
        <h3>横向对照</h3>
        <p class="panel-note">同一个维度、三种答案 —— 记住三者最快的方式。</p>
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

    <p class="takeaway">本我说"我要"，超我说"你不该"，自我在中间问"现实允许吗" —— 我们做出的每个行为，都是这三者谈出来的结果。</p>
  </section>
</template>

<style scoped>
.personality-relations {
  padding-bottom: 40px;
}

.block + .block {
  margin-top: 64px;
}

.block-head {
  margin-bottom: 26px;
}

.block-head .eyebrow {
  margin: 0 0 10px;
}

.block-head h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(26px, 3.2vw, 34px);
  font-weight: 400;
}

.block-head .lead {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.panel {
  margin-bottom: 18px;
  padding: 24px 26px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  backdrop-filter: blur(8px);
}

.panel h3 {
  margin: 0 0 6px;
  color: #f0eef8;
  font-size: 15px;
  font-weight: 500;
}

.panel-note {
  margin: 0 0 18px;
  color: var(--muted);
  font-size: 13px;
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
  gap: 10px 20px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 12.5px;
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

.concept-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.concept-card {
  padding: 22px 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  text-align: center;
}

.tone-gold { --accent: var(--gold-soft); }
.tone-purple { --accent: var(--purple-soft); }
.tone-blue { --accent: #8db8ff; }

.symbol {
  width: 90px;
  height: 90px;
  margin: 0 auto 14px;
  display: block;
}

.symbol-shape {
  fill: rgba(18, 23, 42, 0.7);
  stroke: var(--accent);
  stroke-width: 1.5;
}

.symbol-inner {
  fill: none;
  stroke: var(--accent);
  stroke-width: 0.8;
  stroke-dasharray: 3 3;
}

.symbol-text {
  fill: var(--accent);
  font-size: 16px;
  font-weight: 600;
}

.concept-card h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 21px;
  font-weight: 400;
}

.card-en {
  color: var(--muted);
  font-family: inherit;
  font-size: 13px;
}

.principle {
  margin: 6px 0 14px;
  color: var(--accent);
  font-size: 12px;
}

.slogan {
  margin: 0;
  color: #f0eef8;
  font-size: 14px;
  font-weight: 500;
}

.role {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.traits {
  margin: 16px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  list-style: none;
  text-align: left;
}

.traits li {
  padding: 3px 0;
  color: var(--muted);
  font-size: 12.5px;
  line-height: 1.55;
}

.traits strong {
  margin-right: 8px;
  color: #cfd3e0;
  font-weight: 500;
}

.table-wrap {
  overflow-x: auto;
}

.compare-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.compare-table th,
.compare-table td {
  padding: 10px 12px;
  text-align: center;
  border-bottom: 1px solid var(--line);
}

.compare-table thead th {
  color: #f0eef8;
  font-weight: 500;
}

.compare-table tbody th {
  color: var(--muted);
  font-weight: 400;
  text-align: left;
}

.compare-table td {
  color: #cfd3e0;
}

.col-gold { color: var(--gold-soft) !important; }
.col-purple { color: var(--purple-soft) !important; }
.col-blue { color: #8db8ff !important; }

.takeaway {
  margin-top: 36px;
  padding: 16px 22px;
  border: 1px solid var(--line);
  border-left: 2px solid var(--purple-soft);
  border-radius: var(--radius-md);
  background: var(--surface-glass);
  color: #cfd3e0;
  font-size: 14px;
  line-height: 1.8;
}

@media (max-width: 860px) {
  .concept-grid {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 20px 16px;
  }
}
</style>
