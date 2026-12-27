// The original rope, gust and mirrors run on their own planet. Only the
// interaction borrows a street coordinate. Departing never loads another view.
import {createSim,step,actionAt} from '../sim.js'
import {floor} from './roam.js'
import {clamp,tick} from './tide.js'

export const coastal=i=>i===7||i===8
export const pointsFor=i=>i===8?
 [['mill',-3.28,.44,'Windmill'],['baker',2.67,.44,'Bakery']]:
 [['westMirror',-3.28,.44,'West mirror'],['eastMirror',3.28,.44,'East mirror']]
export function quay(i,legacy){
 legacy??={}
 const d=createSim()
 d.travel=1;d.x=0;d.phase=i===8?'roofs':'windows'
 d.firstGift=legacy.firstGift||0;d.windMask=legacy.wind||0
 if(i===8&&d.windMask)d.freed=true
 if(i===7&&legacy.mirrors===3){d.lensMask=3;d.light=1}
 return {d,started:!!(i===7?d.light:d.freed),active:false,age:0,glow:0,events:[]}
}
function note(r,text,duration=3.5){
 r.note=text;r.noteTime=duration
}
function plant(r,x){
 r.x=x;r.z=.44;r.vx=r.vz=r.moveX=r.moveZ=0
 r.y=floor(r.i,r.x,r.z);r.air=r.vy=0
 r.auto=null;r.focus=''
}
export const readyBoat=r=>r.cleared||!!(r.i===8&&r.quay?.d.windMask)
export function litMirror(r,id){
 return (r.quay?.d.lensMask||0)&(id==='westMirror'?1:2)
}
export function engage(r,node){
 const q=r.quay,d=q.d
 if(q.active){
    if(d.phase==='carry')deliver(r)
    return
 }
 if(r.cleared)return
 if(node.kind==='neighbor'){
    note(r,d.windMask&(node.id==='mill'?1:2)?'A little wind is already at work here.':
     d.freed?'Catch a gust at the clothesline first.':'Free the sheet at the clothesline first.')
    return
 }
 if(node.kind==='mirror'){
   if(!q.started){note(r,'Find two keepsakes, then visit the map in Mirror Quay.');return}
   if(litMirror(r,node.id)){note(r,'That beam is already on the map.');return}
 }else if(r.i===7&&d.lensMask!==3){
   q.started=true;note(r,d.lensMask?'Find the other mirror.':'Two mirrors face the sea. Walk to either one.')
   return
 }else if(r.i===8&&d.windMask===3){note(r,'Both windows are lit. The boat is waiting.');return}
 q.started=true
 d.x=node.kind==='mirror'?node.x:0
 const a=actionAt(d)
 if(!['lens','rope','map','catch'].includes(a))return
 step(d,{grip:true});q.active=true;q.age=0
 plant(r,d.x);r.noteTime=0
 r.heading=a==='lens'&&node.id==='westMirror'?Math.PI:0
 q.events.push('tick')
}
export function releaseGift(r){
 if(r.quay?.active&&r.quay.d.phase==='carry'&&r.quay.d.cargo>=.5)deliver(r)
}
function deliver(r){
 const q=r.quay,d=q.d,old=d.windMask
 step(d,{grip:false});q.active=false;q.age=0
 if(old!==d.windMask){
   q.lastRecipient=d.windMask^old
   if(q.lastRecipient===1)q.millTime=0
   q.glow=3;q.events.push('spark',d.windMask===3?'@both':d.firstGift===1?'@mill':'@baker')
   note(r,d.windMask===3?'Two windows lit. Walk down to the boat.':'The boat is ready. Return to the sheet to help the other neighbor.',4.9)
 }else{
   note(r,'The gust slipped away. Catch another at the sheet.')
   q.events.push('wind')
 }
}
export function releaseQuay(r){
 const q=r?.quay
 if(!q?.active)return
 step(q.d,{cancel:true});q.active=false;q.age=0;r.moveX=0
 note(r,'You can try again whenever you’re ready.',1.5)
}
export function quarterTick(r,move,still=false){
 const q=r.quay,d=q.d
 q.still=still
 if(!still&&(d.windMask&1))q.millTime=(q.millTime??2.1)+tick
 q.glow=Math.max(0,q.glow-tick)
 if(!q.active)return
 const prior=d.phase,old=d.x,oldLens=d.lensMask
 q.age+=tick
 if(prior==='carry'&&d.targetBit&&Math.sign(move)===Math.sign(d.x))move=0
 step(d,{move,grip:true})
 if(prior==='carry'){
    plant(r,d.x)
    if(Math.abs(d.x-old)>.0001){r.stride+=Math.abs(d.x-old)*3.9;r.heading=move<0?Math.PI:0;r.moveX=move}
 }
 if(prior===d.phase)return
 q.active=false;q.glow=2.5;r.moveX=0
 if(d.phase!=='reveal')step(d,{grip:false})
 if(prior==='rope'){
    q.events.push('wind','@t2')
    note(r,'The sheet is free. Take a gust to the mill or the bakery.')
 }else if(prior==='lens'){
    q.lastMirror=d.lensMask^oldLens
    q.events.push('spark')
    if(d.lensMask===3)q.events.push('@joined')
    note(r,d.lensMask===3?'Both lights are on the map. Return to the square.':'One beam is steady. Find the other mirror.')
 }else if(prior==='map'){q.events.push('clear','reveal')}
}
export function workHud(r){
 const d=r.quay.d
 if(d.phase==='rope')return d.slack<1?
    ['Loosen the rope','Hold ← to give the sheet some slack.',d.slack,'Loosen','left']:
    ['Pull the rope','Hold → to set the sheet free.',d.pull,'Pull','right']
 if(d.phase==='carry'){
   const help=d.targetBit===1?'Give the wind to the mill.':d.targetBit===2?'Cool the baker’s bread.':
     d.windMask===1?'Walk right to the bakery.':d.windMask===2?'Walk left to the mill.':'← Mill     ·     Bakery →'
   return ['A handful of wind',help,clamp(d.cargo),d.targetBit&&d.cargo>=.5?'Give':'Carry','both']
 }
 if(d.phase==='lens'){
    const aim=d.lock>0?'Let the beam settle.':d.aim<d.goal?'Hold → to line up the beam.':'Hold ← to line up the beam.'
    return [d.lensSide<0?'West mirror':'East mirror',aim,d.lock?.75+.25*d.lock:.75*clamp(1-Math.abs(d.aim-d.goal)/.63),'Turn',d.lock?'wait':d.aim<d.goal?'right':'left']
 }
 return ['Unfold the map','Hold → to let the light in.',d.light,'Unfold','right']
}
