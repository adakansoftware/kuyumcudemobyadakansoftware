import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/hakkimizda',
  'Hakkımızda',
  'Van’ın İpekyolu ilçesindeki İnci Kuyumculuk’u tanıyın. Mücevher seçiminde malzemeye, orana ve işçiliğe nasıl yaklaştığımızı keşfedin.',
)
export default function Page() { return <CorporatePage slug="hakkimizda" /> }
