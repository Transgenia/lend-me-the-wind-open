import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {courtyardURL,openingReplay} from '../src/continuity.js?links'
import {createSim} from '../src/sim.js'
import {pencil} from '../src/viento/pencilled-sky.js'

const preferences={paper:false,sideView:false,speechOn:false,muted:true,still:true,calm:true,ambienceLevel:0}

test('The standalone rehearsal and packaged map pass only preferences back to the full courtyard',()=>{
  for(const [map,root] of [['/mapa.html','/'],['/lend-me-the-wind/mapa/','../']]){
    for(const paper of [false,true])for(const sideView of [false,true]){
      const from=new URL(map+'?testContext&pier=jacarandas&controls=explore&gpu=off&qa=1','https://example.test')
      const entry=new URL(root,from)
      entry.search=from.search
      const options={...preferences,paper,sideView}
      const next=courtyardURL(entry,options,true)
      assert.equal(next.pathname,root==='/'?'/':'/lend-me-the-wind/')
      const chosen=openingReplay(next.searchParams)
      assert.deepEqual(chosen,{...options,sideView:!paper&&sideView})
      assert.equal(next.searchParams.has('pier'),false)
      const consumed=courtyardURL(next,chosen).searchParams
      assert.equal(openingReplay(consumed),null)
      assert.equal(consumed.get('gpu'),'off')
      assert.equal(consumed.get('controls'),'explore')
      assert.equal(consumed.get('qa'),'1')
      assert.ok(consumed.has('testContext'))
      assert.ok([...consumed.keys()].every(k=>!k.startsWith('replay')))
      assert.equal(consumed.get('voz'),'off')
      assert.equal(consumed.get('view'),paper?'paper':null)
    }
  }
  assert.equal(openingReplay(new URLSearchParams('pier=1')),null)
  assert.equal(openingReplay(new URLSearchParams('replay=film')),null)
})

test('The epilogue pencil fits its margin with a static wink and no additional sky',()=>{
  const marks=[],labels=[]
  const c={save(){},restore(){},fill(){},stroke(){},beginPath(){},closePath(){},
    translate(x,y){this.x=x;this.y=y},rotate(t){this.t=t},
    record(x,y,r=0){
      const dx=this.x+x*Math.cos(this.t)-y*Math.sin(this.t)
      const dy=this.y+x*Math.sin(this.t)+y*Math.cos(this.t)
      assert.ok(dx>=r&&dx+r<196&&dy>=r&&dy+r<70)
      marks.push([dx,dy])
    },
    moveTo(x,y){this.record(x,y)},lineTo(x,y){this.record(x,y)},
    fillRect(x,y,w,h){this.record(x,y);this.record(x+w,y+h)},
    arc(x,y,r){this.record(x,y,r)},fillText(label){labels.push(label)}}
  pencil(c,1,{icon:true})
  assert.ok(marks.length>25)
  assert.deepEqual(labels,[])
})

