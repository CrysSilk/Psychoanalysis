<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import PortraitRadar from './PortraitRadar.vue'
import PortraitMechanismOrbit from './PortraitMechanismOrbit.vue'
import PortraitWordCloud from './PortraitWordCloud.vue'

const props = defineProps({
  report: { type: Object, required: true },
  isDefault: { type: Boolean, default: false },
  hasPersonal: { type: Boolean, default: false },
  aiEnabled: { type: Boolean, default: false },
  aiNarrative: { type: Object, default: null },
  aiLoading: { type: Boolean, default: false },
  aiError: { type: String, default: '' }
})

const emit = defineEmits(['open-assistant', 'use-personal', 'clear', 'request-ai'])

const confirmClear = ref(false)
const checkedActions = ref({})

const archetype = computed(() => {
  const source = props.report?.archetype || {}
  return {
    title: source.title || '探索中的星图旅人',
    tagline: source.tagline || '你正沿着自己的问题，慢慢靠近更真实的自己。',
    insights: source.insights?.length ? source.insights.slice(0, 2) : [],
    emblem: source.emblem || '✦',
    spectrumNotes: source.spectrumNotes || []
  }
})

const generatedTimeLabel = computed(() => {
  if (!props.report?.generatedAt) return ''
  return new Date(props.report.generatedAt).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
})

const cloudWords = computed(() => props.report?.overview?.cloudWords || [])

const progress = computed(() => {
  const source = props.report?.overview?.progress
  if (source) return source
  return { domains: [], litCount: 0, total: 6, percent: 0 }
})

const statItems = computed(() => {
  const overview = props.report?.overview || {}
  return [
    { label: '页面访问', value: Number(overview.totalVisits) || 0, unit: '次' },
    { label: '有效停留', value: Number(overview.totalActiveMinutes) || 0, unit: '分钟' },
    { label: '人格选择', value: Number(overview.personalitySelected) || 0, unit: '次' },
    { label: '梦境共鸣', value: Number(overview.resonatedCount) || 0, unit: '条' }
  ]
})

const actions = computed(() => props.report?.suggestions || [])

function actionKey(action, index) {
  return action.id || `action-${index}`
}

function isActionDone(action, index) {
  return Boolean(checkedActions.value[actionKey(action, index)])
}

function toggleAction(action, index) {
  const key = actionKey(action, index)
  checkedActions.value = {
    ...checkedActions.value,
    [key]: !checkedActions.value[key]
  }
}

const doneCount = computed(() =>
  actions.value.reduce((sum, action, index) => sum + (isActionDone(action, index) ? 1 : 0), 0)
)

const allDone = computed(() => actions.value.length > 0 && doneCount.value === actions.value.length)

watch(
  () => props.report?.generatedAt,
  () => {
    checkedActions.value = {}
    confirmClear.value = false
  }
)

function handleClearClick() {
  if (!confirmClear.value) {
    confirmClear.value = true
    return
  }
  confirmClear.value = false
  emit('clear')
}

function cancelClear() {
  confirmClear.value = false
}
</script>

