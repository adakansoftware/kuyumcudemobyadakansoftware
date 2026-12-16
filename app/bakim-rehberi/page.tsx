import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/bakim-rehberi',
  'Mücevher Bakım Rehberi',
  'Altın, inci ve taşlı mücevherlerinizi günlük kullanımda koruyun. Temizlik ve saklama için İnci Kuyumculuk’un bakım önerilerini okuyun.',
)
export default function Page() { return <CorporatePage slug="bakim-rehberi" /> }
