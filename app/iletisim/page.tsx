import type { Metadata } from 'next'
import { CorporatePage } from '@/components/editorial-page'
export const metadata: Metadata = { title: 'İletişim — Nârin İstanbul', description: 'Nârin İstanbul ile iletişime geçin.' }
export default function Page() { return <CorporatePage slug="iletisim" /> }
