'use client'

import Link from '@/components/site-link'
import { ArrowRight, Heart } from 'lucide-react'
import { products } from '@/lib/catalog'
import { useFavorites } from '@/lib/use-favorites'

const featured = ['NR-004', 'NR-011', 'NR-006'].map(id => {
  const product = products.find(item => item.id === id)
  if (!product) throw new Error(`Missing featured product: ${id}`)
  return product
})

export function FeaturedProducts() {
  const { favorites, toggleFavorite } = useFavorites()
  return <section className="featured section-pad" id="featured"><div className="section-heading"><div><span className="eyebrow">USTALIKLA SEÇİLDİ</span><h2>Zarafetin seçkin <em>parçaları.</em></h2></div><Link className="text-link" href="/koleksiyonlar">Tüm parçaları görün <ArrowRight size={15} /></Link></div><div className="product-grid">{featured.map((product) => <article className="product" key={product.id}><div className="product-photo"><Link href={`/urun/${product.slug}`} tabIndex={-1}><img src={product.image} alt={product.name} loading="lazy" /></Link><button className={`product-heart ${favorites.includes(product.id) ? 'is-favorite' : ''}`} aria-label={favorites.includes(product.id) ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart /></button><Link className="product-cta" aria-label={`Ürünü incele: ${product.name}`} href={`/urun/${product.slug}`}>Ürünü incele <ArrowRight size={14} /></Link></div><div className="product-meta"><span>{product.name}</span><span>{`${product.purity} ${product.color}`.toLocaleLowerCase('tr-TR')} · {product.stone}</span></div></article>)}</div></section>
}
