<script setup>
import { computed, nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAssistantStore } from '../stores/useAssistantStore'
import {
  CONCERN_OPTIONS,
  STATE_OPTIONS,
  DREAM_EMOTION_OPTIONS,
  FOCUS_OPTIONS,
  IMAGERY_CARDS
} from '../data/assistantLexicon'
import { isAssistantAiEnabled } from '../services/assistantAi'
import {
  buildLiveTendencyPreview,
  computeExplorationProgress
} from '../utils/assistantReport'
import ImageryDrawModal from './ImageryDrawModal.vue'

const store = useAssistantStore()
const drawModalOpen = ref(false)
const drawTargetId = ref('')
const activeTab = ref('record')
const confirmClear = ref(false)
const activeCustomField = ref('')
const customTagInput = ref('')
const customTagError = ref('')
const customInputRef = ref(null)

const ROUTE_LABELS = {
  '/': '首页',
  '/guide': '基础概念',
  '/theories': '理论脉络',
  '/personality': '人格结构',
  '/dreams': '梦境探索',
  '/references': '参考资料',
  '/portrait': '探索画像'
}

const savedTimeLabel = computed(() => {
  if (!store.lastSavedAt) return ''
  return new Date(store.lastSavedAt).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
})

const livePreview = computed(() => buildLiveTendencyPreview(store.profile))
const progress = computed(() => computeExplorationProgress(store.profile))

const intuitionLabel = computed(() => {
  const value = Number(store.profile.explicit.spectrum?.reasonIntuition) || 50
  if (value >= 65) return '偏感性直觉'
  if (value <= 35) return '偏理性分析'
  return '理性与感性平衡'
})

const energyLabel = computed(() => {
  const value = Number(store.profile.explicit.spectrum?.energy) || 50
  if (value >= 65) return '能量较充足'
  if (value <= 35) return '需要充电'
  return '能量水位平稳'
})

const todayImageryCard = computed(
  () => IMAGERY_CARDS.find((card) => card.id === store.profile.explicit.todayImagery) || null
)

const drawTargetCard = computed(
  () => IMAGERY_CARDS.find((card) => card.id === drawTargetId.value) || null
)

const customPlaceholder = computed(() =>
  activeCustomField.value === 'customConcerns'
    ? '例如：论文开题、搬家适应'
    : '例如：周日焦虑、不想社交'
)

const footprint = computed(() => {
  const implicit = store.profile.implicit
  const counts = implicit.personality.counts
  const personalityTotal = counts.id + counts.ego + counts.superego
  const routes = Object.entries(implicit.routes)
    .map(([path, stat]) => ({
      path,
      label: ROUTE_LABELS[path] || path,
      visits: Number(stat.visits) || 0,
      activeMinutes: Math.round((Number(stat.activeMs) || 0) / 6000) / 10
    }))
    .filter((item) => item.visits > 0 || item.activeMinutes > 0)

  const totalVisits = routes.reduce((sum, item) => sum + item.visits, 0)
  const totalMinutes = Math.round(routes.reduce((sum, item) => sum + item.activeMinutes, 0) * 10) / 10
  const dreamFilters = Object.entries(implicit.dreams.filters)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `${name} ×${count}`)
  const thinkerViews = Object.values(implicit.thinkers).reduce((sum, count) => sum + count, 0)
  const bookOpens = Object.values(implicit.references.expanded).reduce((sum, count) => sum + count, 0)

  return {
    personalitySummary: personalityTotal
      ? `本我 ${counts.id} · 自我 ${counts.ego} · 超我 ${counts.superego}`
      : '尚未在人格结构页选择方向',
    routes,
    totalVisits,
    totalMinutes,
    dreamFilters,
    dreamSearchCount: implicit.dreams.searches.length,
    resonatedCount: implicit.dreams.resonated.length,
    thinkerViews,
    bookOpens,
    bookSearchCount: implicit.references.searches.length,
    guideVideoPlayed: implicit.guide.videoPlayed
  }
})

function onTextInput(field, event) {
  store.setExplicitText(field, event.target.value)
}

function openCustomInput(field) {
  activeCustomField.value = field
  customTagInput.value = ''
  customTagError.value = ''
  nextTick(() => customInputRef.value?.focus())
}

function closeCustomInput() {
  activeCustomField.value = ''
  customTagInput.value = ''
  customTagError.value = ''
}

function submitCustomTag() {
  const field = activeCustomField.value
  if (!field) return
  const result = store.addCustomTag(field, customTagInput.value)
  if (result.ok) {
    customTagInput.value = ''
    customTagError.value = ''
    nextTick(() => customInputRef.value?.focus())
    return
  }
  const messages = {
    empty: '先写下一个词再添加',
    duplicate: '这个标签已经存在了',
    limit: '每类最多添加 8 个自定义标签',
    invalid: '暂时无法添加，请稍后再试'
  }
  customTagError.value = messages[result.reason] || messages.invalid
}

