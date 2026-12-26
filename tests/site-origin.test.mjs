import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveSiteOrigin } from '../lib/site-origin.ts'

test('canonical URLs default to the storefront, independent of the deployment provider', () => {
  assert.equal(resolveSiteOrigin('https://www.example.org/'), 'https://www.example.org')
  assert.equal(resolveSiteOrigin(''), 'https://incikuyumculukvan.com')
  assert.equal(resolveSiteOrigin(), 'https://incikuyumculukvan.com')
})

test('a bad site setting must not publish broken canonical or sitemap URLs', () => {
  for (const value of [
    'example.org',
    'http://example.org',
    'https://shop@example.org',
    'https://example.org/koleksiyonlar',
    'https://example.org/?query=1',
    'https://example.org/#section',
  ]) {
    assert.throws(() => resolveSiteOrigin(value))
  }
})
