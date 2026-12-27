import {clamp,tick,kindness} from './tide.js'
import {terrain} from './reel.js'
import {deckReset,deckStep,passFold} from './moves.js'

// Home is always a landmark. The final landing becomes possible after five main workshops.
// Visiting an old island preserves every decision and every keepsake.
export const portNames=['Kites','Bells','Cisterns','Memories','Jacarandas','Lamp','Home','Ventanas','Tejados']
export const finished=done=>[0,1,2,3,4].every(i=>done.includes(i))
export const folded=(choices,done)=>done.includes(5)||kindness(choices).every(Boolean)
// In the connected story the mirrors are the fourth main landing. Returning to
// a completed island or visiting the lamp never increments this counter.
export const mainCount=done=>[0,1,2,3,4].filter(i=>done.includes(i)).length
export const windowsDue=(done,integrated)=>integrated&&!done.includes(7)&&mainCount(done)>=2
export function harbors(from,done,choices,integrated=false){
  if(windowsDue(done,integrated))return [{id:7,x:0,done:false}]
  const ids=[0,1,2,3,4]
  if((!integrated||done.includes(7))&&folded(choices,done))ids.push(5)
  if(finished(done)&&(!integrated||done.includes(7)))ids.push(6)
  // Keep the little house at the eastern edge and leave the departure planet behind.
  const active=ids.filter(i=>i!==from)
  return active.map((id,n)=>({id,x:active.length>1?(2*n/(active.length-1)-1)*.94:0,done:done.includes(id)}))
}
// A second, small sky shows only the places already passed on the way out.
// It never advances the mirror crossing or resets a completed neighbourhood.
export function familiarSky(f,done,on=true){
 if(!f.integrated||f.leg!=='choose'||windowsDue(done,true))return false
 if(on){
    const seen=[8,7].filter(id=>done.includes(id))
    if(!seen.length||f.openSky)return false
    f.openSky=f.all
    f.all=seen.map((id,i)=>({id,x:seen.length===1?0:i?.51:-.51,done:true}))
 }else{
    if(!f.openSky)return false
    f.all=f.openSky;f.openSky=null
 }
 f.ports=f.all;f.helm=null;f.vx=f.steer=0
 f.focus=nearPort(f);f.noticeTime=0
 return true
}
export function landingOrder(visited,integrated,quick){
 // Fill a chart in the order chosen by the player. The lamp is a detour.
 const route=visited.filter(i=>i!==6)
 const n=(integrated?(quick?6:7):5)+Number(route.includes(5))
 while(route.length<n)route.push(-1)
 return route
}
// The boat leaves the courtyard with Lía alone. A new route uses the very
// same helm, gate logic and turn-back behavior as all later crossings.
export function firstLeg(calm=false){
 const f=sail(-1,[],[],calm,0,true)
 f.solo=true;f.focus=8;f.all=f.ports=[{id:8,x:0,done:false}]
 return f
}
export function sail(from,done,choices,calm=false,boost=0,integrated=false){
  const all=harbors(from,done,choices,integrated)
  const midpoint=windowsDue(done,integrated)
  const later=midpoint?[0,1,2,3,4].filter(i=>!done.includes(i))
     .map((id,k)=>({id,x:[-.94,-.49,.69][k],later:true,done:false})):[]
  const ports=midpoint?[later[0],later[1],...all,later[2]].filter(Boolean):all
  return {air:0,vy:0,duck:0,duckSpeed:0,lowered:false,trial:null,leaps:0,from,integrated,ports,all,midpoint,chart:ports,focus:-1,to:-1,leg:'choose',x:0,vx:0,steer:0,u:0,
    speed:0,gate:0,waiting:false,boost,calm,medium:from===4?'water':terrain[from]||'water',
    age:0,notice:'',noticeTime:0,helm:null,events:[],guide:false}
}
export const reach=voyage=>Math.min(.182,(voyage.calm?.17:.143)+.005*voyage.boost)
export function nearPort(f){
 let best=reach(f),res=-1
 for(const p of f.all){
   const d=Math.abs(f.x-p.x)
   if(d<best){res=p.id;best=d}
 }
 return res
}
export function setCourse(f){
 if(f.leg!=='choose')return false
 const id=nearPort(f)
 if(id<0){f.notice='Steer under a world until its name lights up.';f.noticeTime=2;return false}
 deckReset(f)
 const port=f.all.find(p=>p.id===id)
 f.landTime=f.finalBeat=f.approach=0
 f.focus=f.to=id;f.leg='cross';f.age=0;f.noticeTime=0;f.helm=null
 f.medium=terrain[id];f.ports=[port]
 f.speed=.065;f.vx*=.22;f.departure=f.x
 const direction=port.x>.18?-1:port.x<-.18?1:id%2?1:-1
 f.marks=[{u:.29,x:port.x*.38+direction*.36},{u:.63,x:port.x*.38-direction*.41},{u:.935,x:port.x}]
 return true
}
export function turnBack(f){
 if(f.leg!=='cross')return
 deckReset(f)
 Object.assign(f,{u:0,landTime:0,finalBeat:0,approach:0,focus:-1,to:-1,leg:'choose',ports:f.midpoint?f.chart:f.all,gate:0,helm:null,speed:0,waiting:false,age:0,noticeTime:0,guide:false})
 f.medium=terrain[f.from]||'water'
}
export function gateWidth(f){
 // Leave space for sixteen ribbons, the first two discoveries and both points from the sail repair.
 const n=clamp(f.boost,0,20),first=Math.min(8,n),last=n-first
 return f.calm?.242+.006*first+.003*last:.176+.011*first+.005*last
}
export function sailStep(f,dir,thrust,brake){
 f.age+=tick;f.noticeTime=Math.max(0,f.noticeTime-tick)
 if(f.leg==='arrive')return
 const choosing=f.leg==='choose'
 const mark=f.marks?.[f.gate]
 if(!choosing&&f.to===5){
   deckStep(f,mark)
   if(f.trial?.passed||f.trial?.ready&&!dir){
     f.vx=0;f.helm=null;f.steer=0
   }
   if(f.trial&&!f.trial.passed&&(brake||!mark||Math.abs(f.x-mark.x)>=gateWidth(f))){
      f.trial.ready=false;f.trial.hold=0
   }
 }
 if(dir||f.calm&&!choosing&&f.waiting)f.helm=null
 const steerTarget=f.helm!==null?f.helm:!choosing&&f.calm&&mark?mark.x:null
 let turn=dir
 if(!turn&&steerTarget!==null)turn=clamp((steerTarget-f.x)*5.2,-1,1)
 const push=!choosing&&!f.waiting&&!f.calm&&f.helm===null?.085*Math.sin(f.age*1.73+f.to):0
 const velocity=(brake||f.trial?.passed||f.trial?.ready&&!dir?0:turn+push)*(choosing?.895:1.19)
 f.vx+=(velocity-f.vx)*(1-Math.exp(-(brake?17:choosing?12:8.3)*tick))
 f.x=clamp(f.x+f.vx*tick,-1,1)
 f.steer=clamp(f.vx,-1,1)
 if(choosing){
   f.focus=nearPort(f)
   return
 }
 const aligned=mark&&Math.abs(f.x-mark.x)<gateWidth(f)
 f.speed+=((brake?0:thrust?.204:.115)-f.speed)*.087
 if(!brake&&mark&&f.u+tick*f.speed>=mark.u){
   if(!aligned){
     if(!f.waiting)f.events.push('tick')
     f.u=mark.u;f.waiting=true;f.speed=0;return
   }
   if(!passFold(f,mark,aligned)){
     f.waiting=true;f.u=mark.u;f.speed=0;f.vx=0
     return
   }
   f.events.push(f.guide?'bird':'spark');f.gate++;f.waiting=false
   if(f.calm)f.helm=null
 }
 // At a missed light, crossing resumes only after the hull actually reaches it.
 if(!brake)f.u=clamp(f.u+tick*f.speed)
 if(f.u>=1&&f.gate===3){f.leg='arrive';f.age=0;f.events.push('clear')}
}
