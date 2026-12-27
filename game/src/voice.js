import courtyardLines from './clips.json'
import notes from './viento/lines.json'
const clips={...courtyardLines,skyDiary:{text:notes.skyDiary,duration:4.875}}
import {echoes} from './sim.js'

const files=import.meta.env.MODE!=='site'?null:{
  rigIntro:import.meta.env.BASE_URL+'narration/rigIntro.mp3',
  rigSolved:import.meta.env.BASE_URL+'narration/rigSolved.mp3',
  glassIntro:import.meta.env.BASE_URL+'narration/glassIntro.mp3',
  glassSolved:import.meta.env.BASE_URL+'narration/glassSolved.mp3',
  skyDiary:import.meta.env.DEV?'/voces/en-skyDiary.mp3':'./mapa/voces/en-skyDiary.mp3?v=20261227',
  skyIntro:import.meta.env.BASE_URL+'narration/skyIntro.mp3',
  skyBoat:import.meta.env.BASE_URL+'narration/skyBoat.mp3',
  skyAfter:import.meta.env.BASE_URL+'narration/skyAfter.mp3',
  catPier:import.meta.env.BASE_URL+'narration/catPier.mp3',
  kiteEcho:import.meta.env.BASE_URL+'narration/kiteEcho.mp3',
  breadEcho:import.meta.env.BASE_URL+'narration/breadEcho.mp3',
  vaneEcho:import.meta.env.BASE_URL+'narration/vaneEcho.mp3',
  riverLights:import.meta.env.BASE_URL+'narration/riverLights.mp3',
  firstLight:import.meta.env.BASE_URL+'narration/firstLight.mp3',
  windHome:import.meta.env.BASE_URL+'narration/windHome.mp3',
  paperLight:import.meta.env.BASE_URL+'narration/paperLight.mp3',
  handsSky:import.meta.env.BASE_URL+'narration/handsSky.mp3',
  handsLook:import.meta.env.BASE_URL+'narration/handsLook.mp3',
  haven:import.meta.env.BASE_URL+'narration/haven.mp3',
  tiles:import.meta.env.BASE_URL+'narration/tiles.mp3',
  bakery:import.meta.env.BASE_URL+'narration/bakery.mp3',
  bridge:import.meta.env.BASE_URL+'narration/bridge.mp3',
  shade:import.meta.env.BASE_URL+'narration/shade.mp3',
  twelve:import.meta.env.BASE_URL+'narration/twelve.mp3',
  roofIntro:import.meta.env.BASE_URL+'narration/roofIntro.mp3',
  mill:import.meta.env.BASE_URL+'narration/mill.mp3',
  baker:import.meta.env.BASE_URL+'narration/baker.mp3',
  both:import.meta.env.BASE_URL+'narration/both.mp3',
  missed:import.meta.env.BASE_URL+'narration/missed.mp3',
  glass:import.meta.env.BASE_URL+'narration/glass.mp3',
  joined:import.meta.env.BASE_URL+'narration/joined.mp3',
  millHome:import.meta.env.BASE_URL+'narration/millHome.mp3',
  bakerHome:import.meta.env.BASE_URL+'narration/bakerHome.mp3',
  bothHome:import.meta.env.BASE_URL+'narration/bothHome.mp3',
  p1:import.meta.env.BASE_URL+'narration/p1.mp3',
  p2:import.meta.env.BASE_URL+'narration/p2.mp3',
  p3:import.meta.env.BASE_URL+'narration/p3.mp3',
  p4:import.meta.env.BASE_URL+'narration/p4.mp3',
  p5:import.meta.env.BASE_URL+'narration/p5.mp3',
  t1:import.meta.env.BASE_URL+'narration/t1.mp3',
  t2:import.meta.env.BASE_URL+'narration/t2.mp3',
  w1:import.meta.env.BASE_URL+'narration/w1.mp3',
  w2:import.meta.env.BASE_URL+'narration/w2.mp3',
  h1:import.meta.env.BASE_URL+'narration/h1.mp3',
  e1:import.meta.env.BASE_URL+'narration/e1.mp3',
  e2:import.meta.env.BASE_URL+'narration/e2.mp3'
}
const discoveries={winch:'rigIntro',optic:'glassIntro',sky:'skyIntro'}
const introIds=['p1','p2','p3','p4','p5']
const score=[293.66,369.99,440,493.88,587.33]
const caption=document.getElementById('caption')
const iris=document.getElementById('iris')

