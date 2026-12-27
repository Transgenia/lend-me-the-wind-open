import {V} from '../art.js'
import {clamp} from './tide.js'

// Placement and yaw belong to the world. The hands and spine respond here.
export function walkPose(actor,{r,t,speed,walk,main,hasFan,flying,still,child,pose,leap}){
  if(!actor?.actor||!actor.pose)return actor?.hand
  const seated=pose?.sit??(flying?1:0)
  const energy=clamp(speed||0)*(1-seated),phase=child==='lia'?.17:.91
  const steps=pose?.entry
  const stride=steps||still||energy<.015?0:clamp(walk||0,-1,1)*(1-(leap?.crest||0))
  const breathing=still?.18:1
  const idle=still?0:Math.sin(t*.79+phase)
  const gaze=child==='lia'?.045:-.035
  const age=r?.effect?.age
  const using=age<.88&&!pose&&!leap&&!still?Math.sin(Math.PI*age/.88)**2*(1-energy):0
  const headYaw=gaze+(r?.near?(main?.075:-.12):main?0:.045)+idle*.035+
    (pose?.look??(child==='lia'?.39:-.38)*seated)
  const bend=Math.max(r?.duck||0,leap?.bend||0,pose?.bend||0,using*(main?.18:.025))
  const carrying=main&&r?.quay?.d.phase==='carry'
  const swing=leap?.swing||0
  const reach=carrying?V(.307,.645+.07*energy,.178):hasFan?
    V(flying?.245:.238+.012*idle+.105*bend+.048*swing,
      flying?.62:.57+.022*Math.sin(t*1.1+phase)-.203*bend+.13*swing,.145+.033*bend+.065*swing):null
  const left=pose?.left?V(...pose.left):null
  const right=pose?.right?V(...pose.right):reach
  const feet=steps?steps.feet.map(mark=>V(...mark)):null
  actor.pose(0,t,bend,stride,null,hasFan?1:0,false,right,feet,carrying,{
    natural:true,leap,left,talk:pose?.talk||0,seated,hasFan,idle:!pose&&!still?r?.idle:null,
    catching:r?.trial?.move==='jump'&&main?clamp((r.air-.023)/.43):main?.59*using:0,
    still,flying,
    armLift:breathing*.008*idle,
    // On the stairs the pelvis travels with the centre between contacts.
    // The spine can still lean into the climb without dragging either shoe.
    bodyLean:steps?.122*bend:stride*.011+(still?0:.004*idle)+.013*swing+(pose?.lean||0)*.3,
    bodyTilt:stride*-.026+(still?0:.006*idle)-(leap?.crest||0)*.116+.078*(leap?.descent||0)+(pose?.lean||0),
    headTilt:-.018+breathing*.012*idle+.119*swing-.116*(leap?.descent||0)-.153*using,
    headYaw
  })
  actor.head.rotation.x=still?0:.008*Math.sin(t*.51+phase)+(pose?.tilt||0)+(actor.head.userData?.idleRoll||0)
  return actor.hand
}