function onSpectrumInput(key, event) {
  store.setSpectrum(key, Number(event.target.value))
}

function pickImageryCard(excludeId = '') {
  const pool = IMAGERY_CARDS.filter((card) => card.id !== excludeId)
  const candidates = pool.length ? pool : IMAGERY_CARDS
  return candidates[Math.floor(Math.random() * candidates.length)]
}

function openDrawModal() {
  const picked = pickImageryCard(store.profile.explicit.todayImagery)
  if (!picked) return
  drawTargetId.value = picked.id
  drawModalOpen.value = true
}

function rerollImagery() {
  const picked = pickImageryCard(drawTargetId.value)
  if (picked) drawTargetId.value = picked.id
}

function closeDrawModal() {
  drawModalOpen.value = false
}

function acceptImagery(card) {
  if (!card) return
  const saved = store.setTodayImagery(card.id)
  if (!saved) return
  drawModalOpen.value = false
}

function handleClear() {
  if (!confirmClear.value) {
    confirmClear.value = true
    return
  }
  store.clearAll()
  confirmClear.value = false
  closeCustomInput()
}

function cancelClear() {
  confirmClear.value = false
}

function previewWidth(score) {
  const value = Math.max(0, Math.min(1, Number(score) || 0))
  return value > 0 ? `${Math.max(8, Math.round(value * 100))}%` : '0%'
}
</script>

