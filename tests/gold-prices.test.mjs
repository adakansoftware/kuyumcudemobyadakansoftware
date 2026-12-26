import assert from 'node:assert/strict'
import { test } from 'node:test'
import { registerHooks } from 'node:module'
import { canReplacePrices, goldProducts, goldState, maxQuoteAgeMs, parseGoldPrices, refreshMs } from '../lib/gold-prices.ts'

const now = Date.parse('2026-12-16T12:03:00+03:00')
const codes = ['GRAM_ALTIN', 'CEYREK_ALTIN', 'YARIM_ALTIN', 'TAM_ALTIN', 'CUMHURIYET_ALTINI', '22_AYAR']

function feed() {
  const data = { success: true, updated_at: '2026-12-16 12:03:00', market: {} }
  for (const [index, code] of [...codes, 'ATA_ALTIN', 'HAS_ALTIN'].entries()) {
    data.market[code] = {
      code, updated_at: '2026-12-16 12:00:00',
      buy_price: String(100 + index), sell_price: String(101 + index), change_percent: '-0.25',
    }
  }
  return data
}

test('Van indicators preserve product, buy, sell and change order and use the oldest Turkish quote time', () => {
  const input = feed()
  input.market.CEYREK_ALTIN.updated_at = '2026-12-16 11:59:01'
  input.market.GRAM_ALTIN.buy_price = '99.5000'
  input.market.TAM_ALTIN.change_percent = '0'
  const data = parseGoldPrices(input, now)
  assert.deepEqual(goldProducts.map(([code]) => code), codes)
  assert.equal(data.updatedAt, Date.parse('2026-12-16T08:59:01Z'))
  assert.equal(data.quotes.length, 6)
  assert.deepEqual(data.quotes[0], { buy: 99.5, sell: 101, change: -0.25 })
  assert.deepEqual(data.quotes.map(row => row.sell), [101, 102, 103, 104, 105, 106])
  assert.equal(data.quotes[3].change, 0)
})

test('reject missing, mixed, malformed, expired or future quotes instead of guessing a price', () => {
  for (const value of [null, {}, { success: false }, { ...feed(), success: false }]) {
    assert.equal(parseGoldPrices(value, now), null)
  }
  for (const invalid of [
    { code: 'ATA_ALTIN' }, { buy_price: '0' }, { sell_price: '1' }, { buy_price: Infinity },
    { sell_price: '1,23' }, { change_percent: '' }, { change_percent: null }, { updated_at: null },
    { updated_at: '2026-12-15 12:03:00' }, { updated_at: '2026-12-16 12:20:00' },
    { updated_at: '2026-02-30 12:00:00' },
  ]) {
    const input = feed()
    Object.assign(input.market.CUMHURIYET_ALTINI, invalid)
    assert.equal(parseGoldPrices(input, now), null)
  }
  const missing = feed()
  delete missing.market['22_AYAR']
  assert.equal(parseGoldPrices(missing, now), null)
})

test('show delayed quotes after two source cycles or a failed refresh and hide expired values', () => {
  const data = parseGoldPrices(feed(), now)
  assert.equal(goldState(null, false, now).label, 'YÜKLENİYOR')
  assert.equal(goldState(null, true, now).label, 'VERİ YOK')
  assert.equal(goldState(data, false, now).label, 'GÖSTERGE')
  assert.equal(goldState(data, false, data.updatedAt + 10 * refreshMs).label, 'GECİKMELİ')
  assert.equal(goldState(data, true, now).label, 'GECİKMELİ')
  assert.equal(goldState(data, true, data.updatedAt + 24 * 60 * refreshMs).prices, null)
})

test('a late or invalid response cannot replace newer valid prices', () => {
  const current = parseGoldPrices(feed(), now)
  const next = { ...current, updatedAt: now }
  assert.ok(canReplacePrices(current, null, now))
  assert.ok(canReplacePrices(next, current, now))
  assert.ok(canReplacePrices(current, current, now))
  assert.equal(canReplacePrices(current, next, now), false)
  assert.equal(canReplacePrices({ ...next, quotes: [] }, current, now), false)
  assert.equal(canReplacePrices({ ...next, updatedAt: now + refreshMs + 1 }, null, now), false)
  assert.equal(canReplacePrices({ ...next, updatedAt: now - maxQuoteAgeMs }, null, now), false)
})

