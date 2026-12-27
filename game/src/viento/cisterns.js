// The ceramic lip stops a pour. Quantities are whole litres at rest.
// Only the animation interpolates between two exactly conserved states.
export const capacity=Object.freeze([9,7,3]),goal=3
export const sluices=Object.freeze(['A · Left → Middle','B · Middle → Right','C · Right → Left'])
export const balanced=s=>!s.pour&&s.levels.every(x=>x===goal)
export function measure(levels,index){
 const from=index,to=(index+1)%3
 return {index,from,to,amount:Math.min(levels[from],capacity[to]-levels[to])}
}
function pour(s,move,reverse=false){
 s.pour={...move,reverse,t:0,initial:s.levels[move.from],final:s.levels[move.to],duration:.39+.061*move.amount}
 s.gate=move.index
 s.hint='';s.timer=0
 s.events.push('flow')
}
export function turnSluice(s){
 if(s.i!==2||s.done||s.wheel||s.pour)return
 if(s.select===3){
   if(!balanced(s)){s.tries++;return 'low'}
   s.wheel=.001;s.events.push('flow')
   return
 }
 const move=measure(s.levels,s.select)
 if(!move.amount)return s.levels[move.from]===0?'emptyJar':'fullJar'
 s.history??=[]
 // Enough to undo many complete journeys around the aqueduct.
 if(s.history.length>=96)s.history.shift()
 s.history.push(move)
 pour(s,move)
}
export function undoPour(s){
 if(s.i!==2||s.done||s.wheel||s.pour||!s.history?.length)return false
 const last=s.history.pop()
 s.select=last.index
 pour(s,{...last,from:last.to,to:last.from},true)
 return true
}
export function tickPour(s,dt){
 const a=s.pour
 if(!a)return
 a.t=Math.min(a.duration,a.t+dt)
 const progress=a.t/a.duration
 const moved=a.amount*progress*progress*(3-2*progress)
 s.levels[a.from]=a.initial-moved
 s.levels[a.to]=a.final+moved
 if(a.t>=a.duration){
   s.gate=-1;s.pour=null
   s.events.push(balanced(s)?'spark':'tick')
 }
}
export function gaugeHint(s){
 if(s.wheel)return 'The wheel is lifting the boat.'
 if(s.pour)return s.pour.reverse?'Returning the last pour.':sluices[s.pour.index]+' · '+s.pour.amount+' L'
 if(balanced(s))return 'Three gold marks. Release the wheel.'
 if(s.select===3)return 'The wheel needs 3 L in each cistern.'
 const m=measure(s.levels,s.select)
 return sluices[s.select]+(m.amount?' · '+m.amount+' L':s.levels[m.from]?' · Full':' · Empty')
}
