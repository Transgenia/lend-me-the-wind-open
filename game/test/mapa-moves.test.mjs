import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walkState,walk,jump} from '../src/viento/roam.js'
import {ribbonMotion,ribbonStep,deckMotion} from '../src/viento/moves.js'
import {sail,sailStep,setCourse,turnBack} from '../src/viento/sailing.js'
import {sides} from '../src/viento/sides.js'
import {sole,pelvisHeight,forwardKnee,thigh,shin} from '../src/stance.js'
const edges=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

test('The knee reaches forward over the foot without stretching either bone',()=>{
  for(let k=0;k<=60;k++)for(let j=-10;j<=10;j++){
    const bend=k/60,stride=j/10
    const x=-.122*bend+.011*stride
    const legs=[-1,1].map(side=>({side,foot:{position:sole(side,bend,side*stride)}}))
    const y=pelvisHeight(x,.47-.199*bend+.009+.024*Math.abs(stride),legs)
    for(const {side,foot} of legs){
      const hip={x,y,z:side*.079}
      const ankle=foot.position,knee=forwardKnee(hip,ankle,side,bend)
      assert.ok(Math.abs(edges(hip,knee)-thigh)<1e-7)
      assert.ok(Math.abs(edges(knee,ankle)-shin)<1e-7)
      assert.ok(knee.y>ankle.y)
      if(!j){
        assert.deepEqual(ankle,sole(side,0,0))
        if(bend>.8)assert.ok(knee.x>ankle.x+.024&&hip.x<ankle.x-.08)
      }
    }
  }
})
test('A short crouch reverses smoothly and returns to rest without going below the floor',()=>{
  const r=walkState(7)
  for(let k=0;k<200;k++){
     r.lowered=k<5||k>=10&&k<17||k>=28&&k<120
     const prev=r.duck
     walk(r,0,0)
     assert.ok(r.duck>=0&&r.duck<=1&&Math.abs(r.duck-prev)<.12)
     if(k===1)assert.ok(r.duck>0&&r.duck<.16)
  }
  assert.ok(r.duck<.0001)
})
for(const [id,pair] of sides.entries()){
 if(pair.length<2)continue
 test('Both ribbon openers require physical contact in world '+id,()=>{
   assert.deepEqual(pair.map((_,j)=>ribbonMotion(id,j).move).sort(),['duck','jump'])
   for(const slot of [0,1])for(const calm of [false,true]){
     const r=walkState(id)
     r.trial=ribbonMotion(id,slot)
     const tick=(steps)=>{
       const events=[]
       for(let i=0;i<steps;i++){
         walk(r,0,0,calm)
         const event=ribbonStep(r,calm)
         if(event)events.push(event)
         if(event==='open')break
       }
       return events
     }
     assert.deepEqual(tick(165),[])
     const leap=r.trial.move==='jump'
     if(leap)r.lowered=true
     else jump(r)
     assert.deepEqual(tick(90),[])
     r.lowered=false;tick(39);assert.ok(r.trial.ready&&!r.trial.passed)
     if(leap)jump(r)
     else r.lowered=true
     const actions=tick(125)
     assert.deepEqual(actions,[leap?'silk':'under','open'])
     assert.equal(r.found,0)
     assert.equal(r.tokens||0,0)
   }
 })
}
for(const calm of [true,false])test('The fold waits for a jump and a sustained crouch, including when guided, calm='+calm,()=>{
 const f=sail(7,[8,0,1,7],[1,1],calm,20,true)
 const drive=(n,aim=true)=>{
   for(let j=0;j<n;j++){
      if(aim&&f.leg==='cross'&&f.marks[f.gate])f.helm=f.marks[f.gate].x
      sailStep(f,0,true,false)
   }
 }
 f.x=f.ports.find(p=>p.id===5).x
 assert.ok(setCourse(f));f.guide=true
 drive(900)
 assert.equal(f.gate,1);assert.ok(f.trial.ready)
 assert.equal(f.trial.move,'jump')
 deckMotion(f,'duck');drive(80);assert.equal(f.gate,1)
 deckMotion(f,'duck',false);drive(24)
 deckMotion(f,'jump');drive(13)
 assert.ok(f.air>.5&&f.trial.passed&&f.gate===1)
 drive(860)
 assert.equal(f.gate,2);assert.equal(f.trial.move,'duck')
 deckMotion(f,'jump');drive(80);assert.equal(f.gate,2)
 deckMotion(f,'duck');drive(4);deckMotion(f,'duck',false);drive(70);assert.equal(f.gate,2)
 deckMotion(f,'duck');drive(80)
 assert.equal(f.leg,'arrive')
 assert.deepEqual(f.events,['bird','fold','bird','under','bird','clear'])
})
test('Turning back clears both maneuvers, but the choices still allow a retry',()=>{
 const f=sail(7,[8,0,1,7],[1,1],true,0,true)
 f.x=f.ports.find(p=>p.id===5).x;assert.ok(setCourse(f))
 for(let k=0;k<600;k++)sailStep(f,0,false,false)
 deckMotion(f,'jump')
 for(let k=0;k<15;k++)sailStep(f,0,false,false)
 assert.ok(f.trial.passed&&f.air>0)
 turnBack(f)
 assert.equal(f.trial,null);assert.equal(f.air,0);assert.equal(f.duck,0);assert.equal(f.gate,0)
 assert.ok(f.all.some(p=>p.id===5))
})


import {scoutOverWater} from '../src/viento/bird-flight.js'
test('The hummingbird points back to a lamp without crossing the children at the helm',()=>{
  const f={guide:true,marks:[{x:0,u:.63}],leg:'cross',gate:0,u:.63}
  for(let j=-9;j<10;j++)for(const t of [0,.42,3.7,8]){
     f.x=f.marks[0].x=j*.1
     const guide=scoutOverWater(f,t),hull=.5+.36*f.x
     assert.ok(guide.x>.067&&guide.x<.933)
     assert.ok(Math.abs(guide.x-hull)>.19)
     assert.equal(Math.sign(hull-guide.x),guide.dir)
  }
  f.guide=false;assert.equal(scoutOverWater(f,0),null)
  f.guide=true;f.leg='choose';assert.equal(scoutOverWater(f,1),null)
})
