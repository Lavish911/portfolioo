import Lenis from 'lenis'

let lenis = null
let rafId = 0

export function initLenis() {
  if (lenis) return lenis
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  })
  const raf = (time) => {
    try {
      if (lenis) lenis.raf(time)
    } catch (e) {
      console.error('[Lenis] raf error:', e)
    } finally {
      if (lenis) rafId = requestAnimationFrame(raf)
    }
  }
  rafId = requestAnimationFrame(raf)
  return lenis
}

export function destroyLenis() {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
  if (lenis) {
    lenis.destroy()
    lenis = null
  }
}

export function scrollToId(id) {
  if (lenis) {
    lenis.scrollTo(id, { offset: -80, duration: 1.3 })
  } else {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }
}

export function stopScroll() {
  lenis?.stop()
}

export function startScroll() {
  lenis?.start()
}
