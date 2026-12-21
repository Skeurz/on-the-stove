import { createClient } from '@sanity/client'
import { makeNewsletterPost, newsletterSettings } from '@/sanity/lib/newsletter-policy.mjs'

export const runtime = 'nodejs'

export const POST = makeNewsletterPost({
  getSettings: newsletterSettings,
  getClient: (config) => createClient({
    ...config,
    apiVersion: '2026-05-18',
    useCdn: false,
    perspective: 'raw',
  }),
})
