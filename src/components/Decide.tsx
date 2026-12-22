import { useEffect, useRef } from 'react'
import { claimGhost } from '../lib/ghosts'
import { clamp01, lerp, reducedMotion, ScrollTrigger } from '../lib/motion'

const STAGES = [
  { label: 'Size', field: 'size', say: 'Bigger. Much bigger.' },
  { label: 'Weight', field: 'weight', say: 'More weight' },
  { label: 'Spacing', field: 'tracking', say: 'Tighter. It has to hold together.' },
  { label: 'Color', field: 'accent', say: 'One accent is enough' },
  { label: 'Detail', field: 'underline', say: 'Good. Ship it ✓' },
]
const FIELDS: [string, [string, string][]][] = [
  ['Typography', [['font', 'Font'], ['size', 'Size'], ['weight', 'Weight'], ['tracking', 'Tracking'], ['leading', 'Leading']]],
  ['Color', [['accent', 'Accent']]],
  ['Details', [['underline', 'Underline']]],
]

/** One sentence goes from raw text to finished headline while you scroll. */
export default function Decide() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current!
    const board = el.querySelector<HTMLElement>('.decide__board')!
    const wrap = el.querySelector<HTMLElement>('.decide__wrap')!
    const dims = el.querySelector<HTMLElement>('.decide__dims')!
    const num = el.querySelector<HTMLElement>('.decide__num')!
    const label = el.querySelector<HTMLElement>('.decide__label')!
    const row = (f: string) => el.querySelector<HTMLElement>(`[data-field="${f}"]`)!
    const val = (f: string, v: string) => { row(f).querySelector('b')!.textContent = v }
    let stage = -2

    const render = (p: number) => {
      const part = (i: number) => clamp01((p - 0.05 - i * 0.18) / 0.14)
      const [size, weight, space, color, detail] = [0, 1, 2, 3, 4].map(part)
      const max = Math.min(board.clientWidth * (innerWidth > 900 ? 0.092 : 0.128), board.clientHeight * 0.145)
      const fs = lerp(16, max, size)
      const lh = lerp(lerp(1.5, 1.1, size), 0.94, space)
      const mix = (a: number[], b: number[], t: number) => `#${a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('')}`
      const key = mix([18, 18, 18], [58, 31, 255], color)
      const s = wrap.style
      s.fontSize = `${fs}px`
      s.fontWeight = String(Math.round(lerp(400, 780, weight)))
      s.letterSpacing = `${lerp(0, -0.05, space)}em`
      s.lineHeight = String(lh)
      s.setProperty('--key', key)
      s.setProperty('--draw', String(detail))
      el.style.setProperty('--key', key)
      board.style.background = mix([255, 255, 255], [243, 240, 231], color)
      val('size', String(Math.round(fs)))
      val('weight', String(Math.round(lerp(400, 780, weight))))
      val('tracking', `${lerp(0, -5, space).toFixed(1)}%`)
      val('leading', `${Math.round(lh * 100)}%`)
      val('accent', key)
      val('underline', detail ? `${Math.round(detail * 100)}%` : 'Off')
      dims.textContent = `${wrap.offsetWidth} × ${wrap.offsetHeight}`

      const next = p < 0.05 ? -1 : Math.min(4, Math.floor((p - 0.05) / 0.18))
      if (next === stage) return
      stage = next
      num.textContent = `0${stage + 1}`
      label.textContent = STAGES[stage]?.label ?? 'Raw draft'
      el.querySelectorAll('.is-active').forEach((f) => f.classList.remove('is-active'))
      const now = STAGES[stage]
      if (now) row(now.field).classList.add('is-active')
      if (stage === 2) row('leading').classList.add('is-active')
      speak()
    }
    let inside = false
    const speak = () => {
      const now = STAGES[stage]
      const f = now && row(now.field)
      claimGhost('design', 'decide', inside && f ? { at: () => { const r = f.getBoundingClientRect(); return { x: r.right - 58, y: r.top + 12 } }, say: now.say } : null)
      claimGhost('code', 'decide', inside ? { at: () => { const r = wrap.getBoundingClientRect(); return stage === 4 ? { x: r.left + r.width * 0.74, y: r.top + r.height * 0.3 } : { x: r.left + 24, y: r.bottom + 8 } }, say: stage === 4 ? 'And I build it' : undefined } : null)
    }
    if (reducedMotion()) {
      el.classList.add('is-still')
      render(1)
      return
    }
    render(0)
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => render(s.progress), onRefresh: (s) => render(s.progress),
      onToggle: (s) => { inside = s.isActive; speak() },
    })
    return () => {
      st.kill()
      claimGhost('design', 'decide', null)
      claimGhost('code', 'decide', null)
    }
  }, [])

  return (
    <section className="decide" ref={root} aria-labelledby="decide-title">
      <div className="decide__pin">
        <div className="decide__head mono">
          <p className="eyebrow">How we work</p>
          <p className="decide__step" aria-hidden="true">Decision <b className="decide__num">00</b>/05 <span className="decide__label">Raw draft</span></p>
        </div>
        <div className="decide__canvas">
          <div className="decide__board">
            <p className="decide__board-name mono" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" /></svg>Manifesto <span /></p>
            <h2 className="decide__wrap" id="decide-title">
              You talk to the people who design, build and market <span className="decide__key">your project<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M5 14C80 6 120 20 185 12S265 9 295 14" /></svg></span>.
              <span className="decide__frame" aria-hidden="true"><i /><i /><i /><i /><span className="decide__dims mono" /></span>
            </h2>
          </div>
          <div className="decide__panel mono" aria-hidden="true">
            <p className="decide__layer"><b>T</b> Manifesto</p>
            {FIELDS.map(([group, fields]) => (
              <div key={group} className="decide__set">
                <p className="decide__group">{group}</p>
                {fields.map(([id, name]) => (
                  <div key={id} className="decide__field" data-field={id}><span>{id === 'accent' && <i className="decide__swatch" />}{name}</span><b>{id === 'font' ? 'Bricolage' : ''}</b></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
