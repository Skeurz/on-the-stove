import { createClient } from '@sanity/client'
import { createNewsletterRecord } from '../sanity/lib/newsletter-policy.mjs'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const token = process.env.SANITY_NEWSLETTER_MIGRATION_TOKEN
const copy = process.argv.includes('--copy-one')

if (!projectId || dataset !== 'production' || !token) {
  console.error('An authorized migration token and explicit production project settings are required.')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2026-05-18', useCdn: false, perspective: 'raw' })
const draftsFilter = '_type == "subscriber" && _id in path("drafts.**")'
const legacyPublicFilter = '_type == "subscriber" && !(_id in path("drafts.**"))'
const countQuery = `{"published": count(*[${legacyPublicFilter}]), "privateDrafts": count(*[${draftsFilter}])}`

try {
  const counts = await client.fetch(countQuery)
  console.log({ published: counts.published, privateDrafts: counts.privateDrafts })
  if (copy) {
    if (counts.published !== 0 || counts.privateDrafts !== 1) {
      throw new Error('Expected exactly one private draft and zero published records')
    }
    const source = await client.fetch(`*[${draftsFilter}][0]{_id, email, source, subscribedAt}`)
    if (!source?._id?.startsWith('drafts.') || !source.email || !source.subscribedAt) {
      throw new Error('Legacy document could not be verified')
    }
    const email = source.email.trim().toLowerCase()
    const prior = await client.fetch(
      '*[_type == "newsletterSubscriber" && _id in path("newsletter.**") && email == $email][0]{_id,email,source,subscribedAt}',
      { email },
    )
    const next = prior ?? createNewsletterRecord(email, source.source ?? 'website', source.subscribedAt)
    if (!prior) await client.create(next)
    const verified = await client.getDocument(next._id)
    if (!verified?._id?.startsWith('newsletter.') || verified.email !== email ||
      verified.subscribedAt !== source.subscribedAt || verified.source !== (source.source ?? 'website')) {
      throw new Error('Private copy verification did not match the preserved draft')
    }
    console.log('Verified one authenticated-only copy. The private draft remains intact.')
  }
} catch {
  console.error('Migration halted without deleting anything. No subscriber details are logged.')
  process.exitCode = 1
}
