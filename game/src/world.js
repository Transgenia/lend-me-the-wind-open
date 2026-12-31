import {openPieces,pottery,planter} from './oficios/pieces.js'
import {graphicsOptions,pixelController} from './graphics.js'
import {webglSurface} from './webgl-surface.js'
import {tepicHorizon,miniature} from './viento/horizon-space.js'
import {seatAt,seatOn} from './viento/seats.js'
import {patioPose} from './patio-pose.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {V,group,cast,courtyard,halo,lightweight} from './art.js'
import {makeRiver,riverAt,skyLights} from './river.js'
import {createTurn} from './turn.js'
import {opening} from './prologue.js'
import {makePassage} from './passage.js'
import {particles,shadows} from './air.js'
import {makeLanes} from './lanes.js'
import {portalAt,echoes,inspectAt} from './sim.js'
import {testing} from './discover.js'
import {workshops} from './workshop.js'
import {makeHands} from './hands.js'
import {makeHaven} from './haven.js'
import {illustrated} from './illustrated.js'
const {sin,cos,PI}=Math
const clamp=T.MathUtils.clamp
const smooth=T.MathUtils.smoothstep
export async function makeWorld(canvas,onCameraMove,device=null,drawOnPaper=false){
  const query=new URLSearchParams(location.search)
  const paper=drawOnPaper||query.get('view')==='paper'
  const renderer=!paper&&(device||webglSurface(canvas))
  if(!renderer)return illustrated(canvas)
  const profile=graphicsOptions(query,innerWidth,matchMedia('(pointer:coarse)').matches)
  const pixels=pixelController({...profile,economy:device?.economy})
  renderer.outputColorSpace=T.SRGBColorSpace
  const scene=new T.Scene()
  const horizonTick=tepicHorizon(scene,{house:false,planets:true})
  const viewer=new T.PerspectiveCamera(35,1,.07,100)
  const loader=new GLTFLoader()
  const base=import.meta.env.BASE_URL
  const [plate,model,windowsWorld,terracesWorld]=await Promise.all([
    new T.TextureLoader().loadAsync(base+'tepic.webp'),
    loader.loadAsync(lightweight?base+'tejados-low.glb':base+'tejados.glb'),
    loader.loadAsync(base+'ventanas.glb'),
    loader.loadAsync(base+'terrazas.glb'),
    openPieces({maceta:pottery,jardinera:planter})
  ])
  plate.colorSpace=T.SRGBColorSpace
  plate.center.set(.5,.5)
  scene.background=plate
  let gauge
  scene.add(new T.HemisphereLight(0xd6e8ff,0x875b80,1.38))
  const sun=new T.DirectionalLight(0xffcb99,2.12)
  sun.position.set(-5,6,3)
  const rim=new T.DirectionalLight(0xff9e42,2.7)
  rim.position.set(2,3,-4)
  scene.add(sun,rim)
  const planet=group(scene,4.14,2.27,-4.45)
  const roofPort=miniature(planet,8);roofPort.holder.scale.setScalar(.731)
  model.scene.scale.setScalar(1.52)
  halo(planet,0xffb76b,9.4,0,0,-.86,.28)
  const windows=model.scene.getObjectByName('AmberWindows')?.material
  const portGlow=halo(planet,0xffb52b,.92,-1.74,.08,.61,.14)
  // Keep the distant orbits on the far sky, with a smaller parallax than the playable planet.
  scene.add(viewer)
  const sky=group(viewer)
  const far=[windowsWorld.scene,terracesWorld.scene]
  for(const [i,body] of far.entries()){
    sky.add(body)
    halo(body,i?0xffbe5c:0x62deff,4.7,0,0,-.46,.53)
  }
  const facing=createTurn()
  let facingYaw=0,distantVisible=0
  const targets={boat:V(),nico:V()}
  const {lia,nico,hull,bow,lamp}=cast(scene,true)
  const soloSeat=V(),soloYaw=new T.Quaternion().setFromAxisAngle(V(0,1,0),seatAt(false).yaw)
  const boardingYaw=new T.Quaternion()
  const lights=skyLights(scene), kitchen=courtyard(scene)
  const prologue=opening(scene,lia,nico,hull)
  const relayFan=nico.fan.clone()
  scene.add(relayFan)
  let act,walkY=null,assetError=false,loading,released=false
  function loadAct(){
    if(!loading){
      assetError=false
      loading=Promise.all([
        loader.loadAsync(lightweight?base+'tejados-paseo.glb':base+'tejados-alta.glb'),
        loader.loadAsync(lightweight?base+'ventanas-paseo.glb':base+'ventanas-alta.glb'),
        loader.loadAsync(base+'tepic-orbit.glb'),
        loader.loadAsync(base+'dawn-orbit.glb')
      ])
        .then(async models=>{
          // The browser may have switched to another renderer during a fetch.
          if(released)return
          const passage=await makePassage(renderer,plate,model.scene,windowsWorld.scene,terracesWorld.scene,models,targets)
          if(!released)act=passage
        })
        .catch(error=>{assetError=true;loading=null;console.error(error)})
    }
    return loading
  }
  const river=makeRiver(scene)
  const spray=particles(scene,'SPRAY',670,0xffedcc)
  const breeze=particles(scene,'FIREFLY',530,0xffd683)
  const wake=V()
  let stageStats={}
  const lanes=makeLanes(renderer,plate,loader,targets)
  const lab=workshops(renderer,plate,loader)
  let hands
  const haven=makeHaven(renderer,plate)
  shadows(renderer,scene,sun,6)
  let aspect,low,renderCount=0,yaw=0,pitch=0,switchMix=1,prevX=0,prevTime=-1,stride=0
  let gap=null,visible=true
  function resize(){
    if(!canvas.clientWidth||!canvas.clientHeight)return
    const w=canvas.clientWidth,h=Math.max(1,canvas.clientHeight)
    aspect=w/h
    low=lightweight||w<900
    renderer.setPixelRatio(pixels.resize(w,h,devicePixelRatio))
    renderer.setSize(w,h,false)
    viewer.aspect=aspect
    viewer.fov=35
    viewer.updateProjectionMatrix()
    plate.repeat.set(Math.min(1,aspect/2),Math.min(1,2/aspect))
  }
  resize()
  addEventListener('resize',resize)
  let patioFlowers,petalTransform
  function draw(s,controls,delta,story){
    // Prime the reflection pass and the walking shaders before presenting the title.
    // The real title replaces both draws synchronously, before the first browser paint.
    if(pixels.observe())resize()
    if(renderCount===0&&!device){
      haven(0)
      lanes.warm()
    }
    const intro=story.stage==='intro'
    const title=story.stage==='title'
    if(testing(s.phase)){
      stageStats=lab.draw(s,controls.steady)
      walkY=null;gap=null;renderCount++
      onCameraMove()
      return 0
    }
    if(s.together&&(s.phase==='ending'&&s.age>=1.14||s.phase==='haven'||s.phase==='end')){
      const crossing=s.phase==='ending'
      haven(crossing?s.age:9+(s.phase==='haven'?s.age:7),echoes(s)|Number(!!s.tabby),controls.steady,!!s.patched)
      stageStats={sceneCue:crossing?'local-channel-crossing':'far-shore-greeting',landingProgress:crossing?s.flight:1}
      walkY=null;gap=null;renderCount++
      onCameraMove()
      return 0
    }
    lab.prepare(inspectAt(s))
    if(s.phase==='hands'){
      hands??=makeHands(renderer,plate)
      hands(s.age)
      stageStats={sceneCue:s.phase}
      walkY=null;gap=null;renderCount++
      onCameraMove()
      return 0
    }
    if(s.phase==='roam'){
      const shot=lanes.draw(s,controls,delta)
      stageStats=shot
      walkY=shot.walkY;facingYaw=shot.facingYaw
      gap=null;renderCount++
      onCameraMove()
      return clamp(shot.pan,-1,1)
    }
    if(s.phase==='roofs'||s.phase==='windows')lanes.prepare(portalAt(s))
    const reunion=['home','gift','ending'].includes(s.phase)
    const departure=s.phase==='ending'
    if(act&&s.travel===1&&s.phase!=='arrived'&&(!reunion||(departure&&s.age>=1.14))){
      const shot=act(s,controls,delta)
      stageStats={orbitNames:shot.orbitNames,orbitVisible:shot.orbitVisible,landingProgress:shot.landingProgress,footLift:shot.footLift,sceneCue:shot.sceneCue,millSpeed:shot.millSpeed}
      walkY=shot.walkY
      facingYaw=shot.facingYaw
      gap=null
      renderCount++
      onCameraMove()
      return clamp(shot.pan,-1,1)
    }
    stageStats={landingProgress:0,footLift:0,sceneCue:'',millSpeed:0}
    walkY=null
    const t=intro||title?story.time:s.t
    const u=reunion?(departure?s.flight:0):s.travel
    const held=s.phase==='hold',sailing=s.phase==='sail'||s.phase==='arrived'||departure
    const local={...s,t,travel:u,boatZ:reunion?0:s.boatZ,wind:(intro||title)?.19:s.wind}
    prologue.hide()
    relayFan.visible=false
    if(t<prevTime||prevTime<0){
      prevX=s.x;stride=0;switchMix=1;yaw=0;pitch=0
    }
    const dt=Math.max(0,t-prevTime)
    const vel=dt>0?(s.x-prevX)/dt:0
    stride=T.MathUtils.damp(stride,Math.sign(vel),19,delta)
    prevX=s.x;prevTime=t
    const passage=smooth(u,.014,.115)
    const water=riverAt(u,sailing?local.boatZ:0)
    const bob=sin(t*4.4)*.007+s.wind*.008
    const yawBoat=new T.Quaternion().setFromAxisAngle(V(0,1,0),reunion||intro?0:s.angle)
    const orient=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(water.along,water.up,water.across))
    const size=1.55+.12*passage
    hull.scale.setScalar(size)
    hull.quaternion.copy(yawBoat).slerp(orient,passage)
    hull.rotateY(-.18*s.steer)
    hull.rotateX(sin(t*3.45)*.048+s.steer*.13)
    hull.rotateZ(sin(t*3.1)*.048)
    const pivot=V(.245+s.boatX,.09+bob,sailing?0:s.boatZ)
    if(held)pivot.y=.106
    hull.position.copy(pivot).sub(bow.position.clone().multiplyScalar(size).applyQuaternion(hull.quaternion))
    hull.position.lerp(water.p.clone().addScaledVector(water.up,bob+.014),passage)
    lamp.intensity=.094+s.wind*.04
    const grip=bow.getWorldPosition(V())
    facingYaw=facing(s)
    const crouch=held?1:.68*smooth(s.x,-.74,-.38)*(1-passage)*(1+cos(facingYaw))*.5
    const patio=intro||title?null:patioPose(s,controls.steady)
    const aboard=sailing && u>.014&&!departure
    if(aboard){
      const f=smooth(u,.014,.112)
      const seat=seatOn(hull,false,soloSeat)
      lia.actor.position.lerpVectors(V(-.38,.058,.03),seat,f)
      lia.actor.position.y+=sin(f*PI)*.083
      lia.actor.quaternion.identity().slerp(boardingYaw.multiplyQuaternions(hull.quaternion,soloYaw),f)
      lia.pose(s.x,t,.31*sin(f*PI),0,grip,0,true,null,null,false,{
        natural:true,seated:smooth(f,.71,1),idle:s.idle,deck:s.deck,headYaw:.43
      })
      lia.actor.scale.setScalar(1-.865*f)
    }else{
      lia.actor.rotation.set(0,facingYaw,0)
      const waving=s.phase==='gift'||departure
      const breath=departure?s.wind:s.breath
      const move=patio?.lia
      // Let go of the preparatory reach at the water's edge to jump.
      // The real grab still uses the exact, unmodified bow marker.
      const bend=move?(move.gait.leap?Math.max(move.bend,crouch*(1-move.weight)):
        crouch+(1-crouch)*move.bend):reunion?.1:crouch
      const palm=move?(crouch?grip.clone().lerp(V(s.x+.24,.405,.202),move.weight):null):grip
      lia.pose(s.x,t,bend,sin(t*10)*Math.abs(stride)*(1-(move?.gait.leap?.crest||0)),palm,0,false,
        waving?V(.27+.13*breath,.69+.11*breath,.14):null,null,false,
        move?.gait??(s.idle&&!held&&!waving?{idle:s.idle,hasFan:false}:null))
      if(move)lia.actor.position.y+=move.lift
    }
    if(departure){
      const f=smooth(u,.014,.112)
      const seat=seatOn(hull,false,soloSeat)
      nico.actor.position.lerpVectors(V(.07,.118,.09),seat,f)
      nico.actor.position.y+=sin(f*PI)*.074
      nico.actor.quaternion.identity().slerp(boardingYaw.multiplyQuaternions(hull.quaternion,soloYaw),f)
      nico.pose(0,t,.26*sin(f*PI),0,null,0,true,null,null,false,{
        natural:true,seated:smooth(f,.71,1),idle:s.idle,deck:s.deck,headYaw:.39
      })
      nico.actor.scale.setScalar(.36-.22*f)
    }else{
      const swap=s.phase==='gift'?smooth(s.age,0,1.05):0
      nico.actor.rotation.set(0,0,0)
      const nx=-3.21+swap*3.28
      nico.pose(nx,t,Math.max(.12*s.fan,patio?.nico.bend||0),s.phase==='gift'&&swap>0&&swap<1?sin(t*14):0,V(),s.fan,false,
        patio?V(...patio.fanHand):null,null,false,patio?.nico.gait??(s.idle&&!reunion?{idle:s.idle,hasFan:true}:null))
      if(patio){
        nico.actor.position.y+=patio.nico.lift
        nico.fan.rotation.z+=patio.fanTilt
      }
      if(s.phase==='gift'){
        nico.actor.position.z+=.34*sin(swap*PI)+.24*swap
        nico.actor.position.y+=.13*sin(swap*PI)+.06*swap
        nico.actor.scale.setScalar(.82-.46*swap)
        nico.shadow.visible=swap<.86
      }
      if(s.phase==='home')nico.fan.rotation.z=-.61
    }
    lia.shadow.scale.setScalar(1-.27*(patio?.lia.lift||0))
    nico.shadow.scale.setScalar(1-.27*(patio?.nico.lift||0))
    if(patio?.petals.length){
      if(!patioFlowers){
        patioFlowers=new T.InstancedMesh(new T.IcosahedronGeometry(1),
          new T.MeshBasicMaterial({color:0xff7287}),6)
        petalTransform=new T.Object3D()
        patioFlowers.frustumCulled=false
        scene.add(patioFlowers)
      }
      const piece=petalTransform
      patioFlowers.count=patio.petals.length
      patio.petals.forEach((p,i)=>{
        const foot=p.nico?nico.shadow:lia.shadow
        piece.position.set(foot.position.x+p.x,.066+p.y,foot.position.z+p.z)
        piece.rotation.set(.47,p.angle*.49,p.angle)
        piece.scale.set(p.size,p.size*.48,p.size*.19)
        piece.updateMatrix()
        patioFlowers.setMatrixAt(i,piece.matrix)
      })
      patioFlowers.instanceMatrix.needsUpdate=true
    }
    if(patioFlowers)patioFlowers.visible=!!patio?.petals.length
    if(s.phase==='gift'||departure){
      nico.fan.visible=false
      relayFan.visible=true
      const f=departure?1:smooth(s.age,0,.43)
      relayFan.position.lerpVectors(V(-2.9,.61,0),lia.hand.getWorldPosition(V()),f)
      relayFan.rotation.z=.83-1.37*(departure?s.wind:s.breath)
    }
    gap=held?lia.hand.getWorldPosition(V()).distanceTo(grip):null
    kitchen.intensity=5.8+.27*sin(2*t)+.12*cos(9*t)
    planet.rotation.y=.022*sin(t*.2)*(1-u)
    if(windows)windows.emissiveIntensity=.78+.19*sin(t*2)+1.35*smooth(u,.62,1)
    portGlow.material.opacity=.09+.43*smooth(u,.71,1)+.07*sin(t*3)
    planet.position.y=2.27+.021*sin(t*.43)*(1-u)
    lights(t)
    river(local,hull,low)
    breeze(t,.58,.15*t)
    wake.copy(water.along).multiplyScalar(-.64).add(hull.position)
    spray(t,sailing&&u<.985?.83:0,s.gustForce,hull.position,wake)
    switchMix=T.MathUtils.damp(switchMix,controls.free?0:1,5.5,delta)
    if(controls.free){
      yaw=clamp(yaw+controls.dx,-1.20,.73);pitch=clamp(pitch+controls.dy,-.04,.72)
    }else{yaw=0;pitch=0}
    onCameraMove()
    const h=departure?0:smooth(u,.01,.88)
    const portrait=1-smooth(aspect,.55,1.5)
    const baseTarget=V(.15+portrait*.67,1.45+portrait*.26,0)
    const focus=V(3.62,2.33,-3.73)
    baseTarget.lerp(focus,h)
    baseTarget.y+=switchMix*(.19-.14*h)
    const turn=-.29*switchMix+yaw*(1-switchMix)
    const tilt=.108+.148*switchMix+pitch*(1-switchMix)-.069*h
    const dist=(7.94-.72*h+.12*switchMix)*Math.max(1,(1.54+.36*portrait-.85*h)/aspect)
    viewer.position.copy(baseTarget).addScaledVector(V(sin(turn)*cos(tilt),sin(tilt),cos(turn)*cos(tilt)),dist)
    viewer.lookAt(baseTarget)
    if(title&&!controls.steady){
      viewer.position.x+=.18*sin(t*.32)
      viewer.position.y+=.06*cos(t*.31)
      viewer.lookAt(baseTarget)
      nico.fan.rotation.z=.08
    }
    if(intro)prologue.play(story.cue,t,viewer,aspect,{eye:viewer.position.clone(),aim:baseTarget})
    const skyHalf=24*Math.tan(viewer.fov*PI/360)
    const drift=sin(.22*t)
    const orbitX=[-.02-.56*h+.08*(1-switchMix),.83-.16*h]
    const orbitY=[.54-.20*h+.036*drift,.12+.42*h+.047*cos(.29*t)-.32*(1-switchMix)*(1-h)]
    for(const [i,body] of far.entries()){
      const sx=orbitX[i]-.11*yaw
      const sy=orbitY[i]+.18*pitch+portrait*(i?.40:.07)-(i?0:.12*h)
      body.position.set(skyHalf*aspect*sx,skyHalf*Math.min(.87,sy),-24)
      body.rotation.set(.09*sin(.25*t+i),.29*sin(t*.115+i),i?.16:-.12)
      body.scale.setScalar(skyHalf*Math.min(.091,.125*aspect)*(i?.67:.88))
    }
    planet.visible=sky.visible=!reunion
    horizonTick(t,viewer,yaw,0,!reunion)
    renderer.render(scene,viewer)
    const project=(p)=>p.project(viewer)
    project(hull.getWorldPosition(targets.boat))
    project(nico.actor.getWorldPosition(targets.nico).add(V(0,1.1,0)))
    if(s.phase==='arrived')targets.exit=targets.boat.clone()
    distantVisible=far.filter(body=>{
      const center=project(body.getWorldPosition(V()))
      return Math.abs(center.x)<1 && Math.abs(center.y)<1 && Math.abs(center.z)<1
    }).length
    const c=planet.getWorldPosition(V()).project(viewer)
    visible=Math.abs(c.x)<1 && Math.abs(c.y)<1 && Math.abs(c.z)<1
    renderCount++
    return clamp(hull.position.clone().project(viewer).x,-1,1)
  }
  return {draw,gauge,targets,loadAct,api:device?'webgpu':'webgl',vendor:device?.vendor||'',quality:profile.quality,
    dispose(){released=true;removeEventListener('resize',resize);renderer.dispose()},get ready(){return !!act},get failed(){return assetError},stats:()=>({...stageStats,nicoScale:nico.actor.scale.x,nicoFanAngle:nico.fan.rotation.z,nicoShadow:nico.shadow.visible,walkY,distantVisible,facingYaw,gripGapM:gap,planetVisible:visible,renderCount,triangles:renderer.info.render.triangles,boatX:hull.position.x,boatY:hull.position.y,boatZ:hull.position.z})}
}
