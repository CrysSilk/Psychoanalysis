<script setup>
import { computed, onMounted, ref } from 'vue'
import { fetchApi } from '../services/api'

const dreamSymbols = ref([])
const dreamMechanisms = ref([])
const loading = ref(true)
const error = ref('')
const activeFilter = ref('全部')
const searchQuery = ref('')
const appliedQuery = ref('')

// 热门梦境关键词（仿周公解梦）
const HOT_KEYWORDS = ['坠落', '蛇', '牙齿', '水', '追赶', '飞翔']
// 配图署名
const IMAGE_CREDIT = '插图：Ruya (ruya.co)，CC BY 4.0 · 部分为 AI 生成'

const filters = computed(() => [
  '全部',
  ...new Set(dreamSymbols.value.map((dream) => dream.mechanism))
])

const filteredDreams = computed(() => {
  // 先按机制筛选
  let list = activeFilter.value === '全部'
    ? dreamSymbols.value
    : dreamSymbols.value.filter((dream) => dream.mechanism === activeFilter.value)

  // 再按关键词搜索（标题 / 显性梦境 / 隐性内容 / 机制）
  const q = appliedQuery.value.trim()
  if (q) {
    list = list.filter((dream) =>
      [dream.title, dream.manifest, dream.latent, dream.mechanism]
        .some((field) => field && field.includes(q))
    )
  }
  return list
})

function runSearch() {
  appliedQuery.value = searchQuery.value
  currentPage.value = 1
}

function setHotKeyword(keyword) {
  searchQuery.value = keyword
  runSearch()
}

function clearSearch() {
  searchQuery.value = ''
  appliedQuery.value = ''
  currentPage.value = 1
}

// 分页：每页 4 条，20 条共 5 页
const PAGE_SIZE = 4
const currentPage = ref(1)
const pageCount = computed(() =>
  Math.max(1, Math.ceil(filteredDreams.value.length / PAGE_SIZE))
)
const pages = computed(() => Array.from({ length: pageCount.value }, (_, i) => i + 1))
const pagedDreams = computed(() =>
  filteredDreams.value.slice(
    (currentPage.value - 1) * PAGE_SIZE,
    currentPage.value * PAGE_SIZE
  )
)

function setFilter(filter) {
  activeFilter.value = filter
  currentPage.value = 1
}

function goPage(page) {
  if (page < 1 || page > pageCount.value) return
  currentPage.value = page
}

const CATEGORY_ORDER = ['梦的改装机制', '防御机制', '梦与解析相关概念']
const mechanismGroups = computed(() =>
  CATEGORY_ORDER.map((category) => ({
    category,
    items: dreamMechanisms.value.filter((mech) => mech.category === category)
  })).filter((group) => group.items.length)
)