<template>
  <div class="assistant-panel">
    <div class="assistant-tabs" role="tablist" aria-label="随身助手功能">
      <button
        type="button"
        role="tab"
        class="assistant-tab"
        :class="{ active: activeTab === 'record' }"
        :aria-selected="activeTab === 'record'"
        @click="activeTab = 'record'"
      >
        记录此刻
      </button>
      <button
        type="button"
        role="tab"
        class="assistant-tab"
        :class="{ active: activeTab === 'footprint' }"
        :aria-selected="activeTab === 'footprint'"
        @click="activeTab = 'footprint'; confirmClear = false; closeCustomInput()"
      >
        我的足迹
      </button>
    </div>

    <div v-if="activeTab === 'record'" class="assistant-pane" role="tabpanel" aria-label="记录此刻">
      <p class="assistant-privacy-note">
        以下记录只保存在当前浏览器，不会上传服务器，也不用于任何诊断或评估。可以只填写你愿意分享的部分。
      </p>

      <div class="assistant-live-preview" aria-live="polite">
        <div class="assistant-live-head">
          <span>实时倾向速览</span>
          <small>{{ livePreview.hasSignal ? '随记录即时变化' : '勾选后这里会亮起来' }}</small>
        </div>
        <div class="assistant-live-bars">
          <div v-for="item in livePreview.directions" :key="item.code" class="assistant-live-row">
            <span>{{ item.name }}</span>
            <div class="assistant-live-track" aria-hidden="true">
              <i :style="{ width: previewWidth(item.score) }"></i>
            </div>
          </div>
        </div>
        <div v-if="livePreview.topThemeLabel || livePreview.topMechanismName" class="assistant-live-tags">
          <span v-if="livePreview.topThemeLabel">关注：{{ livePreview.topThemeLabel }}</span>
          <span v-if="livePreview.topMechanismName">机制：{{ livePreview.topMechanismName }}</span>
        </div>
      </div>

      <fieldset class="assistant-fieldset">
        <legend>近期关注的主题 <span>可多选 · 可自定义</span></legend>
        <div class="assistant-chip-list">
          <button
            v-for="option in CONCERN_OPTIONS"
            :key="option.id"
            type="button"
            class="assistant-chip"
            :class="{ active: store.profile.explicit.concerns.includes(option.id) }"
            :aria-pressed="store.profile.explicit.concerns.includes(option.id)"
            @click="store.toggleExplicitOption('concerns', option.id)"
          >
            {{ option.label }}
          </button>

          <span
            v-for="tag in store.profile.explicit.customConcerns"
            :key="`concern-${tag}`"
            class="assistant-chip assistant-chip--custom"
          >
            <span>{{ tag }}</span>
            <button
              type="button"
              class="assistant-chip-remove"
              :aria-label="`删除自定义关注标签 ${tag}`"
              @click="store.removeCustomTag('customConcerns', tag)"
            >
              ×
            </button>
          </span>

          <button
            v-if="activeCustomField !== 'customConcerns'"
            type="button"
            class="assistant-chip-add"
            @click="openCustomInput('customConcerns')"
          >
            ＋ 自定义
          </button>
        </div>

        <form
          v-if="activeCustomField === 'customConcerns'"
          class="assistant-custom-form"
          @submit.prevent="submitCustomTag"
        >
          <input
            ref="customInputRef"
            v-model="customTagInput"
            type="text"
            class="assistant-custom-input"
            maxlength="14"
            placeholder="输入你的专属关注标签"
            aria-label="自定义关注标签"
          />
          <button type="submit" class="assistant-custom-save">添加</button>
          <button type="button" class="assistant-custom-cancel" @click="closeCustomInput">取消</button>
          <p v-if="customTagError" class="assistant-custom-error" role="alert">{{ customTagError }}</p>
        </form>
      </fieldset>

      <fieldset class="assistant-fieldset">
        <legend>近期状态 <span>可多选 · 可自定义</span></legend>
        <div class="assistant-chip-list">
          <button
            v-for="option in STATE_OPTIONS"
            :key="option.id"
            type="button"
            class="assistant-chip"
            :class="{ active: store.profile.explicit.states.includes(option.id) }"
            :aria-pressed="store.profile.explicit.states.includes(option.id)"
            @click="store.toggleExplicitOption('states', option.id)"
          >
            {{ option.label }}
          </button>

          <span
            v-for="tag in store.profile.explicit.customStates"
            :key="`state-${tag}`"
            class="assistant-chip assistant-chip--custom"
          >
            <span>{{ tag }}</span>
            <button
              type="button"
              class="assistant-chip-remove"
              :aria-label="`删除自定义状态标签 ${tag}`"
              @click="store.removeCustomTag('customStates', tag)"
            >
              ×
            </button>
          </span>

          <button
            v-if="activeCustomField !== 'customStates'"
            type="button"
            class="assistant-chip-add"
            @click="openCustomInput('customStates')"
          >
            ＋ 自定义
          </button>
        </div>

        <form
          v-if="activeCustomField === 'customStates'"
          class="assistant-custom-form"
          @submit.prevent="submitCustomTag"
        >
          <input
            ref="customInputRef"
            v-model="customTagInput"
            type="text"
            class="assistant-custom-input"
            maxlength="14"
            :placeholder="customPlaceholder"
            aria-label="自定义状态标签"
          />
          <button type="submit" class="assistant-custom-save">添加</button>
          <button type="button" class="assistant-custom-cancel" @click="closeCustomInput">取消</button>
          <p v-if="customTagError" class="assistant-custom-error" role="alert">{{ customTagError }}</p>
        </form>
      </fieldset>

      <div class="assistant-field">
        <label class="assistant-field-label" for="assistant-self-text">
          用一句话描述此刻的自己
          <span class="assistant-field-hint">选填，最多 300 字</span>
        </label>
        <textarea
          id="assistant-self-text"
          class="assistant-textarea"
          rows="3"
          maxlength="300"
          placeholder="例如：最近在准备考试，有点焦虑，也在想以后究竟想做什么……"
          :value="store.profile.explicit.selfText"
          @input="onTextInput('selfText', $event)"
        ></textarea>
        <p class="assistant-counter">{{ store.profile.explicit.selfText.length }} / 300</p>
      </div>

      <div class="assistant-field">
        <label class="assistant-field-label" for="assistant-dream-text">
          记下一段近期梦境
          <span class="assistant-field-hint">选填，最多 300 字</span>
        </label>
        <textarea
          id="assistant-dream-text"
          class="assistant-textarea"
          rows="3"
          maxlength="300"
          placeholder="例如：梦见自己在很高的地方往下掉，惊醒时心跳很快……"
          :value="store.profile.explicit.dreamText"
          @input="onTextInput('dreamText', $event)"
        ></textarea>
        <p class="assistant-counter">{{ store.profile.explicit.dreamText.length }} / 300</p>
      </div>

      <fieldset class="assistant-fieldset">
        <legend>梦境带来的感受 <span>可多选</span></legend>
        <div class="assistant-chip-list">
          <button
            v-for="option in DREAM_EMOTION_OPTIONS"
            :key="option.id"
            type="button"
            class="assistant-chip"
            :class="{ active: store.profile.explicit.dreamEmotions.includes(option.id) }"
            :aria-pressed="store.profile.explicit.dreamEmotions.includes(option.id)"
            @click="store.toggleExplicitOption('dreamEmotions', option.id)"
          >
            {{ option.label }}
          </button>
        </div>
      </fieldset>

      <section class="assistant-spectrum" aria-label="当下光谱">
        <div class="assistant-spectrum-head">
          <span>当下光谱</span>
          <small>拖动滑块，不用组织语言</small>
        </div>

        <div class="assistant-slider">
          <div class="assistant-slider-head">
            <label for="assistant-intuition">此刻的你更接近</label>
            <span>{{ intuitionLabel }}</span>
          </div>
          <input
            id="assistant-intuition"
            class="assistant-range"
            type="range"
            min="0"
            max="100"
            step="5"
            :value="store.profile.explicit.spectrum.reasonIntuition"
            aria-valuetext="理性分析到感性直觉的倾向"
            @input="onSpectrumInput('reasonIntuition', $event)"
          />
          <div class="assistant-slider-ends">
            <span>理性分析</span>
            <span>感性直觉</span>
          </div>
        </div>

        <div class="assistant-slider">
          <div class="assistant-slider-head">
            <label for="assistant-energy">此刻的能量水位</label>
            <span>{{ energyLabel }}</span>
          </div>
          <input
            id="assistant-energy"
            class="assistant-range"
            type="range"
            min="0"
            max="100"
            step="5"
            :value="store.profile.explicit.spectrum.energy"
            aria-valuetext="从想休息到想行动的能量水位"
            @input="onSpectrumInput('energy', $event)"
          />
          <div class="assistant-slider-ends">
            <span>想休息</span>
            <span>想行动</span>
          </div>
        </div>

        <div class="assistant-imagery">
          <div class="assistant-imagery-head">
            <span>今日意象抽卡</span>
            <small>不想打字时，抽一张送给此刻的自己</small>
          </div>

          <div v-if="todayImageryCard" class="assistant-imagery-selected">
            <div class="assistant-imagery-thumb">
              <img
                :src="todayImageryCard.art"
                :alt="`${todayImageryCard.label} · ${todayImageryCard.subtitle} 意象卡面`"
                loading="lazy"
              />
            </div>
            <div class="assistant-imagery-copy">
              <strong>
                {{ todayImageryCard.label }}
                <small>{{ todayImageryCard.subtitle }}</small>
              </strong>
              <p>{{ todayImageryCard.phrase }}</p>
            </div>
          </div>
          <div class="assistant-imagery-buttons">
            <button type="button" class="assistant-imagery-draw" @click="openDrawModal">
              <span aria-hidden="true">✦</span>
              {{ todayImageryCard ? '再抽一张' : '抽取今日意象' }}
            </button>
            <button
              v-if="todayImageryCard"
              type="button"
              class="assistant-imagery-clear"
              @click="store.setTodayImagery('')"
            >
              收起
            </button>
          </div>
        </div>
      </section>

      <fieldset class="assistant-fieldset">
        <legend>你希望画像更偏向 <span>单选</span></legend>
        <div class="assistant-segment-list">
          <button
            v-for="option in FOCUS_OPTIONS"
            :key="option.id"
            type="button"
            class="assistant-segment"
            :class="{ active: store.profile.explicit.focus === option.id }"
            :aria-pressed="store.profile.explicit.focus === option.id"
            @click="store.setFocus(option.id)"
          >
            {{ option.label }}
          </button>
        </div>
      </fieldset>

      <p class="assistant-form-tip">
        请勿填写姓名、联系方式等可识别个人信息。如果近期持续感到困扰，建议联系可信赖的人或具备资质的专业人士。
      </p>
    </div>

    <div v-else class="assistant-pane" role="tabpanel" aria-label="我的足迹">
      <div class="assistant-progress-card">
        <div class="assistant-progress-head">
          <span>探索进度</span>
          <strong>已点亮 {{ progress.litCount }}/{{ progress.total }} 个精神分析领域</strong>
        </div>
        <div class="assistant-progress-bar" aria-hidden="true">
          <span :style="{ width: `${progress.percent}%` }"></span>
        </div>
        <ul class="assistant-domain-grid">
          <li v-for="domain in progress.domains" :key="domain.id" :class="{ lit: domain.lit }">
            <i aria-hidden="true">{{ domain.lit ? '✦' : '·' }}</i>{{ domain.label }}
          </li>
        </ul>
      </div>

      <div class="assistant-stats">
        <div class="assistant-stat">
          <strong>{{ footprint.totalVisits }}</strong>
          <span>页面访问</span>
        </div>
        <div class="assistant-stat">
          <strong>{{ footprint.totalMinutes }}</strong>
          <span>有效停留 / 分钟</span>
        </div>
        <div class="assistant-stat">
          <strong>{{ store.recordCount }}</strong>
          <span>探索记录</span>
        </div>
      </div>

      <dl class="assistant-footprint-list">
        <div class="assistant-footprint-row">
          <dt>人格选择</dt>
          <dd>{{ footprint.personalitySummary }}</dd>
        </div>
        <div class="assistant-footprint-row">
          <dt>理论人物</dt>
          <dd>{{ footprint.thinkerViews ? `查看过 ${footprint.thinkerViews} 次人物卡片` : '尚未查看人物卡片' }}</dd>
        </div>
        <div class="assistant-footprint-row">
          <dt>梦境互动</dt>
          <dd>
            {{
              footprint.dreamFilters.length || footprint.dreamSearchCount || footprint.resonatedCount
                ? `筛选 ${footprint.dreamFilters.join('、') || '暂无'}；搜索 ${footprint.dreamSearchCount} 次；共鸣 ${footprint.resonatedCount} 条`
                : '尚未筛选或标记共鸣梦境'
            }}
          </dd>
        </div>
        <div class="assistant-footprint-row">
          <dt>参考资料</dt>
          <dd>{{ footprint.bookOpens || footprint.bookSearchCount ? `展开书籍 ${footprint.bookOpens} 次，搜索 ${footprint.bookSearchCount} 次` : '尚未展开书籍或搜索' }}</dd>
        </div>
        <div class="assistant-footprint-row">
          <dt>基础概念视频</dt>
          <dd>{{ footprint.guideVideoPlayed ? '已播放科普视频' : '尚未播放' }}</dd>
        </div>
        <div v-if="footprint.routes.length" class="assistant-footprint-row">
          <dt>最近浏览</dt>
          <dd>{{ footprint.routes.slice(-4).map((item) => `${item.label} ${item.visits} 次`).join(' · ') }}</dd>
        </div>
      </dl>

      <div class="assistant-settings">
        <label class="assistant-setting-row">
          <input
            type="checkbox"
            :checked="store.profile.settings.trackingEnabled"
            @change="store.setSetting('trackingEnabled', $event.target.checked)"
          />
          <span>
            <strong>允许在本机记录浏览偏好</strong>
            <small>关闭后不再记录页面停留、筛选与点击行为，已有记录不会自动删除。</small>
          </span>
        </label>

        <template v-if="isAssistantAiEnabled">
          <label class="assistant-setting-row">
            <input
              type="checkbox"
              :checked="store.profile.settings.aiConsent"
              @change="store.setSetting('aiConsent', $event.target.checked)"
            />
            <span>
              <strong>允许发送结构化画像摘要以润色文案</strong>
              <small>默认只发送关注主题与推荐条目名称，不发送原始自述；AI 不会改变本地匹配结果。</small>
            </span>
          </label>
          <label v-if="store.profile.settings.aiConsent" class="assistant-setting-row assistant-setting-row--nested">
            <input
              type="checkbox"
              :checked="store.profile.settings.aiIncludeRawText"
              @change="store.setSetting('aiIncludeRawText', $event.target.checked)"
            />
            <span>
              <strong>同时附带我的自述与梦境片段</strong>
              <small>仅在明确同意后附带，内容可能包含你填写的文字。</small>
            </span>
          </label>
        </template>
        <p v-else class="assistant-ai-note">当前完全使用本地规则生成画像，未启用外部 AI 服务。</p>
      </div>

      <div class="assistant-clear-box">
        <p>清空后将删除本机浏览器中保存的全部助手记录，无法恢复。</p>
        <div class="assistant-clear-actions">
          <button
            v-if="!confirmClear"
            type="button"
            class="assistant-clear-btn"
            @click="handleClear"
          >
            清空全部记录
          </button>
          <template v-else>
            <button type="button" class="assistant-clear-btn assistant-clear-btn--danger" @click="handleClear">
              确认清空
            </button>
            <button type="button" class="assistant-clear-btn" @click="cancelClear">取消</button>
          </template>
        </div>
      </div>
    </div>

    <footer class="assistant-panel-footer">
      <RouterLink to="/portrait" class="assistant-primary-link" @click="store.closeDrawer()">
        生成专属探索画像 <span aria-hidden="true">↗</span>
      </RouterLink>
      <p v-if="!store.storageAvailable" class="assistant-save-state assistant-save-state--warning" role="status">
        当前浏览器无法保存本地记录，关闭页面后记录可能丢失。
      </p>
      <p v-else class="assistant-save-state" aria-live="polite">
        <span class="assistant-save-dot" aria-hidden="true"></span>
        {{ savedTimeLabel ? `已自动保存到本机 · ${savedTimeLabel}` : '填写后会自动保存到本机' }}
      </p>
    </footer>

    <ImageryDrawModal
      :open="drawModalOpen"
      :card="drawTargetCard"
      @close="closeDrawModal"
      @accept="acceptImagery"
      @reroll="rerollImagery"
    />
  </div>