<template>
  <article class="portrait-report" aria-label="专属探索画像报告">
    <!-- 顶部：潜意识原型 + 三元能量雷达 -->
    <header class="portrait-report-hero">
      <div class="portrait-report-hero-main">
        <p class="portrait-report-kicker">
          {{ isDefault ? '✦ GENERAL READING' : '✦ YOUR ARCHETYPE' }}
        </p>

        <div class="portrait-report-title-row">
          <span class="portrait-report-emblem" aria-hidden="true">{{ archetype.emblem }}</span>
          <div>
            <p class="portrait-report-archetype-label">
              {{ isDefault ? '通识版原型' : '潜意识原型称号' }}
            </p>
            <h2 class="portrait-report-title">{{ archetype.title }}</h2>
          </div>
        </div>

        <p class="portrait-report-tagline">{{ archetype.tagline }}</p>

        <ul v-if="archetype.insights.length" class="portrait-report-insights">
          <li v-for="(line, index) in archetype.insights" :key="index">{{ line }}</li>
        </ul>

        <ul v-if="archetype.spectrumNotes.length" class="portrait-report-spectrum-notes" aria-label="当下光谱">
          <li v-for="note in archetype.spectrumNotes" :key="note">{{ note }}</li>
        </ul>

        <div class="portrait-report-meta-row">
          <span v-if="isDefault" class="portrait-report-badge portrait-report-badge--gold">通识版推荐</span>
          <span v-else class="portrait-report-badge">{{ report.completeness?.label || '初步线索' }}</span>
          <span v-if="!isDefault" class="portrait-report-badge portrait-report-badge--soft">
            {{ report.overview?.focusLabel || '均衡探索' }}
          </span>
          <span v-if="generatedTimeLabel" class="portrait-report-time">生成于 {{ generatedTimeLabel }}</span>
        </div>

        <div class="portrait-report-actions">
          <button
            type="button"
            class="portrait-report-btn portrait-report-btn--primary"
            @click="emit('open-assistant')"
          >
            {{ isDefault ? '打开随身助手记录' : '补充或修改记录' }}
          </button>
          <button
            v-if="isDefault && hasPersonal"
            type="button"
            class="portrait-report-btn"
            @click="emit('use-personal')"
          >
            使用我的记录
          </button>
          <button
            v-if="isDefault && !hasPersonal"
            type="button"
            class="portrait-report-btn"
            @click="emit('use-personal')"
          >
            返回我的画像
          </button>
        </div>
      </div>

      <div class="portrait-report-radar-panel">
        <div class="portrait-report-panel-head">
          <span>精神结构三元能量</span>
          <small>相对分布</small>
        </div>
        <PortraitRadar :directions="report.directions || []" />
        <p class="portrait-report-panel-note">越靠近顶点，代表当下越关注该方向。</p>
      </div>
    </header>

    <section
      v-if="report.crisisFlag"
      class="portrait-report-callout portrait-report-callout--urgent"
      aria-label="支持性提示"
    >
      <span class="portrait-report-callout-mark" aria-hidden="true">✦</span>
      <div>
        <h3>先照顾当下的安全</h3>
        <p>
          你写下的内容可能意味着此刻正承受很大的痛苦。这份画像无法提供危机支持，请优先联系你信任的人、当地紧急服务或具备资质的专业人员，不要独自扛着。
        </p>
      </div>
    </section>

    <section
      v-else-if="report.supportFlag"
      class="portrait-report-callout"
      aria-label="温和提醒"
    >
      <span class="portrait-report-callout-mark" aria-hidden="true">✦</span>
      <div>
        <h3>给自己的状态留一点空间</h3>
        <p>
          你记录了情绪、睡眠或较低的能量状态。下面的内容只是理解与阅读的参考，不能替代专业支持；如果持续影响生活，考虑联系学校心理中心或具备资质的专业人士。
        </p>
      </div>
    </section>

    <!-- 潜意识意象星云 -->
    <section v-if="!isDefault || cloudWords.length" class="portrait-report-section">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">01 / IMAGERY CLOUD</p>
          <h3>潜意识意象星云</h3>
        </div>
        <p class="portrait-report-section-desc">情绪、梦境与浏览足迹交叠成的微光，越大的词越常被你点亮。</p>
      </div>

      <div class="portrait-report-cloud-layout">
        <PortraitWordCloud :words="cloudWords" />

        <aside class="portrait-report-cloud-side">
          <div v-if="!isDefault" class="portrait-report-progress-card">
            <div class="portrait-report-progress-head">
              <span>已点亮 <strong>{{ progress.litCount }}/{{ progress.total }}</strong> 个精神分析领域</span>
              <strong>{{ progress.percent }}%</strong>
            </div>
            <div class="portrait-report-progress-bar" aria-hidden="true">
              <span :style="{ width: `${progress.percent}%` }"></span>
            </div>
            <ul class="portrait-report-domain-list">
              <li v-for="domain in progress.domains" :key="domain.id" :class="{ 'is-lit': domain.lit }">
                <i aria-hidden="true">{{ domain.lit ? '✦' : '·' }}</i>{{ domain.label }}
              </li>
            </ul>
          </div>

          <div v-if="!isDefault" class="portrait-report-mini-stats">
            <div v-for="item in statItems" :key="item.label">
              <strong>{{ item.value }}<small>{{ item.unit }}</small></strong>
              <span>{{ item.label }}</span>
            </div>
          </div>

          <p v-else class="portrait-report-side-note">
            记录此刻的状态、情绪或今日意象后，这里会变成只属于你的潜意识星云。
          </p>

          <div v-if="report.overview?.todayImagery" class="portrait-report-imagery-note">
            <span class="portrait-report-imagery-glyph" aria-hidden="true">{{ report.overview.todayImagery.glyph }}</span>
            <div>
              <strong>今日意象 · {{ report.overview.todayImagery.label }}</strong>
              <p>{{ report.overview.todayImagery.phrase }}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- 核心侧写：三元方向 -->
    <section class="portrait-report-section">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">02 / INNER TENDENCY</p>
          <h3>你的内在主旋律</h3>
        </div>
        <p class="portrait-report-section-desc">本我、自我与超我不是三个标签，而是同时推着你往前走的三股力量。</p>
      </div>

      <div v-if="report.directions?.length" class="portrait-report-direction-grid">
        <article
          v-for="(direction, index) in report.directions"
          :key="direction.code"
          class="portrait-report-direction-card"
          :class="{ 'is-primary': index < 2 }"
        >
          <div class="portrait-report-direction-top">
            <span class="portrait-report-index">0{{ index + 1 }}</span>
            <span class="portrait-report-en">{{ direction.nameEn || direction.code }}</span>
          </div>
          <h4>{{ direction.name }}</h4>
          <p class="portrait-report-card-line">{{ direction.plain }}</p>

          <details class="portrait-report-disclosure">
            <summary>查看理论原典</summary>
            <div class="portrait-report-classic">
              <p v-if="direction.principle || direction.description">
                <strong>{{ direction.principle }}</strong>
                <span v-if="direction.principle && direction.description"> · </span>{{ direction.description }}
              </p>
              <p v-if="direction.reasons?.[0]" class="portrait-report-classic-reason">{{ direction.reasons[0] }}</p>
              <p v-if="direction.detail">{{ direction.detail }}</p>
              <p v-if="direction.tension"><strong>结构张力：</strong>{{ direction.tension }}</p>
              <ul v-if="direction.concepts?.length" class="portrait-report-classic-list">
                <li v-for="concept in direction.concepts" :key="concept.id">
                  <strong>{{ concept.title }}</strong>：{{ concept.description }}
                </li>
              </ul>
            </div>
          </details>
        </article>
      </div>
      <p v-else class="portrait-report-empty-note">
        暂时没有足够的人格方向线索。可以打开随身助手记录近期关注，或到人格结构页选择你更想了解的方向。
      </p>
    </section>

    <!-- 防御与加工机制星轨 -->
    <section class="portrait-report-section">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">03 / MECHANISM ORBIT</p>
          <h3>防御与加工机制星轨</h3>
        </div>
        <p class="portrait-report-section-desc">那些悄悄保护你的心理“缓冲带”，看得见，就多了一点选择。</p>
      </div>

      <PortraitMechanismOrbit v-if="report.mechanisms?.length" :mechanisms="report.mechanisms" />
      <p v-else class="portrait-report-empty-note">
        还不足以形成机制偏好。到梦境探索页筛选一种机制，或标记一条有共鸣的梦境，会让这条星轨更清晰。
      </p>
    </section>

    <!-- 共鸣人物 -->
    <section class="portrait-report-section">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">04 / THINKERS</p>
          <h3>与你同频的思想者</h3>
        </div>
        <p class="portrait-report-section-desc">选一位，顺着 ta 的问题继续往下读。</p>
      </div>

      <div v-if="report.thinkers?.length" class="portrait-report-card-grid">
        <article v-for="thinker in report.thinkers" :key="thinker.id" class="portrait-report-thinker-card">
          <div class="portrait-report-thinker-head">
            <div v-if="thinker.portrait_url" class="portrait-report-portrait">
              <img
                :src="thinker.portrait_url"
                :alt="thinker.portrait_alt || `${thinker.name}人物画像`"
                loading="lazy"
              />
            </div>
            <div v-else class="portrait-report-portrait portrait-report-portrait--fallback" aria-hidden="true">
              {{ thinker.name.slice(0, 1) }}
            </div>
            <div>
              <h4>{{ thinker.name }}</h4>
              <p class="portrait-report-card-line">{{ thinker.plain }}</p>
            </div>
          </div>

          <details class="portrait-report-disclosure">
            <summary>查看理论原典</summary>
            <div class="portrait-report-classic">
              <p><strong>{{ thinker.era }} · {{ thinker.school }}</strong></p>
              <p v-if="thinker.core_theory"><strong>核心关注：</strong>{{ thinker.core_theory }}</p>
              <p v-if="thinker.quote" class="portrait-report-classic-quote">“{{ thinker.quote }}”</p>
              <p v-if="thinker.reasons?.[0]" class="portrait-report-classic-reason">{{ thinker.reasons[0] }}</p>
              <p v-if="thinker.intro">{{ thinker.intro }}</p>
              <p v-if="thinker.reference"><strong>参考资料：</strong>{{ thinker.reference }}</p>
            </div>
          </details>
        </article>
      </div>
      <p v-else class="portrait-report-empty-note">
        暂时还没有足够的人物线索。继续浏览理论脉络或补充你关注的主题，这里会出现更贴近的思想者。
      </p>
    </section>

    <!-- 推荐书单 -->
    <section class="portrait-report-section">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">05 / READING</p>
          <h3>为你延伸的阅读</h3>
        </div>
        <p class="portrait-report-section-desc">只留 3–4 本，与你此刻的关注有关，不必一次读完。</p>
      </div>

      <div v-if="report.books?.length" class="portrait-report-book-list">
        <article v-for="book in report.books" :key="book.id" class="portrait-report-book-card">
          <div class="portrait-report-book-title-row">
            <h4>《{{ book.title }}》</h4>
            <span v-if="book.year" class="portrait-report-book-year">{{ book.year }}</span>
          </div>
          <p class="portrait-report-card-line">{{ book.plain }}</p>

          <details class="portrait-report-disclosure">
            <summary>查看书籍信息</summary>
            <div class="portrait-report-classic">
              <p v-if="book.author"><strong>作者：</strong>{{ book.author }}</p>
              <p v-if="book.reasons?.[0]" class="portrait-report-classic-reason">{{ book.reasons[0] }}</p>
              <p v-if="book.description">{{ book.description }}</p>
              <p v-if="book.original_title"><strong>原作名：</strong>{{ book.original_title }}</p>
              <p v-if="book.publisher"><strong>出版信息：</strong>{{ book.publisher }}</p>
              <div v-if="book.directions?.length" class="portrait-report-chips portrait-report-chips--classic">
                <span v-for="direction in book.directions" :key="direction.code" class="portrait-report-chip">
                  {{ direction.name }}
                </span>
              </div>
              <ul v-if="book.chapters?.length" class="portrait-report-classic-list">
                <li v-for="chapter in book.chapters" :key="chapter.id || chapter.title">
                  <strong>{{ chapter.title }}</strong>
                  <span v-if="chapter.summary">：{{ chapter.summary }}</span>
                </li>
              </ul>
              <p v-if="!book.original_title && !book.publisher && !book.chapters?.length">
                暂无更多书目信息，可前往参考资料页查看完整书单。
              </p>
            </div>
          </details>
        </article>
      </div>
      <p v-else class="portrait-report-empty-note">
        暂时没有匹配到推荐书目，可以先浏览参考资料页的完整书单。
      </p>
    </section>

    <!-- 微行动清单 -->
    <section class="portrait-report-section">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">06 / MICRO ACTIONS</p>
          <h3>今天就能做的微行动</h3>
        </div>
        <p class="portrait-report-section-desc">不必全部做到，勾选一件就很好。</p>
      </div>

      <ol class="portrait-report-actions-list">
        <li
          v-for="(action, index) in actions"
          :key="actionKey(action, index)"
          class="portrait-report-action-item"
          :class="{ 'is-done': isActionDone(action, index) }"
        >
          <label class="portrait-report-action-label">
            <input
              type="checkbox"
              class="portrait-report-action-input"
              :checked="isActionDone(action, index)"
              @change="toggleAction(action, index)"
            />
            <span class="portrait-report-action-box" aria-hidden="true">✓</span>
            <span class="portrait-report-action-copy">
              <strong>{{ action.title }}</strong>
              <span>{{ action.text }}</span>
            </span>
          </label>
        </li>
      </ol>

      <p class="portrait-report-action-progress" aria-live="polite">
        已完成 {{ doneCount }}/{{ actions.length }} 件小事
        <span v-if="allDone"> · 今天已经为自己做了几件温柔的小事 ✦</span>
      </p>
    </section>

    <!-- 可选 AI 润色 -->
    <section v-if="aiEnabled && !isDefault" class="portrait-report-section portrait-report-ai">
      <div class="portrait-report-section-head">
        <div>
          <p class="portrait-report-kicker">OPTIONAL / AI POLISH</p>
          <h3>AI 辅助润色</h3>
        </div>
        <p class="portrait-report-section-desc">
          本地匹配结果已经生成；只有你明确同意后才会向已配置的接口发送结构化摘要。
        </p>
      </div>

      <div v-if="aiNarrative" class="portrait-report-ai-result">
        <span class="portrait-report-badge portrait-report-badge--soft">AI 辅助文案 · 不改变本地匹配</span>
        <p v-if="aiNarrative.summary" class="portrait-report-book-line">{{ aiNarrative.summary }}</p>
        <ul v-if="aiNarrative.suggestions?.length" class="portrait-report-ai-list">
          <li v-for="item in aiNarrative.suggestions" :key="item">{{ item }}</li>
        </ul>
      </div>

      <p v-if="aiError" class="portrait-report-ai-error" role="alert">{{ aiError }}</p>

      <div class="portrait-report-ai-actions">
        <button
          type="button"
          class="portrait-report-btn"
          :disabled="aiLoading"
          @click="emit('request-ai')"
        >
          {{ aiLoading ? '正在润色…' : aiNarrative ? '重新生成 AI 文案' : '生成 AI 润色文案' }}
        </button>
      </div>
    </section>

    <!-- 说明：全部收进默认折叠 -->
    <section class="portrait-report-notes" aria-label="说明与声明">
      <details class="portrait-report-method">
        <summary>了解画像如何生成与隐私说明</summary>
        <div class="portrait-report-method-body">
          <div class="portrait-report-note">
            <h4>画像如何生成</h4>
            <p>
              画像在你的浏览器中使用本地词典与权重规则，将自述主题、人格选择、梦境互动与数据库中的方向、机制、人物和书单进行匹配。
              相对分布只表示站内内容的兴趣倾向，不是临床评估或人格测验。
            </p>
          </div>
          <div class="portrait-report-note">
            <h4>隐私与数据</h4>
            <p>
              你的记录保存在当前浏览器的 localStorage 中，不会写入站内数据库；在未启用或未同意 AI 润色时，记录不会发送到外部服务。
              你可以在随身助手中随时修改或清空全部记录。
            </p>
          </div>
          <div class="portrait-report-note portrait-report-note--disclaimer">
            <h4>科普声明</h4>
            <p>
              本站内容与这份画像仅用于心理学知识科普与学习交流，不构成心理诊断、治疗或医疗建议。
              如你正持续感到困扰，请向具备相应资质的专业人士或当地心理支持服务寻求帮助。
            </p>
          </div>
        </div>
      </details>
      <p class="portrait-report-disclaimer-line">仅作科普与自我探索参考，不构成心理诊断或医疗建议。</p>
    </section>

    <footer class="portrait-report-footer">
      <div class="portrait-report-footer-actions">
        <button
          type="button"
          class="portrait-report-btn portrait-report-btn--primary"
          @click="emit('open-assistant')"
        >
          打开随身助手
        </button>
        <RouterLink to="/references" class="portrait-report-btn">回看参考资料</RouterLink>
        <button
          v-if="isDefault && hasPersonal"
          type="button"
          class="portrait-report-btn"
          @click="emit('use-personal')"
        >
          使用我的记录
        </button>
      </div>

      <div v-if="!isDefault" class="portrait-report-clear">
        <template v-if="!confirmClear">
          <button type="button" class="portrait-report-clear-btn" @click="handleClearClick">
            清空我的助手记录
          </button>
        </template>
        <template v-else>
          <span>清空后将无法恢复，确定吗？</span>
          <button
            type="button"
            class="portrait-report-clear-btn portrait-report-clear-btn--danger"
            @click="handleClearClick"
          >
            确认清空
          </button>
          <button type="button" class="portrait-report-clear-btn" @click="cancelClear">取消</button>
        </template>
      </div>
    </footer>
  </article>
