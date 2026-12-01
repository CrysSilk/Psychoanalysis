<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

// 只有路由 meta 里写了 bridge 文案的专题页才显示承接语
const bridge = computed(() => route.meta.bridge || '')
const prevName = computed(() => route.meta.prev?.name || '')
</script>

<template>
  <div v-if="bridge" class="chapter-bridge page-width">
    <span class="bridge-rule" aria-hidden="true"></span>
    <p class="bridge-text">
      <span v-if="prevName" class="bridge-from">从「{{ prevName }}」而来</span>
      <span class="bridge-divider" aria-hidden="true">·</span>
      {{ bridge }}
    </p>
    <span class="bridge-rule" aria-hidden="true"></span>
  </div>
</template>

<style scoped>
.chapter-bridge {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: -10px auto 36px;
}

.bridge-rule {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(182, 168, 255, 0.38), transparent);
}

.bridge-text {
  margin: 0;
  color: #9ba1b3;
  font-size: 13px;
  line-height: 1.8;
  text-align: center;
}

.bridge-from {
  color: #c6bcef;
}

.bridge-divider {
  margin: 0 6px;
  color: #6f7590;
}

@media (max-width: 600px) {
  .chapter-bridge {
    gap: 8px;
    margin-top: -4px;
  }

  .bridge-text {
    font-size: 12px;
  }
}
</style>
