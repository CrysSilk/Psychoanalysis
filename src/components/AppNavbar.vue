<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { usePsychoStore } from '../stores/usePsychoStore'

const store = usePsychoStore()
const route = useRoute()
const scrolled = ref(false)
const menuOpen = ref(false)
const audioEl = ref(null)
const menuButtonRef = ref(null)

const navItems = [
  { name: '首页', to: '/' },
  { name: '基础概念', to: '/guide' },
  { name: '理论脉络', to: '/theories' },
  { name: '人格结构', to: '/personality' },
  { name: '梦境探索', to: '/dreams' },
  { name: '参考资料', to: '/references' },
  { name: '探索画像', to: '/portrait', featured: true }
]

function handleScroll() {
  scrolled.value = window.scrollY > 24
}

function toggleAudio() {
  store.toggleAudio()

  const audio = audioEl.value
  if (!audio) return

  if (store.audioPlaying) {
    audio.play().catch((e) => {
      console.error('播放失败：', e)
      store.setAudioPlaying(false)
    })
  } else {
    audio.pause()
  }
}

function closeMenu() {
  menuOpen.value = false
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function handleResize() {
  if (window.innerWidth > 860 && menuOpen.value) closeMenu()
}

function handleKeydown(event) {
  if (event.key === 'Escape' && menuOpen.value) {
    closeMenu()
    menuButtonRef.value?.focus()
  }
}

watch(
  () => route.fullPath,
  () => closeMenu()
)

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleResize)
  window.addEventListener('keydown', handleKeydown)
  if (audioEl.value) audioEl.value.volume = 0.4
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <header class="navbar" :class="{ scrolled, 'menu-open': menuOpen }">
    <div class="nav-container">
      <RouterLink to="/" class="logo" aria-label="潜意识之境首页" @click="closeMenu">
        <span class="logo-mark" aria-hidden="true">◌</span>
        <span>Realm <em>of</em> Unconscious</span>
      </RouterLink>

      <nav class="nav-links" aria-label="主导航">
        <RouterLink
          v-for="(item, index) in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ 'nav-featured': item.featured }"
          :active-class="index === 0 ? '' : 'active'"
          :exact-active-class="index === 0 ? 'active' : ''"
          @click="closeMenu"
        >
          <span v-if="item.featured" class="nav-featured-star" aria-hidden="true">✦</span>
          <span>{{ item.name }}</span>
        </RouterLink>
      </nav>

      <div class="nav-actions">
        <button
          class="audio-button"
          type="button"
          :aria-pressed="store.audioPlaying"
          :aria-label="store.audioPlaying ? '关闭环境音频' : '开启环境音频'"
          :title="store.audioPlaying ? '关闭环境音频' : '开启环境音频'"
          @click="toggleAudio"
        >
          <span class="audio-indicator" aria-hidden="true"></span>
          <span class="audio-label">{{ store.audioPlaying ? '音频已开启' : '静谧模式' }}</span>
        </button>

        <button
          ref="menuButtonRef"
          type="button"
          class="menu-toggle"
          :class="{ open: menuOpen }"
          :aria-expanded="menuOpen"
          aria-controls="navbar-mobile-menu"
          :aria-label="menuOpen ? '关闭导航菜单' : '打开导航菜单'"
          @click="toggleMenu"
        >
          <span class="menu-toggle-bar" aria-hidden="true"></span>
          <span class="menu-toggle-bar" aria-hidden="true"></span>
          <span class="menu-toggle-bar" aria-hidden="true"></span>
        </button>
      </div>
    </div>

    <Transition name="mobile-menu">
      <nav
        v-if="menuOpen"
        id="navbar-mobile-menu"
        class="mobile-menu"
        aria-label="移动端主导航"
      >
        <RouterLink
          v-for="(item, index) in navItems"
          :key="`mobile-${item.to}`"
          :to="item.to"
          class="mobile-nav-link"
          :class="{ 'mobile-nav-featured': item.featured }"
          :active-class="index === 0 ? '' : 'active'"
          :exact-active-class="index === 0 ? 'active' : ''"
          @click="closeMenu"
        >
          <span v-if="item.featured" class="nav-featured-star" aria-hidden="true">✦</span>
          <span>{{ item.name }}</span>
        </RouterLink>
      </nav>
    </Transition>

    <audio ref="audioEl" src="/audio/ambient.mp3" loop preload="none" />
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 1000;
  padding: 0 28px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.08);
  background: rgba(11, 15, 25, 0.66);
  backdrop-filter: blur(16px);
  transition: background 0.25s, box-shadow 0.25s;
}