</template>

<style scoped>
.portrait-report {
  display: flex;
  flex-direction: column;
  gap: 30px;
  padding-bottom: 72px;
}

/* ===== 顶部杂志式主卡 ===== */
.portrait-report-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);
  gap: 26px;
  align-items: stretch;
  padding: 28px 30px;
  border: 1px solid rgba(182, 168, 255, 0.24);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 95% 4%, rgba(101, 79, 170, 0.26), transparent 50%),
    radial-gradient(ellipse at 4% 100%, rgba(58, 74, 128, 0.2), transparent 45%),
    var(--surface-card);
  box-shadow: 0 22px 56px rgba(4, 7, 16, 0.34), 0 0 40px rgba(169, 154, 244, 0.07);
  overflow: hidden;
}

.portrait-report-hero::before {
  position: absolute;
  top: -70px;
  left: 38%;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(230, 201, 148, 0.12), transparent 66%);
  content: '';
  pointer-events: none;
}

.portrait-report-hero-main {
  position: relative;
  z-index: 1;
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.portrait-report-kicker {
  margin: 0 0 12px;
  color: var(--purple-soft);
  font-size: 11px;
  letter-spacing: 0.2em;
}

.portrait-report-title-row {
  display: flex;
  align-items: flex-start;
  gap: 15px;
}

.portrait-report-emblem {
  flex-shrink: 0;
  display: inline-flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
  border: 1px solid rgba(230, 201, 148, 0.42);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(230, 201, 148, 0.2), rgba(169, 154, 244, 0.08));
  color: #f3d9a7;
  font-size: 23px;
  line-height: 1;
  text-shadow: 0 0 18px rgba(230, 201, 148, 0.55);
  box-shadow: inset 0 0 18px rgba(169, 154, 244, 0.16), 0 0 24px rgba(230, 201, 148, 0.1);
}

