import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { nav, projects, services } from '../content'
import { mountGlyphs } from '../lib/glyphs'
import { whileVisible } from '../lib/gl'
import { reducedMotion, scrollToTop } from '../lib/motion'

export default function Footer() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current!
    // Taller than the screen: let the extra scroll before the foot sticks.
    const fit = () => el.style.setProperty('--over', `${Math.max(0, el.offsetHeight - innerHeight)}px`)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    addEventListener('resize', fit)
    let unmount = () => {}
    try {
      unmount = mountGlyphs(el.querySelector('canvas')!, { cell: [5, 8] })
    } catch (e) {
      console.error('footer hands failed to start', e)
    }
    // Light travels through the outlined name, after the pointer or on its own.
    const word = el.querySelector<HTMLElement>('.foot__word')!
    const to = { x: 0, y: 0, live: 0 }
    const now = { x: 0, y: 120 }
    const move = (e: PointerEvent) => {
      const r = word.getBoundingClientRect()
      to.x = e.clientX - r.left
      to.y = e.clientY - r.top
      to.live = to.y > -60 ? performance.now() : 0
    }
    addEventListener('pointermove', move, { passive: true })
    const stop = reducedMotion() ? () => {} : whileVisible(word, (t, dt) => {
      const w = word.offsetWidth
      const idle = performance.now() - to.live > 2500
      const x = idle ? w * (0.5 + 0.55 * Math.sin(t * 0.35)) : to.x
      const y = idle ? word.offsetHeight * (0.5 + 0.3 * Math.sin(t * 0.9)) : to.y
      const k = 1 - Math.exp(-dt * (idle ? 1.2 : 5))
      now.x += (x - now.x) * k
      now.y += (y - now.y) * k
      word.style.setProperty('--gx', `${now.x}px`)
      word.style.setProperty('--gy', `${now.y}px`)
    })
    return () => {
      ro.disconnect()
      removeEventListener('resize', fit)
      removeEventListener('pointermove', move)
      unmount()
      stop()
    }
  }, [])

  const clients = projects.filter((p, i) => projects.findIndex((q) => q.url === p.url) === i)
  return (
    <footer className="foot" ref={root}>
      <div className="foot__head">
        <div>
          <p className="foot__label mono">Tell us what you want to build</p>
          <Link className="foot__cta" to="/contact">Start a project</Link>
        </div>
        <button className="foot__top mono" type="button" onClick={() => scrollToTop()}>Back to top ↑</button>
      </div>
      <div className="foot__room"><canvas aria-hidden="true" /></div>
      <div className="foot__links mono">
        <nav aria-label="Site"><p className="foot__label">Site</p><div className="foot__list">{nav.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}</div></nav>
        <nav aria-label="Services"><p className="foot__label">Capabilities</p><div className="foot__list">{services.map((s) => <Link key={s.id} to={`/services#${s.id}`}>{s.title.replace(' marketing', '').replace('Mobile & desktop apps', 'Mobile & desktop')}</Link>)}</div></nav>
        <nav aria-label="Clients"><p className="foot__label">Clients</p><div className="foot__list">{clients.map((c) => <a key={c.id} href={c.url} target="_blank" rel="noreferrer">{c.title.replace(' Solutions ERP', '')} ↗</a>)}</div></nav>
        <p className="foot__copy">© {new Date().getFullYear()} MuseOne</p>
      </div>
      <p className="foot__word" aria-hidden="true"><span>museone</span><span className="foot__glow">museone</span></p>
    </footer>
  )
}