</template>

<style scoped>
.assistant-panel {
  display: flex;
  min-height: 100%;
  flex-direction: column;
}

.assistant-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  margin: 0 0 18px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(9, 13, 24, 0.55);
}

.assistant-tab {
  min-height: 36px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}

.assistant-tab.active {
  background: rgba(169, 154, 244, 0.18);
  color: #f0eef8;
  box-shadow: inset 0 0 0 1px rgba(182, 168, 255, 0.26);
}

.assistant-pane {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.assistant-privacy-note,
.assistant-form-tip,
.assistant-ai-note {
  margin: 0;
  padding: 12px 14px;
  border-left: 2px solid rgba(182, 168, 255, 0.55);
  border-radius: var(--radius-sm);
  background: rgba(169, 154, 244, 0.08);
  color: #9da3b5;
  font-size: 12.5px;
  line-height: 1.75;
}

/* ===== 实时倾向 ===== */
.assistant-live-preview {
  padding: 13px 14px;
  border: 1px solid rgba(182, 168, 255, 0.2);
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 100% 0%, rgba(95, 76, 160, 0.18), transparent 62%),
    rgba(13, 17, 32, 0.7);
}

.assistant-live-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.assistant-live-head span {
  color: #ded8f6;
  font-size: 12.5px;
  font-weight: 500;
}