.portrait-report-archetype-label {
  margin: 0 0 4px;
  color: #8d94aa;
  font-size: 11.5px;
  letter-spacing: 0.08em;
}

.portrait-report-title {
  margin: 0;
  color: #f4f1fc;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(30px, 4vw, 46px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.portrait-report-tagline {
  margin: 18px 0 0;
  color: #ece7c9;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(16px, 1.8vw, 20px);
  line-height: 1.65;
}

.portrait-report-insights {
  display: grid;
  gap: 8px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.portrait-report-insights li {
  position: relative;
  padding-left: 16px;
  color: #aeb4c6;
  font-size: 13.5px;
  line-height: 1.8;
}

.portrait-report-insights li::before {
  position: absolute;
  top: 0.1em;
  left: 0;
  color: rgba(230, 201, 148, 0.72);
  content: '✦';
  font-size: 10px;
}

.portrait-report-spectrum-notes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
  margin: 15px 0 0;
  padding: 0;
  list-style: none;
}

.portrait-report-spectrum-notes li {
  padding: 4px 10px;
  border: 1px solid rgba(157, 192, 255, 0.22);
  border-radius: 999px;
  background: rgba(120, 145, 205, 0.08);
  color: #aebedf;
  font-size: 11.5px;
  line-height: 1.5;
}

