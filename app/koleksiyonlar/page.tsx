import { pageMetadata } from '@/lib/seo'
import { CollectionExperience } from '@/components/collection-experience'

export const metadata = pageMetadata(
  '/koleksiyonlar',
  'Altın Takı, Alyans ve Pırlanta Modelleri',
  'İnci Kuyumculuk’un yüzük, kolye, küpe, bilezik ve alyans modellerini inceleyin. Altın ayarı, renk ve taş türüne göre seçim yapın.',
)

export default function Page() { return <CollectionExperience /> }
