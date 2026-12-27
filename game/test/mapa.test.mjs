import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,press,release,simulate,stepDial,cancel,balanced,trajectory,seedAt,calls,beds,ribbons,targetSeat,grounded} from '../src/viento/tide.js'
import {harbors} from '../src/viento/sailing.js'
import {chapters} from '../src/viento/words.js'
import {benchLines} from '../src/viento/little-cloud.js'
import {opening,closing} from '../src/viento/reel.js'
import {walkState,walk,jump,interact,landmarks,windRide,wrap,half,count,nearest} from '../src/viento/roam.js'
function wait(s,n=1,dir=0){for(let j=0;j<n;j++)simulate(s,dir)}
const tap=s=>{press(s);release(s)}
const select=(s,j)=>{for(let n=0;s.select!==j&&n<3;n++)stepDial(s,1);assert.equal(s.select,j)}
for(let mask=0;mask<16;mask++){
  const choices=Array.from({length:4},(_,k)=>mask>>k&1)
  test('Route '+choices.join(''),()=>{
    const expected=!!((mask&5)&&(mask&10))
    assert.deepEqual(harbors(4,[0,1,2,3,4],choices).map(p=>p.id),[0,1,2,3,...expected?[5]:[],6])
    for(let i=0;i<4;i++)assert.ok(chapters[i].choices[choices[i]].length)
  })
}
for(const calm of [false,true]){
  test('Kite misses and recovers, calm='+calm,()=>{
    const s=fresh(0,calm)
    tap(s);wait(s,120)
    assert.equal(s.phase,0);assert.equal(s.y,.88)
    for(const [x] of ribbons){
      for(let j=0;j<125&&Math.abs(x-s.x)>.08;j++)simulate(s,Math.sign(x-s.x))
      press(s)
      for(let j=0;j<(calm?120:59);j++)simulate(s,Math.abs(x-s.x)>.065?Math.sign(x-s.x):0)
      release(s);wait(s,58)
    }
    assert.ok(s.done)
  })
  test('Projected ballistic impact follows the trajectory, calm='+calm,()=>{
    const s=fresh(4,calm)
    tap(s);wait(s,135);assert.equal(s.phase,0)
    for(const x of beds){
      press(s)
      for(let j=0;j<195;j++){
        const f=trajectory(s)
        assert.ok(Math.abs(seedAt(f,f.duration)[1])<1e-9)
        if(Math.abs(f.land-x)<.25)break
        simulate(s,Math.sign(x-f.land))
      }
      release(s);wait(s,161)
    }
    assert.ok(s.done)
  })
}
test('Hiding a tab or pausing cancels the wind input without launching',()=>{
  for(const i of [0,4]){
    const s=fresh(i);press(s);wait(s,20);cancel(s);release(s)
    assert.ok(!s.seed&&!s.flight&&!s.held)
  }
})
test('Bells require an audible or visible reply; repeated taps cannot skip it',()=>{
  const s=fresh(1);tap(s);assert.equal(s.echo,0)
  for(const [i,pattern] of calls.entries()){
    for(const b of pattern){select(s,b);tap(s)}
    assert.ok(s.wait>0);tap(s);wait(s,71)
    assert.equal(s.phase,i);assert.ok(s.heard)
    wait(s,44)
  }
  assert.ok(s.done)
})
test('Cisterns conserve nine litres on every frame. Only the wheel lifts the boat',()=>{
  const s=fresh(2);select(s,3);tap(s);assert.equal(s.wheel,0)
  for(const j of [0,1,0,2,1]){
    select(s,j);tap(s)
    for(let k=0;k<65;k++){
      wait(s)
      assert.ok(Math.abs(s.levels.reduce((x,y)=>x+y)-9)<1e-10)
      assert.ok(s.levels.every((a,index)=>a>=0&&a<=[9,7,3][index]))
    }
  }
  assert.ok(balanced(s));assert.equal(s.done,false);select(s,3);tap(s);wait(s,110);assert.ok(s.done)
})
test('Shadows rotate on both sides of zero, never lock wrong',()=>{
  const s=fresh(3)
  for(let j=0;j<3;j++){
    tap(s);assert.equal(s.phase,j)
    for(let k=0;k<12&&s.turns[j];k++)stepDial(s,-1)
    tap(s)
  }
  assert.ok(s.done)
})
test('Three sunsets on an eight-position loop',()=>{
  const s=fresh(5)
  tap(s);assert.equal(s.wait,0)
  for(let i=0;i<3;i++){
    for(let j=0;j<8&&s.bench!==targetSeat(s);j++)stepDial(s,-1)
    tap(s);wait(s,97)
  }
  assert.ok(s.done)
})
test('Check both heels at eye level, rise and make the final mark',()=>{
  const s=fresh(6)
  tap(s);assert.equal(s.notch,false)
  wait(s,117);assert.ok(grounded(s));assert.equal(s.ink,0);assert.notEqual(s.hint,'toes')
  tap(s);assert.equal(s.notch,false)
  s.lowered=true;wait(s,5);s.lowered=false;wait(s,36);assert.equal(s.checked,false)
  s.lowered=true;wait(s,15);assert.equal(s.checked,true)
  tap(s);assert.equal(s.notch,false)
  wait(s,21)
  tap(s);wait(s,61);assert.ok(s.done);assert.equal(s.ink,1)
})

