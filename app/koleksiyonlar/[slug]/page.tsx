import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { CollectionExperience } from '@/components/collection-experience'
import { categoryLabels } from '@/lib/catalog'

const titles: Record<string, string> = { ...categoryLabels, altin: 'Altın', pirlanta: 'Pırlanta' }
const slugs = Object.keys(titles)
export function generateStaticParams() { return slugs.map((slug) => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!slugs.includes(slug)) notFound()
  const title = titles[slug]
  return pageMetadata(
    title,
    `${title} koleksiyonundaki parçaları inceleyin. Malzeme, ölçü ve tasarım detaylarını karşılaştırın, İnci Kuyumculuk’ta favorilerinizi seçin.`,
  )
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!slugs.includes(slug)) notFound()
  return <CollectionExperience key={slug} slug={slug} />
}
