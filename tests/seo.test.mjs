import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import { articles, categoryLabels, collectionImage, corporatePages, craftsmanshipImage, homeCollections, homeImage, products, weddingImage } from '../lib/catalog.ts'
import { siteOrigin } from '../lib/site-origin.ts'

// Resolve the same TypeScript imports as Next, without starting an HTTP server.
const alias = registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith('@/lib/')) return next(name, context)
    return { shortCircuit: true, url: new URL(`../${name.slice(2)}.ts`, import.meta.url).href }
  },
})
const { default: sitemap } = await import('../app/sitemap.ts')
const { default: robots } = await import('../app/robots.ts')
const { pageMetadata } = await import('../lib/seo.ts')
alias.deregister()

test('the sitemap includes the full catalog and journal but excludes personal pages', () => {
  const paths = sitemap().map(({ url }) => new URL(url).pathname)
  assert.equal(new Set(paths).size, paths.length)
  assert.ok(!paths.includes('/favoriler'))
  assert.ok(!paths.includes('/iscilik-ve-tasarim'))
  assert.equal(pageMetadata('/iscilik-ve-tasarim', 'İşçilik ve Tasarım', '').robots.index, false)
  for (const path of [
    '/', '/bakim-rehberi', '/butigimiz', '/gunluk', '/hakkimizda', '/iletisim',
    '/koleksiyonlar', '/sss',
    ...[...Object.keys(categoryLabels), 'altin', 'pirlanta'].map(slug => `/koleksiyonlar/${slug}`),
    ...products.map(product => `/urun/${product.slug}`),
    ...articles.map(article => `/gunluk/${article.slug}`),
  ]) assert.ok(paths.includes(path), path)
})

test('robots, canonicals, social cards and image sitemap entries agree on the production site', () => {
  assert.equal(robots().sitemap, siteOrigin + '/sitemap.xml')
  for (const { url, images } of sitemap()) {
    const page = new URL(url)
    const meta = pageMetadata(page.pathname, 'Başlık', 'Açıklama')
    assert.equal(page.origin, siteOrigin)
    assert.equal(meta.alternates.canonical, url)
    assert.equal(meta.openGraph.url, url)
    assert.equal(meta.robots.index, process.env.VERCEL_ENV !== 'preview')
    assert.equal(meta.openGraph.type, page.pathname.startsWith('/gunluk/') ? 'article' : 'website')
    assert.deepEqual(meta.twitter.images, meta.openGraph.images)
    const image = new URL(meta.openGraph.images[0].url)
    assert.equal(image.protocol, 'https:')
    assert.equal(image.origin, siteOrigin, page.pathname)
    assert.equal(images?.[0], image.href)
    assert.equal(new Set(images).size, images?.length ?? 0)
    for (const asset of images) {
      const url = new URL(asset)
      assert.equal(url.origin, siteOrigin)
      const file = statSync(new URL(`../public${url.pathname}`, import.meta.url))
      assert.ok(file.isFile() && file.size > 0, url.pathname)
    }
  }
})

test('image sitemap includes local homepage and journal images without duplicating them', () => {
  const entries = new Map(sitemap().map(({ url, images }) => [new URL(url).pathname, images]))
  const absolute = source => new URL(source, siteOrigin).href
  assert.deepEqual(entries.get('/'), [
    homeImage,
    ...homeCollections.map(({ slug }) => collectionImage(slug)),
    craftsmanshipImage,
    weddingImage,
    corporatePages.butik.image,
  ].map(absolute))
  const journalImages = articles.map(({ image }) => absolute(image))
  assert.deepEqual(entries.get('/gunluk'), [...new Set(journalImages)])
})

test('local titles stay consistent across search and sharing cards', () => {
  for (const [path, page, expected] of [
    ['/', 'Altın Fiyatları, Takı ve Alyans', 'Van İnci Kuyumculuk | Altın Fiyatları, Takı ve Alyans'],
    ['/koleksiyonlar/alyans', 'Alyans Modelleri', 'Alyans Modelleri | İnci Kuyumculuk Van'],
    ['/iletisim', 'Van İpekyolu', 'Van İpekyolu | İnci Kuyumculuk'],
  ]) {
    const meta = pageMetadata(path, page, 'Açıklama')
    assert.equal(meta.title, expected)
    assert.equal(meta.openGraph.title, expected)
    assert.equal(meta.twitter.title, expected)
  }
})

test('collection image sitemaps match the first visible product cards', () => {
  const entries = new Map(sitemap().map(({ url, images }) => [new URL(url).pathname, images]))
  for (const slug of ['', 'altin', 'pirlanta', ...Object.keys(categoryLabels)]) {
    const path = slug ? '/koleksiyonlar/' + slug : '/koleksiyonlar'
    const cards = products.filter(product => {
      if (slug === 'pirlanta') return product.category === 'yuzuk' && product.stone === 'Doğal pırlanta'
      return !slug || slug === 'altin' || slug === product.category
    }).slice(0, 12)
    const expected = [collectionImage(slug || undefined), ...cards.map(card => card.image)]
    assert.deepEqual(entries.get(path), [...new Set(expected.map(image => new URL(image, siteOrigin).href))], path)
  }
})
