import {stamp as showStamp} from './collection.js'
import {wantsWebGPU} from '../graphics.js'
import {genURL} from './maker-ink.js'
import {deckLife} from '../deck-life.js'
import {flightVisits} from './visits/rhythm.js'
import {createIdleClock,listenForActivity} from '../idle-clock.js'
import {skyBook,collectedSky,pencil} from './pencilled-sky.js'
import {courtyardURL} from '../continuity.js'
import {landfall} from './landfalls/timing.js'
import {toolAt,openRoute,requestStep,useKeepsake,stepTool} from './keepsake-actions.js'
import {ribbonMotion,ribbonStep,instruction,deckMotion} from './moves.js'
import {crewAt,names,leadOf} from './siblings.js'
import {storyReader} from './story-reader.js'
import {quay,engage,releaseQuay,quarterTick,readyBoat,releaseGift} from './quarter.js'
import {stitchSail} from './sail-patch.js'
import {pages,bookLine} from './chapters-wind.js'
import {mark} from './ink.js'
import {gustBook} from './gust-book.js'
import {memoryLine} from '../first-gust.js'
import {firstLeg,sail,setCourse,sailStep,turnBack,finished,folded,portNames,nearPort,familiarSky,landingOrder,windowsDue} from './sailing.js'
import {helm,chartLabels} from './helm.js'
import {sides,sideGame} from './sides.js'
import './sides.css'
import './helm.css'
import {paperTheatre} from './paper.js'
import {postcard} from './postal.js'
import {coda} from './coda.js'
import {soundbox} from './sounds.js'
import {narration,cues} from './tell.js'
import {gaugeHint,undoPour,goal as tankGoal,capacity} from './cisterns.js'
import {fresh,press,release,cancel,simulate,tension,gradePull,stepDial,playCall,calls,heroes,grounded,targetSeat,tick,clamp,trajectory,beds,kindness} from './tide.js'
import {walkState,walk,jump,count,interact,returnToStreet,nearest,where,goals,windRide} from './roam.js'
import {walkHud,toLocal,distanceLabel} from './navigation.js'
import {speaker} from './narrators.js'
import {benchCue} from './little-cloud.js'
import {makeReel,readTime,artForShot,closing,opening,mood,label,terrain} from './reel.js'
import {keepsakes,rooms} from './keepsakes.js'
import {chapters,hints,tasks,verbs,tips} from './words.js'
import lines from './lines.json' with {type:'json'}
import './journey.css'
import './pencilled-sky.css'
import './story.css'
import './harbor.css'

const $=id=>document.getElementById(id)
const set=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v}
const put=(parent,tag,text='',cls='')=>{
 const node=document.createElement(tag)
 if(cls)node.className=cls
 node.textContent=text;parent.append(node);return node
}
function button(parent,txt,fn,cls='secondary'){
 const b=put(parent,'button',txt,cls);b.type='button'
 b.onclick=()=>{audio.unlock();audio.play('tick');fn()};return b
}
function link(parent,txt,href){const a=put(parent,'a',txt);a.href=href;return a}
const params=new URLSearchParams(location.search)
const embedded=window.parent!==window&&params.get('aboard')==='1'
const integrated=embedded
const streetWorld=i=>i===7||i===8
const hasFinds=i=>i<6||streetWorld(i)
const pocketCount=()=>integrated?(legacy?.short||legacy?.quick?7:8):6

