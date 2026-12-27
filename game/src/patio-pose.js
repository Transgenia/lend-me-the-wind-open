import {leapPose} from './stance.js'

const unit=x=>Math.max(0,Math.min(1,x))
function ease(x){
  const u=unit(x)
  return u*u*(3-2*u)
}

// Sample the player's one jump without starting another simulation for
// Nico. His shoulders follow Lía's dip by about the same beat as his feet.
export function patioPose(s,steady=false){
  const body=s.patio
  if(s.phase!=='walk'||!body||(!body.leap&&body.duck<.001))return null
  const petals=[]
  const sample=nico=>{
    const lag=nico?.032:0,arc=body.leap
    const jump=leapPose(body,!nico,nico)
    const duck=unit(body.duck-lag*body.duckSpeed)
    const after=arc?.touch>=0?arc.time-arc.touch-lag:-1
    const release=arc?ease((arc.time-lag)/.076)*(1-ease((after-.05)/.16)):0
    const weight=Math.max(duck,release)
    if(steady&&jump){
      for(const k of ['load','crest','stretch','swing','bend','descent','landing'])jump[k]*=.55
      jump.lift*=.61
    }
    const lift=jump?.lift||0,bend=Math.max(duck,jump?.bend||0)
    const swing=jump?.swing||0,crest=jump?.crest||0,descent=jump?.descent||0
    const lean=.093*crest-.067*descent,glance=.092*swing-.11*descent
    const gait={natural:true,still:steady,hasFan:nico,leap:jump,
      bodyLean:.012*swing,bodyTilt:-lean,armLift:.034*(1-weight),
      headTilt:-.105+.032*Math.sin(s.t*1.9)+glance,headYaw:.13+.11*Math.sin(.79*s.t)}

    // A few fallen bougainvillea petals lift just above the tiles on
    // contact. Their clock ends with the recovery, even if play is paused.
    if(!steady&&after>0&&after<.22)for(let i=0;i<3;i++){
      const u=unit((after-i*.013)/.19),h=4*u*(1-u)
      if(!h)continue
      const d=(i===1?-1:1)*(nico?-1:1)
      petals.push({nico,x:d*(.109+.048*i+.17*u),y:.014+(.055+.019*i)*h,
        z:.088+.041*i+.025*u,angle:d*(i+.64+2.41*u),size:h*(nico?.036:.043)})
    }
    return {lift,bend,weight,swing,lean,glance,gait}
  }
  const lia=sample(false),nico=sample(true)
  const fanHand=[.258+.132*s.fan+.043*nico.swing-.039*nico.bend,
    .68+.071*s.fan-.207*nico.bend+.103*nico.swing,.13+.051*nico.weight]
  return {lia,nico,fanHand,fanTilt:.126*nico.swing-.118*nico.bend,petals}
}
