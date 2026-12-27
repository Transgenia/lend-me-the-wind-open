import test from 'node:test'
import assert from 'node:assert/strict'
import {quay,engage,releaseGift,quarterTick} from '../src/viento/quarter.js'
import {walkState,nearest,interact,walk} from '../src/viento/roam.js'
import {firstBreeze} from '../src/viento/first-breeze.js'
import {skyMemoryOf,signatures} from '../src/viento/pencilled-sky.js'
import {memoryLine,gifts} from '../src/first-gust.js'

const step=(r,dir,n,still=false)=>{for(let k=0;k<n;k++)quarterTick(r,dir,still)}
const choose=(r,id)=>engage(r,r.nodes.find(n=>n.id===id))

test('A ticket, a feather and a practice round cannot start a mill or an oven',()=>{
 for(const found of [0,1,2,3,4,5,6,7]){
   const r=walkState(8,found)
   r.quay=quay(8);r.quay.glow=2.5
   const cue=firstBreeze(r.quay)
   assert.ok(!cue.mill&&!cue.baker&&!cue.signal&&!cue.heat&&!cue.spin)
   assert.doesNotMatch(skyMemoryOf(0,0,0,false),/mill|bread|Nico/)
 }
})
for(const first of [1,2])for(const still of [false,true]){
 test('Real deliveries are local. First '+first+', reduced '+still,()=>{
   const r=walkState(8,6),q=r.quay=quay(8)
   choose(r,'plaza');step(r,-1,38,still);step(r,1,58,still)
   assert.equal(q.d.freed,true)
   assert.equal(firstBreeze(q).signal,0)
   for(const bit of [first,3-first]){
     const other=3-bit
     const before=q.d.windMask
     choose(r,'plaza')
     step(r,bit===1?-1:1,130,still)
     const held=firstBreeze(q)
     assert.equal(q.d.phase,'carry')
     releaseGift(r)
     const live=firstBreeze(q)
     assert.equal(q.d.windMask,before|bit)
     assert.equal(q.lastRecipient,bit)
     assert.equal(q.d.firstGift,first)
     if(!still){
       assert.equal(live.path,.5)
       assert.equal(live.spin,held.spin)
       assert.equal(live.signal,1)
       assert.equal(live.mill,!!(before&1))
       assert.equal(live.baker,!!(before&2))
       step(r,0,12)
       const midway=firstBreeze(q)
       assert.ok(bit===1?midway.path<.5:midway.path>.5)
       assert.equal(bit===1?midway.mill:midway.baker,false)
       step(r,0,14)
       const arrived=firstBreeze(q)
       assert.equal(arrived.path,bit===1?0:1)
       if(bit===1)assert.ok(arrived.spin>0&&arrived.spin<.01)
       if(bit===2)assert.ok(arrived.heat>0&&arrived.heat<.3)
     }else{
       assert.equal(live.signal,0)
       assert.equal(live.heat,bit===2||before===2?1:0)
     }
     const now=firstBreeze(q)
     assert.equal(bit===1?now.mill:now.baker,true)
     assert.equal(other===1?now.mill:now.baker,!!before)
     step(r,0,198,still)
     assert.equal(firstBreeze(q).signal,0)
     if(still)assert.equal(firstBreeze(q).spin,now.spin)
     assert.deepEqual(gifts(first,q.d.windMask),before?[first,bit]:[first])
     assert.equal(skyMemoryOf(0,first,q.d.windMask,false),memoryLine(first,q.d.windMask))
     const back=quay(8,{wind:q.d.windMask,firstGift:q.d.firstGift})
     assert.equal(firstBreeze(back).signal,0)
     assert.equal(firstBreeze(back).mill,now.mill)
     assert.equal(firstBreeze(back).baker,now.baker)
   }
   assert.equal(skyMemoryOf(0,first,3,true),memoryLine(first,3))
 })
}

test('The four stars remember only what happened on this route',()=>{
 assert.doesNotMatch(skyMemoryOf(0,0,0,false),/Nico|mill|bread/)
 assert.doesNotMatch(skyMemoryOf(0,1,1,false),/Nico/)
 assert.match(skyMemoryOf(0,1,1,true),/mill/)
 for(const aboard of [true,false])assert.doesNotMatch(skyMemoryOf(0,2,2,aboard),/mill/)
 for(let id=1;id<4;id++)assert.equal(skyMemoryOf(id,2,2,false),signatures[id].memory)
})

test('On a workshop revisit the invited bird points to the missing clue and never walks for us',()=>{
 for(let i=0;i<6;i++)for(const found of [3,5,6,7]){
   const r=walkState(i,found)
   Object.assign(r,{guide:true,cleared:true,assisted:false})
   const n=nearest(r)
   if(found===7)assert.equal(n.id,'jetty')
   else if(found===5)assert.equal(n.kind,'door')
   else assert.equal(n.bit,7-found)
   r.focus='plaza';assert.equal(nearest(r).id,'plaza')
   r.focus='';const {x,z}=r
   for(let j=0;j<2100;j++)walk(r,0,0,false)
   assert.deepEqual([r.x,r.z,r.found,r.auto],[x,z,found,null])
   if(found===5){r.near=n;interact(r);assert.equal(nearest(r).bit,2)}
 }
})
