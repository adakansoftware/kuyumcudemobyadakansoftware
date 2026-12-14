import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CollectionExperience } from '@/components/collection-experience'

const slugs = ['altin', 'pirlanta', 'yuzuk', 'kolye', 'kupe', 'bilezik', 'alyans']
export function generateStaticParams() { return slugs.map((slug) => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const titles: Record<string, string> = { altin: 'Altın', pirlanta: 'Pırlanta', yuzuk: 'Yüzük', kolye: 'Kolye', kupe: 'Küpe', bilezik: 'Bilezik', alyans: 'Alyans' }
  return { title: `${titles[slug] || 'Koleksiyon'} — Nârin İstanbul`, description: 'Nârin Fine Jewellery koleksiyonunu keşfedin.' }
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!slugs.includes(slug)) notFound()
  return <CollectionExperience slug={slug} />
}
