import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CollectionExperience } from '@/components/collection-experience'
import { categoryLabels } from '@/lib/catalog'

const titles: Record<string, string> = { ...categoryLabels, altin: 'Altın', pirlanta: 'Pırlanta' }
const slugs = Object.keys(titles)
export function generateStaticParams() { return slugs.map((slug) => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const title = slugs.includes(slug) ? titles[slug] : 'Koleksiyon'
  return { title: `${title} — Nârin İstanbul`, description: 'Nârin Fine Jewellery koleksiyonunu keşfedin.' }
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!slugs.includes(slug)) notFound()
  return <CollectionExperience key={slug} slug={slug} />
}