const signal=(type,info={})=>{if(embedded)parent.postMessage({type,...info},location.origin)}
let sideView=false,moored=false,legacy=null,leg=null,done=[],tokens=Array(9).fill(0),friend=false,scout=false,side=null,sideSlot=0
let exchange=null,tracedSkies=0,makerMarks=0
let wave=0,chartRead=false,lampSeen=false,homeSeen=false,windowsHint=false,playedWithCat=false
const tabbyMet=()=>playedWithCat||!!(legacy?.tabby||((legacy?.found||0)&1))
const windPins=()=>tokens.reduce((sum,b)=>sum+(b&1)+(b>>1&1),0)
const oldCount=()=>((legacy?.found||0)>>>0).toString(2).replaceAll('0','').length
let world=$('world'),view,ready=false,isPaper=params.get('view')==='paper'
let mode='cover',s=fresh(0),visited=[],choices=[],found=Array(9).fill(0),r=null
let last=0,acc=0,sceneTime=0,age=0,hold=0,repeat=.42,orbit=false,dragX=null,dragY=0
let reel=null,pausedKind='',finding=null
let still=matchMedia('(prefers-reduced-motion:reduce)').matches,calm=still||params.get('calm')==='1'
const recordings=import.meta.env.MODE==='site'
let speechOn=recordings&&params.get('voz')!=='off'
const assisted=false
document.body.dataset.assist='explore'
const panel=$('panel'),paper=$('paper'),audio=soundbox(),letter=coda($('letter'))
const held=new Map(),journal=$('journal')
const idleClock=createIdleClock(),touching=listenForActivity(idleClock)
const onDeck=deckLife(),passersBy=flightVisits()
function clearIdle(){
 idleClock.reset()
 if(r)r.idle=null
 if(s)s.idle=null
 if(leg)leg.idle=null
}
function rest(now){
 if(still||panel.open||held.size||touching()||dragX!==null||movie())return clearIdle()
 // Wait at the helm, in a street or at a quiet workshop. A real motion
 // trial, a carried gust and a scripted landing always own the cast.
 if(mode==='sail'&&leg.leg!=='arrive'&&!leg.trial&&!leg.lowered&&!leg.air){
   const world=leg.to>=0?leg.to:leg.focus>=0?leg.focus:leg.from
   leg.idle=idleClock.sample(now,leg,world,leg.medium)
 }else if(mode==='roam'&&r&&!r.auto&&!r.sailing&&!r.trial&&!r.cinematic&&!r.air&&!r.lowered&&!r.quay?.active){
   r.idle=idleClock.sample(now,r,s.i)
 }else if(mode==='play'&&!s.done&&!s.held&&!s.lowered&&!s.flight&&!s.seed&&!s.demo&&!s.notch&&!s.wheel){
   s.idle=idleClock.sample(now,s,s.i)
 }else clearIdle()
}
const secret=()=>done.includes(5)
const isLetter=()=>['bridge','bench','promise','moving','end'].includes(mode)
const movie=()=>['intro','outro','invite','boarding','departure','moving'].includes(mode)
let ambienceLevel=.13
function updateSound(){
 const aboard=mode==='sail'||atCanal()
 const work=pausedKind==='side'?'side':r?.quay?.active?r.quay.d.phase:''
 const i=aboard?(leg.to>=0?leg.to:leg.from):s.i
 const medium=aboard?leg.medium:terrain[s.i]||'water'
 audio.ambience({mode:panel.open?'pause':aboard?'sail':mode,world:i,zone:r?.zone||'',medium,
    speed:aboard?Math.min(1,Math.abs(leg.vx)*.7+leg.speed*3):Math.min(1,Math.hypot(r?.moveX||0,r?.moveZ||0)),
    turn:aboard?leg.steer:r?.moveX||0,still,task:work,
    tension:mode==='play'&&i===0&&s.held?s.charge:undefined,
    volume:panel.open?0:ambienceLevel,story:voice.active||mode==='play'&&i===1})
}
addEventListener('pagehide',e=>{if(!e.persisted)audio.dispose()})
const voice=narration((state,key)=>{
 const b=$('listen');if(b){b.dataset.state=state;b.textContent=state==='playing'?'Replay voice':state==='error'?'Retry voice':'Listen'}
 if(state==='playing'&&(movie()||mode==='sail')&&key)set('subtitles',bookLine(key))
})
const say=ids=>{voice.stop();if(recordings&&speechOn&&!audio.muted&&ids.length)voice.tell(ids)}
function clear(){
 clearIdle()
 if(r)r.lowered=false
 if(leg)leg.lowered=false
 if(s)s.lowered=false
 held.clear();cancel(s);dragX=null;hold=0;repeat=.42
 document.querySelectorAll('button.active').forEach(b=>b.classList.remove('active'))
}
function focus(){
 if(['roam','play','sail','intro','outro'].includes(mode))world.focus({preventScroll:true})
 else document.activeElement?.blur()
}
function motionCue(){
 const walkUp=mode==='roam'
 const t=walkUp?r?.trial:mode==='sail'?leg?.trial:null
 const body=document.body.dataset,deck=$('deckMotion')
 deck.hidden=!(mode==='sail'&&t&&!t.passed)
 if(!t){
    if(body.trial){delete body.trial;delete body.reach}
    return
 }
 const reach=t.passed?'clear':t.ready?'ready':'near'
 if(body.trial!==t.move)body.trial=t.move
 if(body.reach!==reach)body.reach=reach
 if(walkUp){
   set('use','Back')
   set('target',sides[r.i][t.slot].title)
   set('compass',t.passed?'Ready to play':instruction(t.move))
   set('notebook',t.passed?'Through!':t.prompt+'  '+instruction(t.move))
   set('howWalk','Shift · Jump     Hold Z · Crouch     B · Step back')
   $('use').disabled=t.passed
   $('changeLead').disabled=true
 }else{
   set('deckMotion',t.move==='jump'?'Jump':'Crouch')
   deck.setAttribute('aria-label',t.prompt)
   if(t.ready||t.passed){
     set('pilot',t.passed?'Through!':instruction(t.move))
     set('seaHelp',t.passed?'Watch for the next light.':t.prompt)
     if(!t.passed)set('logbook',leg.gate+' / 3 lights · '+(t.move==='jump'?'A high fold':'A low garland'))
   }
 }
}
function stopRibbon(){
 if(!r?.trial)return
 r.trial=null;r.lowered=false;r.auto=null;r.focus=''
 r.note='Come back whenever you like.';r.noteTime=1.5
 motionCue();walkHud(r)
}
function go(m,seamless=false){
 exchange=null;clear();voice.stop();age=0;acc=0;mode=m;orbit=false
 if(!movie())reel=null
 if(mode!=='boarding'){$('wash').hidden=true;delete document.body.dataset.moons}
 if(!still&&!seamless&&['intro','moving','sail','play'].includes(m)){
    document.body.classList.remove('crossfade')
    void world.offsetWidth;document.body.classList.add('crossfade')
 }
 document.body.classList.remove('working')
 if(m!=='sail')document.body.classList.remove('midpoint')
 if(r&&!movie())r.cinematic=null
 draw();motionCue();focus()
 if(movie())lineStart()
 else if(mode!=='sail')say(cues(mode,s.i,choices,secret()))
}
function start(section='first'){
 choices=[];visited=[];done=[];found.fill(0);tokens.fill(0);s=fresh(0,calm);r=null
 friend=scout=chartRead=lampSeen=homeSeen=windowsHint=playedWithCat=false;tracedSkies=makerMarks=0
 if(section==='courtyard'){
   leg=firstLeg(calm);go('sail');chartLabels(leg);helm(leg,done,choices);wave=0;set('subtitles','')
 }else travel(-1)
}
function leaveFor(scene,area=''){
 if(!embedded||moored)return
 clear();voice.stop();audio.suspend();moored=true
 signal('wind-scene',{scene,area,tabby:tabbyMet(),route:scene==='sky'?[...done]:undefined,patched:!!(found[8]&2),ambienceLevel,sideView,speechOn,muted:audio.muted,calm,still,ribbons:windPins(),
   firstGift:legacy?.firstGift,wind:legacy?.wind,mirrors:legacy?.mirrors,lit:done.includes(7)?6:0})
}
function rejoin(section){
 moored=false;last=0;acc=0
 if(panel.open)close()
 audio.unlock()
 switch(section){
   case 'returnStreet':
      explore()
      r.note='Back on '+label[s.i]+'. Your finds are safe.';r.noteTime=2.2
      break
   case 'last':
      reel={mode:'moving',ids:['reunion','lastBox','morning'],total:0,clock:0,u:0,line:0}
      go('moving');break
   case 'reprise':draw();focus();break
   default:focus();voice.resume()
 }
}
function seaLine(id){
 set('subtitles',bookLine(id));say([id])
 wave=Math.max(readTime(id)+.8,5.36)
}
function perks(){
 return Math.min(20,windPins()+Number(!!legacy?.stars)+Number(!!(legacy?.found&2))+2*Number(!!(found[8]&2)))
}
function chart(from){
 leg=sail(from,done,choices,calm,perks(),integrated)
 leg.patched=!!(found[8]&2)
 if(from===-1&&!visited.length&&params.get('pier')==='jacarandas'){
   leg.x=leg.all.find(p=>p.id===4).x
   leg.medium='water'
 }
 leg.focus=nearPort(leg)
 go('sail',mode==='departure');chartLabels(leg);helm(leg,done,choices)
 if(from===-1){seaLine('s0');audio.play('knock')}
 else if(leg.midpoint&&!windowsHint){windowsHint=true;seaLine('s7')}
 else if(from===7&&!chartRead){chartRead=true;seaLine('beyond')}
 else if(from===5){lampSeen=true;seaLine('lampReturn')}
 else if(!secret()&&folded(choices,done)&&!lampSeen){lampSeen=true;seaLine('lamp')}
 else if(finished(done)&&!homeSeen){homeSeen=true;seaLine('lastPort')}
 else{wave=0;set('subtitles','')}
}
function shot(kind,ids,seconds){
 if(r)r.patched=!!(found[8]&2)
 reel={mode:kind,ids,total:0,clock:0,u:0,line:0,seconds}
 if(r){r.auto=null;r.leap=null;r.air=r.vy=r.vx=r.vz=r.moveX=r.moveZ=r.duck=r.duckSpeed=0}
 if(r)r.cinematic={kind:kind==='invite'?'come':kind==='boarding'?'board':kind==='outro'?'glass':'leave',u:0}
 go(kind)
}
function travel(from=s.i){
 if(!integrated||from<0){chart(from);return}
 if(!r||r.i!==from||r.zone==='inside')r=walkState(from,found[from])
 if(streetWorld(from)&&!r.quay)r.quay=quay(from,legacy)
 if(from===8&&!done.includes(8)){
    if(!readyBoat(r))return
    shot('invite',['footsteps','join']);return
 }
 r.auto=null;r.focus='';r.vx=r.vz=r.moveX=r.moveZ=r.air=r.vy=0
 shot('departure',[],still?.74:2.74)
}
function switchSky(show){
 if(!familiarSky(leg,done,show))return
 voice.stop();wave=0;set('subtitles','')
 chartLabels(leg);helm(leg,done,choices);focus()
}
function castOff(){
 if(mode!=='sail'||panel.open)return
 audio.unlock()
 if(leg.leg==='arrive'){dock();return}
 if(leg.leg==='cross'){openWater();return}
 if(setCourse(leg)){
    chartLabels(leg)
    leg.guide=scout
    const id=leg.to
    audio.play(leg.medium==='water'?'stream':'fly')
    if(leg.openSky){wave=0;voice.stop();set('subtitles','')}
    else if(leg.solo)seaLine('rise')
    else if(leg.midpoint)seaLine('passage')
    else if(integrated&&id===6)seaLine('homeN')
    else if(leg.from!==-1||age>6.7)seaLine(id===0?'kiteSail':'s'+id)
    helm(leg,done,choices)
 }
 focus()
}
function openWater(){
 if(mode!=='sail')return
 if(leg.leg==='choose'&&leg.openSky){switchSky(false);return}
 if(leg.leg!=='cross')return
 turnBack(leg);if(leg.openSky){switchSky(false);return}
 voice.stop();wave=0;set('subtitles','')
 chartLabels(leg);helm(leg,done,choices);focus()
}
function seaTick(dt){
 const d=direction()
 acc+=dt
 leg.calm=calm;leg.still=still
 while(acc>=tick){acc-=tick;sailStep(leg,d.x,d.z<0,d.z>0)}
 landfall(leg,dt,key=>audio.play(key))
 for(const f of leg.events)audio.play(f)
 leg.events.length=0
 wave-=dt
 if(wave<0&&!voice.active)set('subtitles','')
 helm(leg,done,choices)
 if(leg.leg==='arrive'&&leg.age>1.51&&(!voice.active||leg.age>8))dock()
}
function dock(){
 const id=leg.to
 if(id===-1)return
 if(done.includes(id)){
    s=fresh(id,calm);r=null;sceneTime=0;explore()
    r.note='Welcome back. Your discoveries are still here.';r.noteTime=3
 }else enter(id)
}
function enter(i){
 s=fresh(i,calm);r=null;sceneTime=0
 if(!visited.includes(i))visited.push(i)
 if(i!==6){
   r=walkState(i,found[i]);r.assisted=assisted;r.tracing=tracedSkies;r.met=friend;r.guide=scout;r.tokens=tokens[i];r.cleared=done.includes(i)
   if(streetWorld(i))r.quay=quay(i,legacy)
   r.cinematic={kind:'arrival',u:0};s.walk=r
 }
 if(r)r.lead=crewAt(r)
 if(i===8)r.tabbyMet=tabbyMet()
 if(i===7||i===8)reel={mode:'intro',ids:i===8?['@t1','@roofIntro','rafters']:['@w1','@glass','glassN'],total:0,clock:0,u:0,line:0}
 else reel=makeReel('intro',i,i,secret())
 if(i===6&&integrated)reel.ids.unshift(!legacy?.wind?'landHome':legacy.wind===3?'@bothHome':legacy.firstGift===1?'@millHome':'@bakerHome')
 if(integrated&&i<5&&!done.some(k=>k<5))reel.ids.unshift('page')
 go('intro')
}
function markDone(){
 if(!done.includes(s.i))done.push(s.i)
}
function goHome(restart=false,{replay=false}={}){
 const settings={muted:audio.muted,sideView,speechOn}
 if(replay)Object.assign(settings,{replay,calm,still,ambienceLevel,paper:isPaper})
 if(embedded){
   moored=true;clear();voice.pause();audio.suspend()
   paper.querySelector('video')?.pause()
   signal('wind-home',{restart,...settings})
 }
 else if(replay){
   const entry=new URL(firstHref(),location.href)
   entry.search=location.search
   location.replace(courtyardURL(entry,settings,true).href)
 }
 else location.assign(firstHref())
}
function handOver(){
 if(mode!=='roam'||!r||r.sailing||r.cinematic||r.trial||r.quay?.active||r.panorama)return
 if(r.i===8&&!r.cleared){r.note='Nico is still at home with the fan.';r.noteTime=2;return}
 if(r.i===7&&r.quay?.started&&!r.cleared){
    r.note='Nico takes the first mirror. Lía answers at the other.';r.noteTime=2.5;return
 }
 r.preferred=r.lead==='nico'?'lia':'nico';r.lead=r.preferred
 r.note=names[r.lead]+' takes the lead.';r.noteTime=1.82
 audio.play('tick');walkHud(r);focus()
}
function callBird(){
 if(!friend){
   const tip='Meet the hummingbird by the flowers. Look for it on the map.'
   if(mode==='sail'){leg.notice=tip;leg.noticeTime=3.4}
   else if(mode==='roam'&&r){r.note=tip;r.noteTime=3.4;walkHud(r)}
   else if(mode==='play'){s.birdNote=tip;s.birdUntil=s.t+3.4}
   return
 }
 if(mode==='play'){
   scout=!scout;if(r)r.guide=scout
   s.birdNote=scout?'The hummingbird is here.':'The hummingbird is resting. Press C to call it back.'
   s.birdUntil=s.t+2.36
   audio.play(scout?'bird':'tick');focus();return
 }
 if(mode==='sail'){
   scout=!scout;leg.guide=scout&&leg.leg==='cross'
   leg.notice=scout?'The hummingbird will wait by the next light.':'The hummingbird is resting.'
   leg.noticeTime=2.8;audio.play(scout?'bird':'tick');focus()
   return
 }
 if(!r)return
 scout=!scout;r.guide=scout
 r.note=scout?'Watch the hummingbird fly toward the next clue.':'The hummingbird is resting. Call it with C.'
 r.noteTime=3.5
 audio.play(scout?'bird':'tick')
 walkHud(r);focus()
}
function linger(){
 explore()
 r.note=lines.wait;r.noteTime=readTime('wait')+.6
 say(['wait'])
}
function explore(){
 if(s.i===6){begin();return}
 if(!r||r.i!==s.i)r=walkState(s.i,found[s.i])
 if(streetWorld(s.i)&&!r.quay)r.quay=quay(s.i,legacy)
 if(r.i===8)r.tabbyMet=tabbyMet()
 r.cinematic=null;r.lead=crewAt(r);r.patched=!!(found[8]&2)
 s.walk=r;r.auto=null;r.assisted=assisted;r.tracing=tracedSkies;r.met=friend;r.guide=scout;r.tokens=tokens[s.i];r.cleared=done.includes(s.i);go('roam')
}
function begin(){
 s=fresh(s.i,calm);s.tools=found[s.i]||0;go('play')
}
function conclude(){
 reel=makeReel('outro',s.i,s.i,secret());go('outro')
}
const atCanal=()=>mode==='boarding'&&reel?.line>=3
const canalLines=['canalRun','moonsN','worldFold','skyPieces']
function arriveAtCanal(){
 leg=sail(8,[8],choices,calm,perks(),true)
 leg.focus=nearPort(leg);leg.patched=!!(found[8]&2)
 leg.still=still;leg.reveal={index:0,progress:0,still};cameraLabel()
 document.body.dataset.moons='canal'
 $('ports').replaceChildren()
 set('skip','Take the helm →');audio.play('stream')
}
function lineStart(){
 const id=reel.ids[reel.line]
 set('subtitles',id?bookLine(id):'');say(id?[id]:[]);reel.clock=0
 if(id){
   if(atCanal()){
     if(reel.line===3)arriveAtCanal()
     leg.reveal.index=reel.line-3;leg.reveal.progress=0
     set('place',['Below the aqueduct','Five little moons','A map unfolds','A pocket of sky'][reel.line-3])
   }
   set('timing',(mode==='intro'?'Prologue':mode==='outro'?'Epilogue':mode==='moving'?'The move':atCanal()?'On the canal':'At the pier')+'  ·  '+speaker(id))
   if(mode==='moving')set('place',['The little bridge','The last box','Morning'][reel.line])
 }
}
function invite(){
 reel.waiting=true
 if(r)r.cinematic={kind:'wait',u:1}
 set('subtitles',bookLine('join'));set('skip','Make room for Nico · Space')
 $('timeline').firstElementChild.style.width='100%'
 document.body.dataset.invite='ready'
}
function continueFilm(){
 if(!reel)return
 if(mode==='invite'){
    if(!reel.waiting){
      if(reel.line===0){reel.line=1;lineStart()}
      invite();return
    }
    delete document.body.dataset.invite
    audio.play('knock');shot('boarding',['s0','promiseN','promiseL',...canalLines]);return
 }
 if(mode==='moving'){go('end');return}
 if(mode==='boarding'||mode==='departure'){
    if(mode==='boarding'){
       // An explicit skip at the pier still shows why the map becomes the sky.
       if(!atCanal()){reel.line=3;lineStart();return}
       markDone();delete leg.reveal
       go('sail',true);wave=0;set('subtitles','');return
    }
    chart(s.i);return
 }
 if(mode==='intro')explore()
 else if(mode==='outro'){
    if(s.i===7){markDone();travel(7)}
    else{if(s.i>=4&&s.i<6)markDone();go('resolve')}
 }
}
function filmTick(dt){
 const f=reel
 if(f.waiting)return
 f.total+=dt;f.clock+=dt
 const id=f.ids[f.line],n=Math.max(1,f.ids.length)
 const target=f.seconds||Math.max(1.9,voice.active&&Number.isFinite(voice.duration)&&voice.duration>0?voice.duration+.33:readTime(id))
 f.u=Math.max(f.u,clamp((f.line+Math.min(.999,f.clock/target))/n))
 if(r?.cinematic)r.cinematic.u=mode==='boarding'?Math.min(1,f.u*n/3):f.u
 if(mode==='boarding'){
    const local=clamp(f.u*n-f.line)
    if(atCanal())leg.reveal.progress=local
    const wash=still?0:f.line===2?clamp((local-.9)/.1):f.line===3?clamp(1-local/.115):0
    $('wash').hidden=wash<=.001;$('wash').style.opacity=String(wash*wash*(3-2*wash))
 }
 $('timeline').firstElementChild.style.width=(f.u*100).toFixed(1)+'%'
 if(f.clock>=target&&(!voice.active||f.clock>Math.max(target+2,14))){
   if(f.line+1>=n){if(mode==='invite')invite();else continueFilm()}
   else{f.line++;lineStart()}
 }
}
function actionHere(){
 const q=r.quay
 if(!q)return
 if(q.active)engage(r,r.near)
 else if(r.near)engage(r,r.near)
 drainQuarter()
}
function drainQuarter(){
 const q=r.quay
 if(!q)return
 if(legacy){
   if(r.i===8){legacy.firstGift=q.d.firstGift;legacy.wind=q.d.windMask}
   else legacy.mirrors=q.d.lensMask
 }
 for(const event of q.events){
    if(event==='reveal'){
       shot('outro',['@w2','s8','pathsN']);continue
    }
    if(event.startsWith('@')){say([event]);r.note=bookLine(event);r.noteTime=readTime(event)+.5}
    else audio.play(event)
 }
 q.events.length=0
}
function use(){
 if(!r||r.sailing||r.trial)return
 if(r.quay?.active){actionHere();return}
 if(r.auto){r.auto=null;r.focus='';r.vx=r.vz=0;return}
 if(!r.near){requestStep(r,assisted?nearest(r):null);return}
 if(r.i===8&&r.near.id==='find1'&&!(r.found&2)){
   finding={...r.near,index:8};show('patch');return
 }
 const kind=interact(r)
 if(kind==='cat'){
   const met=tabbyMet()
   playedWithCat=r.tabbyMet=true;r.tabbyAt=r.age
   r.note=met?'One more roll of the thread.':'A paw caught the thread and rolled it back.'
   r.noteTime=2.83
   audio.play('silk');walkHud(r)
 }else if(kind==='bird'){
   if(friend){callBird();return}
   friend=true;r.met=true;r.guide=scout=assisted;audio.play('bird');show('bird')
 }else if(kind==='side'){
   sideSlot=r.near.slot
   if(r.tokens&(1<<sideSlot)){show('side');return}
   clear()
   r.vx=r.vz=r.moveX=r.moveZ=0
   r.trial=ribbonMotion(r.i,sideSlot)
   r.noteTime=0;walkHud(r);motionCue()
 }else if(kind==='neighbor'||kind==='mirror'){
   const mark=r.near?.id==='baker'&&(r.quay.d.windMask&2)?1:
     r.near?.id==='westMirror'&&(r.quay.d.lensMask&1)?2:0
   if(mark){
     makerMarks|=mark
     r.note=mark===1?'A tiny face on the bread counter. I copied it onto our map.':
       'A smiling tile below the mirror. There’s a print on our map.'
     r.noteTime=4.2;audio.play('pencil');walkHud(r)
   }else actionHere()
 }else if(kind==='jetty'){
    if(streetWorld(s.i)&&!readyBoat(r)){
      r.note=s.i===8?'A sheet is caught in the pulley. Visit the clothesline first.':'The lighthouse needs the two mirrors.'
      r.noteTime=3.7;if(assisted)r.auto=nearest(r)
    }else travel()
    return
 }
 else if(kind==='find'){
    found[s.i]=r.found
    const n=r.clue,[verb,effect,sound]=toolAt(r.i,n.bit)
    r.note=effect;r.noteTime=5
    audio.play(sound)
    if(!(r.i===1&&n.bit===1))say(['h'+r.i+Math.log2(n.bit)])
    walkHud(r)
 }else if(kind==='puzzle'){
   if(streetWorld(s.i)&&r.cleared)travel()
   else if(streetWorld(s.i)){
      if(s.i===8&&r.quay.d.windMask===3)aim(r.nodes.find(n=>n.id==='jetty'))
      else actionHere()
   }
   else begin()
 }
 else if(kind==='locked'){
   r.note='Two keepsakes open the square. Follow the glowing diamonds.'
   r.noteTime=2.4;if(assisted)r.auto=nearest(r)
 }else if(kind==='ride')audio.play('wind')
 else if(kind==='inside'||kind==='exit')audio.play('tick')
}
function back(){
 if(mode==='roam'&&r?.trial){stopRibbon();return}
 if(mode==='roam'&&r?.quay?.active){releaseQuay(r);return}
 if(mode==='sail')openWater()
 else if(mode==='play'&&s.i!==6)explore()
 else if(mode==='roam'&&!r.sailing){
   if(r.zone==='inside')returnToStreet(r);else windRide(r,true)
   audio.play('wind')
 }
}
function aim(node){
 if(!node||!r||r.sailing||r.trial)return
 openRoute(r,node)
}
function cameraLabel(){
 const modeLabel=sideView?'2.5D':'3D',target=sideView?'3D':'2.5D'
 const b=$('perspective')
 b.hidden=isPaper||isLetter()
 b.textContent=modeLabel
 b.title=modeLabel+' view. Switch to '+target+' (V)'
 b.setAttribute('aria-label',b.title)
 b.setAttribute('aria-pressed',String(!sideView))
 document.body.dataset.camera=isPaper?'illustrated':modeLabel
 if(r)r.sideView=!isPaper&&sideView
 if(leg)leg.sideView=!isPaper&&sideView
 if(!isPaper)$('lens').title='Cycle 3D cameras (X)'
 else $('lens').title='Cycle illustrated views (V)'
}
function togglePerspective(){
 if(isPaper||isLetter())return
 if(r?.panorama){vista(false);sideView=true}
 else sideView=!sideView
 // Do not clear any held actions here: the fan, the boat and the guided walk
 // must carry on through a change of projection.
 if(sideView)orbit=false
 dragX=null
 cameraLabel()
 if(mode==='play')hud()
 if(mode==='roam')walkHud(r)
 focus()
}
function look(){
 clear()
 if(mode==='roam'){
   const fromSide=sideView&&!isPaper
   sideView=false
   r.view=fromSide?0:(r.view+1)%4;r.turn=0;r.pitch=0
   r.note=['Following the trail','Near the ground','Looking down','Along the horizon'][r.view];r.noteTime=1.3
 }else if(mode==='play'){sideView=false;orbit=!orbit;hud()}
 cameraLabel()
 focus()
}
const firstHref=()=>(import.meta.env.DEV?'/':'../')+(isPaper?'?view=paper':'')
function draw(){
 document.body.dataset.mode=mode;document.body.dataset.edition=isPaper?'paper':view?.api||'webgl'
 document.body.dataset.adapter=view?.vendor||''
 cameraLabel()
 const i=s.i,ch=chapters[i],actions=$('actions'),extra=$('extra')
 $('reader').hidden=movie()||mode==='sail'||mode==='roam'||mode==='play'
 $('film').hidden=!movie()&&mode!=='sail';$('walk').hidden=mode!=='roam';$('game').hidden=mode!=='play'
 $('letter').hidden=!isLetter();$('letter').ariaLabel='Paper bridge between our new home and Tepic'
 if(isLetter()){
    if(!isPaper){$('letter').width=1240;$('letter').height=860}
    paintLetter()
 }
 $('letter').style.cursor=mode==='bridge'?'crosshair':mode==='end'?'pointer':'default'
 $('letter').tabIndex=mode==='end'?0:-1
 if(mode==='promise')$('letter').ariaLabel='One last turn from the steps to the lantern across the canal'
 if(mode==='moving')$('letter').ariaLabel='The children meet, pack their boat and leave Tepic together'
 if(mode==='end'){
    $('letter').setAttribute('role','button')
    $('letter').ariaLabel='Two windows in our new home. After the last line, tap either window and listen for the answer.'
    $('letter').title='Tap a window. Wait for a reply.'
 }else{
    $('letter').removeAttribute('role');$('letter').removeAttribute('title')
 }
 if(!exchange)delete $('letter').dataset.knock
 if(mode!=='sail')world.ariaLabel=label[i]+' · '+heroes[i]
 $('sound').classList.toggle('muted',audio.muted)
 $('sound').ariaLabel=audio.muted?'Enable sound':'Mute'
 $('constellation').replaceChildren()
 for(const k of landingOrder(visited,integrated,legacy?.quick||legacy?.short)){
   const pin=put($('constellation'),'i','',(done.includes(k)?'on ':'')+(i===k?'now ':'')+(k===5?'fold':''))
   if(done.includes(k)){
      const symbol=put(pin,'canvas')
      symbol.width=symbol.height=96
      mark(symbol.getContext('2d'),k,48,48,1.926,legacy?.firstGift)
      pin.title=label[k];symbol.setAttribute('aria-hidden','true')
   }
 }
 actions.replaceChildren();extra.replaceChildren()
 const primary=(txt,fn)=>button(actions,txt,fn,'primary')
 const small=(txt,fn)=>button(extra,txt,fn,'')
 const name=(i===5?'Hidden world':i===6?'At home':'Landing '+(1+visited.filter(k=>k!==5).indexOf(i)))+'  ·  '+heroes[i]
 set('eyebrow',name);set('title',label[i]);$('title').hidden=mode==='end'
 set('intro','');set('line','')
 $('tiller').hidden=mode!=='sail'
 $('skip').hidden=!movie()
 if(mode==='sail'){
   chartLabels(leg);helm(leg,done,choices)
   return
 }
 if(movie()){
   set('timing',mode==='intro'?'Prologue  ·  '+heroes[i]:mode==='invite'?'At the pier · Lía':mode==='boarding'?'Two seats · Lía + Nico':mode==='departure'?'Under way':'Epilogue  ·  '+heroes[i])
   set('place',mode==='boarding'?'A seat for Nico':mode==='departure'?'Leaving '+label[i]:label[i])
   set('skip',mode==='intro'&&i!==6?'Explore →':mode==='invite'?(reel.waiting?'Make room for Nico · Space':'At the boat →'):mode==='departure'?'Open sky →':mode==='boarding'?'To the canal →':'Continue →')
   $('timeline').firstElementChild.style.width='0%'
   return
 }
 switch(mode){
  case 'cover':
   set('eyebrow','A story from Tepic, Mexico')
   set('title','Lend Me ');$('title').append(document.createElement('br'));put($('title'),'em','the Wind')
   set('intro','Our little boat has room for two.')
   primary('Take the helm',start)
   link(extra,'From the courtyard',firstHref())
   small('How to sail',()=>show('help'))
   break
  case 'roam':
   walkHud(r);break
  case 'play':
   set('chapter',label[i]);set('who',heroes[i]);$('leave').hidden=i===6;hud();break
  case 'resolve':
   set('intro',closing(i,secret()).map(key=>lines[key]).join('\n'))
   if(i<4){
     set('line',lines[i+'d0'])
     ch.choices.forEach((a,k)=>button(actions,a,()=>{choices[i]=k;markDone();if(i===2&&k===1&&!friend){friend=true;scout=assisted}go('after')}))
   }else if(i===6){
     set('title','Your turn, Lía.');set('intro',lines['6c1']);set('line',secret()?lines.extra:'')
     primary('Turn the map over',()=>go('bridge'))
   }else primary('Back to the boat',()=>travel())
   if(i<6)small('Explore a little longer',linger)
   small('Replay epilogue',conclude)
   break
  case 'after':{
   const k=(!integrated||done.includes(7))&&folded(choices,done)&&!secret(),lights=kindness(choices)
   set('intro',lines[i+(choices[i]?'f0':'e0')])
   set('line',k?'A lamp flickered to life in the fold of our map.':'')
   set('eyebrow',(lights[0]?'◆ ':'◇ ')+'Nico     '+(lights[1]?'◆ ':'◇ ')+'Lía')
   primary('Back to the boat',()=>travel())
   small('Explore a little longer',linger)
   small('Change my choice',()=>go('resolve'))
   break
  }
  case 'bridge':
   set('eyebrow','At the kitchen table');set('title','A paper bridge')
   set('intro',lines.p0+'\n'+lines.p1);set('line',lines.p2)
   primary('Draw a little arrow',arrow);break
  case 'bench':
   set('eyebrow','A corner of Tepic');set('title',lines.p3);set('intro',lines.p4);set('line',lines[secret()?'p6':'p5'])
   primary(integrated?'Back to the steps':'The next morning',()=>integrated?go('promise'):go('end'));break
  case 'promise':
   set('eyebrow','Tepic  ·  The courtyard');set('title','As far as the lantern')
   set('intro',lines.canal);set('line',lines.remindN)
   primary(done.includes(8)?'Keep my promise':'Give Nico a turn',()=>leaveFor('hands'));break
  case 'end':{
   set('eyebrow','The end   ·   Lía and Nico');set('intro',age>=7.12?lines.p7+' '+lines.p8:lines.p7);set('line',age>=7.12?lines.p9:lines.p8)
   primary('My journey',()=>show('map'));button(actions,'My little arrow',()=>show('postcard'))
   const replay=put(extra,'div','','tibo-return')
   const tip=put(replay,'div','','tibo-note')
   const mark=put(tip,'canvas')
   mark.width=196;mark.height=70;mark.setAttribute('aria-hidden','true')
   pencil(mark.getContext('2d'),1,{icon:true})
   put(tip,'span','Tibo saved a blank page. Back to the courtyard?').id='tiboInvitation'
   const reset=button(replay,'Reset',()=>goHome(true,{replay:true}),'tibo-reset')
   reset.id='resetStory'
   put(replay,'span','Start a new story from the courtyard. This replaces the finished journey.','sr').id='resetStoryHelp'
   reset.setAttribute('aria-describedby','tiboInvitation resetStoryHelp')
   if(recordings)small('Watch film',()=>show('movie'))
   small('Credits',()=>show('about'));if(integrated)small('Look up at the stars',()=>leaveFor('sky'))
   break
  }
 }
 if(recordings&&cues(mode,i,choices,secret()).length){
   const listen=small('Listen',()=>{
      if(mode==='end'){age=0;exchange=null;set('intro',lines.p7);set('line',lines.p8)}
      if(audio.muted){audio.toggle();draw()}
      speechOn=true;say(cues(mode,i,choices,secret()))
   })
   listen.id='listen'
 }
 $('reader').scrollTop=0
}
function renderEnding(dt){
 const moving=mode==='moving',part=moving?reel.ids[reel.line]:mode
 const u=moving?clamp(reel.u*reel.ids.length-reel.line):clamp(age/8)
 const rect=$('letter').getBoundingClientRect()
 const slot={x:(rect.left+rect.width/2)/innerWidth,y:(rect.top+rect.height/2)/innerHeight,width:rect.width/innerWidth,height:rect.height/innerHeight}
 const shot={part,tabby:tabbyMet(),u:still?1:u,t:moving?reel.clock:age,still,slot,route:done,secret:secret(),first:legacy?.firstGift||1,
   knock:exchange?{who:exchange.who,elapsed:age-exchange.start,still}:null}
 if(moving){
   const fade=still?0:Math.max(reel.line>0?clamp(1-u/.086):0,reel.line<2?clamp((u-.929)/.071):0)
   $('wash').hidden=fade<=.001;$('wash').style.opacity=String(.86*fade*fade*(3-2*fade))
 }
 try{view.render(shot,shot.t,'finale',dt,0,false,still,false)}
 catch(error){if(view.api!=='webgpu')throw error;restoreGL(error.message)}
}
function paintLetter(){
 if(!isPaper)return
 const knock=exchange?{who:exchange.who,elapsed:age-exchange.start,still}:null
 letter(mode,still?8.58:age,secret(),1,legacy?.firstGift,legacy?.wind,done,knock,reel,tabbyMet())
}
function arrow(){audio.play('pencil');go('bench')}
function tapWindow(who){
 if(mode!=='end'||panel.open||age<7.96||exchange&&age-exchange.start<1.68)return
 audio.unlock();audio.play('knock');exchange={who,start:age,answered:false}
 $('letter').dataset.knock=who;paintLetter()
}
$('letter').onclick=e=>{
 if(mode==='bridge'){arrow();return}
 const rect=$('letter').getBoundingClientRect()
 tapWindow(e.clientX-rect.left<rect.width*.5?'nico':'lia')
}
$('letter').onkeydown=e=>{
 if(mode!=='end')return
 if(['ArrowLeft','ArrowRight','Space','Enter'].includes(e.code)){
   e.preventDefault();e.stopPropagation()
   if(!e.repeat)tapWindow(e.code==='ArrowRight'?'lia':'nico')
 }
}

