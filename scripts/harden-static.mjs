import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { integrity, prepareDocument } from './static-policy.mjs'

// next build produces a complete SRI manifest, but not every App Router
// chunk receives an integrity attribute in pre-rendered HTML.
const dist = '.next'
const manifestPath = join(dist, 'prerender-manifest.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const sri = JSON.parse(readFileSync(join(dist, 'server/subresource-integrity-manifest.json'), 'utf8'))
const assets = new Map()
for (const [name, hash] of Object.entries(sri)) {
  if (!/^static\/[a-zA-Z0-9_./-]+$/.test(name) || name.includes('..')) {
    throw new Error('Unexpected asset path in integrity manifest')
  }
  if (integrity(readFileSync(join(dist, name))) !== hash) throw new Error('Integrity mismatch for ' + name)
  assets.set('/_next/' + name, hash)
}

// Validate all pages before changing any files. Leave RSC payloads and the
// development server untouched. Keep Next's recorded HTML byte counts current.
const pages = new Map()
const navigationChunks = new Set()
for (const [route, entry] of Object.entries(manifest.routes)) {
  if (entry.routeType !== 'page') continue
  if (entry.compute !== 'static' || !/^\/[a-zA-Z0-9_/-]*$/.test(route)) {
    throw new Error('Review CSP for new route ' + route)
  }
  const path = join(dist, 'server/app', (route.slice(1) || 'index') + '.html')
  try {
    const page = prepareDocument(readFileSync(path, 'utf8'), assets)
    const storefront = !route.startsWith('/_')
    if (storefront) page.chunks.forEach(url => navigationChunks.add(url))
    pages.set(path, { page, entry, storefront })
  } catch (error) {
    throw new Error('Static security check failed on ' + route, { cause: error })
  }
}
if (!pages.size) throw new Error('No pre-rendered pages to protect')
for (const [path, { page, entry, storefront }] of pages) {
  const html = page.render(storefront ? navigationChunks : [])
  entry.htmlSize = Buffer.byteLength(html)
  writeFileSync(path, html)
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
console.log('Verified %d assets and applied static CSP to %d documents.', assets.size, pages.size)
