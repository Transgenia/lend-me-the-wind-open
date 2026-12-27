import test from 'node:test'
import assert from 'node:assert/strict'
import {deckCount,deckLife} from '../src/deck-life.js'
import {createIdleClock} from '../src/idle-clock.js'
import {flightVisits,encounters} from '../src/viento/visits/rhythm.js'
import {sail,setCourse,sailStep} from '../src/viento/sailing.js'

test('32 seat gestures each before repeating, through steering, without two children posing together',()=>{
 assert.equal(deckCount,32)
 for(const seed of [77,8974,871124]){
   const move=deckLife(seed),boat={leg:'choose',solo:false}
   const seen={lia:[],nico:[]}
   let last=''
   for(let k=0;k<24000;k++){
     boat.steer=Math.sin(k*.077)
     const cue=move(.033,boat)
     if(!cue){last='';continue}
     assert.ok(!!cue.lia!==!!cue.nico)
     const child=cue.lia?'lia':'nico',action=cue[child]
     assert.ok(action.progress>=0&&action.progress<1)
     assert.ok(action.weight>=0&&action.weight<=1)
     assert.ok(action.duration>=2.37&&action.duration<=4)
     const which=child+action.index
     if(last!==which)seen[child].push(action.index)
     last=which
   }
   for(const list of Object.values(seen)){
     assert.ok(list.length>=64)
     assert.equal(new Set(list.slice(0,32)).size,32)
     assert.equal(new Set(list.slice(32,64)).size,32)
     assert.notEqual(list[31],list[32])
   }
 }
})
test('solo, hold, crossing, reduced motion and the larger wait have clear priority',()=>{
 const move=deckLife(),idle=createIdleClock(17),boat={leg:'cross',solo:true}
 let seats=0,wait=0
 for(let k=0;k<60*83;k++){
   const now=k*1000/60
   boat.idle=idle.sample(now,boat,8,'water')
   const action=move(1/60,boat,idle.dueIn(now))
   if(boat.idle){assert.equal(action,null);wait++}
   if(action){
     assert.equal(action.nico,null)
     if(now<30000)seats++
   }
 }
 assert.ok(seats>600&&wait>1000)
 boat.idle=null
 for(const hold of [{still:true},{leg:'arrive'},{reveal:{}},{trial:{}}]){
    const protectedShot={leg:'cross',...hold}
    for(let j=0;j<400;j++)assert.equal(move(.06,protectedShot),null)
 }
})
test('five encounters in each medium, with quiet intervals and a protected opening canal',()=>{
 const sky=flightVisits(),boat={medium:'water',leg:'choose',u:0,steer:0}
 for(let j=0;j<400;j++){
   assert.equal(sky(.1,{...boat,solo:true}),null)
   assert.equal(sky(.1,{...boat,reveal:{index:3}}),null)
 }
 for(const medium of ['air','stars','water']){
   boat.medium=medium
   const sequence=[];let last=null,rest=0
   for(let k=0;k<26000;k++){
      const cue=sky(1/60,boat)
      if(!cue){rest++;last=null;continue}
      if(last!==cue.index){
        if(sequence.length)assert.ok(rest>360)
        sequence.push(cue.index);rest=0
      }
      last=cue.index
      assert.equal(cue.medium,medium)
      assert.ok(cue.weight>0&&cue.weight<=1)
      assert.ok(cue.progress>=0&&cue.progress<1)
      assert.equal(cue.duration,encounters[medium][cue.index][1])
   }
   assert.equal(sequence[0],0)
   for(let k=0;k<20;k+=5)assert.equal(new Set(sequence.slice(k,k+5)).size,5)
   assert.ok(sequence.every((n,i)=>n!==sequence[i-1]))
 }
 for(const rest of [{medium:'water',solo:true},{still:true},{trial:{}},{reveal:{}},{leg:'arrive'}]){
   const locked={...boat,...rest}
   for(let k=0;k<150;k++)assert.equal(sky(.1,locked),null)
 }
})
test('deck gestures and sky events leave gate timing and boat physics intact',()=>{
 for(const to of [0,1,2,3,4,5,6]){
    const a=sail(8,[0,1,2,3,4,5,7],[],false,0,true)
    a.x=a.ports.find(p=>p.id===to).x
    assert.ok(setCourse(a))
    const b=structuredClone(a),next=flightVisits(),person=deckLife()
    for(let k=0;k<2700;k++){
      const x=k%727<27?-1:k%727>699?1:0
      sailStep(a,x,false,false)
      sailStep(b,x,false,false)
      next(1/60,b);person(1/60,b)
    }
    assert.deepEqual(b,a)
 }
})
