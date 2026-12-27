// The boat, footprints and camera use the same normalized clock in both
// renderers. The last landing frame is exactly the first walk frame.
import {seatAt} from './seats.js'
export function fadeAt(u,start=0,end=1){
 const v=Math.min(1,Math.max(0,(u-start)/(end-start)))
 return v*v*(3-2*v)
}
const mix=(a,b,n)=>a+(b-a)*n
const pulse=(x,a,b,c,d)=>fadeAt(x,a,b)*(1-fadeAt(x,c,d))
const strike=(x,when,span)=>pulse(x,when-span,when,when+.01,when+span*1.6)
const {sin,cos,PI}=Math
// "seated" tracks the jump for the existing camera. "sit" is the actual
// hip and knee blend. At the pier each child settles AFTER their own step.
const left=seatAt(false),right=seatAt(true)
export const dockScale=7

// The final six tiled risers end at the existing invitation mark. Distances
// run downhill from that mark. Both renderers use the same footfalls.
export const pierStair=Object.freeze({
  x:1.367,z:.024,yaw:.201,run:.216,rise:.054,count:6,
  railStart:1.087,railEnd:1.832,railTop:.19
})
const landings=[.167,.194,.218,.241,.264,.288,.315,.351]
const planted=[[6,6],[5,6],[5,4],[3,4],[3,2],[1,2],[1,0],[0,0]]
const centre=k=>(planted[k][0]+planted[k][1])*.5
function climbTiles(call){
 const {run,rise,count}=pierStair
 // The shoes are audible before we see him. He rounds the lower cheek of
 // the aqueduct, lifts the fan clear of the tiles, then climbs into view.
 const below=1-fadeAt(call,.057,.167)
 const distance=.318*below+1.62*(1-fadeAt(call,0,.077))
 const hidden=1-.446*fadeAt(call,.075,.112)-.554*fadeAt(call,.122,.167)
 let k=0
 while(k<landings.length-2&&call>=landings[k+1])k++
 const f=Math.min(1,Math.max(0,(call-landings[k])/(landings[k+1]-landings[k])))
 const first=centre(k),last=centre(k+1),from=planted[k],to=planted[k+1]
 // Ease the trunk through the contacts without restarting at each riser.
 const v0=k?(last-centre(k-1))*.5:0,v1=k<landings.length-2?(centre(k+2)-first)*.5:0
 const level=mix(first,last,f*f*(3-2*f))+v0*f*(1-f)**2-v1*f*f*(1-f)
 const s=level*run+distance,lift=-level*rise-1.08*hidden
 const sweep=fadeAt(f,.075,.919),up=fadeAt(f,.018,.686),arc=sin(PI*fadeAt(f))
 const foot=[],feet=[]
 let bend=.281*pulse(call,.13,.17,.336,.373)
 for(let j=0;j<2;j++){
   const moving=from[j]!==to[j],side=j?1:-1
   const tile=mix(from[j],to[j],sweep)
   const x=tile*run+distance
   const y=-mix(from[j],to[j],up)*rise-1.08*hidden+(moving?.076*arc:0)
   foot.push({s:x,y})
   // Inverse placement from the tile to the unscaled Nico rig. Advancing
   // his centre cancels exactly at the supporting shoe, in either view.
   const dx=.021+.024*side+(s-x)/.82,dy=.061+(y-lift)/.82
   feet.push([dx,dy,.102*side])
   const height=dy+Math.sqrt(Math.max(0,.426**2-dx*dx-.023**2))
   bend=Math.max(bend,(.479-height)/.199)
 }
 const start=fadeAt(call,.167,.204),stop=1-fadeAt(call,.308,.351)
 const walk=(foot[0].s-foot[1].s)/run
 const reach=pulse(call,.065,.103,.134,.198)
 const regain=pulse(call,.325,.359,.393,.468)
 const breath=strike(call,.367,.027)+.62*strike(call,.424,.026)
 return {s,lift,feet,foot,bend,walk,shown:call>=.08,
   run:start*stop,reach,regain,breath,
   shadow:-Math.round(Math.min(level,count))*rise,
   shadowMix:fadeAt(call,.156,.196)}
}

