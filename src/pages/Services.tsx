import { Link } from 'react-router-dom'
import { Scribble } from '../components/Ink'
import Outro from '../components/Outro'
import Seo from '../components/Seo'
import { services } from '../content'

export default function Services() {
  return (
    <>
      <Seo title="Services | MuseOne" description="Websites, web apps, mobile and desktop apps, SEO and social media marketing. Five disciplines from first concept to live production." />
      <section className="page-head page-head--low">
        <Scribble className="page-head__mark" box="0 0 330 330" paths={['M148 48C142 92 132 128 122 160C190 112 296 142 290 222C284 304 152 320 78 256', 'M148 48C190 52 234 50 276 40']} />
        <p className="eyebrow mono">Services 01 to 05</p>
        <h1 className="page-head__title">What we build.</h1>
        <p className="page-head__lede">Five core disciplines covering design, engineering and growth, from initial concept to live production.</p>
      </section>
      <section className="plans" aria-label="Services">
        {services.map((s, i) => (
          <article key={s.id} id={s.id} className="plan">
            <p className="plan__num mono">0{i + 1} / 05</p>
            <h2 className="plan__title">{s.title}</h2>
            <p className="plan__body">{s.body}</p>
            <img className="plan__image" src={s.image} alt="" loading="lazy" width="900" height="675" />
            <p className="plan__scope"><span className="mono">Delivery</span>{s.scope}</p>
            <p className="plan__label mono">Deliverables</p>
            <ul className="plan__points">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <p className="plan__label mono">Stack</p>
            <ul className="tags mono">{s.stack.map((t) => <li key={t}>{t}</li>)}</ul>
            <Link className="plan__cta" to={`/contact?service=${s.id}`}>Discuss this solution<span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </section>
      <Outro />
    </>
  )
}
