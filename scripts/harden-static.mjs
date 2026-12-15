import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { integrity, prepareDocument } from './static-policy.mjs'

function readAssets(distDir) {
  const sri = JSON.parse(readFileSync(join(distDir, 'server/subresource-integrity-manifest.json'), 'utf8'))
  const assets = new Map()
  for (const [name, hash] of Object.entries(sri)) {
    if (!/^static\/[a-zA-Z0-9_./-]+$/.test(name) || name.includes('..')) {
      throw new Error('Unexpected asset path in integrity manifest')
    }
    if (integrity(readFileSync(join(distDir, name))) !== hash) throw new Error('Integrity mismatch for ' + name)
    assets.set('/_next/' + name, hash)
  }
  return assets
}

export function hardenStatic({ distDir, outputs }) {
  const assets = readAssets(distDir)
  const manifestPath = join(distDir, 'prerender-manifest.json')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const pages = new Map()
  const navigationChunks = new Set()

  function collect(path, entry, storefront) {
    if (pages.has(path)) return
    try {
      const page = prepareDocument(readFileSync(path, 'utf8'), assets)
      if (storefront) page.chunks.forEach(url => navigationChunks.add(url))
      pages.set(path, { page, entry, storefront })
    } catch (error) {
      throw new Error('Static security check failed on ' + entry.pathname, { cause: error })
    }
  }

  // Next owns file locations. Use the adapter's paths, including route-cache
  // layouts, and leave the RSC payloads, segments and dynamic fallbacks alone.
  const prerenders = new Map(outputs.prerenders.map(output => [output.pathname, output]))
  for (const [route, info] of Object.entries(manifest.routes)) {
    if (info.routeType !== 'page' || route === '/_not-found') continue
    const entry = prerenders.get(route)
    if (info.compute !== 'static' || !entry?.fallback?.filePath?.endsWith('.html')) {
      throw new Error('Missing static HTML for ' + route)
    }
    collect(entry.fallback.filePath, entry, !route.startsWith('/_'))
  }
  // Require the generated error pages to receive the same document policy.
  for (const route of ['/404', '/500']) {
    const entry = outputs.staticFiles.find(output => output.pathname === route)
    if (!entry?.filePath?.endsWith('.html')) throw new Error('Missing static HTML for ' + route)
    collect(entry.filePath, entry, false)
  }
  if (!navigationChunks.size) throw new Error('No storefront chunks to protect')

  for (const [path, { page, entry, storefront }] of pages) {
    const html = page.render(storefront ? navigationChunks : [])
    const info = manifest.routes[entry.pathname]
    if (info) entry.htmlSize = info.htmlSize = Buffer.byteLength(html)
    writeFileSync(path, html)
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
  console.log('Verified %d assets and applied static CSP to %d documents.', assets.size, pages.size)
}
