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
writeFileSync('.next/cf-routes.json', JSON.stringify({ pages, rules }))
console.log('Cloudflare pages:', pages.length)
