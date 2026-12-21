import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { categoryLabels, products, searchProducts } from '../lib/catalog.ts'

test('each product has a unique identity, category and searchable store reference', () => {
  for (const field of ['id', 'slug', 'reference']) {
    const values = products.map(product => product[field])
    assert.ok(values.every(value => value?.trim()), field)
    assert.equal(new Set(values).size, products.length, field)
  }
  for (const product of products) {
    assert.ok(Object.hasOwn(categoryLabels, product.category), product.reference)
    assert.match(product.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.deepEqual(searchProducts(product.reference), [product], product.reference)
  }
})

test('known necklace photos stay on necklace cards at every image width', () => {
  const necklacePhotos = ['photo-1515562141207-7a88fb7ce338', 'photo-1611652022419-a9419f74343d']
  const mismatches = products.filter(({ category, image }) =>
    category !== 'kolye' && necklacePhotos.some(id => image.includes(id))
  )
  assert.deepEqual(mismatches.map(product => product.slug), [])
})

test('diamond products are rings throughout the catalog and search', () => {
  const diamonds = products.filter(product => product.stone === 'Doğal pırlanta')
  assert.ok(diamonds.length > 0)
  assert.ok(diamonds.every(product => product.category === 'yuzuk'))
  assert.deepEqual(searchProducts('pırlanta'), diamonds.slice(0, 5))
})

test('gold showcase models have their own images and no unverified measurements', () => {
  const models = products.filter(product => product.illustrative)
  const showcase = models.filter(product => product.collection === 'Vitrin')
  assert.deepEqual(showcase.map(product => product.category).sort(), ['kolye', 'kolye', 'kolye', 'kolye', 'kupe'])
  assert.equal(new Set(models.map(product => product.image)).size, models.length)
  for (const product of models) {
    assert.equal(product.color, 'Sarı Altın')
    assert.equal(product.stone, 'Taşsız')
    assert.equal(product.purity, undefined)
    assert.equal(product.weight, undefined)
    assert.deepEqual(product.sizes, [])
  }
})

test('Van models have local images and can be found by collection', () => {
  const models = products.filter(product => product.collection === 'Van Esintisi')
  assert.deepEqual(models.map(product => product.category).sort(), ['bileklik', 'bilezik', 'kelepce', 'kolye', 'kupe', 'yuzuk'])
  assert.deepEqual(searchProducts('Van Esintisi'), models.slice(0, 5))
  for (const product of models) {
    assert.equal(product.illustrative, true, product.slug)
    assert.deepEqual(searchProducts(product.name), [product], product.slug)
    assert.ok(existsSync(new URL(`../public${product.image}`, import.meta.url)), product.image)
  }
})

test('catalog search matches Turkish text in either Unicode form', () => {
  const earrings = products.filter(product => product.category === 'kupe')
  assert.deepEqual(searchProducts('KÜPE'.normalize('NFD')), earrings.slice(0, 5))
  assert.deepEqual(searchProducts('  SONSUZLUK   YÜZÜĞÜ  ').map(product => product.slug), ['sonsuzluk-yuzugu'])
})

test('catalog search keeps the first five in catalog order and accepts references', () => {
  const gold = products.filter(product => product.material.toLocaleLowerCase('tr-TR').includes('altın'))
  assert.deepEqual(searchProducts('altın'), gold.slice(0, 5))
  assert.deepEqual(searchProducts(products[0].reference.toLowerCase()), [products[0]])
  assert.deepEqual(searchProducts('  '), [])
})