.assistant-live-head small {
  color: #7f869b;
  font-size: 10.5px;
}

.assistant-live-bars {
  display: grid;
  gap: 7px;
}

.assistant-live-row {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  align-items: center;
  gap: 9px;
}

.assistant-live-row > span {
  color: #a9afc2;
  font-size: 11.5px;
}

.assistant-live-track {
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.11);
}

.assistant-live-track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, rgba(143, 124, 232, 0.85), rgba(230, 201, 148, 0.9));
  box-shadow: 0 0 10px rgba(169, 154, 244, 0.25);
  transition: width 0.35s ease;
}

.assistant-live-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.assistant-live-tags span {
  padding: 3px 8px;
  border: 1px solid rgba(182, 168, 255, 0.2);
  border-radius: 999px;
  color: #aaa2d4;
  font-size: 10.5px;
}

/* ===== 表单 ===== */
.assistant-fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.assistant-fieldset legend,
.assistant-field-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  margin: 0 0 10px;
  color: #dfdcec;
  font-size: 13px;
  font-weight: 500;
}

.assistant-fieldset legend span,
.assistant-field-hint {
  color: #7f869b;
  font-size: 11.5px;
  font-weight: 400;
}

.assistant-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.assistant-chip {
  min-height: 34px;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(16, 21, 36, 0.72);
  color: #a9afbf;
  font-size: 12.5px;
  line-height: 1.3;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s, transform 0.2s;
}

