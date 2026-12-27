import test from 'node:test'
import assert from 'node:assert/strict'
import {ambienceProfile,createAmbience} from '../src/viento/ambience.js'

test('Water, air and stars receive distinct restrained ambient beds',()=>{
  const water=ambienceProfile({mode:'sail',medium:'water',speed:.6})
  const air=ambienceProfile({mode:'sail',medium:'air',speed:.6})
  const stars=ambienceProfile({mode:'sail',medium:'stars',speed:.6})
  assert.ok(water.water>water.wind)
  assert.ok(air.wind>air.water)
  assert.ok(stars.water<water.water&&stars.wind<air.wind)
  for(const profile of [water,air,stars])for(const key of ['level','wind','water','leaf','room'])assert.ok(profile[key]>=0&&profile[key]<=1)
})

test('Story ducking lowers the ambient bed without muting the scene',()=>{
  const open=ambienceProfile({mode:'play',world:1,volume:.12})
  const ducked=ambienceProfile({mode:'play',world:1,volume:.12,story:true})
  assert.ok(ducked.level>0)
  assert.ok(ducked.level<open.level*.3)
})

test('Bells, shutters, petals and reduced motion keep their distinct cues',()=>{
  const bell=ambienceProfile({mode:'roam',world:1,zone:'inside'})
  const shutter=ambienceProfile({mode:'roam',world:7,zone:'inside'})
  const petals=ambienceProfile({mode:'roam',world:4,zone:'globe',speed:.3})
  const quiet=ambienceProfile({mode:'roam',world:4,zone:'globe',speed:.3,still:true})
  assert.equal(bell.bell,1)
  assert.ok(shutter.leaf>bell.leaf)
  assert.ok(petals.leaf>quiet.leaf)
  assert.ok(quiet.wind<petals.wind)
  assert.equal(ambienceProfile({muted:true}).level,0)
})

class Param{
  constructor(){this.value=0;this.writes=0;this.automation=0}
  cancelAndHoldAtTime(){}
  cancelScheduledValues(){}
  setValueAtTime(v){this.value=v;this.writes++}
  setTargetAtTime(v){this.value=v;this.automation++}
  linearRampToValueAtTime(v){this.value=v}
  exponentialRampToValueAtTime(v){this.value=v}
}
class Node{
  constructor(){this.gain=new Param();this.frequency=new Param();this.Q=new Param();this.pan=new Param();this.connected=[];this.disconnected=false;this.stopped=false}
  connect(node){this.connected.push(node);return node}
  disconnect(){this.disconnected=true}
  start(){}
  stop(){this.stopped=true}
}
class Context{
  sampleRate=8000;currentTime=0;nodes=[]
  add(node){this.nodes.push(node);return node}
  createGain(){return this.add(new Node())}
  createStereoPanner(){return this.add(new Node())}
  createBiquadFilter(){return this.add(new Node())}
  createBuffer(){const data=new Float32Array(8);return {getChannelData:()=>data}}
  createBufferSource(){return this.add(new Node())}
  createOscillator(){const node=new Node();node.oscillator=true;return this.add(node)}
}

test('Continuous ambience reuses its graph and releases every node on dispose',()=>{
  const context=new Context(),output=new Node(),bed=createAmbience(context,output)
  const fixedNodeCount=context.nodes.length
  for(let j=0;j<140;j++)bed.update({mode:'roam',world:j%2,zone:j%3?'globe':'inside',medium:j%3?'air':'water',speed:(j%11)/10,turn:(j%5)/2-1,volume:.1})
  assert.equal(context.nodes.length,fixedNodeCount)
  assert.ok(fixedNodeCount<32)
  bed.dispose()
  assert.ok(context.nodes.every(node=>node.disconnected))
})

test('A room change retains the world, mode and zone needed for the next accent',()=>{
  const p=ambienceProfile({mode:'roam',world:7,zone:'inside',medium:'stars',task:'lens'})
  assert.deepEqual([p.mode,p.world,p.zone,p.medium,p.task],['roam',7,'inside','stars','lens'])
  assert.equal(ambienceProfile({mode:'pause',world:1,volume:.13}).level,0)
})

