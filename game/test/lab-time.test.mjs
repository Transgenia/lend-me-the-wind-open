import test from 'node:test'
import assert from 'node:assert/strict'
import {flightIndex} from '../lab/time.mjs'
import {tick} from '../src/viento/tide.js'

test('A first animation frame dated before the click still samples the first point', () => {
  assert.equal(flightIndex(92, 100, tick, 80), 0)
  assert.equal(flightIndex(100, 100, tick, 80), 0)
  assert.equal(flightIndex(119, 100, tick, 80), 1)
})

test('A background tab that wakes late stops on the last point', () => {
  assert.equal(flightIndex(120000, 100, tick, 80), 79)
  assert.equal(flightIndex(120000, 100, tick, 1), 0)
})
