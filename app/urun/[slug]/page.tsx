import type { Metadata } from 'next'
import { ProductDetail } from '@/components/product-detail'
import { products } from '@/lib/catalog'

export function generateStaticParams() { return products.map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const product = products.find((item) => item.slug === slug)
  return { title: product ? `${product.name} — Nârin İstanbul` : 'Mücevher — Nârin İstanbul', description: product?.description }
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <ProductDetail slug={slug} /> }
