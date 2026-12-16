<script setup>
import { computed, nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { usePsychoStore } from '../stores/usePsychoStore'
import { useAssistantStore } from '../stores/useAssistantStore'

const psychoStore = usePsychoStore()
const assistant = useAssistantStore()
const activeTheory = ref(0)

const theories = [
  {
    code: 'id',
    name: '本我',
    english: 'ID',
    law: '快乐原则 · 潜意识驱动',
    summary: [
      '本我是心灵最原始的动力源，只追求即时满足，不太考虑现实条件与后果。',
      '当愿望被延迟或压抑，本我的冲动会以欲望、情绪或梦境等方式寻找出口。'
    ],
    voice: '“我此刻就要得到它，不想等。”',
    scholars: ['弗洛伊德', '梅兰妮·克莱因', '奥托·兰克']
  },
  {
    code: 'ego',
    name: '自我',
    english: 'EGO',
    law: '现实原则 · 协调中介',
    summary: [
      '自我站在本我、超我与现实之间，负责协调欲望、规范与可行条件。',
      '它遵循现实原则，通过思考、等待与防御机制，为冲突寻找可以落地的折中方案。'
    ],
    voice: '“让我看看现实条件允许怎么做。”',
    scholars: ['安娜·弗洛伊德', '埃里克森', '温尼科特']
  },
  {
    code: 'superego',
    name: '超我',
    english: 'SUPEREGO',
    law: '道德原则 · 理想与内化',
    summary: [
      '超我源于对父母与社会规范的内化，代表内心对“应该怎样”的道德要求。',
      '当本我的愿望偏离理想标准，超我会以愧疚、自责或骄傲来施加影响。'
    ],
    voice: '“你应该做得更好，不能让人失望。”',
    scholars: ['弗洛伊德', '霍妮', '拉康']
  }
]

const activeItem = computed(() => theories[activeTheory.value])

function selectTheory(index) {
  if (index === activeTheory.value) return
  activeTheory.value = index
  // 同步记录到随身助手的人格方向偏好
  assistant.recordPersonality(theories[index].code)
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

async function focusThinker(name) {
  psychoStore.requestThinkerFocus(name)
  await nextTick()
  const timeline = document.getElementById('timeline')
  if (timeline) {
    timeline.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    })
  }
}

function preparePersonality(code) {
  psychoStore.setActivePersonality(code)
}
</script>

