import { useEffect, useState } from 'react'
import ContactForm from '../components/ContactForm'
import Seo from '../components/Seo'
import { faqs } from '../content'

/** Studio time in India. Filled in after load so the prerendered page never shows a stale clock. */
function Clock() {
  const [now, setNow] = useState('--:--')
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }))
    tick()
    const id = setInterval(tick, 10_000)
    return () => clearInterval(id)
  }, [])
  return <>{now} IST</>
}

export default function Contact() {
  return (
    <>
      <Seo title="Contact | MuseOne" description="Tell us what you want to build. A real person from the team reads every message and replies." />
      <section className="page-head reach">
        <p className="eyebrow mono">Contact</p>
        <h1 className="page-head__title">Say <b>hello.</b></h1>
        <dl className="reach__facts">
          <div><dt className="mono">Who replies</dt><dd>A real person from the team</dd></div>
          <div><dt className="mono">Studio</dt><dd>Three people, no account managers</dd></div>
          <div><dt className="mono">Studio time</dt><dd><Clock /></dd></div>
        </dl>
      </section>
      <section className="ask" aria-label="Project inquiry"><ContactForm /></section>
      <section className="faq" aria-labelledby="faq-title">
        <p className="eyebrow mono">Common questions</p>
        <h2 id="faq-title">Good to know.</h2>
        <div>{faqs.map((f) => <details key={f.q}><summary>{f.q}<span aria-hidden="true">+</span></summary><p>{f.a}</p></details>)}</div>
      </section>
    </>
  )
}