.navbar.scrolled,
.navbar.menu-open {
  background: rgba(11, 15, 25, 0.94);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
}

.nav-container {
  width: min(1240px, 100%);
  min-height: 76px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(12px, 1.6vw, 24px);
}

.logo {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #f0edff;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 15px;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.logo em {
  color: #9e95bd;
  font-size: 0.86em;
  font-weight: 400;
}

.logo-mark {
  color: #b6a8ff;
  font-family: Arial, sans-serif;
  font-size: 27px;
  line-height: 1;
}

.nav-links {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: clamp(9px, 1.45vw, 21px);
}

.nav-link {
  position: relative;
  padding: 29px 0 26px;
  color: #9ca3b5;
  font-size: 13.5px;
  white-space: nowrap;
  transition: color 0.2s;
}

.nav-link::after {
  position: absolute;
  right: 0;
  bottom: 18px;
  left: 0;
  height: 1px;
  background: #b6a8ff;
  content: '';
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.2s;
}

.nav-link:hover,
.nav-link.active {
  color: #eeeaff;
}

.nav-link.active::after {
  transform: scaleX(1);
}

.nav-link.nav-featured {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 12px;
  border: 1px solid rgba(230, 201, 148, 0.34);
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(169, 154, 244, 0.18), rgba(230, 201, 148, 0.09));
  color: #e9ddff;
  font-size: 13px;
  box-shadow: 0 0 18px rgba(169, 154, 244, 0.08);
  transition: border-color 0.2s, background 0.2s, color 0.2s, box-shadow 0.2s;
}

.nav-link.nav-featured::after {
  display: none;
}

.nav-link.nav-featured:hover,
.nav-link.nav-featured.active {
  border-color: rgba(230, 201, 148, 0.7);
  background: linear-gradient(135deg, rgba(169, 154, 244, 0.3), rgba(230, 201, 148, 0.16));
  color: #fff8ea;
  box-shadow: 0 0 22px rgba(169, 154, 244, 0.22), 0 0 14px rgba(230, 201, 148, 0.12);
}

.nav-featured-star {
  color: var(--gold-soft);
  font-size: 11px;
  line-height: 1;
  text-shadow: 0 0 10px rgba(230, 201, 148, 0.7);
  animation: nav-star-twinkle 3.4s ease-in-out infinite;
}

.nav-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 9px;
}

.audio-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 13px;
  border: 1px solid rgba(182, 168, 255, 0.28);
  border-radius: 999px;
  background: rgba(182, 168, 255, 0.06);
  color: #c9c2e6;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.audio-button:hover {
  border-color: rgba(182, 168, 255, 0.55);
  background: rgba(182, 168, 255, 0.14);
  color: #eeeaff;
}

.audio-indicator {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8c82a8;
  transition: background 0.2s, box-shadow 0.2s;
}

.audio-button[aria-pressed='true'] .audio-indicator {
  background: #b6a8ff;
  box-shadow: 0 0 10px #b6a8ff;
}

.menu-toggle {
  display: none;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 4px;
  padding: 0;
  border: 1px solid rgba(182, 168, 255, 0.28);
  border-radius: 50%;
  background: rgba(182, 168, 255, 0.06);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.menu-toggle:hover {
  border-color: rgba(182, 168, 255, 0.55);
  background: rgba(182, 168, 255, 0.14);
}

.menu-toggle-bar {
  display: block;
  width: 15px;
  height: 1.5px;
  border-radius: 999px;
  background: #d8d1f2;
  transition: transform 0.2s, opacity 0.2s;
}

.menu-toggle.open .menu-toggle-bar:nth-child(1) {
  transform: translateY(5.5px) rotate(45deg);
}

.menu-toggle.open .menu-toggle-bar:nth-child(2) {
  opacity: 0;
}

.menu-toggle.open .menu-toggle-bar:nth-child(3) {
  transform: translateY(-5.5px) rotate(-45deg);
}

.nav-link:focus-visible,
.audio-button:focus-visible,
.menu-toggle:focus-visible,
.mobile-nav-link:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 3px;
}

