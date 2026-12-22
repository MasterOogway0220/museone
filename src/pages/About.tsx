import { useEffect, useRef, useState } from 'react'
import { Ribbon } from '../components/Ink'
import Outro from '../components/Outro'
import Seo from '../components/Seo'
import { Crew } from '../components/Team'
import { standards, tools } from '../content'
import { mountGlyphs } from '../lib/glyphs'
import { gsap, reducedMotion } from '../lib/motion'

function Deck() {
  const [top, setTop] = useState(0)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const n = standards.length
  const next = (el: HTMLElement | null, dx = 1) => {
    if (!el || reducedMotion()) return setTop((t) => (t + 1) % n)
    gsap.to(el, {
      x: Math.sign(dx || 1) * innerWidth * 0.8, rotation: Math.sign(dx || 1) * 24, duration: 0.45, ease: 'power2.in',
      onComplete: () => {
        setTop((t) => (t + 1) % n)
        gsap.set(el, { clearProps: 'transform' })
      },
    })
  }
  const root = useRef<HTMLDivElement>(null)
  return (
    <section className="values" aria-labelledby="values-title">
      <Ribbon d="M-100 640C180 760 470 760 640 560S900 300 1080 430S1290 700 1540 380" />
      <div className="values__text">
        <p className="eyebrow mono">Our standards</p>
        <h2 id="values-title">Four standards.<br />Every project.</h2>
        <p className="mono">Drag a card away, or <button type="button" onClick={() => next(root.current!.querySelector('.value.is-top'))}>next →</button></p>
      </div>
      <div className="deck" ref={root}>
        {standards.map((s, i) => {
          const depth = (i - top + n) % n
          return (
            <article
              key={s.title} className={`value${depth === 0 ? ' is-top' : ''}`} data-tone={i % 4} aria-hidden={depth !== 0}
              style={{ zIndex: n - depth, '--depth': depth } as React.CSSProperties}
              onPointerDown={(e) => { if (depth === 0) { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) } }}
              onPointerMove={(e) => { if (drag.current) gsap.set(e.currentTarget, { x: e.clientX - drag.current.x, y: (e.clientY - drag.current.y) * 0.4, rotation: (e.clientX - drag.current.x) / 24 }) }}
              onPointerUp={(e) => {
                if (!drag.current) return
                const dx = e.clientX - drag.current.x
                drag.current = null
                if (Math.abs(dx) > 110) next(e.currentTarget, dx)
                else gsap.to(e.currentTarget, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'back.out(2)', clearProps: 'transform' })
              }}
              onPointerCancel={(e) => { drag.current = null; gsap.set(e.currentTarget, { clearProps: 'transform' }) }}
            >
              <p className="mono">0{i + 1} / 0{n}</p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default function About() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let unmount = () => {}
    try {
      unmount = mountGlyphs(root.current!.querySelector('.who canvas')!, { cell: [6, 10], picture: '/img/social.webp' })
    } catch (e) {
      console.error('glyph picture failed to start', e)
    }
    if (reducedMotion()) return unmount
    const ctx = gsap.context(() => {
      gsap.fromTo('.manifesto__text span', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 50%', scrub: true } })
      gsap.fromTo('.lift__photo', { clipPath: 'inset(38% 64% 6% 3% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.lift', start: 'top top', end: 'bottom bottom', scrub: true } })
      gsap.to('.lift__title', { y: -120, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.lift', start: 'top top', end: '45% bottom', scrub: true } })
      gsap.fromTo('.lift__tint', { opacity: 0.75 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.lift', start: 'top top', end: 'bottom bottom', scrub: true } })
    }, root)
    return () => {
      ctx.revert()
      unmount()
    }
  }, [])

  const manifesto = 'You work directly with the builders. MuseOne is a three-person studio focused on websites, web apps, mobile and desktop apps, SEO, and social media marketing.'
  return (
    <div ref={root}>
      <Seo title="About | MuseOne" description="Three people. You work directly with the builders who design, build and market your project." />
      <section className="who">
        <canvas aria-hidden="true" />
        <p className="eyebrow mono">About the studio</p>
        <h1>About us.</h1>
      </section>
      <section className="manifesto">
        <p className="eyebrow mono">Who we are</p>
        <p className="manifesto__text">{manifesto.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
      </section>
      <section className="lift">
        <div className="lift__pin">
          <div className="lift__photo"><img src="/img/craft.webp" alt="Interlocking stone, metal and blue glass blocks" width="900" height="675" /><i className="lift__tint" /></div>
          <h2 className="lift__title">One team,<br /><b>no hand-offs.</b></h2>
        </div>
      </section>
      <section className="crewpage" aria-labelledby="crew-title">
        <p className="eyebrow mono">The studio team</p>
        <h2 id="crew-title">Three people.</h2>
        <Crew bodies />
      </section>
      <Deck />
      <section className="tools" aria-labelledby="tools-title">
        <p className="eyebrow mono">Toolbox</p>
        <h2 id="tools-title">What we build with.</h2>
        <ul>{tools.map((t, i) => <li key={t} style={{ '--i': i } as React.CSSProperties}>{t}</li>)}</ul>
      </section>
      <Outro />
    </div>
  )
}
