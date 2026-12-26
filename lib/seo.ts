import type { Metadata } from 'next'
import { articles, categoryLabels, city, collectionImage, collectionProducts, corporatePages, craftsmanshipImage, homeCollections, homeImage, products, storeName, weddingImage } from '@/lib/catalog'
import { pageSize } from '@/lib/listing'
import { siteOrigin } from '@/lib/site-origin'

export const collectionSlugs = [...Object.keys(categoryLabels), 'altin', 'pirlanta']
export const storeIdentity = new URL('/#boutique', siteOrigin).href

// Each catalog and editorial route has one primary image, shared by social cards and the sitemap.
export const publicPages = new Map<string, string>([
  ['/', homeImage],
  ['/bakim-rehberi', corporatePages['bakim-rehberi'].image],
  ['/butigimiz', corporatePages.butik.image],
  ['/gunluk', articles[0].image],
  ['/hakkimizda', corporatePages.hakkimizda.image],
  ['/iletisim', corporatePages.iletisim.image],
  ['/iscilik-ve-tasarim', corporatePages['iscilik-ve-tasarim'].image],
  ['/koleksiyonlar', collectionImage()],
  ['/sss', corporatePages.sss.image],
  ...collectionSlugs.map(slug => [`/koleksiyonlar/${slug}`, collectionImage(slug)] as const),
  ...products.map(product => [`/urun/${product.slug}`, product.image] as const),
  ...articles.map(article => [`/gunluk/${article.slug}`, article.image] as const),
])

const supportingImages = new Map<string, string[]>([
  ...['', ...collectionSlugs].map(slug => [
    slug ? '/koleksiyonlar/' + slug : '/koleksiyonlar',
    collectionProducts(slug).slice(0, pageSize).map(product => product.image),
  ] as const),
  ['/', [
    ...homeCollections.map(({ slug }) => collectionImage(slug)),
    craftsmanshipImage,
    weddingImage,
    corporatePages.butik.image,
  ]],
  ['/gunluk', articles.slice(1).map(article => article.image)],
])

// Keep the legacy editorial URL accessible without promoting a service the store does not offer.
export function isIndexable(path: string) {
  return path !== '/iscilik-ve-tasarim'
}

export function sitemapImages(path: string, primary: string) {
  const images = [primary, ...(supportingImages.get(path) ?? [])].map(source => new URL(source, siteOrigin))
  return [...new Set(images.filter(image => image.origin === siteOrigin).map(image => image.href))]
}

export function pageMetadata(path: string, page: string, description: string): Metadata {
  const localCollection = path === '/koleksiyonlar' || path.startsWith('/koleksiyonlar/')
  const brand = localCollection ? `${storeName} ${city}` : storeName
  const title = path === '/' ? `${city} ${storeName} | ${page}` : `${page} | ${brand}`
  const source = publicPages.get(path)
  if (!source) throw new Error(`Missing public page in sitemap: ${path}`)
  const url = new URL(path, siteOrigin).href
  const images = [{ url: new URL(source, siteOrigin).href, alt: page }]

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index: isIndexable(path) && process.env.VERCEL_ENV !== 'preview',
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
