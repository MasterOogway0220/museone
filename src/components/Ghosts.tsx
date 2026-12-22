import { useEffect, useRef } from 'react'
import { currentClaim, type GhostId } from '../lib/ghosts'
import { reducedMotion } from '../lib/motion'

const GHOSTS: { id: GhostId; label: string; rest: [number, number] }[] = [
  { id: 'design', label: 'Design', rest: [0.09, 0.86] },
  { id: 'code', label: 'Code', rest: [0.89, 0.24] },
]

export default function Ghosts() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reducedMotion()) return
    const el = root.current!
    const note = el.querySelector<HTMLElement>('.ghosts__note')!
    const list = GHOSTS.map((g) => ({ ...g, el: el.querySelector<HTMLElement>(`[data-ghost="${g.id}"]`)!, x: g.rest[0] * innerWidth, y: g.rest[1] * innerHeight, said: '' }))
    let raf = 0
    let last = 0
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      const t = ms / 1000
      const k = 1 - Math.exp(-Math.min(0.05, t - last) * 7)
      last = t
      let spoken = ''
      let speaker = ''
      list.forEach((g, i) => {
        const claim = currentClaim(g.id)
        const to = claim?.at?.() ?? {
          x: Math.min(g.rest[0] * innerWidth, innerWidth - 110) + Math.sin(t * 0.5 + i * 2) * 26,
          y: g.rest[1] * innerHeight + Math.cos(t * 0.63 + i) * 20,
        }
        g.x += (to.x - g.x) * k
        g.y += (to.y - g.y) * k
        g.el.style.transform = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, 0)`
        g.el.classList.toggle('is-left', g.x > innerWidth - 270)
        const say = claim?.say ?? ''
        if (say !== g.said) {
          g.said = say
          if (say) g.el.querySelector('.ghost__say')!.textContent = say
          g.el.classList.toggle('is-saying', !!say)
        }
        if (say) [spoken, speaker] = [say, g.label]
      })
      // On phones a bubble next to the cursor has no room, so the line moves to a note at the bottom.
      if (innerWidth <= 760 && spoken) note.replaceChildren(Object.assign(document.createElement('b'), { textContent: speaker }), ` ${spoken}`)
      note.classList.toggle('is-on', innerWidth <= 760 && !!spoken)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="ghosts" ref={root} aria-hidden="true">
      {GHOSTS.map((g) => (
        <div key={g.id} className="ghost" data-ghost={g.id}>
          <svg viewBox="0 0 22 22"><path d="M4 3l14 6.2-6.1 2L9.4 17z" /></svg>
          <span className="ghost__tag">{g.label}</span>
          <span className="ghost__say" />
        </div>
      ))}
      <p className="ghosts__note" />
    </div>
  )
}