import {cues} from '../src/viento/tell.js'
import fs from 'node:fs'
const lines={en:JSON.parse(fs.readFileSync(new URL('../src/viento/lines.json',import.meta.url),'utf8'))}

test('Each English speech cue appears in the correct chapter or in the journal',()=>{
 const all=new Set([...benchLines,'rafters','footsteps','join','promiseN','promiseL','skyDiary','canalRun','moonsN','worldFold','skyPieces','glassN','pathsN','homeN','stitched','passage','beyond','rise','landHome','reunion','lastBox','morning','canal','remindN','page','kiteSail','nest','lamp','lampReturn','lastPort','chart','wait','s7','s8','h70','h71','h72','h80','h81','h82'])
 for(let i=0;i<7;i++){
   for(const key of [...opening(i),...closing(i,true),'s'+i])all.add(key)
   if(i<6)for(let j=0;j<3;j++)all.add('h'+i+j)
   for(const m of ['resolve','after','bridge','bench','end']){
     if(m==='after'&&i>=4)continue
     for(const variant of [true,false])for(const key of cues(m,i,Array(4).fill(+variant),variant))all.add(key)
   }
 }
 assert.deepEqual([...all].sort(),Object.keys(lines.en).filter(k=>!/^m[0-4]$/.test(k)).sort())
 assert.deepEqual(closing(3,false),['3c0','3c1'])
 assert.deepEqual(cues('play',1,[],false),[])
})
function approach(r,id){
 const n=r.nodes.find(n=>n.id===id)
 assert.ok(n,id)
 r.auto=n
 for(let j=0;j<900&&r.auto;j++)walk(r,0,0)
 assert.equal(r.near?.id,id)
 assert.equal(r.auto,null)
 return interact(r)
}
for(const i of [8,0,1,2,3,4,7,5]){
 test('World '+i+' · inside, lift, backside, glide, optional third keepsake',()=>{
    const r=walkState(i)
    assert.equal(approach(r,'plaza'),'locked')
    assert.equal(approach(r,'find0'),'find')
    // The object has been used. Waiting near it must not add it twice.
    for(let n=0;n<30;n++)walk(r,0,0)
    assert.notEqual(r.near?.id,'find0');assert.equal(count(r),1)
    assert.equal(approach(r,'door'),'inside');assert.ok(r.insideSeen)
    assert.equal(approach(r,'find1'),'find')
    assert.equal(approach(r,'lift'),'ride')
    for(let j=0;j<184;j++)walk(r,0,0)
    assert.ok(r.farSeen);assert.equal(r.zone,'globe')
    assert.equal(approach(r,'find2'),'find');assert.equal(count(r),3)
    assert.equal(approach(r,'home'),'ride')
    for(let j=0;j<170;j++)walk(r,0,0)
    assert.equal(approach(r,'plaza'),'puzzle')
 })
 test('World '+i+' · two outside clues suffice, no compulsory inside route',()=>{
    const r=walkState(i)
    for(const k of ['find0','find2'])assert.equal(approach(r,k),'find')
    assert.equal(r.insideSeen,false);assert.equal(count(r),2)
    assert.equal(approach(r,'plaza'),'puzzle')
    r.auto=nearest(r);walk(r,1,0);assert.equal(r.auto,null)
 })
 test('World '+i+' · walk a full lap under gravity, depth stops and jump',()=>{
    const r=walkState(i)
    for(let k=0;k<800;k++)walk(r,1,0)
    assert.ok(r.farSeen&&r.lap>half*2);assert.ok(Math.abs(r.x)<half)
    for(let k=0;k<240;k++)walk(r,0,-1)
    assert.equal(r.z,-5);jump(r);walk(r,0,0);assert.equal(r.air,0);assert.ok(r.leap)
    for(let k=0;k<11;k++)walk(r,0,0)
    assert.ok(r.air>0)
    for(let k=0;k<69;k++)walk(r,0,0)
    assert.equal(r.air,0)
    approach(r,'hatch');assert.equal(r.zone,'inside')
    assert.equal(approach(r,'exit'),'exit')
    assert.equal(r.zone,'globe')
 })
}