test('status changes at the quote deadlines even between polls', () => {
  const data = parseGoldPrices(feed(), now)
  const delayed = data.updatedAt + 10 * refreshMs
  const expires = data.updatedAt + maxQuoteAgeMs
  assert.equal(goldState(data, false, delayed - 1).nextChangeAt, delayed)
  assert.equal(goldState(data, false, delayed).nextChangeAt, expires)
  assert.equal(goldState(data, true, now).nextChangeAt, expires)
  assert.equal(goldState(data, false, expires).nextChangeAt, null)
  assert.equal(goldState(null, true, now).nextChangeAt, null)
})

async function loadRoute(t) {
  const alias = registerHooks({
    resolve(name, context, next) {
      if (name !== '@/lib/gold-prices') return next(name, context)
      return { shortCircuit: true, url: new URL('../lib/gold-prices.ts', import.meta.url).href }
    },
  })
  t.after(() => alias.deregister())
  // Keep the route's minute-long cache isolated between tests.
  return import(`../app/api/altin/route.ts?test=${encodeURIComponent(t.name)}`)
}

test('HEAD returns metadata without fetching the price feed', async t => {
  const { HEAD } = await loadRoute(t)
  const upstream = t.mock.method(globalThis, 'fetch')
  const response = HEAD()
  assert.equal(response.status, 200)
  assert.equal(response.body, null)
  assert.equal(response.headers.get('content-type'), 'application/json')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('x-robots-tag'), 'noindex')
  assert.equal(upstream.mock.callCount(), 0)
})

test('route refuses invalid responses and recovers at the next refresh', async t => {
  const { GET } = await loadRoute(t)
  let time = now
  t.mock.method(Date, 'now', () => time)
  const upstream = t.mock.method(globalThis, 'fetch')
  const invalidUtf8 = Buffer.from(JSON.stringify({ ...feed(), note: 'placeholder' }))
  invalidUtf8[invalidUtf8.lastIndexOf('placeholder')] = 0xff
  const badResponses = [
    () => new Response(JSON.stringify(feed()), { headers: { 'Content-Type': 'text/html' } }),
    () => new Response('{"success":', { headers: { 'Content-Type': 'application/json' } }),
    () => new Response(invalidUtf8, { headers: { 'Content-Type': 'application/json' } }),
    () => Response.json({ ...feed(), padding: 'x'.repeat(256 * 1024) }),
    () => { throw new Error('upstream timeout') },
  ]
  for (const reply of badResponses) {
    upstream.mock.mockImplementation(async () => reply())
    const response = await GET()
    assert.equal(response.status, 502)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.has('vercel-cdn-cache-control'), false)
    assert.deepEqual(await response.json(), { error: 'Fiyatlar alınamadı.' })
    time += refreshMs
  }
  upstream.mock.mockImplementation(async () => Response.json(feed(), {
    headers: { 'Content-Type': 'Application/JSON; charset=UTF-8' },
  }))
  const recovered = await GET()
  assert.equal(recovered.status, 200)
  assert.deepEqual(await recovered.json(), parseGoldPrices(feed(), time))
})

test('route only reads the configured feed, shares a refresh and releases no upstream payload on failure', async t => {
  const { GET } = await loadRoute(t)
  const clock = t.mock.method(Date, 'now', () => now)
  const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json(feed()))
  const responses = await Promise.all([GET(), GET(), GET()])
  assert.equal(upstream.mock.callCount(), 1)
  const [url, options] = upstream.mock.calls[0].arguments
  assert.equal(url, 'https://kuyumcuodasi.com/api/live-data')
  assert.equal(options.redirect, 'error')
  assert.equal(options.cache, 'no-store')
  for (const response of responses) {
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex')
    assert.deepEqual(await response.json(), parseGoldPrices(feed(), now))
  }
  clock.mock.mockImplementation(() => now + refreshMs)
  upstream.mock.mockImplementation(async () => new Response('private upstream details', { status: 503 }))
  const failed = await GET()
  assert.equal(upstream.mock.callCount(), 2)
  assert.equal(failed.status, 502)
  assert.equal(failed.headers.get('cache-control'), 'no-store')
  assert.doesNotMatch(await failed.text(), /private|upstream/)

  const nearExpiry = feed()
  for (const code of codes) nearExpiry.market[code].updated_at = '2026-12-15 12:05:10'
  clock.mock.mockImplementation(() => now + 2 * refreshMs)
  upstream.mock.mockImplementation(async () => Response.json(nearExpiry))
  const valid = await GET()
  assert.equal(valid.status, 200)
  assert.equal(valid.headers.get('vercel-cdn-cache-control'), 'public, s-maxage=10')

  clock.mock.mockImplementation(() => now + 2 * refreshMs + 10_000)
  const expired = await GET()
  assert.equal(expired.status, 502)
  assert.equal(expired.headers.get('cache-control'), 'no-store')
  assert.equal(upstream.mock.callCount(), 3)
})
