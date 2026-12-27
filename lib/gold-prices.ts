export const goldProducts = [
  ['GRAM_ALTIN', 'Gram Altın'],
  ['CEYREK_ALTIN', 'Çeyrek Altın'],
  ['YARIM_ALTIN', 'Yarım Altın'],
  ['TAM_ALTIN', 'Tam Altın'],
  ['CUMHURIYET_ALTINI', 'Cumhuriyet Altını'],
  ['22_AYAR', '22 Ayar Bilezik'],
] as const

const minuteMs = 60_000
export const refreshMs = 5 * minuteMs
// Align the browser and the shared feed cache to the same five-minute window.
// Istanbul midnight is a minute boundary, regardless of the visitor's timezone.
export function nextPriceCheck(now: number) {
  return (Math.floor(now / refreshMs) + 1) * refreshMs
}

const delayedAfterMs = 10 * minuteMs
const dayMs = 24 * 60 * minuteMs
const istanbulOffset = 3 * 60 * minuteMs

function nextMidnight(time: number) {
  return (Math.floor((time + istanbulOffset) / dayMs) + 1) * dayMs - istanbulOffset
}

// Include the publication day and nine further Istanbul dates for long closures.
export function quoteExpiry(time: number) {
  return nextMidnight(time) + 9 * dayMs
}

type Quote = {
  buy: number
  sell: number
  change: number
}

export type GoldPrices = {
  updatedAt: number
  quotes: Quote[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function decimal(value: unknown) {
  if (typeof value === 'number') return value
  if (typeof value !== 'string' || !/^-?\d{1,10}(?:\.\d{1,8})?$/.test(value)) return NaN
  return Number(value)
}

// The feed reports Turkish wall time without a UTC offset.
function quoteTime(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) return NaN
  const iso = value.replace(' ', 'T')
  const clock = Date.parse(iso + 'Z')
  if (!Number.isFinite(clock) || new Date(clock).toISOString().slice(0, 19) !== iso) return NaN
  return Date.parse(iso + '+03:00')
}

export function isGoldPrices(value: unknown): value is GoldPrices {
  if (!isRecord(value) || !Number.isSafeInteger(value.updatedAt)) return false
  return Array.isArray(value.quotes) && value.quotes.length === goldProducts.length &&
    value.quotes.every(row => isRecord(row) &&
      typeof row.buy === 'number' && row.buy > 0 &&
      typeof row.sell === 'number' && row.sell >= row.buy && row.sell < 1_000_000_000 &&
      typeof row.change === 'number' && Number.isFinite(row.change) && row.change >= -100)
}

export function parseGoldPrices(data: unknown, now: number): GoldPrices | null {
  if (!isRecord(data) || data.success !== true || !isRecord(data.market)) return null
  const quotes: Quote[] = []
  let updatedAt = Infinity
  // The Van page uses the general Kapalıçarşı table. Its portal refresh time
  // can be newer than the quotes. Use the oldest of the six actual timestamps.
  for (const [code] of goldProducts) {
    const row = data.market[code]
    if (!isRecord(row) || row.code !== code) return null
    const time = quoteTime(row.updated_at)
    if (!Number.isFinite(time) || time > now + minuteMs || now >= quoteExpiry(time)) return null
    updatedAt = Math.min(updatedAt, time)
    quotes.push({
      buy: decimal(row.buy_price),
      sell: decimal(row.sell_price),
      change: decimal(row.change_percent),
    })
  }
  const prices = { updatedAt, quotes }
  return isGoldPrices(prices) ? prices : null
}

function isCurrent(data: GoldPrices, now: number) {
  return data.updatedAt <= now + minuteMs && now < quoteExpiry(data.updatedAt)
}

export function canReplacePrices(data: unknown, previous: GoldPrices | null, now: number): data is GoldPrices {
  return isGoldPrices(data) && isCurrent(data, now) &&
    (!previous || !isCurrent(previous, now) || data.updatedAt >= previous.updatedAt)
}

export function goldState(data: GoldPrices | null, failed: boolean, now: number) {
  if (!data || !isCurrent(data, now)) {
    return { label: failed || data ? 'VERİ YOK' : 'YÜKLENİYOR', prices: null, nextChangeAt: null }
  }
  const staleAt = Math.min(data.updatedAt + delayedAfterMs, nextMidnight(data.updatedAt))
  const delayed = failed || now >= staleAt
  return {
    label: delayed ? 'GECİKMELİ' : 'GÖSTERGE',
    prices: data,
    nextChangeAt: delayed ? quoteExpiry(data.updatedAt) : staleAt,
  }
}
