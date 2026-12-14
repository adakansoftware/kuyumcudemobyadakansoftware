'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ChevronDown, Heart, SlidersHorizontal, X } from 'lucide-react'
import { categoryLabels, products } from '@/lib/catalog'
import { SiteHeader } from '@/components/site-header'
import type { Product } from '@/lib/catalog'

const categories = ['Yüzük', 'Kolye', 'Küpe', 'Bilezik', 'Alyans']
const filterOptions: Record<string, string[]> = {
  'Ürün kategorisi': ['Yüzük', 'Kolye', 'Küpe', 'Bileklik', 'Bilezik', 'Alyans'],
  'Altın ayarı': ['14 Ayar', '18 Ayar', '22 Ayar'],
  'Altın rengi': ['Sarı Altın', 'Beyaz Altın', 'Rose Altın'],
  'Taş türü': ['Doğal pırlanta', 'Tatlı su incisi', 'Sedef', 'Taşsız'],
  Karat: ['0,01–0,25 ct', '0,26–0,50 ct', '0,51 ct ve üzeri'],
  'Fiyat aralığı': ['0–25.000 ₺', '25.001–50.000 ₺', '50.001 ₺ ve üzeri'],
  Koleksiyon: ['Işık', 'Sonsuz', 'İnci', 'İstanbul', 'Bir Ömür', 'İz'],
}
type FilterMap = Record<string, string[]>

function getFilterValue(product: Product, group: string) {
  if (group === 'Ürün kategorisi') return product.categoryLabel
  if (group === 'Altın ayarı') return product.purity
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
  const sampleIndex = Number(product.id.slice(-2))
  return sampleIndex % 3 === 0 ? '50.001 ₺ ve üzeri' : sampleIndex % 2 === 0 ? '25.001–50.000 ₺' : '0–25.000 ₺'
}

function readFavorites() { try { return JSON.parse(localStorage.getItem('narin-favorites') || '[]') as string[] } catch { return [] } }
function ProductGrid({ items, onQuickView }: { items: Product[]; onQuickView: (product: Product) => void }) {
  const [favorites, setFavorites] = useState<string[]>([])
  useEffect(() => setFavorites(readFavorites()), [])
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((saved) => saved !== id) : [...favorites, id]
    setFavorites(next)
    try { localStorage.setItem('narin-favorites', JSON.stringify(next)) } catch { /* local persistence is optional */ }
    window.dispatchEvent(new Event('narin-favorites-change'))
  }
  if (!items.length) return <div className="catalog-empty"><span className="eyebrow">BU SEÇKİDE PARÇA BULUNAMADI</span><h2>Aramanızı biraz değiştirelim.</h2><p>Filtreleri temizleyebilir veya tüm koleksiyonlara göz atabilirsiniz.</p><Link className="button button-dark" href="/koleksiyonlar">Tüm koleksiyonlar <ArrowRight size={15} /></Link></div>
  return <div className="catalog-grid">{items.map((product, index) => <article className="catalog-product" key={product.id} style={{ ['--product-index' as string]: index }}><Link href={`/urun/${product.slug}`} className="catalog-product-image"><img src={product.image} alt={`${product.name} — ${product.material}`} loading="lazy" /><span className="catalog-image-index">{product.reference}</span></Link><button className={`product-heart ${favorites.includes(product.id) ? 'is-favorite' : ''}`} aria-label={favorites.includes(product.id) ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart /></button><button className="catalog-quick-view" onClick={() => onQuickView(product)}>Hızlı incele <ArrowRight size={14} /></button><Link className="catalog-product-meta" href={`/urun/${product.slug}`}><span className="catalog-product-category">{product.categoryLabel} · {product.collection}</span><span className="catalog-product-name">{product.name}</span><span className="catalog-product-detail">{product.purity} · {product.color}{product.stone !== 'Taşsız' ? ` · ${product.stone}` : ''}</span></Link></article>)}</div>
}

