<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref(null)

let context
let particles = []
let width = 0
let height = 0
let pixelRatio = 1
let frameId = 0
let previousTime = 0
let reducedMotion = false
let motionQuery

function createParticle() {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.1 + 0.35,
    speedX: (Math.random() - 0.5) * 0.22,
    speedY: (Math.random() - 0.5) * 0.18,
    phase: Math.random() * Math.PI * 2,
    twinkleSpeed: Math.random() * 0.0007 + 0.0002,
    violet: Math.random() > 0.55
  }
}

function draw(time = 0, delta = 0) {
  if (!context) return

  context.clearRect(0, 0, width, height)

  for (const particle of particles) {
    if (!reducedMotion) {
      particle.x += particle.speedX * delta
      particle.y += particle.speedY * delta

      if (particle.x < -4) particle.x = width + 4
      if (particle.x > width + 4) particle.x = -4
      if (particle.y < -4) particle.y = height + 4
      if (particle.y > height + 4) particle.y = -4
    }

    const twinkle = reducedMotion
      ? 0.52
      : 0.28 + (Math.sin(time * particle.twinkleSpeed + particle.phase) + 1) * 0.27

    context.globalAlpha = twinkle
    context.fillStyle = particle.violet ? '#beaeff' : '#e0e7ff'
    const size = particle.radius * 2
    context.fillRect(particle.x - particle.radius, particle.y - particle.radius, size, size)
  }

  context.globalAlpha = 1
}

const FRAME_INTERVAL = 1000 / 20

function animate(time) {
  frameId = window.requestAnimationFrame(animate)
  if (previousTime && time - previousTime < FRAME_INTERVAL) return

  const delta = previousTime ? Math.min(time - previousTime, 80) : 50
  previousTime = time
  draw(time, delta)
}

function stopAnimation() {
  if (frameId) {
    window.cancelAnimationFrame(frameId)
    frameId = 0
  }
  previousTime = 0
}

function startAnimation() {
  if (!reducedMotion && !document.hidden && !frameId) {
    frameId = window.requestAnimationFrame(animate)
  }
}

function resizeCanvas() {
  const element = canvas.value
  if (!element) return

  stopAnimation()
  width = window.innerWidth
  height = window.innerHeight
  pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25)
  element.width = Math.round(width * pixelRatio)
  element.height = Math.round(height * pixelRatio)
  context = element.getContext('2d')
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

  const count = Math.max(20, Math.min(46, Math.round((width * height) / 32000)))
  particles = Array.from({ length: count }, createParticle)
  draw()
  startAnimation()
}

function handleMotionChange(event) {
  reducedMotion = event.matches
  stopAnimation()
  draw()
  startAnimation()
}

function handleVisibilityChange() {
  if (document.hidden) {
    stopAnimation()
  } else {
    startAnimation()
  }
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', handleMotionChange)
  window.addEventListener('resize', resizeCanvas, { passive: true })
  document.addEventListener('visibilitychange', handleVisibilityChange)
  resizeCanvas()
})

onUnmounted(() => {
  stopAnimation()
  motionQuery?.removeEventListener('change', handleMotionChange)
  window.removeEventListener('resize', resizeCanvas)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<template>
  <div class="universe-background" aria-hidden="true">
    <canvas ref="canvas"></canvas>
  </div>
</template>
