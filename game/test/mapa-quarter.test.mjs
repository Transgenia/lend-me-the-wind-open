import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walkState,interact,walk,nearest} from '../src/viento/roam.js'
import {quay,engage,quarterTick,readyBoat,releaseGift} from '../src/viento/quarter.js'
const run=(r,x,t)=>{for(let i=0;i<t;i++)quarterTick(r,x)}
function setup(i){const r=walkState(i,3);r.quay=quay(i);return r}
const use=(r,id)=>engage(r,r.nodes.find(n=>n.id===id))
for(const start of [1,2]){
 test('Tejados stays on the globe · both gifts from '+start,()=>{
    const r=setup(8)
    use(r,'plaza');assert.equal(r.quay.d.phase,'rope')
    run(r,-1,38);run(r,1,58)
    assert.ok(r.quay.d.freed)
    for(const bit of [start,3-start]){
      use(r,'plaza');assert.equal(r.quay.d.phase,'carry')
      run(r,bit===1?-1:1,130);releaseGift(r)
      assert.ok(r.quay.d.windMask&bit);assert.ok(readyBoat(r))
    }
    assert.equal(r.quay.d.firstGift,start);assert.equal(r.quay.d.windMask,3)
    assert.equal(r.zone,'globe');assert.equal(nearest(r).id,'jetty')
 })
}
test('Ventanas can begin with either mirror, remembers both, and the map opens in the same street',()=>{
 for(const side of [-1,1]){
   const r=setup(7)
   use(r,'plaza')
   assert.equal(nearest(r).id,'westMirror')
   for(const sign of [side,-side]){
     use(r,sign<0?'westMirror':'eastMirror')
     assert.equal(r.quay.d.phase,'lens')
     run(r,sign,54);run(r,0,42)
     assert.ok(r.quay.d.lensMask&(sign<0?1:2))
   }
   use(r,'plaza')
   run(r,1,92);assert.equal(r.quay.d.phase,'reveal')
   assert.ok(r.quay.events.includes('reveal'));assert.equal(r.zone,'globe')
 }
})
test('A standalone visit loads the rooftop and mirror scenes without a previous save',()=>{
  for(const i of [7,8]){
    const q=quay(i,null)
    assert.equal(q.active,false)
    assert.equal(q.d.windMask,0)
    assert.equal(q.d.lensMask,0)
  }
})
