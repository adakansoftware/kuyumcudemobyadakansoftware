import assert from 'node:assert/strict'
import { test } from 'node:test'
import { products, searchProducts } from '../lib/catalog.ts'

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
