import { city, directionsUrl, district, storeName, streetAddress } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'
import { FeaturedProducts } from '@/components/featured-products'
import Link from 'next/link'
import { ArrowDown, ArrowRight, MapPin, Clock3, MessageCircle } from 'lucide-react'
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

export const metadata = pageMetadata(
  '/',
  'Van’da Altın, Pırlanta ve Alyans',
  'İnci Kuyumculuk’un altın, pırlanta ve alyans koleksiyonlarını keşfedin. Beğendiğiniz parçaları Van’ın İpekyolu ilçesindeki mağazamızda yakından inceleyin.',
)

export default function Home() {
  return (
    <div className="home-page">
      <SiteHeader />
      <main className="home-main">
      <section className="hero" id="top" aria-label={storeName} itemScope itemType="https://schema.org/WebSite">
        <meta itemProp="name" content={storeName} />
        <link itemProp="url" href={siteOrigin + '/'} />
        <img className="hero-image" src="/jewelry-hero.png" alt="Koyu kadife üzerinde el işçiliği altın ve pırlanta kolye" />
        <div className="hero-shade" />
        <div className="hero-copy"><span className="eyebrow light">İNCİ KUYUMCULUK</span><h1>Zamana meydan<br />okuyan <em>zarafet.</em></h1><p>Her detayında ustalık, her parçasında<br className="desktop-break" /> unutulmaz bir hikâye.</p><a className="button button-light" href="#collections">Koleksiyonları keşfet <ArrowRight size={15} /></a></div>
        <div className="hero-bottom"><span>ALTIN · PIRLANTA · ALYANS</span><a href="#collections">AŞAĞI KEŞFEDİN <ArrowDown size={13} /></a><span>İPEKYOLU · VAN</span></div>
      </section>

      <section className="intro section-pad"><span className="eyebrow">İNCİ’NİN DÜNYASI</span><h2>Güzellik, incelikte<br />saklıdır<span>.</span></h2><p>Altının sıcaklığı, taşın ışığı ve usta ellerin dokunuşu.<br className="desktop-break" /> Her parça, sizin hikâyenize eşlik etsin diye.</p></section>

      <section className="collections section-pad" id="collections"><div className="section-heading"><div><span className="eyebrow">İNCİ KOLEKSİYONLARI</span><h2>Her anın <em>bir ışıltısı.</em></h2></div><Link className="text-link" href="/koleksiyonlar">Tüm koleksiyonlar <ArrowRight size={15} /></Link></div>
        <div className="collection-grid">{collections.map((item, index) => <a className={`collection-item ${item.className}`} key={item.name} href={`/koleksiyonlar/${item.name === 'Alyans' ? 'alyans' : item.name === 'Altın Bilezik' ? 'bilezik' : item.name === 'Pırlanta' ? 'pirlanta' : item.name === 'Yüzük' ? 'yuzuk' : item.name === 'Küpe' ? 'kupe' : 'kolye'}`}><div className="collection-photo"><img src={item.image} alt={`${item.name} koleksiyonu`} loading="lazy" /><span className="collection-index">0{index + 1}</span><span className="collection-arrow"><ArrowRight size={17} /></span></div><div className="collection-caption"><h3>{item.name}</h3><span>{item.note}</span></div></a>)}</div>
      </section>

      <FeaturedProducts />

      <section className="story section-pad" id="story"><div className="story-image-wrap"><img src="/jewelry-collection.png" alt="Usta işçiliğiyle hazırlanmış pırlanta yüzük" loading="lazy" /><span className="image-caption">ELDE ŞEKİLLENEN BİR GELENEK</span></div><div className="story-copy"><span className="eyebrow">İNCİ’NİN YAKLAŞIMI</span><h2>Bir mücevherden<br />çok daha <em>fazlası.</em></h2><p>Bir parçayı özel kılan, yalnızca ışıltısı değil; onu seçtiğiniz anın anlamı ve yıllar boyu taşıyacağı hatıradır.</p><p>İnci Kuyumculuk’ta her parçayı seçerken altının tonuna, taşın ışığına ve mücevherin günlük hayatta nasıl hissettirdiğine dikkat ediyoruz.</p><Link href="/hakkimizda" className="text-link">Hikâyemizi keşfedin <ArrowRight size={15} /></Link></div></section>

      <section className="wedding" id="alyans"><img src="/jewelry-wedding.png" alt="İpek kumaş üzerinde yan yana duran altın alyanslar" loading="lazy" /><div className="wedding-shade"/><div className="wedding-copy"><span className="eyebrow light">BİRLİKTE YAZILAN BİR HİKÂYE</span><h2>Sonsuzluğa verilen<br />bir <em>söz.</em></h2><p>Bir ömür boyu yanınızda taşıyacağınız o küçük, büyük anlam.</p><a className="button button-light" href="/koleksiyonlar/alyans">Alyans koleksiyonunu keşfet <ArrowRight size={15} /></a></div><span className="wedding-caption">İNCİ · İKİ KİŞİYE AİT BİR HİKÂYE</span></section>

      <section className="boutique section-pad" id="boutique" itemScope itemType="https://schema.org/JewelryStore"><link itemProp="url" href={siteOrigin + '/'} /><div className="boutique-copy"><span className="eyebrow">İNCİ’DE BULUŞALIM</span><h2>Zarafeti yakından<br /><em>keşfedin.</em></h2><p>Dokunarak seçmek, detayları birlikte değerlendirmek ve size en yakın parçayı bulmak için sizi butiğimize bekliyoruz.</p><div className="boutique-details"><div><MapPin /><span><b itemProp="name">{storeName}</b><br /><span itemProp="address" itemScope itemType="https://schema.org/PostalAddress"><span itemProp="streetAddress">{streetAddress}</span><br /><span itemProp="addressLocality">{district}</span>, <span itemProp="addressRegion">{city}</span><meta itemProp="addressCountry" content="TR" /></span></span></div><div><Clock3 /><span><b>Ziyaretinizden önce</b><br />Ürün referansını<br />not edebilirsiniz.</span></div></div><div className="boutique-links"><a className="button button-dark" href={directionsUrl} itemProp="hasMap">Yol tarifi alın <ArrowRight size={15} /></a><a className="text-link" href="/iletisim"><MessageCircle size={16} /> İletişim bilgileri</a></div></div><div className="boutique-photo"><img src="/jewelry-boutique.png" alt="Kuyumcu butiğinin aydınlatılmış mücevher vitrinleri" loading="lazy" /><span>İPEKYOLU · VAN</span></div></section>

      </main>
      <SiteFooter />
    </div>
  )
}
