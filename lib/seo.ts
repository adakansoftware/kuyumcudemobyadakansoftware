import type { Metadata } from 'next'
import { articles, categoryLabels, corporatePages, products, storeName } from '@/lib/catalog'
import { siteOrigin } from '@/lib/site-origin'

export const collectionSlugs = [...Object.keys(categoryLabels), 'altin', 'pirlanta']

// Each indexable route has one primary image, shared by social cards and the sitemap.
export const publicPages = new Map<string, string>([
  ['/', '/jewelry-hero.png'],
  ['/bakim-rehberi', corporatePages['bakim-rehberi'].image],
  ['/butigimiz', corporatePages.butik.image],
  ['/gunluk', articles[0].image],
  ['/hakkimizda', corporatePages.hakkimizda.image],
  ['/iletisim', corporatePages.iletisim.image],
  ['/iscilik-ve-tasarim', corporatePages['iscilik-ve-tasarim'].image],
  ['/koleksiyonlar', '/jewelry-collection.png'],
  ['/sss', corporatePages.sss.image],
  ...collectionSlugs.map(slug => [
    `/koleksiyonlar/${slug}`,
    slug === 'alyans' ? '/jewelry-wedding.png' : slug === 'kolye' ? '/jewelry-hero.png' : '/jewelry-collection.png',
  ] as const),
  ...products.map(product => [`/urun/${product.slug}`, product.image] as const),
  ...articles.map(article => [`/gunluk/${article.slug}`, article.image] as const),
])

export function pageMetadata(path: string, page: string, description: string): Metadata {
  const title = path === '/' ? `${storeName} | ${page}` : `${page} | ${storeName}`
  const source = publicPages.get(path)
  if (!source) throw new Error(`Missing public page in sitemap: ${path}`)
  const url = new URL(path, siteOrigin).href
  const images = [{ url: new URL(source, siteOrigin).href, alt: page }]

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index: process.env.VERCEL_ENV !== 'preview',
      follow: true,
      'max-image-preview': 'large',
    },
    openGraph: {
      type: path.startsWith('/gunluk/') ? 'article' : 'website',
      url,
      locale: 'tr_TR',
      siteName: storeName,
      title,
      description,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
