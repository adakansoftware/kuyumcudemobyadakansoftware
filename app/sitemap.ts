import type { MetadataRoute } from 'next'
import { publicPages, sitemapImages } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'

export default function sitemap(): MetadataRoute.Sitemap {
  return Array.from(publicPages, ([path, image]) => {
    const url = new URL(path, siteOrigin).href
    const images = sitemapImages(path, image)
    return images.length ? { url, images } : { url }
  })
}
