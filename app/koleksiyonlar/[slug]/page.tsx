import type { Metadata } from 'next'
import { collectionSlugs, pageMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { CollectionExperience } from '@/components/collection-experience'

// Describe the existing selection on each page without changing the catalog filters.
const collections: Record<string, [string, string]> = {
  yuzuk: [
    'Altın ve Pırlanta Yüzük Modelleri',
    'Tektaş, beştaş ve ince altın yüzükleri keşfedin. İnci Kuyumculuk’un yüzük koleksiyonunda taş, karat ve ölçü seçeneklerini karşılaştırın.',
  ],
  kolye: [
    'Altın ve Pırlanta Kolye Modelleri',
    'Sarı, beyaz ve rose altın üzerine pırlanta kolyeleri inceleyin. İnci Kuyumculuk’un kolye modellerinde altın ayarını ve taş ağırlığını karşılaştırın.',
  ],
  kupe: [
    'Altın, İnci ve Pırlanta Küpeler',
    'Halka küpelerden tatlı su incili ve pırlantalı tasarımlara kadar İnci Kuyumculuk’un küpe seçkisinde altın tonlarını ve taşları inceleyin.',
  ],
  bileklik: [
    'Rose Altın ve İnci Bileklikler',
    'İnci Kuyumculuk’un 14 ayar rose altın bilekliklerini keşfedin. Deniz Yolu ile tatlı su incili İnci Yolu modellerinin tasarımlarını karşılaştırın.',
  ],
  bilezik: [
    '22 Ayar Altın Bilezik Modelleri',
    'Lale, Miras ve Akışkan Altın bilezikleri yakından inceleyin. 22 ayar sarı altın bileziklerin ağırlık ve yüzey detaylarını karşılaştırın.',
  ],
  kelepce: [
    'Altın Kelepçe Bilezik',
    'İnci Kuyumculuk’un Çember Kelepçe modelini keşfedin. 18 ayar sarı altın tasarımın formunu, ağırlığını ve ölçü seçeneklerini inceleyin.',
  ],
  alyans: [
    'Altın Alyans Modelleri ve Setleri',
    '14 ve 18 ayar alyansları, sarı ve beyaz altın seçeneklerini inceleyin. Birlik, Yumuşak Çizgi ve Bir Ömür tasarımlarını karşılaştırın.',
  ],
  aksesuar: [
    'Altın Broş ve Mücevher Aksesuarları',
    'Sedef Yaprak Broş modelindeki sedef ve 14 ayar sarı altın birlikteliğini keşfedin. Broşun malzeme ve ağırlık bilgilerini inceleyin.',
  ],
  altin: [
    '14, 18 ve 22 Ayar Altın Takılar',
    'İnci Kuyumculuk’un altın takılarını ayara ve renge göre inceleyin. Sarı, beyaz ve rose altın yüzük, bilezik, kolye ve küpe çeşitlerini karşılaştırın.',
  ],
  pirlanta: [
    'Pırlanta Yüzük, Tektaş ve Beştaş',
    'Doğal pırlantalı tektaş ve beştaş yüzükleri keşfedin. 18 ayar beyaz ve sarı altın yüzükleri karat ve ölçü seçeneklerine göre karşılaştırın.',
  ],
}

export function generateStaticParams() { return collectionSlugs.map((slug) => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!collectionSlugs.includes(slug)) notFound()
  const [title, description] = collections[slug]
  return pageMetadata(`/koleksiyonlar/${slug}`, title, description)
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!collectionSlugs.includes(slug)) notFound()
  return <CollectionExperience key={slug} slug={slug} />
}
