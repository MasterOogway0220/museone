import { useEffect, useRef } from 'react'
import { claimGhost } from '../lib/ghosts'
import { mountInkWord, type InkWord } from '../lib/inkWord'
import { clamp01, gsap, onReady, reducedMotion } from '../lib/motion'

const BLACK: [number, number, number] = [0.07, 0.07, 0.07]
const BLUE: [number, number, number] = [0.227, 0.122, 1]
const Hash = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" /></svg>

/** The wordmark is set, scaled and coloured by the two cursors, then stays as wet ink. */
export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current!
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!
    const canvas = $<HTMLCanvasElement>('.hero__ink')
    const h1 = $('.hero__word')
    const letters = [...h1.querySelectorAll<HTMLElement>('span')]
    const box = $('.build__box')
    const size = $('.build__size')
    const palette = $('.build__palette')
    const state = { scale: 1, mix: 1, drop: 0 }
    let ink: InkWord | null = null

    const wordRect = () => {
      const r = letters.map((l) => l.getBoundingClientRect())
      const host = el.getBoundingClientRect()
      const [l, t] = [Math.min(...r.map((q) => q.left)), Math.min(...r.map((q) => q.top))]
      const [R, b] = [Math.max(...r.map((q) => q.right)), Math.max(...r.map((q) => q.bottom))]
      return { x: l - host.left, y: t - host.top, w: R - l, h: b - t }
    }
    let rect = { x: 0, y: 0, w: 0, h: 0 }
    const measure = () => {
      // The fallback text carries the transform itself, so read the layout without it.
      h1.style.transform = ''
      rect = wordRect()
    }
    const sync = () => {
      const { scale, mix, drop } = state
      const y = -drop * innerHeight * 0.7
      canvas.style.transform = `translateY(${y}px)`
      if (ink) {
        ink.scale = scale
        ink.color = BLACK.map((v, i) => v + (BLUE[i] - v) * mix) as typeof BLUE
      } else {
        h1.style.transform = `translateY(${y}px) scale(${scale})`
      }
      const w = rect.w * scale + 16
      const h = rect.h * scale + 16
      box.style.width = `${w}px`
      box.style.height = `${h}px`
      box.style.transform = `translate(${rect.x + rect.w / 2 - w / 2}px, ${rect.y + rect.h / 2 - h / 2}px)`
      size.textContent = `Bricolage · ${Math.round(parseFloat(getComputedStyle(letters[0]).fontSize) * scale)} px`
    }
    const corner = () => {
      const b = box.getBoundingClientRect()
      return { x: b.right - 2, y: b.bottom - 2 }
    }

    const ctx = gsap.context(() => {})
    const build = () => {
      try {
        ink = mountInkWord(canvas, letters)
      } catch (e) {
        console.error('ink canvas failed, showing plain text', e)
      }
      el.classList.toggle('is-ink', !!ink)
      measure()
      if (reducedMotion() || scrollY > innerHeight / 2) {
        el.classList.add('is-built')
        return sync()
      }
      const on = (s: string, v: boolean) => () => $(s).classList.toggle('is-on', v)
      Object.assign(state, { scale: 0.42, mix: 0, drop: 1 })
      sync()
      ctx.add(() => {
        gsap.timeline({ onUpdate: sync })
          .call(on('.build__frame', true))
          .call(() => claimGhost('design', 'hero', { at: () => ({ x: innerWidth * 0.52, y: innerHeight * 0.52 }), say: 'Bricolage, extra bold' }))
          .set(canvas, { opacity: 1 }, 0.25)
          .set(h1, { opacity: 1 }, 0.25)
          .to(state, { drop: 0, duration: 0.8, ease: 'back.out(1.2)' }, 0.25)
          .call(() => {
            on('.build__box', true)()
            claimGhost('code', 'hero', { at: corner })
          }, [], 1.1)
          .to(state, { scale: 1, duration: 1.1, ease: 'power3.inOut' }, 1.7)
          .call(() => {
            palette.classList.add('is-on')
            claimGhost('design', 'hero', { at: () => { const b = palette.getBoundingClientRect(); return { x: b.right - 18, y: b.top + 20 } } })
          }, [], 2.8)
          .call(() => {
            palette.classList.add('is-picked')
            claimGhost('design', 'hero', { at: () => { const b = palette.getBoundingClientRect(); return { x: b.right - 18, y: b.top + 20 } }, say: 'This blue.' })
          }, [], 3.5)
          .to(state, { mix: 1, duration: 0.4 }, 3.5)
          .call(() => {
            palette.classList.remove('is-on')
            on('.build__box', false)()
            on('.build__frame', false)()
            claimGhost('design', 'hero', null)
            claimGhost('code', 'hero', { say: 'Done. Pull the corners.' })
            el.classList.add('is-built')
          }, [], 4.5)
          .call(() => claimGhost('code', 'hero', null), [], 7)
      })
    }
    const off = onReady(build)

    // Once built, hovering the word brings the frame back and its corners resize the word.
    let dragging = false
    const hover = (e: PointerEvent) => {
      if (dragging || !el.classList.contains('is-built')) return
      const b = box.getBoundingClientRect()
      const near = e.pointerType === 'mouse' && e.clientX > b.left - 24 && e.clientX < b.right + 24 && e.clientY > b.top - 24 && e.clientY < b.bottom + 24
      box.classList.toggle('is-on', near)
      box.classList.toggle('is-live', near)
    }
    const grab = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('[data-handle]')) return
      e.preventDefault()
      dragging = true
      const cx = rect.x + rect.w / 2
      const drag = (m: PointerEvent) => {
        state.scale = 0.25 + clamp01((Math.abs(m.clientX - el.getBoundingClientRect().left - cx) / (rect.w / 2) - 0.25) / 0.85) * 0.85
        sync()
      }
      const drop = () => {
        dragging = false
        removeEventListener('pointermove', drag)
        removeEventListener('pointercancel', drop)
        ctx.add(() => { gsap.to(state, { scale: 1, duration: 1, ease: 'elastic.out(1, .5)', onUpdate: sync }) })
      }
      addEventListener('pointermove', drag)
      addEventListener('pointerup', drop, { once: true })
      addEventListener('pointercancel', drop, { once: true })
    }
    const resize = () => {
      measure()
      sync()
    }
    addEventListener('pointermove', hover, { passive: true })
    addEventListener('resize', resize)
    box.addEventListener('pointerdown', grab)
    return () => {
      off()
      ctx.revert()
      ink?.destroy()
      claimGhost('code', 'hero', null)
      claimGhost('design', 'hero', null)
      removeEventListener('pointermove', hover)
      removeEventListener('resize', resize)
      box.removeEventListener('pointerdown', grab)
    }
  }, [])

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title">
      <canvas className="hero__ink" aria-hidden="true" />
      <div className="build" aria-hidden="true">
        <div className="build__frame"><span className="build__name mono"><Hash />Hero · <em /></span></div>
        <div className="build__box">
          {['nw', 'ne', 'sw', 'se'].map((h) => <i key={h} data-handle={h} />)}
          <span className="build__size mono" />
        </div>
        <div className="build__palette">{['#121212', '#ff5b2e', '#3a1fff'].map((c) => <b key={c} style={{ background: c }} />)}</div>
      </div>
      <div className="hero__inner">
        <p className="hero__kicker mono"><span>Design · Development · Marketing</span><span>Three-person studio</span></p>
        <h1 className="hero__word" id="hero-title" aria-label="MuseOne">{[...'museone'].map((c, i) => <span key={i} aria-hidden="true">{c}</span>)}</h1>
        <div className="hero__meta">
          <p className="hero__claim">Build. Create.{' '}<span className="hero__mark">Deliver.<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M5 13C70 5 130 20 190 12S270 9 295 12" /></svg></span></p>
          <p className="mono hero__scroll">Scroll <span aria-hidden="true">↓</span></p>
        </div>
      </div>
    </section>
  )
}
