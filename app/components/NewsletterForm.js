'use client'

import { useId, useState } from 'react'
import Link from 'next/link'

export default function NewsletterForm({ source, compact }) {
  const id = useId()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (pending || done) return
    const email = new FormData(event.currentTarget).get('email')
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source }),
      })
      const data = await response.json()
      setDone(response.ok)
      setMessage(response.ok ? data.message : (data.error ?? 'Please try again.'))
    } catch {
      setMessage('Could not sign you up right now. Try again later.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section style={{ maxWidth: '42rem', margin: '0 auto', padding: compact ? 0 : '2rem', textAlign: 'center' }}>
      <h2>Get new recipes by email</h2>
      {!done && (
        <form onSubmit={submit}>
          <label htmlFor={id}>Email address</label>{' '}
          <input id={id} name="email" type="email" autoComplete="email" required maxLength={254} />{' '}
          <button type="submit" disabled={pending}>{pending ? 'Signing up…' : 'Sign up'}</button>
          <p>By signing up, you agree to receive recipe emails. <Link href="/privacy-policy">Privacy policy</Link></p>
        </form>
      )}
      <p role="status" aria-live="polite">{message}</p>
    </section>
  )
}