// Exercise the real opening, bridge, prologue clock and simulator in Node.
// Only drawing, sound hardware, the page furniture and optional overlays
// are doubles. Import metadata and JSON have the same shape as in the app.
function stage(t,query){
  let address=new URL('https://example.test/lend-me-the-wind/?qa=1&'+query),nextFrame
  const nodes=new Map(),messages=[],historyState={untouched:17}
  const mixer={paused:true,resumes:0,pauses:0,voiceBus:()=>null,
    pause(){this.paused=true;this.pauses++},resume(){this.paused=false;this.resumes++},
    setMuted(flag){this.muted=flag},ambience(){},update(){}}
  const world={ready:false,stats:()=>({}),draw(s,c,dt,story){this.spoken=story.spoken},
    loadAct(){this.ready=true},illustrated:address.searchParams.get('view')==='paper'}
  const events={},listen=(kind,fn)=>{(events[kind]??=[]).push(fn)}
  const classes=()=>{const set=new Set();return {
    add:key=>set.add(key),contains:key=>set.has(key),remove:key=>set.delete(key),
    toggle(key,value){if(value)set.add(key);else set.delete(key)}}}
  function element(id){
    if(nodes.has(id))return nodes.get(id)
    const node={id,hidden:false,checked:false,isConnected:false,classList:classes(),
      dataset:{off:'Off',on:'On'},style:{},attributes:{},
      nextElementSibling:{firstChild:{textContent:'Option'}},
      focus(){doc.activeElement=this},click(){this.onclick()},addEventListener(){},
      querySelector:s=>element(id+' '+s),querySelectorAll:()=>[],
      setAttribute(name,v){this.attributes[name]=v},getAttribute(name){return this.attributes[name]},
      append(child){child.parentElement=this;child.isConnected=true},
      appendChild(child){this.append(child);child.contentWindow={postMessage:m=>messages.push(m)}},
      remove(){this.isConnected=false;this.contentWindow=null}}
    node.parentElement=node
    nodes.set(id,node)
    return node
  }
  const doc={body:element('body'),getElementById:element,querySelector:element,
    addEventListener(){},createElement:tag=>element(tag),querySelectorAll:()=>[]}
  const window={document:doc,addEventListener:listen,dispatchEvent(){}}
  const globals={window,document:doc,location:address,addEventListener:listen,
    requestAnimationFrame:fn=>{nextFrame=fn},matchMedia:()=>({matches:false}),
    history:{state:historyState,replaceState(state,title,url){
      assert.equal(state,historyState);address.href=url
    }},testWindMixer:mixer,testWindWorld:world}
  for(const [key,value] of Object.entries(globals)){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,writable:true,value})
    t.after(()=>{
      if(prior)Object.defineProperty(globalThis,key,prior)
      else delete globalThis[key]
    })
  }
  const bridge=element('iframe')
  return {
    element,window,world,mixer,bridge,address,messages,
    async send(data,source=bridge.contentWindow){
      for(const fn of events.message)await fn({source,origin:address.origin,data})
    },
    frame(ms){nextFrame(ms)}
  }
}

