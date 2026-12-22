import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

let lenis: Lenis | null = null

/** Lenis smooth scroll driven by the GSAP ticker. Skipped for reduced motion. Returns cleanup. */
export function startSmoothScroll() {
  if (reducedMotion()) return () => {}
  const l = (lenis = new Lenis())
  const tick = (t: number) => l.raf(t * 1000)
  l.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    l.destroy()
    lenis = null
  }
}

export function scrollToTop(immediate = false) {
  if (lenis && !immediate) return lenis.scrollTo(0, { force: true, duration: 1.8 })
  // Lenis skips a jump when it thinks it is already there, so move the page itself too.
  window.scrollTo(0, 0)
  lenis?.scrollTo(0, { immediate: true, force: true })
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
}

// The intro runs once per page load; scenes that wait for it subscribe here.
let ready = false
const waiting = new Set<() => void>()
export function onReady(fn: () => void) {
  if (ready) {
    fn()
    return () => {}
  }
  waiting.add(fn)
  return () => void waiting.delete(fn)
}
export function markReady() {
  if (ready) return
  ready = true
  waiting.forEach((fn) => fn())
  waiting.clear()
}
export const isReady = () => ready
