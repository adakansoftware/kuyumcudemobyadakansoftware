import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import { products } from '../lib/catalog.ts'
import { createFavoritesStore, maxSearchLength, readStringList, writeStringList } from '../lib/storage.ts'

const key = 'narin-favorites'
const ids = products.map(({ id }) => id)
const [first, second] = ids
let saved

beforeEach(() => {
  saved = new Map()
  globalThis.window = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (name) => saved.get(name) ?? null,
      setItem: (name, value) => saved.set(name, value),
    },
  })
})

afterEach(() => {
  delete globalThis.window
})

test('rejects malformed lists, duplicates and unknown products', () => {
  const store = createFavoritesStore(ids)
  for (const invalid of ['{', 'null', 'true', '1', '{}', '"NR-001"']) {
    saved.set(key, invalid)
    assert.deepEqual(store.getSnapshot(), [])
  }
  saved.set(key, JSON.stringify([null, first, 1, {}, first, 'retired', second]))
  assert.deepEqual(store.getSnapshot(), [first, second])
  assert.strictEqual(store.getSnapshot(), store.getSnapshot())
  store.toggleFavorite('retired')
  assert.deepEqual(store.getSnapshot(), [first, second])
})

test('oversized storage is ignored and a later valid change restores the favorites', () => {
  const store = createFavoritesStore(ids)
  saved.set(key, JSON.stringify(ids))
  assert.deepEqual(store.getSnapshot(), ids)
  saved.set(key, ' '.repeat(8192) + JSON.stringify([first]))
  assert.deepEqual(store.getSnapshot(), [])
  saved.set(key, JSON.stringify(Array(129).fill(first)))
  assert.deepEqual(store.getSnapshot(), [])
  saved.set(key, JSON.stringify([second]))
  assert.deepEqual(store.getSnapshot(), [second])
})

test('recent searches preserve valid entries and reject over-budget writes', () => {
  const name = 'bounded-search-list'
  const term = 'İ'.repeat(maxSearchLength)
  saved.set(name, JSON.stringify([term + 'x', 'İnci', term]))
  assert.deepEqual(readStringList(name), ['İnci', term])
  writeStringList(name, [term, term])
  assert.deepEqual(JSON.parse(saved.get(name)), [term])
  writeStringList(name, [term + 'x'])
  writeStringList(name, Array(129).fill('Işık'))
  writeStringList(name, Array.from({ length: 70 }, (_, i) => String(i).padStart(maxSearchLength, 'a')))
  assert.deepEqual(readStringList(name), [term])
  writeStringList(name, [])
  assert.deepEqual(readStringList(name), [])
})

test('quick view, grid and drawer read the latest selection before every write', () => {
  const store = createFavoritesStore(ids)
  const changes = []
  const unsubscribe = store.subscribe(() => changes.push(store.getSnapshot()))
  store.toggleFavorite(first)
  store.toggleFavorite(second)
  assert.deepEqual(JSON.parse(saved.get(key)), [first, second])
  store.removeFavorite(first)
  store.removeFavorite(first)
  assert.deepEqual(changes, [[first], [first, second], [second]])
  unsubscribe()
  store.toggleFavorite(second)
  assert.deepEqual(store.getSnapshot(), [])
  assert.equal(changes.length, 3)
})

test('cross-tab updates, clear and writes before a queued storage event stay consistent', () => {
  const store = createFavoritesStore(ids)
  const changes = []
  const unsubscribe = store.subscribe(() => changes.push(store.getSnapshot()))
  const notify = (key) => window.dispatchEvent(Object.assign(new Event('storage'), { key }))
  saved.set(key, JSON.stringify([second]))
  notify('narin-recent-searches')
  notify(key)
  saved.clear()
  notify(null)
  saved.set(key, JSON.stringify([first]))
  store.toggleFavorite(second)
  assert.deepEqual(changes, [[second], [], [first, second]])
  unsubscribe()
})

test('recent lists remain safe with invalid entries and restricted local storage', () => {
  const recent = 'narin-recent-searches'
  saved.set(recent, JSON.stringify(['İnci', 0, '', null, 'İnci', '  ', 'Işık']))
  assert.deepEqual(readStringList(recent), ['İnci', 'Işık'])
  Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } })
  assert.deepEqual(readStringList(recent), [])
  writeStringList(recent, ['İnci'])
  assert.deepEqual(readStringList(recent), ['İnci'])
})

test('when writes fail, all favorite consumers share a session fallback', () => {
  saved.set(key, JSON.stringify([first]))
  const setItem = window.localStorage.setItem
  window.localStorage.setItem = () => { throw new Error('quota') }
  const store = createFavoritesStore(ids)
  store.toggleFavorite(second)
  assert.deepEqual(store.getSnapshot(), [first, second])
  store.removeFavorite(first)
  assert.deepEqual(createFavoritesStore(ids).getSnapshot(), [second])
  window.localStorage.setItem = setItem
  store.toggleFavorite(first)
  assert.deepEqual(JSON.parse(saved.get(key)), [second, first])
  saved.clear()
  assert.deepEqual(store.getSnapshot(), [])
})
