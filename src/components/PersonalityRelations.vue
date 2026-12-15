<script setup>
// 精简结语组件：三张属性卡与横向对照表已整合进 PersonalitySection 的 3D 四棱柱，
// 静态结构图与动态过程图作为人格卡背面子视图保留。此处仅保留收尾提示。
</script>

<template>
  <section class="personality-relations page-width" aria-label="人格结构结语">
    <p class="takeaway">本我说"我要"，超我说"你不该"，自我在中间问"现实允许吗" —— 我们做出的每个行为，都是这三者谈出来的结果。三张属性卡、横向对照、静态结构图与动态过程图，都可在上方 3D 结构里翻转查看。</p>
  </section>
</template>

<style scoped>
.personality-relations {
  padding-bottom: 40px;
}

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
</style>
