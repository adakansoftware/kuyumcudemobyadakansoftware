import type { Metadata } from 'next'
import { CollectionExperience } from '@/components/collection-experience'

export const metadata: Metadata = { title: 'Koleksiyonlar — Nârin İstanbul', description: 'Nârin Fine Jewellery koleksiyonlarını keşfedin.' }

export default function Page() { return <CollectionExperience /> }
