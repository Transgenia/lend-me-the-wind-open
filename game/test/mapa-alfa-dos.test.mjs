import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {createSim,step} from '../src/sim.js'
import {patioJump,patioStep} from '../src/patio.js'
import {patioPose} from '../src/patio-pose.js'
import {walkState,walk,interact,count,nearest} from '../src/viento/roam.js'
import {quay,engage,releaseGift,quarterTick,readyBoat} from '../src/viento/quarter.js'
import {breadCue,sillCue} from '../src/viento/home-cues.js'
import {paperNeighbour} from '../src/viento/residents-paper.js'
import {twoWindows} from '../src/viento/twowindows.js'
import {deckLife} from '../src/deck-life.js'
import {createIdleClock} from '../src/idle-clock.js'
import {flightVisits} from '../src/viento/visits/rhythm.js'

// Apply the same fixed-step input order as the courtyard's update().
function frame(s,move=0,grip=false,duck=false){
  const defer=patioStep(s,duck,grip,1/60)
  step(s,{move,grip:grip&&!defer})
  if(s.phase!=='walk')s.patio=null
}
function approach(n=96){
  const s=createSim()
  for(let i=0;i<n;i++)frame(s,1)
  return s
}

test('Jumping and crouching move both children without changing any simulation field',()=>{
  const s=createSim(),baseline=createSim()
  for(let round=0;round<3;round++){
    assert.ok(patioJump(s))
    for(let i=0;i<150;i++){
      frame(s,0,false,i>=80&&i<110)
      step(baseline,{})
      const pose=patioPose(s)
      if(i===28){
        assert.ok(pose.lia.lift>.8&&pose.nico.lift>.7)
        assert.equal(patioJump(s),false)
      }
      if(i===106){
        assert.ok(pose.lia.bend>.95&&pose.nico.bend>.95)
        assert.equal(patioJump(s),false)
      }
      const {patio,...sim}=s
      assert.deepEqual(sim,baseline)
    }
    assert.equal(patioPose(s),null)
  }
})

test('Reaching the bow during an old press and releasing in midair never arm a later grab',()=>{
  const s=approach(95)
  assert.equal(s.near,false)
  assert.ok(patioJump(s))
  for(let i=0;i<86;i++)frame(s,1,true)
  assert.ok(s.near)
  assert.equal(s.grabs,0)
  frame(s)
  assert.ok(patioJump(s))
  for(let i=0;i<90;i++)frame(s,0,i>=20&&i<39)
  assert.equal(s.grabs,0)
  assert.equal(s.phase,'walk')
  for(let i=0;i<26;i++)frame(s,0,false,true)
  assert.ok(s.patio.duck>.97)
  frame(s,0,true,true)
  assert.equal(s.phase,'hold')
  assert.equal(s.grabs,1)
})

test('Holding through a jump takes the bow exactly once on landing and keeps the turn threshold',()=>{
  for(const turns of [51,52]){
    const s=approach()
    assert.ok(s.near&&patioJump(s))
    for(let i=0;i<30;i++)frame(s)
    while(s.phase==='walk'&&s.tick<190){
      frame(s,0,true)
      if(s.patio?.air>0)assert.equal(s.grabs,0)
    }
    assert.equal(s.phase,'hold')
    assert.equal(s.patio,null)
    for(let i=0;i<turns;i++){
      assert.equal(patioJump(s),false)
      frame(s,1,true,true)
      assert.equal(s.phase,'hold')
    }
    assert.equal(s.grabs,1)
    assert.equal(s.travel,0)
    frame(s)
    assert.equal(s.phase,turns===51?'return':'sail')
    assert.equal(s.launches,Number(turns===52))
  }
})

const street=(i,found=3,legacy={})=>Object.assign(walkState(i,found),{quay:quay(i,legacy)})
const use=(r,id)=>engage(r,r.nodes.find(n=>n.id===id))
const advance=(r,move,n)=>{for(let j=0;j<n;j++)quarterTick(r,move)}

test('The cat is in walking range before and after either gift and never counts as a keepsake',()=>{
  for(const [firstGift,wind] of [[0,0],[1,1],[2,2],[1,3],[2,3]]){
    for(const found of [0,1,2,3,4,5,6,7])for(const calm of [false,true]){
      const r=street(8,found,{firstGift,wind})
      assert.equal(r.near,null)
      for(let i=0;i<40&&r.near?.kind!=='cat';i++)walk(r,1,0,calm)
      assert.equal(r.near?.id,'tabby')
      assert.equal(r.near.bit,0)
      const before=structuredClone(r.quay),goal=nearest(r).id,total=count(r)
      for(let j=0;j<2;j++){
        assert.equal(interact(r),'cat')
        assert.equal(count(r),total)
        assert.equal(r.found,found)
        assert.equal(nearest(r).id,goal)
        assert.equal(readyBoat(r),!!wind)
        assert.deepEqual(r.quay,before)
      }
    }
  }
  for(const i of [0,1,2,3,4,5,7])assert.ok(!walkState(i).nodes.some(n=>n.kind==='cat'))
})

