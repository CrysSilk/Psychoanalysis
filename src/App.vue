<script setup>
import { ref } from 'vue'
import AppNavbar from './components/AppNavbar.vue'
import AppFooter from './components/AppFooter.vue'
import UniverseBackground from './components/UniverseBackground.vue'
import IntroOverlay from './components/IntroOverlay.vue'
import AssistantWidget from './components/AssistantWidget.vue'
import { useAssistantTracker } from './composables/useAssistantTracker'

const showIntro = ref(true)
useAssistantTracker()
</script>

<template>
  <div class="site-shell">
    <IntroOverlay v-if="showIntro" @done="showIntro = false" />
    <UniverseBackground />
    <AppNavbar />

    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>

    <AppFooter />
    <AssistantWidget v-if="!showIntro" />
  </div>
</template>