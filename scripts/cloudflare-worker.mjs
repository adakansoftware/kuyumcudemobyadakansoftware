import { GET, HEAD } from '../app/api/altin/route.ts'
import { servePrices } from './cloudflare-prices.mjs'
import { pages, rules, publishedPrices } from '../.next/cf-routes.json'

const routes = new Set(pages)
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const path = url.pathname
    if (url.hostname === 'www.incikuyumculukvan.com' || url.protocol === 'http:' && url.hostname === 'incikuyumculukvan.com') {
      url.host = 'incikuyumculukvan.com'
      url.protocol = 'https:'
      return Response.redirect(url, 308)
    }
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    if (path === '/api/altin') return request.method === 'HEAD' ? HEAD() : servePrices(GET, caches.default, ctx, publishedPrices)
    if (path.endsWith('/') && routes.has(path.slice(0, -1))) {
      url.pathname = path.slice(0, -1)
      return Response.redirect(url, 308)
    }
    const page = routes.has(path)
    const flight = page && request.headers.get('RSC') === '1'
    if (page) url.pathname = (path === '/' ? '/index' : path) + (flight ? '.rsc' : '.html')
    url.search = ''
    const asset = await env.ASSETS.fetch(new Request(url, request))
    const missing = asset.status === 404 || !page && /\.(html|rsc)$/i.test(path)
    const response = missing ? await env.ASSETS.fetch(new URL('/404.html', url)) : asset
    const headers = new Headers(response.headers)
    for (const rule of rules) {
      if (rule.source === '/:path*' || rule.source === path) {
        for (const { key, value } of rule.headers) headers.set(key, value)
      }
    }
    if (flight) headers.set('X-Robots-Tag', 'noindex')
    if (page) headers.append('Vary', 'RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch, Next-Url')
    if (flight) headers.set('Content-Type', 'text/x-component; charset=utf-8')
    if (path.startsWith('/_next/static/') && !missing) headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    return new Response(request.method === 'HEAD' ? null : response.body, { status: missing ? 404 : response.status, headers })
  },
}
