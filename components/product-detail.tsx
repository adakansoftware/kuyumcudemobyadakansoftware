'use client'

import { useEffect, useRef, useState, type TouchEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Heart, Maximize2, MessageCircle, X } from 'lucide-react'
import { products } from '@/lib/catalog'
import { SiteHeader } from '@/components/site-header'
import { BreadcrumbItem } from '@/components/seo-breadcrumbs'
import { SiteFooter } from '@/components/collection-experience'
import { useFavorites } from '@/lib/use-favorites'
import { useDialog } from '@/lib/use-dialog'
import { readStringList, writeStringList } from '@/lib/storage'

const recentKey = 'narin-recently-viewed'

export function ProductNotFound() {
  return <><SiteHeader /><main className="not-found"><span className="eyebrow">ÜRÜN BULUNAMADI</span><h1>Bu parça artık seçkide değil.</h1><Link className="button button-dark" href="/koleksiyonlar">Koleksiyonlara dön <ArrowLeft size={15} /></Link></main><SiteFooter /></>
}

export function ProductDetail({ slug }: { slug: string }) {
  const product = products.find((item) => item.slug === slug)
  const { favorites, toggleFavorite } = useFavorites()
  const [activeImage, setActiveImage] = useState(0)
  const [size, setSize] = useState('')
  const [zoom, setZoom] = useState(false)
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([])
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const zoomRef = useDialog<HTMLDivElement>(zoom, () => setZoom(false))

  useEffect(() => {
    if (!product) return
    const recent = readStringList(recentKey).filter(
      (id) => id !== product.id && products.some((item) => item.id === id),
    )
    setRecentlyViewed(recent.slice(0, 4))
    writeStringList(recentKey, [product.id, ...recent.slice(0, 5)])
  }, [product])

  if (!product) return <ProductNotFound />
  const favorite = favorites.includes(product.id)
  const collectionHref = `/koleksiyonlar/${product.category}`
  const sizeGuide = product.category === 'yuzuk' || product.category === 'alyans'
    ? '/gunluk/yuzuk-olcusu-nasil-alinir'
    : '/sss'
  const related = products.filter((item) => item.id !== product.id && (item.category === product.category || item.collection === product.collection)).slice(0, 4)
  const galleryImages = Array.from(new Set([product.image, ...products.filter((item) => item.category === product.category && item.id !== product.id).map((item) => item.image)])).slice(0, 4)

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    const point = event.touches[0]
    touchStart.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current
    touchStart.current = null
    if (!start || galleryImages.length < 2) return
    const point = event.changedTouches[0]
    const distance = point.clientX - start.x
    if (Math.abs(distance) <= Math.max(48, Math.abs(point.clientY - start.y))) return
    setActiveImage((current) => (current + (distance < 0 ? 1 : -1) + galleryImages.length) % galleryImages.length)
  }

  const viewedProducts = recentlyViewed.map((id) => products.find((item) => item.id === id)).filter((item) => item && item.id !== product.id)
  return <><SiteHeader /><main className="detail-page">
    <nav className="catalog-breadcrumb" itemScope itemType="https://schema.org/BreadcrumbList">
      <BreadcrumbItem position={1} href="/">Ana Sayfa</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={2} href="/koleksiyonlar">Koleksiyonlar</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={3} href={collectionHref}>{product.categoryLabel}</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={4}>{product.name}</BreadcrumbItem>
    </nav>
    <section className="product-detail"><div className="detail-gallery"><div className="detail-main-image" onTouchStart={startSwipe} onTouchCancel={() => { touchStart.current = null }} onTouchEnd={finishSwipe}><img src={galleryImages[activeImage] || product.image} alt={product.name} /><button className="detail-zoom" aria-label="Fotoğrafı büyüt" onClick={() => setZoom(true)}><Maximize2 size={16} /></button><span className="detail-photo-count">0{activeImage + 1} / 0{galleryImages.length}</span></div><div className="detail-thumbnails">{galleryImages.map((image, index) => <button className={activeImage === index ? 'is-selected' : ''} aria-label={`Ürün fotoğrafı ${index + 1}`} aria-pressed={activeImage === index} key={image} onClick={() => setActiveImage(index)}><img src={image} alt="" /></button>)}</div></div><div className="detail-copy"><span className="eyebrow">{product.reference} · {product.categoryLabel.toLocaleUpperCase('tr')}</span><h1>{product.name}</h1><p className="detail-intro">{product.description}</p><div className="detail-spec-summary"><span>{product.purity} {product.color.toLocaleLowerCase('tr')}</span><span>{product.material}</span></div>{product.sizes.length > 0 && <fieldset className="size-picker"><legend>Ölçünüz <a href={sizeGuide}>Ölçü rehberi</a></legend><div>{product.sizes.map((item) => <button type="button" className={size === item ? 'is-selected' : ''} aria-pressed={size === item} key={item} onClick={() => setSize(item)}>{item}</button>)}</div><small>{size ? `Seçilen ölçü: ${size}` : 'Lütfen ölçünüzü seçin veya danışmanımızdan destek alın.'}</small></fieldset>}<button className="button button-dark detail-consult" onClick={() => window.open('/iletisim', '_blank', 'noopener,noreferrer')}><MessageCircle size={15} /> İletişim bilgileri</button><button className={`detail-favorite ${favorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(product.id)} aria-pressed={favorite}><Heart size={16} />{favorite ? 'Favorilerinizde' : 'Favorilere ekle'}</button><div className="detail-accordions"><details open><summary>Ürün özellikleri <span>+</span></summary><dl><div><dt>Materyal</dt><dd>{product.material}</dd></div><div><dt>Altın ayarı</dt><dd>{product.purity}</dd></div><div><dt>Altın rengi</dt><dd>{product.color}</dd></div><div><dt>Taş bilgisi</dt><dd>{product.stone}{product.carat !== '—' ? ` · ${product.carat}` : ''}</dd></div><div><dt>Ağırlık</dt><dd>{product.weight}</dd></div></dl></details><details><summary>Tasarım hikâyesi <span>+</span></summary><p>{product.description} Her parça, İnci’nin ölçülü ve zamansız tasarım yaklaşımıyla seçildi.</p></details><details><summary>Bakım ve teslim <span>+</span></summary><p>Mücevherinizi ayrı ve yumuşak bir kesede saklayın. Bakım önerileri için <Link href="/bakim-rehberi">rehberimizi inceleyin</Link> veya butiğimizle iletişime geçin.</p></details></div><Link className="detail-appointment" href="/butigimiz">Butiğimizi ziyaret edin <ArrowRight size={15} /></Link></div></section>{related.length > 0 && <section className="detail-related"><div className="section-heading"><div><span className="eyebrow">BİRLİKTE GÜZEL</span><h2>Benzer <em>parçalar.</em></h2></div><Link className="text-link" href={collectionHref}>Koleksiyonu gör <ArrowRight size={14} /></Link></div><div className="detail-related-grid">{related.map((item) => <Link href={`/urun/${item.slug}`} key={item.id}><img src={item.image} alt={item.name} loading="lazy" /><span>{item.name}</span><small>{item.purity} · {item.categoryLabel}</small></Link>)}</div></section>}{viewedProducts.length > 0 && <section className="detail-related detail-recent"><div className="section-heading"><div><span className="eyebrow">SON BAKTIKLARINIZ</span><h2>Yeniden <em>keşfedin.</em></h2></div></div><div className="detail-related-grid">{viewedProducts.map((item) => item && <Link href={`/urun/${item.slug}`} key={item.id}><img src={item.image} alt={item.name} loading="lazy" /><span>{item.name}</span><small>{item.purity} · {item.categoryLabel}</small></Link>)}</div></section>}</main><SiteFooter />{zoom && <div className="image-zoom" role="dialog" aria-modal="true" aria-label={`${product.name} ürün fotoğrafı`} onMouseDown={(event) => { if (event.target === event.currentTarget) setZoom(false) }} ref={zoomRef} tabIndex={-1}><button className="icon-button" aria-label="Fotoğrafı kapat" onClick={() => setZoom(false)}><X /></button><img src={galleryImages[activeImage] || product.image} alt={product.name} /></div>}</>
}

export function FavoritesPage() {
  const { favorites: saved, removeFavorite } = useFavorites()
  const savedProducts = products.filter((product) => saved.includes(product.id))
  return <><SiteHeader /><main className="favorites-page"><nav className="catalog-breadcrumb"><Link href="/">Ana Sayfa</Link><span>/</span><span>Favorilerim</span></nav><section className="favorites-heading"><span className="eyebrow">SİZE AİT BİR SEÇKİ</span><h1>Favorileriniz<span>.</span></h1><p>{savedProducts.length ? `${savedProducts.length} parça kaydettiniz.` : 'Size eşlik etmesini istediğiniz parçaları burada saklayın.'}</p></section>{savedProducts.length ? <div className="favorites-grid">{savedProducts.map((product) => <article key={product.id}><Link href={`/urun/${product.slug}`} className="favorites-photo"><img src={product.image} alt={product.name} /></Link><button aria-label={`${product.name} favorilerden çıkar`} onClick={() => removeFavorite(product.id)}><Heart size={16} /></button><Link href={`/urun/${product.slug}`} className="favorites-info"><span>{product.name}</span><small>{product.purity} · {product.categoryLabel}</small></Link></article>)}</div> : <div className="favorites-empty"><span className="favorites-heart"><Heart size={24} /></span><h2>Henüz bir parça kaydetmediniz.</h2><p>Beğendiğiniz tasarımlardaki kalp simgesine dokunarak kişisel seçkinizi oluşturun.</p><Link className="button button-dark" href="/koleksiyonlar">Koleksiyonları keşfet <ArrowRight size={15} /></Link></div>}</main><SiteFooter /></>
}
