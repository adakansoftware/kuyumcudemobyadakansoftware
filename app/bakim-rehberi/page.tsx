import type { Metadata } from 'next'
import { CorporatePage } from '@/components/editorial-page'
export const metadata: Metadata = { title: 'Mücevher Bakım Rehberi — Nârin İstanbul', description: 'Mücevherlerinizi korumak için nazik bakım önerileri.' }
export default function Page() { return <CorporatePage slug="bakim-rehberi" /> }
