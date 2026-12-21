import { randomUUID } from 'node:crypto'

const SOURCES = new Set(['homepage', 'recipe-page'])
const MAX_BODY = 2048
const headers = { 'Cache-Control': 'no-store' }

export function newsletterSettings(env = process.env) {
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET
  const token = env.SANITY_NEWSLETTER_WRITE_TOKEN
  if (env.NEWSLETTER_SIGNUPS_ENABLED !== 'true' || !projectId || !dataset || !token) return null
  return { projectId, dataset, token }
}

export const signupEnabled = () => newsletterSettings() !== null

const json = (body, status = 200) => Response.json(body, { status, headers })

export function createNewsletterRecord(email, source, subscribedAt = new Date().toISOString()) {
  return {
    _id: `newsletter.${randomUUID()}`,
    _type: 'newsletterSubscriber',
    email,
    source,
    subscribedAt,
  }
}

async function readSmallJson(request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return null
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let bytes = 0
  let input = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_BODY) {
        await reader.cancel()
        return null
      }
      input += decoder.decode(value, { stream: true })
    }
    return JSON.parse(input + decoder.decode())
  } catch {
    await reader.cancel().catch(() => {})
    return null
  } finally {
    reader.releaseLock()
  }
}

export function makeNewsletterPost({ getSettings, getClient }) {
  return async function POST(request) {
    const cfg = getSettings()
    if (!cfg) return json({ error: 'Newsletter signups are temporarily paused.' }, 503)

    const body = await readSmallJson(request)
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(email)) {
      return json({ error: 'Enter a valid email address.' }, 400)
    }
    const source = SOURCES.has(body.source) ? body.source : 'website'

    try {
      const client = getClient(cfg)
      const existing = await client.fetch(
        'defined(*[_type == "newsletterSubscriber" && _id in path("newsletter.**") && email == $email][0]._id)',
        { email },
      )
      if (!existing) await client.create(createNewsletterRecord(email, source))
      // Do not disclose whether this address was already on the list.
      return json({ message: 'Thanks for signing up!' })
    } catch {
      // Do not log request bodies or SDK errors that can contain document fields.
      return json({ error: 'Could not sign you up right now. Try again later.' }, 503)
    }
  }
}
