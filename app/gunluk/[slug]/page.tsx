import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { ArticlePage } from '@/components/editorial-page'
import { articles } from '@/lib/catalog'
export function generateStaticParams() { return articles.map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = articles.find((item) => item.slug === slug)
  if (!article) notFound()
  return pageMetadata(`/gunluk/${article.slug}`, article.title, article.excerpt)
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; if (!articles.some((item) => item.slug === slug)) notFound(); return <ArticlePage slug={slug} /> }
