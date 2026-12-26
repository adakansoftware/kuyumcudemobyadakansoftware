import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categoryLabels, products } from '../lib/catalog.ts'
import { filterOptions, initialListing, readListing } from '../lib/listing.ts'

const path = '/koleksiyonlar'
const listing = {
  filters: { 'Altın ayarı': ['22 Ayar', '14 Ayar'], 'Altın rengi': ['Sarı Altın'] },
  visibleCount: 24,
  sort: 'Ada göre',
}

test('every catalog category and collection can be selected and restored', () => {
  const filters = {
    'Ürün kategorisi': [...new Set(products.map(product => categoryLabels[product.category]))],
    Koleksiyon: [...new Set(products.map(product => product.collection))],
  }
  for (const [group, values] of Object.entries(filters)) {
    assert.ok(values.every(value => filterOptions[group].includes(value)), group)
  }
  assert.deepEqual(readListing({ path, filters }, path, products.length).listing.filters, filters)
})

test('a return visit restores the filters, order, expanded list and position together', () => {
  const state = { ...listing, path, scrollY: 3600 }
  assert.deepEqual(readListing(state, path, 24), { listing, scrollY: 3600 })
  assert.equal(readListing(state, '/koleksiyonlar/alyans', 24), null)
  assert.deepEqual(readListing({ path }, path, 24).listing, initialListing)
})

test('unrecognized history cannot inject filter values or hide the catalog', () => {
  for (const value of [undefined, null, 1, 'bad', {}, []]) {
    assert.equal(readListing(value, path, 24), null)
  }
  const state = {
    path,
    filters: { unknown: ['abc'], 'Altın rengi': null, 'Altın ayarı': [null, '22 Ayar', '22 Ayar', 'old'] },
    visibleCount: -12,
    sort: 'old',
    scrollY: Infinity,
  }
  assert.deepEqual(readListing(state, path, 24), {
    listing: { ...initialListing, filters: { 'Altın ayarı': ['22 Ayar'] } },
    scrollY: undefined,
  })
})

test('returning to a smaller catalog keeps pagination within available pages', () => {
  const state = { path, visibleCount: 48, scrollY: -2 }
  assert.equal(readListing(state, path, 13).listing.visibleCount, 24)
  assert.equal(readListing(state, path, 6).listing.visibleCount, 12)
  assert.equal(readListing(state, path, 6).scrollY, 0)
})

test('history restores only own fields and limits each filter group independently', () => {
  assert.equal(readListing(Object.create({ path }), path, 24), null)
  assert.equal(readListing(Object.assign([], { path }), path, 24), null)
  const state = Object.assign(Object.create({ sort: 'Yeniler', scrollY: 120 }), {
    path,
    visibleCount: 12 * Number.MAX_SAFE_INTEGER,
    filters: Object.assign(Object.create({ 'Altın rengi': ['Sarı Altın'] }), {
      'Altın ayarı': Array(100).fill('14 Ayar'),
      Koleksiyon: ['İnci'],
    }),
  })
  assert.deepEqual(readListing(state, path, 24), {
    listing: { ...initialListing, filters: { Koleksiyon: ['İnci'] } },
    scrollY: undefined,
  })
})
