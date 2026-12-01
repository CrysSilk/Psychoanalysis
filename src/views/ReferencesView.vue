<script setup>
import ReferenceSection from '../components/ReferenceSection.vue'
import PageBridge from '../components/PageBridge.vue'
import ChapterNav from '../components/ChapterNav.vue'
</script>

<template>
  <main class="content-page">
    <header class="page-intro page-width">
      <p class="eyebrow">05 / SOURCES &amp; NOTES</p>
      <h1>参考资料</h1>
      <p class="page-lead">
        本站内容用于心理学知识科普与学习交流。欢迎通过以下书目继续阅读，
        并结合不同理论与研究背景理解相关观点。
      </p>
    </header>

    <PageBridge />

    <ReferenceSection />

    <ChapterNav />
  </main>
</template>
