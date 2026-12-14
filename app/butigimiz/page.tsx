import type { Metadata } from 'next'
import { CorporatePage } from '@/components/editorial-page'
export const metadata: Metadata = { title: 'Butiğimiz — Nârin İstanbul', description: 'Nişantaşı’ndaki Nârin butiğimizi ziyaret edin.' }
export default function Page() { return <CorporatePage slug="butik" /> }
