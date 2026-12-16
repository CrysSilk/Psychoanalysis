<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { CARD_BACK_ART, IMAGERY_CARDS } from '../data/assistantLexicon'

const props = defineProps({
  open: { type: Boolean, default: false },
  card: { type: Object, default: null }
})

const emit = defineEmits(['close', 'accept', 'reroll'])

// 严格互斥状态机：shuffling（洗牌滑行）→ flipping（交叠翻转）→ revealed（结果浮现）
const FLIP_AT_MS = 850
const REVEAL_AT_MS = 1150

const REEL_SLOT_COUNT = 21
const TARGET_SLOT = 10
const REEL_TILTS = [-8, 5, -4, 6, -2, 3, -6, 2, -1, 4, 0, 1, -4, 6, -3, 2, -5, 3, -2, 5, 7]
const reelSlots = Array.from({ length: REEL_SLOT_COUNT }, (_, index) => ({
  index,
  tilt: REEL_TILTS[index],
  distance: Math.abs(index - TARGET_SLOT),
  sideDirection: index < TARGET_SLOT ? -1 : 1,
  isTarget: index === TARGET_SLOT
}))

const modalStars = Array.from({ length: 20 }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 11) % 100}%`,
  top: `${(index * 53 + 7) % 100}%`,
  delay: `${((index % 7) * 0.45).toFixed(2)}s`,
  size: `${1 + (index % 3) * 0.6}px`
}))

const modalRef = ref(null)
const closeButtonRef = ref(null)
const currentCard = ref(null)
const phase = ref('shuffling')
const roundKey = ref(0)
const isInstant = ref(false)
const isResetSnap = ref(false)

let flipTimer = 0
let revealTimer = 0
let startRaf = 0
let sequenceToken = 0
let previousFocus = null
let previousBodyOverflow = ''
let scrollLocked = false
let wasOpen = false

const statusText = computed(() =>
  phase.value === 'shuffling' ? '星盘正在为你洗牌…' : '正在揭开今日意象…'
)

function clearTimersAndFrames() {
  if (flipTimer) window.clearTimeout(flipTimer)
  if (revealTimer) window.clearTimeout(revealTimer)
  if (startRaf) window.cancelAnimationFrame(startRaf)
  flipTimer = 0
  revealTimer = 0
  startRaf = 0
}

function cancelScheduled() {
  sequenceToken += 1
  clearTimersAndFrames()
}

function lockBody() {
  if (scrollLocked) return
  previousBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  scrollLocked = true
}

function unlockBody() {
  if (!scrollLocked) return
  document.body.style.overflow = previousBodyOverflow
  scrollLocked = false
}

function restoreFocus() {
  const target = previousFocus
  previousFocus = null
  nextTick(() => {
    if (target && document.contains(target) && typeof target.focus === 'function') {
      target.focus()
    }
  })
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

function beginDraw(card) {
  if (!card) return

  currentCard.value = card
  isResetSnap.value = false
  isInstant.value = false
  roundKey.value += 1
  phase.value = 'shuffling'

  if (prefersReducedMotion()) {
    isInstant.value = true
    phase.value = 'revealed'
    return
  }

  // 0.85s 交叠触发翻转；再过 0.3s 切到 revealed 渲染文案，翻转在 1.5s 完成
  flipTimer = window.setTimeout(() => {
    flipTimer = 0
    if (phase.value === 'shuffling') phase.value = 'flipping'
  }, FLIP_AT_MS)

  revealTimer = window.setTimeout(() => {
    revealTimer = 0
    if (phase.value === 'flipping') phase.value = 'revealed'
  }, REVEAL_AT_MS)
}

function pickNextCard(previousId) {
  const pool = IMAGERY_CARDS.filter((card) => card.id !== previousId)
  const candidates = pool.length ? pool : IMAGERY_CARDS
  return candidates[Math.floor(Math.random() * candidates.length)] || null
}

// “再抽一张”：同步第一步即销毁结果区并复位卡面与轨道，下一帧才换牌启动新动画
function handleReroll() {
  if (phase.value !== 'revealed') return

  const previousId = currentCard.value?.id || ''

  // 1. 立即清理所有残留定时器与帧回调
  cancelScheduled()
  const token = sequenceToken

  // 2. 同一事件循环内切回 shuffling：结果区 v-if 立即卸载，卡面瞬间复位为背面
  phase.value = 'shuffling'
  isInstant.value = false
  isResetSnap.value = true

  // 通知父级同步 reroll 事件（父级维护的选中 id 仅用于下次打开时的去重）
  emit('reroll')

  // 3. nextTick + requestAnimationFrame 中抽取不同的新牌并启动完整动画
  nextTick(() => {
    if (token !== sequenceToken || !props.open) return
    startRaf = window.requestAnimationFrame(() => {
      startRaf = 0
      if (token !== sequenceToken || !props.open) return
      const nextCard = pickNextCard(previousId)
      if (!nextCard) return
      beginDraw(nextCard)
    })
  })
}

function skipAnimation() {
  if (phase.value === 'revealed') return
  cancelScheduled()
  isResetSnap.value = false
  isInstant.value = true
  phase.value = 'revealed'
}

watch(
  () => props.open,
  (open) => {
    if (open && props.card) {
      if (!wasOpen) {
        previousFocus = document.activeElement
        lockBody()
        wasOpen = true
      }
      cancelScheduled()
      beginDraw(props.card)
      nextTick(() => closeButtonRef.value?.focus())
    } else if (!open && wasOpen) {
      wasOpen = false
      cancelScheduled()
      isResetSnap.value = false
      isInstant.value = false
      phase.value = 'shuffling'
      unlockBody()
      restoreFocus()
    }
  },
  { immediate: true }
)

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab') return

  const container = modalRef.value
  if (!container) return
  const focusable = Array.from(container.querySelectorAll('button:not([disabled])'))
  if (!focusable.length) {
    event.preventDefault()
    return
  }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function handleStageClick(event) {
  if (phase.value === 'revealed') return
  if (event.target instanceof Element && event.target.closest('button')) return
  skipAnimation()
}

function acceptCard() {
  if (!currentCard.value) return
  emit('accept', currentCard.value)
}

function slotStyle(slot) {
  return {
    '--imagery-slot-tilt': `${slot.tilt}deg`,
    '--imagery-slot-opacity': slot.isTarget ? 1 : slot.distance > 4 ? 0.56 : 0.93,
    '--imagery-side-direction': slot.sideDirection
  }
}

onUnmounted(() => {
  cancelScheduled()
  unlockBody()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="imagery-modal-fade">
      <div
        v-if="open && currentCard"
        ref="modalRef"
        class="imagery-modal"
        :class="{
          'is-shuffling': phase === 'shuffling',
          'is-flipping': phase === 'flipping',
          'is-revealed': phase === 'revealed',
          'is-instant': isInstant,
          'is-reset-snap': isResetSnap
        }"
        :data-phase="phase"
        role="dialog"
        aria-modal="true"
        aria-label="今日意象抽卡"
        tabindex="-1"
        @click="handleStageClick"
        @keydown="onKeydown"
      >
        <div class="imagery-modal-veil" aria-hidden="true"></div>

        <div class="imagery-modal-stars" aria-hidden="true">
          <span
            v-for="star in modalStars"
            :key="star.id"
            class="imagery-modal-star"
            :style="{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay
            }"
          ></span>
        </div>

        <button
          ref="closeButtonRef"
          type="button"
          class="imagery-modal-close"
          aria-label="关闭抽卡"
          @click="emit('close')"
        >
          ×
        </button>

        <div class="imagery-modal-stage">
          <div class="imagery-modal-scene">
            <!-- 单一轨道：目标牌始终是中间那一张，不在翻转前销毁或替换 -->
            <div class="imagery-modal-reel" :aria-hidden="phase !== 'revealed'">
              <div class="imagery-modal-reel-aura" aria-hidden="true"></div>
              <div :key="`track-${roundKey}`" class="imagery-modal-reel-track">
                <div
                  v-for="slot in reelSlots"
                  :key="slot.index"
                  class="imagery-modal-reel-card"
                  :class="{ 'is-target': slot.isTarget }"
                  :style="slotStyle(slot)"
                >
                  <template v-if="slot.isTarget">
                    <div class="card-inner">
                      <div class="card-face card-face--back">
                        <img :src="CARD_BACK_ART" alt="" draggable="false" />
                      </div>
                      <div class="card-face card-face--front">
                        <img
                          :src="currentCard.art"
                          :alt="`${currentCard.label} · ${currentCard.subtitle} 意象卡面`"
                          draggable="false"
                        />
                      </div>
                    </div>
                    <span class="imagery-modal-sheen" aria-hidden="true"></span>
                  </template>
                  <img
                    v-else
                    class="imagery-modal-reel-back"
                    :src="CARD_BACK_ART"
                    alt=""
                    draggable="false"
                  />
                </div>
              </div>
            </div>

            <!-- 严格条件渲染：只有 revealed 阶段才挂载结果文案与按钮，洗牌期 DOM 中不存在 -->
            <div v-if="phase === 'revealed' && currentCard" class="imagery-modal-info">
              <p class="imagery-modal-kicker">✦ YOUR IMAGE · 今日意象</p>
              <h2 class="imagery-modal-title">
                <span class="imagery-modal-glyph" aria-hidden="true">{{ currentCard.glyph }}</span>
                {{ currentCard.label }}
                <small>{{ currentCard.subtitle }}</small>
              </h2>
              <p class="imagery-modal-phrase">{{ currentCard.phrase }}</p>

              <div class="imagery-modal-actions">
                <button type="button" class="imagery-modal-accept" @click="acceptCard">
                  收下此意象
                  <span>同步到我的画像</span>
                </button>
                <button type="button" class="imagery-modal-reroll" @click="handleReroll">
                  再抽一张
                </button>
              </div>
            </div>
          </div>

          <p
            v-if="phase !== 'revealed'"
            class="imagery-modal-status"
            role="status"
            aria-live="polite"
          >
            {{ statusText }}
          </p>
        </div>

        <button
          v-if="phase !== 'revealed'"
          type="button"
          class="imagery-modal-skip"
          @click.stop="skipAnimation"
        >
          点击跳过
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.imagery-modal {
  position: fixed;
  z-index: 1200;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 42%, rgba(71, 47, 139, 0.36), transparent 56%),
    radial-gradient(ellipse at 50% 100%, rgba(139, 109, 242, 0.12), transparent 48%),
    rgba(5, 5, 14, 0.86);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  outline: none;
}

.imagery-modal:focus {
  outline: none;
}

.imagery-modal-veil {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 45%, transparent 0, rgba(5, 5, 14, 0.28) 72%);
  pointer-events: none;
}

.imagery-modal-stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.imagery-modal-star {
  position: absolute;
  border-radius: 50%;
  background: #f4e6c2;
  box-shadow: 0 0 8px rgba(230, 201, 148, 0.65);
  opacity: 0.5;
  animation: imagery-modal-twinkle 3.6s ease-in-out infinite;
}

.imagery-modal-close {
  position: absolute;
  top: max(20px, env(safe-area-inset-top));
  right: max(20px, env(safe-area-inset-right));
  z-index: 8;
  display: inline-flex;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(232, 198, 120, 0.35);
  border-radius: 50%;
  background: rgba(15, 12, 34, 0.72);
  color: #e7d9bd;
  font-size: 23px;
  line-height: 1;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.imagery-modal-close:hover {
  border-color: rgba(232, 198, 120, 0.75);
  background: rgba(139, 109, 242, 0.2);
  color: #fff6df;
}

.imagery-modal-stage {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  --imagery-card-w: clamp(112px, min(14vw, 20vh), 164px);
  --imagery-gap: clamp(9px, 1.2vw, 15px);
  --imagery-travel: clamp(1600px, 430vw, 1960px);
  --imagery-info-top: clamp(142px, 19.5vh, 188px);
}

.imagery-modal-scene {
  position: relative;
  width: 100%;
  height: 100%;
}

/* ===== 牌阵轨道：单个 DOM 贯穿始终 ===== */
.imagery-modal-reel {
  position: absolute;
  inset: 0;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 12%, #000 88%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 12%, #000 88%, transparent 100%);
}

.imagery-modal-reel-aura {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(62vw, 600px);
  height: min(50vh, 350px);
  border-radius: 50%;
  background:
    radial-gradient(ellipse at 50% 50%, rgba(139, 109, 242, 0.34), transparent 62%),
    radial-gradient(ellipse at 50% 50%, rgba(230, 201, 148, 0.12), transparent 48%);
  filter: blur(22px);
  transform: translate3d(-50%, -50%, 0);
  pointer-events: none;
}

.imagery-modal-reel-track {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  gap: var(--imagery-gap);
  width: max-content;
  transform: translate3d(calc(-50% + var(--imagery-travel)), -50%, 0) scale(0.94);
  will-change: transform;
  animation: imagery-reel-sprint 0.9s cubic-bezier(0.12, 0.88, 0.22, 1) both;
}

.imagery-modal-reel-card {
  position: relative;
  flex-shrink: 0;
  width: var(--imagery-card-w);
  aspect-ratio: 2 / 3;
  opacity: var(--imagery-slot-opacity, 0.94);
  transform: rotate(var(--imagery-slot-tilt, 0deg));
  transform-origin: center center;
  transition:
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.52s ease;
}

.imagery-modal-reel-card.is-target {
  perspective: 1300px;
  opacity: 1;
  z-index: 2;
  transition:
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.4s ease;
}

.imagery-modal-reel-card.is-target .card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateY(0deg);
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.card-face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: 1px solid rgba(232, 198, 120, 0.62);
  border-radius: 13px;
  background: #0d0b1a;
  box-shadow:
    0 20px 42px rgba(0, 0, 0, 0.46),
    0 0 26px rgba(139, 109, 242, 0.22);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.card-face--back {
  transform: rotateY(0deg) translateZ(0.5px);
}

.card-face--front {
  transform: rotateY(180deg) translateZ(0.5px);
}

.card-face img,
.imagery-modal-reel-back {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
}

.imagery-modal-reel-back {
  overflow: hidden;
  border: 1px solid rgba(232, 198, 120, 0.3);
  border-radius: 13px;
  background: #0d0b1a;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.4), 0 0 16px rgba(139, 109, 242, 0.1);
}

/* 翻转时斜向掠过的金色 sheen 高光 */
.imagery-modal-sheen {
  position: absolute;
  inset: 0;
  z-index: 4;
  overflow: hidden;
  border-radius: 13px;
  pointer-events: none;
}

.imagery-modal-sheen::before {
  position: absolute;
  top: -30%;
  left: 0;
  width: 46%;
  height: 160%;
  background: linear-gradient(
    100deg,
    rgba(255, 245, 220, 0) 0%,
    rgba(255, 242, 210, 0.12) 26%,
    rgba(255, 245, 222, 0.72) 50%,
    rgba(255, 242, 210, 0.14) 74%,
    rgba(255, 245, 220, 0) 100%
  );
  content: '';
  opacity: 0;
  transform: translate3d(-220%, 0, 0) rotate(16deg);
  will-change: transform, opacity;
}

/* ===== flipping / revealed：OVERLAP 同步触发退场 + 目标牌放大翻转 ===== */
.imagery-modal.is-flipping .imagery-modal-reel-card:not(.is-target),
.imagery-modal.is-revealed .imagery-modal-reel-card:not(.is-target) {
  opacity: 0;
  transform:
    translate3d(calc(var(--imagery-side-direction) * 190px), 0, 0)
    scale(0.85)
    rotate(var(--imagery-slot-tilt, 0deg));
}

.imagery-modal.is-flipping .imagery-modal-reel-card.is-target,
.imagery-modal.is-revealed .imagery-modal-reel-card.is-target {
  transform: scale(1.18) rotate(0deg);
}

.imagery-modal.is-flipping .imagery-modal-reel-card.is-target .card-inner,
.imagery-modal.is-revealed .imagery-modal-reel-card.is-target .card-inner {
  transform: rotateY(180deg);
}

.imagery-modal.is-flipping .imagery-modal-sheen::before,
.imagery-modal.is-revealed .imagery-modal-sheen::before {
  animation: imagery-sheen-sweep 0.46s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both;
}

/* ===== 信息区：仅 revealed 阶段渲染，并柔和上浮淡入 ===== */
.imagery-modal-info {
  position: absolute;
  top: calc(50% + var(--imagery-info-top));
  left: 50%;
  z-index: 5;
  display: flex;
  width: min(520px, calc(100vw - 32px));
  flex-direction: column;
  align-items: center;
  gap: 7px;
  text-align: center;
  opacity: 0;
  transform: translate(-50%, 10px);
  animation: imagery-info-rise 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.imagery-modal-kicker {
  margin: 0;
  color: #cbbcf7;
  font-size: 10.5px;
  letter-spacing: 0.2em;
}

.imagery-modal-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 6px 9px;
  margin: 0;
  color: #f7f2e6;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(28px, 3.8vw, 40px);
  font-weight: 400;
  line-height: 1.25;
}

.imagery-modal-glyph {
  color: #f0d59f;
  font-size: 0.72em;
  text-shadow: 0 0 18px rgba(230, 201, 148, 0.55);
}

.imagery-modal-title small {
  color: #b4a8d9;
  font-family: 'DM Sans', Arial, 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.14em;
}

.imagery-modal-phrase {
  margin: 2px 0 5px;
  color: #e9dfc6;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(15px, 1.8vw, 18px);
  line-height: 1.7;
}

.imagery-modal-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 4px;
}

.imagery-modal-accept {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 0 18px;
  border: 1px solid rgba(255, 240, 210, 0.55);
  border-radius: 999px;
  background: linear-gradient(135deg, #f0d59a, #d9ae69 58%, #b98a58);
  color: #1c1227;
  font-size: 13.5px;
  font-weight: 600;
  box-shadow: 0 10px 28px rgba(230, 201, 148, 0.26), 0 0 22px rgba(139, 109, 242, 0.16);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
}

.imagery-modal-accept span {
  font-size: 11px;
  font-weight: 400;
  opacity: 0.72;
}

.imagery-modal-accept:hover {
  filter: brightness(1.06);
  box-shadow: 0 14px 34px rgba(230, 201, 148, 0.35), 0 0 28px rgba(139, 109, 242, 0.24);
  transform: translateY(-1px);
}

.imagery-modal-reroll,
.imagery-modal-skip {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid rgba(182, 168, 255, 0.34);
  border-radius: 999px;
  background: rgba(18, 15, 38, 0.7);
  color: #c9c0e9;
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.imagery-modal-reroll {
  min-height: 44px;
}

.imagery-modal-reroll:hover,
.imagery-modal-skip:hover {
  border-color: rgba(214, 205, 255, 0.68);
  background: rgba(139, 109, 242, 0.2);
  color: #fff;
}

.imagery-modal-status {
  position: absolute;
  bottom: max(74px, 10vh);
  left: 50%;
  margin: 0;
  color: #b8b0d8;
  font-size: 12.5px;
  letter-spacing: 0.08em;
  white-space: nowrap;
  transform: translateX(-50%);
}

.imagery-modal-skip {
  position: absolute;
  bottom: max(22px, env(safe-area-inset-bottom));
  left: 50%;
  z-index: 4;
  transform: translateX(-50%);
}

.imagery-modal button:focus-visible {
  outline: 2px solid rgba(232, 198, 120, 0.85);
  outline-offset: 3px;
}

.imagery-modal-fade-enter-active,
.imagery-modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.imagery-modal-fade-enter-from,
.imagery-modal-fade-leave-to {
  opacity: 0;
}

/* 同步复位：再抽一张的第一帧，强制背面朝上 + 轨道归零 + 关闭一切过渡 */
.imagery-modal.is-reset-snap .imagery-modal-reel-track {
  animation: none !important;
  transition: none !important;
  transform: translate3d(calc(-50% + var(--imagery-travel)), -50%, 0) scale(0.94) !important;
}

.imagery-modal.is-reset-snap .imagery-modal-reel-card,
.imagery-modal.is-reset-snap .imagery-modal-reel-card *,
.imagery-modal.is-reset-snap .imagery-modal-sheen::before {
  transition: none !important;
  animation: none !important;
}

.imagery-modal.is-reset-snap .imagery-modal-reel-card.is-target {
  opacity: 1 !important;
  transform: rotate(0deg) !important;
}

.imagery-modal.is-reset-snap .imagery-modal-reel-card.is-target .card-inner {
  transform: rotateY(0deg) !important;
}

.imagery-modal.is-reset-snap .imagery-modal-reel-card:not(.is-target) {
  opacity: var(--imagery-slot-opacity, 0.94) !important;
  transform: rotate(var(--imagery-slot-tilt, 0deg)) !important;
}

.imagery-modal.is-reset-snap .imagery-modal-sheen::before {
  opacity: 0 !important;
}

/* 跳过 / 减弱动画：直接落位到最终状态 */
.imagery-modal.is-instant .imagery-modal-reel-track {
  animation: none;
  transform: translate3d(-50%, -50%, 0);
}

.imagery-modal.is-instant .imagery-modal-reel-card,
.imagery-modal.is-instant .imagery-modal-reel-card.is-target .card-inner {
  transition: none;
}

.imagery-modal.is-instant .imagery-modal-reel-card:not(.is-target) {
  opacity: 0;
  transform:
    translate3d(calc(var(--imagery-side-direction) * 190px), 0, 0)
    scale(0.85)
    rotate(var(--imagery-slot-tilt, 0deg));
}

.imagery-modal.is-instant .imagery-modal-reel-card.is-target {
  transform: scale(1.18) rotate(0deg);
}

.imagery-modal.is-instant .imagery-modal-reel-card.is-target .card-inner {
  transform: rotateY(180deg);
}

.imagery-modal.is-instant .imagery-modal-sheen::before {
  animation: none;
  opacity: 0;
}

.imagery-modal.is-instant .imagery-modal-info {
  opacity: 1;
  transform: translate(-50%, 0);
  animation: none;
}

@keyframes imagery-reel-sprint {
  0% {
    transform: translate3d(calc(-50% + var(--imagery-travel)), -50%, 0) scale(0.94);
  }
  100% {
    transform: translate3d(-50%, -50%, 0) scale(1);
  }
}

@keyframes imagery-sheen-sweep {
  0% {
    opacity: 0;
    transform: translate3d(-220%, 0, 0) rotate(16deg);
  }
  18% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate3d(370%, 0, 0) rotate(16deg);
  }
}

@keyframes imagery-info-rise {
  from {
    opacity: 0;
    transform: translate(-50%, 10px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}

@keyframes imagery-modal-twinkle {
  0%,
  100% {
    opacity: 0.24;
    transform: scale(0.82);
  }
  50% {
    opacity: 0.82;
    transform: scale(1.15);
  }
}

@media (max-width: 600px) {
  .imagery-modal {
    padding: 16px;
  }

  .imagery-modal-stage {
    --imagery-card-w: clamp(98px, 26vw, 126px);
    --imagery-gap: 10px;
    --imagery-travel: 1600px;
    --imagery-info-top: clamp(130px, 18vh, 170px);
  }

  .imagery-modal-title {
    font-size: 28px;
  }

  .imagery-modal-title small {
    flex-basis: 100%;
  }

  .imagery-modal-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    max-width: 286px;
  }

  .imagery-modal-accept {
    flex-direction: column;
    gap: 1px;
    padding: 8px 16px;
  }

  .imagery-modal-reroll {
    width: 100%;
  }
}

@media (max-height: 640px) {
  .imagery-modal-stage {
    --imagery-card-w: clamp(94px, min(12vw, 21vh), 126px);
    --imagery-info-top: clamp(116px, 22vh, 142px);
  }

  .imagery-modal-title {
    font-size: 26px;
  }

  .imagery-modal-phrase {
    font-size: 14px;
  }

  .imagery-modal-accept,
  .imagery-modal-reroll {
    min-height: 38px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .imagery-modal-reel-track,
  .imagery-modal-reel-card,
  .imagery-modal-reel-card.is-target .card-inner,
  .imagery-modal-info,
  .imagery-modal-sheen::before,
  .imagery-modal-fade-enter-active,
  .imagery-modal-fade-leave-active {
    animation: none;
    transition: none;
  }

  .imagery-modal-info {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  .imagery-modal-star {
    animation: none;
    opacity: 0.45;
  }
}
</style>
