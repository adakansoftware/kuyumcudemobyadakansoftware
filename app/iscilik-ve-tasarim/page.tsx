import { pageMetadata } from '@/lib/seo'
import { CorporatePage } from '@/components/editorial-page'
export const metadata = pageMetadata(
  '/iscilik-ve-tasarim',
  'İşçilik ve Tasarım',
  'Altının tonu, taşın kesimi ve yüzey dokusu mücevherin karakterini nasıl belirler? İnci Kuyumculuk’un tasarım yaklaşımını keşfedin.',
)
export default function Page() { return <CorporatePage slug="iscilik-ve-tasarim" /> }
