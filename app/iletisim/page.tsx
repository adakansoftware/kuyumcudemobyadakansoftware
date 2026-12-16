import { storeAddress } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/iletisim',
  'İpekyolu, Van – Adres ve Yol Tarifi',
  `İnci Kuyumculuk mağaza adresi ${storeAddress}. Mağazamıza ulaşmak için haritadan yol tarifi alın.`,
)
export default function Page() { return <CorporatePage slug="iletisim" /> }
