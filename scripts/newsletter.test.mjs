import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeNewsletterPost, newsletterSettings, createNewsletterRecord } from '../sanity/lib/newsletter-policy.mjs'

const submit = (data) => new Request('https://example.test/api/subscribe', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

test('requires explicit enablement and a dedicated token; never falls back to the public writer', async () => {
  const env = { NEWSLETTER_SIGNUPS_ENABLED: 'true', SANITY_API_TOKEN: 'recipes', NEXT_PUBLIC_SANITY_PROJECT_ID: 'proj', NEXT_PUBLIC_SANITY_DATASET: 'production' }
  assert.equal(newsletterSettings(env), null)
  assert.equal(newsletterSettings({ ...env, SANITY_NEWSLETTER_WRITE_TOKEN: 'private' }).token, 'private')
  const post = makeNewsletterPost({ getSettings: () => null, getClient: () => assert.fail() })
  const result = await post(submit({ email: 'person@example.test' }))
  assert.equal(result.status, 503)
  assert.equal(result.headers.get('cache-control'), 'no-store')
})

test('rejects bad or oversized input without initializing a client', async () => {
  const post = makeNewsletterPost({ getSettings: () => ({}), getClient: () => assert.fail() })
  for (const body of [{ email: [] }, { email: 'no-at' }, { email: 'x@y.test', source: 'a'.repeat(2200) }]) {
    assert.equal((await post(submit(body))).status, 400)
  }
})

test('stores only under the authenticated-only namespace and never reflects the address', async () => {
  const records = []
  const post = makeNewsletterPost({
    getSettings: () => ({}),
    getClient: () => ({
      fetch: async (query, p) => {
        assert.ok(query.includes('path("newsletter.**")'))
        return records.some((r) => r.email === p.email)
      },
      create: async (doc) => { records.push(doc) },
    }),
  })
  const first = await post(submit({ email: ' Reader@Example.Test ', source: 'homepage' }))
  const again = await post(submit({ email: 'reader@example.test' }))
  assert.equal(first.status, 200)
  assert.deepEqual(await first.json(), await again.json())
  assert.equal(records.length, 1)
  assert.equal(records[0].email, 'reader@example.test')
  assert.equal(records[0]._type, 'newsletterSubscriber')
  assert.match(records[0]._id, /^newsletter\.[0-9a-f-]{36}$/)
  assert.ok(!records[0]._id.includes('reader'))
  assert.notEqual(createNewsletterRecord('reader@example.test', 'homepage')._id, records[0]._id)
})

test('a storage error shows a generic error without leaking document data', async () => {
  const post = makeNewsletterPost({
    getSettings: () => ({}),
    getClient: () => ({ fetch: async () => { throw new Error('reader@example.test') } }),
  })
  const response = await post(submit({ email: 'reader@example.test' }))
  assert.equal(response.status, 503)
  assert.ok(!(await response.text()).includes('reader@example.test'))
})
