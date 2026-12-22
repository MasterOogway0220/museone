import { useEffect, useRef } from 'react'
import { ScrollTrigger, reducedMotion } from '../lib/motion'

/** Draws every path inside `svg` one after another. Works with stretched, non-scaling strokes. */
function useDraw(ref: React.RefObject<SVGSVGElement | null>, range: { start: string; end: string }) {
  useEffect(() => {
    const svg = ref.current!
    if (reducedMotion()) return
    const paths = [...svg.querySelectorAll('path')]
    let lengths: number[] = []
    let progress = 0
    const paint = () => {
      const total = lengths.reduce((a, b) => a + b, 0)
      let left = progress * total
      paths.forEach((p, i) => {
        const on = Math.max(0, Math.min(lengths[i], left))
        left -= lengths[i]
        p.style.strokeDasharray = `${on} ${lengths[i] + 999}`
        p.style.opacity = on > 0 ? '' : '0'
      })
    }
    const measure = () => {
      const m = svg.getScreenCTM()
      if (!m) return
      const [sx, sy] = [Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)]
      lengths = paths.map((p) => {
        const L = p.getTotalLength()
        let sum = 0
        let a = p.getPointAtLength(0)
        for (let i = 1; i <= 80; i++) {
          const b = p.getPointAtLength((L * i) / 80)
          sum += Math.hypot((b.x - a.x) * sx, (b.y - a.y) * sy)
          a = b
        }
        return sum + 2
      })
      paint()
    }
    measure()
    const st = ScrollTrigger.create({ trigger: svg, ...range, scrub: 0.6, onUpdate: (s) => { progress = s.progress; paint() }, onRefresh: (s) => { progress = s.progress; measure() } })
    return () => st.kill()
  }, [])
}

/** The thick blue band that wanders behind sections. */
export function Ribbon({ d, box = '0 0 1440 900', className = '' }: { d: string; box?: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useDraw(ref, { start: 'top 85%', end: 'bottom 70%' })
  return <svg ref={ref} className={`ribbon ${className}`} viewBox={box} preserveAspectRatio="none" fill="none" aria-hidden="true"><path d={d} /></svg>
}

/** Orange handwriting, one stroke per path. */
export function Scribble({ paths, box, className = '' }: { paths: string[]; box: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useDraw(ref, { start: 'top 80%', end: 'top 25%' })
  return <svg ref={ref} className={`scribble ${className}`} viewBox={box} fill="none" aria-hidden="true">{paths.map((d) => <path key={d} d={d} />)}</svg>
}
