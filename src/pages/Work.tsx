import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Ribbon } from '../components/Ink'
import Outro from '../components/Outro'
import Seo from '../components/Seo'
import { Thumb } from '../components/WorkList'
import { projects } from '../content'
import { lockScroll, ScrollTrigger } from '../lib/motion'

const FILTERS = ['All', 'Website', 'CRM', 'ERP'] as const

export default function Work() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const { hash } = useLocation()
  const navigate = useNavigate()
  const dialog = useRef<HTMLDialogElement>(null)
  // The prerendered page knows no hash, so read it only after hydration.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const open = mounted ? projects.find((p) => p.id === hash.slice(1)) : undefined
  const shown = projects.filter((p) => filter === 'All' || p.category === filter)

  // The open case study lives in the URL hash, so it can be linked to and closed with Back.
  useEffect(() => {
    const d = dialog.current!
    if (!open) return
    d.showModal()
    d.scrollTop = 0
    lockScroll(true)
    return () => {
      lockScroll(false)
      d.close()
    }
  }, [open])
  useEffect(() => ScrollTrigger.refresh(), [filter])

  const close = () => navigate('/work', { replace: true, preventScrollReset: true })

  return (
    <>
      <Seo title="Work | MuseOne" description="Client websites, a wealth advisory CRM and an industrial piping ERP, designed and built by MuseOne." />
      <section className="page-head work-head">
        <Ribbon box="0 0 1440 774" d="M1390 60C1180 90 1030 210 1060 350C1100 520 960 640 700 610C430 580 250 660 60 780" />
        <p className="eyebrow mono">Client websites, CRM and ERP systems</p>
        <h1 className="page-head__title">Work.</h1>
        <p className="work-head__lede">Four recent builds. Filter by type, then open any project to see the challenge, the solution and the modules we engineered.</p>
        <div className="filters mono" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}<sup>{f === 'All' ? projects.length : projects.filter((p) => p.category === f).length}</sup></button>
          ))}
        </div>
      </section>
      <section className="grid" aria-label="Projects">
        {shown.map((p) => (
          <button key={p.id} type="button" className="tile" onClick={() => navigate(`#${p.id}`, { preventScrollReset: true })}>
            <Thumb project={p} lazy={false} />
            <span className="tile__foot"><span className="tile__title">{p.title}</span><span className="mono">{p.category}</span></span>
          </button>
        ))}
      </section>
      <dialog ref={dialog} className="case" aria-labelledby="case-title" data-lenis-prevent onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === e.currentTarget && close()}>
        {open && (
          <div className="case__inner">
            <div className="case__bar mono"><span>{open.client}</span><button type="button" onClick={close}>Close ✕</button></div>
            <h2 id="case-title">{open.title}</h2>
            <p className="case__tagline">{open.tagline}</p>
            <Thumb project={open} lazy={false} />
            <div className="case__cols">
              <div><h3 className="mono">Challenge</h3><p>{open.challenge}</p></div>
              <div><h3 className="mono">Solution</h3><p>{open.solution}</p></div>
              <div><h3 className="mono">Modules</h3><ul className="plan__points">{open.modules.map((m) => <li key={m}>{m}</li>)}</ul></div>
              <div><h3 className="mono">Stack</h3><ul className="tags mono">{open.stack.map((m) => <li key={m}>{m}</li>)}</ul></div>
            </div>
            <a className="plan__cta" href={open.url} target="_blank" rel="noreferrer">{open.urlLabel}<span aria-hidden="true">↗</span></a>
          </div>
        )}
      </dialog>
      <Outro />
    </>
  )
}
