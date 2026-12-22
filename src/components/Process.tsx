import { useEffect, useRef } from 'react'
import { steps } from '../content'
import { reducedMotion } from '../lib/motion'
import { whileVisible } from '../lib/gl'

const W = 1425
const H = 1353
const START = [210, 0]
// Cubic segments, six numbers each, in a 1425 x 1353 space. x is stretched to the real width.
const ROUTE = [
  [230, 90, 330, 170, 470, 190], [560, 200, 600, 130, 540, 95], [470, 55, 380, 110, 400, 200], [405, 250, 440, 270, 417, 314],
  [380, 390, 250, 400, 270, 490], [290, 570, 560, 530, 700, 550], [810, 570, 890, 530, 850, 490], [800, 450, 740, 510, 800, 560], [870, 600, 965, 570, 980, 641],
  [1010, 760, 700, 740, 560, 790], [460, 830, 420, 880, 428, 949],
  [440, 1050, 620, 1060, 720, 1010], [770, 985, 800, 970, 810, 938],
  [820, 880, 730, 850, 700, 910], [670, 980, 720, 1040, 680, 1110], [655, 1160, 668, 1200, 666, 1249], [667, 1290, 668, 1320, 668, 1353],
]
const STOPS = [3, 8, 10, 12, 15] // the segment each step sits at the end of
const SIDES = ['right', 'right', 'left', 'right', 'left']

export default function Process() {
  const map = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = map.current!
    const [route, trail] = el.querySelectorAll('path')
    const rider = el.querySelector<SVGGElement>('.process__rider')!
    const items = [...el.querySelectorAll<HTMLElement>('.step')]
    let total = 0
    let marks: number[] = []
    let depth: number[] = [] // deepest y reached at each sample along the route
    const N = 400

    const layout = () => {
      const k = el.clientWidth / W
      const cmd = (s: number[]) => `C${s.map((v, i) => (i % 2 ? v : v * k)).join(' ')}`
      const d = (n: number) => `M${START[0] * k} 0${ROUTE.slice(0, n).map(cmd).join('')}`
      marks = STOPS.map((n) => {
        route.setAttribute('d', d(n + 1))
        return route.getTotalLength()
      })
      route.setAttribute('d', d(ROUTE.length))
      trail.setAttribute('d', d(ROUTE.length))
      total = route.getTotalLength()
      let deep = 0
      depth = Array.from({ length: N + 1 }, (_, i) => (deep = Math.max(deep, route.getPointAtLength((total * i) / N).y)))
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(el)

    let at = 0
    const paint = () => {
      trail.style.strokeDasharray = `${at} ${total}`
      const p = route.getPointAtLength(at)
      rider.setAttribute('transform', `translate(${p.x} ${p.y})`)
      items.forEach((s, i) => s.classList.toggle('is-reached', at >= marks[i] - 4))
    }
    if (reducedMotion()) {
      at = total
      paint()
      return () => ro.disconnect()
    }
    el.classList.add('is-riding')
    // The rider keeps to about 62% of the screen height, so it is always in view.
    const stop = whileVisible(el, (_, dt) => {
      const y = innerHeight * 0.62 - el.getBoundingClientRect().top
      let i = depth.findIndex((v) => v > y)
      if (i < 0) i = N
      at += ((total * i) / N - at) * (1 - Math.exp(-dt * 4))
      paint()
    })
    return () => {
      stop()
      ro.disconnect()
    }
  }, [])

  return (
    <section className="process" aria-labelledby="process-title">
      <div className="process__head">
        <p className="eyebrow mono">Five steps, one team, no hand-offs</p>
        <h2 className="process__heading" id="process-title">The process.</h2>
      </div>
      <div className="process__map" ref={map} style={{ '--h': `${H}px` } as React.CSSProperties}>
        <svg className="process__line" aria-hidden="true">
          <path className="process__route" /><path className="process__trail" />
          <g className="process__rider"><circle r="22" /><circle r="9" /></g>
        </svg>
        <ol>
          {steps.map((s, i) => {
            const [x, y] = ROUTE[STOPS[i]].slice(4)
            return (
              <li key={s.title} className="step" data-side={SIDES[i]} style={{ '--x': x / W, '--y': `${y}px` } as React.CSSProperties}>
                <i className="step__dot" aria-hidden="true" />
                <span className="step__num mono">0{i + 1}</span>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__text">{s.body}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
