import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap, reducedMotion, ScrollTrigger } from '../lib/motion'
import { Ribbon } from './Ink'

export default function Outro() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      const loop = gsap.to('.outro__track', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })
      const calm = gsap.quickTo(loop, 'timeScale', { duration: 0.6 })
      // Scrolling pushes the line along, faster the faster you go.
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: (s) => calm(1 + Math.min(6, Math.abs(s.getVelocity()) / 350)), onToggle: (s) => (s.isActive ? loop.play() : loop.pause()) })
      ScrollTrigger.addEventListener('scrollEnd', rest)
      function rest() { calm(1) }
      return () => ScrollTrigger.removeEventListener('scrollEnd', rest)
    }, root)
    return () => ctx.revert()
  }, [])

  const line = 'Start your next chapter'
  return (
    <section className="outro" ref={root} aria-label={line}>
      <Ribbon d="M-100 800C260 890 500 760 590 600C670 440 610 300 720 288C880 280 905 470 820 560C735 640 610 560 640 440C700 270 1080 170 1540 40" />
      <p className="outro__marquee" aria-hidden="true">
        <span className="outro__track">{[0, 1, 2, 3].map((i) => <span key={i}>{line} <i>✦</i> </span>)}</span>
      </p>
      <Link className="outro__button" to="/contact"><span>Start a<br />project</span><i aria-hidden="true">→</i></Link>
    </section>
  )
}
