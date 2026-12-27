import Link from '@/components/site-link'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import { articles, corporatePages, directionsUrl, storeName } from '@/lib/catalog'
import { storeIdentity } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'
import { SiteHeader } from '@/components/site-header'
import { BreadcrumbItem } from '@/components/seo-breadcrumbs'
import { SiteFooter } from '@/components/collection-experience'

export function JournalPage() {
  const [feature, ...rest] = articles
  return <><SiteHeader /><main className="journal-page">
    <nav className="catalog-breadcrumb" itemScope itemType="https://schema.org/BreadcrumbList">
      <BreadcrumbItem position={1} href="/">Ana Sayfa</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={2}>İnci Günlük</BreadcrumbItem>
    </nav>
    <header className="journal-heading"><span className="eyebrow">İNCİ’DEN NOTLAR</span><h1>Mücevherin <em>ötesinde.</em></h1><p>Taşlar, işçilik ve sevdiğiniz parçalarla ilgili küçük notlar.</p></header><Link className="journal-feature" href={`/gunluk/${feature.slug}`}><div className="journal-feature-image"><img src={feature.image} alt={feature.title} /></div><div className="journal-feature-copy"><span className="eyebrow">{feature.category}</span><h2>{feature.title}</h2><p>{feature.excerpt}</p><span className="text-link">Rehberi okuyun <ArrowRight size={14} /></span></div></Link><section className="journal-list"><div className="journal-list-head"><span className="eyebrow">KÜÇÜK BİR REHBER</span><span>{rest.length} yazı</span></div>{rest.map((article) => <Link className="journal-row" href={`/gunluk/${article.slug}`} key={article.slug}><img src={article.image} alt={article.title} loading="lazy" /><div><span className="eyebrow">{article.category}</span><h2>{article.title}</h2><p>{article.excerpt}</p></div><ArrowRight size={16} /></Link>)}</section></main><SiteFooter /></>
}

export function ArticlePage({ slug }: { slug: string }) {
  const article = articles.find((item) => item.slug === slug)
  if (!article) return <><SiteHeader /><main className="not-found"><h1>Bu yazı bulunamadı.</h1><Link className="text-link" href="/gunluk">İnci Günlük’e dön <ArrowRight size={14} /></Link></main><SiteFooter /></>
  return <><SiteHeader /><main className="article-page">
    <nav className="catalog-breadcrumb" itemScope itemType="https://schema.org/BreadcrumbList">
      <BreadcrumbItem position={1} href="/">Ana Sayfa</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={2} href="/gunluk">İnci Günlük</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={3}>{article.title}</BreadcrumbItem>
    </nav>
    <article itemScope itemType="https://schema.org/BlogPosting">
      <link itemProp="mainEntityOfPage" href={new URL(`/gunluk/${article.slug}`, siteOrigin).href} />
      <meta itemProp="inLanguage" content="tr" />
      <header>
        <span className="eyebrow" itemProp="articleSection">{article.category}</span>
        <h1 itemProp="headline">{article.title}</h1>
        <p itemProp="description">{article.excerpt}</p>
        <span className="article-date"><CalendarDays size={14} /> İnci’den bakım ve seçim notları</span></header><figure><img src={article.image} alt={article.title} itemProp="image" /><figcaption itemProp="publisher" itemScope itemType="https://schema.org/JewelryStore" itemID={storeIdentity}><meta itemProp="name" content={storeName} /><link itemProp="url" href={siteOrigin + '/'} />İNCİ KUYUMCULUK</figcaption></figure><div className="article-body">{article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<aside><span className="eyebrow">YAKINDAN KEŞFEDİN</span><p>Beğendiğiniz parçaları birlikte incelemek için İpekyolu’nda buluşalım.</p><Link className="text-link" href="/butigimiz">Butiğimizi keşfedin <ArrowRight size={14} /></Link></aside></div></article><Link className="article-back" href="/gunluk"><ArrowLeft size={15} /> İnci Günlük’e dön</Link></main><SiteFooter /></>
}

export function CorporatePage({ slug }: { slug: string }) {
  const page = corporatePages[slug]
  if (!page) return <><SiteHeader /><main className="not-found"><h1>Sayfa bulunamadı.</h1><Link className="text-link" href="/">Ana sayfaya dön <ArrowRight size={14} /></Link></main><SiteFooter /></>
  return <><SiteHeader /><main className="corporate-page" itemScope itemType={slug === 'iletisim' ? 'https://schema.org/ContactPage' : slug === 'hakkimizda' ? 'https://schema.org/AboutPage' : 'https://schema.org/WebPage'}>
    <link itemProp="about" href={storeIdentity} />
    <meta itemProp="inLanguage" content="tr-TR" />
    <nav className="catalog-breadcrumb" itemScope itemType="https://schema.org/BreadcrumbList">
      <BreadcrumbItem position={1} href="/">Ana Sayfa</BreadcrumbItem><span>/</span>
      <BreadcrumbItem position={2}>{page.eyebrow}</BreadcrumbItem>
    </nav>
    <section className="corporate-hero"><div className="corporate-hero-copy"><span className="eyebrow">{page.eyebrow}</span><h1 itemProp="name">{page.title}{slug === 'iletisim' ? null : <span>.</span>}</h1><p>{page.intro}</p>{slug === 'butik' && <Link className="button button-dark" href="/iletisim">Bize ulaşın <ArrowRight size={15} /></Link>}</div><div className="corporate-image"><img src={page.image} alt={page.title} /></div></section><section className="corporate-sections">{page.sections.map((section, index) => <article key={section.heading}><span className="eyebrow">0{index + 1} / İNCİ</span><div><h2>{section.heading}</h2><p>{section.body}</p></div></article>)}</section>{slug === 'iletisim' && <section className="contact-note"><span className="eyebrow">BİZİ ZİYARET EDİN</span><h2>Nasıl gelirim?</h2><p>İpekyolu’ndaki mağazamıza bulunduğunuz yerden yol tarifi alın.</p><a className="button button-dark" itemProp="relatedLink" href={directionsUrl}>Yol tarifi alın <ArrowRight size={15} /></a>
      <iframe
        className="contact-map"
        title="İnci Kuyumculuk mağaza konumu"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2454.0!2d43.3920636!3d38.4987969!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4012706aa0ba70f9%3A0x1a3011139a028b65!2s%C4%B0nci%20Kuyumculuk!5e0!3m2!1str!2str!4v1798200000000!5m2!1str!2str"
        loading="lazy"
        allowFullScreen
      />
    </section>}</main><SiteFooter /></>
}