// The invitation holds at the same mark as the first boarding frame. The
// child who comes running stays on the right of the sail throughout.
function atPier(kind,u,still){
 const coming=kind!=='board'
 const part=coming?0:3*u
 const call=kind==='come'&&!still?u:1
 const a=coming?0:still?1:part
 const entry=call<.475?climbTiles(call):null
 const run=entry?.run||0,slowing=still?0:strike(call,.351,.028)
 const fanFirst=entry?.reach||0,regain=entry?.regain||0,breath=entry?.breath||0
 // Hold the frame through the last planted foot. Recentring during the
 // climb would make the boy appear to slide backwards on a narrow screen.
 const notice=pulse(call,.05,.116,.332,.469),frame=1-fadeAt(call,.351,.489)
 const stepL=fadeAt(a,.152,.435),stepN=fadeAt(a,.469,.824)
 const sitL=fadeAt(a,.435,.691),sitN=fadeAt(a,.824,1)
 const jumpL=sin(PI*stepL),jumpN=sin(PI*stepN)
 const pressL=still?0:strike(a,.158,.062),pressN=still?0:strike(a,.49,.074)
 const landL=still?0:strike(a,.439,.048),landN=still?0:strike(a,.826,.054)
 const tap=still?0:strike(a,.044,.042)+strike(a,.133,.034)
 const question=pulse(a,1.08,1.34,1.76,1.97),promise=pulse(a,2.01,2.25,2.76,2.96)
 const gesture=pulse(a,.205,.515,.655,.95)
 const nod=still?0:strike(a,1.971,.082)+.56*strike(a,2.162,.061)
 const shore=pulse(a,1.002,1.134,1.214,1.418)
 const point=pulse(a,2.098,2.37,2.51,2.828)
 const fan=still?0:pulse(a,2.36,2.51,2.746,2.991)
 const hello=pulse(call,.549,.689,.887,.98)
 const castOff=still?0:fadeAt(a,2.815,3)
 const settle=still?0:landN+.66*landL
 const roll=still?0:.043*(stepL-stepN)+.037*(landL-landN)+.015*tap+.064*castOff
 const ship={x:.49+.21*castOff,y:.117-.051*settle-.022*tap+.089*castOff,
   z:1.17+.104*castOff,visible:true,scale:1,visibleSail:true,roll}
 const lia={shown:true,seated:stepL,sit:sitL,
   x:mix(-.11,ship.x+left.x*dockScale,stepL)-.105*jumpL,
   z:mix(.079,ship.z+left.z*dockScale,stepL),
   lift:(ship.y+left.y*dockScale)*stepL+.189*jumpL,
   walk:jumpL*sin(5.82*stepL),bend:.272*pressL+.28*landL+.144*question+.066*nod+.049*stepL,
   angle:-.15-.65*jumpL-.155*stepL+(left.yaw+.305)*sitL-.252*point,
   glance:-.107-.07*question-.159*nod+.16*point+.045*promise-.083*notice,tilt:.072*question,
   look:-.071*hello-.23*point+.12*question+.56*sitL+.147*notice,
   lean:-.051*hello-.108*gesture-.078*question,
   right:[.075+.207*gesture+.32*point+.17*promise*(1-point)+.048*question,
     .432+.215*gesture+.415*point+.169*promise*(1-point)-.025*question+.066*fan*sin(29*a),
     .164+.075*gesture+.081*point],
   left:[.068+.118*gesture-.113*jumpL,.431+.205*jumpL+.109*question+.201*promise,.03*promise-.168],
   talk:still?0:pulse(a,2.02,2.13,2.72,2.93)}
 const nico={shown:entry?.shown??true,seated:stepN,sit:sitN,entry,
   x:mix(pierStair.x,ship.x+right.x*dockScale,stepN)+cos(pierStair.yaw)*(entry?.s||0)+.08*jumpN,
   z:mix(pierStair.z,ship.z+right.z*dockScale,stepN)-sin(pierStair.yaw)*(entry?.s||0),
   lift:(ship.y+right.y*dockScale)*stepN+.269*jumpN+(entry?.lift||0),
   angle:PI+pierStair.yaw+.213*jumpN+.061*stepN+(right.yaw-PI-.262)*sitN+.28*shore+.263*point,
   walk:(entry?.walk||0)+.71*jumpN*sin(6.43*stepN),
   bend:Math.max(entry?.bend||0,.36*slowing+.097*regain)+.411*pressN+.438*landN+.077*stepN+.067*shore,
   glance:.093+.156*question-.19*shore+.036*hello-.14*fan+.107*run-.167*regain+.091*breath,
   look:.033+.203*shore+.117*point-.14*question-.56*sitN,tilt:-.081*question,
   lean:-.074*run-.144*regain+.071*breath-.025*hello-.087*question+.031*jumpN,
   left:[.058+.139*(entry?.walk||0)+.119*regain+.232*hello+.176*jumpN+.137*question+.26*shore+.171*fan,
     .42+.081*run+.256*regain+.027*breath+.4*hello+.347*jumpN+.337*question+.151*shore+.251*fan,
     -.173+.113*regain-.031*jumpN+.062*question],
   right:[.133-.037*fanFirst-.057*(entry?.walk||0)+.062*regain+.08*stepN+.053*shore+.04*fan,
     .52+.581*fanFirst+.104*run+.035*breath+.061*hello+.118*jumpN-.131*pressN-.146*landN+.058*question+.141*fan,.182],
   fanTurn:.372*fanFirst-.181*(entry?.walk||0)-.188*regain-.229*question-.476*jumpN-.127*hello+fan*(.119+.21*cos(33*a)),
   talk:still?0:.33*breath+hello+pulse(a,1.047,1.205,1.748,1.941)}
 return {landing:false,coming,pier:true,depart:false,outer:0,pull:0,mirrors:false,ship,lia,nico,
    distance:5.73+.68*frame-.72*stepN-.45*question+.82*castOff,pierWidth:3.29+2.32*frame,
    stairPitch:.306*pulse(call,.133,.19,.35,.472),
    target:.58+.91*frame+.079*question,pan:.097*question-.086*promise}
}

