'use client'

import { useEffect, useState } from 'react'
import { canReplacePrices, goldState, nextPriceCheck, type GoldPrices } from '@/lib/gold-prices'

// Navigating between pages remounts SiteHeader. Reuse the current request
// and the last good response instead of starting another poll on every page.
let prices: GoldPrices | null = null
let failed = false
let nextCheck = 0
let inFlight: Promise<void> | undefined
let clockOffset = 0

async function refresh() {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 9000)
  try {
    const response = await fetch('/api/altin', { signal: controller.signal })
    if (!response.ok) throw new Error('Gold prices unavailable')
    const data: unknown = await response.json()
    const serverTime = Date.parse(response.headers.get('date') ?? '')
    const now = Date.now()
    const offset = Number.isFinite(serverTime) ? serverTime + Number(response.headers.get('Age') || 0) * 1000 - now : clockOffset
    if (!canReplacePrices(data, prices, now + offset)) throw new Error('Invalid or older gold prices')
    clockOffset = offset
    prices = data
    failed = response.headers.get('X-Quote-Fallback') === '1'
  } catch {
    failed = true
  } finally {
    window.clearTimeout(timeout)
  }
}

export function useGoldPrices() {
  const [state, setState] = useState(() => goldState(null, false, 0))

  useEffect(() => {
    let stopped = false
    let timer: number
    let statusTimer: number
    function showPrices() {
      window.clearTimeout(statusTimer)
      const now = Date.now() + clockOffset
      const current = goldState(prices, failed, now)
      setState(current)
      // Price validity can end between polls or while the next request is still pending.
      if (current.nextChangeAt !== null) {
        statusTimer = window.setTimeout(showPrices, current.nextChangeAt - now)
      }
    }
    async function check() {
      window.clearTimeout(timer)
      if (document.hidden || stopped) return
      showPrices()
      if (!inFlight && Date.now() + clockOffset >= nextCheck) {
        nextCheck = nextPriceCheck(Date.now() + clockOffset)
        inFlight = refresh().finally(() => { inFlight = undefined })
      }
      if (inFlight) await inFlight
      if (document.hidden || stopped) return
      showPrices()
      window.clearTimeout(timer)
      timer = window.setTimeout(check, Math.max(0, nextCheck - (Date.now() + clockOffset)))
    }
    void check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    return () => {
      stopped = true
      window.clearTimeout(timer)
      window.clearTimeout(statusTimer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
  }, [])

  return state
}
