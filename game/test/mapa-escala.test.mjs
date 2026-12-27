import test from 'node:test'
import assert from 'node:assert/strict'
import {planetExtent,planetScale} from '../src/viento/planet-scale.js'

test('planet diameters follow playable extent and keep the secret lamp intimate',()=>{
  assert.ok(planetScale(3)>planetScale(1)) // Memories > Bells
  assert.ok(planetScale(3)>planetScale(4)) // Memories > Jacarandas
  assert.ok(planetScale(4)>planetScale(0)) // Jacarandas > Kites
  assert.ok(planetScale(1)>planetScale(0)) // Bells > Kites
  assert.ok(planetScale(0)>planetScale(2)) // Kites > Cisterns
  assert.ok(planetScale(2)>planetScale(5)) // Cisterns > the secret lamp
  assert.ok(planetScale(8)>planetScale(6)) // Tejados > home reference
  assert.ok(planetScale(7)>planetScale(6)) // Ventanas > home reference
  for(let id=0;id<=8;id++){
    assert.ok(planetExtent(id)>0)
    assert.ok(planetScale(id,true)<planetScale(id))
  }
})
