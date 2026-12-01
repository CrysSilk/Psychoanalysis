<script setup>
import { ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import AppNavbar from './components/AppNavbar.vue'
import AppFooter from './components/AppFooter.vue'
import UniverseBackground from './components/UniverseBackground.vue'

// 章节顺序：根据跳转方向决定页面切换动画（向后翻从右滑入，向前翻从左滑入）
const chapterOrder = ['/', '/guide', '/theories', '/personality', '/dreams', '/references']
const transitionName = ref('page')

const router = useRouter()

router.beforeEach((to, from) => {
  const toIndex = chapterOrder.indexOf(to.path)
  const fromIndex = chapterOrder.indexOf(from.path)

  if (toIndex === -1 || fromIndex === -1 || toIndex === fromIndex) {
    transitionName.value = 'page'
  } else if (toIndex > fromIndex) {
    transitionName.value = 'slide-left'
  } else {
    transitionName.value = 'slide-right'
  }
})
</script>

<template>
  <div class="site-shell">
    <UniverseBackground />
    <AppNavbar />

    <RouterView v-slot="{ Component }">
      <Transition :name="transitionName" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>

    <AppFooter />
  </div>
</template>
