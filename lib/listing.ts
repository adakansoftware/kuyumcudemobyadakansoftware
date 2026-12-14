export const filterOptions: Record<string, string[]> = {
  'Ürün kategorisi': ['Yüzük', 'Kolye', 'Küpe', 'Bileklik', 'Bilezik', 'Alyans'],
  'Altın ayarı': ['14 Ayar', '18 Ayar', '22 Ayar'],
  'Altın rengi': ['Sarı Altın', 'Beyaz Altın', 'Rose Altın'],
  'Taş türü': ['Doğal pırlanta', 'Tatlı su incisi', 'Sedef', 'Taşsız'],
  Karat: ['0,01–0,25 ct', '0,26–0,50 ct', '0,51 ct ve üzeri'],
  'Fiyat aralığı': ['0–25.000 ₺', '25.001–50.000 ₺', '50.001 ₺ ve üzeri'],
  Koleksiyon: ['Işık', 'Sonsuz', 'İnci', 'İstanbul', 'Bir Ömür', 'İz'],
}
export type FilterMap = Record<string, string[]>

export const pageSize = 12
export const initialListing = {
  filters: {} as FilterMap,
  sort: 'Öne çıkanlar',
  visibleCount: pageSize,
}

export type Listing = typeof initialListing

// Only restore values supported by this listing and version of the catalog.
export function readListing(value: unknown, path: string, productCount: number) {
  if (!value || typeof value !== 'object' || !('path' in value) || value.path !== path) return null
  const filters: FilterMap = {}
  const saved = 'filters' in value && value.filters
  if (saved && typeof saved === 'object') {
    for (const [group, options] of Object.entries(filterOptions)) {
      const selected = (saved as Record<string, unknown>)[group]
      if (!Array.isArray(selected)) continue
      const valid = selected.filter((item): item is string => options.includes(item))
      if (valid.length) filters[group] = [...new Set(valid)]
    }
  }
  const sort = 'sort' in value && (value.sort === 'Ada göre' || value.sort === 'Yeniler')
    ? value.sort : initialListing.sort
  const limit = 'visibleCount' in value ? value.visibleCount : null
  const visibleCount = typeof limit === 'number' && limit > 0 && limit % pageSize === 0
    ? Math.min(limit, Math.max(pageSize, Math.ceil(productCount / pageSize) * pageSize))
    : pageSize
  const scrollY = 'scrollY' in value && typeof value.scrollY === 'number' && Number.isFinite(value.scrollY)
    ? Math.max(0, value.scrollY) : undefined
  return { listing: { filters, sort, visibleCount }, scrollY }
}
