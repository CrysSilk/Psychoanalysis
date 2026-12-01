<script setup>
import DreamLab from '../components/DreamLab.vue'
import PageBridge from '../components/PageBridge.vue'
import ChapterNav from '../components/ChapterNav.vue'
</script>

<template>
  <main class="content-page">
    <header class="page-intro page-width">
      <p class="eyebrow">04 / A SPACE FOR IMAGINATION</p>
      <h1>梦境探索</h1>
      <p class="page-lead">
        梦境意象可以成为提出问题的起点，但没有适用于所有人的固定答案。
        以下内容展示的是精神分析理论视角下的解释示例，不代表确定结论。
      </p>
    </header>

    <PageBridge />

    <DreamLab />

    <ChapterNav />
  </main>
</template>
