<script setup>
import { computed, ref } from 'vue'

// 三个概念选项
const concepts = [
  { key: 'unconscious', name: '潜意识', desc: '不被直接察觉，却影响感受与行为' },
  { key: 'dream', name: '梦与联想', desc: '梦的意象可作为理解内在的起点' },
  { key: 'defense', name: '心理防御', desc: '面对冲突时启动的心理应对方式' }
]

// 情境题：answer 为正确概念，why 为解析
const questions = [
  {
    id: 1,
    scenario: '一位来访者反复说不清为什么，就是对某种场合感到莫名的强烈不安，却怎么也想不起具体原因。',
    answer: 'unconscious',
    why: '精神分析会推测：这份情绪或许和潜意识里被压抑的早期经验有关——它不在意识里，却以情绪的形式显露出来。'
  },
  {
    id: 2,
    scenario: '某人梦见自己一直在找一把丢失的钥匙，醒来后联想到最近正在为“是否要换工作”而纠结。',
    answer: 'dream',
    why: '梦的意象（钥匙）与个人联想结合起来，可以成为提出问题的起点——关键不是“钥匙”的固定含义，而是它引向了什么个人化的思考。'
  },
  {
    id: 3,
    scenario: '被指出失误时，他立刻说“这点小事我根本不在乎”，并转移话题，尽管心里其实很难受。',
    answer: 'defense',
    why: '这可能是“否认”或“理智化”等防御机制在运作：把难以承受的感受挡在意识之外，以保护自己免于不适。'
  }
]

// 每题用户选择；null 表示未作答
const answers = ref(questions.map(() => null))
const selectedIndex = ref(0)
const showResult = ref({}) // { [qid]: boolean } 是否已判定显示解析

const current = computed(() => questions[selectedIndex.value])
const answeredCount = computed(() => answers.value.filter((a) => a !== null).length)
const correctCount = computed(() =>
  questions.filter((q, i) => answers.value[i] === q.answer).length
)
const finished = computed(() => answeredCount.value === questions.length)

function choose(qIndex, conceptKey) {
  if (answers.value[qIndex] !== null) return // 每题只答一次，避免反复猜
  answers.value[qIndex] = conceptKey
  showResult.value[questions[qIndex].id] = true
}

function reset() {
  answers.value = questions.map(() => null)
  showResult.value = {}
  selectedIndex.value = 0
}

function jumpTo(index) {
  selectedIndex.value = index
}
</script>

<template>
  <section class="quiz page-width" aria-labelledby="quiz-title">
    <div class="quiz-head">
      <span class="eyebrow">INTERACTIVE / 概念小测</span>
      <h2 id="quiz-title">三个情境，你会怎么理解？</h2>
      <p class="lead">读一读下面的日常情境，选出它最可能对应的概念。选完即可看到精神分析视角的解读。</p>
    </div>

    <div class="quiz-layout">
      <!-- 左：情境导航 + 题干 -->
      <div class="quiz-main">
        <div class="quiz-tabs" role="tablist" aria-label="选择情境">
          <button
            v-for="(q, i) in questions"
            :key="q.id"
            type="button"
            role="tab"
            :aria-selected="selectedIndex === i"
            :class="{
              active: selectedIndex === i,
              done: answers[i] !== null,
              correct: answers[i] === q.answer,
              wrong: answers[i] !== null && answers[i] !== q.answer
            }"
            @click="jumpTo(i)"
          >
            <span class="tab-num">0{{ i + 1 }}</span>
            <span class="tab-status">{{ answers[i] === null ? '·' : answers[i] === q.answer ? '✓' : '✕' }}</span>
          </button>
        </div>

        <div class="quiz-question">
          <span class="q-tag">情境 0{{ selectedIndex + 1 }}</span>
          <p>{{ current.scenario }}</p>
          <span class="q-hint">这个情境更贴近哪一个概念？</span>

          <div class="options">
            <button
              v-for="concept in concepts"
              :key="concept.key"
              type="button"
              class="option"
              :class="{
                chosen: answers[selectedIndex] === concept.key,
                'is-correct': answers[selectedIndex] !== null && concept.key === current.answer,
                'is-wrong': answers[selectedIndex] === concept.key && concept.key !== current.answer,
                locked: answers[selectedIndex] !== null
              }"
              :disabled="answers[selectedIndex] !== null"
              @click="choose(selectedIndex, concept.key)"
            >
              <span class="option-name">{{ concept.name }}</span>
              <span class="option-desc">{{ concept.desc }}</span>
            </button>
          </div>

          <Transition name="reveal">
            <div v-if="showResult[current.id]" class="quiz-feedback">
              <div class="feedback-top">
                <p class="feedback-verdict">
                  <template v-if="answers[selectedIndex] === current.answer">✓ 选对了</template>
                  <template v-else>✕ 再看看</template>
                </p>
                <span class="feedback-answer">对应概念：{{ concepts.find((c) => c.key === current.answer).name }}</span>
              </div>
              <p class="why">{{ current.why }}</p>
            </div>
          </Transition>
        </div>
      </div>

      <!-- 右：进度与结算 -->
      <aside class="quiz-side">
        <div class="progress-card">
          <span class="eyebrow">YOUR PROGRESS</span>
          <div class="progress-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle class="ring-track" cx="60" cy="60" r="50" />
              <circle
                class="ring-value"
                cx="60"
                cy="60"
                r="50"
                :stroke-dasharray="`${(answeredCount / questions.length) * 314} 314`"
              />
            </svg>
            <div class="ring-label">
              <strong>{{ answeredCount }}/{{ questions.length }}</strong>
              <span>已作答</span>
            </div>
          </div>

          <div class="score-line">
            <span>答对</span>
            <strong>{{ correctCount }} / {{ questions.length }}</strong>
          </div>

          <p v-if="!finished" class="side-note">逐一作答，看看你能答对几个。</p>
          <div v-else class="side-done">
            <p class="done-title">{{ correctCount === questions.length ? '全对！理解得很到位' : '完成啦，看看上面的解析' }}</p>
            <button type="button" class="reset-btn" @click="reset">再测一次 ↻</button>
          </div>
        </div>
        <p class="disclaimer">* 小测用于帮助理解概念差异，不存在唯一“标准答案”的现实对应；情境解读仅为理论示例。</p>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.quiz {
  padding: 8px 0 60px;
}