test('The score keeps the musical puzzle, side games and speech clear',()=>{
  for(const state of [{mode:'play'},{mode:'roam',story:true},{mode:'roam',task:'side'},{mode:'roam',muted:true},{mode:'roam',volume:0}]){
    const p=ambienceProfile({world:1,...state})
    assert.equal(p.bell,0)
    assert.equal(p.accents,false)
  }
})

test('The current determines the sound at sea and street ambience follows each world',()=>{
  const street=Array.from({length:9},(_,world)=>ambienceProfile({world,mode:'roam'}).sound)
  assert.equal(new Set(street).size,9)
  for(const medium of ['water','air','stars']){
    const a=ambienceProfile({mode:'sail',world:1,medium})
    const b=ambienceProfile({mode:'sail',world:4,medium})
    assert.equal(a.sound,medium)
    assert.equal(a.sound,b.sound)
    assert.equal(a.bell,0)
  }
  assert.equal(ambienceProfile({mode:'home',zone:'patio'}).sound,'courtyard')
  assert.equal(ambienceProfile({mode:'ending',zone:'patio'}).sound,'canal')
  assert.equal(ambienceProfile({mode:'end'}).sound,'windows-home')
})

test('The original landing, streets, crossing and the exchange keep their own ambience',()=>{
  const transitions={
    walk:'courtyard',hold:'courtyard',return:'canal',arrived:'canal',disembark:'roofs',
    roofs:'roofs',carry:'roofs',rope:'roofs',crossing:'air',windowLanding:'shutters',
    windows:'shutters',lens:'shutters',map:'shutters',reveal:'shutters',homebound:'stars',
    hands:'courtyard',gift:'courtyard',ending:'canal',haven:'canal',end:'windows-home'
  }
  for(const [mode,sound] of Object.entries(transitions))assert.equal(ambienceProfile({mode}).sound,sound,mode)
  for(const zone of ['bakery','tiles','bridge','shade'])assert.notEqual(ambienceProfile({mode:'roam',zone}).sound,'courtyard')
})

test('A running clock triggers varied bell phrases, leaves rests and never catches up in a burst',()=>{
  const ctx=new Context(),bed=createAmbience(ctx,new Node())
  const input={mode:'roam',world:1}
  const notes=ctx.nodes.filter(n=>n.oscillator).map(n=>n.frequency)
  const count=()=>notes.reduce((s,n)=>s+n.writes,0)
  const attacks=[],pitches=new Set()
  for(let i=0;i<60*60;i++){
    const start=count()
    ctx.currentTime=i/60
    bed.update(input)
    if(count()!==start){
      assert.equal(count()-start,3)
      attacks.push(i/60)
      for(const note of notes)if(note.writes)pitches.add(note.value)
    }
  }
  assert.ok(attacks.length>=12&&attacks.length<40)
  assert.ok(attacks.some((t,i)=>i>0&&t-attacks[i-1]>3.4))
  assert.ok(pitches.size>6)
  const frozen=count()
  for(let i=0;i<3000;i++)bed.update(input)
  assert.equal(count(),frozen)
  ctx.currentTime+=3600
  bed.update(input)
  assert.equal(count()-frozen,3)
  for(const cut of [{story:true},{task:'side'},{mode:'play'},{mode:'pause'},{muted:true},{volume:0}]){
    ctx.currentTime+=8
    bed.update({...input,...cut})
    bed.chime(1)
    assert.equal(count()-frozen,3)
  }
  bed.dispose()
})

