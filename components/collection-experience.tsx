'use client'

import { useLayoutEffect, useMemo, useState } from 'react'
import { filterOptions, initialListing, pageSize, readListing, type FilterMap, type Listing } from '@/lib/listing'
import { useFavorites } from '@/lib/use-favorites'
import { useDialog } from '@/lib/use-dialog'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ChevronDown, Heart, SlidersHorizontal, X } from 'lucide-react'
import { categoryLabels, city, collectionImage, directionsUrl, district, illustrativeModelLabel, products, streetAddress } from '@/lib/catalog'
import { SiteHeader } from '@/components/site-header'
import { BreadcrumbItem } from '@/components/seo-breadcrumbs'
import type { Product } from '@/lib/catalog'

const categories = ['Yüzük', 'Kolye', 'Küpe', 'Bilezik', 'Alyans']

function getFilterValue(product: Product, group: string) {
  if (group === 'Ürün kategorisi') return categoryLabels[product.category]
  if (group === 'Altın ayarı') return product.purity ?? ''
  if (group === 'Altın rengi') return product.color
  if (group === 'Taş türü') return product.stone
  if (group === 'Koleksiyon') return product.collection
  if (group === 'Karat') {
    const carat = Number(product.carat.replace(',', '.').replace(' ct', ''))
    if (product.carat === '—') return ''
    if (carat <= 0.25) return '0,01–0,25 ct'
    if (carat <= 0.5) return '0,26–0,50 ct'
    return '0,51 ct ve üzeri'
  }
  if (product.illustrative) return ''
  const sampleIndex = Number(product.id.slice(-2))
  return sampleIndex % 3 === 0 ? '50.001 ₺ ve üzeri' : sampleIndex % 2 === 0 ? '25.001–50.000 ₺' : '0–25.000 ₺'
}

function matchesFilters(product: Product, filters: FilterMap, excludedGroup?: string) {
  return Object.entries(filters).every(([group, values]) =>
    group === excludedGroup || !values.length || values.includes(getFilterValue(product, group)),
  )
}

