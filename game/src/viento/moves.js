// A different physical opening for each ribbon. An action is earned by
// reaching the moving object, never by the input event alone.
import {clamp,tick} from './tide.js'
import {gravity,lowerBody,spring} from '../stance.js'
const moves=[
 ['jump','Catch the loose kite ribbon.','Slip beneath the spool line.'],
 ['duck','Let the bell swing past.','Reach the high bell pull.'],
 ['duck','Get under the spillway.','Catch the drifting leaf.'],
 ['jump','Catch the photograph in the breeze.','Look beneath the clothesline.'],
 ['jump','Catch the first falling petal.','Duck under the flowering branch.'],
 ['duck','Shelter below the lamp.','Reach the first star.'],
 null,
 ['duck','Let the shutters swing open.','Catch the silver thread.'],
 ['jump','Reach the washing line.','Duck under the moving sheet.']
]
export function trial(move,prompt,slot,x=0){
 return {move,prompt,slot,x,approach:0,ready:false,passed:false,clearance:0,hold:0}
}
export function ribbonMotion(i,slot){
 const [first,outside,inside]=moves[i]
 return trial(slot===0?first:first==='duck'?'jump':'duck',slot===0?outside:inside,slot)
}
export const instruction=m=>m==='jump'?'Jump · Shift':'Hold Z · Crouch'
export function touchObstacle(t,body){
 if(!t.ready||t.passed)return false
 if(t.move==='jump'){
   if(body.air<.51||body.duck>.25)return false
 }else{
   t.hold=body.air<.01&&body.duck>=.78&&body.lowered?t.hold+tick:0
   if(t.hold<.123)return false
 }
 t.passed=true;t.ready=false
 return true
}
export function ribbonStep(r,slow){
 const t=r.trial
 if(!t)return ''
 if(t.passed){
   t.clearance=clamp(t.clearance+tick/.58)
   // Land before the puzzle opens, even after an early catch.
   return t.clearance>=1&&r.air<=.01?'open':''
 }
 t.approach=clamp(t.approach+tick/(slow?1.16:.87))
 t.ready=t.approach>=.85
 if(touchObstacle(t,r))return t.move==='jump'?'silk':'under'
 return ''
}
export function deckReset(f){
 Object.assign(f,{air:0,vy:0,duck:0,duckSpeed:0,lowered:false,trial:null,leaps:0,leap:null})
}
export function deckMotion(f,move,down=true){
 if(f.leg!=='cross'||f.to!==5||!f.trial||f.trial.passed)return false
 if(move==='duck'){
   f.lowered=down
   return true
 }
 if(move!=='jump'||!down||!spring(f))return false
 f.leaps++;return true
}
export function deckStep(f,mark){
 const passing=f.trial?.move==='duck'&&f.trial.passed&&f.trial.clearance<.79
 lowerBody(f,(f.lowered||passing)&&!f.air,tick)
 gravity(f,tick)
 if(!mark||f.to!==5||!f.gate)return
 if(!f.trial&&mark.u-f.u<=.19){
   f.trial=f.gate===1?trial('jump','Jump over the golden fold.',1,mark.x):trial('duck','Duck under the lanterns.',2,mark.x)
 }
 const t=f.trial
 if(!t)return
 t.approach=clamp(1-(mark.u-f.u)/.19)
 if(t.passed)t.clearance=clamp(t.clearance+tick/.58)
}
export function passFold(f,mark,aligned){
 if(f.to!==5||f.gate===0)return true
 const t=f.trial
 if(!t)return false
 t.approach=1
 t.ready=aligned&&!t.passed
 if(aligned&&touchObstacle(t,f)){
   f.events.push(t.move==='jump'?'fold':'under')
   f.lowered=false
 }
 if(t.passed&&t.clearance>=1&&!f.air){
   f.trial=null
   return true
 }
 return false
}
