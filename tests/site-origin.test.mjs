import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveSiteOrigin } from '../lib/site-origin.ts'

test('canonical URLs use the preferred domain, then the Vercel production host', () => {
  assert.equal(resolveSiteOrigin('https://www.example.org/', 'shop.vercel.app'), 'https://www.example.org')
  assert.equal(resolveSiteOrigin('', 'shop.vercel.app'), 'https://shop.vercel.app')
  assert.equal(resolveSiteOrigin(), 'https://kuyumcudemobyadakansoftware.vercel.app')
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
