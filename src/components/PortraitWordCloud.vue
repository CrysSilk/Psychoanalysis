<script setup>
import { computed } from 'vue'

const props = defineProps({
  words: { type: Array, default: () => [] }
})

const styledWords = computed(() => {
  const total = props.words.length || 1
  return props.words.map((word, index) => {
    const weight = Math.min(1, Math.max(0.35, Number(word.weight) || 0.5))
    const fontSize = (0.88 + weight * 0.62).toFixed(2)
    const tilts = [-4, 2, -1.5, 3, -2.5, 1.5, 0]
    const tilt = tilts[index % tilts.length]
    return {
      ...word,
      key: `${word.kind || 'word'}-${word.label}-${index}`,
      style: {
        fontSize: `${fontSize}rem`,
        '--portrait-cloud-tilt': `${tilt}deg`,
        animationDelay: `${((index % 9) * 0.42).toFixed(2)}s`,
        animationDuration: `${(4.2 + (index % 5) * 0.45).toFixed(2)}s`,
        zIndex: Math.round(weight * 10)
      },
      emphasized: weight >= 0.86 || index === 0,
      isLast: index === total - 1
    }
  })
})
</script>

<template>
  <div class="portrait-cloud" role="list" aria-label="潜意识意象与情绪词云">
    <span
      v-for="word in styledWords"
      :key="word.key"
      class="portrait-cloud-word"
      :class="[`portrait-cloud-word--${word.kind || 'theme'}`, { 'is-emphasized': word.emphasized }]"
      :style="word.style"
      role="listitem"
    >
      <span v-if="word.emphasized" class="portrait-cloud-spark" aria-hidden="true">✦</span>
      <span class="portrait-cloud-label">{{ word.label }}</span>
    </span>
  </div>
</template>

<style scoped>
.portrait-cloud {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px 12px;
  min-height: 190px;
  padding: 26px 22px;
  border: 1px solid rgba(209, 199, 255, 0.12);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 50% 45%, rgba(92, 73, 152, 0.18), transparent 66%),
    radial-gradient(ellipse at 16% 18%, rgba(230, 201, 148, 0.06), transparent 36%),
    rgba(10, 14, 27, 0.62);
  overflow: hidden;
}

.portrait-cloud::before,
.portrait-cloud::after {
  position: absolute;
  border-radius: 50%;
  content: '';
  pointer-events: none;
}

.portrait-cloud::before {
  top: -70px;
  right: -40px;
  width: 190px;
  height: 190px;
  background: radial-gradient(circle, rgba(128, 111, 220, 0.14), transparent 68%);
}

.portrait-cloud::after {
  bottom: -80px;
  left: -50px;
  width: 210px;
  height: 210px;
  background: radial-gradient(circle, rgba(90, 120, 190, 0.12), transparent 68%);
}

.portrait-cloud-word {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 0.28em 0.72em;
  border: 1px solid rgba(182, 168, 255, 0.22);
  border-radius: 999px;
  background: rgba(22, 27, 45, 0.62);
  color: #c9c2e6;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: 0.02em;
  white-space: nowrap;
  transform: rotate(var(--portrait-cloud-tilt, 0deg));
  transition: transform 0.25s, border-color 0.25s, background 0.25s;
  animation-name: portrait-cloud-breathe;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.portrait-cloud-word:hover {
  z-index: 20;
  border-color: rgba(214, 205, 255, 0.6);
  background: rgba(49, 48, 82, 0.78);
  transform: rotate(0deg) translateY(-2px) scale(1.04);
}

.portrait-cloud-label {
  display: inline-block;
}

.portrait-cloud-spark {
  color: rgba(230, 201, 148, 0.9);
  font-size: 0.62em;
  text-shadow: 0 0 10px rgba(230, 201, 148, 0.65);
}

.portrait-cloud-word--theme {
  border-color: rgba(169, 154, 244, 0.32);
  color: #d9d2fb;
}

.portrait-cloud-word--dream {
  border-color: rgba(230, 201, 148, 0.38);
  background: rgba(52, 43, 36, 0.46);
  color: #efd8aa;
}

.portrait-cloud-word--emotion {
  border-color: rgba(157, 192, 255, 0.3);
  color: #bfd4ff;
}

.portrait-cloud-word--custom {
  border-color: rgba(236, 168, 202, 0.36);
  background: rgba(58, 35, 54, 0.38);
  color: #f0c6df;
}

.portrait-cloud-word--imagery {
  border-color: rgba(230, 201, 148, 0.5);
  background: linear-gradient(135deg, rgba(72, 57, 36, 0.58), rgba(39, 34, 62, 0.58));
  color: #f5e2bb;
}

.portrait-cloud-word--route,
.portrait-cloud-word--direction {
  color: #b8c4e8;
}

.portrait-cloud-word--spectrum {
  border-color: rgba(156, 210, 206, 0.34);
  color: #b5dedc;
}

.portrait-cloud-word.is-emphasized {
  box-shadow: 0 0 20px rgba(169, 154, 244, 0.14);
}

@keyframes portrait-cloud-breathe {
  0%,
  100% {
    opacity: 0.78;
    filter: brightness(0.96);
  }
  50% {
    opacity: 1;
    filter: brightness(1.1);
  }
}

@media (max-width: 600px) {
  .portrait-cloud {
    min-height: 160px;
    padding: 22px 14px;
    gap: 8px 9px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portrait-cloud-word {
    animation: none;
    opacity: 0.92;
  }

  .portrait-cloud-word,
  .portrait-cloud-word:hover {
    transition: none;
  }
}
</style>