.assistant-chip:hover {
  border-color: var(--line-strong);
  color: #eeeaf8;
}

.assistant-chip.active {
  border-color: rgba(182, 168, 255, 0.72);
  background: rgba(169, 154, 244, 0.2);
  color: #f4f1ff;
  box-shadow: 0 0 18px rgba(169, 154, 244, 0.12);
}

.assistant-chip--custom {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 6px 4px 12px;
  border-color: rgba(236, 168, 202, 0.42);
  background: rgba(88, 51, 82, 0.26);
  color: #f0c6df;
  cursor: default;
}

.assistant-chip-remove {
  display: inline-flex;
  width: 22px;
  height: 22px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #d9a9c3;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.assistant-chip-remove:hover {
  background: rgba(236, 168, 202, 0.18);
  color: #fff;
}

.assistant-chip-add {
  min-height: 34px;
  padding: 6px 12px;
  border: 1px dashed rgba(182, 168, 255, 0.42);
  border-radius: 999px;
  background: transparent;
  color: #b8afdf;
  font-size: 12.5px;
  line-height: 1.3;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.assistant-chip-add:hover {
  border-color: rgba(214, 205, 255, 0.72);
  background: rgba(169, 154, 244, 0.12);
  color: #f0eef8;
}

.assistant-custom-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-top: 10px;
  padding: 10px;
  border: 1px solid rgba(182, 168, 255, 0.2);
  border-radius: var(--radius-md);
  background: rgba(9, 13, 24, 0.5);
}

.assistant-custom-input {
  flex: 1 1 150px;
  min-width: 0;
  min-height: 34px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(16, 21, 36, 0.8);
  color: var(--text);
  font: inherit;
  font-size: 12.5px;
}

.assistant-custom-input::placeholder {
  color: #6f768b;
}

.assistant-custom-input:focus {
  outline: none;
  border-color: rgba(182, 168, 255, 0.72);
  box-shadow: 0 0 0 3px rgba(169, 154, 244, 0.12);
}

.assistant-custom-save,
.assistant-custom-cancel {
  min-height: 34px;
  padding: 0 11px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  cursor: pointer;
}

.assistant-custom-save {
  border: 1px solid rgba(196, 184, 255, 0.45);
  background: rgba(169, 154, 244, 0.24);
  color: #f0eef8;
}

.assistant-custom-cancel {
  border: 1px solid var(--line);
  background: transparent;
  color: #9da3b5;
}

.assistant-custom-error {
  flex-basis: 100%;
  margin: 0;
  color: #e6b3b3;
  font-size: 11.5px;
}

.assistant-field {
  display: flex;
  flex-direction: column;
}

.assistant-textarea {
  width: 100%;
  min-height: 88px;
  padding: 12px 13px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(10, 14, 26, 0.72);
  color: var(--text);
  font: inherit;
  font-size: 13px;
  line-height: 1.7;
  resize: vertical;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.assistant-textarea::placeholder {
  color: #6f768b;
}

.assistant-textarea:focus {
  outline: none;
  border-color: rgba(182, 168, 255, 0.72);
  box-shadow: 0 0 0 3px rgba(169, 154, 244, 0.12);
}

.assistant-counter {
  align-self: flex-end;
  margin: 6px 2px 0;
  color: #7f869b;
  font-size: 11px;
}

/* ===== 当下光谱 ===== */
.assistant-spectrum {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 15px 14px;
  border: 1px solid rgba(182, 168, 255, 0.16);
  border-radius: var(--radius-md);
  background: rgba(12, 16, 30, 0.52);
}

.assistant-spectrum-head,
.assistant-imagery-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.assistant-spectrum-head span,
.assistant-imagery-head span {
  color: #dfdcec;
  font-size: 13px;
  font-weight: 500;
}

.assistant-spectrum-head small,
.assistant-imagery-head small {
  color: #7f869b;
  font-size: 10.5px;
  text-align: right;
}

.assistant-slider-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 9px;
}

