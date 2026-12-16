import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/sss',
  'Sıkça Sorulan Sorular',
  'Yüzük ölçüsü, mücevher bakımı, altın ayarı ve İnci Kuyumculuk’un Van İpekyolu mağazasına ulaşım hakkında sorularınıza yanıt bulun.',
)
export default function Page() { return <CorporatePage slug="sss" /> }