<template>
  <section id="theories" class="theory-section section">
    <div class="theory-heading">
      <div>
        <div class="section-label">02 — PSYCHIC STRUCTURE</div>
        <h2>心灵的三个层次</h2>
      </div>
      <p class="theory-subtitle">
        本我、自我与超我并非彼此割裂的三格抽屉，而是同时拉扯、彼此协商的三股引力。
      </p>
    </div>

    <div class="theory-layout">
      <div class="theory-list" role="tablist" aria-label="心灵的三个层次">
        <button
          v-for="(item, index) in theories"
          :key="item.code"
          type="button"
          role="tab"
          :aria-selected="activeTheory === index"
          class="theory-tab"
          :class="[`theory-tab--${item.code}`, { active: activeTheory === index }]"
          @click="selectTheory(index)"
        >
          <span class="theory-tab-index">0{{ index + 1 }}</span>
          <span class="theory-tab-body">
            <span class="theory-tab-name">{{ item.name }}</span>
            <span class="theory-tab-en">{{ item.english }}</span>
          </span>
          <span class="theory-tab-arrow" aria-hidden="true">↗</span>
        </button>
        <p class="theory-list-note" aria-hidden="true">✦ 点击切换 · 三股力量始终同时运作</p>
      </div>

      <div class="theory-panel-wrap">
        <Transition name="theory-panel" mode="out-in">
          <article
            :key="activeItem.code"
            class="theory-panel"
            :class="`theory-panel--${activeItem.code}`"
            role="tabpanel"
          >
            <div class="theory-panel-glow" aria-hidden="true"></div>

            <header class="theory-panel-top">
              <div class="theory-panel-title">
                <span class="theory-panel-code">{{ activeItem.english }} · 0{{ activeTheory + 1 }}</span>
                <h3>{{ activeItem.name }}</h3>
                <p class="theory-panel-law">
                  <span class="theory-law-dot" aria-hidden="true"></span>
                  {{ activeItem.law }}
                </p>
              </div>

              <div class="theory-totem" aria-hidden="true">
                <!-- 本我：涌动混沌的星云与火焰弧线 -->
                <svg v-if="activeItem.code === 'id'" viewBox="0 0 180 180" class="theory-totem-svg theory-totem-svg--id">
                  <defs>
                    <radialGradient id="totemIdCore" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#fff9ea" />
                      <stop offset="34%" stop-color="#ffd28a" />
                      <stop offset="74%" stop-color="#e887a8" stop-opacity="0.62" />
                      <stop offset="100%" stop-color="#8b6df2" stop-opacity="0" />
                    </radialGradient>
                    <linearGradient id="totemIdArc" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#ffe8b8" />
                      <stop offset="50%" stop-color="#f0a37f" />
                      <stop offset="100%" stop-color="#a78bfa" />
                    </linearGradient>
                    <filter id="totemIdGlow" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <circle cx="90" cy="90" r="70" class="theory-totem-orbit" />
                  <circle cx="90" cy="90" r="58" class="theory-totem-orbit theory-totem-orbit--inner" />
                  <g class="theory-totem-spin theory-totem-spin--slow">
                    <path
                      d="M90 28 C132 44 152 88 128 124 C106 156 58 150 40 118 C22 86 46 42 84 34"
                      fill="none"
                      stroke="url(#totemIdArc)"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      filter="url(#totemIdGlow)"
                    />
                    <path
                      d="M90 44 C122 56 134 88 116 114 C100 136 68 132 54 106 C40 82 60 52 86 48"
                      fill="none"
                      stroke="rgba(255, 226, 186, 0.48)"
                      stroke-width="1"
                      stroke-dasharray="3 6"
                      stroke-linecap="round"
                    />
                    <circle cx="90" cy="28" r="2.3" fill="#ffe9ba" filter="url(#totemIdGlow)" />
                  </g>
                  <g class="theory-totem-pulse">
                    <path
                      d="M90 47 C110 64 126 86 113 109 C102 126 81 130 69 113 C57 94 73 76 85 62 C89 57 92 52 90 47 Z"
                      fill="rgba(240, 163, 127, 0.16)"
                      stroke="url(#totemIdArc)"
                      stroke-width="1.5"
                      filter="url(#totemIdGlow)"
                    />
                    <path
                      d="M90 65 C104 78 109 94 101 108 C91 119 78 114 73 102 C68 90 79 79 86 69 Z"
                      fill="rgba(255, 210, 138, 0.2)"
                      stroke="rgba(255, 233, 186, 0.74)"
                      stroke-width="1.2"
                    />
                  </g>
                  <circle cx="90" cy="92" r="34" fill="url(#totemIdCore)" class="theory-totem-breath" />
                  <circle cx="90" cy="92" r="6.5" fill="#fff8e7" filter="url(#totemIdGlow)" />
                  <g fill="#ffe2a8">
                    <circle cx="138" cy="58" r="2.2" class="theory-totem-ember" />
                    <circle cx="46" cy="60" r="1.6" class="theory-totem-ember" />
                    <circle cx="132" cy="132" r="1.7" class="theory-totem-ember" />
                    <circle cx="54" cy="134" r="1.4" class="theory-totem-ember" />
                  </g>
                </svg>

                <!-- 自我：平衡双环、天平与引力交汇点 -->
                <svg v-else-if="activeItem.code === 'ego'" viewBox="0 0 180 180" class="theory-totem-svg theory-totem-svg--ego">
                  <defs>
                    <radialGradient id="totemEgoCore" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#fffaff" />
                      <stop offset="34%" stop-color="#c9bcff" />
                      <stop offset="74%" stop-color="#7c9ef0" stop-opacity="0.58" />
                      <stop offset="100%" stop-color="#8b6df2" stop-opacity="0" />
                    </radialGradient>
                    <linearGradient id="totemEgoArc" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#f1e9ff" />
                      <stop offset="52%" stop-color="#b6a8ff" />
                      <stop offset="100%" stop-color="#8fb4ff" />
                    </linearGradient>
                    <filter id="totemEgoGlow" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="2.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <circle cx="90" cy="90" r="70" class="theory-totem-orbit" />
                  <g class="theory-totem-spin theory-totem-spin--slow">
                    <circle cx="90" cy="90" r="62" fill="none" stroke="rgba(209, 199, 255, 0.2)" stroke-width="0.9" stroke-dasharray="1 7" />
                  </g>
                  <g class="theory-totem-counter-spin">
                    <circle cx="68" cy="90" r="36" fill="none" stroke="url(#totemEgoArc)" stroke-width="1.6" filter="url(#totemEgoGlow)" />
                    <circle cx="112" cy="90" r="36" fill="none" stroke="rgba(190, 220, 255, 0.72)" stroke-width="1.3" />
                  </g>
                  <line x1="90" y1="26" x2="90" y2="154" stroke="rgba(214, 206, 255, 0.36)" stroke-width="1" stroke-dasharray="2 5" />
                  <g class="theory-totem-balance">
                    <line x1="46" y1="68" x2="134" y2="68" stroke="url(#totemEgoArc)" stroke-width="1.6" stroke-linecap="round" filter="url(#totemEgoGlow)" />
                    <path d="M46 68 L38 88 M46 68 L54 88" fill="none" stroke="rgba(214, 206, 255, 0.55)" stroke-width="1" />
                    <path d="M34 88 Q46 101 58 88 Z" fill="rgba(169, 154, 244, 0.18)" stroke="rgba(209, 200, 255, 0.72)" stroke-width="1.1" />
                    <path d="M134 68 L126 88 M134 68 L142 88" fill="none" stroke="rgba(214, 206, 255, 0.55)" stroke-width="1" />
                    <path d="M122 88 Q134 101 146 88 Z" fill="rgba(143, 180, 255, 0.16)" stroke="rgba(196, 224, 255, 0.72)" stroke-width="1.1" />
                    <circle cx="90" cy="68" r="3.4" fill="#f7f0ff" filter="url(#totemEgoGlow)" />
                  </g>
                  <circle cx="90" cy="90" r="30" fill="url(#totemEgoCore)" class="theory-totem-breath" />
                  <path d="M90 73 L103 90 L90 107 L77 90 Z" fill="rgba(203, 194, 255, 0.2)" stroke="rgba(244, 239, 255, 0.9)" stroke-width="1.2" filter="url(#totemEgoGlow)" />
                  <circle cx="90" cy="90" r="4.2" fill="#ffffff" filter="url(#totemEgoGlow)" />
                  <g fill="#d8d0ff">
                    <circle cx="90" cy="60" r="1.8" />
                    <circle cx="90" cy="120" r="1.8" />
                    <circle cx="54" cy="116" r="1.5" />
                    <circle cx="126" cy="116" r="1.5" />
                  </g>
                </svg>

                <!-- 超我：高悬的星辰灯塔与秩序三角 -->
                <svg v-else viewBox="0 0 180 180" class="theory-totem-svg theory-totem-svg--superego">
                  <defs>
                    <radialGradient id="totemSuperCore" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#fffdf4" />
                      <stop offset="34%" stop-color="#ffe2a8" />
                      <stop offset="74%" stop-color="#a6c4ff" stop-opacity="0.55" />
                      <stop offset="100%" stop-color="#8b6df2" stop-opacity="0" />
                    </radialGradient>
                    <linearGradient id="totemSuperArc" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#fff0c8" />
                      <stop offset="48%" stop-color="#e8c678" />
                      <stop offset="100%" stop-color="#a7c4ff" />
                    </linearGradient>
                    <filter id="totemSuperGlow" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <circle cx="90" cy="90" r="70" class="theory-totem-orbit" />
                  <g class="theory-totem-spin theory-totem-spin--slow">
                    <circle cx="90" cy="90" r="63" fill="none" stroke="rgba(209, 199, 255, 0.2)" stroke-width="0.9" stroke-dasharray="2 7" />
                    <path d="M90 21 V29 M90 151 V159 M21 90 H29 M151 90 H159" stroke="rgba(232, 198, 120, 0.55)" stroke-width="1" />
                  </g>
                  <path d="M90 38 L148 136 L32 136 Z" fill="rgba(139, 109, 242, 0.09)" stroke="url(#totemSuperArc)" stroke-width="1.6" filter="url(#totemSuperGlow)" />
                  <path d="M90 58 L128 124 L52 124 Z" fill="none" stroke="rgba(185, 210, 255, 0.42)" stroke-width="1" />
                  <path d="M90 52 L74 136 L106 136 Z" fill="rgba(230, 201, 148, 0.09)" class="theory-totem-beam" />
                  <line x1="90" y1="48" x2="90" y2="128" stroke="rgba(230, 201, 148, 0.58)" stroke-width="1.2" />
                  <path d="M68 136 H112" stroke="url(#totemSuperArc)" stroke-width="1.4" stroke-linecap="round" />
                  <circle cx="90" cy="42" r="21" fill="url(#totemSuperCore)" class="theory-totem-breath" />
                  <path
                    d="M90 24 L93.6 37 L107 41 L93.6 45 L90 58 L86.4 45 L73 41 L86.4 37 Z"
                    fill="#fff1c8"
                    filter="url(#totemSuperGlow)"
                    class="theory-totem-star"
                  />
                  <path d="M90 70 L95 82 L107 86 L95 90 L90 102 L85 90 L73 86 L85 82 Z" fill="rgba(209, 199, 255, 0.24)" stroke="rgba(224, 216, 255, 0.78)" stroke-width="1" />
                  <circle cx="90" cy="86" r="3.4" fill="#fff6dd" filter="url(#totemSuperGlow)" />
                  <g fill="#e8c678">
                    <circle cx="90" cy="38" r="2" />
                    <circle cx="32" cy="136" r="1.8" />
                    <circle cx="148" cy="136" r="1.8" />
                  </g>
                </svg>
              </div>
            </header>

            <div class="theory-panel-insights">
              <p v-for="(line, index) in activeItem.summary" :key="index">{{ line }}</p>
            </div>

            <blockquote class="theory-voice">
              <span class="theory-voice-label">内心的声音</span>
              <p>{{ activeItem.voice }}</p>
            </blockquote>

            <footer class="theory-panel-footer">
              <div class="theory-scholars">
                <span class="theory-scholars-label">关联人物 · 点击查看人物卡</span>
                <div class="theory-scholar-list">
                  <button
                    v-for="name in activeItem.scholars"
                    :key="name"
                    type="button"
                    class="theory-scholar-tag"
                    :aria-label="`在下方星系中查看 ${name}`"
                    @click="focusThinker(name)"
                  >
                    <span class="theory-scholar-star" aria-hidden="true">✦</span>{{ name }}
                  </button>
                </div>
              </div>

              <RouterLink
                class="theory-personality-link"
                to="/personality"
                @click="preparePersonality(activeItem.code)"
              >
                <span>在「人格结构」中体验三元博弈</span>
                <span aria-hidden="true">→</span>
              </RouterLink>
            </footer>
          </article>
        </Transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.theory-section {
  position: relative;
}

