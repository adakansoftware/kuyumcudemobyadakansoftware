import type { Metadata } from 'next'
import { city, district, storeName } from '@/lib/catalog'

export function pageMetadata(page: string, description: string): Metadata {
  const title = page ? `${page} | ${storeName}` : `${storeName} | ${district}, ${city}`

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      locale: 'tr_TR',
      siteName: storeName,
      title,
      description,
    },
    twitter: { card: 'summary', title, description },
  }
}
