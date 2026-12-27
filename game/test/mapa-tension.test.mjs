import test from 'node:test'
import assert from 'node:assert/strict'
import * as m from '../src/viento/tide.js'
const ticks=(s,n)=>{for(let k=0;k<n;k++)m.simulate(s,0)}
function line(i,calm){
 const s=m.fresh(0,calm)
 s.phase=i;s.x=m.ribbons[i][0];s.y=i?m.ribbons[i-1][1]:.88
 return s
}
for(const calm of [false,true]){
 test('Invalid releases never score at the center of any hoop · '+(calm?'calm':'normal'),()=>{
   for(let i=0;i<3;i++)for(const q of [.46,0,.549999,.930001,.99,1]){
     const s=line(i,calm),y=s.y;m.press(s);s.charge=q;m.release(s);ticks(s,180)
     assert.equal(s.phase,i,'invalid '+q+' advanced hoop '+i)
     assert.equal(s.done,false);assert.equal(s.tries,1);assert.equal(s.y,y)
     assert.equal(s.flight,false)
     assert.ok(!s.events.includes('spark')&&!s.events.includes('clear'))
   }
 })
 test('Both edges of the orange zone count once · '+calm,()=>{
   for(let i=0;i<3;i++)for(const q of [.55,.64,.8,.93]){
     const s=line(i,calm);m.press(s);s.charge=q;m.release(s);ticks(s,110)
     assert.equal(s.phase,i+1);assert.equal(s.done,i===2)
   }
 })
 test('A full hold can overshoot and cannot be re-armed while airborne · '+calm,()=>{
   const s=line(0,calm)
   m.press(s);ticks(s,calm?154:78);assert.ok(s.charge>.93)
   m.release(s);m.press(s);assert.equal(s.held,false)
   ticks(s,17);assert.equal(s.phase,0);assert.ok(s.y>.88)
   ticks(s,140);assert.equal(s.tries,1);assert.equal(s.y,.88)
   s.x=m.ribbons[0][0];m.press(s);ticks(s,calm?118:58);m.release(s);ticks(s,57);assert.equal(s.phase,1)
 })
}
test('A valid release away from the hoop still misses, cancelling never fires',()=>{
 const s=m.fresh(0);m.press(s);ticks(s,58);m.release(s);ticks(s,140)
 assert.equal(s.phase,0);assert.equal(s.tries,1);m.press(s);ticks(s,58);m.cancel(s);m.release(s)
 assert.equal(s.flight,false);assert.equal(s.tries,1)
})