.theory-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
  margin-bottom: 26px;
}

.theory-section .theory-heading h2 {
  margin: 10px 0 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.8vw, 40px);
  font-weight: 400;
}

.theory-subtitle {
  max-width: 390px;
  margin: 0;
  color: #8f96aa;
  font-size: 13px;
  line-height: 1.8;
  text-align: right;
}

.theory-layout {
  display: grid;
  grid-template-columns: minmax(214px, 0.68fr) minmax(0, 1.32fr);
  gap: 22px;
  align-items: stretch;
  margin-top: 0;
}

/* ===== 左侧 01 / 02 / 03 ===== */
.theory-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.theory-list .theory-tab {
  --tab-accent: #b6a8ff;
  --tab-border: rgba(182, 168, 255, 0.34);
  --tab-glow: rgba(169, 154, 244, 0.12);
  position: relative;
  display: flex;
  width: 100%;
  min-height: 78px;
  align-items: center;
  gap: 13px;
  padding: 13px 15px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.58);
  color: #9da3b4;
  text-align: left;
  cursor: pointer;
  transition:
    color 0.25s ease,
    background 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.25s ease;
}

.theory-list .theory-tab::before {
  position: absolute;
  top: 14px;
  bottom: 14px;
  left: 0;
  width: 2px;
  border-radius: 999px;
  background: var(--tab-accent);
  box-shadow: 0 0 10px var(--tab-accent);
  content: '';
  opacity: 0;
  transition: opacity 0.25s ease;
}