function ProductGrid({ items, onQuickView, onReset }: {
  items: Product[]
  onQuickView: (product: Product) => void
  onReset: () => void
}) {
  const { favorites, toggleFavorite } = useFavorites()
  if (!items.length) return <div className="catalog-empty"><span className="eyebrow">BU SEÇKİDE PARÇA BULUNAMADI</span><h2>Aramanızı biraz değiştirelim.</h2><p>Filtreleri temizleyebilir veya tüm koleksiyonlara göz atabilirsiniz.</p><Link className="button button-dark" href="/koleksiyonlar" onNavigate={onReset}>Tüm koleksiyonlar <ArrowRight size={15} /></Link></div>
  return <div className="catalog-grid">{items.map((product, index) => <article className="catalog-product" key={product.id} style={{ ['--product-index' as string]: index }}><Link href={`/urun/${product.slug}`} className="catalog-product-image"><img src={product.image} alt={`${product.name} — ${product.material}`} loading="lazy" /><span className="catalog-image-index">{product.reference}</span></Link><button className={`product-heart ${favorites.includes(product.id) ? 'is-favorite' : ''}`} aria-label={favorites.includes(product.id) ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart /></button><button className="catalog-quick-view" aria-label={`Hızlı incele: ${product.name}`} onClick={() => onQuickView(product)}>Hızlı incele <ArrowRight size={14} /></button><Link className="catalog-product-meta" href={`/urun/${product.slug}`}><span className="catalog-product-category">{product.categoryLabel} · {product.collection}</span><span className="catalog-product-name">{product.name}</span><span className="catalog-product-detail">{product.illustrative ? `${product.color} · ${illustrativeModelLabel}` : `${product.purity} · ${product.color}${product.stone !== 'Taşsız' ? ` · ${product.stone}` : ''}`}</span></Link></article>)}</div>
}

// Keep each Back/Forward entry independent and retain the router's own history fields.
function rememberListing(listing: Listing, scrollY?: number) {
  try {
    const narinListing = { ...listing, path: location.pathname, scrollY }
    history.replaceState({ ...history.state, narinListing }, '')
  } catch {
    // Restricted browser history must not prevent filtering.
  }
}

export function CollectionExperience({ slug }: { slug?: string }) {
  const [listing, setListing] = useState(initialListing)
  const { filters, sort, visibleCount } = listing
  const normalizedSlug = slug === 'pirlanta' ? 'yuzuk' : slug === 'altin' ? 'bilezik' : slug
  const title = slug === 'pirlanta' ? 'Pırlanta' : slug === 'altin' ? 'Altın' : slug ? categoryLabels[normalizedSlug || ''] || 'Koleksiyon' : 'Tüm koleksiyonlar'
  const categoryKey = slug === 'altin' ? undefined : normalizedSlug
  const sectionProducts = useMemo(() => products.filter((product) =>
    (!categoryKey || product.category === categoryKey) && (slug !== 'pirlanta' || product.stone === 'Doğal pırlanta'),
  ), [slug, categoryKey])

  useLayoutEffect(() => {
    const saved = readListing(history.state?.narinListing, location.pathname, sectionProducts.length)
    if (!saved) return
    setListing(saved.listing)
    if (saved.scrollY === undefined) return
    const frame = requestAnimationFrame(() => window.scrollTo({ top: saved.scrollY, behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [sectionProducts])

  useLayoutEffect(() => {
    const savePosition = () => rememberListing(listing, window.scrollY)
    const leaving = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element && event.target.closest('a[href]')
      if (link instanceof HTMLAnchorElement && link.origin === location.origin && link.pathname !== location.pathname) {
        savePosition()
      }
    }
    document.addEventListener('click', leaving, true)
    window.addEventListener('pagehide', savePosition)
    return () => {
      document.removeEventListener('click', leaving, true)
      window.removeEventListener('pagehide', savePosition)
    }
  }, [listing])

  function updateListing(change: Partial<Listing>) {
    const next = { ...listing, ...change }
    setListing(next)
    rememberListing(next)
  }

  const [filterOpen, setFilterOpen] = useState(false)
  const [quickView, setQuickView] = useState<Product | null>(null)
  const { favorites, toggleFavorite } = useFavorites()
  const quickFavorite = Boolean(quickView && favorites.includes(quickView.id))
  const filterRef = useDialog<HTMLElement>(filterOpen, () => setFilterOpen(false))
  const quickRef = useDialog<HTMLElement>(Boolean(quickView), () => setQuickView(null))
  const filtered = useMemo(() => {
    const result = sectionProducts.filter((product) => matchesFilters(product, filters))
    if (sort === 'Ada göre') result.sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    if (sort === 'Yeniler') result.reverse()
    return result
  }, [sectionProducts, filters, sort])
  function countOption(group: string, value: string) {
    return sectionProducts.filter((product) =>
      getFilterValue(product, group) === value && matchesFilters(product, filters, group),
    ).length
  }
  const activeCount = Object.values(filters).reduce((total, values) => total + values.length, 0)
  const toggleFilter = (group: string, value: string) => {
    const values = filters[group] ?? []
    const next = values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
    updateListing({ filters: { ...filters, [group]: next } })
  }
  const resetListing = () => {
    if (!slug) updateListing(initialListing)
  }

  return <><SiteHeader /><main className="catalog-page">
    <div className="catalog-breadcrumb" itemScope itemType="https://schema.org/BreadcrumbList">
      <BreadcrumbItem position={1} href="/">Ana Sayfa</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={2} href="/koleksiyonlar" current={!slug}>Koleksiyonlar</BreadcrumbItem>
      {slug && <><span>/</span><BreadcrumbItem position={3}>{title}</BreadcrumbItem></>}
    </div>
    <section className="catalog-hero"><div className="catalog-hero-copy"><span className="eyebrow">İNCİ KOLEKSİYONLARI</span><h1>{title === 'Tüm koleksiyonlar' ? <>Her anın <em>bir ışıltısı.</em></> : <>{title}<em> koleksiyonu.</em></>}</h1><p>İncelikle tasarlandı, size ait bir hikâyeye eşlik etsin diye.</p><Link className="text-link" href="#catalog-list">Seçkiyi keşfet <ArrowDown size={14} /></Link></div><div className="catalog-hero-image"><img src={collectionImage(slug)} alt={slug === "kolye" ? "Temsili taşsız sarı altın zincir" : `${title} koleksiyonu`} /><span>İNCİ KUYUMCULUK</span></div></section><nav className="catalog-category-nav" aria-label="Koleksiyon kategorileri"><Link className={!slug ? 'is-current' : ''} href="/koleksiyonlar" onNavigate={resetListing}>Tümü</Link>{categories.map((name) => { const key = name === 'Yüzük' ? 'yuzuk' : name === 'Küpe' ? 'kupe' : name.toLocaleLowerCase('tr'); return <Link className={slug === key ? 'is-current' : ''} href={`/koleksiyonlar/${key}`} key={name}>{name}</Link> })}</nav><section className="catalog-list" id="catalog-list"><div className="catalog-toolbar"><span className="catalog-count">{filtered.length} parça</span><div className="catalog-toolbar-actions"><button className="filter-trigger" aria-expanded={filterOpen} onClick={() => setFilterOpen(true)}><SlidersHorizontal size={15} /> Filtrele {activeCount > 0 && <span>{activeCount}</span>}</button><label className="sort-select">Sırala <select aria-label="Ürünleri sırala" value={sort} onChange={(event) => updateListing({ sort: event.target.value })}><option>Öne çıkanlar</option><option>Yeniler</option><option>Ada göre</option></select><ChevronDown size={14} /></label></div></div>{activeCount > 0 && <div className="active-filters">{Object.entries(filters).flatMap(([group, values]) => values.map((value) => <button key={`${group}-${value}`} onClick={() => toggleFilter(group, value)}>{value}<X size={12} /></button>))}<button className="clear-filters" onClick={() => updateListing({ filters: {} })}>Tümünü temizle</button></div>}<ProductGrid items={filtered.slice(0, visibleCount)} onQuickView={setQuickView} onReset={resetListing} />{filtered.length > visibleCount && <button className="load-more" onClick={() => updateListing({ visibleCount: visibleCount + pageSize })}>Daha fazla göster <ArrowDown size={14} /></button>}</section></main><SiteFooter />
  {filterOpen && <div className="filter-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFilterOpen(false) }}><section className="filter-drawer" role="dialog" ref={filterRef} tabIndex={-1} aria-modal="true" aria-labelledby="filter-title"><div className="filter-drawer-head"><span className="eyebrow">İNCİ SEÇKİSİ</span><button className="icon-button" aria-label="Filtreleri kapat" onClick={() => setFilterOpen(false)}><X /></button></div><h2 id="filter-title">Filtreler</h2><div className="filter-groups">{Object.entries(filterOptions).map(([group, values]) => <details className="filter-group" key={group} open><summary>{group}<ChevronDown size={14} /></summary><div className="filter-options">{values.map((value) => <label key={value}><input type="checkbox" checked={filters[group]?.includes(value) || false} onChange={() => toggleFilter(group, value)} /><span className="custom-check" />{value}<small>{countOption(group, value)}</small></label>)}</div></details>)}</div><p className="filter-note">Fiyat aralıkları örnek katalog sınıflandırmasıdır; net bilgi için butiğimize danışın.</p><div className="filter-drawer-actions"><button className="text-link" onClick={() => updateListing({ filters: {} })}>Temizle</button><button className="button button-dark" onClick={() => setFilterOpen(false)}>Sonuçları gör <span>{filtered.length}</span></button></div></section></div>}
  {quickView && <div className="quick-view-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQuickView(null) }}><section className="quick-view" role="dialog" ref={quickRef} tabIndex={-1} aria-modal="true" aria-labelledby="quick-view-title"><button className="icon-button quick-view-close" aria-label="Hızlı görünümü kapat" onClick={() => setQuickView(null)}><X /></button><div className="quick-view-image"><img src={quickView.image} alt={quickView.name} /></div><div className="quick-view-copy"><span className="eyebrow">{quickView.reference}</span><h2 id="quick-view-title">{quickView.name}</h2><p className="quick-view-material">{quickView.illustrative ? `${quickView.color} · ${illustrativeModelLabel}` : `${quickView.material} · ${quickView.purity} · ${quickView.color}`}</p><p>{quickView.description}</p><dl><div><dt>Taş</dt><dd>{quickView.stone}{!quickView.illustrative && ` · ${quickView.carat}`}</dd></div>{!quickView.illustrative && <div><dt>Ağırlık</dt><dd>{quickView.weight}</dd></div>}</dl><button className={`quick-view-favorite ${quickFavorite ? 'is-favorite' : ''}`} type="button" aria-pressed={quickFavorite} onClick={() => toggleFavorite(quickView.id)}><Heart size={16} />{quickFavorite ? 'Favorilerinizde' : 'Favorilere ekle'}</button><Link className="button button-dark" href={`/urun/${quickView.slug}`} onClick={() => setQuickView(null)}>Ürün detayını incele <ArrowRight size={15} /></Link><a className="text-link" href="/iletisim">İletişim bilgileri <ArrowRight size={14} /></a></div></section></div>}
  </>
}

// Avoid fetching a 21 MB font for visitors who never approach the footer.
function loadCreditFont(node: HTMLDivElement | null) {
  if (!node) return
  if (!('IntersectionObserver' in window)) {
    node.dataset.loadFont = ''
    return
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    node.dataset.loadFont = ''
    observer.disconnect()
  }, { rootMargin: '1000px 0px' })
  observer.observe(node)
  return () => observer.disconnect()
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-top"><div className="footer-brand"><Link className="wordmark wordmark-footer" href="/">İNCİ<small>KUYUMCULUK</small></Link><p>İncelikle tasarlandı.<br />Ömür boyu sizinle.</p><a href={directionsUrl} aria-label="İnci Kuyumculuk için yol tarifi">Yol tarifi <ArrowRight size={13} /></a></div><div className="footer-column"><span>KOLEKSİYONLAR</span><Link href="/koleksiyonlar/pirlanta">Pırlanta</Link><Link href="/koleksiyonlar/altin">Altın</Link><Link href="/koleksiyonlar/kolye">Kolye</Link><Link href="/koleksiyonlar/alyans">Alyans</Link></div><div className="footer-column"><span>İNCİ</span><Link href="/hakkimizda">Hakkımızda</Link><Link href="/butigimiz">Butiğimiz</Link><Link href="/iletisim">İletişim</Link><Link href="/sss">Sıkça sorulanlar</Link></div><div className="footer-contact"><span>MAĞAZA ADRESİ</span><a href="/iletisim">{district}, {city}</a><a href={directionsUrl}>{streetAddress}</a><Link href="/bakim-rehberi">Mücevher bakımı <ArrowRight size={14} /></Link></div></div>
      <div className="footer-bottom">
        <span>© 2026 İnci Kuyumculuk. Tüm hakları saklıdır.</span>
        <div><Link href="/sss">Gizlilik</Link><Link href="/sss">Yasal bilgiler</Link></div>
        <div className="credit" ref={loadCreditFont}>
          <div className="adakan-credit break-words text-xs text-muted-foreground">
            Designed by{' '}
            <a
              href="https://www.adakansoftware.com"
              target="_blank"
              rel="noopener noreferrer"
              className="adakan-credit font-medium text-foreground transition-colors hover:text-primary"
            >
              Adakan Software
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
