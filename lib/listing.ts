export const filterOptions: Record<string, string[]> = {
  'Ürün kategorisi': ['Yüzük', 'Kolye', 'Küpe', 'Bileklik', 'Bilezik', 'Alyans', 'Kelepçe', 'Diğer parçalar'],
  'Altın ayarı': ['14 Ayar', '18 Ayar', '22 Ayar'],
  'Altın rengi': ['Sarı Altın', 'Beyaz Altın', 'Rose Altın'],
  'Taş türü': ['Doğal pırlanta', 'Tatlı su incisi', 'Sedef', 'Taşsız'],
  Karat: ['0,01–0,25 ct', '0,26–0,50 ct', '0,51 ct ve üzeri'],
  'Fiyat aralığı': ['0–25.000 ₺', '25.001–50.000 ₺', '50.001 ₺ ve üzeri'],
  Koleksiyon: ['Işık', 'Sonsuz', 'İnci', 'İstanbul', 'Bir Ömür', 'İz', 'Vitrin', 'Van Esintisi'],
}
export type FilterMap = Record<string, string[]>

export const pageSize = 12
export const initialListing = {
  filters: {} as FilterMap,
  sort: 'Öne çıkanlar',
  visibleCount: pageSize,
}

export type Listing = typeof initialListing

function ownField(value: unknown, key: string): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Object.hasOwn(value, key)) return
  return (value as Record<string, unknown>)[key]
}

// Only restore values supported by this listing and version of the catalog.
export function readListing(value: unknown, path: string, productCount: number) {
  if (ownField(value, 'path') !== path) return null
  const filters: FilterMap = {}
  const saved = ownField(value, 'filters')
  for (const [group, options] of Object.entries(filterOptions)) {
    const selected = ownField(saved, group)
    if (!Array.isArray(selected) || selected.length > 32) continue
    const valid = selected.filter((item): item is string => typeof item === 'string' && options.includes(item))
    if (valid.length) filters[group] = [...new Set(valid)]
  }
  const order = ownField(value, 'sort')
  const sort = order === 'Ada göre' || order === 'Yeniler' ? order : initialListing.sort
  const limit = ownField(value, 'visibleCount')
  const visibleCount = typeof limit === 'number' && Number.isSafeInteger(limit) && limit > 0 && limit % pageSize === 0
    ? Math.min(limit, Math.max(pageSize, Math.ceil(productCount / pageSize) * pageSize))
    : pageSize
  const offset = ownField(value, 'scrollY')
  const scrollY = typeof offset === 'number' && Number.isFinite(offset) ? Math.max(0, offset) : undefined
  return { listing: { filters, sort, visibleCount }, scrollY }
}