.theory-list .theory-tab::after {
  position: absolute;
  top: -24px;
  right: -24px;
  width: 86px;
  height: 86px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--tab-glow), transparent 68%);
  content: '';
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.theory-list .theory-tab:hover {
  border-color: rgba(182, 168, 255, 0.32);
  background: rgba(21, 25, 46, 0.78);
  color: #e5e0fa;
}

.theory-list .theory-tab.active {
  border-color: var(--tab-border);
  background: linear-gradient(135deg, rgba(33, 34, 64, 0.94), rgba(14, 18, 35, 0.88));
  color: #f5f2ff;
  box-shadow:
    0 12px 28px rgba(3, 6, 16, 0.28),
    0 0 22px var(--tab-glow);
  transform: translateX(3px);
}

.theory-list .theory-tab.active::before,
.theory-list .theory-tab.active::after {
  opacity: 1;
}

.theory-tab--id {
  --tab-accent: #f0c987;
  --tab-border: rgba(240, 201, 135, 0.4);
  --tab-glow: rgba(240, 176, 118, 0.14);
}

.theory-tab--ego {
  --tab-accent: #c4b8ff;
  --tab-border: rgba(182, 168, 255, 0.42);
  --tab-glow: rgba(126, 148, 236, 0.16);
}

.theory-tab--superego {
  --tab-accent: #a9c9ff;
  --tab-border: rgba(154, 194, 255, 0.4);
  --tab-glow: rgba(126, 138, 238, 0.16);
}

