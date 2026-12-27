import { registerHooks } from 'node:module'
import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

process.env.NODE_ENV = 'production'
process.env.SITE_URL = 'https://incikuyumculukvan.com'
process.env.CLOUDFLARE_BUILD = '1'
const build = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
  stdio: 'inherit', env: process.env,
})
if (build.status !== 0) process.exit(build.status ?? 1)
const { default: config } = await import('../next.config.mjs')
const rules = await config.headers()
const directory = '.next/cf-assets'
cpSync('public', directory, { recursive: true })
cpSync('.next/static', join(directory, '_next/static'), { recursive: true })
const shared = rules.find(rule => rule.source === '/:path*').headers
writeFileSync(join(directory, '_headers'), [
  '/*', ...shared.map(({ key, value }) => '  ' + key + ': ' + value),
  '/icon.svg', ...rules.find(rule => rule.source === '/icon.svg').headers.map(({ key, value }) => '  ' + key + ': ' + value),
  '/_next/static/*', '  Cache-Control: public, max-age=31536000, immutable',
  ...['catalog', 'vitrin'].flatMap(dir => ['/' + dir + '/*', '  Cache-Control: public, max-age=3600']),
].join('\n') + '\n')
const pages = []
const manifest = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'))
function copy(source, name) {
  const target = join(directory, name)
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(source, target)
}
const cache = '.next/server/route-cache'
const { readdirSync } = await import('node:fs')
const files = readdirSync(cache, { recursive: true }).map(file => file.replaceAll('\\', '/'))
function find(name) {
  const matches = files.filter(file => file.endsWith('/$/' + name))
  if (matches.length !== 1) throw Error('Expected one route output for ' + name)
  return join(cache, matches[0])
}
for (const [path, entry] of Object.entries(manifest.routes)) {
  if (path.startsWith('/_')) continue
  if (entry.routeType !== 'page') continue
  const name = path === '/' ? 'index' : path.slice(1)
  copy(find(name + '.html'), name + '.html')
  copy(find(name + '.rsc'), name + '.rsc')
  pages.push(path)
}
for (const name of ['robots.txt', 'sitemap.xml']) copy(find(name + '.body'), name)
copy('.next/server/pages/404.html', '404.html')
// Seed cold locations with the same validated response as the live endpoint.
const alias = registerHooks({
  resolve(name, context, next) {
    if (name !== '@/lib/gold-prices') return next(name, context)
    return { shortCircuit: true, url: new URL('../lib/gold-prices.ts', import.meta.url).href }
  },
})
const { GET } = await import('../app/api/altin/route.ts')
alias.deregister()
const prices = await GET()
const publishedPrices = prices.ok ? await prices.json() : null
console.log('Gold snapshot:', publishedPrices ? new Date(publishedPrices.updatedAt).toISOString() : 'unavailable')
writeFileSync('.next/cf-routes.json', JSON.stringify({ pages, rules, publishedPrices }))
console.log('Cloudflare pages:', pages.length)

// Fail the deployment if the public crawler would see an incorrect domain,
// missing page, duplicate title or a canonical pointing at another page.
const sitemap = readFileSync(join(directory, 'sitemap.xml'), 'utf8')
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1])
const titles = new Set()
const descriptions = new Set()
const linked = new Set()
for (const page of pages) {
  const html = readFileSync(join(directory, (page === '/' ? 'index' : page.slice(1)) + '.html'), 'utf8')
  const expected = new URL(page, process.env.SITE_URL).href
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html)
  if (noindex !== ['/favoriler', '/iscilik-ve-tasarim'].includes(page) || urls.includes(expected) === noindex) {
    throw Error('Invalid sitemap or robots setting for ' + page)
  }
  if (noindex) continue
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  if (!canonical || new URL(canonical).href !== expected || !title || !description ||
      titles.has(title) || descriptions.has(description) || (html.match(/<h1[ >]/g) || []).length !== 1) {
    throw Error('Invalid search metadata for ' + page)
  }
  titles.add(title)
  descriptions.add(description)
  for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
    linked.add(new URL(href, process.env.SITE_URL).pathname)
  }
}
if (titles.size !== urls.length) throw Error('Unexpected sitemap URL count')
for (const url of urls) {
  if (!linked.has(new URL(url).pathname)) throw Error('Missing internal link for ' + url)
}
console.log('Verified search metadata and internal links for %d pages', urls.length)
