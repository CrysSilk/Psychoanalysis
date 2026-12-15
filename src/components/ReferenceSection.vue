<script setup>
import { computed, onMounted, ref } from 'vue'
import { fetchApi } from '../services/api'
import { useAssistantStore } from '../stores/useAssistantStore'

const assistant = useAssistantStore()
const references = ref([])
const query = ref('')
const searchInput = ref('')
const yearFilter = ref('')
const directionFilter = ref('')
const yearOptions = ref([])
const directionOptions = ref([])
const page = ref(1)
const pageSize = ref(6)
const total = ref(0)
const loading = ref(true)
const error = ref('')
const directionError = ref('')
const expandedId = ref(null)
const selectedReference = ref(null)
const detailLoading = ref(false)
const detailError = ref('')
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))

let listRequestId = 0
let detailRequestId = 0

async function loadReferences() {
  const requestId = ++listRequestId
  const params = new URLSearchParams({
    page: String(page.value),
    pageSize: String(pageSize.value)
  })
  if (query.value) params.set('q', query.value)
  if (yearFilter.value) params.set('year', yearFilter.value)
  if (directionFilter.value) params.set('direction', directionFilter.value)

  loading.value = true
  error.value = ''

  try {
    const result = await fetchApi(`references?${params}`)
    if (requestId !== listRequestId) return
    references.value = result.items
    total.value = result.total
    pageSize.value = result.pageSize
    yearOptions.value = result.years
  } catch (requestError) {
    if (requestId !== listRequestId) return
    console.error('Failed to load references:', requestError)
    error.value = '参考资料暂时无法加载，请稍后重试。'
  } finally {
    if (requestId === listRequestId) loading.value = false
  }
}

function applySearch() {
  query.value = searchInput.value.trim()
  if (query.value) assistant.recordReferenceSearch(query.value)
  page.value = 1
  closeDetails()
  loadReferences()
}

function applyFilters() {
  page.value = 1
  closeDetails()
  loadReferences()
}

function applyDirectionFilter() {
  if (directionFilter.value) assistant.recordReferenceDirectionFilter(directionFilter.value)
  applyFilters()
}

function changePage(nextPage) {
  if (loading.value || nextPage < 1 || nextPage > pageCount.value) return
  page.value = nextPage
  closeDetails()
  loadReferences()
}

function closeDetails() {
  detailRequestId += 1
  expandedId.value = null
  selectedReference.value = null
  detailLoading.value = false
  detailError.value = ''
}

async function toggleReference(id) {
  if (expandedId.value === id) {
    closeDetails()
    return
  }

  expandedId.value = id
  selectedReference.value = null
  detailError.value = ''
  detailLoading.value = true
  const requestId = ++detailRequestId

  try {
    const reference = await fetchApi(`references/${id}`)
    if (requestId !== detailRequestId) return
    selectedReference.value = reference
    assistant.recordReferenceOpen(id)
  } catch (requestError) {
    if (requestId !== detailRequestId) return
    console.error(`Failed to load reference ${id}:`, requestError)
    detailError.value = '书籍详情暂时无法加载。'
  } finally {
    if (requestId === detailRequestId) detailLoading.value = false
  }
}

function formatAuthor(author) {
  const roleLabels = {
    editor: '主编',
    translator: '译者',
    foreword: '序作者'
  }
  return `${author.name}${roleLabels[author.role] ? `（${roleLabels[author.role]}）` : ''}`
}

async function loadDirections() {
  try {
    directionOptions.value = await fetchApi('directions')
  } catch (requestError) {
    console.error('Failed to load direction filters:', requestError)
    directionError.value = '专题筛选选项暂时无法加载。'
  }
}

onMounted(() => {
  loadReferences()
  loadDirections()
})
</script>

