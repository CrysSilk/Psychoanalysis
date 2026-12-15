<script setup>
import { computed } from 'vue'

const props = defineProps({
  mechanisms: { type: Array, default: () => [] }
})

const ranked = computed(() => {
  const max = Math.max(...props.mechanisms.map((item) => Number(item.score) || 0), 0)
  return props.mechanisms.slice(0, 3).map((item, index) => ({
    ...item,
    rank: String(index + 1).padStart(2, '0'),
    level: max > 0 ? Math.max(8, Math.round(((Number(item.score) || 0) / max) * 100)) : 0
  }))
})
</script>

<template>
  <div class="portrait-mech">
    <article
      v-for="(item, index) in ranked"
      :key="item.code"
      class="portrait-mech-item"
      :class="`portrait-mech-item--${index}`"
    >
      <div class="portrait-mech-head">
        <span class="portrait-mech-rank">{{ item.rank }}</span>
        <div class="portrait-mech-title-wrap">
          <h4>{{ item.name }}</h4>
          <p class="portrait-mech-plain">{{ item.plain }}</p>
        </div>
      </div>

      <div
        class="portrait-mech-track"
        role="img"
        :aria-label="`${item.name}相对活跃度：第 ${index + 1} 位`"
      >
        <span
          class="portrait-mech-fill"
          :style="{
            '--portrait-mech-level': `${item.level}%`,
            animationDelay: `${index * 0.14}s`
          }"
        >
          <span class="portrait-mech-star" aria-hidden="true">✦</span>
        </span>
      </div>

      <details class="portrait-mech-disclosure">
        <summary>查看理论原典</summary>
        <div class="portrait-mech-classic">
          <p v-if="item.reasons?.[0]" class="portrait-mech-reason">{{ item.reasons[0] }}</p>
          <p>{{ item.desc }}</p>
          <p v-if="item.category || item.proposer" class="portrait-mech-meta">
            <span v-if="item.category">{{ item.category }}</span>
            <span v-if="item.proposer">提出 / 关联：{{ item.proposer }}</span>
          </p>
        </div>
      </details>
    </article>
  </div>
</template>

<style scoped>
.portrait-mech {
  display: grid;
  gap: 14px;
}

.portrait-mech-item {
  position: relative;
  padding: 18px 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 100% 0%, rgba(90, 72, 150, 0.14), transparent 55%),
    rgba(14, 18, 34, 0.66);
  transition: border-color 0.25s, transform 0.25s;
}

.portrait-mech-item:hover {
  border-color: var(--line-strong);
  transform: translateY(-2px);
}

.portrait-mech-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.portrait-mech-rank {
  flex-shrink: 0;
  padding-top: 2px;
  color: rgba(230, 201, 148, 0.78);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 16px;
  line-height: 1.4;
}

.portrait-mech-title-wrap {
  min-width: 0;
  flex: 1;
}

.portrait-mech-title-wrap h4 {
  margin: 0;
  color: #f0eef8;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 20px;
  font-weight: 400;
  line-height: 1.3;
}

.portrait-mech-plain {
  margin: 4px 0 0;
  color: #b4bac9;
  font-size: 13.5px;
  line-height: 1.65;
}

.portrait-mech-track {
  position: relative;
  height: 7px;
  margin: 14px 0 2px;
  border-radius: 999px;
  background: rgba(169, 154, 244, 0.1);
  box-shadow: inset 0 0 0 1px rgba(209, 199, 255, 0.06);
}

.portrait-mech-fill {
  position: relative;
  display: block;
  width: var(--portrait-mech-level, 8%);
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, rgba(126, 148, 220, 0.72), rgba(169, 154, 244, 0.95) 58%, rgba(230, 201, 148, 0.95));
  box-shadow: 0 0 16px rgba(169, 154, 244, 0.32);
  transform-origin: left center;
  animation: portrait-mech-grow 0.95s cubic-bezier(0.22, 0.8, 0.3, 1) both;
}

.portrait-mech-item--1 .portrait-mech-fill {
  background: linear-gradient(90deg, rgba(105, 127, 192, 0.7), rgba(150, 161, 236, 0.92) 62%, rgba(196, 190, 255, 0.9));
}

.portrait-mech-item--2 .portrait-mech-fill {
  background: linear-gradient(90deg, rgba(95, 114, 166, 0.65), rgba(142, 158, 210, 0.88));
}

.portrait-mech-star {
  position: absolute;
  top: 50%;
  right: -5px;
  color: #f6dfb4;
  font-size: 13px;
  line-height: 1;
  text-shadow: 0 0 10px rgba(230, 201, 148, 0.75), 0 0 22px rgba(169, 154, 244, 0.5);
  transform: translate(50%, -50%);
  animation: portrait-mech-twinkle 2.8s ease-in-out infinite;
}

.portrait-mech-reason {
  margin: 0 0 7px;
  color: #a79fce;
  font-size: 12px;
  line-height: 1.65;
}

.portrait-mech-disclosure {
  margin-top: 10px;
}

.portrait-mech-disclosure summary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #a79fce;
  font-size: 12px;
  line-height: 1.5;
  cursor: pointer;
  list-style: none;
  transition: color 0.2s;
}

.portrait-mech-disclosure summary::-webkit-details-marker {
  display: none;
}

.portrait-mech-disclosure summary::before {
  color: var(--gold-soft);
  content: '＋';
  font-size: 11px;
}

.portrait-mech-disclosure[open] summary::before {
  content: '－';
}

.portrait-mech-disclosure summary:hover {
  color: #e4defb;
}

.portrait-mech-disclosure summary:focus-visible {
  outline: 2px solid rgba(182, 168, 255, 0.72);
  outline-offset: 3px;
  border-radius: 4px;
}

.portrait-mech-classic {
  margin-top: 10px;
  padding: 12px 14px;
  border-left: 2px solid rgba(182, 168, 255, 0.35);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: rgba(9, 13, 24, 0.42);
}

.portrait-mech-classic p {
  margin: 0;
  color: #9298ab;
  font-size: 12px;
  line-height: 1.75;
}

.portrait-mech-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  margin-top: 7px !important;
  color: #7f869b !important;
  font-size: 11px !important;
}

@keyframes portrait-mech-grow {
  from {
    width: 0;
    opacity: 0.4;
  }
  to {
    width: var(--portrait-mech-level, 8%);
    opacity: 1;
  }
}

@keyframes portrait-mech-twinkle {
  0%,
  100% {
    opacity: 0.72;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portrait-mech-fill,
  .portrait-mech-star {
    animation: none;
  }

  .portrait-mech-item {
    transition: none;
  }
}
</style>
