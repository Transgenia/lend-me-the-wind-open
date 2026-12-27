import courtyard from '../clips.json' with {type:'json'}
import {fresh,clamp} from './tide.js'
import lines from './lines.json' with {type:'json'}
const {sin,cos,PI}=Math
export const label=['Kites','Bells','Cisterns','Memories','Jacarandas','The Six O’Clock Lamp','One Last Mark','Ventanas','Tejados']
export const terrain=['water','air','water','stars','water','stars','air','stars','water']
export const mood=['The return','The kite line','The hidden stream','Stars below','A river of petals','One more fold','First light']
export const opening=i=>i===5?['5gate','5evening']:[i+'a0',i+'b0',...([0,2,4,6].includes(i)?[i+'b1']:[]),...([4,6].includes(i)?[i+'b2']:[]),'r'+i]
export const closing=(i,secret)=>[i+'c0',...([3,5,6].includes(i)?[i+'c1']:[]),...(i===6&&secret?['extra']:[])]
export function makeReel(mode,i,from,secret){
 const ids=mode==='flight'?['s'+i]:mode==='intro'?opening(i):closing(i,secret)
 return {mode,ids,from,to:i,medium:terrain[i],u:0,steer:0,clock:0,line:0,total:0,cut:0,ended:false}
}
export function readTime(id){
 if(id.startsWith('@'))return courtyard[id.slice(1)].duration+.47
 return clamp(lines[id].split(/\s+/).length/2.55+.91,2,9.3)
}
export function artForShot(state,reel,still){
 const {mode,u,total:t,to:i}=reel
 if(mode==='flight')return {i,journey:{...reel,calm:still,u:still?.53:u}}
 const p=mode==='intro'?fresh(i):{...state}
 const a=still?.59:u
 const wave=sin(t*2.21)
 p.shot=a
 if(mode==='intro'){
   if(i===0){p.x=-1.49*sin(PI*a);p.y=.86+1.39*(.5-.5*cos(2*PI*a));p.charge=.53+.426*wave;p.v=.45*cos(t)}
   if(i===1){p.select=Math.floor(t/2.2)%3;p.flash=p.select;p.ring=1-(t/2.2)%1}
   if(i===2){const level=2.85*(.5-.5*cos(PI*2*a));p.levels=[9-level*1.67,level,.67*level];p.gate=a>.38?1:0;p.wheel=a*.127}
   if(i===3){p.turns=[-3+3*a,3.5-3*a,-3.88+1.42*wave];p.phase=Math.min(2,Math.floor(a*3))}
   if(i===4){p.x=-.93+.82*a;p.charge=.39+.278*sin(t);p.hit=0}
   if(i===5){p.bench=1.8*a;p.wait=1;p.sunset=1-a}
   if(i===6)p.heel=.116*(.94+.06*wave)
 }else{
   p.hit=(1-a)*.82
   if(i===0){p.x=-1.12+.9*cos(a*PI*2);p.y=3.29+.39*wave}
   if(i===1){p.flash=2;p.ring=1-(t*.62)%1}
   if(i===2)p.wheel=1+a*.21
   if(i===3)p.turns=[0,0,0]
   if(i===4)p.hit=1-a
   if(i===5){
     p.lampShot=still?(reel.line===0?.217:.885):a
     p.lampStill=still;p.wait=1
     p.sunset=.87-.53*clamp((p.lampShot-.486)/.514)
   }
   if(i===6)p.ink=1
 }
 return p
}