export function blocking(kind,u,solo=false,still=false,leadingLia=false){
 if(['come','wait','board'].includes(kind))return atPier(kind,u,still)
 const landing=kind==='arrival'
 const mirrors=kind==='glass'
 const depart=kind==='leave'
 const a=still?(landing||depart?1:.58):u
 const pull=depart?fadeAt(a,.54,.994):0
 const outer=landing?1-fadeAt(a,.021,.71):pull
 const boatProgress=landing?1-fadeAt(a,.095,.608):pull
 const ship={x:.49-3.95*boatProgress,y:.125+boatProgress*2.22,z:1.34-.99*boatProgress,
   visible:!mirrors,scale:1,visibleSail:true}
 if(landing){
   ship.x-=.42*fadeAt(a,.817,1)
   ship.z+=1.21*fadeAt(a,.83,1)
   ship.scale=1-fadeAt(a,.872,1)
 }
 const part=(name,first)=>{
   const lia=name==='lia'
   const walk=first?0:-.79
   const before=first?0:.36
   // The sibling behind on the path goes ahead for the first step.
   // Otherwise, when Lía leads, Nico would jump right through her.
   const rear=!solo&&!first
   const stepEnd=rear?.531:.655
   const boarding=depart?(still?1:fadeAt(a,solo||rear?.06:.178,stepEnd)):0
   const move=landing?1-fadeAt(a,lia?.54:.596,lia?.81:.876):boarding
   const step=Math.sin(Math.PI*move)
   const seat=lia?left:right
   const sit=landing?1-fadeAt(a,lia?.383:.437,lia?.54:.596):
      depart?(still?1:fadeAt(a,stepEnd,rear?.709:.829)):0
   const size=dockScale*ship.scale
   return {
      shown:lia||!solo,
      x:mix(walk,ship.x+size*seat.x,move),
      z:mix(before,ship.z+size*seat.z,move),
      lift:move*(ship.y+size*seat.y)+step*.308,
      seated:move,sit,angle:mix(0,lia?seat.yaw:seat.yaw-2*PI,move),
      look:(lia?.43:-.41)*sit,
      walk:step*Math.sin(move*8.5),
      glance:0
   }
 }
 const firstLia=solo||leadingLia
 const handoff=depart?fadeAt(a,.655,.966):0
 return {landing,outer,coming:false,mirrors,depart,pull,handoff,ship,lia:part('lia',firstLia),nico:part('nico',!firstLia)}
}
export function landingScene(r,still=false){
 if(!r.cinematic)return null
 return blocking(r.cinematic.kind,r.cinematic.u,r.i===8&&!r.cleared,still,r.lead==='lia')
}
