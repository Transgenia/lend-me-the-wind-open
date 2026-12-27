import test from 'node:test'
import assert from 'node:assert/strict'
import {graphicsOptions,pixelController,wantsWebGPU,boundedGPU,economical} from '../src/graphics.js'
const query=q=>new URLSearchParams(q)
const desktop=(q='')=>graphicsOptions(query(q),1920,false)
const take=(p,n,ms)=>Array.from({length:n},()=>p.sample(ms/1000)).filter(Boolean).length

test('No flags needed for WebGPU. Honor the illustrated and GL paths everywhere',()=>{
  for(const q of ['','gpu=on','utm_source=portada','quality=light']){
    assert.equal(wantsWebGPU(query(q),true,{}),true)
    assert.equal(wantsWebGPU(query(q),false,{}),false)
    assert.equal(wantsWebGPU(query(q),true,null),false)
  }
  for(const q of ['gpu=off','view=webgl','view=paper','gpu=on&view=paper','view=webgl&gpu=on']){
    assert.equal(wantsWebGPU(query(q),true,{}),false)
  }
})

test('Default desktop starts at 1080p with the same settings across manufacturers',()=>{
  const p=pixelController(desktop())
  assert.equal(p.resize(1920,1080,1),1)
  assert.equal(p.resize(2560,1440,1),1)
  assert.equal(p.resize(3840,2160,1),2/3)
  assert.equal(p.resize(1920,1080,2),4/3)
  assert.equal(graphicsOptions(query(''),390,true).compact,true)
  assert.equal(graphicsOptions(query('quality=native'),390,true).compact,false)
  assert.equal(desktop('quality=something').quality,'auto')
})

test('The native setting preserves a 4K drawing buffer and light keeps a bounded fallback',()=>{
  const p=pixelController(desktop('quality=native'))
  assert.equal(p.resize(3840,2160,1),1)
  assert.equal(take(p,800,60),0)
  assert.equal(p.resize(3840,2160,2),1)
  const small=pixelController(desktop('quality=light'))
  assert.ok(small.resize(1920,1080,1)**2*1920*1080<875001)
  assert.equal(take(small,800,12),0)
})

test('Initial loading, stalls and a single stutter leave the drawing scale intact',()=>{
  const p=pixelController(desktop())
  p.resize(1920,1080,1)
  assert.equal(take(p,90,51),0)
  assert.equal(take(p,70,52),0)
  assert.equal(take(p,50,400),0)
  assert.equal(take(p,300,16),0)
  assert.equal(p.resize(1920,1080,1),1)
})

test('Persistent pressure reduces scale in steps. Recovery takes longer and a resize clears old samples',()=>{
  const p=pixelController(desktop())
  const ratio=()=>p.resize(1920,1080,1)
  assert.equal(ratio(),1)
  assert.equal(take(p,180,55),1)
  assert.equal(ratio(),.9)
  assert.equal(take(p,339,16),0)
  assert.equal(take(p,1,16),1)
  assert.equal(ratio(),1)
  take(p,1500,50)
  assert.equal(ratio(),.7)
  assert.equal(p.resize(1280,720,1),1)
})

test('A stalled initialization cannot paint over the fallback',async()=>{
  let resolve,disposed=0
  const device=new Promise(r=>{resolve=r})
  await assert.rejects(boundedGPU(()=>device,5),/timed out/)
  resolve({dispose(){disposed++}})
  await new Promise(ok=>setImmediate(ok))
  assert.equal(disposed,1)
  const first={api:'webgpu'}
  assert.equal(await boundedGPU(()=>first),first)
  await assert.rejects(boundedGPU(()=>{throw Error('unavailable')}),/unavailable/)
})

test('A measured legacy adapter reduces sampling cost before dropping street geometry',()=>{
  const old={vendor:'intel',architecture:'gen-9'}
  assert.equal(economical('auto',false,old),true)
  assert.equal(economical('native',false,old),false)
  assert.equal(economical('auto',false,{vendor:'intel',architecture:'xe'}),false)
  assert.equal(economical('auto',false,{vendor:'unknown'}),false)
  assert.equal(economical('auto',true),true)
  assert.equal(economical('native',true),false)
  assert.equal(economical('auto',false,{isLowPower:true}),true)
  const p=pixelController({...desktop(),economy:true})
  assert.equal(p.resize(1920,1080,1),1600/1920)
  take(p,1000,60)
  assert.equal(Math.round(1920*p.resize(1920,1080,1)),1280)
})

test('A low-power display adapts to alternating 33 and 50 ms frames without changing the simulation',()=>{
  const p=pixelController({...desktop(),economy:true})
  p.resize(1920,1080,1)
  take(p,48,16)
  for(let n=0;n<53;n++)assert.equal(p.sample(n%2?.050:.033),false)
  assert.equal(p.sample(.050),true)
  assert.equal(Math.round(1920*p.resize(1920,1080,1)),1440)
})