.quiz-head {
  margin-bottom: 24px;
}

.quiz-head .eyebrow {
  margin: 0 0 10px;
}

.quiz-head h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 400;
}

.quiz-head .lead {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.quiz-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(260px, 0.7fr);
  gap: 28px;
  align-items: start;
}

.quiz-main {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.quiz-tabs {
  display: flex;
  gap: 10px;
}

.quiz-tabs button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.6);
  color: #a9afbe;
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}

.quiz-tabs button.active {
  border-color: var(--line-strong);
  color: #ebe6ff;
  background: rgba(169, 154, 244, 0.12);
}

.quiz-tabs button.correct .tab-status { color: #7fd4c1; }
.quiz-tabs button.wrong .tab-status { color: #f0a3a3; }
.tab-num { color: var(--purple-soft); font-size: 12px; letter-spacing: 0.06em; }
.tab-status { font-weight: 600; }

.quiz-question {
  padding: 26px 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
}

.q-tag {
  color: var(--purple-soft);
  font-size: 11px;
  letter-spacing: 0.16em;
}

.quiz-question > p {
  margin: 12px 0 0;
  color: #e6e4f0;
  font-size: 16px;
  line-height: 1.9;
}

.q-hint {
  display: block;
  margin: 18px 0 14px;
  color: var(--muted);
  font-size: 13px;
}

.options {
  display: grid;
  gap: 10px;
}

.option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.55);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.15s;
}

.option:not(.locked):hover {
  border-color: var(--line-strong);
  background: rgba(169, 154, 244, 0.1);
  transform: translateX(3px);
}

.option-name {
  color: #ebe8f7;
  font-size: 15px;
  font-weight: 600;
}

.option-desc {
  color: #8f96a9;
  font-size: 12.5px;
  line-height: 1.5;
}

.option.is-correct {
  border-color: rgba(127, 212, 193, 0.7);
  background: rgba(127, 212, 193, 0.12);
}
.option.is-correct .option-name { color: #9fe6d6; }

.option.is-wrong,
.option.chosen:not(.is-correct) {
  border-color: rgba(240, 163, 163, 0.6);
  background: rgba(240, 163, 163, 0.1);
}
.option.chosen:not(.is-correct) .option-name { color: #f0b3b3; }

.option.locked {
  cursor: default;
  opacity: 0.85;
}

.quiz-feedback {
  margin-top: 18px;
  padding: 16px 18px;
  border-left: 2px solid var(--purple-soft);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: rgba(169, 154, 244, 0.07);
}

.feedback-top {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.feedback-verdict {
  margin: 0;
  color: #e8e7ef;
  font-size: 15px;
  font-weight: 600;
}

.feedback-answer {
  color: var(--purple-soft);
  font-size: 12.5px;
  font-weight: 400;
}

.why {
  margin: 10px 0 0;
  color: #b9bece;
  font-size: 13.5px;
  line-height: 1.85;
}

.reveal-enter-active { transition: opacity 0.3s, transform 0.3s; }
.reveal-enter-from { opacity: 0; transform: translateY(-6px); }

.quiz-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-card {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
}

.progress-card > .eyebrow {
  font-size: 11px;
}

.progress-ring {
  position: relative;
  width: 150px;
  height: 150px;
  margin: 16px auto 8px;
}

.progress-ring svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.ring-track,
.ring-value {
  fill: none;
  stroke-width: 8;
}

.ring-track { stroke: rgba(255, 255, 255, 0.08); }

.ring-value {
  stroke: var(--purple-soft);
  stroke-linecap: round;
  transition: stroke-dasharray 0.5s ease;
}

.ring-label {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ring-label strong {
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 34px;
  font-weight: 400;
}

.ring-label span {
  color: var(--muted);
  font-size: 12px;
}

.score-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
}

.score-line strong {
  color: var(--purple-soft);
  font-size: 16px;
}

.side-note {
  margin: 14px 0 0;
  color: #8f96a9;
  font-size: 12.5px;
  line-height: 1.7;
}

.side-done {
  margin-top: 14px;
}

.done-title {
  margin: 0 0 12px;
  color: #cdd2e2;
  font-size: 13.5px;
  line-height: 1.6;
}

.reset-btn {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  background: rgba(169, 154, 244, 0.12);
  color: #e6e1ff;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.reset-btn:hover {
  background: rgba(169, 154, 244, 0.22);
}

.disclaimer {
  color: #7c8399;
  font-size: 12.5px;
  line-height: 1.7;
}

@media (max-width: 900px) {
  .quiz-layout { grid-template-columns: 1fr; }
  .quiz-side { order: -1; }
}
</style>
