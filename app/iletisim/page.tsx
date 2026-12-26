import { storeAddress } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/iletisim',
  'Van İpekyolu Mağaza Adresi ve Yol Tarifi',
  `Van İnci Kuyumculuk mağazasını haritada bulun ve yol tarifi alın. Adresimiz ${storeAddress}.`,
)
export default function Page() { return <CorporatePage slug="iletisim" /> }
