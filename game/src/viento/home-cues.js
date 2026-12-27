import {firstBreeze} from './first-breeze.js'

const {sin,cos,PI}=Math
const ease=x=>x<0?0:x>=1?1:x*x*(3-2*x)
const moment=(age,start,len)=>Math.sin(PI*ease((age-start)/len))**2

// These reactions belong to the neighbours. Looking at them, or passing
// under a balcony, can never ring a bell or change either side of the map.
export function breadCue(r,t){
  const q=r.quay,still=!!q?.still,{baker,heat}=firstBreeze(q)
  const age=q?.lastRecipient===2?3-q.glow:8
  const thanks=baker&&!still?moment(age,.43,2.44):0
  const hand=still?(baker?.83:.12):baker?.07+.11*heat+.72*thanks:.37+.15*sin(t*2.3)
  const nod=still?0:.018*cos(t*1.84)+thanks*(.115+.075*sin(age*9.3))
  const face=Math.max(-.66,Math.min(.16,(r.x-3.63)*.25))
  return {hand,nod,face,thanks,heat,still,t:still?0:t}
}

export function sillCue(r,t,number,x){
  const q=r.quay,still=q?.still,night=r.i===7
  const near=ease(1-Math.abs(r.x-x)/3.15)
  const bit=x<0?1:2
  const lit=night?!!(q?.d.lensMask&bit):!!(q?.d.windMask&bit)
  const play=r.cinematic?.kind==='glass'?r.cinematic.u:0
  const age=night?2.5-(q?.glow||0):3-(q?.glow||0)
  const receiver=night?q?.lastMirror:q?.lastRecipient
  const wave=still?0:play?moment(play,.048+number*.09,.52):lit&&receiver===bit&&q?.glow?
    moment(age,number*.17,1.91):.63*near*moment((t+number*3.4)%10,0,2.47)
  return {lit,near,wave,lean:lit?1:.71+near*.13,t:still?0:t,still:!!still}
}
