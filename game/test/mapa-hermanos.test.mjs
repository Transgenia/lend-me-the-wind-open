import {test} from 'node:test'
import assert from 'node:assert/strict'
import {leadOf,crewAt,helmName,pairLabel} from '../src/viento/siblings.js'
import {walkState,walk,jump} from '../src/viento/roam.js'
import {quay} from '../src/viento/quarter.js'
import {blocking} from '../src/viento/mooring.js'
import {firstLeg} from '../src/viento/sailing.js'

test('From the courtyard to Tejados Lía steers alone. Boarding explicitly brings Nico into the boat.',()=>{
  assert.equal(helmName(firstLeg()),'Lía')
  for(const u of [0,.16,.51,.83,1]){
    assert.equal(blocking('arrival',u,true).nico.shown,false)
    assert.equal(blocking('arrival',u,false).nico.shown,true)
  }
  const joining=blocking('come',0,true),wait=blocking('wait',1,true)
  assert.ok(joining.nico.x>wait.nico.x+3)
  assert.equal(wait.nico.shown,true)
  const seats=blocking('board',1,true)
  assert.ok(seats.nico.seated===1&&seats.lia.seated===1)
  assert.ok(seats.nico.x>seats.lia.x)
  assert.equal(helmName({to:6}),'Nico')
})
test('The turn at each mirror follows the previous action in either order',()=>{
  const r=walkState(7)
  r.quay=quay(7)
  r.preferred='lia'
  assert.equal(crewAt(r),'lia')
  r.quay.started=true
  assert.equal(crewAt(r),'nico')
  for(const mask of [1,2]){r.quay.d.lensMask=mask;assert.equal(crewAt(r),'lia')}
  r.quay.d.lensMask=3
  assert.equal(pairLabel(r),'Lía + Nico')
  r.cleared=true
  assert.equal(crewAt(r),'lia')
})
test('Kites, Cisterns, Lamp and both edges of Jacarandas have an active Nico',()=>{
  assert.deepEqual([8,0,1,2,3,4,5,6].map(i=>leadOf(i)),['lia','nico','lia','nico','lia','nico','nico','lia'])
  assert.deepEqual([0,1,2].map(n=>leadOf(4,n)),['nico','lia','nico'])
  assert.equal(crewAt({...walkState(8),preferred:'nico'}),'lia')
})
test('Every free walk has one jump and crouch clock shared by the two bodies',()=>{
 for(const i of [0,1,2,3,4,5,7,8]){
   const r=walkState(i)
   r.lowered=true
   for(let j=0;j<30;j++)walk(r,0,0)
   assert.ok(r.duck>.99)
   jump(r);assert.equal(r.jumps,0)
   r.lowered=false
   for(let j=0;j<24;j++)walk(r,0,0)
   jump(r);walk(r,-1,0)
   assert.equal(r.air,0);assert.equal(jump(r),false)
   for(let j=0;j<12;j++)walk(r,-1,0)
   assert.ok(r.air>0);assert.equal(r.jumps,1)
   for(let j=0;j<100;j++)walk(r,0,0)
   assert.equal(r.air,0)
 }
})
