import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetail } from '@/components/product-detail'
import { products } from '@/lib/catalog'

type ProductPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = products.find((item) => item.slug === slug)
  return {
    title: product ? `${product.name} — Nârin İstanbul` : 'Mücevher — Nârin İstanbul',
    description: product?.description,
  }
}

export default async function Page({ params }: ProductPageProps) {
  const { slug } = await params
  if (!products.some((item) => item.slug === slug)) notFound()
  return <ProductDetail key={slug} slug={slug} />
}
