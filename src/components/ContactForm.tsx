import { useEffect, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { services } from '../content'

type Errors = Partial<Record<'name' | 'email' | 'message', string>>
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The inquiry written as one sentence with blanks to fill in. */
export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [picked, setPicked] = useState<string[]>([])
  const { search } = useLocation()

  // Arriving from a service card preselects that service.
  useEffect(() => {
    const s = services.find((x) => x.id === new URLSearchParams(search).get('service'))
    if (s) setPicked([s.title])
  }, [search])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    const data = new FormData(form)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const body = { name: get('name'), email: get('email'), site: get('site'), message: get('message'), services: picked, website: get('website') /* honeypot */ }
    const next: Errors = {}
    if (!body.name) next.name = 'Tell us your name.'
    if (!EMAIL.test(body.email)) next.email = 'We need an email address we can reply to.'
    if (body.message.length < 10) next.message = 'A sentence or two about the project, please.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('sent')
      form.reset()
      setPicked([])
    } catch (err) {
      console.error('contact form', err)
      setStatus('failed')
    }
  }

  const field = (name: keyof Errors) => ({ name, 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': errors[name] ? `e-${name}` : undefined })

  return (
    <form className="sentence" noValidate onSubmit={submit}>
      <div className="sentence__text">
        Hello, I am <input {...field('name')} aria-label="Your name" type="text" autoComplete="name" maxLength={100} placeholder="your name" />. I need{' '}
        <span className="chips" role="group" aria-label="What do you need?">
          {services.map((s) => (
            <label key={s.id} className="chip"><input type="checkbox" checked={picked.includes(s.title)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, s.title] : p.filter((t) => t !== s.title)))} /><span>{s.title}</span></label>
          ))}
        </span>
        . My current site is <input name="site" aria-label="Website, optional" type="text" inputMode="url" autoComplete="url" maxLength={200} spellCheck={false} placeholder="optional.com" />{' '}
        and you can reach me at <input {...field('email')} aria-label="Email" type="email" autoComplete="email" inputMode="email" maxLength={200} spellCheck={false} placeholder="you@mail.com" />.
      </div>
      <label className="mono" htmlFor="f-message">About the project</label>
      <textarea {...field('message')} id="f-message" rows={3} maxLength={5000} placeholder="What it is, who it is for, and when you would like it live." />
      <div className="hp" aria-hidden="true"><label htmlFor="f-website">Leave this empty</label><input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
      <div className="sentence__errors" role="alert">
        {(['name', 'email', 'message'] as const).map((k) => errors[k] && <p key={k} id={`e-${k}`}>{errors[k]}</p>)}
      </div>
      <div className="sentence__foot">
        <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}<span aria-hidden="true">→</span></button>
        <p role="status">
          {status === 'idle' && 'We only use your details to reply to you.'}
          {status === 'sent' && 'Got it. We will reply by email.'}
          {status === 'failed' && 'That did not send. Please try again in a minute.'}
        </p>
      </div>
    </form>
  )
}