<template>
  <section class="references page-width">
    <div class="ref-header">
      <span class="section-tag">REFERENCES</span>
      <h2>参考资料</h2>
    </div>

    <form class="reference-filters" @submit.prevent="applySearch">
      <label class="search-field">
        <span class="sr-only">搜索书名、作者或章节</span>
        <input
          v-model="searchInput"
          type="search"
          placeholder="搜索书名、作者或章节"
          maxlength="100"
        />
      </label>
      <label class="year-field">
        <span class="sr-only">按出版年份筛选</span>
        <select v-model="yearFilter" @change="applyFilters">
          <option value="">全部年份</option>
          <option v-for="year in yearOptions" :key="year" :value="String(year)">{{ year }}</option>
        </select>
      </label>
      <label class="direction-field">
        <span class="sr-only">按精神分析方向筛选</span>
        <select v-model="directionFilter" @change="applyDirectionFilter">
          <option value="">全部方向</option>
          <option v-for="direction in directionOptions" :key="direction.code" :value="direction.code">
            {{ direction.name }}
          </option>
        </select>
      </label>
      <button class="filter-button" type="submit">搜索</button>
    </form>

    <p v-if="directionError" class="data-message" role="alert">{{ directionError }}</p>
    <p v-if="loading" class="data-message" role="status">正在加载参考资料…</p>
    <p v-else-if="error" class="data-message" role="alert">{{ error }}</p>
    <p v-else-if="!references.length" class="data-message" role="status">没有找到符合条件的书籍。</p>

    <ul v-else class="ref-list">
      <li v-for="(refItem, index) in references" :key="refItem.id">
        <div class="reference-row">
          <span class="ref-index">{{ String((page - 1) * pageSize + index + 1).padStart(2, '0') }}</span>
          <button
            type="button"
            class="ref-title"
            :aria-expanded="expandedId === refItem.id"
            @click="toggleReference(refItem.id)"
          >
            《{{ refItem.title }}》
            <span aria-hidden="true">{{ expandedId === refItem.id ? '−' : '+' }}</span>
          </button>
          <span class="ref-author">{{ refItem.author }}</span>
          <span v-if="refItem.year || refItem.note" class="ref-year">
            {{ refItem.year }}{{ refItem.year && refItem.note ? ' · ' : '' }}{{ refItem.note }}
          </span>
        </div>

        <Transition name="expand">
          <div v-if="expandedId === refItem.id" class="book-detail">
            <p v-if="detailLoading" class="data-message" role="status">正在加载书籍详情…</p>
            <p v-else-if="detailError" class="data-message" role="alert">{{ detailError }}</p>
            <template v-else-if="selectedReference">
              <p v-if="selectedReference.description" class="book-description">
                {{ selectedReference.description }}
              </p>
              <p v-if="selectedReference.original_title" class="book-meta">
                原文书名：{{ selectedReference.original_title }}
              </p>
              <p v-if="selectedReference.publisher || selectedReference.language" class="book-meta">
                {{ selectedReference.publisher }}{{ selectedReference.publisher && selectedReference.language ? ' · ' : '' }}{{ selectedReference.language }}
              </p>
              <p v-if="selectedReference.authors.length" class="book-meta">
                作者：{{ selectedReference.authors.map(formatAuthor).join('、') }}
              </p>
              <div v-if="selectedReference.chapters.length" class="chapter-details">
                <h3>章节</h3>
                <ul>
                  <li v-for="chapter in selectedReference.chapters" :key="chapter.id">
                    <strong>
                      {{ chapter.chapter_number ? `${chapter.chapter_number} ` : '' }}{{ chapter.title }}
                    </strong>
                    <span v-if="chapter.section_number"> · {{ chapter.section_number }}</span>
                    <span v-if="chapter.page_start">
                      · P{{ chapter.page_start }}{{ chapter.page_end && chapter.page_end !== chapter.page_start ? `–P${chapter.page_end}` : '' }}
                    </span>
                    <p v-if="chapter.summary">{{ chapter.summary }}</p>
                  </li>
                </ul>
              </div>
            </template>
          </div>
        </Transition>
      </li>
    </ul>

    <nav v-if="total > pageSize" class="pagination" aria-label="参考资料分页">
      <button type="button" :disabled="page <= 1 || loading" @click="changePage(page - 1)">上一页</button>
      <span>第 {{ page }} / {{ pageCount }} 页，共 {{ total }} 本</span>
      <button type="button" :disabled="page >= pageCount || loading" @click="changePage(page + 1)">下一页</button>
    </nav>

    <p class="disclaimer">
      * 本站内容为课程学习成果展示，所有梦的解析均为精神分析理论视角下的示例，
      不构成任何心理诊断或医疗建议。如有心理困扰，请寻求专业帮助。
    </p>
  </section>
