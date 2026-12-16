'use client'

import Link from 'next/link'
import { ArrowRight, Heart } from 'lucide-react'
import { useFavorites } from '@/lib/use-favorites'

const products = [
  { id: 'NR-001', slug: 'isik-damlasi-kolye', name: 'Işık Damlası Kolye', detail: '18 ayar sarı altın · Pırlanta', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85' },
  { id: 'NR-002', slug: 'sonsuzluk-yuzugu', name: 'Sonsuzluk Yüzüğü', detail: '18 ayar sarı altın · Pırlanta', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85' },
  { id: 'NR-003', slug: 'inci-cizgisi-kupe', name: 'İnci Çizgisi Küpe', detail: '14 ayar sarı altın · İnci', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85' },
]

export function FeaturedProducts() {
  const { favorites, toggleFavorite } = useFavorites()
  return <section className="featured section-pad" id="featured"><div className="section-heading"><div><span className="eyebrow">USTALIKLA SEÇİLDİ</span><h2>Zarafetin seçkin <em>parçaları.</em></h2></div><Link className="text-link" href="/koleksiyonlar">Tüm parçaları görün <ArrowRight size={15} /></Link></div><div className="product-grid">{products.map((product) => <article className="product" key={product.id}><div className="product-photo"><Link href={`/urun/${product.slug}`} tabIndex={-1}><img src={product.image} alt={product.name} loading="lazy" /></Link><button className={`product-heart ${favorites.includes(product.id) ? 'is-favorite' : ''}`} aria-label={favorites.includes(product.id) ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart /></button><Link className="product-cta" aria-label={`Ürünü incele: ${product.name}`} href={`/urun/${product.slug}`}>Ürünü incele <ArrowRight size={14} /></Link></div><div className="product-meta"><span>{product.name}</span><span>{product.detail}</span></div></article>)}</div></section>
}