test('Only the bank of the mirror just aligned receives the greeting, in either order',()=>{
  for(const first of [-1,1]){
    const r=street(7)
    use(r,'plaza')
    for(const sign of [first,-first]){
      use(r,sign<0?'westMirror':'eastMirror')
      advance(r,sign,54)
      for(let i=0;i<50&&r.quay.active;i++)quarterTick(r,0)
      assert.equal(r.quay.d.phase,'windows')
      assert.ok(r.quay.d.lensMask&(sign<0?1:2))
      advance(r,0,57)
      const before=structuredClone(r.quay)
      assert.ok(sillCue(r,5,0,sign*2.5).wave>.95)
      assert.ok(sillCue(r,5,0,-sign*2.5).wave<.01)
      assert.deepEqual(r.quay,before)
    }
  }
})

test('The baker responds only to a delivered gust, with either delivery order',()=>{
  for(const first of [1,2]){
    const r=street(8)
    use(r,'plaza');advance(r,-1,38);advance(r,1,58)
    for(const bit of [first,3-first]){
      use(r,'plaza');advance(r,bit===1?-1:1,130)
      assert.ok(breadCue(r,0).thanks<1e-10)
      releaseGift(r);advance(r,0,24)
      assert.ok(breadCue(r,0).thanks<1e-10)
      advance(r,0,75)
      const before=structuredClone(r.quay)
      const cue=breadCue(r,3)
      assert.equal(cue.thanks>.99,bit===2)
      assert.equal(cue.heat,Number(!!(r.quay.d.windMask&2)))
      assert.deepEqual(r.quay,before)
      advance(r,0,120)
    }
  }
})

// Capture geometry and texture requests only. No browser, renderer or GPU.
function paper(){
  const ops=[],images=[]
  const gradient=()=>({addColorStop(){}})
  const c={ops,images,globalAlpha:1,createRadialGradient:gradient,createLinearGradient:gradient,
    drawImage(image){images.push(image.src)}}
  for(const op of ['arc','beginPath','bezierCurveTo','clip','closePath','ellipse','fill','fillRect',
    'fillText','lineTo','moveTo','quadraticCurveTo','restore','rotate','save','scale','stroke',
    'setLineDash','strokeRect','translate'])c[op]=(...args)=>ops.push([op,...args])
  return c
}

test('The final paper window adds the same cat for each wind choice, without changing the route',()=>{
  let expected
  for(const [first,wind] of [[0,0],[1,1],[2,2],[1,3],[2,3]])for(const lamp of [false,true]){
    const route=Object.freeze(lamp?[8,1,0,7,2,4,5,3]:[8,1,0,7,2,4,3])
    const draw=met=>{
      const c=paper()
      twoWindows(c,8.2,lamp,first,wind,route,null,met)
      return c.ops
    }
    const before=draw(false),after=draw(true)
    const start=before.findIndex((op,i)=>JSON.stringify(op)!==JSON.stringify(after[i]))
    const extra=after.length-before.length
    assert.ok(start>=0&&extra>0)
    const cat=after.splice(start,extra)
    assert.deepEqual(after,before)
    expected??=cat
    assert.deepEqual(cat,expected)
  }
})

