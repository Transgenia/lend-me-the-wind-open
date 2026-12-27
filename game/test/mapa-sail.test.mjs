import {test} from 'node:test'
import {deckMotion} from '../src/viento/moves.js'
import assert from 'node:assert/strict'
import {sail,setCourse,sailStep,turnBack,finished,nearPort,harbors,gateWidth,reach,familiarSky,landingOrder,windowsDue} from '../src/viento/sailing.js'
import {walkState,landmarks} from '../src/viento/roam.js'
import {sideSolution} from '../src/viento/sides.js'
function step(f,n=1,dir=0,thrust=false,brake=false){for(let i=0;i<n;i++)sailStep(f,dir,thrust,brake)}
function* permutations(ids){
 if(!ids.length){yield [];return}
 for(const id of ids)for(const rest of permutations(ids.filter(n=>n!==id)))yield [id,...rest]
}
test('All 120 itineraries × 16 decisions can reach home. A kindness from each sibling opens the fold.',()=>{
 let n=0,lamp=0
 for(const order of permutations([0,1,2,3,4]))for(let mask=0;mask<16;mask++){
   const done=[],choices=[]
   let from=-1
   for(const next of order){
     const ports=harbors(from,done,choices)
     assert.ok(ports.some(p=>p.id===next))
     assert.ok(!ports.find(p=>p.id===6||p.id===from))
     assert.ok(ports.every(p=>p.done===done.includes(p.id)))
     done.push(next)
     if(next<4)choices[next]=mask>>next&1
     from=next
   }
   const ports=harbors(from,done,choices)
   assert.ok(finished(done)&&ports.some(p=>p.id===6))
   assert.equal(ports.some(p=>p.id===5),Boolean((mask&5)&&(mask&10)))
   if(ports.some(p=>p.id===5))lamp++
   n++
 }
 assert.equal(n,1920);assert.equal(lamp,1080)
})
test('Sailing past home preserves the lamp after a completed visit and a change of mind',()=>{
 const ids=harbors(1,[0,1,2,3,4,5],[0,0,0,0]).map(p=>p.id)
 assert.deepEqual(ids,[0,2,3,4,5,6])
})
for(let to=0;to<7;to++){
 test('Set sail by aligning the hull and follow all three lights to '+to,()=>{
   const f=sail(-1,[0,1,2,3,4],[1,1])
   const port=f.ports.find(p=>p.id===to)
   f.helm=port.x;step(f,146)
   assert.equal(nearPort(f),to);assert.equal(f.focus,to)
   assert.equal(setCourse(f),true)
   assert.equal(f.ports.length,1)
   for(const [k,mark] of f.marks.entries()){
     f.helm=mark.x
     for(let i=0;i<410&&f.gate===k;i++){
       if(f.trial?.ready&&!f.trial.passed)deckMotion(f,f.trial.move)
       step(f)
     }
     assert.equal(f.gate,k+1)
   }
   step(f,91)
   assert.equal(f.leg,'arrive');assert.equal(f.u,1)
   assert.deepEqual(f.events,to===5?['spark','fold','spark','under','spark','clear']:['spark','spark','spark','clear'])
 })
}
test('No drift into a destination, refusal between ports, missed beacon waits for steering',()=>{
 const f=sail(-1,[],[])
 step(f,610);assert.equal(f.leg,'choose')
 f.helm=.24;step(f,95)
 assert.equal(nearPort(f),-1);assert.equal(setCourse(f),false)
 step(f,90,-1);step(f,85)
 assert.equal(nearPort(f),0);assert.ok(setCourse(f))
 step(f,900);assert.equal(f.u,f.marks[0].u);assert.equal(f.waiting,true)
 step(f,900);assert.equal(f.gate,0);assert.equal(f.waiting,true)
 step(f,240,0,false,true);assert.equal(f.u,f.marks[0].u)
 turnBack(f);assert.equal(f.leg,'choose');assert.equal(f.ports.length,5);assert.equal(f.u,0)
})
test('Braking holds the crossing, Up is faster, and steering can change direction',()=>{
 const f=sail(-1,[],[]),g=sail(-1,[],[])
 assert.ok(setCourse(f)&&setCourse(g))
 step(f,60,0,true);step(g,60)
 assert.ok(f.u>g.u)
 const u=f.u
 step(f,90,0,false,true);assert.equal(f.u,u)
 step(f,32,-1);const x=f.x;step(f,32,1);assert.ok(f.x>x)
})
test('Calm sailing re-acquires each light even after dragging away',()=>{
 for(const to of [0,1,2,3,4,5,6]){
   const f=sail(-1,[0,1,2,3,4],[1,1],true)
   f.helm=f.ports.find(p=>p.id===to).x;step(f,140)
   assert.equal(setCourse(f),true);f.guide=true;f.helm=-1
   for(let j=0;j<1500;j++){
      if(f.trial?.ready)deckMotion(f,f.trial.move)
      step(f)
   }
   assert.equal(f.leg,'arrive')
   assert.equal(f.events.filter(s=>s==='bird').length,3)
 }
})
test('Ribbon rewards increase the real gate width and never make a close neighbour unreachable',()=>{
 let width=0
 for(let boost=0;boost<=20;boost++){
   const f=sail(-1,[0,1,2,3,4],[1,1],false,boost)
   assert.ok(gateWidth(f)>width);width=gateWidth(f)
   for(const p of f.all){
     f.x=p.x;assert.equal(nearPort(f),p.id);assert.ok(reach(f)<.2)
   }
 }
})
test('Every new planet has a visible way back, a bird, an outdoor game and an indoor game',()=>{
 for(const i of [8,0,1,2,3,4,7,5]){
   const r=walkState(i)
   assert.ok(r.nodes.some(n=>n.kind==='bird')&&r.nodes.some(n=>n.kind==='jetty'))
   for(const [j,zone] of ['globe','inside'].entries()){
      const games=landmarks(i,zone).filter(n=>n.kind==='side')
      assert.equal(games.length,1);assert.equal(games[0].slot,j)
      assert.ok(sideSolution(i,j).length>=3)
   }
 }
})