.assistant-slider-head label {
  color: #b7b1d7;
  font-size: 12px;
}

.assistant-slider-head span {
  color: #e8d4aa;
  font-size: 11.5px;
}

.assistant-range {
  display: block;
  width: 100%;
  height: 6px;
  margin: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(128, 152, 214, 0.62), rgba(169, 154, 244, 0.72) 52%, rgba(230, 201, 148, 0.8));
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
}

.assistant-range::-webkit-slider-thumb {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(20, 24, 42, 0.95);
  border-radius: 50%;
  background: #f3e2bd;
  box-shadow: 0 0 12px rgba(230, 201, 148, 0.55), 0 0 0 3px rgba(169, 154, 244, 0.16);
  appearance: none;
  -webkit-appearance: none;
  cursor: grab;
}

.assistant-range::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(20, 24, 42, 0.95);
  border-radius: 50%;
  background: #f3e2bd;
  box-shadow: 0 0 12px rgba(230, 201, 148, 0.55), 0 0 0 3px rgba(169, 154, 244, 0.16);
  cursor: grab;
}

.assistant-range:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 6px;
}

.assistant-slider-ends {
  display: flex;
  justify-content: space-between;
  margin-top: 7px;
  color: #7f869b;
  font-size: 10.5px;
}

/* ===== 今日意象 ===== */
.assistant-imagery {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding-top: 14px;
  border-top: 1px solid rgba(209, 199, 255, 0.1);
}

.assistant-imagery-selected {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border: 1px solid rgba(230, 201, 148, 0.32);
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 0% 0%, rgba(230, 201, 148, 0.12), transparent 56%),
    rgba(25, 24, 48, 0.68);
}

.assistant-imagery-thumb {
  flex-shrink: 0;
  width: 52px;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border: 1px solid rgba(232, 198, 120, 0.5);
  border-radius: 8px;
  background: #0d0b1a;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.36), 0 0 14px rgba(139, 109, 242, 0.24);
}

.assistant-imagery-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assistant-imagery-copy {
  min-width: 0;
  flex: 1;
}

.assistant-imagery-copy strong {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 7px;
  color: #f0e4c8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 16px;
  font-weight: 400;
}

.assistant-imagery-copy strong small {
  color: #b4a8d9;
  font-family: 'DM Sans', Arial, 'Microsoft YaHei', sans-serif;
  font-size: 10.5px;
  font-weight: 400;
  letter-spacing: 0.08em;
}

.assistant-imagery-copy p {
  margin: 4px 0 0;
  color: #9fa1b0;
  font-size: 11.5px;
  line-height: 1.55;
}

.assistant-imagery-buttons {
  display: flex;
  align-items: stretch;
  gap: 8px;
}

.assistant-imagery-draw {
  display: flex;
  flex: 1;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 12px;
  border: 1px dashed rgba(230, 201, 148, 0.4);
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, rgba(69, 55, 34, 0.3), rgba(34, 33, 64, 0.34));
  color: #efd8aa;
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.2s;
}

.assistant-imagery-draw:hover {
  border-color: rgba(230, 201, 148, 0.68);
  background: linear-gradient(135deg, rgba(86, 67, 38, 0.42), rgba(44, 40, 78, 0.44));
  transform: translateY(-1px);
}

.assistant-imagery-clear {
  flex-shrink: 0;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(16, 21, 36, 0.55);
  color: #a9a0d4;
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.assistant-imagery-clear:hover {
  border-color: var(--line-strong);
  color: #f0eef8;
}

.assistant-segment-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.assistant-segment {
  min-height: 36px;
  padding: 6px 8px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(16, 21, 36, 0.72);
  color: #a9afbf;
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.assistant-segment.active {
  border-color: rgba(182, 168, 255, 0.72);
  background: rgba(169, 154, 244, 0.18);
  color: #f0eef8;
}

/* ===== 足迹 ===== */
.assistant-progress-card {
  padding: 14px;
  border: 1px solid rgba(182, 168, 255, 0.2);
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 100% 0%, rgba(95, 76, 160, 0.16), transparent 62%),
    rgba(13, 17, 32, 0.68);
}

.assistant-progress-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.assistant-progress-head span {
  color: #858ca1;
  font-size: 11.5px;
}

.assistant-progress-head strong {
  color: #f0eef8;
  font-size: 12.5px;
  font-weight: 500;
}

.assistant-progress-bar {
  height: 6px;
  margin: 10px 0 11px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.12);
}

.assistant-progress-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #8f7ce8, #e6c994);
  box-shadow: 0 0 12px rgba(169, 154, 244, 0.35);
  transition: width 0.4s ease;
}

.assistant-domain-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.assistant-domain-grid li {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #6f768b;
  font-size: 11.5px;
}

