import {wantsWebGPU} from './graphics.js'
import {deckLife} from './deck-life.js'
import {patioJump,patioStep} from './patio.js'
import {createIdleClock,listenForActivity} from './idle-clock.js'
import {foldSky,browseStars} from './sky-log.js'
import {memoryLine} from './first-gust.js'
import {continuation,courtyardURL,openingReplay} from './continuity.js'
import {createSim,step,actionAt,spotAt,portalAt} from './sim.js'
import {createSound} from './sound.js'
import {makeWorld} from './world.js'
import {createStory} from './voice.js'
import {showChapter} from './chapters.js'
import {journal,excursion} from './atlas.js'
import {course,sailingLog,ribbonCatch} from './course.js'
import {echoes,gateSide,inspectAt} from './sim.js'
import {discover,testing} from './discover.js'
import {started,reached,illustrated} from './measure.js'

const el=id=>document.getElementById(id)
let canvas=document.querySelector('canvas')
const params=new URLSearchParams(location.search)
const targetHz=60
const ui=el('hud'),menu=el('menu'),setup=el('setup')
const calm=el('calm'),quiet=el('quiet')
let state=createSim(),world,mixer,muted=false,paused=false,visible=true
let last=0,drawn=0,acc=0,gripped=false,heldToggle=false
let hintStep='',progressAt=0,talkAt=null,talkHeld=false,heardNico=false
const touchQuery=matchMedia('(pointer:coarse)')
const story=createStory(import.meta.env.MODE==='site'&&params.get('voz')!=='off')
let pendingGrip=false,skipContext=false,enterLane=false,leaveLane=false
const voyage=continuation({
  read:()=>({paper:!!world.illustrated,speechOn:story.spoken,sideView:!camera.free,calm:calm.checked,still:camera.steady,muted,soft:el('soft').checked,
    found:state.found,tabby:!!(state.tabby||state.found&1),wind:state.windMask,stars:!!state.constellation,firstGift:state.firstGift,
    short:!!state.short,phase:state.phase,byWind:state.byWind,byGlass:state.byGlass,ambienceLevel:state.ambienceLevel}),
  async land(scene,settings){
    if(!world.ready)await world.loadAct()
    if(!world.ready)throw Error('This pier has not loaded.')
    if(story.stage==='title'){
       sound();story.begin(mixer);story.skip()
       state=createSim();state.short=true
    }
    clearInput();story.skipArrival()
    if(typeof settings.speechOn==='boolean')story.spoken=settings.speechOn
    calm.checked=!!settings.calm;camera.steady=!!settings.still
    el('steady').checked=camera.steady
    describeChoice(calm);describeChoice(el('steady'))
    state.tabby=!!(state.tabby||settings.tabby||state.found&1)
    state.together=true;state.patched=!!settings.patched;state.ambienceLevel=settings.ambienceLevel??.13
    state.gripDown=state.backDown=false
    state.travel=1;state.area='';state.depthLatch=0;state.working=false;state.effort=0
    state.firstGift=settings.firstGift||0;state.windMask=settings.wind||0
    state.freed=!!state.windMask;state.lensMask=settings.mirrors||0;state.lit=settings.lit||0
    if(scene==='alley'){
       if(!['tiles','bakery','bridge','shade'].includes(settings.area))throw Error('No such side street')
       state.phase='roam';state.area=settings.area;state.x=0;state.z=2.2
       previousCamera=camera.free;camera.free=!world.illustrated
    }else if(scene==='hands'){
      state.phase='hands';state.flight=1
    }else if(scene==='sky'){
      state.logSky=foldSky(settings.route)
      el('starStops').dataset.paper=String(!!world.illustrated)
      state.phase='end'
      step(state,{grip:true});step(state,{grip:false})
    }
    state.phaseTick=state.tick;state.age=0;state.stayAtPier=false
    hintStep='';progressAt=state.t
    camera.dx=camera.dy=0
    reached(state.phase)
  },
  park(){clearInput();paused=true;mixer?.pause();story.skipArrival();if(menu.open)menu.close()},
  resume(quick,restart,quiet,sideView,bookmark=false,speechOn,replay=null){
    if(replay){replayCourtyard(replay);return}
    if(typeof speechOn==='boolean')story.spoken=speechOn
    if(!quick&&!world.illustrated&&typeof sideView==='boolean'){camera.free=!sideView;viewLabel()}
    if(muted!==quiet)silence()
    if(restart){
       const next=new URL(location.pathname,location.origin)
       if(world.illustrated)next.searchParams.set('view','paper')
       if(!story.spoken)next.searchParams.set('voz','off')
       for(const key of ['camera','gpu','controls'])if(params.has(key))next.searchParams.set(key,params.get(key))
       location.assign(next.href);return
    }
    clearInput();paused=false;last=acc=0
    visible=true;drawn=0;window.dispatchEvent(new Event('resize'))
    if(bookmark){
       story.title()
       el('setup').querySelector('.before-actions').before(el('preferences'))
       ui.hidden=true;el('cover').hidden=false
       el('pier').focus({preventScroll:true})
       return
    }
    if(!quick)sound()
    el('cover').hidden=story.stage!=='title'
    canvas.focus()
  }
})
let previousCamera=false,lookUp=false,ballast=false
const onIslandArrival=()=>['disembark','windowLanding','hands'].includes(state.phase)
const nearNico=()=>state.phase==='walk' && state.x<=-2.51
const hint=el('hint'),guide=el('guide'),dialogue=el('dialogue')
const moveHelp=el('moveLabel').parentElement
const handButton=document.querySelector('[data-input=grip]')
const rightButton=document.querySelector('[data-input=right]')
const camera={free:params.get('camera')!=='2.5'&&params.get('view')!=='paper',dx:0,dy:0}
const keys=new Set(),pointers=new Map()
const idleClock=createIdleClock(),touching=listenForActivity(idleClock)
const onDeck=deckLife(),firstBoat={solo:true}
const idlePhases=new Set(['walk','arrived','roam','roofs','windows','crossing','homebound','sail'])
function rest(now,playing,dt){
  const free=playing&&!document.hidden&&!camera.steady&&idlePhases.has(state.phase)&&
    !touching()&&!keys.size&&!pointers.size&&!gripped&&!heldToggle&&!state.working&&!story.voice&&!state.patio?.leap&&!state.patio?.lowered
  const afloat=['sail','arrived','homebound','crossing'].includes(state.phase)
  const world=state.phase==='windows'?7:state.phase==='walk'?-1:8
  state.idle=idleClock.sample(now,free?state.phase:null,world,afloat?'water':'land')
  firstBoat.solo=!state.together
  firstBoat.steer=state.steer
  firstBoat.idle=state.idle
  state.deck=onDeck(dt,playing&&afloat&&!camera.steady?firstBoat:null,idleClock.dueIn(now))
}
const pressed=k=>keys.has(k)||[...pointers.values()].includes(k)
function sound(){
  if(mixer===undefined){
    try{mixer=createSound()||null}catch{mixer=null}
  }
  mixer?.resume()
  if(muted)mixer?.setMuted(true)
}
function clearInput(){
  idleClock.reset();state.idle=null
  keys.clear()
  pointers.clear()
  gripped=false
  heldToggle=false
  talkHeld=pendingGrip=skipContext=enterLane=leaveLane=lookUp=ballast=false
  document.querySelectorAll('[data-input],[data-tool]').forEach(b=>b.classList.remove('active'))
}
function cancel(){
  if(!paused)step(state,{move:0,grip:false,cancel:true})
  clearInput()
}
function reset(replay=false){
  const ambienceLevel=!replay&&story.stage==='intro'?state.ambienceLevel:undefined
  voyage.reset()
  clearInput()
  visible=true
  if(replay)story.begin(mixer)
  else story.skip()
  state=createSim()
  if(ambienceLevel!==undefined)state.ambienceLevel=ambienceLevel
  previousCamera=camera.free;camera.dx=camera.dy=0
  journal(state,touchQuery.matches)
  viewLabel()
  last=drawn=acc=progressAt=0
  talkAt=null
  heardNico=false
  hintStep=''
}
// Every fresh start is a new play. Leaving the opening early stays in the same one.
function newPlay(replay){
  const fresh=story.stage!=='intro'
  reset(replay)
  if(fresh)started()
}
function replayCourtyard(settings){
  const next=courtyardURL(location.href,settings)
  if(next.href!==location.href)history.replaceState(history.state,'',next.href)
  story.spoken=settings.speechOn
  if(!world.illustrated)camera.free=!settings.sideView
  calm.checked=settings.calm;quiet.checked=settings.muted
  el('steady').checked=settings.still
  const prefs=el('preferences')
  // The pier shortcut bypassed setup, so its controls may still be there.
  el('pausePreferences').append(prefs)
  prefs.onchange()
  paused=false
  sound()
  story.skip()
  newPlay(true)
  if([0,.13,.21].includes(settings.ambienceLevel))state.ambienceLevel=settings.ambienceLevel
  if(!world.ready)world.loadAct()
  el('cover').hidden=ui.hidden=el('arrivalScene').hidden=true
  el('cinema').hidden=false
  canvas.focus({preventScroll:true})
}
function showMenu(){
  if(paused||voyage.active||story.stage==='title')return
  cancel()
  paused=true
  journal(state,touchQuery.matches)
  sailingLog(state)
  mixer?.pause()
  if(world.api){
    // Visible diagnostics stay in the pause screen. No hardware data is sent.
    let info=el('currentRenderer')
    if(!info&&el('credit')?.after){
      info=document.createElement('small')
      info.id='currentRenderer'
      el('credit').after(info)
    }
    if(info)info.textContent=(world.api==='webgpu'?'WebGPU':'WebGL 2')+
      (world.vendor?' · '+world.vendor.toUpperCase():'')+' · '+canvas.width+' × '+canvas.height+' · '+world.quality
  }
  menu.showModal()
  menu.scrollTop=0
}
// A native dialog's 'close' event runs after it is hidden. Restore the helm
// in the same turn as the exit, before a fresh key press can be lost.
function dismissMenu(event){
  event.preventDefault()
  const action=event.submitter?.value||'resume'
  menu.close(action)
  if(action==='restart'||action==='replay')newPlay(action==='replay')
  paused=false
  sound()
  last=0
  canvas.focus()
}
menu.querySelector('form').addEventListener('submit',dismissMenu)
menu.addEventListener('cancel',dismissMenu)
el('lefty').onchange=e=>ui.classList.toggle('lefty',e.target.checked)
function viewLabel(){
  const mode=camera.free?'3D':'2.5D'
  const label=mode+' view. Switch to '+(camera.free?'2.5D':'3D')+' (V)'
  document.body.dataset.camera=world.illustrated?'illustrated':mode
  const cover=el('openingView')
  cover.hidden=!!world.illustrated
  cover.textContent=mode
  cover.title=label
  cover.setAttribute('aria-label',label)
  cover.setAttribute('aria-pressed',String(camera.free))
  el('view').textContent=mode
  el('view').title=label
  el('view').setAttribute('aria-label',label)
  el('view').setAttribute('aria-pressed',String(camera.free))
}
function changeView(){
  if(world.illustrated||testing(state.phase))return
  camera.free=!camera.free
  viewLabel()
}
function describeChoice(box){
  const choice=box.parentElement.querySelector('b')
  box.setAttribute('aria-label',box.nextElementSibling.firstChild.textContent+' · '+(box.checked?choice.dataset.on:choice.dataset.off))
}
function silence(){
  muted=!muted
  quiet.checked=muted
  describeChoice(quiet)
  mixer?.setMuted(muted)
  el('mute').setAttribute('aria-pressed',String(muted))
  el('mute').setAttribute('aria-label',muted?'Enable sound (M)':'Mute (M)')
}
function gripIntent(){
  const down=pressed('grip')
  if(down&&!gripped&&!onIslandArrival()){
    talkHeld=nearNico()
    if(talkHeld){
      talkAt=state.t
      heardNico=true
      progressAt=state.t
      heldToggle=false
    }else if(state.phase==='arrived'&&!world.ready){
      world.loadAct()
      talkHeld=true
    }else if(testing(state.phase))pendingGrip=true
    else if(el('toggle').checked)heldToggle=!heldToggle
    else pendingGrip=true
  }
  if(!down)talkHeld=false
  gripped=down
}
function update(){
  const shift=keys.has('ShiftLeft')||keys.has('ShiftRight')
  let move=Number(pressed('right'))-Number(pressed('left'))
  let depth=enterLane?-1:Number(pressed('down'))-Number(pressed('up'))
  if(camera.free&&(keys.has('KeyX')||shift&&state.phase!=='walk')&&!testing(state.phase)){
    camera.dx+=move*.021
    camera.dy+=(Number(pressed('up'))-Number(pressed('down')))*.017
    move=depth=0
  }
  const grip=testing(state.phase)?ballast||pendingGrip||gripped:
    lookUp||(!talkHeld&&(el('toggle').checked?heldToggle:gripped||pendingGrip))
  pendingGrip=false
  const {x,z,phase,angle,area,found}=state
  const untilLanded=patioStep(state,pressed('duck'),grip,1/60)
  step(state,{move,depth,back:leaveLane,grip:grip&&!untilLanded,skip:skipContext,gentle:calm.checked||ribbonCatch(state)})
  if(state.phase!=='walk')state.patio=null
  voyage.advance(phase,state)
  reached(state.phase)
  skipContext=enterLane=leaveLane=lookUp=ballast=false
  if(phase!==state.phase&&(testing(phase)||testing(state.phase))){
    clearInput()
    camera.dx=camera.dy=0
  }
  if(area!==state.area){
    if(!area)previousCamera=camera.free
    camera.free=state.area?!world.illustrated:previousCamera
    camera.dx=camera.dy=0
    viewLabel()
  }
  if(state.phase==='end'&&phase!=='end')visible=true
  if(el('toggle').checked && !untilLanded && !['hold','rope','carry','lens','map'].includes(state.phase)&&!state.working&&!(state.phase==='gift'&&state.breath>0))heldToggle=false
  if((state.travel===1?state.x!==x:state.x>x)||z!==state.z||found!==state.found||angle>state.angle||phase!==state.phase)progressAt=state.t
  if(talkAt!==null && (state.near || state.t-talkAt>=4.2)){
    talkAt=null
    progressAt=state.t
  }
}
function hints(){
  const {phase,near,angle,t,misses}=state
  const flight=phase==='sail'||phase==='arrived'
  const inPatio=phase==='walk'
  el('patioKeys').hidden=el('patioPad').hidden=!inPatio
  el('streetMap').hidden=phase!=='roam'
  const touch=touchQuery.matches,toggle=el('toggle').checked
  const nico=nearNico(),speaking=talkAt!==null
  const chapter=state.travel===1
  const stage=chapter?phase:speaking?'talking':nico&&!heardNico?'nico':phase==='walk'?(near?'grip':'walk'):
    phase==='hold'?(angle<=Math.PI/6?'release':'turn'):phase
  if(stage!==hintStep){hintStep=stage;progressAt=t}
  const help=t-progressAt>=6
  const emphasis=!flight && !speaking && phase!=='return' && help
  const moveKey=touch?'Hold →':'Hold → or D'
  let title='Sail to the rooftops',action='',keys='',badge='',mark=null
  course(state,calm.checked)
  const side=calm.checked?0:gateSide(state)
  const roaming=phase==='roam'
  journal(state,touch)
  const experimenting=discover(state,touch)
  if(experimenting){
    el('epilogue').hidden=el('again').hidden=guide.hidden=true
    ui.classList.remove('finished','arrival','roaming')
    setText('chapter',phase==='sky'?'The hidden sky':phase==='winch'?'Tejados':'Ventanas')
    return
  }
  const extra=roaming?excursion(state,world,touch,toggle,help):chapter?showChapter(state,world,touch,toggle,help):null
  if(extra){
    ;({title,action,keys,badge,mark}=extra)
  }else switch(stage){
    case 'talking':
      setText('speaker',t-talkAt<2.05?'Lía':'Nico')
      setText('line',t-talkAt<2.05?'“You folded my street.”':'“Now it floats.”')
      break
    case 'nico':
      title='Optional · Your brother'
      action='Talk to Nico.'
      keys=(touch?'Tap Talk':'Press Space')+' or walk right to the boat.'
      if(help){mark=world.targets.nico;badge='Nico'}
      break
    case 'walk':
      action='Walk right to the paper boat.'
      if(nico)keys=touch?'Tap Talk to hear Nico again.':'Press Space to talk again.'
      if(help){
        keys=moveKey+' to reach the water.'
        mark=world.targets.boat;badge='Paper boat'
      }
      break
    case 'grip':
      title=misses?'Try again · Watch the petals':'At the water’s edge'
      action=misses?'Take the boat again.':'Take the paper boat.'
      keys=gripped&&!toggle?(touch?'Lift your finger, then hold again.':'Release Space, then hold it again.'):
        toggle?(touch?'Tap the hand to take it.':'Press Space to take it.'):(touch?'Hold the hand button.':'Hold Space to take it.')
      if(help && !gripped)title='Reach down at the water’s edge'
      mark=world.targets.boat;badge=touch?(toggle?'Tap':'Hold'):(toggle?'Press Space':'Hold Space')
      break
    case 'turn':
      title='Follow the petals'
      action='Turn the bow with the wind.'
      keys=toggle?moveKey+' to turn.':touch?'Keep holding. Press → with another finger.':'Keep holding Space and press →.'
      if(help){
        action='Keep turning to the right.'
        keys=toggle?moveKey+' until the boat is ready.':touch?'Hold the hand and → together.':'Hold Space and → together.'
      }
      mark=world.targets.boat;badge=help?'Hold →':'Turn →'
      break
    case 'release':
      title='Ready to sail'
      action=toggle?(touch?'Tap the hand again to sail.':'Press Space again to sail.'):(touch?'Lift your finger to sail.':'Release Space to sail.')
      if(help)keys='The boat is facing the right way.'
      mark=world.targets.boat;badge=toggle?'Tap again':'Release'
      break
    case 'return':
      title='The bow was crosswise'
      action='The water is bringing it back.'
      break
    case 'sail':
      if(t-progressAt<2.8){
        title='The crossing'
        action='Steer with ← and →.'
      }
      break

  }
  if(!extra){
    el('progress').hidden=true
    el('journal').hidden=true
  }
  hint.hidden=!action
  dialogue.hidden=!speaking
  hint.classList.toggle('emphasis',emphasis||stage==='release')
  setText('objective',title)
  setText('action',action)
  setText('instruction',keys)
  guide.hidden=!mark
  if(mark){
    const px=Math.max(59,Math.min(innerWidth-59,(mark.x+1)*innerWidth*.5))
    const py=Math.max(78,Math.min(innerHeight-20,(1-mark.y)*innerHeight*.5))
    guide.style.transform='translate('+px+'px,'+py+'px)'
    guide.classList.toggle('person',stage==='nico'||stage==='home')
    guide.classList.toggle('beside',!chapter && near && !nico)
    setText('targetName',badge)
  }
  const showMove=side>0||(roaming&&extra.movement==='Turn')||(stage==='walk'&&help)||stage==='turn'||stage==='map'||(stage==='rope'&&state.slack>=1)||(stage==='lens'&&state.goal>state.aim)
  const showHand=extra?!!extra.button:stage==='grip'||stage==='release'||stage==='nico'
  document.querySelector('[data-input=left]').classList.toggle('prompt',side<0||(stage==='rope'&&state.slack<1)||(stage==='lens'&&state.aim>state.goal))
  rightButton.classList.toggle('prompt',showMove)
  handButton.classList.toggle('prompt',showHand)
  moveHelp.classList.toggle('prompt',showMove&&side===0)
  el('gripHelp').classList.toggle('prompt',showHand)
  const handLabel=extra?extra.button||'Lift':nico?'Talk':stage==='release'?(toggle?'Tap':'Release'):toggle?'Tap':'Hold'
  setText('handLabel',handLabel)
  const handAction=extra?extra.button||'Lift your hand':nico?'Talk to Nico':flight?'Sailing':stage==='release'?action:toggle?'Take the boat':'Hold the boat'
  if(handButton.getAttribute('aria-label')!==handAction)handButton.setAttribute('aria-label',handAction)
  moveHelp.hidden=extra?!extra.walk:false
  const pad=rightButton.parentElement
  pad.hidden=moveHelp.hidden
  pad.classList.toggle('deep',roaming)
  ui.classList.toggle('roaming',roaming)
  el('depthHelp').hidden=!roaming
  pad.querySelector('[data-input=up]').hidden=!roaming
  pad.querySelector('[data-input=down]').hidden=!roaming
  setText('moveLabel',extra?extra.movement:flight?'Steer':phase==='hold'?'Turn':'Walk')
  setText('gripLabel',extra?extra.button:nico?'Talk':stage==='release'?(toggle?'Press again':'Release'):toggle?'Take':'Hold')
  const hideAction=extra?!extra.button:flight
  el('gripHelp').hidden=hideAction
  handButton.hidden=hideAction&&![...pointers.values()].includes('grip')
  ui.classList.toggle('arrival',phase==='arrived')
  ui.classList.toggle('finished',phase==='end')
  el('epilogue').hidden=phase!=='end'
  el('again').hidden=phase!=='end'
  if(phase==='end')setText('memory',memoryLine(state.firstGift,state.windMask))
  setText('chapter',extra?extra.place:flight?'The crossing':'The courtyard · Tepic')
}
function setText(id,text){
  const node=el(id)
  if(node.textContent!==text)node.textContent=text
}
const keyboard={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyZ:'duck',Space:'grip'}
function bind(){
  const settings=el('preferences')
  const updatePreferences=()=>{
    camera.steady=el('steady').checked
    document.body.classList.toggle('steady',camera.steady)
    document.body.classList.toggle('soft',el('soft').checked)
    if(muted!==quiet.checked)silence()
    for(const box of settings.querySelectorAll('input'))describeChoice(box)
  }
  el('steady').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  settings.onchange=updatePreferences
  updatePreferences()
  for(const link of document.querySelectorAll('.noticeLinks button')){
    const notice=el(link.getAttribute('aria-controls'))
    const languages=notice.querySelectorAll('button[lang]')
    const read=lang=>{
      for(const button of languages)button.setAttribute('aria-pressed',String(button.lang===lang))
      for(const article of notice.querySelectorAll('article')){
        article.hidden=article.lang!==lang
        if(!article.hidden){
          article.scrollTop=0
          article.focus()
        }
      }
    }
    for(const button of languages)button.onclick=()=>read(button.lang)
    link.onclick=()=>{
      link.focus()
      notice.showModal()
      read(notice.querySelector('[aria-pressed=true]').lang)
    }
  }
  el('begin').onclick=()=>{
    if(setup.open)return
    setup.returnValue='back'
    setup.showModal()
    setup.scrollTop=0
  }
  setup.querySelector('form').onsubmit=e=>{
    if(e.submitter!==el('startStory'))return
    sound()
    newPlay(true)
    world.loadAct()
  }
  setup.addEventListener('close',()=>{
    if(story.stage!=='title'){
      el('pausePreferences').append(settings)
      last=0
      canvas.focus()
    }
  })
  el('skip').onclick=()=>{reset();canvas.focus()}
  el('inspect').onclick=()=>{if(state.phase==='end')lookUp=true;canvas.focus()}
  el('ballast').onclick=()=>{ballast=true;canvas.focus()}
  el('door').onclick=()=>{enterLane=true;canvas.focus()}
  el('leave').onclick=()=>{leaveLane=true;canvas.focus()}
  el('skipContext').onclick=()=>{
    if(onIslandArrival()&&!paused){skipContext=true;story.skipArrival()}
    canvas.focus()
  }
  el('again').onclick=()=>{newPlay(true);canvas.focus()}
  const actions={KeyB:()=>{if(['roam','roofs','windows'].includes(state.phase)||testing(state.phase))leaveLane=true},KeyV:changeView,KeyR:()=>newPlay(false),KeyM:silence,Escape:showMenu,KeyH:()=>{
    visible=!visible
    ui.hidden=!visible
  }}
  const orbitButton=el('view')
  // A second finger cannot rely on a synthesized click while the first holds the bow.
  orbitButton.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch'){
      event.preventDefault()
      sound()
      changeView()
    }
  })
  orbitButton.onclick=event=>{
    if(event.pointerType==='touch')return
    sound();changeView();canvas.focus()
  }
  el('streetMap').onclick=()=>{if(state.phase==='roam'){leaveLane=true;canvas.focus()}}
  el('openingView').onclick=()=>{changeView();canvas.focus()}
  el('mute').onclick=()=>{sound();silence();canvas.focus()}
  el('pause').onclick=showMenu
  window.addEventListener('keydown',e=>{
    if(e.target===el('embark')&&['Enter','Space'].includes(e.code))return
    if(e.code==='KeyV'&&voyage.active&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
      e.preventDefault();voyage.camera();return
    }
    if(paused||setup.open||e.ctrlKey||e.metaKey||e.altKey)return
    if(story.stage==='title'){
      if(e.code==='KeyV'&&!e.repeat&&!document.querySelector('.notice[open]')){e.preventDefault();changeView();return}
      if(e.target.closest?.('#openingView,.storyLinks, .noticeLinks')||document.querySelector('.notice[open]'))return
      if((e.code==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();el('begin').click()}
      return
    }
    if(state.phase==='sky'&&state.constellation&&state.logSky){
       const dir=['ArrowRight','ArrowDown','KeyD'].includes(e.code)?1:['ArrowLeft','ArrowUp','KeyA'].includes(e.code)?-1:0
       if(dir||(!e.target.closest?.('#starStops')&&['Enter','Space'].includes(e.code))){
         e.preventDefault();if(!e.repeat)browseStars(state,dir||1);return
       }
    }
    if(story.stage==='intro'&&e.code==='Enter'&&!e.repeat){e.preventDefault();reset();return}
    if(story.stage==='intro'&&!['Escape','KeyM'].includes(e.code))return
    if(onIslandArrival()&&e.code==='Enter'&&!e.repeat){e.preventDefault();skipContext=true;story.skipArrival();return}
    if(e.code==='Space' && e.target instanceof HTMLButtonElement)return
    if(e.code==='KeyZ'&&state.phase!=='walk')return
    if(!(keyboard[e.code]||actions[e.code]||['ShiftLeft','ShiftRight','KeyX'].includes(e.code)))return
    e.preventDefault()
    if(e.repeat)return
    sound()
    if(actions[e.code]){actions[e.code]();return}
    if(e.code==='ShiftLeft'||e.code==='ShiftRight'){
      if(state.phase==='walk'){
        if(!pressed('duck'))patioJump(state)
        return
      }
    }
    if(keyboard[e.code]==='up'&&!e.shiftKey&&!keys.has('KeyX'))enterLane=true
    keys.add(keyboard[e.code]||e.code)
    gripIntent()
  })
  window.addEventListener('keyup',e=>{
    keys.delete(keyboard[e.code]||e.code)
    gripIntent()
  })
  for(const button of document.querySelectorAll('button[data-input],button[data-tool]')){
    const command=button.dataset.input||button.dataset.tool
    button.addEventListener('pointerdown',e=>{
      if(paused||e.button!==0)return
      e.preventDefault()
      sound()
      button.setPointerCapture(e.pointerId)
      if(command==='jump'&&!pressed('duck'))patioJump(state)
      pointers.set(e.pointerId,command)
      button.classList.add('active')
      gripIntent()
    })
    button.addEventListener('pointerup',e=>{
      pointers.delete(e.pointerId)
      if(!pressed(command))button.classList.remove('active')
      gripIntent()
    })
    if(command==='jump'||command==='duck')button.addEventListener('click',e=>{
      if(e.detail||paused||story.stage!=='play'||state.phase!=='walk')return
      if(command==='jump')patioJump(state)
      else if(keys.has('duck'))keys.delete('duck')
      else keys.add('duck')
      canvas.focus()
    })
    button.addEventListener('lostpointercapture',e=>{
      if(pointers.has(e.pointerId))showMenu()
    })
  }
  bindSurface()
  window.addEventListener('pointercancel',e=>{
    if(pointers.has(e.pointerId)||drag?.id===e.pointerId){drag=null;showMenu()}
  })
  window.addEventListener('blur',()=>{drag=null;showMenu()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)showMenu()})
  window.addEventListener('pagehide',e=>{if(!e.persisted)mixer?.dispose()})
}
let drag=null,restoring=false
function bindSurface(){
  canvas.addEventListener('pointerdown',e=>{
    if(paused||story.stage!=='play')return
    sound()
    if(!camera.free||drag||testing(state.phase))return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    camera.dx-=(e.clientX-drag.x)*.007
    camera.dy+=(e.clientY-drag.y)*.005
    drag.x=e.clientX;drag.y=e.clientY
  })
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
  if(world.api==='webgl')canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    if(event.target===canvas)recoverSurface(true)
  },{once:true})
}
function freshSurface(){
  const next=canvas.cloneNode(false)
  canvas.replaceWith(next)
  drag=null;canvas=next
}
function labelSurface(){
  const api=world.illustrated?'paper':world.api||'webgl'
  if(canvas.dataset){
    canvas.dataset.graphics=api
    canvas.dataset.gpuVendor=world.vendor||''
  }
  if(world.illustrated){
    illustrated()
    el('view').hidden=el('orbitHelp').hidden=el('orbitTips').hidden=true
    el('edition').textContent='Illustrated edition · Try 3D'
    el('edition').href='./'+(location.protocol==='file:'?location.pathname.split('/').at(-1):'')
  }
  viewLabel()
}
const settleCamera=()=>{camera.dx=camera.dy=0}
async function openSurface(prefer,forcePaper=false){
  if(prefer){
    let gpu,trial,failed=false
    const target=canvas
    try{
      const {openCourtyard}=await import('./courtyard-gpu.js')
      gpu=await openCourtyard(target,()=>{
        failed=true
        if(canvas===target&&trial&&world===trial)queueMicrotask(()=>recoverSurface(false))
      })
      trial=await makeWorld(target,settleCamera,gpu)
      trial.draw(state,camera,0,story)
      if(failed)throw Error('WebGPU device lost during startup')
      return trial
    }catch(e){
      if(trial)trial.dispose?.()
      else gpu?.dispose()
      console.warn('Opening the courtyard in WebGL 2.',e.message)
      freshSurface()
    }
  }
  let trial
  try{
    trial=await makeWorld(canvas,settleCamera,null,forcePaper)
    trial.draw(state,camera,0,story)
    return trial
  }catch(error){
    if(forcePaper||trial?.illustrated)throw error
    trial?.dispose?.()
    console.warn('Using the illustrated courtyard.',error.message)
    freshSurface()
    const paper=await makeWorld(canvas,settleCamera,null,true)
    paper.draw(state,camera,0,story)
    return paper
  }
}
async function recoverSurface(paper){
  if(restoring||world?.illustrated)return
  restoring=true
  const previous=world,focused=document.activeElement===canvas
  try{
    const reload=previous.ready||state.travel===1||story.stage!=='title'
    clearInput()
    freshSurface()
    const next=await openSurface(false,paper)
    if(reload)await next.loadAct()
    world=next
    previous.dispose?.()
    labelSurface()
    bindSurface()
    if(focused)canvas.focus({preventScroll:true})
    last=drawn=acc=0
  }catch(error){
    console.warn('Unable to restore this view.',error.message)
    el('loading').textContent='The scene could not be restored. Reload to try again.'
    el('loading').hidden=false
  }finally{restoring=false}
}
function frame(now){
  requestAnimationFrame(frame)
  if(restoring||paused||voyage.pending)return
  const elapsed=last?Math.min(.5,(now-last)/1000):0
  last=now
  acc+=elapsed
  while(acc>=1/60){
    if(story.stage==='play')update()
    if(voyage.pending){acc=last=0;return}
    story.tick(1/60,state)
    acc-=1/60
  }
  if(now-drawn<1000/targetHz-1)return
  const dt=Math.min(.15,(now-drawn)/1000)
  drawn=now
  const playing=story.stage==='play'
  el('cover').hidden=story.stage!=='title'
  el('cinema').hidden=story.stage!=='intro'
  const entering=playing&&onIslandArrival()
  const landing=state.phase==='haven'
  el('arrivalScene').hidden=!entering||!visible
  if(entering){
    const night=state.phase==='windowLanding'
    const hands=state.phase==='hands'
    document.querySelector('.chapter-card').hidden=hands
    setText('chapterNo',night?'IV   ·   Ventanas':'I   ·   Tejados')
    setText('chapterName',night?'The Sleeping Harbour':'A Wind to Lend')
    el('arrivalScene').style.setProperty('--age',Math.max(0,Math.min(1,state.age*2,(6.5-state.age)*2)))
  }
  ui.hidden=!playing||!visible||entering||landing
  rest(now,playing,dt)
  let pan
  try{pan=world.draw(state,camera,dt,story)}
  catch(error){
    if(world.api!=='webgpu')throw error
    console.warn('Continuing this scene in WebGL 2.',error.message)
    recoverSurface(false)
    return
  }
  mixer?.ambience({story:story.spoken&&!!story.voice,still:camera.steady,volume:state.ambienceLevel??.13})
  mixer?.update(state,pan)
  if(playing&&visible)hints()
  if(playing)voyage.update(state)
}
async function init(){
  const gpu=wantsWebGPU(params,globalThis.isSecureContext,globalThis.navigator?.gpu)
  world=await openSurface(gpu)
  labelSurface()
  bind()
  hints()
  el('loading').hidden=true;el('cover').hidden=false
  const replay=openingReplay(params)
  if(replay)replayCourtyard(replay)
  else if(['1','jacarandas'].includes(params.get('pier')))el('pier').click()
  requestAnimationFrame(frame)
}
init().catch(error=>{
  console.error(error)
  el('loading').textContent=error.message.includes('WebGL')?error.message:'The courtyard could not load. Please reload this page.'
})
