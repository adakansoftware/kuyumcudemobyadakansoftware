import { pageMetadata } from '@/lib/seo'
import { JournalPage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/gunluk',
  'Günlük ve Mücevher Rehberleri',
  'Pırlanta seçiminden yüzük ölçüsüne, alyanslardan mücevher bakımına kadar İnci Kuyumculuk’un rehberlerini okuyun.',
)
export default function Page() { return <JournalPage /> }