test('No extra graph or automation is allocated on a suspended clock or a muted frame',()=>{
  const ctx=new Context(),bed=createAmbience(ctx,new Node()),nodes=ctx.nodes.length
  const sum=()=>ctx.nodes.reduce((s,n)=>s+n.gain.automation+n.frequency.automation+n.pan.automation,0)
  const state={mode:'sail',medium:'water',world:2}
  for(let frame=0;frame<60*120;frame++){
    ctx.currentTime=frame/120
    bed.update({...state,speed:(frame%120)/120,turn:Math.sin(frame*.029)})
  }
  const active=sum()
  assert.ok(active<60*90)
  for(let frame=0;frame<1200;frame++)bed.update({...state,turn:Math.sin(frame*.029)})
  assert.equal(sum(),active)
  bed.update({...state,volume:0})
  const silent=sum()
  for(let frame=0;frame<1200;frame++){
    ctx.currentTime+=1/60
    bed.update({...state,volume:0})
  }
  assert.equal(sum(),silent)
  assert.equal(ctx.nodes.length,nodes)
  bed.dispose()
  bed.update(state)
  bed.dispose()
  assert.equal(sum(),silent)
})

test('Unavailable audio and optional browser nodes are safe',()=>{
  const empty=createAmbience(null,null)
  empty.update({mode:'roam',world:1});empty.chime();empty.dispose()
  const ctx=new Context()
  ctx.createStereoPanner=undefined
  const bed=createAmbience(ctx,new Node())
  for(const n of ctx.nodes)for(const p of [n.gain,n.frequency,n.pan])p.cancelAndHoldAtTime=undefined
  for(let world=0;world<=8;world++){
    for(let frame=0;frame<20;frame++){
      ctx.currentTime+=.23
      bed.update({mode:'roam',world,turn:NaN,speed:Infinity})
    }
  }
  assert.equal(ambienceProfile({mode:'roam',volume:NaN}).level,0)
  assert.equal(ambienceProfile({mode:'roam',volume:2}).level,.22)
  bed.dispose()
  assert.ok(ctx.nodes.every(n=>n.disconnected))
})

test('World zero keeps its kite score in both rooms and at the reel only',()=>{
  const kite={world:0,mode:'roam',zone:'globe',volume:.13}
  for(const changes of [{},{zone:'inside'},{mode:'play'},{mode:'play',tension:0},{mode:'play',tension:.83}]){
    const p=ambienceProfile({...kite,...changes})
    assert.equal(p.sound,'kites')
    assert.equal(p.accents,true)
    assert.equal(p.bell,0)
  }
  const free=ambienceProfile({...kite,mode:'play'})
  const held=ambienceProfile({...kite,mode:'play',tension:0})
  const taut=ambienceProfile({...kite,mode:'play',tension:.92})
  assert.ok(held.level>0&&held.level<free.level&&free.level<kite.volume)
  assert.ok(taut.frequency>held.frequency)
  for(const stop of [{story:true},{task:'side'},{mode:'pause'},{volume:0},{muted:true}]){
    assert.equal(ambienceProfile({...kite,mode:'play',tension:.82,...stop}).accents,false)
  }
  for(let world=1;world<=8;world++){
    assert.equal(ambienceProfile({...kite,mode:'play',world,tension:.76}).accents,false)
  }
  assert.equal(ambienceProfile({...kite,mode:'sail',medium:'water'}).sound,'water')
})

test('Kite music breathes between phrases and holding the reel cannot retrigger every frame',()=>{
  const ctx=new Context(),bed=createAmbience(ctx,new Node())
  const voices=ctx.nodes.filter(n=>n.oscillator).map(n=>n.frequency)
  const count=()=>voices.reduce((sum,f)=>sum+f.writes,0)
  const nodes=ctx.nodes.length
  for(const [mode,zone] of [['roam','globe'],['roam','inside'],['play','globe']]){
    const hits=[],notes=new Set()
    for(let i=0;i<30*60;i++){
      const previous=count()
      bed.update({world:0,mode,zone,tension:i%120<81?i%120/81:undefined})
      if(count()>previous){
        hits.push(i/60)
        for(const v of voices)if(v.writes)notes.add(v.value)
      }
      ctx.currentTime+=1/60
    }
    assert.ok(hits.length>=6&&hits.length<22,mode+' '+zone+' '+hits.length)
    assert.ok(hits.some((x,i)=>i>0&&x-hits[i-1]>2.25))
    assert.ok(notes.size>=5)
  }
  assert.equal(ctx.nodes.length,nodes)
  bed.dispose()
})
