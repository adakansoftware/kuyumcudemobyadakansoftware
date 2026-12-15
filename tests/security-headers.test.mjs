import assert from 'node:assert/strict'
import { test } from 'node:test'
import config from '../next.config.mjs'

async function headersFor(mode) {
  const original = process.env.NODE_ENV
  try {
    process.env.NODE_ENV = mode
    const rule = (await config.headers()).find(({ source }) => source === '/:path*')
    return new Headers(rule.headers.map(({ key, value }) => [key, value]))
  } finally {
    if (original === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = original
  }
}

test('production restricts scripts, network destinations, frames and browser features', async () => {
  const headers = await headersFor('production')
  const policy = headers.get('Content-Security-Policy').split('; ')
  for (const directive of [
    "default-src 'none'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
    "frame-src 'none'", "worker-src 'none'",
    "form-action 'self'", "script-src-attr 'none'", "connect-src 'self'", "font-src 'self'",
    "img-src 'self' https://images.unsplash.com",
  ]) assert.ok(policy.includes(directive), directive)
  const scripts = policy.find((part) => part.startsWith('script-src '))
  assert.ok(scripts.includes("'self'"))
  assert.doesNotMatch(scripts, /unsafe-eval|https?:|data:|blob:|\*/)
  assert.equal(headers.get('X-Frame-Options'), 'DENY')
  assert.equal(headers.get('X-Content-Type-Options'), 'nosniff')
  assert.equal(headers.get('Cross-Origin-Opener-Policy'), 'same-origin')
  assert.equal(headers.get('Cross-Origin-Resource-Policy'), 'same-origin')
  assert.equal(headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin')
  assert.match(headers.get('Strict-Transport-Security'), /^max-age=63072000/)
  for (const feature of ['camera', 'microphone', 'geolocation', 'payment']) {
    assert.ok(headers.get('Permissions-Policy').includes(feature + '=()'))
  }
  assert.equal(config.poweredByHeader, false)
  assert.equal(config.experimental.sri.algorithm, 'sha384')
})

test('development allows Next.js hot reload without setting a persistent HTTPS policy', async () => {
  const headers = await headersFor('development')
  assert.equal(headers.has('Strict-Transport-Security'), false)
  assert.doesNotMatch(headers.get('Content-Security-Policy'), /default-src |connect-src |script-src /)
  assert.equal(headers.get('X-Frame-Options'), 'DENY')
})

test('only the public SVG files override the document policy, and none can run scripts', async () => {
  const svgRules = (await config.headers()).filter(rule => rule.source.endsWith('.svg'))
  assert.deepEqual(svgRules.map(rule => rule.source).sort(), ['/icon.svg', '/placeholder-logo.svg', '/placeholder.svg'])
  for (const rule of svgRules) {
    const policy = rule.headers.find(header => header.key === 'Content-Security-Policy').value
    assert.match(policy, /script-src 'none'/)
    assert.match(policy, /default-src 'none'/)
  }
})