test('Both editions place the original GEN on the bakery and west mirror and animate the residents',async t=>{
  const asset=new URL('../src/viento/GEN-minima.svg',import.meta.url)
  const original=readFileSync(asset,'utf8')
  const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(original)
  // Mirror the bundler's raw SVG import, leaving every game module intact.
  const hooks=registerHooks({load(path,context,next){
    return path===asset.href+'?raw'?
      {format:'module',source:'export default '+JSON.stringify(original),shortCircuit:true}:next(path,context)
  }})
  t.after(()=>hooks.deregister())
  const globals=['window','document','Image'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)])
  t.after(()=>{
    for(const [key,descriptor] of globals){
      if(descriptor)Object.defineProperty(globalThis,key,descriptor)
      else delete globalThis[key]
    }
  })
  globalThis.window={innerWidth:390}
  globalThis.document={createElement(){const c=paper();return {getContext:()=>c}}}
  globalThis.Image=class {naturalWidth=120}
  const {paperStreets}=await import('../src/viento/paper-streets.js')
  const {fixtures}=await import('../src/viento/quay-art.js')
  const {group,T}=await import('../src/viento/craft.js')
  const {neighbour}=await import('../src/neighbours.js')
  const empty=()=>{}
  const point=(parent,i,x,z)=>group(parent,x,0,z)
  for(const [i,id] of [[8,'baker'],[7,'westMirror']]){
    const r=street(i),target=r.nodes.find(n=>n.id===id),before=structuredClone(r.quay)
    const globe=new T.Group(),updates=[],tiles=[]
    fixtures(globe,i,point,updates)
    globe.traverseVisible(obj=>{if(obj.name==='GEN tile')tiles.push(obj)})
    assert.equal(tiles.length,1)
    assert.equal(tiles[0].parent.position.x,target.x)
    assert.deepEqual(tiles[0].material.map.image.getContext('2d').images,[url])
    const c=paper(),marks=[]
    const streetArt=paperStreets(c,{poly:empty,stroke:empty,ellipse:empty,radial:empty,ring:empty,call:empty})
    streetArt(i,(x,z,h,size,draw)=>{
      const n=c.images.length
      draw()
      if(c.images.length>n)marks.push([x,z])
    },1,empty,r)
    assert.deepEqual(marks,[[target.x,target.z]])
    assert.deepEqual(c.images,[url])
    if(i===8){
      const head=globe.getObjectByName('Baker nod')
      const bakerFrame=time=>{
        for(const update of updates)update(r,time)
        const art=[]
        streetArt(i,(x,z,h,size,draw)=>{
          const start=c.ops.length
          draw()
          if(x>target.x)art.push(...c.ops.slice(start).filter(([key])=>key==='ellipse'))
        },time,empty,r)
        return [head.rotation.x,art]
      }
      const a=bakerFrame(0),b=bakerFrame(1)
      assert.notEqual(a[0],b[0]);assert.notDeepEqual(a[1],b[1])
    }
    for(const slot of [0,1,2]){
      const parent=new T.Group(),animate=neighbour(parent,i===7,[0,0,0,0,.34],slot)
      const x=slot===0?2.5:-2.5
      const at=time=>{
        const cue=sillCue(r,time,slot,x),ctx=paper()
        paperNeighbour(ctx,r,time,slot,x)
        animate({x:r.x-x,t:cue.t,wind:.11,sill:cue},0)
        parent.updateMatrixWorld()
        const body=[]
        parent.traverseVisible(child=>body.push(...child.matrixWorld.toArray()))
        assert.ok(body.every(Number.isFinite))
        return [ctx.ops,body]
      }
      const a=at(0),b=at(.73)
      assert.notDeepEqual(a[0],b[0]);assert.notDeepEqual(a[1],b[1])
    }
    assert.deepEqual(r.quay,before)
  }
})

test('Changing skies and steering reset idle time without restarting seat or visitor sequences',()=>{
  const idle=createIdleClock(61),seats=deckLife(74),visits=flightVisits(44)
  const boat={leg:'choose',medium:'water',solo:false,u:0,steer:.72}
  const pass={air:[],water:[],stars:[]},poses={lia:[],nico:[]},pairs=[]
  let now=0,lastSeat='',lastVisitor='',lastIdle=-1
  const frame=()=>{
    boat.idle=idle.sample(now,boat,8,boat.medium)
    const seat=seats(.05,boat,idle.dueIn(now)),visitor=visits(.05,boat)
    assert.ok(!seat||!boat.idle)
    if(boat.idle&&lastIdle!==boat.idle.eventId){
      lastIdle=boat.idle.eventId
      pairs.push([boat.idle.lia,boat.idle.nico])
    }
    const actor=seat?.lia?'lia':'nico',action=seat?.[actor]
    const key=action?actor+action.index:''
    if(key&&key!==lastSeat)poses[actor].push(action.index)
    lastSeat=key
    if(visitor)assert.equal(visitor.medium,boat.medium)
    const current=visitor?visitor.medium+visitor.index:''
    if(current&&current!==lastVisitor)pass[visitor.medium].push(visitor.index)
    lastVisitor=current
    now+=50
  }
  for(let k=0;k<15;k++){
    boat.medium=['air','water','stars'][k%3]
    for(let j=0;j<430;j++){
      if(j%200===0){idle.wake();boat.steer*=-1}
      frame()
    }
  }
  assert.equal(pairs.length,0)
  for(const indexes of Object.values(poses))assert.equal(new Set(indexes.slice(0,32)).size,32)
  for(const indexes of Object.values(pass))assert.equal(new Set(indexes.slice(0,5)).size,5)
  idle.wake()
  for(let k=0;k<=600;k++)frame()
  assert.equal(pairs.length,0)
  frame()
  assert.equal(pairs.length,1)
  for(let k=0;k<5500&&pairs.length<24;k++)frame()
  assert.equal(pairs.length,24)
  assert.ok(pairs.every(([lia,nico])=>lia!==nico))
  for(const side of [0,1])assert.equal(new Set(pairs.map(pair=>pair[side])).size,24)
})