test('The mirrors are the fourth landing in all 1,920 full routes; the lamp cannot displace the fourth landing or postpone Home',()=>{
 let routes=0,folds=0
 for(const order of permutations([0,1,2,3,4]))for(let mask=0;mask<16;mask++){
   const done=[8],choices=[]
   for(const i of order){
     let from=done.at(-1)
     if(done.length===3){
       assert.equal(windowsDue(done,true),true)
       const due=sail(from,done,choices,false,0,true)
       assert.deepEqual(due.all.map(p=>p.id),[7])
       assert.equal(familiarSky(due,done),false)
       done.push(7);from=7
     }
     const ports=harbors(from,done,choices,true)
     assert.ok(ports.some(p=>p.id===i))
     assert.ok(!ports.some(p=>p.id===6||p.id===7))
     if(!done.includes(7))assert.ok(!ports.some(p=>p.id===5))
     done.push(i)
     if(i<4)choices[i]=(mask>>i)&1
   }
   assert.equal(done[3],7)
   const sea=harbors(done.at(-1),done,choices,true)
   assert.ok(sea.some(p=>p.id===6))
   const lit=Boolean((mask&5)&&(mask&10))
   assert.equal(sea.some(p=>p.id===5),lit)
   if(lit){
      folds++
      assert.ok(harbors(5,[...done,5],choices,true).some(p=>p.id===6))
   }
   assert.deepEqual(landingOrder([...done,6],true,false),done);routes++
 }
 assert.equal(routes,1920);assert.equal(folds,1080)
})
test('A detour adds a single glint, and a quick start never invents a rooftop visit',()=>{
 assert.deepEqual(landingOrder([8,4,3,7,5],true,false),[8,4,3,7,5,-1,-1,-1])
 assert.deepEqual(landingOrder([4,3,7],true,true),[4,3,7,-1,-1,-1])
 assert.deepEqual(landingOrder([0,2,5],false,false),[0,2,5,-1,-1,-1])
 const f=sail(7,[0,1,7],[],true,2,true)
 assert.equal(familiarSky(f,[0,1,7]),true)
 assert.deepEqual(f.all.map(p=>p.id),[7])
})
for(const id of [8,7])test('Sail back to '+id+' with three lights, preserving position, chart and story when turning back',()=>{
 const done=[8,4,2,7],f=sail(7,done,[0,1,1],false,4,true)
 const original=f.all
 assert.ok(familiarSky(f,done))
 assert.deepEqual(f.all.map(p=>p.id),[8,7])
 assert.equal(familiarSky(f,done),false)
 f.helm=f.all.find(p=>p.id===id).x;step(f,158)
 assert.equal(nearPort(f),id);assert.ok(setCourse(f))
 assert.equal(familiarSky(f,done,false),false)
 turnBack(f);assert.ok(familiarSky(f,done,false))
 assert.equal(f.all,original);assert.equal(f.ports,original)
 assert.ok(familiarSky(f,done));assert.ok(setCourse(f))
 for(const [j,m] of f.marks.entries()){
   f.helm=m.x
   for(let n=0;n<400&&f.gate===j;n++)step(f)
   assert.equal(f.gate,j+1)
 }
 step(f,101);assert.equal(f.leg,'arrive')
 assert.equal(f.to,id);assert.deepEqual(done,[8,4,2,7])
})

import {streetDistance,ribbonCatch} from '../src/course.js'
test('Every ribbon helps on the open sky and the original crossings, even after the last street',()=>{
  for(let n=0;n<18;n++){
     const a=gateWidth({boost:n}),b=gateWidth({boost:n,calm:true})
     assert.ok(a<gateWidth({boost:n+1}));assert.ok(b<gateWidth({boost:n+1,calm:true}))
     assert.ok(a<=b&&b<=.32)
  }
  for(const phase of ['crossing','homebound'])for(const found of [0,258]){
     const sign=phase==='crossing'?-1:1
     const s={phase,found,gates:0,ribbonCount:0,boatZ:sign*.56}
     assert.equal(streetDistance(s),found?.18:.29);assert.equal(ribbonCatch(s),false)
     let prev=streetDistance(s)
     for(let n=1;n<=16;n++){
        s.ribbonCount=n;const now=streetDistance(s);assert.ok(now<prev)
        s.boatZ=sign*(now+prev)*.5;assert.equal(ribbonCatch(s),true)
        s.boatZ=sign*(now-.001);assert.equal(ribbonCatch(s),false)
        s.boatZ=-sign*.8;assert.equal(ribbonCatch(s),false)
        prev=now
     }
     s.gates=3;assert.equal(ribbonCatch(s),false)
  }
})
