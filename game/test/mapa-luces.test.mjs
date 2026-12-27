import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foldSky,plainBoat,skyMemory,browseStars} from '../src/sky-log.js'
import {leapPose,tuck,sole,pelvisHeight,forwardKnee,thigh,shin} from '../src/stance.js'
import {walkState,jump,walk} from '../src/viento/roam.js'
import {blocking} from '../src/viento/mooring.js'
import {landfall,invitation} from '../src/viento/landfalls/timing.js'
import {collectedSky,signatureOf,signatures} from '../src/viento/pencilled-sky.js'
import {actions,useKeepsake,stepTool,openRoute,requestStep} from '../src/viento/keepsake-actions.js'
import {keepsakes} from '../src/viento/keepsakes.js'

const edge=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const perimeter=({points,links})=>links.reduce((d,[a,b])=>d+edge(points[a],points[b]),0)
function* orders(ids){
 if(!ids.length){yield [];return}
 for(const n of ids)for(const others of orders(ids.filter(a=>a!==n)))yield [n,...others]
}
test('Each return adds a light to a real fold, without altering the original silhouette or order',()=>{
 let runs=0
 for(const order of orders([0,1,2,3,4]))for(const quick of [true,false])for(const hidden of [true,false]){
   const route=[...quick?[]:[8],...order.slice(0,2),7,...order.slice(2),...hidden?[5]:[]]
   const log=foldSky([...route,route[1],6])
   assert.equal(log.points.length,route.length+1)
   assert.equal(log.depth.length,log.points.length)
   assert.deepEqual(log.stops.map(x=>x.id),[...route,6])
   assert.equal(log.stops.at(-1).index,4)
   assert.equal(new Set(log.stops.map(n=>n.index)).size,log.stops.length)
   assert.ok(Math.abs(perimeter(log)-perimeter(plainBoat))<1e-10)
   assert.ok(log.stops.every(n=>n.label&&n.fact.length>30))
   assert.ok(log.links.every(([a,b])=>log.points[a]&&log.points[b]&&a!==b))
   const s={logSky:log,phase:'sky',constellation:false}
   assert.equal(browseStars(s,1),false);s.constellation=true
   for(const id of [...route,6]){browseStars(s,1);assert.equal(skyMemory(s).id,id)}
   browseStars(s,1);assert.equal(skyMemory(s).id,route[0])
   assert.equal(collectedSky(route),15);runs++
 }
 assert.equal(runs,480);assert.equal(foldSky(undefined),null)
})
test('No duplicate memento points or story spoilers before the first stop',()=>{
 assert.equal(collectedSky([]),0)
 assert.deepEqual(signatures.map(x=>x.name),['Sol','Luna','Terra','Astra'])
 assert.deepEqual([...new Set(signatureOf.filter(x=>x>=0))].sort(),[0,1,2,3])
 for(const shape of signatures)assert.ok(shape.path.every(p=>p.every(Number.isFinite)))
})
test('Three real lights trigger each welcome just once. Missing the last light never starts the effect',()=>{
 for(let i=0;i<=8;i++){
    const s={leg:'cross',gate:2,to:i,u:.935},played=[]
    const advance=()=>landfall(s,1/60,k=>played.push(k))
    for(let n=0;n<360;n++)advance()
    assert.equal(s.finalBeat,0);assert.deepEqual(played,[])
    if(i!==4)assert.equal(invitation(s,9).q,0)
    s.gate=3
    for(let n=0;n<180;n++)advance()
    assert.equal(s.finalBeat,1)
    if(i===1)assert.deepEqual(played,['far0','far2','far1','far2'])
    s.leg='choose';advance();assert.equal(s.approach,0);assert.equal(invitation(s,2),null)
 }
})
test('Nico and Lía retain their own side of the sail through the whole invitation and hand-off',()=>{
 for(let step=0;step<=500;step++){
   const u=step/500,pose=blocking('board',u,true)
   assert.ok(pose.nico.x-pose.lia.x>.87)
   assert.ok(Math.cos(pose.nico.angle)<0&&Math.cos(pose.lia.angle)>0)
   assert.ok(pose.nico.seated<=pose.lia.seated)
   assert.equal(pose.outer,0)
 }
 for(const who of ['lia','nico']){
    const prior=blocking('wait',1,true)[who],next=blocking('board',0,true)[who]
    for(const k of ['x','z','seated','angle','lift'])assert.equal(prior[k],next[k])
 }
})
test('Knees bend before takeoff, ankles separate in flight, feet land and the pelvis absorbs the impact',()=>{
 const r=walkState(7);jump(r)
 let coil=0,catching=0,land=0,different=0
 for(let j=0;j<85;j++){
    walk(r,0,0)
    for(let child=0;child<2;child++){
      const arc=leapPose(r,child===0,child===1)
      if(!arc)continue
      if(!r.air)coil=Math.max(coil,arc.load)
      catching=Math.max(catching,arc.crest);land=Math.max(land,arc.landing)
      const feet=[-1,1].map(side=>{
         const position=sole(side,arc.bend,0)
         tuck(position,side,arc)
         return {side,foot:{position}}
      })
      if(arc.crest>.9)different=Math.max(different,Math.abs(feet[0].foot.position.y-feet[1].foot.position.y))
      const x=-.122*arc.bend+.013*arc.swing,y=pelvisHeight(x,.47-.199*arc.bend,feet)
      for(const {foot,side} of feet){
         const hip={x,y,z:side*.079},knee=forwardKnee(hip,foot.position,side,arc.bend)
         assert.ok(knee.x>hip.x-.015)
         assert.ok(Math.abs(distance(knee,hip)-thigh)<.0001&&Math.abs(distance(foot.position,knee)-shin)<.0001)
         assert.ok(foot.position.y>=.06)
      }
    }
 }
 assert.ok(coil>.89&&catching>.98&&land>.98&&different>.055)
 assert.equal(r.leap,null);assert.equal(r.air,0)
})
test('Only director mode requests walking. Each discovery has an action, feedback and a persistent bit',()=>{
 let n=0
 for(const [i,items] of actions.entries()){
    assert.equal(items.length,keepsakes[i].length)
    if(!items.length)continue
    const r=walkState(i);r.assisted=false
    const goal=r.nodes.find(n=>n.kind==='find')
    requestStep(r,goal);assert.equal(r.auto,null)
    openRoute(r,goal);assert.equal(r.auto,null)
    assert.equal(r.focus,goal.id)
    r.assisted=true;openRoute(r,goal);assert.equal(r.auto,goal)
    for(const [j,[verb,result,sound]] of items.entries()){
       assert.ok(verb&&verb!=='Read'&&result&&sound)
       const node={...goal,bit:1<<j}
       assert.equal(useKeepsake(r,node),true)
       assert.equal(useKeepsake(r,node),false)
       assert.equal(r.effect.bit,1<<j)
       stepTool(r,4.1)
       assert.equal(r.effect,null);n++
    }
    assert.equal(r.found,7)
 }
 assert.equal(n,24)
})
