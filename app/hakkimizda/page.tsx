import type { Metadata } from 'next'
import { CorporatePage } from '@/components/editorial-page'
export const metadata: Metadata = { title: 'Hakkımızda — Nârin İstanbul', description: 'Nârin’in tasarım yaklaşımını ve mücevher dünyasını keşfedin.' }
export default function Page() { return <CorporatePage slug="hakkimizda" /> }