.theory-tab-index {
  flex-shrink: 0;
  color: #7f869b;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 12px;
  letter-spacing: 0.08em;
  transition: color 0.25s ease;
}

.theory-tab.active .theory-tab-index {
  color: var(--tab-accent);
}

.theory-tab-body {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.theory-tab-name {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 21px;
  font-weight: 400;
  letter-spacing: 0.04em;
  line-height: 1.25;
}

.theory-tab-en {
  color: #7e859c;
  font-size: 9.5px;
  letter-spacing: 0.18em;
  transition: color 0.25s ease;
}

.theory-tab.active .theory-tab-en {
  color: var(--tab-accent);
  opacity: 0.8;
}

.theory-tab-arrow {
  margin-left: auto;
  color: #6f768b;
  font-size: 16px;
  line-height: 1;
  transition: color 0.25s ease, transform 0.25s ease;
}

.theory-list .theory-tab.active .theory-tab-arrow {
  color: var(--tab-accent);
  transform: translate(2px, -2px);
}

.theory-list-note {
  margin: 4px 4px 0;
  color: #6f768b;
  font-size: 11.5px;
  letter-spacing: 0.04em;
  line-height: 1.6;
}

/* ===== 右侧理论卡片 ===== */
.theory-panel-wrap {
  display: flex;
  min-width: 0;
}

.theory-panel {
  --panel-accent: #c4b8ff;
  --panel-accent-soft: rgba(196, 184, 255, 0.13);
  --panel-border: rgba(182, 168, 255, 0.32);
  --panel-glow: rgba(126, 148, 236, 0.18);
  position: relative;
  display: flex;
  flex: 1;
  min-height: 388px;
  flex-direction: column;
  gap: 17px;
  padding: 26px 28px 22px;
  overflow: hidden;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 88% 8%, var(--panel-glow), transparent 46%),
    linear-gradient(148deg, rgba(27, 30, 56, 0.93), rgba(11, 15, 30, 0.92));
  box-shadow:
    0 20px 48px rgba(3, 6, 16, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.theory-panel::before {
  position: absolute;
  inset: 11px;
  border: 1px solid rgba(209, 199, 255, 0.07);
  border-radius: calc(var(--radius-lg) - 5px);
  content: '';
  pointer-events: none;
}

.theory-panel--id {
  --panel-accent: #f2cc90;
  --panel-accent-soft: rgba(242, 204, 144, 0.13);
  --panel-border: rgba(242, 204, 144, 0.34);
  --panel-glow: rgba(235, 144, 100, 0.18);
}

.theory-panel--ego {
  --panel-accent: #c6bbff;
  --panel-accent-soft: rgba(198, 187, 255, 0.13);
  --panel-border: rgba(182, 168, 255, 0.36);
  --panel-glow: rgba(111, 154, 246, 0.18);
}

.theory-panel--superego {
  --panel-accent: #accbff;
  --panel-accent-soft: rgba(172, 203, 255, 0.12);
  --panel-border: rgba(154, 194, 255, 0.34);
  --panel-glow: rgba(128, 130, 242, 0.2);
}

.theory-panel-glow {
  position: absolute;
  top: -86px;
  right: -50px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--panel-accent-soft), transparent 68%);
  filter: blur(10px);
  pointer-events: none;
}

