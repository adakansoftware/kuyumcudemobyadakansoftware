import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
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
  if (!product) notFound()
  if (product.illustrative) return pageMetadata(
    `/urun/${product.slug}`,
    product.name,
    `${product.description} Görsel temsilidir. Güncel modeller için İnci Kuyumculuk ile iletişime geçin.`,
  )
  const gold = `${product.purity} ${product.color}`
  const details = [gold.toLocaleLowerCase('tr-TR')]
  if (product.stone !== 'Taşsız') {
    const stone = product.stone.toLocaleLowerCase('tr-TR')
    details.push(product.carat === '—' ? stone : `${product.carat} ${stone}`)
  }
  return pageMetadata(
    `/urun/${product.slug}`,
    `${product.name} – ${gold}`,
    `${product.name} · ${details.join(', ')}. ${product.description}`,
  )
}

export default async function Page({ params }: ProductPageProps) {
  const { slug } = await params
  if (!products.some((item) => item.slug === slug)) notFound()
  return <ProductDetail key={slug} slug={slug} />
}
