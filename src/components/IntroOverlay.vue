<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const emit = defineEmits(['done'])

const videoRef = ref(null)
const textReady = ref(false)
const closing = ref(false)
let fallbackTimer = 0
let readyTimer = 0

function finishIntro() {
  if (closing.value) return
  closing.value = true
  window.clearTimeout(fallbackTimer)
  window.clearTimeout(readyTimer)
  window.setTimeout(() => {
    emit('done')
  }, 520)
}

function onVideoError() {
  fallbackTimer = window.setTimeout(finishIntro, 8000)
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    finishIntro()
  }
}

onMounted(() => {
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKeydown)

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) {
    textReady.value = true
  } else {
    readyTimer = window.setTimeout(() => {
      textReady.value = true
    }, 2700)
  }

  const video = videoRef.value
  if (video) {
    video.play().catch(() => {
      // If autoplay is blocked, fall back to a timed reveal
      fallbackTimer = window.setTimeout(finishIntro, 8000)
    })
  }
})

onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
  window.clearTimeout(fallbackTimer)
  window.clearTimeout(readyTimer)
})
</script>

<template>
  <Teleport to="body">
    <div class="intro-overlay" :class="{ closing }" role="dialog" aria-modal="true" aria-label="Website Introduction">
      <video
        ref="videoRef"
        class="intro-video"
        src="/video/intro.mp4"
        autoplay
        muted
        playsinline
        preload="auto"
        @ended="finishIntro"
        @error="onVideoError"
      ></video>

      <div class="intro-scrim" aria-hidden="true"></div>

      <!-- 右上角按钮：视频开始时为 SKIP，文字完整出现后变为 关闭 ESC -->
      <button
        type="button"
        class="skip-btn"
        :aria-label="textReady ? '关闭开场介绍' : '跳过开场视频'"
        @click="finishIntro"
      >
        <span class="skip-label">{{ textReady ? '关闭 ESC' : 'SKIP' }}</span>
      </button>

      <!-- 全屏视频上方英文主题文字渐变出现 -->
      <div class="intro-stage">
        <p class="intro-eyebrow">REALM OF UNCONSCIOUS · PSYCHOANALYSIS</p>
        <h1 class="intro-headline">
          <span>Beneath Consciousness</span>
          <span class="intro-headline-accent">Within the Unconscious</span>
        </h1>
        <p class="intro-copy">
          How do we understand those unnoticed desires, memories, and emotions?<br />
          Through the lens of psychoanalysis, begin a journey into the inner world.
        </p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.intro-overlay {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: #070914;
  opacity: 1;
  transition: opacity 0.52s ease, transform 0.52s ease;
}

.intro-overlay.closing {
  opacity: 0;
  transform: scale(1.02);
  pointer-events: none;
}

.intro-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.9;
}

.intro-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 45%, rgba(16, 14, 36, 0.25), rgba(7, 9, 20, 0.78) 78%),
    linear-gradient(180deg, rgba(7, 9, 20, 0.45), rgba(7, 9, 20, 0.72));
  pointer-events: none;
}

/* 右上角弹出 Skip 按钮 */
.skip-btn {
  position: absolute;
  top: 26px;
  right: 30px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border: 1px solid rgba(214, 204, 255, 0.34);
  border-radius: 999px;
  background: rgba(15, 18, 36, 0.68);
  backdrop-filter: blur(10px);
  color: #ede9fe;
  font-size: 12px;
  letter-spacing: 0.14em;
  cursor: pointer;
  opacity: 0;
  animation: skip-pop 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards;
  transition: border-color 0.22s ease, background-color 0.22s ease, transform 0.22s ease;
}

.skip-btn:hover {
  border-color: rgba(245, 243, 255, 0.78);
  background: rgba(139, 92, 246, 0.26);
  transform: translateY(-1px);
}

@keyframes skip-pop {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 中心文字与流动渐变效果 */
.intro-stage {
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 0 32px;
  text-align: center;
}

.intro-eyebrow {
  margin: 0 0 18px;
  font-size: 12px;
  letter-spacing: 0.28em;
  color: rgba(196, 181, 253, 0.88);
  opacity: 0;
  animation: text-fade-reveal 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards;
}

.intro-headline {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(38px, 6vw, 72px);
  font-weight: 400;
  line-height: 1.18;
  letter-spacing: -0.02em;
  color: #f4f2fc;
}

.intro-headline span {
  opacity: 0;
  filter: blur(8px);
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 45%, transparent 65%);
  mask-image: linear-gradient(90deg, #000 0%, #000 45%, transparent 65%);
  -webkit-mask-size: 260% 100%;
  mask-size: 260% 100%;
  -webkit-mask-position: 100% 0;
  mask-position: 100% 0;
}

.intro-headline span:first-child {
  animation: text-gradient-emerge 1.3s cubic-bezier(0.22, 1, 0.36, 1) 0.5s forwards;
}

.intro-headline-accent {
  background: linear-gradient(
    115deg,
    #f5f3ff 0%,
    #c4b5fd 28%,
    #f9a8d4 55%,
    #7dd3fc 80%,
    #f5f3ff 100%
  );
  background-size: 240% 100%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  color: transparent;
  animation:
    text-gradient-emerge 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.95s forwards,
    gradient-flow 8s ease-in-out infinite;
}

.intro-copy {
  margin: 26px auto 0;
  max-width: 560px;
  font-size: clamp(14px, 1.5vw, 16px);
  line-height: 1.95;
  color: rgba(226, 224, 242, 0.84);
  opacity: 0;
  filter: blur(6px);
  animation: text-fade-reveal 1.2s cubic-bezier(0.22, 1, 0.36, 1) 1.45s forwards;
}

@keyframes text-fade-reveal {
  from {
    opacity: 0;
    filter: blur(6px);
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: translateY(0);
  }
}

@keyframes text-gradient-emerge {
  from {
    opacity: 0;
    filter: blur(8px);
    transform: translateY(18px);
    -webkit-mask-position: 100% 0;
    mask-position: 100% 0;
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: translateY(0);
    -webkit-mask-position: 0% 0;
    mask-position: 0% 0;
  }
}

@keyframes gradient-flow {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

@media (max-width: 640px) {
  .skip-btn {
    top: 18px;
    right: 18px;
    padding: 7px 14px;
  }

  .intro-copy br {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skip-btn,
  .intro-eyebrow,
  .intro-headline span,
  .intro-headline-accent,
  .intro-copy {
    animation: none;
    opacity: 1;
    filter: none;
    -webkit-mask-image: none;
    mask-image: none;
  }
}
</style>
