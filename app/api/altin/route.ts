import { nextPriceCheck, parseGoldPrices, quoteExpiry, type GoldPrices } from '@/lib/gold-prices'

export const dynamic = 'force-dynamic'

const source = 'https://kuyumcuodasi.com/api/live-data'
const maxBytes = 256 * 1024
const uncachedHeaders = { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' }

async function readPrices(): Promise<GoldPrices | null> {
  const response = await fetch(source, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    redirect: 'manual',
    signal: AbortSignal.timeout(6000),
  })
  const mediaType = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase()
  if (!response.ok || !response.body || mediaType !== 'application/json') {
    await response.body?.cancel()
    return null
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let body = ''
  let bytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > maxBytes) return null
      body += decoder.decode(value, { stream: true })
    }
    return parseGoldPrices(JSON.parse(body + decoder.decode()), Date.now())
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}

// Coalesce simultaneous requests on a cold instance. The CDN may only cache
// a successful result for the time remaining in this same refresh window.
let pending: Promise<GoldPrices | null> | undefined
let expiresAt = 0

export function HEAD() {
  return new Response(null, {
    headers: { ...uncachedHeaders, 'Content-Type': 'application/json' },
  })
}

export async function GET() {
  if (!pending || Date.now() >= expiresAt) {
    expiresAt = nextPriceCheck(Date.now())
    pending = readPrices().catch(() => null)
  }
  const windowEnd = expiresAt
  const prices = await pending
  const now = Date.now()
  const headers = new Headers(uncachedHeaders)
  if (!prices || now >= quoteExpiry(prices.updatedAt)) {
    return Response.json({ error: 'Fiyatlar alınamadı.' }, { status: 502, headers })
  }
  const cacheUntil = Math.min(windowEnd, quoteExpiry(prices.updatedAt))
  const ttl = Math.max(0, Math.floor((cacheUntil - now) / 1000))
  headers.set('Cache-Control', `public, max-age=${ttl}, must-revalidate`)
  headers.set('Vercel-CDN-Cache-Control', `public, s-maxage=${ttl}`)
  return Response.json(prices, { headers })
}
