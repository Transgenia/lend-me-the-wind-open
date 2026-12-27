import {firstBreeze} from '../first-breeze.js'
import {T,V,group,box,blob,shape,rod,link,tri,stroke,stone,halo,fix,wood,clay,honey,ivory,jade,sun,ice,PI,sin,cos} from '../craft.js'

import {clamp} from '../tide.js'
const smooth=T.MathUtils.smoothstep

// Tejados answers the wind with one shared clothesline: its little tags pass
// a breath from the sheet to the neighbour the player helped.
export function scene({globe,hall,place,compact}){
  const roof=group(globe),flags=group(globe),trail=group(globe)
  const cableXs=[-3.06,-2.28,-1.44,-.6,.24,1.08,1.92,2.67]
  const cablePoints=cableXs.map((x,i)=>{
    const z=-1.68+.11*sin(i*.82),base=place(x,z)
    return V(0,2.18+.12*cos(i*.9),0).applyQuaternion(base.quaternion).add(base.position)
  })
  const cable=new T.CatmullRomCurve3(cablePoints,false,'catmullrom',.23)
  shape(roof,new T.TubeGeometry(cable,compact?36:64,.014,5,false),wood,0,0,0)
  for(const [index,x] of [[0,cableXs[0]],[7,cableXs.at(-1)]]){
    const z=-1.68+.11*sin(index?7*.82:0),p=place(x,z)
    link(p,wood,[0,0,0],[0,2.02,0],.031,.023,7)
    box(p,honey,0,2.04,0,.17,.12,.16)
    fix(p)
  }
  const pennants=[]
  for(let j=0;j<5;j++){
    const u=(j+1)/6,p=cable.getPointAt(u),tag=group(flags,p.x,p.y,p.z)
    const width=.13+(j%2)*.025,color=[0xc8774a,0x55959a,0xe0b66c,0xa16478,0x77a8a1][j]
    box(tag,color,0,-.105,0,width,.22,.018)
    tri(tag,ivory,-width*.5,-.205,.012,width*.5,-.205,.012,0,-.34,.012)
    link(tag,wood,[-.024,.013,.015],[.024,.013,.015],.007)
    pennants.push(tag)
  }
  fix(roof)

  // The warm vent sits on a separate roof tile beside the bakery approach.
  // Its flour-thin steam only appears after a gust reaches the baker.
  const vent=place(3.51,-1.02),oven=group(vent)
  box(oven,0x854941,0,.24,0,.66,.48,.55)
  box(oven,0xb55b43,0,.51,0,.75,.13,.62)
  box(oven,wood,-.17,.25,.286,.29,.32,.038)
  box(oven,0xffbd64,-.17,.26,.31,.18,.21,.018)
  box(oven,clay,.2,.82,-.08,.18,.57,.2)
  box(oven,0xb85842,.2,1.14,-.08,.27,.09,.28)
  const ovenGlow=halo(vent,0xffa75b,2.3,-.17,.27,.36,.04)
  const steam=group(vent,0,.95,-.08),wisps=[]
  for(let j=0;j<3;j++){
    const path=Array.from({length:7},(_,k)=>{
      const u=k/6
      return [(.06+j*.105)*sin(u*PI*1.4+j*.8),u*(.55+j*.08),(.03+j*.018)*cos(u*PI)]
    })
    wisps.push(stroke(steam,j===1?0xffe2ad:0xd7d2bd,path,.009))
  }
  fix(oven)

  // A found roof feather stays pointed along the shared breeze, while the
  // bread ticket lifts a short signal from the terrace toward the oven.
  const featherRoot=place(4.31,1.21),feather=group(featherRoot,0,.26,.035)
  tri(feather,0x0c6470,-.39,-.015,0,.35,.047,0,.07,.095,.005)
  tri(feather,0xe6d4af,-.29,-.006,.008,.26,.038,.008,.08,.085,.013)
  link(feather,0x77494a,[-.4,-.017,.02],[.39,.049,.02],.009,.006,6)
  for(let j=0;j<5;j++)link(feather,j%2?0x57989a:0xb9d5c3,[-.26+j*.115,.01,.025],[-.11+j*.115,.071,.025],.004,.003,5)
  box(feather,0xb85c5e,.34,.043,.03,.09,.037,.037)
  fix(feather)

  const ticketRoot=place(-15.31,-2.76),ticket=group(ticketRoot,0,.32,.025)
  box(ticket,ivory,0,0,0,.48,.67,.028)
  tri(ticket,0xe3bc80,.13,.335,.018,.24,.22,.018,.24,.335,.018)
  link(ticket,wood,[-.15,.16,.021],[.15,.16,.021],.009,.007,5)
  link(ticket,wood,[-.15,.065,.021],[.1,.065,.021],.007,.006,5)
  // Tiny loaf stamp and three crust cuts distinguish the receipt at a glance.
  shape(ticket,new T.SphereGeometry(1,8,6),0xc5794b,0,-.13,.023,.14,.073,.055)
  for(let j=-1;j<=1;j++)link(ticket,ivory,[j*.052,-.128,.076],[j*.046,-.103,.073],.005,.004,4)
  fix(ticket)
  const signal=group(globe),signalPoints=[]
  for(let j=0;j<=6;j++){
    const u=j/6,x=-15.31+(3.51+15.31)*u,z=-2.76+( -1.02+2.76)*u,base=place(x,z)
    signalPoints.push(V(0,1.48+.64*sin(PI*u),0).applyQuaternion(base.quaternion).add(base.position))
  }
  const signalSegments=[]
  for(let j=0;j<signalPoints.length-1;j++){
    const segment=group(signal);link(segment,0xe8c47d,signalPoints[j].toArray(),signalPoints[j+1].toArray(),.017,.011,6)
    segment.visible=false;signalSegments.push(segment)
  }
  const signalSpark=group(signal)
  stone(signalSpark,sun,0,0,0,.085,.085,.085)
  const signalGlow=halo(signalSpark,0xffd078,.92,0,0,0,.86)
  signal.visible=false

  const spark=group(trail)
  stone(spark,sun,0,0,0,.087,.087,.087)
  const sparkHalo=halo(spark,0xffc668,.98,0,0,0,.8)
  const millPin=halo(trail,0xffc56b,1.15,0,0,0,.4)
  const bakerPin=halo(trail,0xffb56a,1.15,0,0,0,.4)
  const travelPoint=V()
  const loftSail=group(hall,0,0,0)
  const beam=group(loftSail,0,4.12,-3.36)
  link(beam,wood,[-.98,0,0],[.98,0,0],.035)
  tri(beam,ivory,-.88,-.04,0,.88,-.04,0,.27,-1.36,0)
  tri(beam,0xe8c987,.27,-1.36,.012,.88,-.04,.012,.91,-1.03,.012)
  tri(beam,0xd9ba82,-.88,-.04,-.012,.27,-1.36,-.012,-.89,-1.03,-.012)
  const echo=group(hall,0,4.55,-3.48),wheel=group(echo)
  spark.name='Gust on the line'
  steam.name='Bakery steam'
  echo.name='Loft shadow'
  const shadowBlade=0x70505a
  for(let j=0;j<4;j++){
    const blade=group(wheel);blade.rotation.z=j*PI/2
    box(blade,shadowBlade,0,.42,0,.1,.88,.016)
    tri(blade,shadowBlade,-.05,.86,0,.05,.86,0,0,1.19,0)
  }
  stone(echo,0xb47754,0,0,0,.12,.12,.045)

  return (r,t,cam,dt,still=false)=>{
    const time=still?0:t
    const gift=firstBreeze(r.quay,still)
    for(let j=0;j<pennants.length;j++){
      const tag=pennants[j]
      tag.rotation.z=still?0:.12*sin(1.7*time+j*.78)+.2*Number(gift.mill||gift.baker)*sin(2.4*time+j)
      tag.rotation.x=still?0:.08*sin(1.35*time+j*1.1)
    }
    const {mill:millOn,baker:ovenOn,signal:trailAlpha,heat,spin}=gift
    const featherFound=!!(r.found&1),ticketFound=!!(r.found&4)
    const featherEffect=r.effect?.bit===1&&r.effect.zone==='globe'?r.effect:null
    const ticketEffect=r.effect?.bit===4&&r.effect.zone==='globe'?r.effect:null
    featherRoot.visible=featherFound
    const featherProgress=featherEffect?(still?1:clamp(featherEffect.age/4)):1
    feather.position.y=.26+(featherEffect ? .48*Math.sin(PI*featherProgress) : 0)
    feather.rotation.set(still?0:.05*sin(time*1.6),still?0:.18*sin(time*1.1),featherEffect ? .23*sin(featherProgress*PI*2) : .12)
    ticketRoot.visible=ticketFound
    const ticketProgress=ticketEffect?(still?1:clamp(ticketEffect.age/4)):1
    ticket.position.y=.32+(ticketEffect ? .38*sin(PI*ticketProgress) : 0)
    ticket.rotation.z=ticketEffect ? (still?0:.12*sin(ticketProgress*Math.PI*2)) : .025*sin(time*.7)
    signal.visible=!!ticketEffect
    if(ticketEffect){
      const progress=still?1:clamp(ticketEffect.age/4),step=progress*(signalPoints.length-1),index=Math.min(signalPoints.length-2,Math.floor(step)),fraction=step-index
      signalSegments.forEach((segment,j)=>segment.visible=progress>=j/(signalSegments.length-1))
      signalSpark.position.copy(signalPoints[index]).lerp(signalPoints[index+1],fraction)
      signalGlow.material.opacity=.42+.48*sin(PI*progress)
    }
    ovenGlow.material.opacity=.025+heat*(.555+.12*sin(time*2.4))
    steam.visible=ovenOn
    steam.rotation.z=still?0:.035*sin(time*1.3)
    steam.position.x=still?0:.08*sin(time*.8)
    millPin.position.copy(cablePoints[0]);millPin.position.y+=.1
    millPin.material.opacity=millOn ? .72+.16*sin(time*2) : .08
    bakerPin.position.copy(cablePoints.at(-1));bakerPin.position.y+=.08
    bakerPin.material.opacity=ovenOn ? .72+.16*sin(time*2.2) : .08
    spark.visible=trailAlpha>0
    if(spark.visible){
      cable.getPointAt(gift.path,travelPoint)
      spark.position.copy(travelPoint)
      sparkHalo.material.opacity=trailAlpha*(.38+.53*sin(PI*gift.progress))
      spark.scale.setScalar(trailAlpha*(.72+.28*sin(PI*gift.progress)))
    }
    echo.visible=millOn
    wheel.rotation.z=.64*spin
  }
}