export function CollectionExperience({ slug }: { slug?: string }) {
  const [filters, setFilters] = useState<FilterMap>({})
  const [sort, setSort] = useState('Öne çıkanlar')
  const [filterOpen, setFilterOpen] = useState(false)
  const [quickView, setQuickView] = useState<Product | null>(null)
  const [quickFavorite, setQuickFavorite] = useState(false)
  const [visibleCount, setVisibleCount] = useState(12)
  const normalizedSlug = slug === 'pirlanta' ? 'yuzuk' : slug === 'altin' ? 'bilezik' : slug
  const title = slug === 'pirlanta' ? 'Pırlanta' : slug === 'altin' ? 'Altın' : slug ? categoryLabels[normalizedSlug || ''] || (normalizedSlug === 'yuzuk' ? 'Yüzük' : 'Koleksiyon') : 'Tüm koleksiyonlar'
  const categoryKey = slug === 'altin' ? undefined : normalizedSlug === 'kupe' ? 'kupe' : normalizedSlug
  const filtered = useMemo(() => {
    let result = products.filter((product) => (!categoryKey || product.category === categoryKey) && (slug !== 'pirlanta' || product.stone !== 'Taşsız'))
    Object.entries(filters).forEach(([group, values]) => {
      if (!values.length) return
      result = result.filter((product) => {
        return values.includes(getFilterValue(product, group))
      })
    })
    if (sort === 'Ada göre') result = [...result].sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    if (sort === 'Yeniler') result = [...result].reverse()
    return result
  }, [categoryKey, filters, sort])
  const activeCount = Object.values(filters).reduce((total, values) => total + values.length, 0)
  const toggleFilter = (group: string, value: string) => setFilters((current) => ({ ...current, [group]: current[group]?.includes(value) ? current[group].filter((item) => item !== value) : [...(current[group] || []), value] }))
  const removeFilter = (group: string, value: string) => toggleFilter(group, value)
  useEffect(() => { setQuickFavorite(Boolean(quickView && readFavorites().includes(quickView.id))) }, [quickView])
  const toggleQuickFavorite = () => {
    if (!quickView) return
    const current = readFavorites()
    const next = current.includes(quickView.id) ? current.filter((id) => id !== quickView.id) : [...current, quickView.id]
    setQuickFavorite(!current.includes(quickView.id))
    try { localStorage.setItem('narin-favorites', JSON.stringify(next)) } catch { /* local persistence is optional */ }
    window.dispatchEvent(new Event('narin-favorites-change'))
  }
  useEffect(() => { if (!quickView && !filterOpen) return; const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setQuickView(null); setFilterOpen(false) } }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close) }, [filterOpen, quickView])

  return <><SiteHeader /><main className="catalog-page"><div className="catalog-breadcrumb"><Link href="/">Ana Sayfa</Link><span>/</span><Link href="/koleksiyonlar">Koleksiyonlar</Link>{slug && <><span>/</span><span>{title}</span></>}</div><section className="catalog-hero"><div className="catalog-hero-copy"><span className="eyebrow">NÂRİN KOLEKSİYONLARI</span><h1>{title === 'Tüm koleksiyonlar' ? <>Her anın <em>bir ışıltısı.</em></> : <>{title}<em> koleksiyonu.</em></>}</h1><p>İncelikle tasarlandı, size ait bir hikâyeye eşlik etsin diye.</p><Link className="text-link" href="#catalog-list">Seçkiyi keşfet <ArrowDown size={14} /></Link></div><div className="catalog-hero-image"><img src={slug === 'alyans' ? '/jewelry-wedding.png' : slug === 'kolye' ? '/jewelry-hero.png' : '/jewelry-collection.png'} alt={`${title} koleksiyonu`} /><span>NÂRİN · İSTANBUL</span></div></section><nav className="catalog-category-nav" aria-label="Koleksiyon kategorileri"><Link className={!slug ? 'is-current' : ''} href="/koleksiyonlar">Tümü</Link>{categories.map((name) => { const key = name === 'Yüzük' ? 'yuzuk' : name === 'Küpe' ? 'kupe' : name.toLocaleLowerCase('tr'); return <Link className={slug === key ? 'is-current' : ''} href={`/koleksiyonlar/${key}`} key={name}>{name}</Link> })}</nav><section className="catalog-list" id="catalog-list"><div className="catalog-toolbar"><span className="catalog-count">{filtered.length} parça</span><div className="catalog-toolbar-actions"><button className="filter-trigger" aria-expanded={filterOpen} onClick={() => setFilterOpen(true)}><SlidersHorizontal size={15} /> Filtrele {activeCount > 0 && <span>{activeCount}</span>}</button><label className="sort-select">Sırala <select aria-label="Ürünleri sırala" value={sort} onChange={(event) => setSort(event.target.value)}><option>Öne çıkanlar</option><option>Yeniler</option><option>Ada göre</option></select><ChevronDown size={14} /></label></div></div>{activeCount > 0 && <div className="active-filters">{Object.entries(filters).flatMap(([group, values]) => values.map((value) => <button key={`${group}-${value}`} onClick={() => removeFilter(group, value)}>{value}<X size={12} /></button>))}<button className="clear-filters" onClick={() => setFilters({})}>Tümünü temizle</button></div>}<ProductGrid items={filtered.slice(0, visibleCount)} onQuickView={setQuickView} />{filtered.length > visibleCount && <button className="load-more" onClick={() => setVisibleCount((count) => count + 12)}>Daha fazla göster <ArrowDown size={14} /></button>}</section></main><SiteFooter />
  {filterOpen && <div className="filter-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFilterOpen(false) }}><section className="filter-drawer" role="dialog" aria-modal="true" aria-labelledby="filter-title"><div className="filter-drawer-head"><span className="eyebrow">NÂRİN SEÇKİSİ</span><button className="icon-button" aria-label="Filtreleri kapat" onClick={() => setFilterOpen(false)}><X /></button></div><h2 id="filter-title">Filtreler</h2><div className="filter-groups">{Object.entries(filterOptions).map(([group, values]) => <details className="filter-group" key={group} open><summary>{group}<ChevronDown size={14} /></summary><div className="filter-options">{values.map((value) => <label key={value}><input type="checkbox" checked={filters[group]?.includes(value) || false} onChange={() => toggleFilter(group, value)} /><span className="custom-check" />{value}<small>{products.filter((product) => getFilterValue(product, group) === value).length}</small></label>)}</div></details>)}</div><p className="filter-note">Fiyat aralıkları örnek katalog sınıflandırmasıdır; net bilgi için butiğimize danışın.</p><div className="filter-drawer-actions"><button className="text-link" onClick={() => setFilters({})}>Temizle</button><button className="button button-dark" onClick={() => setFilterOpen(false)}>Sonuçları gör <span>{filtered.length}</span></button></div></section></div>}
  {quickView && <div className="quick-view-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQuickView(null) }}><section className="quick-view" role="dialog" aria-modal="true" aria-labelledby="quick-view-title"><button className="icon-button quick-view-close" aria-label="Hızlı görünümü kapat" onClick={() => setQuickView(null)}><X /></button><div className="quick-view-image"><img src={quickView.image} alt={quickView.name} /></div><div className="quick-view-copy"><span className="eyebrow">{quickView.reference}</span><h2 id="quick-view-title">{quickView.name}</h2><p className="quick-view-material">{quickView.material} · {quickView.purity} · {quickView.color}</p><p>{quickView.description}</p><dl><div><dt>Taş</dt><dd>{quickView.stone} · {quickView.carat}</dd></div><div><dt>Ağırlık</dt><dd>{quickView.weight}</dd></div></dl><button className={`quick-view-favorite ${quickFavorite ? 'is-favorite' : ''}`} type="button" aria-pressed={quickFavorite} onClick={toggleQuickFavorite}><Heart size={16} />{quickFavorite ? 'Favorilerinizde' : 'Favorilere ekle'}</button><Link className="button button-dark" href={`/urun/${quickView.slug}`} onClick={() => setQuickView(null)}>Ürün detayını incele <ArrowRight size={15} /></Link><a className="text-link" href={`https://wa.me/902120000000?text=${encodeURIComponent(`${quickView.name} (${quickView.reference}) hakkında bilgi almak istiyorum.`)}`}>WhatsApp’tan danışın <ArrowRight size={14} /></a></div></section></div>}
  </>
}

export function SiteFooter() { return <footer className="footer"><div className="footer-top"><div className="footer-brand"><Link className="wordmark wordmark-footer" href="/">NÂRİN<small>İSTANBUL · FINE JEWELLERY</small></Link><p>İncelikle tasarlandı.<br />Ömür boyu sizinle.</p><a href="https://instagram.com" aria-label="Instagram’da Nârin">Instagram <ArrowRight size={13} /></a></div><div className="footer-column"><span>KOLEKSİYONLAR</span><Link href="/koleksiyonlar/yuzuk">Pırlanta</Link><Link href="/koleksiyonlar/bilezik">Altın</Link><Link href="/koleksiyonlar/kolye">Kolye</Link><Link href="/koleksiyonlar/alyans">Alyans</Link></div><div className="footer-column"><span>NÂRİN</span><Link href="/hakkimizda">Hakkımızda</Link><Link href="/butigimiz">Butiğimiz</Link><Link href="/iletisim">İletişim</Link><Link href="/sss">Sıkça sorulanlar</Link></div><div className="footer-contact"><span>BİZİMLE İLETİŞİME GEÇİN</span><a href="tel:+902120000000">+90 212 000 00 00</a><a href="mailto:merhaba@narin.com.tr">merhaba@narin.com.tr</a><Link href="/bakim-rehberi">Mücevher bakımı <ArrowRight size={14} /></Link></div></div><div className="footer-bottom"><span>© 2026 Nârin Fine Jewellery. Tüm hakları saklıdır.</span><div><Link href="/sss">Gizlilik</Link><Link href="/sss">Yasal bilgiler</Link></div><a className="credit" href="#">Design by Adakan Software</a></div></footer> }
