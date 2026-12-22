import { useEffect, useRef } from 'react'
import { crew } from '../content'
import { gsap, reducedMotion } from '../lib/motion'
import { Ribbon } from './Ink'

export function Crew({ bodies = false }: { bodies?: boolean }) {
  return (
    <ul className="crew">
      {crew.map((c) => (
        <li key={c.name}>
          <div className="member">
            <img src={c.image} alt="" loading="lazy" width="900" height="675" />
            <p className="member__name">{c.role}</p>
            <p className="member__role mono">{c.name}</p>
          </div>
          {bodies && <p className="member__body">{c.body}</p>}
        </li>
      ))}
    </ul>
  )
}

export default function Team() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.team__pin', start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
        .from('.team__word--a', { x: () => -innerWidth * 0.75, ease: 'power2.out', duration: 1 }, 0)
        .from('.team__word--b', { x: () => innerWidth * 0.75, ease: 'power2.out', duration: 1 }, 0)
        .from('.team__x', { scale: 0, rotation: -270, ease: 'power2.out', duration: 0.8 }, 0.3)
        .to({}, { duration: 0.25 })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="team" ref={root} aria-labelledby="team-title">
      <div className="team__pin" aria-hidden="true">
        <div className="team__stage"><p className="team__word--a">Design</p><p className="team__x">×</p><p className="team__word--b">Code</p></div>
      </div>
      <div className="team__body">
        <Ribbon d="M1540 150C1230 110 1020 330 790 480S260 610-100 790" />
        <h2 className="team__heading" id="team-title">Three people.<br />One team.</h2>
        <p className="team__lede">You work directly with the builders. One team, no hand-offs, from a blank page to launch day and the campaigns that follow.</p>
        <Crew />
      </div>
    </section>
  )
}