.mobile-menu {
  display: none;
}

@keyframes nav-star-twinkle {
  0%,
  100% {
    opacity: 0.68;
    transform: scale(0.9) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: scale(1.14) rotate(12deg);
  }
}

@media (max-width: 1080px) {
  .navbar {
    padding: 0 22px;
  }

  .nav-container {
    gap: 12px;
  }

  .logo {
    font-size: 14px;
  }

  .nav-links {
    gap: 10px;
  }

  .nav-link {
    font-size: 13px;
  }

  .nav-link.nav-featured {
    padding: 7px 10px;
    font-size: 12.5px;
  }

  .audio-button {
    padding: 7px 10px;
    font-size: 11px;
  }
}

@media (max-width: 860px) {
  .navbar {
    padding: 0 16px;
  }

  .nav-container {
    min-height: 64px;
    gap: 10px;
  }

  .logo {
    font-size: 14px;
  }

  .logo-mark {
    font-size: 24px;
  }

  .nav-links {
    display: none;
  }

  .menu-toggle {
    display: inline-flex;
  }

  .audio-button {
    width: 38px;
    height: 38px;
    justify-content: center;
    padding: 0;
  }

  .audio-label {
    display: none;
  }

  .mobile-menu {
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    max-height: calc(100dvh - 64px);
    overflow-y: auto;
    padding: 12px 16px 18px;
    border-bottom: 1px solid rgba(182, 168, 255, 0.22);
    background:
      radial-gradient(ellipse at 100% 0%, rgba(92, 73, 152, 0.2), transparent 48%),
      rgba(8, 12, 23, 0.985);
    box-shadow: 0 22px 42px rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(18px);
    overscroll-behavior: contain;
  }

  .mobile-nav-link {
    display: flex;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    background: rgba(16, 21, 36, 0.68);
    color: #aeb4c6;
    font-size: 13.5px;
    line-height: 1.3;
    text-align: center;
    white-space: nowrap;
    transition: border-color 0.2s, background 0.2s, color 0.2s;
  }

  .mobile-nav-link:hover,
  .mobile-nav-link.active {
    border-color: rgba(182, 168, 255, 0.55);
    background: rgba(169, 154, 244, 0.16);
    color: #f4f1ff;
  }

  .mobile-nav-link.mobile-nav-featured {
    grid-column: 1 / -1;
    border-color: rgba(230, 201, 148, 0.4);
    background: linear-gradient(135deg, rgba(169, 154, 244, 0.2), rgba(230, 201, 148, 0.11));
    color: #f0e2c8;
  }

  .mobile-nav-link.mobile-nav-featured.active {
    border-color: rgba(230, 201, 148, 0.72);
    background: linear-gradient(135deg, rgba(169, 154, 244, 0.32), rgba(230, 201, 148, 0.18));
    color: #fff8ea;
  }

  .mobile-menu-enter-active,
  .mobile-menu-leave-active {
    transition: opacity 0.2s ease, transform 0.2s ease;
  }

  .mobile-menu-enter-from,
  .mobile-menu-leave-to {
    opacity: 0;
    transform: translateY(-8px);
  }
}

@media (max-width: 360px) {
  .logo {
    gap: 7px;
    font-size: 13px;
  }

  .nav-actions {
    gap: 6px;
  }

  .audio-button,
  .menu-toggle {
    width: 36px;
    height: 36px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-featured-star {
    animation: none;
  }

  .nav-link,
  .nav-featured,
  .audio-button,
  .menu-toggle,
  .menu-toggle-bar,
  .mobile-nav-link,
  .mobile-menu-enter-active,
  .mobile-menu-leave-active {
    transition: none;
  }
}
</style>
