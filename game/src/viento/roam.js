// A continuous longitude on a six-unit planet. Coordinates measure distance along the
// equator. Gravity and the camera are parallel transported by the renderer.
import {clamp,tick} from './tide.js'
import {useKeepsake} from './keepsake-actions.js'
import {lowerBody,gravity,spring} from '../stance.js'
import {sides} from './sides.js'
import {rooms,keepsakes} from './keepsakes.js'
export const R=6,half=Math.PI*R,wrap=x=>((x+half)%(half*2)+half*2)%(half*2)-half
const {sin,cos,exp,abs,hypot,PI}=Math
export function floor(i,x,z){
  const lon=x/R
  const ridge=.78*(1-cos(lon))*.5
  const terrace=.36*(1-cos(lon))*(1+Math.tanh(-z*.81))
  const dunes=.18*sin(3*lon+i*.65)*cos(z*.78)+.11*cos(lon*2-z*.82)
  return .037+ridge+terrace+dunes
}
// A continuous channel around the jacaranda world, shared by the two projections.
export const channel=x=>1.48+.29*sin(x/R*3+.18)+.115*sin(x/R*7)
export const halfStream=x=>.36+.056*cos(4*x/R)
export const insideY=z=>.76-.2*z
export const count=r=>(r.found&1)+((r.found>>1)&1)+((r.found>>2)&1)
export const goals=['Fly the kite','Play the bells','Balance the cisterns','Rebuild the kitchen','Sow the seeds','Catch the sunset','','Wake the lighthouse','Free the sheet']
export const hub=['Kite reel','Bell ropes','Water gates','Shadow screen','Seed beds','Little stool','','Twin mirrors','Clothesline']
const layout=[
 [-5.15,-.38,3.75,-2.53,14.52,-2.78,-3.34,-1.80],
 [4.26,-.72,-3.6,-2.6,-14.25,-3.16,2.71,-.29],
 [-5.26,1.46,4.6,-1.25,16,-2.66,-2.9,-1.58],
 [4.38,1.03,-4.15,-1.31,-15.39,-2.8,3.21,-.98],
 [-4.23,-1.41,4.52,.39,14.74,-2.46,-3.47,-.34],
 [3.96,-1.36,-3.51,.48,-14,-2.74,2.75,-.89],
 null,
 [-4.14,-.81,4.28,-1.69,15.16,-2.4,3.28,-1.51],
 [4.31,1.21,-3.88,-1.42,-15.31,-2.76,-3.1,-.97]
]
// A visible way back is always available. Any two of the three finds open a puzzle.
export function landmarks(i,zone){
  const [a,b,c,d,e,f,g,h]=layout[i],k=keepsakes[i],w=rooms[i]
  const node=(id,kind,x,z,label,icon,bit=0)=>({id,kind,x,z,y:zone==='inside'?insideY(z):floor(i,x,z),icon,label,bit})
  const find=(j,x,z)=>({...node('find'+j,'find',x,z,k[j].label,k[j].icon,1<<j),...k[j]})
  const side=(slot,x,z)=>({...node('side'+slot,'side',x,z,sides[i][slot].title,sides[i][slot].icon),slot})
  return zone==='inside'?[
    side(1,g>0?-2.68:2.68,1.23),
    find(1,g,h),node('exit','exit',0,2.86,'Back to '+w.street,'door'),
    node('lift','lift',-Math.sign(g)*3.45,-2.87,'Up to '+w.terrace,'lift')
  ]:[
    node('bird','bird',-1.93,2.81,'Hummingbird','bird'),
    ...(i===8?[node('tabby','cat',1.69,2.73,'Ginger cat','paw')]:[]),
    node('jetty','jetty',.08,4.5,'Paper boat','boat'),
    side(0,-Math.sign(a)*6.29,2.29),
    ...(i===8||i===7?[
      node(i===8?'mill':'westMirror',i===8?'neighbor':'mirror',-3.28,.44,i===8?'Windmill':'West mirror',i===8?'feather':'sun'),
      node(i===8?'baker':'eastMirror',i===8?'neighbor':'mirror',i===8?2.67:3.28,.44,i===8?'Bakery':'East mirror',i===8?'loaf':'sun')
    ]:[]),
    node('plaza','puzzle',0,0,hub[i],['kite','bell','jar','clock','seed','stool','','sun','fan'][i]),
    find(0,a,b),node('door','door',c,d,w.inside,'door'),
    node('wind','launch',-Math.sign(e)*8.44,-1.35,'Ride the wind','fan'),
    find(2,e,f),node('home','return',e+Math.sign(e)*2.46,1.08,'Glide to the square','boat'),
    node('hatch','door',-Math.sign(e)*12.86,-2.79,'Down to '+w.inside,'door')
  ]
}
function surface(r){r.y=r.zone==='inside'?insideY(r.z):floor(r.i,r.x,r.z)}
function switchZone(r,zone,x,z){
  r.zone=zone;r.x=x;r.z=z;r.vx=r.vz=r.air=r.vy=0;r.leap=null
  r.effect=null;r.nodes=landmarks(r.i,zone);r.near=null;r.focus='';r.auto=null
  r.moveX=r.moveZ=0;r.view=0;r.turn=0;r.pitch=0;r.warp=.68;r.sailing=null
  surface(r);locate(r)
}
export function walkState(i,found=0){
 const r={i,found,heading:1,stride:0,age:0,zone:'globe',x:0,z:2.71,
   duck:0,duckSpeed:0,lowered:false,insideSeen:false,farSeen:false,walked:0,lap:0,backDoor:'door',clue:null,jumps:0,actions:0}
 switchZone(r,'globe',0,2.71)
 return r
}
export function delta(r,node){
 const dx=r.zone==='globe'?wrap(node.x-r.x):node.x-r.x,dz=node.z-r.z
 return {dx,dz,d:hypot(dx,dz)}
}
export function distance(r,node){return delta(r,node).d}
function locate(r){
 let min=1.09
 r.near=null
 for(const n of r.nodes){
  if(n.bit&&(r.found&n.bit))continue
  const d=distance(r,n)
  if(d<min&&r.air<.39&&!r.sailing){r.near=n;min=d}
 }
 if(r.auto&&r.near===r.auto&&min<.47){r.auto=null;r.focus='';r.vx=r.vz=0}
}
export function nearest(r){
 if(r.auto)return r.auto
 if(r.focus){
   const preferred=r.nodes.find(n=>n.id===r.focus)
   if(preferred)return preferred
 }
 const unseen=r.nodes.filter(n=>n.bit&&!(r.found&n.bit))
 const byDist=(a,b)=>distance(r,a)-distance(r,b)
 if(r.zone==='inside')return unseen[0]||r.nodes.find(n=>n.id===((r.found&4)?'exit':'lift'))
 // On a return visit the workshop is already complete. A summoned guide
 // can point out the last keepsake (or its doorway), never walk there.
 if(r.cleared&&!r.quay&&r.guide){
   if(!(r.found&2))return r.nodes.filter(n=>n.kind==='door').sort(byDist)[0]
   return unseen.sort(byDist)[0]||r.nodes.find(n=>n.id==='jetty')
 }
 if(r.quay&&count(r)>=2){
   const {d,started}=r.quay
   if(r.cleared||r.i===8&&d.windMask&&d.phase!=='carry')return r.nodes.find(n=>n.id==='jetty')
   if(r.i===7&&started&&d.lensMask!==3)return r.nodes.find(n=>n.id===((d.lensMask&1)?'eastMirror':'westMirror'))
 }
 if(count(r)>=2)return r.nodes.find(n=>n.kind==='puzzle')
 const close=unseen.filter(n=>distance(r,n)<7).sort(byDist)[0]
 if(close)return close
 if(!(r.found&2))return r.nodes.filter(n=>n.kind==='door').sort(byDist)[0]
 return unseen.sort(byDist)[0]||r.nodes.find(n=>n.kind==='puzzle')
}
export function where(r){
 const w=rooms[r.i]
 return r.zone==='inside'?w.inside:abs(r.x)>11?w.terrace:abs(r.x)>2.7?w.street:w.plaza
}
export function returnToStreet(r){
 const n=landmarks(r.i,'globe').find(n=>n.id===r.backDoor)
 switchZone(r,'globe',n.x,n.z+.68)
}
export function windRide(r,toPlaza=false){
 const dest=landmarks(r.i,'globe').find(n=>n.id===(toPlaza?'plaza':'find2'))
 if(r.zone==='inside'){
    const mouth=landmarks(r.i,'globe').find(n=>n.id==='hatch')
    switchZone(r,'globe',mouth.x,mouth.z)
 }
 r.leap=null;r.vy=0
 r.sailing={t:0,x:r.x,z:r.z,dx:wrap(dest.x-r.x),dz:dest.z-r.z+.47}
 r.auto=null;r.focus='';r.near=null;r.vx=r.vz=0
}
export function jump(r){
 if(!spring(r))return false
 r.jumps++;return true
}
export function interact(r){
 if(!r.near||r.sailing)return 'none'
 const n=r.near;r.actions++
 r.auto=null;r.focus=''
 switch(n.kind){
 case 'cat':case 'neighbor':case 'mirror':case 'side':case 'jetty':case 'bird':return n.kind
 case 'door':
   r.backDoor=n.id;r.insideSeen=true
   switchZone(r,'inside',0,1.42)
   return 'inside'
 case 'exit':returnToStreet(r);return 'exit'
 case 'lift':case 'launch':windRide(r);return 'ride'
 case 'return':windRide(r,true);return 'ride'
 case 'find':
   return useKeepsake(r,n)?'find':'none'
 case 'puzzle':return count(r)>=2?'puzzle':'locked'
 default:return 'none'
 }
}
export function walk(r,dx,dz,calm=false){
 // A critically damped squat eases in and out and tolerates a quick key reversal.
 const passing=r.trial?.move==='duck'&&r.trial.passed&&r.trial.clearance<.79
 lowerBody(r,(r.lowered||passing)&&r.air<.01&&!r.sailing,tick)
 r.age+=tick;r.warp=Math.max(0,r.warp-tick)
 if(r.sailing){
    const a=r.sailing;a.t=Math.min(1,a.t+tick/(calm?.96:2.65))
    const u=.5-.5*cos(PI*a.t)
    r.x=wrap(a.x+a.dx*u);r.z=a.z+a.dz*u;r.air=sin(PI*a.t)*(calm?.68:2.82)
    r.moveX=Math.sign(a.dx);r.moveZ=0
    if(a.t===1){r.sailing=null;r.air=0;r.vy=0;r.moveX=0}
 }else{
    if(dx||dz){r.auto=null;if(r.assisted!==false)r.focus=''}
    if(r.auto){
       const d=delta(r,r.auto)
       dx=d.dx/Math.max(.25,d.d);dz=d.dz/Math.max(.25,d.d)
    }
    const mag=Math.max(1,hypot(dx,dz))
    const speed=(calm?2.48:3.14)*(1-r.duck*.52)
    const u=r.zone==='inside'?1:Math.max(.72,cos(r.z/R))
    const grip=1-exp(-tick*(r.air>.1?7:16))
    r.vx+=(speed*dx/mag/u-r.vx)*grip
    r.vz+=(speed*dz/mag-r.vz)*grip
    r.moveX=r.vx/speed;r.moveZ=r.vz/speed
    r.x+=r.vx*tick;r.z+=r.vz*tick
    if(r.zone==='inside'){r.z=clamp(r.z,-3.8,3.8);r.x=clamp(r.x,-5.6,5.6)}
    else{r.x=wrap(r.x);r.z=clamp(r.z,-5,5);r.lap+=r.vx*tick}
    const step=hypot(r.vx*u,r.vz)*tick
    r.walked+=step;r.stride+=step*3.93
    if(step>.001)r.heading=Math.atan2(r.vz,r.vx)
    gravity(r,tick)
 }
 if(r.zone==='globe'&&abs(r.x)>11)r.farSeen=true
 surface(r);locate(r)
}
export function scoutPoint(r,t){
 const n=nearest(r)
 const {dx,dz,d}=delta(r,n)
 const a=Math.min(1,1.93/Math.max(.06,d))*(.84+.13*Math.sin(2.37*t))
 return {x:dx*a+.16*Math.cos(2.17*t),z:dz*a+.14*Math.sin(2.17*t),dir:dx<0?-1:1,h:1.53+.26*(1-Math.min(1,d/1.75))+.094*Math.sin(t*2.92)}
}
export const ringOffset=(r,x)=>r.zone==='globe'?wrap(x-r.x):x-r.x