onMounted(async () => {
  try {
    const data = await fetchApi('dreams')
    dreamSymbols.value = data.symbols ?? []
    dreamMechanisms.value = data.mechanisms ?? []
  } catch (requestError) {
    console.error('Failed to load dream data:', requestError)
    error.value = '梦境解析资料暂时无法加载，请稍后重试。'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section id="dream" class="dream-lab page-width">
    <!-- 流星装饰 -->
    <span class="meteor" style="--d: 1.4s; --x: 18%; --y: 6%"></span>
    <span class="meteor" style="--d: 4.6s; --x: 70%; --y: 12%"></span>

    <!-- 月亮装饰 -->
    <span class="moon" aria-hidden="true"></span>

    <div class="lab-header">
      <span class="section-tag">DREAM LAB</span>
      <h2>梦境实验室</h2>
      <p class="notice">
        以下解析仅为精神分析理论视角下的解释示例，不构成对个人心理状态的判断。
      </p>

      <div class="filter-bar" role="group" aria-label="按梦的改装机制筛选">
        <button
          v-for="filter in filters"
          :key="filter"
          type="button"
          class="filter-pill"
          :class="{ active: activeFilter === filter }"
          :aria-pressed="activeFilter === filter"
          @click="setFilter(filter)"
        >
          {{ filter }}
        </button>
      </div>

      <!-- 周公解梦式搜索框 -->
      <form class="dream-search" role="search" @submit.prevent="runSearch">
        <input
          v-model="searchQuery"
          class="search-input"
          type="search"
          placeholder="请输入梦境关键字，如：蛇、坠落、牙齿"
          aria-label="梦境关键字"
        />
        <button type="submit" class="search-btn">解梦</button>
      </form>
      <div class="hot-keywords">
        <span class="hot-label">热门解梦：</span>
        <button
          v-for="keyword in HOT_KEYWORDS"
          :key="keyword"
          type="button"
          class="hot-word"
          @click="setHotKeyword(keyword)"
        >{{ keyword }}</button>
        <button v-if="appliedQuery" type="button" class="hot-clear" @click="clearSearch">清除</button>
      </div>
      <p v-if="appliedQuery" class="search-result-note" role="status">
        “{{ appliedQuery }}” 的搜索结果：{{ filteredDreams.length }} 条
      </p>
    </div>

    <div v-if="loading" class="notice">正在加载梦境解析资料...</div>
    <div v-else-if="error" class="notice">{{ error }}</div>

    <!-- 两列网格：每行左右各一张示例卡片，向下排列 -->
    <div v-else class="dream-grid">
      <div
        v-for="dream in pagedDreams"
        :key="dream.id"
        class="result"
      >
        <div v-if="dream.image" class="result-image">
          <img :src="dream.image" :alt="`${dream.title}的梦境插画`" loading="lazy" />
        </div>
        <div class="result-head">
          <h3>{{ dream.title }}</h3>
          <span class="mechanism-tag">{{ dream.mechanism }}</span>
        </div>
        <div class="result-body">
          <p class="row">
            <span class="label">显性梦境</span>
            {{ dream.manifest }}
          </p>
          <p class="row">
            <span class="label">隐性内容</span>
            {{ dream.latent }}
          </p>
        </div>
        <p class="tip">* 隐性内容为理论视角下的解释示例，不代表确定结论。</p>
      </div>
    </div>

    <p v-if="!loading && !error && !filteredDreams.length" class="notice empty-result" role="status">
      没有找到与“{{ appliedQuery }}”相关的梦境，换个关键词试试。
    </p>

    <!-- 分页导航：仿百度分页样式（上一页 / 页码 / 下一页） -->
    <nav v-if="!loading && !error && pageCount > 1" class="pagination" aria-label="梦境解析分页">
      <button
        type="button"
        class="page-btn page-nav"
        :disabled="currentPage === 1"
        aria-label="上一页"
        @click="goPage(currentPage - 1)"
      >‹</button>
      <button
        v-for="page in pages"
        :key="page"
        type="button"
        class="page-btn"
        :class="{ active: currentPage === page }"
        :aria-current="currentPage === page ? 'page' : undefined"
        @click="goPage(page)"
      >{{ page }}</button>
      <button
        type="button"
        class="page-btn page-nav"
        :disabled="currentPage === pageCount"
        aria-label="下一页"
        @click="goPage(currentPage + 1)"
      >›</button>
    </nav>

    <!-- 梦的解析与相关心理机制：三组共 20 条 -->
    <div class="mechanisms">
      <h3 class="mech-title">梦的解析与相关心理机制</h3>
      <template v-for="group in mechanismGroups" :key="group.category">
        <h4 class="mech-group-title">{{ group.category }}</h4>
        <div class="mech-grid">
          <div
            v-for="mech in group.items"
            :key="mech.name"
            class="mech-card"
          >
            <div v-if="mech.image" class="mech-image">
              <img :src="mech.image" :alt="`${mech.name}的意象插画`" loading="lazy" />
            </div>
            <div class="mech-text">
              <h4 class="mech-name">{{ mech.name }}</h4>
              <p class="mech-proposer">{{ mech.proposer }}</p>
              <p class="mech-desc">{{ mech.desc }}</p>
            </div>
          </div>
        </div>
      </template>
    </div>

    <p class="image-credit">{{ IMAGE_CREDIT }}</p>
  </section>
</template>

<style scoped>
.dream-lab {
  position: relative;
  padding: 20px 0 90px;
  overflow-x: clip;
}

/* ===== 月亮 ===== */
.moon {
  position: absolute;
  top: 24px;
  right: 28px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fdf6e3, #d8cf9e 60%, #b9b183);
  box-shadow:
    0 0 24px rgba(253, 246, 227, 0.3),
    0 0 64px rgba(253, 246, 227, 0.14);
  pointer-events: none;
}

/* ===== 流星 ===== */
.meteor {
  position: absolute;
  top: var(--y, 10%);
  left: var(--x, 20%);
  width: 120px;
  height: 1.5px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(214, 204, 255, 0.78));
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  animation: meteor 8s linear infinite;
  animation-delay: var(--d, 0s);
}

/* 流星：短暂亮起 + 斜向划过 + 消失，循环 */
@keyframes meteor {
  0%   { opacity: 0; transform: translate(0, 0) rotate(-32deg); }
  4%   { opacity: 0.85; }
  16%  { opacity: 0; transform: translate(220px, 140px) rotate(-32deg); }
  100% { opacity: 0; transform: translate(220px, 140px) rotate(-32deg); }
}

/* 标题区 */
.lab-header {
  position: relative;
  z-index: 1;
  margin-bottom: 28px;
}

.section-tag {
  font-size: 12px;
  letter-spacing: 0.2em;
  color: var(--purple);
}

.lab-header h2 {
  margin: 10px 0 8px;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.8vw, 38px);
  font-weight: 400;
}

.notice {
  margin: 0;
  font-size: 14px;
  color: var(--muted);
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.filter-pill {
  padding: 6px 15px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(20, 25, 40, 0.6);
  color: #9da3b5;
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.filter-pill:hover {
  border-color: var(--line-strong);
  color: #ece9f8;
}

.filter-pill.active {
  border-color: rgba(182, 168, 255, 0.65);
  background: rgba(169, 154, 244, 0.16);
  color: #f0eef8;
}

/* ===== 周公解梦式搜索框 ===== */
.dream-search {
  display: flex;
  gap: 0;
  margin-top: 22px;
  max-width: 640px;
}

.search-input {
  flex: 1;
  min-width: 0;
  padding: 11px 16px;
  border: 1px solid var(--line);
  border-right: 0;
  border-radius: 10px 0 0 10px;
  background: rgba(12, 16, 30, 0.75);
  color: #ece9f8;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input::placeholder {
  color: #6c7391;
}

.search-input:focus {
  border-color: rgba(182, 168, 255, 0.7);
}

.search-btn {
  flex-shrink: 0;
  padding: 0 28px;
  border: 1px solid transparent;
  border-radius: 0 10px 10px 0;
  background: linear-gradient(135deg, #8f7ce8, #6d5bd0);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: filter 0.2s;
}

.search-btn:hover {
  filter: brightness(1.12);
}

.hot-keywords {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.hot-label {
  font-size: 12.5px;
  color: var(--purple-soft);
}

.hot-word {
  border: 0;
  background: none;
  color: #9da3b5;
  font-size: 12.5px;
  cursor: pointer;
  padding: 2px 4px;
  transition: color 0.2s;
}

.hot-word:hover {
  color: #f0eef8;
  text-decoration: underline;
}

.hot-clear {
  border: 0;
  background: none;
  color: #d98b9f;
  font-size: 12.5px;
  cursor: pointer;
  padding: 2px 4px;
}

.search-result-note,
.empty-result {
  margin-top: 14px;
  font-size: 13px;
  color: var(--muted);
}

/* ===== 两列网格：每行 2 张卡片，占满宽度，向下排列 ===== */
.dream-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

/* 示例卡片 */
.result {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--surface-card);
  backdrop-filter: blur(8px);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 0;
  transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
}

/* 卡片顶部梦境插画 */
.result-image {
  width: 100%;
  height: 180px;
  overflow: hidden;
  background: #0e1222;
}

.result-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}

.result:hover .result-image img {
  transform: scale(1.05);
}

/* 图片下方的文字区恢复内边距 */
.result-head,
.result-body,
.result .tip {
  margin-left: 26px;
  margin-right: 26px;
}

.result-head {
  margin-top: 20px;
}

.result:hover {
  border-color: var(--line-strong);
  transform: translateY(-3px);
  box-shadow: 0 14px 30px rgba(10, 12, 24, 0.38), 0 0 22px rgba(169, 154, 244, 0.12);
}

.result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.result-head h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 20px;
  font-weight: 400;
}

/* 机制标签 */
.mechanism-tag {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--purple-soft);
  border: 1px solid rgba(182, 168, 255, 0.3);
  background: rgba(169, 154, 244, 0.12);
  border-radius: 999px;
  padding: 3px 12px;
}

.row {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin: 0 0 12px;
  color: #b4bac9;
  font-size: 14px;
  line-height: 1.75;
}

.label {
  flex-shrink: 0;
  width: 72px;
  text-align: center;
  font-size: 12px;
  color: var(--purple-soft);
  border: 1px solid rgba(182, 168, 255, 0.3);
  border-radius: 4px;
  padding: 2px 0;
}

.tip {
  margin-top: auto;
  padding-top: 6px;
  font-size: 12px;
  color: #747b91;
  margin-bottom: 0;
}

/* ===== 分页导航 ===== */
.pagination {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 30px;
}

.page-btn {
  min-width: 40px;
  height: 40px;
  padding: 0 6px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(20, 25, 40, 0.6);
  color: #b4bac9;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s, transform 0.2s;
}

.page-btn:hover:not(:disabled):not(.active) {
  border-color: rgba(182, 168, 255, 0.6);
  color: #f0eef8;
  transform: translateY(-2px);
}

.page-btn.active {
  border-color: transparent;
  background: linear-gradient(135deg, #8f7ce8, #6d5bd0);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 6px 18px rgba(109, 91, 208, 0.4);
  cursor: default;
}

.page-btn.page-nav {
  font-size: 22px;
  line-height: 1;
  color: #9da3b5;
}

.page-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* ===== 梦的改装机制区 ===== */
.mechanisms {
  position: relative;
  z-index: 1;
  margin-top: 48px;
}

.mech-title {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
  font-weight: 400;
  color: #ebe8f7;
  margin: 0 0 18px;
}

.mech-group-title {
  margin: 22px 0 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--purple-soft);
  letter-spacing: 0.06em;
}

.mech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

/* 机制小卡片：顶部插画 + 文字 */
.mech-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--surface-glass);
  backdrop-filter: blur(8px);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 0;
  transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
}

