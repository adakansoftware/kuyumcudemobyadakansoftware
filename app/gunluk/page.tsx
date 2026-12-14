import type { Metadata } from 'next'
import { JournalPage } from '@/components/editorial-page'
export const metadata: Metadata = { title: 'Nârin Günlük — Mücevher üzerine notlar', description: 'Mücevher seçimi, altın, pırlanta ve bakım üzerine Nârin’den notlar.' }
export default function Page() { return <JournalPage /> }
