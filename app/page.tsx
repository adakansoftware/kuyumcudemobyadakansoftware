'use client'

import { city, directionsUrl, district, storeName, streetAddress } from '@/lib/catalog'
import { useFavorites } from '@/lib/use-favorites'
import Link from 'next/link'
import { ArrowDown, ArrowRight, Heart, MapPin, Clock3, MessageCircle } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/collection-experience'

const collections = [
  { name: 'Pırlanta', note: 'Işığın en zarif hâli', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1100&q=85', className: 'collection-tall' },
  { name: 'Altın Bilezik', note: 'Her güne eşlik eden', image: '/jewelry-collection.png', className: 'collection-wide' },
  { name: 'Yüzük', note: 'Kendine ait bir iz', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', className: '' },
  { name: 'Kolye', note: 'Yakınınızda taşıyın', image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', className: '' },
  { name: 'Küpe', note: 'Işıltının ince dokunuşu', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', className: '' },
  { name: 'Alyans', note: 'Bir ömür yan yana', image: '/jewelry-wedding.png', className: 'collection-last' },
]

const products = [
  { id: 'NR-001', slug: 'isik-damlasi-kolye', name: 'Işık Damlası Kolye', detail: '18 ayar sarı altın · Pırlanta', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85' },
  { id: 'NR-002', slug: 'sonsuzluk-yuzugu', name: 'Sonsuzluk Yüzüğü', detail: '18 ayar sarı altın · Pırlanta', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85' },
  { id: 'NR-003', slug: 'inci-cizgisi-kupe', name: 'İnci Çizgisi Küpe', detail: '14 ayar sarı altın · İnci', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85' },
]

export default function Home() {
  const { favorites, toggleFavorite } = useFavorites()

  return (
    <div className="home-page">
      <SiteHeader />
      <main className="home-main">
      <section className="hero" id="top" aria-label={storeName}>
        <img className="hero-image" src="/jewelry-hero.png" alt="Koyu kadife üzerinde el işçiliği altın ve pırlanta kolye" />
        <div className="hero-shade" />
        <div className="hero-copy"><span className="eyebrow light">İNCİ KUYUMCULUK</span><h1>Zamana meydan<br />okuyan <em>zarafet.</em></h1><p>Her detayında ustalık, her parçasında<br className="desktop-break" /> unutulmaz bir hikâye.</p><a className="button button-light" href="#collections">Koleksiyonları keşfet <ArrowRight size={15} /></a></div>
        <div className="hero-bottom"><span>ALTIN · PIRLANTA · ALYANS</span><a href="#collections">AŞAĞI KEŞFEDİN <ArrowDown size={13} /></a><span>İPEKYOLU · VAN</span></div>
      </section>

      <section className="intro section-pad"><span className="eyebrow">İNCİ’NİN DÜNYASI</span><h2>Güzellik, incelikte<br />saklıdır<span>.</span></h2><p>Altının sıcaklığı, taşın ışığı ve usta ellerin dokunuşu.<br className="desktop-break" /> Her parça, sizin hikâyenize eşlik etsin diye.</p></section>

      <section className="collections section-pad" id="collections"><div className="section-heading"><div><span className="eyebrow">İNCİ KOLEKSİYONLARI</span><h2>Her anın <em>bir ışıltısı.</em></h2></div><Link className="text-link" href="/koleksiyonlar">Tüm koleksiyonlar <ArrowRight size={15} /></Link></div>
        <div className="collection-grid">{collections.map((item, index) => <a className={`collection-item ${item.className}`} key={item.name} href={`/koleksiyonlar/${item.name === 'Alyans' ? 'alyans' : item.name === 'Altın Bilezik' ? 'bilezik' : item.name === 'Pırlanta' ? 'pirlanta' : item.name === 'Yüzük' ? 'yuzuk' : item.name === 'Küpe' ? 'kupe' : 'kolye'}`}><div className="collection-photo"><img src={item.image} alt={`${item.name} koleksiyonu`} loading="lazy" /><span className="collection-index">0{index + 1}</span><span className="collection-arrow"><ArrowRight size={17} /></span></div><div className="collection-caption"><h3>{item.name}</h3><span>{item.note}</span></div></a>)}</div>
      </section>

      <section className="featured section-pad" id="featured"><div className="section-heading"><div><span className="eyebrow">USTALIKLA SEÇİLDİ</span><h2>Zarafetin seçkin <em>parçaları.</em></h2></div><Link className="text-link" href="/koleksiyonlar">Tüm parçaları görün <ArrowRight size={15} /></Link></div><div className="product-grid">{products.map((product) => <article className="product" key={product.id}><div className="product-photo"><Link href={`/urun/${product.slug}`} tabIndex={-1}><img src={product.image} alt={product.name} loading="lazy" /></Link><button className={`product-heart ${favorites.includes(product.id) ? 'is-favorite' : ''}`} aria-label={favorites.includes(product.id) ? `${product.name} favorilerden çıkar` : `${product.name} favorilere ekle`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Heart /></button><Link className="product-cta" aria-label={`Ürünü incele: ${product.name}`} href={`/urun/${product.slug}`}>Ürünü incele <ArrowRight size={14} /></Link></div><div className="product-meta"><span>{product.name}</span><span>{product.detail}</span></div></article>)}</div></section>

      <section className="story section-pad" id="story"><div className="story-image-wrap"><img src="/jewelry-collection.png" alt="Usta işçiliğiyle hazırlanmış pırlanta yüzük" loading="lazy" /><span className="image-caption">ELDE ŞEKİLLENEN BİR GELENEK</span></div><div className="story-copy"><span className="eyebrow">İNCİ’NİN YAKLAŞIMI</span><h2>Bir mücevherden<br />çok daha <em>fazlası.</em></h2><p>Bir parçayı özel kılan, yalnızca ışıltısı değil; onu seçtiğiniz anın anlamı ve yıllar boyu taşıyacağı hatıradır.</p><p>İnci Kuyumculuk’ta her parçayı seçerken altının tonuna, taşın ışığına ve mücevherin günlük hayatta nasıl hissettirdiğine dikkat ediyoruz.</p><Link href="/hakkimizda" className="text-link">Hikâyemizi keşfedin <ArrowRight size={15} /></Link></div></section>

      <section className="wedding" id="alyans"><img src="/jewelry-wedding.png" alt="İpek kumaş üzerinde yan yana duran altın alyanslar" loading="lazy" /><div className="wedding-shade"/><div className="wedding-copy"><span className="eyebrow light">BİRLİKTE YAZILAN BİR HİKÂYE</span><h2>Sonsuzluğa verilen<br />bir <em>söz.</em></h2><p>Bir ömür boyu yanınızda taşıyacağınız o küçük, büyük anlam.</p><a className="button button-light" href="/koleksiyonlar/alyans">Alyans koleksiyonunu keşfet <ArrowRight size={15} /></a></div><span className="wedding-caption">İNCİ · İKİ KİŞİYE AİT BİR HİKÂYE</span></section>

      <section className="boutique section-pad" id="boutique" itemScope itemType="https://schema.org/JewelryStore"><div className="boutique-copy"><span className="eyebrow">İNCİ’DE BULUŞALIM</span><h2>Zarafeti yakından<br /><em>keşfedin.</em></h2><p>Dokunarak seçmek, detayları birlikte değerlendirmek ve size en yakın parçayı bulmak için sizi butiğimize bekliyoruz.</p><div className="boutique-details"><div><MapPin /><span><b itemProp="name">{storeName}</b><br /><span itemProp="address" itemScope itemType="https://schema.org/PostalAddress"><span itemProp="streetAddress">{streetAddress}</span><br /><span itemProp="addressLocality">{district}</span>, <span itemProp="addressRegion">{city}</span><meta itemProp="addressCountry" content="TR" /></span></span></div><div><Clock3 /><span><b>Ziyaretinizden önce</b><br />Ürün referansını<br />not edebilirsiniz.</span></div></div><div className="boutique-links"><a className="button button-dark" href={directionsUrl} itemProp="hasMap">Yol tarifi alın <ArrowRight size={15} /></a><a className="text-link" href="/iletisim"><MessageCircle size={16} /> İletişim bilgileri</a></div></div><div className="boutique-photo"><img src="/jewelry-boutique.png" alt="Kuyumcu butiğinin aydınlatılmış mücevher vitrinleri" loading="lazy" /><span>İPEKYOLU · VAN</span></div></section>

      </main>
      <SiteFooter />
    </div>
  )
}
