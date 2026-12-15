<script setup>
import { computed, onMounted, ref } from 'vue'
import { usePsychoStore } from '../stores/usePsychoStore'
import { useAssistantStore } from '../stores/useAssistantStore'
import { fetchApi } from '../services/api'

const store = usePsychoStore()
const assistant = useAssistantStore()
const directions = ref([])
const loading = ref(true)
const error = ref('')
const showAllConcepts = ref(false)
const activeItem = computed(
  () => directions.value.find((item) => item.code === store.activePersonality) ?? directions.value[0]
)
const visibleConcepts = computed(() =>
  showAllConcepts.value ? activeItem.value?.concepts ?? [] : (activeItem.value?.concepts ?? []).slice(0, 2)
)

function selectPersonality(id) {
  store.setActivePersonality(id)
  assistant.recordPersonality(id)
  showAllConcepts.value = false
}

onMounted(async () => {
  try {
    directions.value = await fetchApi('directions')
  } catch (requestError) {
    console.error('Failed to load personality directions:', requestError)
    error.value = '人格结构资料暂时无法加载，请稍后重试。'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section id="personality" class="personality-section page-width">
    <div class="section-head">
      <p class="eyebrow">TRIPARTITE MODEL</p>
      <h2>人格的三元结构</h2>
      <p class="subtitle">点击下方卡片，观察本我、自我与超我各自遵循的原则与内在张力</p>
    </div>

    <p v-if="loading" class="data-message" role="status">正在加载人格结构资料…</p>
    <p v-else-if="error" class="data-message" role="alert">{{ error }}</p>

    <template v-else-if="directions.length">
      <div class="personality-list" role="tablist" aria-label="人格结构模型">
        <button
          v-for="(item, index) in directions"
          :key="item.code"
          type="button"
          role="tab"
          :aria-selected="store.activePersonality === item.code"
          class="personality-card"
          :class="{ active: store.activePersonality === item.code }"
          @click="selectPersonality(item.code)"
        >
          <div class="card-top">
            <span class="card-index">0{{ index + 1 }}</span>
            <span class="card-en">{{ item.name_en.toUpperCase() }}</span>
          </div>
          <h3>{{ item.name }}</h3>
          <p class="card-principle">{{ item.principle }} · {{ item.principle_en }}</p>
          <p class="card-desc">{{ item.description }}</p>
        </button>
      </div>

      <Transition name="page" mode="out-in">
        <article v-if="activeItem" :key="activeItem.code" class="personality-detail" role="tabpanel">
          <div class="detail-header">
            <span class="detail-badge">{{ activeItem.principle }}</span>
            <h3>{{ activeItem.name }} · {{ activeItem.name_en }}</h3>
          </div>
          <p class="detail-body">{{ activeItem.detail }}</p>
          <p class="detail-tension">
            <span>结构张力</span>
            {{ activeItem.tension }}
          </p>
          <ul v-if="activeItem.concepts.length" class="concept-list" aria-label="相关概念">
            <li v-for="concept in visibleConcepts" :key="concept.id">
              <strong>{{ concept.title }}</strong>
              <span>{{ concept.description }}</span>
            </li>
          </ul>
          <button
            v-if="activeItem.concepts.length > 2"
            type="button"
            class="concept-toggle"
            :aria-expanded="showAllConcepts"
            @click="showAllConcepts = !showAllConcepts"
          >
            {{ showAllConcepts ? '收起概念' : `查看全部相关概念（${activeItem.concepts.length}）` }}
          </button>
        </article>
      </Transition>
    </template>
    <p v-else class="data-message" role="status">数据库中暂无人格结构资料。</p>
  </section>
</template>

<style scoped>
.data-message {
  color: var(--muted);
  font-size: 14px;
}

.personality-section {
  padding-top: 12px;
  padding-bottom: 90px;
}

.section-head {
  margin-bottom: 32px;
}

.section-head .eyebrow {
  margin: 0 0 10px;
}

.section-head h2 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.6vw, 38px);
  font-weight: 400;
}

.subtitle {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.personality-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.personality-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 26px 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: rgba(16, 20, 36, 0.88);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.25s, background 0.25s, transform 0.25s, box-shadow 0.25s;
}

.personality-card:hover {
  border-color: rgba(182, 168, 255, 0.42);
  transform: translateY(-4px);
}

.personality-card.active {
  border-color: rgba(182, 168, 255, 0.65);
  background: linear-gradient(145deg, rgba(46, 42, 74, 0.88), rgba(20, 25, 42, 0.84));
  box-shadow: 0 14px 32px rgba(10, 12, 24, 0.45), 0 0 24px rgba(169, 154, 244, 0.16);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 20px;
}

.card-en {
  color: #8f96aa;
  font-size: 11px;
  letter-spacing: 0.16em;
}

.personality-card.active .card-en {
  color: var(--purple-soft);
}

.personality-card h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 24px;
  font-weight: 400;
}

.card-principle {
  margin: 8px 0 12px;
  color: var(--purple-soft);
  font-size: 12px;
  letter-spacing: 0.04em;
}

.card-desc {
  margin: 0;
  color: #a2a8b8;
  font-size: 13.5px;
  line-height: 1.75;
}

.personality-detail {
  margin-top: 22px;
  padding: 28px 30px;
  border: 1px solid var(--line);
  border-left: 2px solid var(--purple-soft);
  border-radius: var(--radius-md);
  background: rgba(14, 18, 34, 0.88);
}

.detail-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  margin-bottom: 14px;
}

.detail-badge {
  padding: 4px 12px;
  border: 1px solid rgba(182, 168, 255, 0.32);
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.12);
  color: var(--purple-soft);
  font-size: 12px;
}

.detail-header h3 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
  font-weight: 400;
}

.detail-body {
  margin: 0 0 14px;
  color: #cfd3e0;
  font-size: 14.5px;
  line-height: 1.85;
}

.concept-list {
  display: grid;
  gap: 10px;
  margin: 18px 0 0;
  padding: 18px 0 0;
  border-top: 1px solid var(--line);
  list-style: none;
}

.concept-list li {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  color: #9da3b5;
  font-size: 13px;
  line-height: 1.7;
}

.concept-list strong {
  color: var(--purple-soft);
  font-weight: 500;
}

.concept-toggle {
  margin-top: 12px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--purple-soft);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.detail-tension {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin: 0;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  color: #9da3b5;
  font-size: 13.5px;
  line-height: 1.75;
}

.detail-tension span {
  flex-shrink: 0;
  color: var(--gold-soft);
  font-size: 12px;
  letter-spacing: 0.08em;
}

@media (max-width: 860px) {
  .personality-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .personality-detail {
    padding: 22px 20px;
  }

  .detail-tension {
    flex-direction: column;
    gap: 6px;
  }
}
</style>