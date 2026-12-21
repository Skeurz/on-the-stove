// Signups are paused. Keep this component free of forms and submission logic
// until subscriptions can be stored privately.
export default function NewsletterSignup({ compact = false }) {
  return (
    <section style={{
      background: compact ? 'transparent' : 'linear-gradient(135deg, #1A0A02 0%, #2D1205 50%, #1A0A02 100%)',
      borderRadius: compact ? 0 : '24px',
      padding: compact ? 0 : 'clamp(2rem, 5vw, 3.5rem)',
      textAlign: 'center',
      border: compact ? 'none' : '1px solid rgba(232,98,42,0.2)',
    }}>
      <p style={{
        fontFamily: '"Playfair Display", serif',
        fontSize: compact ? '1rem' : 'clamp(1.5rem, 4vw, 2.2rem)',
        color: compact ? 'var(--brown)' : 'white',
        marginBottom: '0.75rem',
        lineHeight: 1.3,
      }}>
        Newsletter signups are temporarily paused
      </p>
      <p style={{
        color: compact ? 'var(--text-light)' : 'rgba(255,255,255,0.75)',
        fontSize: '0.9rem',
        lineHeight: 1.7,
      }}>
        Thanks for your interest! You can still find all our latest recipes here on the site.
      </p>
    </section>
  )
}