function hud(){
  const i=s.i,p=Math.min(s.phase,2),meter=$('gauge')
  let action=verbs[i],gauge=''
  if(i===5)set('who',names[leadOf(i,p)]+' · Stool')
 const tag=a=>'<span class="meter">'+a+'</span>'
  const power=()=>'<span class="track"><i style="width:'+Math.round(s.charge*100)+'%"></i></span>'
  const count=tag(Math.min(s.phase+1,3)+' / 3')
  const switches=(list)=>list.map((x,j)=>'<span class="'+(j===s.select?'selected':'')+'">'+x+'</span>').join(' · ')
  if(i===0){
    const q=s.launch?.charge??s.charge
    const state=gradePull(q)
    const meter='<span class="track reel-meter" data-zone="'+state+'" style="--low:'+tension.low*100+'%;--span:'+((tension.high-tension.low)*100)+'%;--mark:'+(q*100)+'%"><i></i></span>'
    gauge=count+tag('Tension'+meter)
  }else if(i===1){
    gauge=tag(calls[p].map((x,j)=>'<span class="'+(s.echo>j?'ok':s.echo===j?'next':'')+'">'+(x+1)+'</span>').join(' › '))+tag('Bell '+switches([1,2,3]))
  }else if(i===2){
    action=s.wheel?'Lifting…':s.pour?'Pouring…':s.select===3?'Release':'Pour'
    const levels=s.levels.map((a,j)=>'<span class="'+(a===tankGoal?'ok':'')+'">'+(Number.isInteger(a)?a:a.toFixed(1))+'/'+capacity[j]+'</span>')
    gauge=tag(levels.join(' · ')+' L')+tag(switches(['A','B','C','Wheel']))
  }else if(i===3){
    gauge=count+tag(['Cup','Clock','Fan'][p]+' · '+(s.turns[p]===0?'✓':s.turns[p]*30+'°'))
  }else if(i===4){
    set('who',names[leadOf(4,p)]+(p===1?' · Seeds':' · Fan'))
    gauge=count+tag(['Old yard','New yard','Meeting place'][p]+power())
  }else if(i===5){
    gauge=count+tag('Stool '+(s.bench+1)+' / 8')
  }else{
    action=!s.checked?'Crouch':s.duck>=.21?'Rising…':'Mark'
    gauge=tag(!grounded(s)?'On tiptoe…':!s.checked?'Check both heels':s.duck>=.21?'Heels down':'Now')
  }
  const feedback=s.done?'Done!':s.hint?hints[s.hint]:s.birdUntil>s.t?s.birdNote:
     i===0&&s.held&&gradePull(s.charge)==='ready'?'Release!':
     i===1&&s.demo?'Listen to the call…':
     i===2?gaugeHint(s):
     i===4&&s.held&&Math.abs(trajectory(s).land-beds[p])<(calm?.92:.47)?'Release!':
     s.tries>=2?'Press H or tap ? for a hint.':''
  // Announce meaningful steps. Never stream the moving charge percentage to a screen reader.
  const status=[
    'Hoop '+(p+1)+(s.held&&gradePull(s.charge)==='ready'?'. Release now.':''),
    'Bell '+(s.select+1)+'. Pattern '+calls[p].map(n=>n+1).join(', ')+'. '+s.echo+' / '+calls[p].length,
    (['Gate A','Gate B','Return C','Wheel'][s.select])+(s.gate<0?' · '+s.levels.join(', ')+' litres':' · Flow'),
    'Shadow '+(p+1)+' · '+s.turns[p]*30+'°',
    'Seed '+(p+1),
    'Stool '+(s.bench+1)+' / 8 · '+'Sunset '+(p+1),
    s.checked?'Heels down. Mark with Space.':grounded(s)?'Crouch with Z to check both heels.':'On tiptoe'
  ][i]
  set('progress',s.done?'':status)
  const aside=i===5&&s.benchLine&&s.t<s.benchUntil&&!s.hint
  set('feedback',orbit?'Drag or use arrows. Tap the eye to play.':aside?'Nico · '+lines[s.benchLine]:feedback)
  set('goal',orbit?'Free camera':i===6&&s.checked?'Heels down. Draw the line.':tasks[i])
  if(meter.dataset.last!==gauge){meter.innerHTML=gauge;meter.dataset.last=gauge}
  const key=i===6&&!s.checked&&!orbit?'Z':'Space'
  action=orbit?'Return':s.held&&[0,4].includes(i)?'Release':action
  const inner=action+' <kbd>'+key+'</kbd>'
  if($('action').dataset.last!==inner){$('action').innerHTML=inner;$('action').dataset.last=inner}
  $('replayCall').hidden=orbit||i!==1||!(s.tools&1)||s.done
  $('replayCall').disabled=!!s.demo||s.wait>0
  $('undoPour').hidden=orbit||i!==2||!!s.wheel
  $('undoPour').disabled=!!s.pour||!s.history?.length
  $('left').hidden=$('right').hidden=i===6&&!orbit
  $('view').setAttribute('aria-pressed',String(orbit))
}