.portrait-report-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
}

.portrait-report-badge {
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  padding: 0 11px;
  border: 1px solid rgba(182, 168, 255, 0.36);
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.14);
  color: #d9d2fb;
  font-size: 11.5px;
  line-height: 1.3;
}

.portrait-report-badge--soft {
  border-color: var(--line);
  background: rgba(16, 21, 36, 0.6);
  color: #9da3b5;
}

.portrait-report-badge--gold {
  border-color: rgba(230, 201, 148, 0.4);
  background: rgba(230, 201, 148, 0.12);
  color: #efd8aa;
}

.portrait-report-time {
  color: #7f869b;
  font-size: 11.5px;
}

.portrait-report-actions,
.portrait-report-footer-actions,
.portrait-report-ai-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.portrait-report-actions {
  margin-top: 18px;
}

.portrait-report-btn {
  display: inline-flex;
  min-height: 38px;
  align-items: center;
  justify-content: center;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(22, 27, 45, 0.72);
  color: #c9c4df;
  font-size: 12.5px;
  line-height: 1.3;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s, transform 0.2s;
}

.portrait-report-btn:hover:not(:disabled) {
  border-color: var(--line-strong);
  background: rgba(169, 154, 244, 0.14);
  color: #f0eef8;
  transform: translateY(-1px);
}

.portrait-report-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.portrait-report-btn--primary {
  border-color: rgba(196, 184, 255, 0.5);
  background: linear-gradient(135deg, #a797f2, #8e7de0);
  color: #100f18;
  font-weight: 600;
}

.portrait-report-btn--primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #bab0ff, #a392ef);
  color: #100f18;
}

.portrait-report-radar-panel {
  position: relative;
  z-index: 1;
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 18px 16px 16px;
  border: 1px solid rgba(209, 199, 255, 0.13);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 50% 42%, rgba(90, 74, 154, 0.16), transparent 68%),
    rgba(8, 12, 25, 0.5);
}

.portrait-report-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 2px;
}

.portrait-report-panel-head span {
  color: #ded8f6;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.portrait-report-panel-head small {
  color: #7e859c;
  font-size: 11px;
}

.portrait-report-panel-note {
  margin: auto 0 0;
  padding-top: 8px;
  color: #80879c;
  font-size: 11.5px;
  line-height: 1.7;
  text-align: center;
}

/* ===== 支持性提示 ===== */
.portrait-report-callout {
  display: flex;
  gap: 14px;
  padding: 18px 22px;
  border: 1px solid rgba(230, 201, 148, 0.28);
  border-left: 2px solid rgba(230, 201, 148, 0.7);
  border-radius: var(--radius-md);
  background: rgba(66, 51, 28, 0.18);
}

