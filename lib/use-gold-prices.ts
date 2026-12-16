'use client'

import { useEffect, useState } from 'react'
import { goldState, isGoldPrices, refreshMs, type GoldPrices } from '@/lib/gold-prices'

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
    const response = await fetch('/api/altin', { signal: controller.signal, cache: 'no-store' })
    if (!response.ok) throw new Error('Gold prices unavailable')
    const data: unknown = await response.json()
    if (!isGoldPrices(data)) throw new Error('Invalid gold prices')
    const serverTime = Date.parse(response.headers.get('date') ?? '')
    clockOffset = Number.isFinite(serverTime) ? serverTime - Date.now() : 0
    prices = data
    failed = false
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
    function showPrices() {
      setState(goldState(prices, failed, Date.now() + clockOffset))
    }
    async function check() {
      window.clearTimeout(timer)
      if (document.hidden || stopped) return
      showPrices()
      if (!inFlight && Date.now() >= nextCheck) {
        nextCheck = Date.now() + refreshMs
        inFlight = refresh().finally(() => { inFlight = undefined })
      }
      if (inFlight) await inFlight
      if (document.hidden || stopped) return
      showPrices()
      window.clearTimeout(timer)
      timer = window.setTimeout(check, Math.max(0, nextCheck - Date.now()))
    }
    void check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    return () => {
      stopped = true
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
  }, [])

  return state
}
