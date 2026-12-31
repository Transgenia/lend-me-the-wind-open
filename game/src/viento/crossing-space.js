import {waterVisits} from './visits/water.js'
import {airVisits} from './visits/air.js'
import {airCurrent} from './visits/breeze.js'
import {starVisits} from './visits/stars.js'
import {projectedKeel} from './visits/anchor.js'
import {shipFlag} from './ship-flag.js'
import {helmFrame,helmLift} from './helm-frame.js'
import {landfallSpace} from './landfalls/space.js'
import {leapPose} from '../stance.js'
import {seatAt} from './seats.js'
import {starCurrent} from './sidereal-space.js'
import {scoutOverWater} from './bird-flight.js'
import {T,V,group,shape,box,blob,stone,link,tri,star,halo,lit,disc,ring,flat,stroke,tree,house,arch,lantern,pot,fix,seeded,wood,ivory,sun,gold,ice,tau,PI,sin,cos} from './craft.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,seatShade} from '../art.js'
import {sky,confetti} from './sky.js'
import {clamp} from './tide.js'
import {tepicHorizon,miniature} from './horizon-space.js'
import {jacarandaBanks} from './jacarandas.js'
import {lagoon} from './lagoon.js'
import {keepsakes} from './taller.js'
import {planetScale} from './planet-scale.js'
import {chartMotion} from './idle-planets.js'
import {portOrbit} from './idle-planets-space.js'
import {constellations} from './star-charts.js'
const palette=[0xe68c56,0x4c497e,0x219ba1,0xd28161,0xb385e1,0xf89752,0x68b1a1,0x4f99aa,0xce8050]
const mix=(a,b,u)=>a+(b-a)*u
function port(g,i){
  const node=group(g)
  node.scale.setScalar(planetScale(i))
  const land=group(node)
  blob(land,palette[i],0,-.14,0,1.34,1.2,1.34)
  for(let j=0;j<8;j++){
    const ring=group(land);ring.rotation.z=PI*j/4
    if(j%2)tree(ring,0,.98,0,.84,i===4||i===6||i===7,j)
    else house(ring,0,.951,0,.75,.824,j%4?0xeb8560:0xf2b965)
  }
  fix(land);flat(node,gold,0,-.12,0,1.87,.012).rotation.y=.317
  halo(node,0xffa864,6.1,0,0,-1.02,.53)
  return node
}
function cameraPort(scene,id){
  const node=group(scene)
  const {holder,ringGlow,band}=miniature(node,id)
  const rim=ring(node,0xffeb9f,0,-.01,0,1.69,.022,66)
  rim.material=new T.MeshBasicMaterial({color:0xffecae,transparent:true,depthWrite:false})
  return {node,holder,band,rim,glow:ringGlow,targetPosition:V(),mapPosition:V(),targetQuaternion:new T.Quaternion()}
}
function laterTone(entry,later){
  const {holder,rim,glow}=entry,signature=holder.children.map(child=>child.id).join(',')
  if(entry.later===later&&entry.signature===signature)return
  entry.later=later;entry.signature=signature
  holder.traverse(o=>{
    if(!o.isMesh||!o.material)return
    const materials=Array.isArray(o.material)?o.material:[o.material]
    for(const m of materials){
      if(!m.color)continue
      m.userData.planetFullColor??=m.color.clone()
      if(later)m.color.copy(m.userData.planetFullColor).lerp(new T.Color(0x728295),.68)
      else m.color.copy(m.userData.planetFullColor)
      if(m.emissive){
        m.userData.planetFullEmissive??=m.emissive.clone()
        m.emissive.copy(m.userData.planetFullEmissive)
        if(later)m.emissive.multiplyScalar(.22)
      }
    }
  })
  rim.material.color.set(later?0x8794a2:0xffecae)
  rim.material.opacity=later?.18:.76
  glow.material.opacity=later?.11:.29
}
function fadeEntry(entry,alpha){
  entry.holder.traverse(o=>{
    if(!o.isMesh||!o.material)return
    const materials=Array.isArray(o.material)?o.material:[o.material]
    for(const m of materials){
      if(m.userData.planetBaseOpacity===undefined)m.userData.planetBaseOpacity=m.opacity??1
      m.transparent=true;m.opacity=m.userData.planetBaseOpacity*alpha
    }
  })
}
function placePort(entry,p,cam,t,focus,targetId,u,boatX,approachSky,motion){
  const {node,holder,rim,glow}=entry
  const later=!!p.later
  laterTone(entry,later)
  const halfH=19*Math.tan((cam.fov||40)*PI/360),halfW=halfH*cam.aspect
  const selected=!later&&focus===p.id,destination=!later&&p.id===targetId
  const close=destination?approachSky:0
  const offset=clamp(Number(p.x)||0,-1,1)*.72*(1-.91*close)
  node.position.set(offset*halfW,(.398+.01*sin(.74*t+p.id)-(p.id===4?0:.067*close))*halfH,-19)
  node.position.applyQuaternion(cam.quaternion).add(cam.position)
  node.quaternion.copy(cam.quaternion)
  portOrbit(entry,motion,.28*sin(t*.23+p.id*1.76),.071*sin(t*.57+p.id*1.85))
  const approach=1-clamp(Math.abs((Number(p.x)||0)-boatX)/.7)
  const scale=planetScale(p.id,later)*(.81+.054*approach+(selected?.065:0)+(destination?.18*u:0))
  node.scale.setScalar(halfH*(Math.min(.086,.101*cam.aspect)*scale+close*Math.min(p.id===4?.131:.091,.174*cam.aspect)))
  rim.visible=!later&&selected&&close<.22
  rim.material.opacity=.65+.18*sin(2.83*t)
  glow.material.opacity=later?.1:(selected?.61:.24)+.1*sin(t*1.7+p.id)
}
function wing(scene){
 const flier=group(scene),tick=keepsakes(flier,0)
 flier.children.filter(o=>o.name!=='Colibri').forEach(o=>o.removeFromParent())
 const body=flier.getObjectByName('Colibri')
 return (j,cam,t)=>{
   const flight=scoutOverWater(j,t)
   flier.visible=!!flight
   if(!flight)return
   tick({guide:true},t)
   body.position.set(0,0,0)
   body.rotation.y=flight.dir<0?PI+.24:-.24
   const h=3.7*Math.tan(cam.fov*PI/360)
   flier.position.set(h*cam.aspect*(flight.x*2-1),h*(1-flight.y*2),-3.7).applyQuaternion(cam.quaternion).add(cam.position)
   flier.scale.setScalar(h*Math.min(.235,cam.aspect*.262))
 }
}
export function crossingSpace(gpu){
  const scene=new T.Scene(),skyTick=sky(scene,0,true),dust=confetti(scene,0)
  const horizon=tepicHorizon(scene,{planets:false,house:true,crossing:true}),wingTick=wing(scene)
  const water=lagoon(scene,gpu)
  const orchard=jacarandaBanks(scene,gpu?.compact),welcome=landfallSpace(scene,gpu?.compact)
  const air=group(scene),stars=group(scene),rnd=seeded(143)
  const underKeel=starCurrent(stars)
  const chain=group(stars)
  const chartStars=[]
  const pencil=new T.LineBasicMaterial({color:0xffdba2,transparent:true,opacity:.52,depthWrite:false})
  for(let j=0;j<9;j++){
    const p=group(chain,j*4.6-10.43,j%2?1.54+.52*sin(j):-1.64+.39*cos(j*2.1),-4.05-rnd()*2.13)
    p.rotation.z=.31*sin(j*1.82)
    p.scale.setScalar(.65+.36*rnd())
    const path=constellations[(j+5)%constellations.length]
    const curve=new T.BufferGeometry().setFromPoints(path.map(([x,y])=>V(x,y,0)))
    p.add(new T.Line(curve,pencil))
    for(const [k,[x,y]] of path.entries()){
      if(path.findIndex(([a,b])=>x===a&&y===b)!==k)continue
      const s=star(p,k===0?ice:sun,x,y,0,.079)
      halo(s,0xffda8b,.512,0,0,0,.58)
      chartStars.push([s,j*2.73+k*.53])
    }
  }
  const boat=group(scene),{hull,nico,lia,lamp}=cast(boat,true)
  hull.scale.setScalar(11.4);lamp.intensity=.22;lamp.distance=2.6
  seatShade(hull,seatAt(false))
  const starboardShade=seatShade(hull,seatAt(true))
  const wind=airCurrent(air,hull)
  const skyVisitor=airVisits(scene),starVisitor=starVisits(scene),lagoonVisitor=waterVisits(scene)
  const placeCue=projectedKeel(hull)
  const fan=nico.fan
  // Lamp trials live beside the sailing scene so they can move from the far
  // warning position to the boat's pass point without stealing the camera.
  const jumpFold=group(scene)
  tri(jumpFold,lit(0xffc95f),-1.08,0,-.48,0,.32,-.08,1.08,0,-.48)
  tri(jumpFold,lit(0xffe4a0),-1.08,0,-.48,0,.32,-.08,-.91,.035,.48)
  tri(jumpFold,lit(0xe99a43),1.08,0,-.48,0,.32,-.08,.91,.035,.48)
  tri(jumpFold,lit(0xffd87a),-.91,.035,.48,0,.32,-.08,.91,.035,.48)
  link(jumpFold,0xfff0bd,[-1.08,.008,-.48],[0,.326,-.08],.012)
  link(jumpFold,0xfff0bd,[0,.326,-.08],[1.08,.008,-.48],.012)
  link(jumpFold,0xffae45,[-.91,.041,.48],[0,.326,-.08],.009)
  link(jumpFold,0xffae45,[0,.326,-.08],[.91,.041,.48],.009)
  const lanternGarland=group(scene)
  stroke(lanternGarland,wood,Array.from({length:9},(_,i)=>{
    const x=-1.62+i*.405
    return [x,1.53-.18*(1-(x/1.62)**2),0]
  }),.016)
  for(let i=0;i<7;i++){
    const x=-1.5+i*.5,y=1.53-.18*(1-(x/1.62)**2)
    lantern(lanternGarland,x,y-.16,0,.42)
    if(i%2===0)halo(lanternGarland,0xffb34f,.44,x,y-.15,.04,.5)
  }
  const boatPatch=group(hull,.006,.077,.010)
  boatPatch.rotation.x=-.14
  box(boatPatch,0x138d86,0,0,0,.03,.021,.0028)
  for(const k of [-1,1])link(boatPatch,0xffedc6,[-.009,.006*k,.002],[.009,-.006*k,.002],.0011)
  const {flutter}=shipFlag(hull)
  const aqueduct=group(scene),masonry=group(aqueduct)
  for(let j=-2;j<=2;j++){
    const cx=j*2.24
    for(let k=0;k<17;k++){
      const angle=(k+.5)*PI/17
      box(masonry,k===8?0xf4c477:k%2?0xc58358:0xbe7253,cx+1.12*cos(angle),1.291+1.12*sin(angle),0,.207,1.16*PI/17,.413).rotation.z=angle
    }
  }
  for(const px of [-5.60,-3.36,-1.12,1.12,3.36,5.60]){
    box(masonry,0x874652,px,.584,0,.266,1.493,.395)
    for(let k=0;k<6;k++)box(masonry,k%2?0xc07255:0xc7805d,px,.109+k*.209,.182,.27,.191,.069)
    for(const y of [.115,1.295])box(masonry,0xe0a173,px,y,0,.382,.153,.513)
    box(masonry,0x885048,px,-.02,0,.473,.23,.568)
    lantern(masonry,px,2.716,.077,.836)
    for(const sign of [-1,1])pot(masonry,px+sign*.191,2.71,-.022,.47,true)
  }
  box(masonry,0x854e48,0,2.536,0,11.57,.207,.65)
  box(masonry,0x2b8e96,0,2.661,0,11.53,.066,.647)
  for(let j=-13;j<=13;j++)box(masonry,j%2?0xefa46f:0xffc283,j*.431,2.699,.326,.42,.119,.129)
  fix(masonry)
  const aqueductMaterials=[]
  aqueduct.traverse(o=>{
    if(!o.material)return
    o.material=o.material.clone();o.material.transparent=true;o.material.depthWrite=false;o.material.opacity=0
    aqueductMaterials.push(o.material)
  })
  aqueduct.visible=false
  const reflectionColors=[0xffe6a7,0xa8dfe1,0xc8b5e6,0xf2d096,0xd1a8cf]
  const moonReflections=Array.from({length:5},(_,i)=>{
    const root=group(scene),rings=[],glints=[],glow=halo(scene,reflectionColors[i],.95,0,0,0,.62)
    root.add(glow);glow.position.y=.075
    for(let j=0;j<3;j++){
      const m=new T.Mesh(new T.TorusGeometry(.39+j*.31,.012,5,32),new T.MeshBasicMaterial({color:reflectionColors[i],transparent:true,depthWrite:false,opacity:0}))
      m.rotation.x=-PI/2;m.scale.set(1,.28+j*.12,1);root.add(m);rings.push(m)
    }
    const moon=new T.Mesh(new T.SphereGeometry(.295,20,10),new T.MeshBasicMaterial({color:reflectionColors[i],transparent:true,depthWrite:false,opacity:0}))
    moon.position.y=.037;moon.scale.y=.61;root.add(moon)
    for(let j=0;j<7;j++){
      const m=new T.Mesh(new T.PlaneGeometry(.38-j*.039,.055),new T.MeshBasicMaterial({color:reflectionColors[i],side:T.DoubleSide,transparent:true,depthWrite:false,opacity:0}))
      m.rotation.x=-PI/2;m.position.set(.09*sin(i*1.2+j),.025,.32+j*.26);root.add(m);glints.push(m)
    }
    root.visible=false
    return {root,rings,moon,glints,glow}
  })
  const foldedMap=group(scene),mapPanels=[]
  for(let j=0;j<5;j++){
    const panel=group(foldedMap),paper=box(panel,[0xe5c995,0xf0d9ad,0xd9bc8b,0xf4dfb5,0xe2c59a][j],0,.025,0,1.02,.05,1.76)
    box(panel,0x9b6b59,0,.054,0,1.03,.018,1.78)
    const color=[0xaf5e49,0xb77752,0x378e8e,0x855f8b,0x936f9d][j]
    if(j===0){box(panel,color,0,.067,-.28,.54,.025,.52);link(panel,0x613f4d,[0,.07,-.55],[0,.07,-.01],.022)}
    else if(j===1){for(let k=-1;k<=1;k++)box(panel,color,k*.22,.067,-.22,.12,.025,.38)}
    else if(j===2){for(let k=0;k<3;k++){const r=new T.Mesh(new T.TorusGeometry(.18+k*.1,.012,4,20),new T.MeshBasicMaterial({color:0x3d8f8a}));r.rotation.x=-PI/2;r.position.set(0,.07,-.24);panel.add(r)}}
    else if(j===3){const clock=new T.Mesh(new T.CircleGeometry(.23,20),new T.MeshBasicMaterial({color:0x856375}));clock.position.set(0,.07,-.24);panel.add(clock);link(panel,0x57414d,[0,.08,-.24],[0,.08,-.42],.012)}
    else{for(let k=-1;k<=1;k++)blob(panel,0x9a78a6,k*.16,.09,-.26,.1,.03,.12)}
    box(panel,0x9a715d,0,.064,.66,.46,.022,.028)
    mapPanels.push(panel)
  }
  foldedMap.visible=false
  let island
  const portNodes=new Map()
  const sourceNodes=new Map()
  const traceCount=25,traceGeometry=new T.BufferGeometry()
  traceGeometry.setAttribute('position',new T.BufferAttribute(new Float32Array(traceCount*3),3))
  const sourceTrace=new T.Line(traceGeometry,new T.LineBasicMaterial({color:0xffdfaa,transparent:true,opacity:0,depthWrite:false,depthTest:false}))
  sourceTrace.renderOrder=-2;scene.add(sourceTrace)
  const ndcPoint=V(),ndcDirection=V(),waterCenter=V(),waterLeft=V(),waterRight=V(),mapWater=V(),mapEdge=V()
  function waterAt(cam,nx,ny,out){
    ndcPoint.set(clamp(nx,-.96,.96),clamp(ny,-.94,.94),.5).unproject(cam)
    ndcDirection.copy(ndcPoint).sub(cam.position).normalize()
    const dy=Math.abs(ndcDirection.y)<.025?-.025:ndcDirection.y
    return out.copy(cam.position).addScaledVector(ndcDirection,-cam.position.y/dy).setY(.035)
  }
  // Return to the actual Amanecer model from the first voyage.
  let requested=false
  function dawn(){
    if(requested)return
    requested=true
    const url=import.meta.env.DEV?'/dawn-orbit.glb':import.meta.env.MODE==='site'?'../assets/4e0c6a1602831f47-dawn-orbit.glb':'../dawn-orbit.glb'
    new GLTFLoader().loadAsync(url).then(({scene:original})=>{
      const bounds=new T.Box3().setFromObject(original),span=bounds.getSize(V())
      const k=3.35/Math.max(span.x,span.y,span.z)
      const holder=group(scene)
      original.scale.multiplyScalar(k)
      original.position.sub(bounds.getCenter(V()).multiplyScalar(k))
      holder.add(original)
      island[6].visible=false
      island[6]=holder
    }).catch(()=>{}) // The hand-built model remains visible if this optional landmark is offline.
  }
  scene.add(new T.HemisphereLight(0xffe2ce,0x6d578e,2.35))
  const rim=new T.DirectionalLight(0xffca84,2.6);rim.position.set(-4,5,5);scene.add(rim)
  const fill=new T.PointLight(0xff9353,2.87,4);fill.position.set(0,1.1,1.3);boat.add(fill)
  let profile
  return {scene,release:water.release,render(j,t,cam,dt=1/60,still=false){
    const goal=j.sideView?1:0
    profile=still||profile===undefined?goal:T.MathUtils.damp(profile,goal,8,dt)
    cam.userData.sideMix=profile
    const frame=helmFrame(cam.aspect,profile),fov=frame.fov
    if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
    const {u,medium,steer}=j
    const progress=clamp(u),w=medium==='water',v=medium==='air',deep=medium==='stars',k=progress*progress*(3-2*progress)
    const altitude=w?0:1
    const suppliedPorts=Array.isArray(j.ports)
    const revealData=j.reveal
    const revealActive=!!revealData&&j.from===8&&j.leg==='choose'&&medium==='water'&&j.ports?.length===5
    const revealIndex=revealActive?clamp(Math.round(revealData.index||0),0,3):-1
    const revealProgress=revealActive?clamp(Number(revealData.progress)||0):0
    const renderTime=revealActive&&revealData.still?0:t
    if(!suppliedPorts){
      island??=Array.from({length:9},(_,i)=>port(scene,i))
      if(j.from===-1)dawn()
    }
    air.visible=v;stars.visible=deep
    const lift=helmLift(renderTime,medium,steer)
    const journeyX=clamp(Number.isFinite(j.x)?j.x:clamp((k-.5)*1.9/3+steer*.471/3,-1,1),-1,1)
    const c=suppliedPorts?frame.distance:Math.max(6.99+.81*cos(progress*tau),4.62/cam.aspect)
    const halfH=c*Math.tan(cam.fov*PI/360),span=halfH*cam.aspect
    const docked=j.to===4?0:(j.finalBeat||0)
    const atPier=journeyX*(1-.43*docked)
    const x=suppliedPorts ? span*.97*atPier : (k-.5)*1.9+steer*.471
    const boatScale=suppliedPorts?frame.scale:1
    boat.scale.setScalar(boatScale)
    const z=suppliedPorts?steer*.043:steer*.56
    const trial=j.to===5&&j.leg==='cross'?j.trial:null
    const trialMove=trial?.move
    const jumpLift=trialMove==='jump'?clamp(Number(j.air)||0,0,.89)*boat.scale.x:0
    const duck=trialMove==='duck'?clamp(Number(j.duck)||0,0,1):0
    const waterArrival=revealActive&&revealIndex===0?T.MathUtils.smoothstep(revealProgress,.04,.97):1
    const descent=revealActive&&revealIndex===0?1-waterArrival:0
    const revealX=x-span*.18*descent,revealZ=z-1.16*descent
    boat.scale.setScalar(boatScale*(revealActive&&revealIndex===0 ? .78+.22*waterArrival : 1))
    boat.position.set(revealX,lift+.063+jumpLift+2.12*descent,revealZ)
    boat.rotation.set(.041*sin(renderTime*1.31)-.06*descent,-.05-.162*steer-.154*k+.29*profile,.047*sin(renderTime*1.66)+lift*.155+.039*steer+.12*descent)
    flutter(renderTime)
    for(const actor of [lia,nico]){
      const big=actor===lia
      actor.actor.visible=!(j.solo&&actor===nico)
      const rebound=j.leap?leapPose(j,big,!big):null
      const brace=rebound?Math.min(.79,.119+rebound.bend*.69):duck
      const counter=rebound?.swing||0
      const seat=seatAt(!big)
      // Hips ride the folded paper itself. Let the spine absorb part of
      // its roll with a different response from either side of the sail.
      const balance=(big?-.55:.48)*boat.rotation.z
      actor.pose(0,renderTime,brace,0,null,0,false,
        big?V(.236,.528+.013*sin(1.64*renderTime)-.097*duck+.21*counter,.16):
        V(.243,.60-.17*duck+.126*counter,.12),null,false,
        {natural:true,flying:true,still,seated:1,idle:j.idle,deck:j.deck,hasFan:!big&&!j.solo,
         bodyTilt:balance+.041*steer,headTilt:.025+.143*counter-.12*duck,
         headYaw:big?.43:-.39,armLift:.15*counter})
      actor.freeHand.rotation.z+=.35*counter
      actor.actor.position.set(seat.x,seat.y,seat.z).multiplyScalar(hull.scale.x)
      actor.actor.rotation.set(0,seat.yaw,0)
      actor.actor.scale.multiplyScalar(.966)
      // Positive local pitch points their chins up regardless of the hull's yaw.
      if(revealActive){
        const gaze=revealIndex+revealProgress
        const down=T.MathUtils.smoothstep(gaze,big?1.23:.88,big?1.62:1.21)
          *(1-T.MathUtils.smoothstep(gaze,big?2.08:2.29,big?2.43:2.61))
        const up=T.MathUtils.smoothstep(gaze,big?2.18:2.43,big?2.66:2.86)*(1-T.MathUtils.smoothstep(gaze,3.44,3.98))
        actor.head.rotation.z+=.386*up-.429*down
        actor.head.rotation.y+=(big?-.235:.391)*down
      }
      actor.shadow.visible=false
    }
    starboardShade.visible=fan.visible=!j.solo
    fan.position.copy(nico.hand.position)
    fan.rotation.y=-.39
    fan.rotation.z=.164+.17*sin(1.79*renderTime)+(fan.userData.idleTilt||0)
    boatPatch.visible=!!j.patched
    const trialMark=j.marks?.[j.gate]
    if(trial){
      const laneX=trial.passed&&Number.isFinite(trial.x)?clamp(trial.x,-1,1):trialMark?.x??journeyX
      const obstacleX=suppliedPorts?span*.97*laneX:laneX
      const approach=clamp(Number(trial.approach)||0,0,1)
      const clearance=trial.passed?clamp(Number(trial.clearance)||0,0,1):0
      const obstacleZ=z+(trial.passed ? .12+clearance*2.25 : .12+(1-approach)*1.12)
      const size=trial.passed?Math.max(.025,1-clearance):.74+.26*approach
      jumpFold.visible=trialMove==='jump'&&clearance<.99
      lanternGarland.visible=trialMove==='duck'&&clearance<.99
      jumpFold.position.set(obstacleX,lift-.04,obstacleZ)
      jumpFold.scale.setScalar(size)
      lanternGarland.position.set(obstacleX,lift+.063,obstacleZ)
      lanternGarland.scale.setScalar(size)
    }else{
      jumpFold.visible=false;lanternGarland.visible=false
    }
    water.tick(renderTime,boat,j,c,profile)
    if(deep){
      underKeel(j,t,x,lift+.063,z,boat.scale.x)
      chain.position.x=-u*14-.21*sin(.34*t)
      chain.position.y=.117*sin(.49*t)
      for(const [s,phase] of chartStars)s.scale.setScalar(.8+.24*sin(phase+1.23*t)+.25*Math.max(0,cos(t*.81+phase))**6)
    }
    island?.forEach((land,n)=>{
      if(suppliedPorts){land.visible=false;return}
      const incoming=n===j.to
      land.visible=w&&(incoming||n===(j.from<0?6:j.from))
      if(!land.visible)return
      land.position.set(incoming?9-k*6.06:-3.9-9*k,w?1.68:2.39+sin(t*.5)*.39,incoming?-10+5.62*k:-3.7-8*k)
      land.rotation.z=-.45+progress*.56
      land.scale.setScalar(incoming?.524+k*.56:1.19-k*.57)
    })
    if(suppliedPorts){
      const targetX=span*.25*atPier,camY=frame.rise*c+lift+.063
      cam.position.set(targetX,camY,c)
      cam.lookAt(targetX,camY-c*Math.tan(frame.tilt),0)
    }else{
      cam.position.set(.63*sin(t*.58),2.29+.25*sin(t*.73)+lift*.49,c)
      cam.lookAt(x*.389,.86+lift*.49,0)
    }
    if(v)wind(j,renderTime,cam,still)
    if(revealActive&&revealIndex===0){
      const alpha=1-T.MathUtils.smoothstep(revealProgress,.58,1)
      // The visible water starts below the reflection plane's far edge.
      const footing=-.057
      waterAt(cam,0,footing,waterCenter);waterAt(cam,-.7,footing,waterLeft);waterAt(cam,.7,footing,waterRight)
      const bridgeWidth=waterLeft.distanceTo(waterRight),bridgeScale=bridgeWidth/7.5
      aqueduct.visible=alpha>.01
      aqueduct.position.copy(waterCenter)
      aqueduct.quaternion.setFromAxisAngle(V(0,1,0),Math.atan2(-(waterRight.z-waterLeft.z),waterRight.x-waterLeft.x))
      aqueduct.scale.set(bridgeScale,bridgeWidth/(1.4*cam.aspect)*Math.min(.211,.086+.079*cam.aspect),bridgeScale)
      aqueductMaterials.forEach(m=>{m.opacity=alpha})
    }else aqueduct.visible=false
    const moonAlpha=revealActive&&revealIndex===1?
      T.MathUtils.smoothstep(revealProgress,0,.18):
      revealActive&&revealIndex===2?1-T.MathUtils.smoothstep(revealProgress,0,.32):0
    for(let i=0;i<moonReflections.length;i++){
      const reflection=moonReflections[i],port=j.ports?.[i]
      reflection.root.visible=moonAlpha>.015&&!!port
      if(!reflection.root.visible)continue
      // Bow the row around the keel. A straight row hid the fifth reflection.
      const nx=.72*clamp(Number(port.x)||0,-1,1)
      const moonY=-.505+.168*Math.abs(nx)
      waterAt(cam,nx,moonY,waterCenter);waterAt(cam,nx+.14,moonY,waterRight)
      const radius=waterCenter.distanceTo(waterRight)*.39,pulse=1+.06*sin(renderTime*1.25+i*1.7)
      reflection.root.position.copy(waterCenter);reflection.root.position.y=.079
      reflection.root.scale.setScalar(radius)
      reflection.rings.forEach((m,n)=>{m.material.opacity=moonAlpha*(.79+.16*sin(renderTime*1.6+i+n));m.scale.set(1,.38+.12*n*pulse,1)})
      reflection.moon.material.opacity=moonAlpha
      reflection.glow.material.opacity=moonAlpha*(.74+.18*sin(renderTime*1.4+i))
      reflection.glints.forEach((m,n)=>{m.material.opacity=moonAlpha*(.53+.19*sin(renderTime*1.7+n+i));m.scale.x=.76+.24*(.5+.5*sin(renderTime+n*1.9+i))})
    }
    foldedMap.visible=revealActive&&revealIndex===2&&revealProgress<.995
    let mapScale=0
    if(foldedMap.visible){
      const opened=T.MathUtils.smoothstep(revealProgress,0,.88)
      waterAt(cam,0,-.4,mapWater);waterAt(cam,.22,-.4,mapEdge)
      mapScale=mapWater.distanceTo(mapEdge)/2.18
      foldedMap.position.copy(mapWater);foldedMap.scale.set(mapScale,1,mapScale*.58)
      mapPanels.forEach((panel,i)=>{
        panel.position.set((i-2)*1.09*opened,0,(i%2?-.13:.13)*opened)
        panel.rotation.set(0,(i-2)*.055*(1-opened),.12*sin(renderTime*.31+i)*(1-opened))
      })
    }
    welcome(j,cam,renderTime,c)
    orchard(j,cam,renderTime,c);skyTick(renderTime,cam,medium);dust(renderTime,.061);horizon(renderTime,cam,journeyX,altitude);wingTick(j,cam,renderTime)
    const cue=placeCue(still||revealActive||trial||j.solo?null:j.visit,cam)
    lagoonVisitor(w?cue:null,cam,boat)
    skyVisitor(v?cue:null,cam,boat)
    starVisitor(deep?cue:null,cam,boat)
    const targetId=Number.isFinite(Number(j.to))?Math.round(Number(j.to)):-1
    const focus=Number.isFinite(Number(j.focus))?Math.round(Number(j.focus)):-1
    if(suppliedPorts){
      const live=new Set(),motion=chartMotion(j)
      for(const p of j.ports){
        if(!p||!Number.isFinite(Number(p.id)))continue
        const id=Math.round(Number(p.id));if(id<0||id>8)continue
        live.add(id)
        if(!portNodes.has(id))portNodes.set(id,cameraPort(scene,id))
        const entry=portNodes.get(id)
        placePort(entry,p,cam,renderTime,focus,targetId,progress,journeyX,j.approach||0,motion?.id===id?motion:null)
        if(revealActive&&revealIndex<2){
          entry.node.visible=false;fadeEntry(entry,0)
        }else if(revealActive&&revealIndex===2){
          const rise=T.MathUtils.smoothstep(revealProgress,0,1),targetScale=entry.node.scale.x
          entry.targetPosition.copy(entry.node.position);entry.targetQuaternion.copy(entry.node.quaternion)
          const startX=.72*clamp(Number(p.x)||0,-1,1)*.24
          waterAt(cam,startX,-.4,entry.mapPosition)
          entry.node.position.lerpVectors(entry.mapPosition,entry.targetPosition,rise)
          entry.node.scale.setScalar(targetScale*(.12+.88*rise))
          entry.node.quaternion.identity().slerp(entry.targetQuaternion,rise)
          entry.node.visible=rise>.005;fadeEntry(entry,rise)
          entry.glow.material.opacity*=rise
        }else{
          entry.node.visible=true;fadeEntry(entry,1)
        }
      }
      for(const [id,{node}] of portNodes)if(!live.has(id))node.visible=false
    }else for(const {node} of portNodes.values())node.visible=false
    const sourceId=Number(j.from),visualTargetId=j.leg==='choose'?focus:targetId
    const targetPort=(j.ports||[]).find(p=>Number(p?.id)===visualTargetId)
    const targetEntry=portNodes.get(visualTargetId)
    const showSource=j.leg!=='choose'&&Number.isFinite(sourceId)&&sourceId>=0&&sourceId<=8&&sourceId!==targetId
    sourceTrace.visible=showSource&&!!targetEntry?.node.visible
    for(const entry of sourceNodes.values()){entry.node.visible=false;entry.node.name=''}
    if(showSource){
      if(!sourceNodes.has(sourceId))sourceNodes.set(sourceId,cameraPort(scene,sourceId))
      const source=sourceNodes.get(sourceId)
      source.node.visible=true;source.node.name='departure';source.node.userData.port=sourceId
      const destinationX=targetPort?clamp(Number(targetPort.x)||0,-1,1):journeyX
      const side=targetPort?(destinationX>0?-1:destinationX<0?1:(sourceId%2?-1:1)):(journeyX>=0?-1:1)
      const distance=19+progress*22,halfH=distance*Math.tan((cam.fov||40)*PI/360),halfW=halfH*cam.aspect
      source.node.position.set(side*.67*halfW,.31*halfH,-distance).applyQuaternion(cam.quaternion).add(cam.position)
      source.node.quaternion.copy(cam.quaternion)
      source.node.scale.setScalar(halfH*Math.min(.083,.101*cam.aspect)*planetScale(sourceId)*(.72-.24*progress))
      source.rim.visible=false;source.glow.material.opacity=.21*(1-progress*.7)
      fadeEntry(source,1-progress*.5)
      if(sourceTrace.visible){
        const p0=source.node.position,p3=targetEntry.node.position
        const up=V(0,1,0).applyQuaternion(cam.quaternion)
        const p1=p0.clone().lerp(p3,.31).addScaledVector(up,halfH*.25)
        const p2=p0.clone().lerp(p3,.69).addScaledVector(up,halfH*.25)
        const position=traceGeometry.attributes.position
        for(let q=0;q<traceCount;q++){
          const u=q/(traceCount-1),v=1-u
          position.setXYZ(q,v*v*v*p0.x+3*v*v*u*p1.x+3*v*u*u*p2.x+u*u*u*p3.x,
            v*v*v*p0.y+3*v*v*u*p1.y+3*v*u*u*p2.y+u*u*u*p3.y,
            v*v*v*p0.z+3*v*v*u*p1.z+3*v*u*u*p2.z+u*u*u*p3.z)
        }
        position.needsUpdate=true;traceGeometry.computeBoundingSphere()
        sourceTrace.material.color.set(j.from===4||j.to===4?0xd99bda:medium==='air'?0xb5e7ed:medium==='stars'?0xb9a8ef:0xffd899)
        sourceTrace.material.opacity=.24*(1-progress*.48)
      }
    }
  }}
}
