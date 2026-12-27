import { canReplacePrices, nextPriceCheck, quoteExpiry } from '../lib/gold-prices.ts'

// An internal edge-cache key, separate from the five-minute public response.
const snapshot = 'https://incikuyumculukvan.com/.cache/last-valid-gold-v1'

async function readSnapshot(cache) {
  try {
    const entry = await cache.match(snapshot)
    const prices = entry && await entry.json()
    return canReplacePrices(prices, null, Date.now()) ? { prices, until: Number(entry.headers.get('X-Checked-Until')) } : null
  } catch {
    return null
  }
}

export async function servePrices(get, cache, ctx, published = null) {
  const entry = await readSnapshot(cache)
  const cached = entry?.prices
  const start = Date.now()
  const until = nextPriceCheck(start)
  if (entry?.until === until && canReplacePrices(cached, null, start) &&
      (!canReplacePrices(published, null, start) || cached.updatedAt >= published.updatedAt)) {
    const ttl = Math.floor((Math.min(until, quoteExpiry(cached.updatedAt)) - start) / 1000)
    return Response.json(cached, { headers: {
      'Cache-Control': 'public, max-age=' + ttl + ', must-revalidate', 'X-Robots-Tag': 'noindex',
    } })
  }
  const response = await get()
  const latest = response.ok ? await response.clone().json() : null
  const now = Date.now()
  const previous = canReplacePrices(cached, null, now) &&
    (!canReplacePrices(published, null, now) || cached.updatedAt >= published.updatedAt)
    ? cached : canReplacePrices(published, null, now) ? published : null
  if (canReplacePrices(latest, previous, now)) {
    if (now < until) {
      const ttl = Math.floor((quoteExpiry(latest.updatedAt) - now) / 1000)
      if (ttl > 0) {
        const saved = Response.json(latest, { headers: { 'Cache-Control': 'public, max-age=' + ttl, 'X-Checked-Until': String(until) } })
        ctx.waitUntil(cache.put(snapshot, saved).catch(() => {}))
      }
    }
    return response
  }
  if (!canReplacePrices(previous, null, now)) return response
  return Response.json(previous, {
    headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Quote-Fallback': '1' },
  })
}
