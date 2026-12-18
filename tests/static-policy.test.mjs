import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { parse } from 'parse5'
import { integrity, prepareDocument } from '../scripts/static-policy.mjs'

const chunk = '/_next/static/chunks/store.js'
const product = '/_next/static/chunks/product.js'
const sheet = '/_next/static/chunks/store.css'
const assets = new Map([[chunk, integrity('store')], [product, integrity('product')], [sheet, integrity('style')]])
const flight = 'self.__next_f.push([1,"İnci & Işık"])'
const body = '<body><main>İnci <!-- --> &amp; Işık</main><script>' + flight + '</script></body>'
const html = '<!DOCTYPE html><html><head><meta charset="utf-8">' +
  '<link rel="stylesheet" href="' + sheet + '"/><script async="" src="' + chunk + '"></script>' +
  '</head>' + body + '</html>'

test('static CSP hashes exact inline bytes and preserves React markup', () => {
  const result = prepareDocument(html, assets).render()
  const digest = createHash('sha384').update(flight).digest('base64')
  assert.ok(result.includes("script-src 'self' 'sha384-" + digest + "'"))
  assert.doesNotMatch(result, /unsafe-inline|unsafe-eval/)
  assert.ok(result.indexOf('Content-Security-Policy') < result.indexOf('<script'))
  assert.ok(result.includes(body))
})

test('existing and navigation scripts and styles receive the right hash exactly once', () => {
  const page = prepareDocument(html, assets)
  assert.deepEqual([...page.chunks], [chunk])
  const result = page.render([chunk, product])
  const head = parse(result).childNodes.find(node => node.tagName === 'html').childNodes[0]
  const resources = head.childNodes.filter(node => ['script', 'link'].includes(node.tagName))
  assert.equal(resources.length, 3)
  for (const node of resources) {
    const attrs = Object.fromEntries(node.attrs.map(attr => [attr.name, attr.value]))
    assert.equal(attrs.integrity, assets.get(attrs.src || attrs.href))
  }
  assert.equal((result.match(/store\.js/g) || []).length, 1)
  assert.equal((result.match(/product\.js/g) || []).length, 1)
})

test('build refuses unknown resources, changed hashes and unrecognized inline content', () => {
  assert.throws(() => prepareDocument(html.replace(chunk, '/missing.js'), assets), /manifest/)
  assert.throws(() => prepareDocument(html.replace(sheet, '/missing.css'), assets), /manifest/)
  assert.throws(() => prepareDocument(html.replace('async=""', 'integrity="outdated"'), assets), /Incorrect integrity/)
  assert.throws(() => prepareDocument(html.replace(flight, 'unrecognized'), assets), /Unrecognized inline/)
  assert.throws(() => prepareDocument(html.replace(flight, 'self.__next_f.push([1,42])'), assets), /Unrecognized inline/)
  assert.throws(() => prepareDocument(prepareDocument(html, assets).render(), assets), /existing CSP/)
})

test('deployment tokens survive both direct loads and navigation', () => {
  const token = '?dpl=dpl_ABC-456'
  const page = prepareDocument(html.replace(chunk, chunk + token), assets)
  const result = page.render([product + token])
  for (const path of [chunk, product]) {
    assert.ok(result.includes(path + token))
    assert.ok(result.includes(assets.get(path)))
  }
  assert.throws(() => page.render([product + '?unknown=1']), /manifest/)
})

test('static HTML rejects inline event handlers and JavaScript URLs', () => {
  assert.throws(() => prepareDocument(html.replace('<main>', '<main onClick="">'), assets), /inline event handler/)
  assert.throws(() => prepareDocument(html.replace('<main>', '<main><a href=" &#9;JavaScript:"></a>'), assets), /JavaScript URL/)
  assert.throws(() => prepareDocument(html.replace('<main>', '<main><svg><a xlink:href="javascript:"></a></svg>'), assets), /JavaScript URL/)
})

test('HTML without an explicit closing head fails before the rewrite phase', () => {
  assert.throws(() => prepareDocument(html.replace('</head>', ''), assets), /Missing explicit document head/)
})
