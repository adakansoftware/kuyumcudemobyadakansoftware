import type { Metadata } from 'next'
import { FavoritesPage } from '@/components/product-detail'
export const metadata: Metadata = { title: 'Favorilerim — Nârin İstanbul', description: 'Nârin seçkiniz.' }
export default function Page() { return <FavoritesPage /> }
