import { storeAddress } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/butigimiz',
  'Van İpekyolu Kuyumcu Mağazası',
  `Altın takı, alyans ve pırlantalı yüzükleri yakından incelemek için İnci Kuyumculuk’u ziyaret edin. ${storeAddress}.`,
)
export default function Page() { return <CorporatePage slug="butik" /> }