test('A real wind-home reset forgets the pier, resumes the mixer and creates a new unmarked boat',async t=>{
  const src=new URL('../src/',import.meta.url)
  const stubs=new Map([
    ['sound.js','export const createSound=()=>globalThis.testWindMixer'],
    ['world.js','export const makeWorld=()=>globalThis.testWindWorld'],
    ['chapters.js','export const showChapter=()=>null'],
    ['atlas.js','export const journal=()=>{},excursion=()=>null'],
    ['discover.js','export const discover=()=>false,testing=()=>false'],
    ['course.js','export const course=()=>{},sailingLog=()=>{},ribbonCatch=()=>false'],
    ['measure.js','export const started=()=>{},reached=()=>{},illustrated=()=>{}']
  ])
  const hooks=registerHooks({load(url,context,next){
    if(!url.startsWith(src.href))return next(url,context)
    const file=url.slice(src.href.length).split('?')[0]
    const wrap=source=>({format:'module',source,shortCircuit:true})
    if(stubs.has(file))return wrap(stubs.get(file))
    if(file.endsWith('.json'))return wrap('export default '+readFileSync(new URL(url),'utf8'))
    if(['main.js','voice.js','continuity.js'].includes(file)){
      // Instrument this Node-only fixture, never the deployed browser code.
      const observe=file==='main.js'?`
        window.fixture={get state(){return state},camera:()=>camera.free?'3D':'2.5D',
          metrics:()=>({calm:calm.checked,steady:camera.steady,introStage:story.stage,voiceId:story.voice,illustrated:!!world.illustrated})}
      `:''
      return wrap('import.meta.env={DEV:true,MODE:"captioned"};\n'+readFileSync(new URL(url),'utf8')+observe)
    }
    return next(url,context)
  }})
  t.after(()=>hooks.deregister())
  const {element,window,world,mixer,bridge,address,messages,send,frame}=stage(t,'pier=jacarandas&camera=2.5&controls=explore')
  await import('../src/main.js?reset-final')
  const qa=window.fixture
  assert.ok(qa)
  assert.equal(bridge.isConnected,true)
  await send({type:'wind-ready'})
  assert.equal(messages.at(-1).quick,true)
  await send({type:'wind-onboard'})
  const oldFrame=bridge.contentWindow
  Object.assign(qa.state,{travel:1,phase:'end',tabby:true,firstGift:2,windMask:3,
    lensMask:3,found:4095,patched:true,together:true,logSky:{},short:true})
  const reset={type:'wind-home',restart:true,replay:true,...preferences}
  await send(reset,{})
  assert.equal(qa.state.phase,'end')
  await send(reset)
  assert.equal(bridge.isConnected,false)
  assert.equal(element('preferences').parentElement,element('pausePreferences'))
  assert.equal(element('cinema').hidden,false)
  assert.equal(element('cover').hidden,true)
  assert.equal(qa.metrics().introStage,'intro')
  assert.equal(qa.metrics().calm,true)
  assert.equal(qa.metrics().steady,true)
  assert.equal(qa.camera(),'3D')
  assert.equal(mixer.muted,true);assert.equal(mixer.paused,false)
  assert.equal(address.searchParams.has('pier'),false)
  assert.equal(address.searchParams.has('camera'),false)
  assert.equal(address.searchParams.get('controls'),'explore')
  assert.deepEqual(qa.state,{...createSim(),ambienceLevel:0})
  frame(100);frame(140)
  assert.equal(world.spoken,false)
  assert.equal(qa.metrics().voiceId,'p1')
  element('skip').click()
  assert.equal(qa.metrics().introStage,'play')
  assert.deepEqual(qa.state,{...createSim(),ambienceLevel:0})
  Object.assign(qa.state,{phase:'sail',travel:.205})
  frame(300);frame(340)
  assert.equal(bridge.isConnected,true)
  assert.notEqual(bridge.contentWindow,oldFrame)
  assert.equal(new URL(bridge.src).searchParams.has('pier'),false)
  await send({type:'wind-ready'})
  const fresh=messages.at(-1)
  assert.equal(fresh.type,'wind-embark')
  assert.equal(fresh.section,'courtyard')
  for(const key of ['quick','short','tabby','stars'])assert.equal(fresh[key],false)
  for(const key of ['found','wind','firstGift'])assert.equal(fresh[key],0)
  assert.equal(fresh.speechOn,false)
  assert.equal(fresh.ambienceLevel,0)
  await send({type:'wind-onboard'})
  assert.equal(mixer.paused,true)
  await send(reset,oldFrame)
  assert.equal(bridge.isConnected,true)
  await send({...reset,speechOn:true,muted:false,calm:false,still:false,sideView:true})
  assert.equal(mixer.paused,false)
  assert.equal(mixer.muted,false)
  assert.equal(mixer.pauses,1);assert.equal(mixer.resumes,2)
  assert.equal(qa.camera(),'2.5D')
  assert.equal(qa.metrics().introStage,'intro')
  frame(500);frame(540)
  assert.equal(world.spoken,true)
  await t.test('A standalone illustrated rehearsal opens at the prologue without a title or a pier hop',async child=>{
    const direct=courtyardURL('https://example.test/lend-me-the-wind/?pier=1&testContext&controls=explore',
      {...preferences,paper:true},true)
    const host=stage(child,direct.search.slice(1))
    await import('../src/main.js?reset-standalone')
    const game=host.window.fixture
    assert.ok(game)
    assert.equal(host.bridge.isConnected,false)
    assert.equal(host.element('cover').hidden,true)
    assert.equal(host.element('cinema').hidden,false)
    assert.equal(host.address.searchParams.has('replay'),false)
    assert.equal(host.address.searchParams.has('pier'),false)
    assert.equal(host.address.searchParams.get('view'),'paper')
    assert.equal(host.address.searchParams.has('testContext'),true)
    assert.equal(host.address.searchParams.get('controls'),'explore')
    host.frame(400);host.frame(440)
    assert.equal(game.metrics().introStage,'intro')
    assert.equal(game.metrics().voiceId,'p1')
    assert.equal(game.metrics().illustrated,true)
    assert.equal(host.world.spoken,false)
    assert.equal(host.mixer.muted,true)
    assert.ok(host.world.ready)
  })
})
