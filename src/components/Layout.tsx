import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { nav } from '../content'
import { gsap, lockScroll, markReady, reducedMotion, ScrollTrigger, scrollToTop, startSmoothScroll } from '../lib/motion'
import Footer from './Footer'
import Ghosts from './Ghosts'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const NAME = 'museone'

function Loader() {
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const el = root.current!
    const fill = el.querySelector<HTMLElement>('.loader__word--fill')!
    const count = el.querySelector('.loader__count span')!
    let seen = false
    try {
      seen = sessionStorage.getItem('museone-intro') === '1'
      sessionStorage.setItem('museone-intro', '1')
    } catch {
      // Storage blocked: every visit gets the full intro, which is fine.
    }
    const finish = () => {
      markReady()
      setGone(true)
    }
    if (reducedMotion()) return finish()

    lockScroll(true)
    let alive = true
    let tl: gsap.core.Timeline | undefined
    const fonts = Promise.all(['800 100px "Bricolage Grotesque"', '400 13px "JetBrains Mono"'].map((f) => document.fonts.load(f)))
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => {
      if (!alive) return
      el.classList.add('is-on')
      const p = { v: 0 }
      tl = gsap.timeline()
        .to(p, {
          v: 1, duration: seen ? 0.5 : 1.8, ease: 'power2.inOut',
          onUpdate: () => {
            count.textContent = String(Math.round(p.v * 100))
            fill.style.setProperty('--empty', `${100 - p.v * 88}%`)
          },
        })
        .to(el.querySelectorAll('.loader__word span'), { yPercent: -160, duration: 0.7, ease: 'power3.in', stagger: 0.035 }, '+=.1')
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'power3.inOut' }, '-=.45')
        .call(() => {
          lockScroll(false)
          finish()
        })
    })
    return () => {
      alive = false
      tl?.kill()
      lockScroll(false)
    }
  }, [])

  if (gone) return null
  const letters = [...NAME].map((c, i) => <span key={i}>{c}</span>)
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__mark">
        <p className="loader__word loader__word--base">{letters}</p>
        <p className="loader__word loader__word--fill">{letters}</p>
      </div>
      <p className="loader__count mono"><span>0</span>%</p>
    </div>
  )
}

function Bar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [away, setAway] = useState(false)
  const [lit, setLit] = useState<string | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const active = lit ?? pathname

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const el = navRef.current!
    const place = () => {
      const a = el.querySelector<HTMLElement>(`a[data-to="${active}"]`)
      el.style.setProperty('--w', `${a?.offsetWidth ?? 0}px`)
      el.style.setProperty('--x', `${a?.offsetLeft ?? 0}px`)
      el.classList.toggle('has-blob', !!a)
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(el)
    return () => ro.disconnect()
  }, [active])

  // The bar leaves once the footer takes over.
  useEffect(() => {
    const onScroll = () => setAway(document.querySelector('main')!.getBoundingClientRect().bottom < 90)
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    lockScroll(true)
    const wide = matchMedia('(min-width: 901px)')
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      } else if (e.key === 'Tab') {
        const items = [toggle.current!, ...menu.current!.querySelectorAll<HTMLElement>('a')]
        const i = items.indexOf(document.activeElement as HTMLElement)
        e.preventDefault()
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus()
      }
    }
    addEventListener('keydown', onKey)
    wide.addEventListener('change', close)
    return () => {
      lockScroll(false)
      removeEventListener('keydown', onKey)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <>
      <header className={`bar${away && !open ? ' is-away' : ''}`}>
        <Link className="bar__logo" to="/" aria-label="MuseOne, home">muse<span>one</span></Link>
        <nav className="bar__nav" ref={navRef} aria-label="Main" onPointerLeave={() => setLit(null)}>
          <i className="bar__blob" aria-hidden="true" />
          {nav.map((n) => (
            <Link key={n.to} to={n.to} data-to={n.to} className={active === n.to ? 'is-lit' : ''} aria-current={pathname === n.to ? 'page' : undefined} onPointerEnter={() => setLit(n.to)}>{n.label}</Link>
          ))}
        </nav>
        <button ref={toggle} className="bar__toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><span /><span /><span /></button>
      </header>
      <div className={`menu${open ? ' is-open' : ''}`} id="menu" ref={menu}>
        <nav className="menu__nav" aria-label="Menu">
          {nav.map((n, i) => (
            <Link key={n.to} to={n.to} aria-current={pathname === n.to ? 'page' : undefined} onClick={() => setOpen(false)} style={{ '--i': i } as React.CSSProperties}>
              <span className="menu__word"><span>{n.label}</span></span>
            </Link>
          ))}
        </nav>
        <p className="menu__foot mono">Design · Development · Marketing</p>
      </div>
    </>
  )
}

export default function Layout() {
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useIsoLayoutEffect(() => startSmoothScroll(), [])

  useEffect(() => {
    if (first.current) first.current = false
    else {
      const target = hash && document.getElementById(hash.slice(1))
      if (target) target.scrollIntoView()
      else scrollToTop(true)
      gsap.fromTo('main', { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.out', clearProps: 'opacity' })
    }
    ScrollTrigger.refresh()
  }, [pathname, hash])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Loader />
      <Bar />
      <main id="main"><Outlet /></main>
      <Footer />
      <Ghosts />
    </>
  )
}
