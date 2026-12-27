import test from 'node:test'
import assert from 'node:assert/strict'
import {controls} from './journey-inputs.mjs'
import {step,createSim,actionAt} from '../src/sim.js'
import {gifts,memoryLine,signalOrder} from '../src/first-gust.js'
import {lightPath,flightOfPaper} from '../src/home-lights.js'
import {beforeGust,gustTape,at} from '../src/viento/gust-replay.js'
test('The first gust replay starts on the same tick as the recorded rooftop input',()=>{
 const base=createSim()
 for(let k=0;k<28*60;k++)step(base,controls(k/60,1,true))
 assert.deepEqual(beforeGust(),base)
 assert.equal(actionAt(base),'catch')
})
for(const [side,who] of [[-1,1],[1,2],[0,0]])test('A separate copy of the original street, 151 ticks, direction '+side,()=>{
 const source=beforeGust(),before=structuredClone(source)
 const tape=gustTape(source,side)
 assert.deepEqual(source,before)
 assert.equal(tape.length,152)
 assert.equal(tape[150].first,0)
 assert.equal(at(tape,151/60).first,who)
 assert.equal(at(tape,151/60).wind,who)
 for(const hz of [30,60,120])assert.equal(at(tape,Math.ceil(151*hz/60)/hz).first,who)
 assert.equal(at(tape,12).wind,who)
})
test('Helping both neighbors remembers the order even when both lights are on',()=>{
 assert.deepEqual(gifts(1,3),[1,2]);assert.deepEqual(gifts(2,3),[2,1])
 assert.deepEqual(gifts(1,1),[1]);assert.deepEqual(gifts(2,2),[2])
 assert.deepEqual(gifts(0,0),[]);assert.deepEqual(gifts(2,0),[])
 assert.match(memoryLine(1,3),/mill turned first/i);assert.match(memoryLine(2,3),/bread cooled first/i)
 assert.equal(memoryLine(undefined,undefined),'')
 assert.deepEqual(signalOrder(2),[1,0,2]);assert.deepEqual(signalOrder(1),[0,1,2])
 assert.ok(lightPath(1.52,0,false,1).x>lightPath(1.52,0,false,2).x)
 assert.ok(lightPath(1.52,1,false,2).x<lightPath(1.52,1,false,1).x)
})
test('The last three lights settle on the same chart. Still mode never flies across the screen',()=>{
 for(const k of [0,1,2]){
   assert.deepEqual(lightPath(8,k,false,1),lightPath(8,k,false,2))
   for(const first of [0,1,2]){
     const a=lightPath(0,k,true,first),b=lightPath(6,k,true,first)
     assert.equal(a.x,b.x);assert.equal(a.y,b.y)
   }
   for(let n=0;n<=7*60;n++)assert.ok(Object.values(lightPath(n/60,k)).every(Number.isFinite))
 }
 for(let j=0;j<7;j++){
   assert.equal(flightOfPaper(0,j).size,0);assert.equal(flightOfPaper(4.38,j).size,0)
   assert.ok(flightOfPaper(2,j).size>0)
 }
})