.portrait-report-callout--urgent {
  border-color: rgba(232, 143, 143, 0.34);
  border-left-color: rgba(232, 143, 143, 0.82);
  background: rgba(86, 33, 41, 0.24);
}

.portrait-report-callout-mark {
  flex-shrink: 0;
  color: var(--gold-soft);
  font-size: 18px;
}

.portrait-report-callout h3 {
  margin: 0 0 6px;
  color: #f0eef8;
  font-size: 15px;
  font-weight: 500;
}

.portrait-report-callout p {
  margin: 0;
  color: #b7b0b4;
  font-size: 13px;
  line-height: 1.8;
}

/* ===== 通用区块 ===== */
.portrait-report-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.portrait-report-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

.portrait-report-section-head h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(22px, 2.6vw, 29px);
  font-weight: 400;
  line-height: 1.3;
}

.portrait-report-section-desc {
  max-width: 350px;
  margin: 0;
  color: #858ca1;
  font-size: 12.5px;
  line-height: 1.7;
  text-align: right;
}

/* ===== 词云区 ===== */
.portrait-report-cloud-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(250px, 0.75fr);
  gap: 16px;
  align-items: stretch;
}

.portrait-report-cloud-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.portrait-report-progress-card {
  padding: 16px 17px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.66);
}

.portrait-report-progress-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  color: #a9afc2;
  font-size: 12px;
}

.portrait-report-progress-head strong {
  color: #f0eef8;
  font-weight: 500;
}

.portrait-report-progress-bar {
  height: 6px;
  margin: 10px 0 12px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.12);
}

.portrait-report-progress-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #8f7ce8, #e6c994);
  box-shadow: 0 0 12px rgba(169, 154, 244, 0.35);
  transition: width 0.6s ease;
}

.portrait-report-domain-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.portrait-report-domain-list li {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #6f768b;
  font-size: 11.5px;
}

.portrait-report-domain-list li i {
  font-style: normal;
  font-size: 9px;
}

.portrait-report-domain-list li.is-lit {
  color: #c6bcef;
}

.portrait-report-domain-list li.is-lit i {
  color: var(--gold-soft);
}

.portrait-report-mini-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.portrait-report-mini-stats > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 13px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.58);
}

.portrait-report-mini-stats strong {
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 21px;
  font-weight: 400;
  line-height: 1.2;
}

.portrait-report-mini-stats small {
  margin-left: 3px;
  color: #8c92a5;
  font-family: 'DM Sans', Arial, 'Microsoft YaHei', sans-serif;
  font-size: 10.5px;
}

.portrait-report-mini-stats span {
  color: #7f869b;
  font-size: 11px;
}

.portrait-report-side-note {
  margin: 0;
  padding: 16px 17px;
  border: 1px dashed rgba(182, 168, 255, 0.22);
  border-radius: var(--radius-md);
  color: #8c92a5;
  font-size: 12.5px;
  line-height: 1.75;
}

.portrait-report-imagery-note {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 14px;
  border: 1px solid rgba(230, 201, 148, 0.22);
  border-radius: var(--radius-md);
  background: rgba(58, 47, 32, 0.22);
}

.portrait-report-imagery-glyph {
  flex-shrink: 0;
  display: inline-flex;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(230, 201, 148, 0.35);
  border-radius: 50%;
  color: #f2d7a4;
  font-size: 17px;
}

.portrait-report-imagery-note strong {
  color: #efd8aa;
  font-size: 12px;
  font-weight: 500;
}

.portrait-report-imagery-note p {
  margin: 3px 0 0;
  color: #9f9c98;
  font-size: 11.5px;
  line-height: 1.55;
}

/* ===== 三元方向卡 ===== */
.portrait-report-direction-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.portrait-report-direction-card,
.portrait-report-thinker-card,
.portrait-report-book-card {
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
}

.portrait-report-direction-card {
  display: flex;
  flex-direction: column;
  padding: 19px 20px;
  opacity: 0.78;
  transition: border-color 0.25s, transform 0.25s, opacity 0.25s;
}

.portrait-report-direction-card.is-primary {
  opacity: 1;
  border-color: rgba(182, 168, 255, 0.4);
  box-shadow: 0 12px 30px rgba(4, 7, 16, 0.24), 0 0 22px rgba(169, 154, 244, 0.07);
}

.portrait-report-direction-card:hover {
  opacity: 1;
  border-color: var(--line-strong);
  transform: translateY(-2px);
}

.portrait-report-direction-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.portrait-report-index {
  color: #9e91d8;
  font-size: 11px;
  letter-spacing: 0.12em;
}

.portrait-report-en {
  color: #7f869b;
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.portrait-report-direction-card h4,
.portrait-report-thinker-card h4,
.portrait-report-book-card h4 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 21px;
  font-weight: 400;
  line-height: 1.35;
}

.portrait-report-card-line {
  margin: 7px 0 0;
  color: #b8bdcc;
  font-size: 13.5px;
  line-height: 1.7;
}

.portrait-report-reason-line {
  margin: 11px 0 0;
  padding-left: 11px;
  border-left: 2px solid rgba(230, 201, 148, 0.48);
  color: #8f96aa;
  font-size: 12px;
  line-height: 1.65;
}

/* ===== 折叠原典 ===== */
.portrait-report-disclosure {
  margin-top: 12px;
}

.portrait-report-disclosure summary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #a79fce;
  font-size: 12px;
  line-height: 1.5;
  cursor: pointer;
  list-style: none;
  transition: color 0.2s;
}