.mech-card:hover {
  border-color: var(--line-strong);
  transform: translateY(-3px);
  box-shadow: 0 12px 24px rgba(10, 12, 24, 0.34);
}

/* 机制卡片顶部插画 */
.mech-image {
  width: 100%;
  height: 120px;
  overflow: hidden;
  background: #0e1222;
}

.mech-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}

.mech-card:hover .mech-image img {
  transform: scale(1.05);
}

.mech-text {
  padding: 16px 18px 18px;
}

.mech-card .mech-name {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: var(--purple-soft);
}

.mech-card .mech-proposer {
  margin: 0 0 8px;
  font-size: 11.5px;
  color: #747b91;
}

.mech-card .mech-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: #9ba1b3;
}

.image-credit {
  position: relative;
  z-index: 1;
  margin: 28px 0 0;
  text-align: center;
  font-size: 11px;
  color: #5f6680;
}

/* 窄屏适配：手机上改回单列 */
@media (max-width: 700px) {
  .dream-grid {
    grid-template-columns: 1fr;
  }

  .search-input {
    font-size: 13px;
    padding: 10px 12px;
  }

  .search-btn {
    padding: 0 18px;
  }

  .result-image {
    height: 200px;
  }

  .row {
    flex-direction: column;
    gap: 4px;
  }

  .label {
    width: auto;
    padding: 2px 8px;
  }

  /* 窄屏时月亮缩小并贴边 */
  .moon {
    width: 36px;
    height: 36px;
    right: 30px;
    top: 40px;
  }

  /* 机制卡片：平板 2 列，手机 1 列 */
  .mech-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .mech-grid {
    grid-template-columns: 1fr;
  }
}

/* 尊重系统的"减少动态效果"设置（无障碍） */
@media (prefers-reduced-motion: reduce) {
  .dream-lab::before,
  .dream-lab::after,
  .meteor,
  .moon {
    animation: none;
  }
}
</style>
