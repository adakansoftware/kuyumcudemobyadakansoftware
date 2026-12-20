import { pageMetadata } from '@/lib/seo'
import { JournalPage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/gunluk',
  'Günlük ve Mücevher Rehberleri',
  'Altın ayarları, pırlanta yüzük seçimi, alyans ve mücevher bakımı üzerine İnci Kuyumculuk’un rehberlerini okuyun.',
)
export default function Page() { return <JournalPage /> }