.portrait-report-disclosure summary::-webkit-details-marker {
  display: none;
}

.portrait-report-disclosure summary::before {
  color: var(--gold-soft);
  content: '＋';
  font-size: 11px;
}

.portrait-report-disclosure[open] summary::before {
  content: '－';
}

.portrait-report-disclosure summary:hover {
  color: #e4defb;
}

.portrait-report-disclosure summary:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 3px;
  border-radius: 4px;
}

.portrait-report-classic {
  margin-top: 10px;
  padding: 12px 14px;
  border-left: 2px solid rgba(182, 168, 255, 0.34);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: rgba(9, 13, 24, 0.44);
}

.portrait-report-classic p {
  margin: 0;
  color: #9298ab;
  font-size: 12px;
  line-height: 1.75;
}

.portrait-report-classic p + p {
  margin-top: 6px;
}

.portrait-report-classic strong {
  color: #b8b0df;
  font-weight: 500;
}

.portrait-report-classic-list {
  display: grid;
  gap: 5px;
  margin: 8px 0 0;
  padding-left: 16px;
  color: #8f96aa;
  font-size: 12px;
  line-height: 1.7;
}

.portrait-report-classic-reason {
  color: #b3a6d4 !important;
}

.portrait-report-classic-quote {
  padding-left: 10px;
  border-left: 2px solid rgba(230, 201, 148, 0.45);
  color: #cbb98f !important;
  font-family: 'Playfair Display', Georgia, serif;
}

.portrait-report-chips--classic {
  margin: 9px 0 4px;
}

/* ===== 人物卡 ===== */
.portrait-report-card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.portrait-report-thinker-card {
  display: flex;
  flex-direction: column;
  padding: 19px 20px;
  transition: border-color 0.25s, transform 0.25s;
}

.portrait-report-thinker-card:hover,
.portrait-report-book-card:hover {
  border-color: var(--line-strong);
  transform: translateY(-2px);
}

.portrait-report-thinker-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 13px;
}

.portrait-report-portrait {
  flex-shrink: 0;
  width: 52px;
  height: 66px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #101528;
}

.portrait-report-portrait img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.portrait-report-portrait--fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--purple-soft);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
}

.portrait-report-thinker-card h4 {
  font-size: 20px;
}

.portrait-report-thinker-meta {
  margin: 4px 0 0;
  color: #868da2;
  font-size: 11.5px;
  line-height: 1.55;
}

.portrait-report-theory {
  margin: 0;
  color: #c3bbeb;
  font-size: 12.5px;
  line-height: 1.7;
}

.portrait-report-theory span {
  display: block;
  margin-bottom: 4px;
  color: #7e859c;
  font-size: 10.5px;
  letter-spacing: 0.1em;
}

.portrait-report-theory strong {
  color: #d9d2fb;
  font-weight: 500;
}

.portrait-report-quote {
  margin: 11px 0 0;
  padding-left: 11px;
  border-left: 2px solid rgba(230, 201, 148, 0.55);
  color: #d8c69f;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 13px;
  line-height: 1.7;
}

/* ===== 书单卡 ===== */
.portrait-report-book-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.portrait-report-book-card {
  display: flex;
  flex-direction: column;
  padding: 19px 20px;
  transition: border-color 0.25s, transform 0.25s;
}

.portrait-report-book-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.portrait-report-book-card h4 {
  font-size: 19px;
}

.portrait-report-book-year {
  flex-shrink: 0;
  color: #7f869b;
  font-size: 11.5px;
}

.portrait-report-book-author {
  margin: 4px 0 9px;
  color: #a79fce;
  font-size: 12px;
}

.portrait-report-book-line {
  margin: 0;
  color: #a3a9b8;
  font-size: 13px;
  line-height: 1.75;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.portrait-report-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 10px;
}

.portrait-report-chip {
  display: inline-flex;
  align-items: center;
  min-height: 23px;
  padding: 0 9px;
  border: 1px solid rgba(182, 168, 255, 0.24);
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.09);
  color: #cfc7f2;
  font-size: 11px;
}

/* ===== 微行动清单 ===== */
.portrait-report-actions-list {
  display: grid;
  gap: 11px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.portrait-report-action-item {
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.66);
  transition: border-color 0.25s, background 0.25s, opacity 0.25s;
}

.portrait-report-action-item:hover {
  border-color: var(--line-strong);
}

.portrait-report-action-item.is-done {
  border-color: rgba(150, 205, 176, 0.28);
  background: rgba(22, 40, 38, 0.34);
}

.portrait-report-action-label {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 16px 18px;
  cursor: pointer;
}

.portrait-report-action-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.portrait-report-action-box {
  flex-shrink: 0;
  display: inline-flex;
  width: 22px;
  height: 22px;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
  border: 1px solid rgba(182, 168, 255, 0.42);
  border-radius: 7px;
  background: rgba(169, 154, 244, 0.08);
  color: transparent;
  font-size: 12px;
  line-height: 1;
  transition: background 0.2s, border-color 0.2s, color 0.2s, box-shadow 0.2s;
}

.portrait-report-action-input:checked + .portrait-report-action-box {
  border-color: rgba(230, 201, 148, 0.62);
  background: linear-gradient(135deg, rgba(169, 154, 244, 0.42), rgba(230, 201, 148, 0.32));
  color: #fff4dc;
  box-shadow: 0 0 14px rgba(169, 154, 244, 0.25);
}

