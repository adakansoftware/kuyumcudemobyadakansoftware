import type { MetadataRoute } from 'next'
import { publicPages } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'

export default function sitemap(): MetadataRoute.Sitemap {
  return Array.from(publicPages, ([path, image]) => {
    const url = new URL(path, siteOrigin).href
    const asset = new URL(image, siteOrigin)
    // Only submit images on the store's own domain.
    return asset.origin === siteOrigin ? { url, images: [asset.href] } : { url }
  })
}
