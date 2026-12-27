import assert from 'node:assert/strict'
import test from 'node:test'
import * as routes from '../src/viento/sailing.js'
test('Tepic to the roof is a solo crossing with a single destination and the regular helm',()=>{
 const f=routes.firstLeg(false)
 assert.ok(f.solo);assert.equal(f.from,-1);assert.equal(routes.nearPort(f),8)
 assert.ok(routes.setCourse(f));assert.equal(f.marks.length,3)
 routes.turnBack(f);assert.equal(f.leg,'choose');assert.deepEqual(f.ports.map(p=>p.id),[8])
})
test('After Kites and Bells the actual origin stays behind the boat and the other three worlds are still visible',()=>{
 const f=routes.sail(1,[8,0,1],[0,0],false,0,true)
 assert.equal(f.from,1);assert.equal(f.midpoint,true)
 assert.deepEqual(f.ports.filter(p=>p.later).map(p=>p.id).sort(),[2,3,4])
 for(const p of f.ports.filter(p=>p.later)){f.x=p.x;assert.equal(routes.nearPort(f),-1);assert.equal(routes.setCourse(f),false)}
 f.x=0;assert.ok(routes.setCourse(f));assert.equal(f.to,7);assert.equal(f.ports.length,1)
 routes.turnBack(f);assert.equal(f.ports.length,4)
})
test('All possible starting pairs show the three correct islands and reopen them after the mirrors',()=>{
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   if(i===j)continue
   const done=[8,i,j],f=routes.sail(j,done,[],false,0,true)
   assert.equal(f.all.length,1)
   assert.equal(f.ports.length,4)
   const later=f.ports.filter(p=>p.later).map(p=>p.id)
   assert.equal(later.length,3);assert.ok(later.every(id=>id!==i&&id!==j))
   const after=routes.sail(7,done.concat(7),[],false,0,true)
   assert.ok(!after.midpoint);assert.ok(later.every(id=>after.all.some(p=>p.id===id&&!p.done)))
 }
})
