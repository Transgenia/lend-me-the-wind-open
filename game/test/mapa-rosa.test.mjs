import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {pages} from '../src/viento/chapters-wind.js'
import {opening,closing,artForShot,makeReel} from '../src/viento/reel.js'
import {nicoLines,lampLines,speaker} from '../src/viento/narrators.js'
import {benchCue,cloudPose,pollenAt} from '../src/viento/little-cloud.js'
import {landingScene} from '../src/viento/mooring.js'
import {fresh,press,release,stepDial,simulate,targetSeat,stoolPose} from '../src/viento/tide.js'
import lines from '../src/viento/lines.json' with {type:'json'}
const cueHashes={
  "r5": "4994a84de2446bf7ee17ba36d8d94414578e5b002f2fd4e0e4b5f12a7b398efe",
  "5a0": "23e12af67c3565ba8c4b77c986c9b5023839aff79018c59ea09598996cde41e1",
  "5b0": "dc4eb936d6d53f3c06ec08380d77d296ab6d7db2386e8732c91f791a01b2f07e",
  "5c0": "b798fd842bcc503d1f94c71535742588a273be2b49ede9c71a51d5c7bfdda151",
  "5c1": "6a113837ea282b68d46eca00136112ce597154efa1fba1cb0d7da0bd53d1f016"
}

test('Nico owns the question and the reply, while Lía frames the crossing',()=>{
  assert.deepEqual(opening(5),['5gate','5evening'])
  assert.deepEqual(closing(5,true),lampLines.slice(3))
  for(const k of opening(5)){
    assert.equal(speaker(k),'Lía')
    assert.doesNotMatch(lines[k],/cloud|sheep|rose|ears/i)
  }
  assert.equal(nicoLines.length,new Set(nicoLines).size)
  assert.equal(speaker('s5'),'Lía')
  assert.equal(speaker('lampReturn'),'Lía')
  for(const k of lampLines){
    assert.equal(speaker(k),'Nico')
    assert.match(lines[k],/^“.+”$/u)
    assert.doesNotMatch(lines[k],/prince|book|author|asteroid|model|GPT/i)
    assert.equal(createHash('sha256').update(lines[k]).digest('hex'),cueHashes[k])
  }
  assert.match(lines['5b0'],/sheep.*roses/)
  assert.match(lines['5c1'],/half a sunset/)
})
test('the new moment stays in the hidden chapter and leaves the epilogue at home',()=>{
  const base={mode:'end',done:[8,0,1,7,2,3,4],choices:[1,1,0,0],first:1,wind:3}
  const normal=pages(base),secret=pages({...base,done:[8,0,1,7,5,2,3,4]})
  assert.equal(normal.length,13);assert.equal(secret.length,14)
  assert.ok(!normal.flatMap(p=>p.keys).some(k=>lampLines.includes(k)))
  assert.deepEqual(secret.find(p=>p.id===5).keys,['5gate','5evening',...lampLines])
  assert.deepEqual(secret.at(-1),normal.at(-1))
})
test('the three seats still open three sunsets. The cloud never turns the stool',()=>{
  const s=fresh(5)
  for(const [k,n] of [2,6,3].entries()){
    assert.equal(targetSeat(s),n)
    assert.equal(s.done,false)
    const copy=structuredClone(s)
    for(let j=0;j<180;j++)cloudPose('play',0,j/30,false,s)
    assert.deepEqual(s,copy)
    for(let j=0;j<8&&s.bench!==n;j++)stepDial(s,1)
    press(s);release(s)
    for(let j=0;j<97;j++)simulate(s,0)
  }
  assert.ok(s.done)
  const film=makeReel('outro',5,5,true)
  film.u=.85;film.line=1
  const state=artForShot(s,film,false)
  assert.equal(state.lampShot,.85)
  assert.ok(!('lampShot' in s))
})
test('the sheep pauses at the rose, then pulls its nose back before the hands meet',()=>{
  const at=u=>cloudPose('outro',u,0)
  assert.ok(at(.2).x<at(.09).x&&at(.2).x<at(.32).x)
  assert.ok(at(.341).burst>0&&at(.341).burst<1)
  assert.ok(at(.39).side===0&&at(.96).side===1)
  for(const n of [0,.5,1])for(let i=0;i<8;i++)assert.ok(pollenAt(i,n).every(Number.isFinite))
  const calm=cloudPose('outro',.07,0,true)
  assert.deepEqual(calm,cloudPose('outro',.82,9,true))
  assert.equal(calm.burst,0)
  const r={i:5,lead:'nico',cinematic:{kind:'arrival',u:.42}}
  const f=landingScene(r)
  assert.ok(!f.nico.talk&&!f.lia.talk)
  assert.equal(landingScene(r,true).nico.talk,undefined)
})

test('the player earns every part of the reveal. A wrong sit and time alone do nothing',()=>{
 const s=fresh(5)
 const check=t=>cloudPose('play',0,t,false,s)
 assert.equal(benchCue(s,false),'r5')
 for(let j=0;j<4;j++){
   press(s);release(s)
   for(let k=0;k<110;k++)simulate(s,0)
   assert.equal(benchCue(s,false),undefined)
   assert.equal(check(85).weight,0);assert.equal(check(85).reveal,0)
 }
 for(const [i,n] of [2,4,-3].entries()){
   for(let k=0;k<Math.abs(n);k++)stepDial(s,Math.sign(n))
   press(s);release(s)
   assert.equal(benchCue(s,false),['5a0','5b0',undefined][i])
   assert.equal(benchCue(s,false),undefined)
   for(let k=0;k<96;k++)simulate(s,0)
   const q=check(s.t)
   assert.equal(q.weight,1)
   assert.equal(q.open,i?1:0)
   assert.equal(q.reveal,i?1:0)
   assert.equal(q.burst,0)
 }
 assert.ok(s.done)
})
test('speech never rewinds or plays over itself when seats are found quickly',()=>{
 const s=fresh(5)
 assert.equal(benchCue(s,false),'r5')
 s.t=2.4;s.phase=1
 assert.equal(benchCue(s,true),undefined)
 s.phase=2;s.t=3.47
 assert.equal(benchCue(s,false),'5a0')
 assert.equal(benchCue(s,true),undefined)
 s.t=6.33;assert.equal(benchCue(s,false),'5b0')
 assert.equal(benchCue(s,false),undefined)
})

test('the stool travels the short arc through the last seat and settles without moving the logical mark',()=>{
 const s=fresh(5)
 stepDial(s,-1)
 assert.equal(s.bench,7)
 assert.equal(stoolPose(s).seat,8)
 for(let k=0;k<5;k++)simulate(s,0)
 const step=stoolPose(s)
 assert.ok(step.seat>7&&step.seat<8&&step.hop>0&&step.tilt>0)
 s.lampStill=true
 assert.equal(stoolPose(s).seat,7)
 assert.equal(stoolPose(s).tilt,0)
 s.lampStill=false
 for(let k=0;k<24;k++)simulate(s,0)
 assert.deepEqual(stoolPose(s),{offset:0,seat:7,hop:0,tilt:0})
 stepDial(s,1)
 assert.equal(s.bench,0)
 assert.equal(stoolPose(s).seat,-1)
})
