<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

// 上一站 / 下一站由路由 meta 统一配置，页面里不用重复写链接
const prev = computed(() => route.meta.prev || null)
const next = computed(() => route.meta.next || null)
</script>

<template>
  <nav class="chapter-nav page-width" aria-label="章节衔接导航">
    <RouterLink v-if="prev" :to="prev.to" class="chapter-step">
      <span class="step-arrow" aria-hidden="true">←</span>
      <span class="step-body">
        <span class="step-label">上一站</span>
        <span class="step-name">{{ prev.name }}</span>
      </span>
    </RouterLink>
    <span v-else class="chapter-step is-empty" aria-hidden="true"></span>

    <span class="chapter-nav-center" aria-hidden="true">
      <span class="center-line"></span>
      <span class="center-mark">✦</span>
      <span class="center-line"></span>
    </span>

    <RouterLink v-if="next" :to="next.to" class="chapter-step is-next">
      <span class="step-body">
        <span class="step-label">下一站</span>
        <span class="step-name">{{ next.name }}</span>
      </span>
      <span class="step-arrow" aria-hidden="true">→</span>
    </RouterLink>
    <RouterLink v-else to="/" class="chapter-step is-next">
      <span class="step-body">
        <span class="step-label">旅程终点</span>
        <span class="step-name">回到首页</span>
      </span>
      <span class="step-arrow" aria-hidden="true">↗</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.chapter-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin: 0 auto 70px;
  padding-top: 28px;
  border-top: 1px solid var(--line);
}

.chapter-step {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  color: var(--muted);
  transition: color 0.2s, transform 0.2s;
}

.chapter-step:hover {
  color: #d9d2f7;
  transform: translateY(-2px);
}

.chapter-step.is-empty {
  visibility: hidden;
}

.step-arrow {
  color: var(--purple-soft);
  font-size: 18px;
  line-height: 1;
}

.step-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.step-label {
  color: #7c8399;
  font-size: 11px;
  letter-spacing: 0.12em;
}

.step-name {
  color: #e8e4f2;
  font-size: 14px;
}

.is-next .step-body {
  align-items: flex-end;
  text-align: right;
}

.chapter-nav-center {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.center-line {
  width: min(80px, 12vw);
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(182, 168, 255, 0.35));
}

.center-line:last-child {
  transform: scaleX(-1);
}

.center-mark {
  color: var(--purple-soft);
  font-size: 12px;
}

@media (max-width: 600px) {
  .chapter-nav {
    gap: 8px;
    margin-bottom: 48px;
  }

  .step-name {
    font-size: 12px;
  }

  .center-line {
    width: 18px;
  }
}
</style>
