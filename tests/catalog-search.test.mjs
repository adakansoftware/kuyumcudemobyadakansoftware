import assert from 'node:assert/strict'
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

test('catalog search matches Turkish text in either Unicode form', () => {
  const earrings = products.filter(product => product.category === 'kupe')
  assert.deepEqual(searchProducts('KÜPE'.normalize('NFD')), earrings)
  assert.deepEqual(searchProducts('  IŞIK   DAMLASI  '), [products[0]])
})

test('catalog search keeps the first five in catalog order and accepts references', () => {
  const gold = products.filter(product => product.material.toLocaleLowerCase('tr-TR').includes('altın'))
  assert.deepEqual(searchProducts('altın'), gold.slice(0, 5))
  assert.deepEqual(searchProducts(products[0].reference.toLowerCase()), [products[0]])
  assert.deepEqual(searchProducts('  '), [])
})
