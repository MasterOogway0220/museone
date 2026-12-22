import { Head } from 'vite-react-ssg'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="page-head notfound">
      <Head><title>Page not found | MuseOne</title><meta name="robots" content="noindex" /></Head>
      <p className="eyebrow mono">Error 404</p>
      <h1 className="page-head__title">Not here.</h1>
      <Link className="work__all mono" to="/">Back to the start →</Link>
    </section>
  )
}
