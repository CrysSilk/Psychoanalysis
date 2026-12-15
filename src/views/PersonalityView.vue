<script setup>
import PersonalitySection from '../components/PersonalitySection.vue'
import PersonalityRelations from '../components/PersonalityRelations.vue'
import PersonalitySimulator from '../components/PersonalitySimulator.vue'
import PageBridge from '../components/PageBridge.vue'
import ChapterNav from '../components/ChapterNav.vue'
</script>

<template>
  <main class="content-page">
    <header class="page-intro page-width">
      <p class="eyebrow">03 / A MODEL OF THE MIND</p>
      <h1>人格结构</h1>
      <p class="page-lead">
        本我、自我与超我是弗洛伊德提出的人格结构模型，用来描述不同心理要求之间的张力。
        它是一种理论模型，而不是对人格或心理健康的测量工具。
      </p>
    </header>

    <PageBridge />

    <PersonalitySection />

    <PersonalityRelations />

    <PersonalitySimulator />

    <ChapterNav />
  </main>
</template>
