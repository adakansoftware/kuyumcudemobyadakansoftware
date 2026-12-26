import { storeAddress } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/butigimiz',
  'Van’da Kuyumcu Mağazası – İpekyolu',
  `İnci Kuyumculuk Van mağazasında altın bilezik, alyans ve pırlanta yüzük modellerini yakından inceleyin. ${storeAddress}.`,
)
export default function Page() { return <CorporatePage slug="butik" /> }
