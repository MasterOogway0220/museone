import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects, type Project } from '../content'
import { claimGhost } from '../lib/ghosts'
import { gsap, reducedMotion } from '../lib/motion'
import { Ribbon, Scribble } from './Ink'

export function Thumb({ project: p, lazy = true }: { project: Project; lazy?: boolean }) {
  if (p.shot) return <img className="thumb" src={p.shot} alt={`${p.title} website`} loading={lazy ? 'lazy' : undefined} width="1424" height="712" />
  return (
    <div className="thumb thumb--card">
      <span className="mono">{p.category}</span>
      <img src={p.logo} alt={p.client} loading={lazy ? 'lazy' : undefined} />
      <span className="mono">{p.tag}</span>
    </div>
  )
}

export default function WorkList() {
  const root = useRef<HTMLElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(-1)
  const [last, setLast] = useState(0) // stays on the previous project while the preview fades out

  useEffect(() => {
    const el = preview.current!
    const io = new IntersectionObserver(([e]) => claimGhost('code', 'work', e.isIntersecting && !matchMedia('(max-width: 760px)').matches
      ? { at: () => { const r = root.current!.querySelector('.work__list')!.getBoundingClientRect(); return { x: r.right - 380, y: r.top + 34 } }, say: 'Have a look inside' } : null), { rootMargin: '-35% 0px' })
    io.observe(root.current!)
    const slow = reducedMotion() ? 0 : 0.5
    const x = gsap.quickTo(el, 'x', { duration: slow, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: slow, ease: 'power3' })
    const move = (e: PointerEvent) => {
      x(Math.min(e.clientX + 28, innerWidth - el.offsetWidth - 20))
      y(Math.min(Math.max(20, e.clientY - el.offsetHeight / 2), innerHeight - el.offsetHeight - 20))
    }
    const list = root.current!.querySelector<HTMLElement>('.work__list')!
    list.addEventListener('pointermove', move)
    return () => {
      io.disconnect()
      claimGhost('code', 'work', null)
      list.removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <section className="work" ref={root} aria-labelledby="work-title">
      <Scribble className="work__mark" box="0 0 1000 400" paths={[
        'M60 130C84 190 96 250 112 296C132 250 146 206 158 168C172 214 190 256 208 296C226 236 240 180 262 118',
        'M392 152C330 140 300 190 312 240C322 292 390 306 424 262C456 218 440 158 392 152',
        'M470 134C490 190 504 250 520 292C540 246 552 204 564 166C578 210 596 254 616 290C632 232 648 176 668 112',
        'M768 40C766 110 760 168 752 214', 'M744 284L745 286',
      ]} />
      <div className="work__head">
        <p className="eyebrow mono">What we built</p>
        <h2 className="work__heading" id="work-title">Selected work.</h2>
      </div>
      <ol className="work__list" onPointerLeave={() => setActive(-1)}>
        {projects.map((p, i) => (
          <li key={p.id} className={`work__row${active === i ? ' is-active' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setActive(i); setLast(i) } }}>
            <Link className="work__link" to={`/work#${p.id}`}>
              <span className="work__title">{p.title}</span>
              <span className="work__tools mono">{p.stack.map((s) => <span key={s}>{s}</span>)}</span>
              <span className="work__kind mono">{p.category}</span>
            </Link>
          </li>
        ))}
      </ol>
      <Link className="work__all mono" to="/work">View all projects →</Link>
      <Ribbon className="work__ribbon" box="0 0 1440 190" d="M520 138C720 150 900 128 1080 96S1380 46 1540 34" />
      <div className={`work__preview${active >= 0 ? ' is-on' : ''}`} ref={preview} aria-hidden="true">
        {projects.map((p, i) => <div key={p.id} className={i === last ? 'is-on' : ''}><Thumb project={p} lazy={false} /></div>)}
      </div>
    </section>
  )
}
