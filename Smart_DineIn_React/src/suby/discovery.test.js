import test from 'node:test'
import assert from 'node:assert/strict'
import { restaurants, selectRestaurants } from './discovery.js'

const cafe = { _id:'1', firmName:'Cafe One', area:'Koti', region:['south-indian'] }
const list = restaurants({vendors:[null, {firm:[cafe, cafe, null, {_id:'2',firmName:'Bakery'}]}]})

test('deduplicates firms and skips incomplete entries', () => assert.equal(list.length, 2))
test('rejects invalid responses', () => assert.throws(() => restaurants({})))
test('search handles case, whitespace and hyphens', () => {
  for (const q of [' KOTI ', 'cafe', 'South Indian']) {
    assert.equal(selectRestaurants(list, q, '', false, []).length, 1)
  }
})
test('combines saved places with cuisine and text', () => {
  assert.equal(selectRestaurants(list, 'koti', 'south-indian', true, ['1']).length, 1)
  assert.equal(selectRestaurants(list, 'koti', 'south-indian', true, ['2']).length, 0)
})
