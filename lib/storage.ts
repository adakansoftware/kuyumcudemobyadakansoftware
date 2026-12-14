// Keep unsaved writes visible to all components when storage is blocked or full.
const pending = new Map<string, string>()

function readValue(key: string) {
  if (typeof window === 'undefined') return null
  try {
    return pending.get(key) ?? window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function parseStringList(raw: string | null): string[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    const items = value.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    return [...new Set(items)]
  } catch {
    return []
  }
}

export function readStringList(key: string): string[] {
  return parseStringList(readValue(key))
}

export function writeStringList(key: string, items: string[]): void {
  if (typeof window === 'undefined') return
  const raw = JSON.stringify(items)
  try {
    window.localStorage.setItem(key, raw)
    pending.delete(key)
  } catch {
    pending.set(key, raw)
  }
}

const favoritesKey = 'narin-favorites'
const favoritesChange = 'narin-favorites-change'

export function createFavoritesStore(productIds: Iterable<string>) {
  const validIds = new Set(productIds)
  let previous: string | null = null
  let snapshot: string[] = []

  // React needs the same reference until the stored value changes.
  function getSnapshot() {
    const raw = readValue(favoritesKey)
    if (raw !== previous) {
      previous = raw
      snapshot = parseStringList(raw).filter((id) => validIds.has(id))
    }
    return snapshot
  }

  function subscribe(onChange: () => void) {
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key === favoritesKey) onChange()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener(favoritesChange, onChange)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(favoritesChange, onChange)
    }
  }

  function update(id: string, removeOnly: boolean) {
    if (!validIds.has(id) || typeof window === 'undefined') return
    const current = getSnapshot()
    const saved = current.includes(id)
    if (removeOnly && !saved) return
    const next = saved ? current.filter((item) => item !== id) : [...current, id]
    writeStringList(favoritesKey, next)
    window.dispatchEvent(new Event(favoritesChange))
  }

  return {
    subscribe,
    getSnapshot,
    toggleFavorite: (id: string) => update(id, false),
    removeFavorite: (id: string) => update(id, true),
  }
}