export function createStory(spoken=true){
  const buffers={}
  let bus=null,ready=false,loading
  let next=0,lineElapsed=0,line='',time=0,stage='title',last='',wasFree=false,closed=false
  let gifts=0,mirrors=0,missed=false,windLift=false,glassBench=false
  const queue=[]
  let area='',reflection=false,allFound=false,homeCue=false
  const visited=new Set()
  let links=0,first=false,mountain=false,recognised=false
  const echoLines=[[2,'kiteEcho'],[4,'breadEcho'],[8,'vaneEcho']]
  const sources=new Set()
  function stop(){
    for(const src of sources)src.stop()
    sources.clear()
    line=''
    caption.textContent=''
    caption.hidden=true
  }
  function play(id){
    stop()
    line=id
    visited.add(id)
    lineElapsed=0
    caption.textContent=clips[id].text
    caption.hidden=false
    if(!bus)return
    const {ctx,master}=bus
    if(spoken&&buffers[id]){
      const source=ctx.createBufferSource()
      source.buffer=buffers[id]
      const gain=ctx.createGain()
      gain.gain.value=.93
      source.connect(gain).connect(master)
      sources.add(source)
      source.onended=()=>sources.delete(source)
      // Give the caption one short lead before the first syllable, including on a scene change.
      source.start(ctx.currentTime+.12)
    }
    if(stage!=='intro')return
    // Sparse, decaying overtones follow the paper folds.
    const root=score[introIds.indexOf(id)]
    for(const [mult,delay,volume] of [[.5,0,.043],[1,.32,.021],[1.5,1.26,.011],[2,1.91,.009]]){
      const at=ctx.currentTime+delay,note=ctx.createOscillator(),amp=ctx.createGain()
      note.frequency.value=root*mult
      amp.gain.setValueAtTime(.00005,at)
      amp.gain.exponentialRampToValueAtTime(volume,at+.076)
      amp.gain.exponentialRampToValueAtTime(.00005,at+2.26)
      note.connect(amp).connect(master)
      sources.add(note)
      note.onended=()=>sources.delete(note)
      note.start(at);note.stop(at+2.3)
    }
  }
  function begin(mixer){
    stop()
    queue.length=0
    time=0;next=0;stage='intro';last='';wasFree=false
    bus=mixer?.voiceBus()
    if(!bus||!files){ready=true;return}
    if(!loading){
      // Release the prologue as soon as its five lines are ready. The rest of the
      // story can load during the animation without holding up the first frame.
      const {ctx}=bus
      async function decode(id){
        try{
          const response=await fetch(files[id])
          if(response.ok)buffers[id]=await ctx.decodeAudioData(await response.arrayBuffer())
        }catch{
          // Subtitles carry the line if a device lacks that audio format.
        }
      }
      loading=Promise.all(introIds.map(decode)).then(()=>{ready=true})
      for(const id of Object.keys(files))if(!introIds.includes(id))void decode(id)
    }
  }
  function skip(){
    stop()
    time=0;stage='play';last='';wasFree=false;closed=false
    gifts=mirrors=0;missed=windLift=glassBench=false;queue.length=0
    area='';reflection=allFound=homeCue=false;visited.clear()
    links=0;first=mountain=recognised=false
    iris.style.opacity='0'
  }
  function tick(dt,s){
    if(stage==='title'){time+=dt;return}
    if(stage==='intro'&&!ready)return
    time+=dt
    lineElapsed+=dt
    if(stage==='intro'){
      if(!line)play(introIds[next])
      if(lineElapsed>clips[line].duration+1.18){
        if(++next>=introIds.length){skip();return}
        play(introIds[next])
      }
      const len=clips[line].duration+1.18
      caption.hidden=lineElapsed>len-.48
      iris.style.opacity=String(Math.max(0,1-lineElapsed/.32,next===4?0:1-(len-lineElapsed)/.25)*.82)
      return
    }
    if(line&&lineElapsed>clips[line].duration+.43)stop()
    if(s.area!==area){
      if(area){
        const old=queue.indexOf(area)
        if(old>=0)queue.splice(old,1)
        if(line===area)stop()
      }
      area=s.area
    }
    if(area && s.age>.48 && !visited.has(area) && !queue.includes(area)){
      queue.push(area)
    }
    const paired=echoes(s)
    for(const [bit,id] of echoLines)if((paired&bit)&&!(links&bit))queue.push(id)
    links=paired
    if(!first&&s.lit>0){
      first=true
      if(s.phase==='crossing'&&!document.getElementById('calm').checked)queue.push('firstLight')
    }
    if(!allFound&&s.found===4095){allFound=true;queue.push('twelve')}
    if(s.phase==='homebound'){
      // A long wait at the first lantern leaves room for an extra memory.
      if(!mountain&&s.waiting&&s.flight<=.25&&s.age>4.05){
        mountain=true
        queue.push('windHome')
      }
      if(!s.together&&!homeCue&&s.gates===3&&s.flight>=.78){homeCue=true;queue.push('h1')}
    }
    if(!s.together&&s.phase==='hands'&&s.age>=6.35&&!reflection){
      reflection=true
      queue.push('handsLook')
    }
    if(s.phase!==last){
      const previous=discoveries[last]
      if(previous){
        const pos=queue.indexOf(previous)
        if(pos>=0)queue.splice(pos,1)
        if(previous===line&&!s.byWind&&last==='winch')stop()
        if(previous===line&&last==='optic'&&s.byGlass!==3)stop()
        if(last==='sky'){
          if(['skyIntro','skyDiary','skyBoat','skyAfter'].includes(line))stop()
          for(let i=queue.length-1;i>=0;i--)if(queue[i]==='skyBoat'||queue[i]==='skyAfter'||queue[i]==='skyDiary')queue.splice(i,1)
        }
      }
      const greeting=s.phase==='sky'&&s.logSky?'skyDiary':discoveries[s.phase]
      if(greeting&&!visited.has(greeting)&&!(s.phase==='sky'&&s.constellation))queue.push(greeting)
      if(s.phase==='hands'){if(s.together)queue.push('h1');else queue.push('handsSky')}
      if(!s.together&&s.phase==='haven'){
        queue.push('haven')
        if(links&1)queue.push('catPier')
      }
      if(s.phase==='crossing')queue.push('riverLights')
      if(!s.together&&s.phase==='ending')queue.push('paperLight')
      if(s.phase==='arrived')queue.push('t1')
      if(s.phase==='disembark')queue.push('roofIntro')
      if(s.phase==='windowLanding')queue.push('w1','glass')
      if(s.phase==='reveal')queue.push('w2')
      if(s.phase==='homebound'&&!s.short)queue.push(s.windMask===3?'bothHome':s.firstGift===1?'millHome':'bakerHome')
      if(s.phase==='gift')queue.push('e1')
      last=s.phase
    }
    if(!windLift&&s.byWind){windLift=true;queue.push('rigSolved')}
    if(!glassBench&&s.byGlass===3){glassBench=true;queue.push('glassSolved')}
    if(!s.together&&!wasFree&&s.freed)queue.push('t2')
    if(!missed&&s.drops){missed=true;queue.push('missed')}
    if(!s.together&&s.windMask!==gifts)queue.push(s.windMask===3?'both':s.windMask===1?'mill':'baker')
    if(!s.together&&s.lensMask===3&&mirrors!==3)queue.push('joined')
    if(!recognised&&s.constellation){
      recognised=true
      queue.push('skyBoat','skyAfter')
    }
    gifts=s.windMask;mirrors=s.lensMask;wasFree=s.freed
    if(s.phase==='ending'&&s.age>=4.3&&!closed){queue.push('e2');closed=true}
    if(!line&&queue.length)play(queue.shift())
    let fade=0
    if(['disembark','windowLanding','home','hands','haven','crossing','homebound','roam','winch','optic','sky'].includes(s.phase))fade=1-s.age/.55
    if(['crossing','homebound'].includes(s.phase))fade=Math.max(fade,(s.flight-.945)/.055)
    if(s.phase==='hands')fade=Math.max(fade,1-(9.8-s.age)/.55)
    if(s.phase==='ending'&&!s.together)fade=Math.max(fade,1-(9-s.age)/.65,1-Math.abs(s.age-1.14)/.32)
    if(s.together&&s.phase==='ending')fade=Math.max(0,1-Math.abs(s.age-1.14)/.43)
    if(s.together&&s.phase==='haven')fade=Math.max(0,1-(7-s.age)/.54)
    iris.style.opacity=String(Math.max(0,Math.min(1,fade)))
  }
  function skipArrival(){queue.length=0;stop();iris.style.opacity='0'}
  return {begin,skip,skipArrival,tick,get spoken(){return spoken},
    set spoken(value){spoken=!!value},title(){skipArrival();time=0;stage='title'},get stage(){return stage},get time(){return time},get voice(){return line},
    get cue(){
      const id=line||introIds[next]||'p1'
      return {id,u:line?Math.min(1,lineElapsed/(clips[id].duration+1.18)):0}
    }}
}
