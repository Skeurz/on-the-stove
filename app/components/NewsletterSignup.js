import { signupEnabled } from '@/sanity/lib/newsletter-policy.mjs'
import NewsletterForm from './NewsletterForm'
import PausedNewsletterSignup from './PausedNewsletterSignup'

export default function NewsletterSignup({ source, compact = false }) {
  if (!signupEnabled()) return <PausedNewsletterSignup compact={compact} />
  return <NewsletterForm compact={compact} source={source} />
}
