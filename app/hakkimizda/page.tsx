import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/hakkimizda',
  'Hakkımızda',
  'Van’ın İpekyolu ilçesindeki İnci Kuyumculuk’u tanıyın. Altın takı, alyans ve pırlanta seçiminde hangi detaylara önem verdiğimizi öğrenin.',
)
export default function Page() { return <CorporatePage slug="hakkimizda" /> }