.theory-panel-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.theory-panel-title {
  min-width: 0;
  flex: 1;
}

.theory-panel-code {
  color: #a79fce;
  font-size: 10.5px;
  letter-spacing: 0.2em;
}

.theory-panel h3 {
  margin: 7px 0 9px;
  color: #f4f1fc;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(30px, 3.4vw, 38px);
  font-weight: 400;
  letter-spacing: 0.03em;
  line-height: 1.15;
  text-shadow: 0 0 22px var(--panel-glow);
}

.theory-panel-law {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  padding: 5px 11px;
  border: 1px solid var(--panel-border);
  border-radius: 999px;
  background: var(--panel-accent-soft);
  color: var(--panel-accent);
  font-size: 12px;
  letter-spacing: 0.04em;
  line-height: 1.5;
}

.theory-law-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}

/* ===== 抽象几何图腾 ===== */
.theory-totem {
  position: relative;
  flex-shrink: 0;
  width: 152px;
  height: 152px;
  margin: -10px -8px -8px 0;
}

.theory-totem::before {
  position: absolute;
  inset: 16%;
  border-radius: 50%;
  background: radial-gradient(circle, var(--panel-accent-soft), transparent 68%);
  content: '';
  filter: blur(8px);
}

.theory-totem-svg {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.theory-totem-orbit {
  fill: none;
  stroke: rgba(209, 199, 255, 0.2);
  stroke-width: 1;
  stroke-dasharray: 2 7;
}

.theory-totem-orbit--inner {
  stroke: rgba(232, 198, 120, 0.2);
  stroke-dasharray: 1 5;
}

.theory-totem-spin {
  transform-box: view-box;
  transform-origin: 90px 90px;
  will-change: transform;
}

.theory-totem-spin--slow {
  animation: theory-totem-spin 30s linear infinite;
}

.theory-totem-counter-spin {
  transform-box: view-box;
  transform-origin: 90px 90px;
  will-change: transform;
  animation: theory-totem-spin-rev 21s linear infinite;
}

.theory-totem-pulse {
  transform-box: view-box;
  transform-origin: 90px 92px;
  animation: theory-totem-pulse 4.8s ease-in-out infinite;
}

.theory-totem-breath {
  transform-box: view-box;
  transform-origin: 90px 90px;
  animation: theory-totem-breath 4.2s ease-in-out infinite;
}

.theory-totem-ember {
  animation: theory-totem-ember 3.8s ease-in-out infinite;
}

.theory-totem-ember:nth-child(2) {
  animation-delay: -1.1s;
}

.theory-totem-ember:nth-child(3) {
  animation-delay: -2.2s;
}

.theory-totem-ember:nth-child(4) {
  animation-delay: -0.6s;
}

.theory-totem-balance {
  transform-box: view-box;
  transform-origin: 90px 68px;
  animation: theory-totem-balance 6.4s ease-in-out infinite;
}

.theory-totem-star {
  transform-box: view-box;
  transform-origin: 90px 42px;
  animation: theory-totem-star 3.8s ease-in-out infinite;
}

.theory-totem-beam {
  animation: theory-totem-beam 4.6s ease-in-out infinite;
}

@keyframes theory-totem-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes theory-totem-spin-rev {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}

@keyframes theory-totem-pulse {
  0%,
  100% {
    opacity: 0.68;
    transform: scale(0.96) rotate(-2deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.05) rotate(2deg);
  }
}

@keyframes theory-totem-breath {
  0%,
  100% {
    opacity: 0.62;
    transform: scale(0.92);
  }
  50% {
    opacity: 0.96;
    transform: scale(1.1);
  }
}

@keyframes theory-totem-ember {
  0%,
  100% {
    opacity: 0.35;
    transform: scale(0.85);
  }
  50% {
    opacity: 1;
    transform: scale(1.25);
  }
}

@keyframes theory-totem-balance {
  0%,
  100% {
    transform: rotate(-2.2deg);
  }
  50% {
    transform: rotate(2.2deg);
  }
}

@keyframes theory-totem-star {
  0%,
  100% {
    opacity: 0.7;
    transform: scale(0.88);
  }
  50% {
    opacity: 1;
    transform: scale(1.08);
  }
}

@keyframes theory-totem-beam {
  0%,
  100% {
    opacity: 0.42;
  }
  50% {
    opacity: 0.9;
  }
}

/* ===== 理论解读与内心独白 ===== */
.theory-panel-insights {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 7px;
  max-width: 640px;
}

.theory-panel-insights p {
  margin: 0;
  color: #aeb4c6;
  font-size: 14px;
  line-height: 1.82;
}

.theory-panel-insights p:first-child {
  color: #c8ccd9;
}

.theory-voice {
  position: relative;
  z-index: 1;
  margin: 0;
  padding: 12px 22px 12px 44px;
  border-left: 2px solid var(--panel-accent);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  background: linear-gradient(90deg, var(--panel-accent-soft), rgba(8, 12, 24, 0.16));
}

.theory-voice::before {
  position: absolute;
  top: 5px;
  left: 14px;
  color: var(--panel-accent);
  content: '“';
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 36px;
  line-height: 1;
  opacity: 0.5;
}

.theory-voice-label {
  display: block;
  margin-bottom: 4px;
  color: var(--panel-accent);
  font-size: 10.5px;
  letter-spacing: 0.18em;
  opacity: 0.86;
}

.theory-voice p {
  margin: 0;
  color: #e3dcef;
  font-family: 'Playfair Display', 'Noto Serif SC', Georgia, serif;
  font-size: 15px;
  font-style: italic;
  line-height: 1.7;
}

/* ===== 卡片底部联动 ===== */
.theory-panel-footer {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px 18px;
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid rgba(209, 199, 255, 0.1);
}

.theory-scholars {
  min-width: 0;
  flex: 1 1 260px;
}

.theory-scholars-label {
  display: block;
  margin-bottom: 8px;
  color: #7f869b;
  font-size: 10.5px;
  letter-spacing: 0.14em;
}

.theory-scholar-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.theory-scholar-tag {
  display: inline-flex;
  min-height: 30px;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(16, 21, 36, 0.62);
  color: #b9b2d9;
  font-size: 12px;
  line-height: 1.3;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.theory-scholar-star {
  color: var(--panel-accent);
  font-size: 9px;
  line-height: 1;
  text-shadow: 0 0 8px var(--panel-accent);
}

.theory-scholar-tag:hover {
  border-color: var(--panel-border);
  background: var(--panel-accent-soft);
  color: #fffdf6;
  box-shadow: 0 0 14px var(--panel-accent-soft);
  transform: translateY(-1px);
}

.theory-personality-link {
  display: inline-flex;
  flex-shrink: 0;
  min-height: 38px;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  border: 1px solid var(--panel-border);
  border-radius: 999px;
  background: rgba(10, 14, 28, 0.36);
  color: var(--panel-accent);
  font-size: 12.5px;
  line-height: 1.4;
  white-space: nowrap;
  transition:
    border-color 0.25s ease,
    background 0.25s ease,
    box-shadow 0.25s ease,
    color 0.25s ease;
}

.theory-personality-link span:last-child {
  transition: transform 0.25s ease;
}

.theory-personality-link:hover {
  border-color: var(--panel-accent);
  background: var(--panel-accent-soft);
  box-shadow: 0 0 20px var(--panel-accent-soft);
  color: #fffdf6;
}

.theory-personality-link:hover span:last-child {
  transform: translateX(3px);
}

.theory-tab:focus-visible,
.theory-scholar-tag:focus-visible,
.theory-personality-link:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.78);
  outline-offset: 3px;
}

