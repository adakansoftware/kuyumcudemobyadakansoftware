import type { MetadataRoute } from 'next'
import { isIndexable, publicPages, sitemapImages } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'

export default function sitemap(): MetadataRoute.Sitemap {
  return Array.from(publicPages).filter(([path]) => isIndexable(path)).map(([path, image]) => {
    const url = new URL(path, siteOrigin).href
    const images = sitemapImages(path, image)
    return images.length ? { url, images } : { url }
  })
}