</template>

<style scoped>
.data-message {
  color: var(--muted);
  font-size: 14px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.references {
  position: relative;
  padding: 16px 0 90px;
}

.ref-header {
  position: relative;
  z-index: 1;
  margin-bottom: 24px;
}

.section-tag {
  font-size: 12px;
  letter-spacing: 0.2em;
  color: var(--purple);
}

.ref-header h2 {
  margin: 10px 0 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.8vw, 38px);
  font-weight: 400;
}

.ref-list {
  position: relative;
  z-index: 1;
  list-style: none;
  margin: 0 0 28px;
  padding: 6px 0;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.88);
}

.reference-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;
}

.search-field {
  flex: 1 1 250px;
}

.year-field,
.direction-field {
  flex: 0 1 150px;
}

.search-field input,
.year-field select,
.direction-field select,
.filter-button,
.pagination button {
  min-height: 40px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: rgba(20, 25, 40, 0.65);
  color: #d7d9e5;
  font: inherit;
}

.search-field input,
.year-field select {
  width: 100%;
  padding: 0 12px;
}

.search-field input::placeholder {
  color: #7c8399;
}

.filter-button,
.pagination button {
  padding: 0 16px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}

.filter-button:hover,
.pagination button:not(:disabled):hover {
  border-color: var(--line-strong);
  color: #f0eef8;
  background: rgba(169, 154, 244, 0.12);
}

.pagination button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.reference-row {
  display: flex;
  align-items: baseline;
  gap: 16px;
}

.ref-title {
  display: flex;
  flex: 1;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.ref-title span {
  flex-shrink: 0;
  color: var(--purple-soft);
  font-size: 18px;
  font-weight: 400;
}

.ref-list li {
  padding: 16px 22px;
  border-bottom: 1px solid var(--line);
  transition: background 0.2s;
}

.ref-list li:last-child {
  border-bottom: 0;
}

.ref-list li:hover {
  background: rgba(169, 154, 244, 0.08);
}

.ref-index {
  flex-shrink: 0;
  color: var(--purple-soft);
  font-size: 12px;
  letter-spacing: 0.12em;
}

.ref-title {
  font-weight: 600;
  color: #ebe8f7;
  font-size: 15px;
}

.ref-author {
  color: #9ba1b3;
  font-size: 14px;
}

.ref-year {
  flex-shrink: 0;
  font-size: 13px;
  color: #7c8399;
}

.book-detail {
  margin: 16px 0 0 36px;
  padding: 16px 18px;
  border-left: 2px solid rgba(182, 168, 255, 0.45);
  background: rgba(20, 25, 40, 0.42);
}

.book-description,
.book-meta {
  margin: 0 0 10px;
  color: #a9afbf;
  font-size: 13.5px;
  line-height: 1.7;
}

.chapter-details h3 {
  margin: 14px 0 8px;
  color: #ebe8f7;
  font-size: 14px;
  font-weight: 500;
}

.chapter-details ul {
  display: grid;
  gap: 10px;
  margin: 0;
  padding-left: 18px;
  color: #9ba1b3;
  font-size: 13px;
}

.chapter-details strong {
  color: #c6bcef;
  font-weight: 500;
}

.chapter-details p {
  margin: 4px 0 0;
  line-height: 1.6;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin: 18px 0 28px;
  color: #9ba1b3;
  font-size: 13px;
}

.disclaimer {
  position: relative;
  z-index: 1;
  font-size: 13.5px;
  color: #8c92a5;
  line-height: 1.8;
  border: 1px solid var(--line);
  border-left: 2px solid rgba(182, 168, 255, 0.55);
  border-radius: var(--radius-sm);
  background: var(--surface-glass);
  padding: 16px 20px;
  margin: 0;
}

@media (max-width: 600px) {
  .reference-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }

  .ref-title {
    flex: none;
    width: 100%;
  }

  .ref-year {
    margin-left: 0;
  }

  .book-detail {
    margin-left: 0;
    padding: 14px 18px;
  }

  .pagination {
    flex-wrap: wrap;
    gap: 10px;
  }
}
</style>