.assistant-domain-grid li i {
  font-style: normal;
  font-size: 9px;
}

.assistant-domain-grid li.lit {
  color: #c6bcef;
}

.assistant-domain-grid li.lit i {
  color: var(--gold-soft);
}

.assistant-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.assistant-stat {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
  padding: 12px 8px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  text-align: center;
}

.assistant-stat strong {
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
  font-weight: 400;
}

.assistant-stat span {
  color: #7f869b;
  font-size: 11px;
}

.assistant-footprint-list {
  display: grid;
  gap: 0;
  margin: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.7);
}

.assistant-footprint-row {
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr);
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid rgba(209, 199, 255, 0.08);
}

.assistant-footprint-row:last-child {
  border-bottom: 0;
}

.assistant-footprint-row dt {
  color: #c6bcef;
  font-size: 12px;
}

.assistant-footprint-row dd {
  margin: 0;
  color: #9da3b5;
  font-size: 12px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.assistant-settings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.assistant-setting-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 13px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.55);
  cursor: pointer;
}

.assistant-setting-row--nested {
  margin-left: 18px;
}

.assistant-setting-row input {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  accent-color: #a99af4;
}

.assistant-setting-row span {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.assistant-setting-row strong {
  color: #dfdcec;
  font-size: 12.5px;
  font-weight: 500;
}

.assistant-setting-row small {
  color: #858ca1;
  font-size: 11.5px;
  line-height: 1.6;
}

.assistant-ai-note {
  border-left-color: rgba(138, 151, 180, 0.45);
  background: rgba(20, 25, 40, 0.45);
}

.assistant-clear-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 13px 14px;
  border: 1px solid rgba(226, 157, 157, 0.2);
  border-radius: var(--radius-md);
  background: rgba(70, 31, 39, 0.16);
}

.assistant-clear-box p {
  margin: 0;
  color: #a99fa9;
  font-size: 12px;
  line-height: 1.7;
}

.assistant-clear-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.assistant-clear-btn {
  min-height: 34px;
  padding: 0 13px;
  border: 1px solid rgba(226, 157, 157, 0.32);
  border-radius: var(--radius-sm);
  background: rgba(226, 157, 157, 0.08);
  color: #e6b3b3;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.assistant-clear-btn:hover {
  border-color: rgba(226, 157, 157, 0.55);
  background: rgba(226, 157, 157, 0.15);
}

.assistant-clear-btn--danger {
  border-color: rgba(236, 132, 132, 0.65);
  background: rgba(196, 82, 82, 0.28);
  color: #ffdada;
}

.assistant-panel-footer {
  position: sticky;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(15, 19, 33, 0.3), rgba(12, 16, 28, 0.96) 35%);
}

.assistant-primary-link {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 18px;
  border: 1px solid rgba(196, 184, 255, 0.5);
  border-radius: var(--radius-sm);
  background: linear-gradient(135deg, #a797f2, #8e7de0);
  color: #100f18;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 8px 24px rgba(157, 141, 232, 0.22);
  transition: background 0.22s, transform 0.22s, box-shadow 0.22s;
}

.assistant-primary-link:hover {
  background: linear-gradient(135deg, #bab0ff, #a392ef);
  box-shadow: 0 12px 28px rgba(169, 154, 244, 0.34);
  transform: translateY(-1px);
}

.assistant-save-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 0;
  color: #7f869b;
  font-size: 11.5px;
  line-height: 1.5;
  text-align: center;
}

.assistant-save-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8fd3b0;
  box-shadow: 0 0 8px rgba(143, 211, 176, 0.55);
}

.assistant-save-state--warning {
  color: #e6b3b3;
}

.assistant-tabs button:focus-visible,
.assistant-chip:focus-visible,
.assistant-chip-add:focus-visible,
.assistant-chip-remove:focus-visible,
.assistant-custom-save:focus-visible,
.assistant-custom-cancel:focus-visible,
.assistant-segment:focus-visible,
.assistant-clear-btn:focus-visible,
.assistant-imagery-draw:focus-visible,
.assistant-imagery-clear:focus-visible,
.assistant-primary-link:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 2px;
}

@keyframes assistant-chip-pop {
  from {
    transform: scale(0.96);
  }
  to {
    transform: scale(1);
  }
}

.assistant-chip.active {
  animation: assistant-chip-pop 0.18s ease;
}

@media (max-width: 420px) {
  .assistant-segment-list {
    grid-template-columns: 1fr;
  }

  .assistant-setting-row--nested {
    margin-left: 0;
  }

  .assistant-imagery-thumb {
    width: 46px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .assistant-chip.active,
  .assistant-live-track i,
  .assistant-progress-bar span {
    animation: none;
    transition: none;
  }

  .assistant-chip,
  .assistant-chip-add,
  .assistant-segment,
  .assistant-primary-link,
  .assistant-clear-btn,
  .assistant-tab,
  .assistant-imagery-draw,
  .assistant-imagery-clear {
    transition: none;
  }
}
</style>
