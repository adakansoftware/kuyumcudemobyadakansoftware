import type { Metadata } from 'next'
import { CorporatePage } from '@/components/editorial-page'
export const metadata: Metadata = { title: 'İşçilik ve Tasarım — Nârin İstanbul', description: 'Nârin tasarımlarının arkasındaki işçilik ve tasarım yaklaşımı.' }
export default function Page() { return <CorporatePage slug="iscilik-ve-tasarim" /> }