function close(){
 side?.destroy();side=null
 paper.querySelector('video')?.pause()
 if(panel.open)panel.close()
 if($('detail'))paper.replaceChildren()
 if(['keepsake','bird','patch','patched'].includes(pausedKind))voice.stop()
 else voice.resume()
 clear();last=0;acc=0;pausedKind='';focus()
}
function show(kind){
 if(r?.trial&&mode==='roam'&&kind==='map')stopRibbon()
 side?.destroy();side=null
 clear()
 if(!panel.open)voice.pause()
 if(pausedKind==='keepsake')voice.stop()
 paper.replaceChildren();$('agent').hidden=true;pausedKind=kind
 put(paper,'div','Lend Me the Wind','tag')
 const title=txt=>put(paper,'h2',txt)
 const para=txt=>put(paper,'p',txt)
 const row=()=>put(paper,'div','','row')
 const resume=(txt,fn)=>button(row(),txt,()=>{close();fn?.()},'primary')
 const nav=(txt,how)=>button(row(),txt,()=>show(how),'textlink')
 switch(kind){
  case 'patch':{
   title('Mend the sail')
   side=stitchSail(paper,{back:close,still,play:k=>audio.play(k),done:()=>{
      useKeepsake(r,finding);found[8]=r.found;r.patched=true;audio.play('spark')
      show('patched')
   }})
   say(['h81']);break
  }
  case 'patched':{
   title('A stronger sail')
   para(lines.stitched);para('The teal patch stays on the boat. Every light now catches a wider current.')
   resume('Keep walking');say(['stitched']);break
  }
  case 'side':{
   const j=sideSlot,i=s.i,item=sides[i][j]
   title(item.title)
   const space=put(paper,'div','','sideSurface')
   side=sideGame(space,i,j,{calm,still,back:close,play:key=>audio.play(key),won:()=>{
     const old=tokens[i];tokens[i]|=1<<j;r.tokens=tokens[i]
     if(!$('ribbonWin')){
       const note=put(paper,'p',old===tokens[i]?'You already have this ribbon.':'Ribbon earned. The next crossing has wider lights.','log')
       note.id='ribbonWin';return resume('Keep walking')
     }
   }})
   break
  }
  case 'bird':
   title('A little scout')
   para(lines.nest);para('It flies toward your next clue on foot and the next lantern at sea. Press C or tap Rest bird to give it a break. At sea, you can also call it from the pause menu.')
   if(assisted){
     resume('Follow the hummingbird');button(row(),'Let it rest',()=>{close();if(scout)callBird()})
   }else{
     resume('Keep exploring')
     button(row(),'Ask for a hint',()=>{close();if(!scout)callBird()})
   }
   say(['nest']);break
  case 'postcard':
   title('My little arrow');postcard(paper,secret(),true,legacy?.firstGift,legacy?.wind,done);break
  case 'keepsake':{
   showStamp(paper,finding.index??s.i,finding.bit)
   title(finding.label)
   para(finding.story)
   put(paper,'p',finding.clue,'log')
   const idx=finding.index??s.i
   const key='h'+idx+Math.log2(finding.bit)
   para(toolAt(idx,finding.bit)[1])
   const options=row()
   button(options,'Close',close,'primary')
   button(options,'Listen',()=>{if(audio.muted){audio.toggle();draw()};speechOn=true;say([key])})
   nav('My journey','map')
   say([key]);break
  }
  case 'book':{
   const chapters=pages({done,choices,first:legacy?.firstGift,wind:legacy?.wind,mode})
   side=storyReader(paper,chapters,legacy?.firstGift,still,()=>{
     audio.unlock()
     if(audio.muted){audio.toggle();draw()}
   },()=>show('map'))
   break
  }
  case 'maker':{
    title('The maker’s tile')
    const stamp=put(paper,'img')
    stamp.src=genURL;stamp.width=42;stamp.height=42;stamp.alt='GEN, the little face inside a hexagon'
    stamp.style.cssText='background:#FEFEEA;border-radius:6px;padding:3px'
    para(makerMarks===3?'The baker and the mirror keeper had the same little tile. Two streets, one workshop.':
      makerMarks===1?'There was a little face in the corner of the bread counter. I wonder what else they made.':
      'Under the west mirror, a little face looked back. I wonder what else they made.')
    put(paper,'p','GEN · Transgenia · Tepic, Nayarit','log')
    nav('Back to the map','map')
    break
  }
  case 'pencilled':{
    title('Four pencilled skies')
    const gifts=r?.i===8?r.quay?.d:null
    side=skyBook(paper,{worlds:visited,traced:tracedSkies,still,aboard:done.includes(8),
      first:gifts?.firstGift??legacy?.firstGift,wind:gifts?.windMask??legacy?.wind,
      complete:(mask,newMark)=>{
        tracedSkies=mask;if(r)r.tracing=mask
        if(newMark)audio.play('pencil')
      },back:()=>show('map')})
    break
  }
  case 'first-gust':{
   title('Our first gust')
   side=gustBook(paper,legacy.firstGift,legacy.wind,still)
   button(row(),'Back to the map',()=>show('map'),'primary')
   break
  }
  case 'map':{
   const total=found.reduce((n,x)=>n+count({found:x}),0)
   title(mode==='roam'?where(r):'The back of our map')
   if(makerMarks)button(row(),'The maker’s tile',()=>show('maker'),'textlink').id='makersTile'
   if(integrated&&done.length){
      const entry=put(paper,'div','','story-entry')
      const emblem=put(entry,'canvas')
      emblem.width=170;emblem.height=128;emblem.setAttribute('aria-hidden','true')
      const pen=emblem.getContext('2d')
      pen.fillStyle='#ffe2ab';pen.beginPath();pen.moveTo(8,6);pen.lineTo(160,16);pen.lineTo(156,122);pen.lineTo(6,114);pen.fill()
      mark(pen,mode==='end'?'end':done.at(-1),84,65,2.38,legacy.firstGift)
      button(entry,'Lía’s story',()=>show('book'),mode==='end'?'primary':'secondary').id='readBook'
   }
   if(mode==='roam'&&!r.quay?.active){
     para(assisted?'Pick a place to walk there. An arrow lets you take the lead.':'Choose a place to mark it on your map. Walk there with the arrows and press Space when you reach it.')
     const grid=put(paper,'div','','stops')
     for(const n of r.nodes){
       if(n.kind==='cat'&&!r.tabbyMet&&r.near?.id!==n.id)continue
       const achieved=(n.kind==='cat'&&r.tabbyMet)||(n.bit&&(n.bit&r.found))||(n.kind==='side'&&(tokens[r.i]&(1<<n.slot)))||(n.kind==='bird'&&friend)
       const mark=achieved?'✓':n.kind==='find'?'◇':n.kind==='puzzle'?'✦':n.kind==='side'?'✧':'↗'
       const used=n.bit&&(n.bit&r.found)
       const b=button(grid,mark+'  '+n.label,()=>{
          if(used){finding={...n,index:r.i};show('keepsake');return}
          if(n.kind==='bird'&&friend){close();callBird();return}
          close();aim(n)
       },'stop')
       b.dataset.poi=n.id;put(b,'span',used?'In my journal':n.kind==='bird'&&friend?scout?'Let it rest':'Call bird':distanceLabel(r,n))
     }
     if(r.zone==='inside')button(row(),'Back outside',()=>{close();back()})
     else if(assisted)button(row(),'Glide to the square',()=>{close();windRide(r,true)})
     if(integrated&&streetWorld(s.i)&&count(r)>=2){
        const paths=s.i===8?[['tiles','Market rooftops'],['bakery','Bakery courtyard']]:[['bridge','Bridge workshop'],['shade','Shaded courtyard']]
        put(paper,'h3','Side streets · B brings you back')
        const alleys=row()
        for(const [id,name] of paths){
           const gate=button(alleys,name,()=>{close();leaveFor('alley',id)})
           gate.dataset.alley=id
        }
     }
     nav('Movement & camera','help')
   }
   if(mode==='sail'){
     if(integrated&&leg.leg==='choose'&&!windowsDue(done,true)&&(done.includes(8)||done.includes(7))){
        const back=!!leg.openSky
        const place=done.includes(8)&&done.includes(7)?'Tejados and Ventanas':done.includes(8)?'Tejados':'Ventanas'
        const route=button(row(),back?'Show the open sky':'Revisit '+place,()=>{close();switchSky(!back)},'primary')
        route.id='familiarSky'
        para(back?'These streets remember your last visit. Explore at your own pace.':'You can sail back for a missing ribbon or keepsake. The story stays where you left it.')
     }
     if(leg.all.some(p=>p.id===5))para('The fold has two tests. Jump the high crease with Shift and crouch under the little lamps with Z. Each light waits for you.')
     para('Steer the boat beneath a world. When its name lights up, press Space or Set sail. Follow three lanterns. B returns to open water.')
     para(integrated?'Choose any two worlds. Ventanas will light up halfway through the voyage. Three worlds remain beyond the mirrors. A ribbon widens the passage between lights.':'The five worlds can be visited in any order. Each new ribbon widens the lanterns.')
   }
   if(legacy&&!legacy.quick){
     if(memoryLine(legacy.firstGift,legacy.wind)){
       button(row(),'Our first gust',()=>show('first-gust')).id='gustBook'
     }
     put(paper,'h3',done.includes(7)?'Tepic · Tejados · Ventanas':'Tepic · Tejados')
     para(oldCount()+' / 12 finds from the first crossing'+(legacy.stars?' · The stars came with us.':legacy.wind===3?' · The mill and the bakery both got their breeze.':' · One little boat.'))
   }
   if(collectedSky(visited)){
     const n=tracedSkies.toString(2).replaceAll('0','').length
     button(row(),'✦  Four pencilled skies · '+n+' / 4'+(n===4?' · Tibo’s replay':''),()=>show('pencilled'),'textlink').id='skyStudies'
   }
   if(!visited.length)para('As we sail, this page will fill with the things we find.')
   else put(paper,'h3',total+' / '+(3*pocketCount())+' keepsakes')
   put(paper,'p',windPins()+' / '+(2*pocketCount())+' ribbons · '+(friend?(scout?'Hummingbird guiding':'Hummingbird resting'):'Find the hummingbird by the flowers.'))
   for(const i of visited){
     const item=put(paper,'div','','log')
     put(item,'b',(i===5?'✦':i===6?'Home':(1+visited.filter(v=>v!==5).indexOf(i)))+' · '+label[i]+' / '+heroes[i])
     if(choices[i]!==undefined)put(item,'p',lines[i+(choices[i]?'f0':'e0')])
     if(hasFinds(i))for(let j=0;j<3;j++){
       if(found[i]&(1<<j)){
         const entry=button(item,keepsakes[i][j].label,()=>{
           finding={...keepsakes[i][j],index:i,bit:1<<j};show('keepsake')
         },'textlink')
         showStamp(entry,i,1<<j)
       }
     }
     if(hasFinds(i))for(let j=0;j<2;j++)if(tokens[i]&(1<<j))put(item,'small','✧ '+sides[i][j].title+'  ')
     if(hasFinds(i)&&done.includes(i))put(item,'small',' · Harbour open')
   }
   const light=kindness(choices)
   para((light[0]?'◆':'◇')+' Nico   '+(light[1]?'◆':'◇')+' Lía   ·   A kindness from each opens a fold.')
   if(total===3*pocketCount())para('Everything was here. Even the little bit of blue sky under Grandma’s fan.')
   resume('Close journal');break
  }
  case 'help':
   title('How to play')
   para('Steer under a planet and set sail with Space. Follow the glowing rings. Hold ↑ to speed up, ↓ to brake, and press B to change your mind. You can also drag the boat or tap the water. Home opens after all five main challenges.')
   para(assisted?'Walk with the arrows or WASD. Space interacts nearby. Choose a place in Map for a guided walk. A direction cancels it.':'Choose a place with J or Map. Walk there with the arrows, WASD or touch directions. Space, Enter or E interacts when you get close.')
   para('Find two keepsakes in each world. One is on the street, one is inside, and one is on the far terrace. Enter an arch, take a lift or walk around the whole planet. Return to the square to use what you learned.')
   para(isPaper?'V changes the illustrated view.':'V switches between the original 2.5D view and 3D. X cycles Follow, Close, Above and Tangent. Drag in 3D to look around. F lets you orbit a world outdoors.')
   para('Shift jumps. Hold Z to crouch. Q lets your sibling lead on a shared walk. Page Up and Page Down tilt, Home centers the view. J opens the map. B takes you outside, back to the square, or out of a challenge. Esc pauses the story.')
   if(mode==='play'||mode==='roam'){
     if(mode==='play'&&s.i===1&&(s.tools&1))para('The copper bell remembers the call. Press R to hear it again.')
     if(friend)button(row(),scout?'Let the hummingbird rest':'Call the hummingbird',()=>{close();callBird()})
     put(paper,'p',label[s.i]+' · '+tips[s.i],'log')
     if(s.i===5)para('Lit position: '+(targetSeat(s)+1))
   }
   para('Before a ribbon game, jump for a high ribbon with Shift or hold Z under a low one. The ribbon waits for you. You can also tap Jump or Crouch. B lets you step away.')
   para('Look for two ribbon games on each planet. One is inside and one is outside. Find the hummingbird by the flowers and press C to call it or let it rest.')
   para('Calm mode softens the wind and slows the kite marker. The orange band still counts. Try as often as you like.')
   resume('Got it');break
  case 'about':{
   title('Made in Tepic’s light')
   para('An original story about Lía and Nico. Creative direction by Efraín Carreón Ortiz. Transgenia.')
   para(recordings?'Bella narrates as Lía. Nico speaks with a synthetic voice.':'This edition uses English captions and original ambient sound.')
   para('No account required. Your journey stays in this tab until you reload. Your postcard is made here on your device. Your choices and your writing stay with you.')
   para('Software under Apache 2.0. All rights reserved in the story, characters, original artwork and GEN.')
   const links=put(paper,'div','','links')
   if(mode==='sail'||mode==='cover')button(links,'Back to the pier',()=>goHome(false),'textlink')
   if(!recordings)link(links,'Credits',import.meta.env.DEV?'/credits.txt':'../credits.txt')
   link(links,'Three.js license',import.meta.env.DEV?'/THREE-LICENSE.txt':'../THREE-LICENSE.txt')
   link(links,'Inter license',recordings||import.meta.env.DEV?'/assets/fonts/inter/OFL.txt':'../assets/fonts/inter/OFL.txt')
   $('agent').hidden=false;break
  }
  case 'movie':{
   title('The other side of the map')
   const film=put(paper,'video')
   film.playsInline=true;film.controls=true;film.preload='metadata';film.muted=audio.muted
   film.src='./vuelo-en.mp4?v=20261227'
   const track=put(film,'track')
   track.kind='captions';track.srclang='en';track.label='English';track.default=true;track.src='./en.vtt?v=20261227'
   film.ariaLabel='A flight over five worlds with Bella'
   film.play().catch(()=>{})
   para('Nico loosens the string. I answer from the bells. Water turns the wheel, shadows come together and seeds take flight.')
   resume('Back');break
  }
  case 'restart':
   title('Start over?');para('This clears every choice in this playthrough.')
   resume('Start again',()=>goHome(true));button(row(),'Cancel',close);break
  case 'pause':{
   title('A little pause')
   const renderer=isPaper?'Illustrated 2D':view.api==='webgpu'?'WebGPU'+(view.vendor?' · '+view.vendor.toUpperCase():''):'WebGL 2'
   put(paper,'small',isPaper?renderer:renderer+' · '+world.width+' × '+world.height+' · '+view.quality,'graphics')
   resume('Continue')
   const nav=row()
   button(nav,'Travel journal',()=>show('map'))
   button(nav,'How to play',()=>show('help'))
   if(mode==='play'){
     button(nav,'Retry challenge',()=>{close();begin()})
     if(s.i!==6)button(nav,'Back to the street',()=>{close();explore()})
   }
   if(mode==='roam'&&!r.trial&&!streetWorld(s.i))button(nav,'Replay prologue',()=>{close();enter(s.i)})
   if((mode==='roam'&&!r.trial&&(!streetWorld(s.i)||r.cleared))||mode==='play'&&s.i!==6)button(nav,'Back to the boat',()=>{close();travel()})
   if(mode==='sail'){
     if(friend)button(nav,scout?'Let the hummingbird rest':'Call the hummingbird',()=>{close();callBird()})
     button(nav,integrated&&!legacy?.quick?'Return to title':'Return to Tepic',()=>goHome(false))
     if(integrated&&leg.leg==='choose'&&!leg.midpoint&&!leg.solo&&done.some(i=>i===8||i===7))button(nav,leg.openSky?'Open sky':'Revisit a street',()=>{close();switchSky(!leg.openSky)})
   }
   if(movie()&&!reel.waiting)button(nav,'Replay scene',()=>{
      const saved={...reel,line:0,total:0,u:0,clock:0,steer:0};close();reel=saved;go(mode)
   })
   const options=row()
   button(options,'Ambience · '+(ambienceLevel>.13?'Full':ambienceLevel?'Soft':'Off'),()=>{
      ambienceLevel=ambienceLevel===0?.13:ambienceLevel===.13?.21:0;show('pause')
   })
   if(recordings)button(options,'Narration · '+(speechOn?'On':'Off'),()=>{
     speechOn=!speechOn;if(!speechOn)voice.stop();show('pause')
   })
   button(options,'Calm mode · '+(calm?'On':'Off'),()=>{calm=!calm;s.calm=calm;show('pause')})
   button(options,'Reduce motion · '+(still?'On':'Off'),()=>{still=!still;show('pause')})
   const more=put(paper,'div','','links')
   button(more,'Credits and notices',()=>show('about'),'textlink')
   if(recordings)button(more,'Watch film',()=>show('movie'),'textlink')
   if(visited.length)button(more,'Restart story',()=>show('restart'),'textlink')
   break
  }
 }
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 const initial=kind==='side'||kind==='patch'?paper.querySelector('canvas'):kind==='map'?paper.querySelector('[data-poi]')||$('readBook'):kind==='pencilled'?paper.querySelector('[data-sky-sign]:not(:disabled)'):null
 ;(initial||paper.querySelector('.primary')||$('close')).focus({preventScroll:true})
}
$('close').onclick=close
panel.addEventListener('cancel',e=>{e.preventDefault();close()})
$('brand').onclick=journal.onclick=$('spots').onclick=()=>show('map')
$('pause').onclick=()=>show('pause')
$('sound').onclick=()=>{
 audio.toggle();voice.stop()
 $('sound').classList.toggle('muted',audio.muted)
 $('sound').ariaLabel=audio.muted?'Enable sound':'Mute'
 if(!audio.muted){if(movie())lineStart();else say(cues(mode,s.i,choices,secret()))}
 focus()
}
$('help').onclick=()=>show('help')
function instrument(action){
 if(mode!=='play'||orbit||panel.open)return
 audio.unlock();action(s);hud();focus()
}
$('replayCall').onclick=()=>instrument(playCall)
$('undoPour').onclick=()=>instrument(undoPour)
$('view').onclick=$('lens').onclick=look
$('perspective').onclick=togglePerspective
$('leave').onclick=()=>{back();focus()}
$('skip').onclick=continueFilm
$('castOff').onclick=castOff
$('deckMotion').onclick=()=>{
 if(mode!=='sail'||!leg.trial||leg.trial.passed)return
 audio.unlock()
 const move=leg.trial.move
 deckMotion(leg,move,move!=='duck'||!leg.lowered);focus()
}
$('wing').onclick=()=>{audio.unlock();callBird()}
$('jetty').onclick=()=>travel()
$('guidePin').onclick=()=>{if(!r)return;if(!assisted){show('map');return}aim(nearest(r));focus()}
$('changeLead').onclick=handOver
$('duck').onclick=()=>{if(r&&!r.sailing){r.lowered=!r.lowered;audio.unlock();focus()}}
$('use').onclick=()=>{audio.unlock();if(r?.trial)stopRibbon();else use();if(!panel.open)focus()}
$('leap').onclick=()=>{if(jump(r))audio.play('wind');focus()}
function direction(){
 const keys=[...held.values()]
 return {x:Number(keys.includes('right'))-Number(keys.includes('left')),z:Number(keys.includes('down'))-Number(keys.includes('up'))}
}
const mapKeys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'action',Enter:'action',KeyE:'action'}
function down(id,key){
 if(panel.open||held.has(key))return
 audio.unlock()
 if(mode==='sail'&&id==='action'){castOff();return}
 if(movie()&&id==='action'){continueFilm();return}
 if(mode==='roam'&&id==='action'){use();return}
 if(mode==='play'&&s.done)return
 if(mode==='play'&&s.i===6&&!s.checked&&!orbit&&id==='action'&&(typeof key==='number'||key==='click')){
   s.lowered=true;focus();return
 }
 if(mode==='play'&&id==='action'&&orbit){look();return}
 held.set(key,id)
 if(mode!=='play')return
 if(id==='action')press(s)
 else if(!orbit&&['left','right'].includes(id)&&![0,4,6].includes(s.i)){
    stepDial(s,id==='left'?-1:1);hold=0;repeat=.42
 }
 hud()
}
function up(key,abort=false){
 const id=held.get(key);held.delete(key)
 if(!id||Array.from(held.values()).includes(id))return
 if(id==='action'&&mode==='play'){if(abort)cancel(s);else release(s)}
 else{hold=0;repeat=.42}
}
for(const [id,command] of Object.entries({left:'left',right:'right',action:'action',west:'left',east:'right',north:'up',south:'down',port:'left',starboard:'right',gust:'up',brake:'down'})){
 const b=$(id)
 b.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');down(command,e.pointerId)
 }
 b.onpointerup=e=>{b.classList.remove('active');up(e.pointerId)}
 b.onpointercancel=b.onlostpointercapture=e=>{b.classList.remove('active');up(e.pointerId,true)}
 b.onclick=e=>{if(e.detail===0){down(command,'click');up('click')}}
 b.oncontextmenu=e=>e.preventDefault()
}
let saving=false
function canOrbit(){
 return !isPaper&&mode==='roam'&&r?.zone==='globe'&&!r.sailing&&!r.trial&&!r.quay?.active
}
function vista(next){
 if(next&&!canOrbit())return
 clear()
 if(r)r.panorama=next?{angle:-.42,tilt:1.18,zoom:31.2}:null
 $('planetCamera').hidden=!next
 set('cameraNote','')
 document.body.classList.toggle('orbiting',next)
 world.ariaLabel=next?label[s.i]+', orbital camera. Drag or use arrows. F to return.':label[s.i]+' · '+heroes[s.i]
 last=0;acc=0;focus()
}
function zoomBy(n){
 if(!r?.panorama)return
 r.panorama.zoom=clamp(r.panorama.zoom+n,13.4,34)
 focus()
}
$('stepAway').onclick=()=>vista(true)
$('backDown').onclick=()=>vista(false)
$('zoomIn').onclick=()=>zoomBy(-3)
$('zoomOut').onclick=()=>zoomBy(3)
$('keepView').onclick=()=>{saving=true;set('cameraNote','');focus()}
function capturePlanet(){
 saving=false
 try{
    const name=portNames[r.i]
    world.toBlob(data=>{
       if(!data){set('cameraNote','Could not save the picture.');return}
       const a=document.createElement('a')
       a.href=URL.createObjectURL(data);a.download='Transgenia-'+name+'.png'
       a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
       set('cameraNote','Picture saved on this device.')
    },'image/png')
 }catch{set('cameraNote','This browser cannot save this picture.')}
}
function bindOrbit(){
 world.onwheel=e=>{if(r?.panorama){e.preventDefault();zoomBy(Math.sign(e.deltaY)*1.41)}}

 function steer(e){leg.helm=clamp((e.clientX/world.clientWidth-.5)/.36,-1,1)}
 world.onpointerdown=e=>{if(mode==='sail'){world.setPointerCapture(e.pointerId);audio.unlock();steer(e);dragX=e.clientX;return}if(orbit||mode==='roam'&&(!sideView||r?.panorama)){world.setPointerCapture(e.pointerId);dragX=e.clientX;dragY=e.clientY}}
 world.onpointermove=e=>{
   if(dragX===null)return
   if(mode==='sail'){steer(e);return}
   const offset=(dragX-e.clientX)*.009
   if(r?.panorama){
     r.panorama.angle+=offset
     r.panorama.tilt=clamp(r.panorama.tilt+(dragY-e.clientY)*.005,-1.48,1.48)
     dragY=e.clientY
   }else if(mode==='roam'){r.turn=clamp(r.turn+offset,-Math.PI,Math.PI);r.pitch=clamp(r.pitch+(dragY-e.clientY)*.005,-.68,.91);dragY=e.clientY}
   else if(orbit)view.turn(offset)
   dragX=e.clientX
 }
 world.onpointerup=world.onpointercancel=()=>{dragX=null}
}
// The same keys work for dialogue, location choices and the action strip.
// Mini-games own their controls. Enter on the reward confirms before the
// key reaches the world behind the dialog.
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!ready||moored)return
 const accept=e.code==='Enter'||e.code==='Space'||e.code==='KeyE'
 const back=e.code==='KeyB'||e.code==='Escape'
 const direction=({ArrowLeft:-1,KeyA:-1,ArrowUp:-1,KeyW:-1,ArrowRight:1,KeyD:1,ArrowDown:1,KeyS:1})[e.code]
 if(panel.open){
   if(pausedKind==='side'){
      if(!back&&!(accept&&$('ribbonWin')))return
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat)close()
      return
   }
   if(pausedKind==='patch'||e.target.closest?.('input,textarea,select,video')||pausedKind==='book'&&!back)return
   if(back){
     e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)close();return
   }
   if(direction){
     const items=[...paper.querySelectorAll('button:not(:disabled),a')].filter(o=>o.getClientRects().length)
     if(items.length){
       const n=items.indexOf(document.activeElement)
       const next=items[n<0?0:(n+direction+items.length)%items.length]
       e.preventDefault();e.stopImmediatePropagation()
       if(!e.repeat){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'})}
     }
   }else if(accept&&document.activeElement?.matches('button')){
     e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)document.activeElement.click()
   }
   return
 }
 if(['resolve','after','bridge','bench','promise','end','cover'].includes(mode)&&!e.target.closest?.('#letter')){
   const options=[...$('actions').querySelectorAll('button:not(:disabled)'),...$('extra').querySelectorAll('button:not(:disabled)')]
   if(direction&&options.length){
      const n=options.indexOf(document.activeElement)
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat)options[n<0?(direction<0?options.length-1:0):(n+direction+options.length)%options.length].focus()
   }else if(accept&&options.length){
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat&&age>.18)(options.includes(document.activeElement)?document.activeElement:options[0]).click()
   }
 }
},true)
addEventListener('keydown',e=>{
 if(panel.open||!ready||moored||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.code==='KeyV'&&!isPaper&&!isLetter()){
    e.preventDefault();if(!e.repeat)togglePerspective()
    return
 }
 if(e.code==='KeyF'&&canOrbit()){
   e.preventDefault();if(!e.repeat)vista(!r.panorama);return
 }
 if(r?.panorama){
    if(['Escape','KeyB'].includes(e.code)){e.preventDefault();vista(false);return}
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();held.set(e.code,mapKeys[e.code]);return}
    if(e.code==='Equal'||e.code==='Minus'){e.preventDefault();zoomBy(e.code==='Equal'?-1.6:1.6)}
    return
 }
 const helpKey=e.code==='KeyH'||e.key==='?'
 if(helpKey||['Escape','KeyP','KeyM','KeyJ'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat){
     if(e.code==='KeyM')$('sound').click()
     else show(helpKey?'help':e.code==='KeyJ'?'map':'pause')
   }
   return
 }
 if(['Space','Enter'].includes(e.code)&&e.target.closest?.('button,a'))return
 if(mode==='play'||mode==='roam'||mode==='sail'||movie()){
   if((e.code==='KeyX'||(isPaper&&e.code==='KeyV'))&&!e.repeat&&!movie()&&mode!=='sail'){e.preventDefault();look()}
   if(e.code==='KeyQ'&&!e.repeat&&mode==='roam')handOver()
   if(e.code==='KeyC'&&!e.repeat&&!movie())callBird()
   if(mode==='play'&&((e.code==='KeyR'&&s.i===1)||(e.code==='KeyU'&&s.i===2))){
      e.preventDefault();if(!e.repeat)instrument(s.i===1?playCall:undoPour);return
   }
   if(e.code==='KeyB'&&!e.repeat&&!movie())back()
   if(mode==='roam'&&e.code==='Home'){r.view=0;r.turn=0;r.pitch=0;e.preventDefault()}
   if(mode==='roam'&&['PageUp','PageDown'].includes(e.code)){r.pitch=clamp(r.pitch+(e.code==='PageUp'?.115:-.115),-.68,.91);e.preventDefault()}
   if(mode==='play'&&s.i===6&&e.code==='KeyZ'&&!orbit&&!e.repeat&&!s.checked){e.preventDefault();s.lowered=true}
   if(mode==='sail'&&leg.trial&&!e.repeat&&(e.code==='KeyZ'||e.code.startsWith('Shift'))){
     e.preventDefault();audio.unlock();deckMotion(leg,e.code==='KeyZ'?'duck':'jump');return
   }
   if(mode==='roam'&&e.code==='KeyZ'&&!e.repeat&&!r.quay?.active){e.preventDefault();r.lowered=true}
   if(mode==='roam'&&!r.quay?.active&&e.code.startsWith('Shift')&&!e.repeat&&jump(r))audio.play('wind')
   const key=mapKeys[e.code]
   if(key){e.preventDefault();if(!e.repeat)down(key,e.code)}
 }else if(!e.repeat&&['Enter','Space'].includes(e.code)&&age>.24){
   const b=$('actions').querySelector('.primary');if(b){e.preventDefault();b.click()}
 }
})
addEventListener('keyup',e=>{
 if(e.code==='KeyZ'){
   if(r)r.lowered=false
   if(leg)leg.lowered=false
   if(s)s.lowered=false
 }
 if(mode==='roam'&&!panel.open&&mapKeys[e.code]==='action'&&r.quay?.active){
    releaseGift(r);drainQuarter()
 }
 up(e.code)
})
addEventListener('blur',clear)
document.addEventListener('visibilitychange',()=>{
 clear();last=0;acc=0
 if(document.hidden&&!moored&&(!embedded||legacy)){
   if(r?.panorama)vista(false)
   audio.suspend()
   if(mode!=='cover'&&!panel.open)show('pause')
 }
})
function fixed(){
 const {x,z}=direction()
 if(mode==='roam'){
   if(r.panorama){
     r.panorama.angle+=x*tick*1.3
     r.panorama.tilt=clamp(r.panorama.tilt-z*tick,-1.48,1.48)
     return
   }
   r.lead=crewAt(r)
   const echo=stepTool(r,tick)
   if(echo){audio.play(echo);if(r.i===1)say(['h10'])}
   if(r.quay){
      const working=r.quay.active
      quarterTick(r,x,still);drainQuarter()
      if(working)return
   }
   if(r.trial){
     walk(r,0,0,calm||still)
     const event=ribbonStep(r,calm||still)
     if(event==='open'){
       const slot=r.trial.slot
       r.trial=null;r.lowered=false;sideSlot=slot;motionCue()
       show('side')
     }else if(event)audio.play(event)
     return
   }
   const [dx,dz]=toLocal(r,x,z)
   walk(r,dx,dz,calm||still)
   if(r.noteTime>0)r.noteTime-=tick
   const step=Math.floor(r.stride/Math.PI)
   if(r.foot!==undefined&&r.foot!==step&&!r.air&&Math.abs(r.vx)+Math.abs(r.vz)>.5)audio.play('foot')
   r.foot=step
   return
 }
 if(orbit){view.turn(x*tick*1.73);return}
 if(x&&[1,2,3,5].includes(s.i)){
   hold+=tick
   if(hold>=repeat){stepDial(s,x);repeat+=.235}
 }
 simulate(s,x)
 if(s.i===5){
   s.lampStill=still
   const cue=benchCue(s,voice.active&&speechOn&&!audio.muted)
   if(cue){
     s.benchUntil=s.t+readTime(cue)
     say([cue])
   }
 }
 for(const fx of s.events)audio.play(fx)
 s.events.length=0
 if(s.done){
   s.linger=(s.linger||0)+tick
   const listening=s.i===5&&speechOn&&!audio.muted&&voice.active&&s.linger<6
   if(!listening&&s.linger>(s.i===6?1.41:.91))conclude()
 }
}
function frame(now){
 requestAnimationFrame(frame)
 if(!ready||document.hidden||embedded&&(!legacy||moored))return
 updateSound()
 if(panel.open){clearIdle();last=now;return}
 const dt=last?clamp((now-last)/1000,0,.1):tick
 last=now;age+=dt
 if(!still)sceneTime+=dt
 if(mode==='play'||mode==='roam'){
   acc+=dt
   while(acc>=tick&&!panel.open&&(mode==='play'||mode==='roam')){acc-=tick;fixed()}
   if(mode==='play')hud()
   if(mode==='roam'){
      if(!r.panorama)walkHud(r)
      $('stepAway').hidden=!canOrbit()
   }
 }else if(movie())filmTick(dt)
 else if(mode==='sail')seaTick(dt)
 rest(now)
 const open=mode==='sail'&&!panel.open&&!still
 const deck=onDeck(dt,open?leg:null,idleClock.dueIn(now))
 const visit=passersBy(dt,open?leg:null)
 if(leg){leg.deck=deck;leg.visit=visit}
 motionCue()
 if(isLetter()){
   if(mode==='end'){
      if((age>=4.81&&age-dt<4.81)||(age>=7.2&&age-dt<7.2))audio.play('knock')
      if(age>=7.12&&age-dt<7.12){set('intro',lines.p7+' '+lines.p8);set('line',lines.p9)}
      if(exchange){
         const elapsed=age-exchange.start
         if(!exchange.answered&&elapsed>=1.12){
           exchange.answered=true;audio.play('knock')
           $('letter').dataset.knock=exchange.who==='nico'?'lia-replied':'nico-replied'
         }
         if(elapsed>2.6){exchange=null;delete $('letter').dataset.knock;paintLetter()}
      }
   }
   if(!isPaper)renderEnding(dt)
   else if(age<.15||mode==='moving'||(!still||exchange)&&Math.floor(age*30)!==Math.floor((age-dt)*30))paintLetter()
   return
 }
 const sailing=mode==='sail'||atCanal()
 const streetFilm=movie()&&!!r?.cinematic&&!sailing
 const visible=sailing?{i:s.i,journey:leg}:streetFilm?{i:s.i,walk:r}:movie()?artForShot(s,reel,still):s
 visible.guide=friend&&scout
 try{
    view.render(visible,sceneTime,sailing?'flight':streetFilm?'roam':mode,dt,0,orbit,still,sideView&&!r?.panorama)
    if(saving&&r?.panorama)capturePlanet()
 }
 catch(error){
   if(view.api!=='webgpu')throw error
   restoreGL(error.message)
 }
}
function freshCanvas(){
 const hadFocus=document.activeElement===world
 const blank=world.cloneNode(false)
 blank.removeAttribute('data-engine')
 world.replaceWith(blank);world=blank
 if(hadFocus)world.focus({preventScroll:true})
}
function changeToPaper(){
 if(r?.panorama)vista(false)
 freshCanvas()
 view=paperTheatre(world);isPaper=true;sideView=false
}
let threeStage,repairing=false
function listenForLoss(){
 if(view?.api!=='webgl')return
 world.addEventListener('webglcontextlost',e=>{
    if(e.target!==world)return
    e.preventDefault();changeToPaper();bindOrbit();draw()
 },{once:true})
}
function restoreGL(reason){
 if(repairing||isPaper||view?.api!=='webgpu')return
 repairing=true
 console.warn('Resuming this crossing in WebGL 2.',reason)
 document.body.dataset.recovered='webgl'
 const old=view
 freshCanvas()
 try{
   view=threeStage.theatre(world)
 }catch{changeToPaper()}
 try{old.dispose()}catch{}
 listenForLoss();bindOrbit();draw();repairing=false
}
// The parent page owns the courtyard, sailing and ending.
if(!embedded){
 const entry=new URL('../',location.href)
 entry.searchParams.set('pier',params.get('pier')==='jacarandas'?'jacarandas':'1')
 for(const k of ['view','gpu','camera','voz','quality'])if(params.has(k))entry.searchParams.set(k,params.get(k))
 location.replace(entry.href)
}else try{
 if(!isPaper){
   try{
      threeStage=await import('./stage.js')
      const useGPU=wantsWebGPU(params,isSecureContext,navigator.gpu)
      try{
         view=await threeStage.startStage(world,useGPU,reason=>queueMicrotask(()=>restoreGL(reason)))
      }catch(error){
         if(!useGPU)throw error
         console.warn('WebGPU unavailable. Opening WebGL 2.',error.message)
         freshCanvas()
         view=await threeStage.startStage(world,false)
      }
   }catch(error){console.warn('Opening the illustrated edition',error);isPaper=true}
 }
 if(isPaper)changeToPaper()
 else sideView=params.get('camera')==='2.5'
 listenForLoss();bindOrbit();draw()
 if(!embedded){
   try{view.render(s,0,mode,tick,0,false,still,sideView)}catch(err){
      if(view.api!=='webgpu')throw err
      restoreGL(err.message);view.render(s,0,mode,tick,0,false,still,sideView)
   }
 }
 ready=true;$('loading').hidden=true
 if(embedded){
   addEventListener('message',e=>{
     if(e.origin!==location.origin||e.source!==parent)return
     if(e.data?.type==='wind-camera'&&!panel.open&&!moored){togglePerspective();return}
     if(e.data?.type==='wind-embark'&&!legacy){
       legacy=e.data;still=legacy.still||still;calm=legacy.calm||calm
       if([0,.13,.21].includes(legacy.ambienceLevel))ambienceLevel=legacy.ambienceLevel
       if(typeof legacy.speechOn==='boolean')speechOn=legacy.speechOn
       sideView=!isPaper&&(params.get('camera')==='2.5'||(!legacy.quick&&!!legacy.sideView))
       if(legacy.muted!==audio.muted)audio.toggle()
       $('sound').classList.toggle('muted',audio.muted)
       if(legacy.soft)document.body.classList.add('soft')
       signal('wind-onboard')
     }else if(e.data?.type==='wind-rejoin'&&moored){
       const bookmark=e.data.section==='resume'
       legacy=bookmark?legacy:{...e.data,short:legacy.short||legacy.quick||e.data.short}
       if(!bookmark&&!isPaper)sideView=!!e.data.sideView
       if(!bookmark&&typeof e.data.speechOn==='boolean')speechOn=e.data.speechOn
       if(!bookmark){calm=!!e.data.calm;still=!!e.data.still||matchMedia('(prefers-reduced-motion:reduce)').matches}
       if(e.data.muted!==audio.muted)audio.toggle()
       $('sound').classList.toggle('muted',audio.muted)
       if(leg)leg.boost=perks()
       signal('wind-onboard')
     }else if(e.data?.type==='wind-cast-off'&&legacy&&moored){
       rejoin(e.data.section)
     }else if(e.data?.type==='wind-cast-off'&&legacy&&mode==='cover'){
       start(e.data.section);focus()
     }else if(e.data?.type==='wind-retry'){
       moored=false
       if(leg){leg.notice='The harbor could not load. Try setting sail again.';leg.noticeTime=4}
       focus()
     }
   })
   signal('wind-ready')
 }
 requestAnimationFrame(frame)

}catch(err){
 console.error(err);set('loading','The map could not open. Reload this page or try the illustrated edition.')
 link($('loading'),'Open 2D','?view=paper')
}
