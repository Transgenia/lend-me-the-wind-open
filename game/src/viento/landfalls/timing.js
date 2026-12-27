import {clamp} from '../tide.js'

const smooth=u=>u*u*(3-2*u)
const signals=[
 [[.12,'silk'],[.71,'under']],
 [[.12,'far0'],[.41,'far2'],[.55,'far1'],[.68,'far2']],
 [[.28,'flow']],
 [[.35,'tick'],[.78,'tick']],
 [],[[.55,'far2']],[[.21,'knock']],
 [[.31,'tick'],[.61,'far1']],[[.25,'silk'],[.8,'fold']]
]
// The last light is an actual event. Parking at a missed light must not
// trigger a homecoming, a bell strike or an early cut to the next chapter.
export function landfall(j,dt,play){
 const moving=j.leg!=='choose'
 const p=clamp((j.u-.45)/.55)
 const complete=moving&&j.gate===3
 const before=j.finalBeat||0
 j.landTime=complete?Math.min(1.48,(j.landTime||0)+dt):0
 j.finalBeat=smooth(j.landTime/1.48)
 j.approach=!moving?0:j.still?Number(complete):smooth(p)
 if(!complete)return
 for(const [at,cue] of signals[j.to]||[])if(before<at&&at<=j.finalBeat)play(cue)
}

export function invitation(j,t){
 if(j.leg==='choose'||j.to<0||j.to===4||j.reveal)return null
 const advance=smooth(clamp((j.u-.155)/.845))
 const k=j.still?.91:advance
 if(k<.0001)return null
 return {t:j.still?0:t,k,q:j.still?Number(j.gate===3):j.finalBeat||0,still:!!j.still}
}