.portrait-report-action-input:focus-visible + .portrait-report-action-box {
  outline: 2px solid rgba(182, 168, 255, 0.78);
  outline-offset: 3px;
}

.portrait-report-action-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.portrait-report-action-copy strong {
  color: #ece8fb;
  font-size: 14px;
  font-weight: 500;
}

.portrait-report-action-copy span {
  color: #9da3b5;
  font-size: 13px;
  line-height: 1.75;
}

.portrait-report-action-item.is-done .portrait-report-action-copy strong {
  color: #a9c9bb;
}

.portrait-report-action-item.is-done .portrait-report-action-copy span {
  color: #7f938d;
}

.portrait-report-action-progress {
  margin: 0;
  color: #858ca1;
  font-size: 12px;
  line-height: 1.7;
}

.portrait-report-action-progress span {
  color: #e8d4aa;
}

.portrait-report-empty-note {
  margin: 0;
  padding: 18px 20px;
  border: 1px dashed rgba(182, 168, 255, 0.24);
  border-radius: var(--radius-md);
  color: #8c92a5;
  font-size: 13px;
  line-height: 1.8;
}

/* ===== AI / 说明 / 页脚 ===== */
.portrait-report-ai {
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: rgba(14, 18, 34, 0.5);
}

.portrait-report-ai-result {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.portrait-report-ai-list {
  display: grid;
  gap: 5px;
  margin: 0;
  padding-left: 17px;
  color: #8e95aa;
  font-size: 12px;
  line-height: 1.65;
}

.portrait-report-ai-error {
  margin: 0;
  color: #e6b3b3;
  font-size: 12.5px;
  line-height: 1.7;
}

.portrait-report-notes {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 18px;
  border: 1px solid var(--line);
  border-left: 2px solid rgba(182, 168, 255, 0.5);
  border-radius: var(--radius-md);
  background: var(--surface-glass);
}

.portrait-report-method summary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #c6bcef;
  font-size: 12.5px;
  line-height: 1.5;
  cursor: pointer;
  list-style: none;
}

.portrait-report-method summary::-webkit-details-marker {
  display: none;
}

.portrait-report-method summary::before {
  color: var(--gold-soft);
  content: '＋';
  font-size: 11px;
}

.portrait-report-method[open] summary::before {
  content: '－';
}

.portrait-report-method summary:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 3px;
  border-radius: 4px;
}

.portrait-report-method-body {
  display: grid;
  gap: 12px;
  margin-top: 13px;
  padding-top: 13px;
  border-top: 1px solid rgba(209, 199, 255, 0.1);
}

.portrait-report-disclaimer-line {
  margin: 0;
  color: #7f879c;
  font-size: 11.5px;
  line-height: 1.6;
}

.portrait-report-note h4 {
  margin: 0 0 5px;
  color: #c6bcef;
  font-size: 12.5px;
  font-weight: 500;
}

.portrait-report-note p {
  margin: 0;
  color: #8c92a5;
  font-size: 12.5px;
  line-height: 1.8;
}

.portrait-report-note--disclaimer {
  padding-top: 12px;
  border-top: 1px solid rgba(209, 199, 255, 0.1);
}

.portrait-report-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 4px;
}

.portrait-report-clear {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: #9a8f99;
  font-size: 12px;
}

.portrait-report-clear-btn {
  min-height: 32px;
  padding: 0 11px;
  border: 1px solid rgba(226, 157, 157, 0.22);
  border-radius: var(--radius-sm);
  background: transparent;
  color: #c89c9c;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.portrait-report-clear-btn:hover {
  border-color: rgba(226, 157, 157, 0.45);
  background: rgba(226, 157, 157, 0.1);
}

.portrait-report-clear-btn--danger {
  border-color: rgba(236, 132, 132, 0.6);
  background: rgba(196, 82, 82, 0.2);
  color: #ffdada;
}

.portrait-report button:focus-visible,
.portrait-report a:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 2px;
}

@media (max-width: 960px) {
  .portrait-report-hero {
    grid-template-columns: 1fr;
  }

  .portrait-report-radar-panel {
    max-width: none;
  }

  .portrait-report-cloud-layout {
    grid-template-columns: 1fr;
  }

  .portrait-report-cloud-side {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .portrait-report-imagery-note {
    grid-column: 1 / -1;
  }

  .portrait-report-direction-grid,
  .portrait-report-card-grid {
    grid-template-columns: 1fr;
  }

  .portrait-report-section-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }

  .portrait-report-section-desc {
    max-width: none;
    text-align: left;
  }
}

@media (max-width: 640px) {
  .portrait-report {
    gap: 24px;
  }

  .portrait-report-hero {
    padding: 22px 18px;
  }

  .portrait-report-title-row {
    gap: 11px;
  }

  .portrait-report-emblem {
    width: 40px;
    height: 40px;
    font-size: 19px;
  }

  .portrait-report-cloud-side {
    grid-template-columns: 1fr;
  }

  .portrait-report-book-list {
    grid-template-columns: 1fr;
  }

  .portrait-report-action-label {
    padding: 14px 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portrait-report-btn,
  .portrait-report-direction-card,
  .portrait-report-thinker-card,
  .portrait-report-book-card,
  .portrait-report-clear-btn,
  .portrait-report-action-box,
  .portrait-report-progress-bar span {
    transition: none;
  }
}
</style>