/* 切换过渡 */
.theory-panel-enter-active,
.theory-panel-leave-active {
  transition:
    opacity 0.26s ease,
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.theory-panel-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.985);
}

.theory-panel-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.985);
}

@media (max-width: 840px) {
  .theory-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }

  .theory-subtitle {
    max-width: none;
    text-align: left;
  }

  .theory-layout {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .theory-list {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .theory-list .theory-tab {
    flex: 1 1 160px;
    min-height: 66px;
  }

  .theory-list .theory-tab.active {
    transform: translateY(-2px);
  }

  .theory-list-note {
    display: none;
  }
}

@media (max-width: 560px) {
  .theory-panel {
    min-height: 0;
    gap: 15px;
    padding: 21px 18px 18px;
  }

  .theory-totem {
    width: 112px;
    height: 112px;
    margin: -12px -10px -10px 0;
  }

  .theory-panel h3 {
    font-size: 29px;
  }

  .theory-panel-law {
    padding: 4px 9px;
    font-size: 11px;
  }

  .theory-panel-insights p {
    font-size: 13.5px;
  }

  .theory-voice {
    padding: 11px 15px 11px 36px;
  }

  .theory-voice::before {
    left: 10px;
    font-size: 30px;
  }

  .theory-voice p {
    font-size: 14px;
  }

  .theory-panel-footer {
    align-items: flex-start;
  }

  .theory-personality-link {
    width: 100%;
    justify-content: center;
    white-space: normal;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .theory-totem-spin,
  .theory-totem-counter-spin,
  .theory-totem-pulse,
  .theory-totem-breath,
  .theory-totem-ember,
  .theory-totem-balance,
  .theory-totem-star,
  .theory-totem-beam {
    animation: none !important;
  }

  .theory-panel-enter-active,
  .theory-panel-leave-active,
  .theory-list .theory-tab,
  .theory-scholar-tag,
  .theory-personality-link {
    transition: none;
  }
}
</style>
