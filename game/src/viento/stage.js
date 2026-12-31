import {openPieces,pottery,planter} from '../oficios/pieces.js'
import {graphicsOptions,pixelController} from '../graphics.js'
import {webglSurface} from '../webgl-surface.js'
import {planetWeather} from './idle-planets-space.js'
import {sets,finaleSet} from './finale/set.js'
import {inFocus} from './memory-cutouts.js'
import {places} from './places-space.js'
import {leadOf} from './siblings.js'
import {seatAt,seatOn} from './seats.js'
import {petalWind} from './jacarandas.js'
import {T,V,group,box,link,tri,halo,fix,PI,sin,cos,ivory,honey,wood} from './craft.js'
import {keepsakes,openWorkshop} from './taller.js'
import {crossingSpace} from './crossing-space.js'
import {walkSpace,prepareDistrict} from './walk-space.js'
import {tepicHorizon,globes} from './horizon-space.js'
import {cast} from '../art.js'
import {sky,stream,confetti} from './sky.js'
import {buildStage} from './island.js'
import {clamp} from './tide.js'

function people(scene,id){
  const pair=group(scene)
  const {lia,nico,hull,lamp}=cast(pair,true)
  nico.fan.visible=false
  // The fan started in Nico's hand in Part I. Keep the original twelve pleats.
  const fan=nico.fan.clone();fan.visible=true
  pair.add(fan)
  const grip=V(),seat=V(),from=V(),seatRotation=new T.Quaternion(),up=V(0,1,0)
  const hasFan=id!==6&&id!==0&&id!==2&&id!==5
  for(const [key,character] of [['L',lia],['N',nico]]){
    character.actor.name='Persona'+key
    // Bones remain independent for the pencil stroke and the hand-off in Sequencer.
    const dynamic=id===6?[0,1,2,5,8,9,10,11,12,13,14]:[0,10,11,13,14]
    for(const j of dynamic)character.actor.children[j].name='Gesto'+key+j
  }
  const together=id>=4
  const lead=leadOf(id)==='lia'
  lia.actor.visible=nico.actor.visible=true
  nico.head.name="CabezaN";lia.head.name="CabezaL";fan.name="Viento"
  const top=id===5?2.69:3.63
  const boat=group(scene,0,.085,top+.065);boat.name="Barco";boat.add(hull);hull.scale.setScalar(5.4)
  lamp.intensity=.24;lamp.distance=2.5
  if(id===6)boat.visible=false
  const place=(person,x,y,z,rot,t,crouch,reach,role={})=>{
    const child=person===lia?'lia':'nico',phase=child==='lia'?.17:.91
    const stride=role.still?0:(role.walk||0)
    const breath=role.still?.18:1
    person.pose(x,t,crouch,stride,null,role.fan?1:0,false,reach,null,!!role.carrying,{
      natural:true,talk:role.talk,still:!!role.still,flying:!!role.flying,idle:role.idle,hasFan:person===nico&&hasFan,
      armLift:.008*breath*sin(t*.79+phase),
      bodyLean:stride*.011+.004*breath*sin(t*.79+phase),
      bodyTilt:stride*-.026+.006*breath*sin(t*.79+phase+.4),
      headTilt:(role.tilt||0)-.018+.012*breath*sin(t*.79+phase),
      headYaw:role.gaze??(role.main?.065:-.055)+.026*breath*sin(t*.47+phase)
    })
    person.actor.position.set(x,y,z);person.actor.rotation.set(0,rot,0)
    person.shadow.position.set(x,.038,z);person.shadow.visible=person.actor.visible
  }
  return (s,t,travel)=>{
    const aboard=clamp(travel/.415),fly=clamp((travel-.49)/.51)**1.46
    const seated=T.MathUtils.smoothstep(travel,.415,.51),idle=travel?null:s.idle
    const stride=sin(aboard*PI*7)*sin(aboard*PI)
    const owner=leadOf(id,Math.min(s.phase,2))==='lia'?lia:nico
    const locs=[[-.79,.038,1.56],[-1.08,.038,1.27],[-1.81,.047,1.93],[-.874,.038,1.41],[-.78,.038,1.07],[-.56,.038,.03],[.054,.032,.564]]
    const [x,y,z]=locs[id]
    const crouch=id===6?s.duck||0:s.seed?.13:s.hit*.14
    const intent=id===0?!!(s.held||s.flight||s.phase>0):id===1?!!(s.ring>0||s.wait>0):
      id===2?!!(s.gate>=0||s.wheel>0):id===3?!!(s.held||s.done):id===4?!!(s.held||s.seed||s.done):
      id===5?!!(s.wait>0||s.done):!!(s.notch||s.ink>0)
    const activeReach=(person)=>{
      if(person!==owner&&! (id===6&&person===lia))return null
      if(id===6&&s.duck>.02)return V(.217+.068*s.duck,.44-.26*s.duck,.163)
      if(id===6)return s.notch
        ?V(.39+s.ink*.135,1.087+.01*sin(t*1.6),-.068)
        :V(.205,.423+.01*sin(t*.73),-.018)
      // Even between inputs, the lead keeps a soft ready hand toward the
      // current instrument. The full reach only arrives with player action.
      if(!intent)return V(.115,.322+.012*sin(t*.8),.142)
      if(id===0)return V(.232+.036*sin(t*.87),.514+.105*(s.charge||0)+.016*sin(t*1.3),.148)
      if(id===1)return V(.2+.044*(s.select-1),.535+.08*(s.ring||0),.185)
      if(id===2)return V(.235+.024*sin(t*1.4),.438+.105*(s.wheel||0),.154)
      if(id===3)return V(.224+.035*(s.phase-1),.54+.025*sin(t*1.1),.15)
      if(id===4)return V(.235,.544+.105*(s.charge||0),.151)
      if(id===5)return V(.29,.555+.04*sin(t*1.3),.16)
      return null
    }
    const idleStep=actor=>.018*sin(t*1.31+(actor===lia?0:.73))
    place(lia,x,y,z,-.44,t,crouch,activeReach(lia),{main:owner===lia,fan:owner===lia,still:false,walk:idleStep(lia),idle})
    const here=id===6?[.674,.038+s.heel,.479]:together?[.704,.038,z]:[x,y,z]
    place(nico,...here,together?PI+.14:-.38,t+.31,crouch,activeReach(nico),{main:owner===nico,fan:owner===nico,still:false,walk:idleStep(nico),idle})
    if(!together){
      const partner=lead?nico:lia
      place(partner,id===2?1.35:1.16,.042,id===2?1.97:1.61,PI+.33,t+.23,.08,null,{main:false,fan:false,still:false,walk:idleStep(partner),gaze:.12,idle})
    }
    if(id===6){
      const height=s.heel
      nico.pose(here[0],t,0,idleStep(nico),null,0,false,null,[V(.046,.06-height/.82,-.09),V(.01,.06-height/.82,.09)],false,{
        natural:true,still:false,idle,headYaw:.04+.016*sin(t*.67),headTilt:-.02+.01*sin(t*.7)
      })
      nico.actor.position.set(...here)
    }
    if(id===5&&s.lampShot===undefined&&s.benchLine&&!travel&&!idle){
      const e=Math.max(0,s.t-s.benchStarted),u=clamp(e/3.2),still=s.lampStill
      const asking=s.benchLine==='r5',turn=asking?0:T.MathUtils.smoothstep(u,.013,.21)
      const talk=still?0:T.MathUtils.smoothstep(u,.035,.087)*(1-T.MathUtils.smoothstep(u,.69,.87))
      const notice=still?0:sin(PI*clamp((u-.04)/.87))
      place(nico,.704,.038,.03,PI+.23,t+.31,.093*notice,V(.231+.12*notice,.46+.242*notice,.131),
        {talk,tilt:turn*(.27+.118*notice),gaze:.11-.112*notice,still})
      const follow=still?turn:T.MathUtils.smoothstep(turn,.33,1)
      place(lia,-.56,.038,.03,-.32-1.46*follow,t,.019*notice,null,{tilt:.213*follow,gaze:-.084*follow,still})
    }
    if(id===5&&s.lampShot!==undefined){
      const u=s.lampShot,share=T.MathUtils.smoothstep(u,.465,.792),still=s.lampStill
      const surprise=sin(PI*clamp((u-.131)/.279))
      const phrase=2*u%1,talk=still?0:T.MathUtils.smoothstep(phrase,.011,.08)*(1-T.MathUtils.smoothstep(phrase,.79,.96))
      const lift=share*(1-.12*T.MathUtils.smoothstep(u,.867,1))
      place(nico,.704,.038,.03,PI+.43-.313*share,t+.31,.104*surprise,V(.25+.145*lift,.47+.198*lift+.076*surprise,.106),
        {tilt:.334-.446*share+.103*surprise,gaze:.11-.22*share,talk,still})
      place(lia,-.56,.038,.03,-1.89+1.76*share,t,.036+.058*share,share>.018?V(.118+.281*share,.339+.307*share,.12):null,
        {tilt:.242-.415*share,gaze:-.29+.44*share,still})
    }
    nico.head.rotation.z+=.018*sin(t*.83+.4)
    if(id===1)lia.head.rotation.z+=.016*sin(t*.71)
    // Nico keeps the fan through every island scene. The home crossing owns
    // the later hand-off, after the bridge and stool.
    fan.visible=hasFan
    nico.hand.getWorldPosition(grip)
    fan.position.copy(grip)
    fan.scale.setScalar(1.04)
    fan.rotation.y=nico.actor.rotation.y
    fan.rotation.z=.18+sin(t*(s.held?8:2.3))*(s.held?.76:.29)+(nico.fan.userData.idleTilt||0)
    boat.position.set(fly*7.1,.124+.064*sin(1.53*t)+fly*3.45+(id===2?s.wheel*.38:0),top+.022+sin(t*.97)*.051-3.83*fly)
    // The last bucket lifts the boat onto the water in the central cistern.
    // Keep the fold above the clock as we approach, including the side view.
    if(id===2&&s.done&&Number.isFinite(s.shot)&&!travel){
       const raised=inFocus(s.shot),a=Math.min(1,raised*1.238)
       boat.position.z+=(1.233-boat.position.z)*a
       boat.position.y+=(.811+.022*sin(2.2*t)-boat.position.y)*a+.134*sin(a*PI)
       boat.position.x=.064*sin(t*.87)*a
    }
    boat.rotation.z=.052*sin(1.43*t)+fly*.31;boat.rotation.y=-.16+fly*.92
    if(travel>0&&boat.visible){
      fan.visible=false
      for(const kid of [lia,nico]){
        if(!kid.actor.visible)continue
        const right=kid===nico
        from.copy(kid.actor.position)
        seatOn(boat,right,seat,hull.scale.x)
        kid.pose(0,t,.13*sin(PI*aboard),stride,null,0,false,null,null,false,{
          natural:true,seated,headYaw:(right?-.39:.43)*seated
        })
        kid.actor.scale.multiplyScalar(1-.45*aboard)
        kid.actor.position.lerpVectors(from,seat,aboard)
        kid.actor.position.y+=.237*sin(aboard*PI)
        seatRotation.setFromAxisAngle(up,seatAt(right).yaw).premultiply(boat.quaternion)
        kid.actor.quaternion.slerp(seatRotation,aboard)
        kid.shadow.visible=false
      }
    }
    return id===6?lia.hand.getWorldPosition(grip):grip
  }
}

export function createIsland(i,compact=false){
  const scene=new T.Scene()
  const ridge=tepicHorizon(scene,{planets:false,id:i})
  const weather=planetWeather(scene,i)
  const skyTick=sky(scene,i),current=stream(scene,i),bits=i===4?petalWind(scene):confetti(scene,i)
  const root=group(scene);root.name='Plaza'
  const houseAccent=i===6?places[6]({root,compact}):null
  const bird=keepsakes(root,i),act=buildStage(root,i,compact),pose=people(root,i)
  const sun=new T.DirectionalLight(0xffe1b5,2.19)
  sun.position.set(-4.1,7.8,4.5);scene.add(sun)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.25,far:21})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.012;sun.shadow.bias=-.00019;sun.shadow.radius=3
  const fill=new T.HemisphereLight(0xffedff,0xd4b2ea,1.39);scene.add(fill)
  const rim=new T.DirectionalLight(0xff9963,2.3);rim.position.set(2,3,-5);scene.add(rim)
  const amber=new T.PointLight(0xff9d53,3,5);amber.position.set(0,1.9,2.1);scene.add(amber)
  root.traverse(o=>{
    if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}
  })
  return {scene,root,update(s,t,cam,fly=0,mode='play'){
    skyTick(t,cam);ridge(t,cam,.22*sin(t*.18));current(t);bits(t,i===4?s.charge+s.hit*.36:s.hit)
    weather(mode==='play'?s.idle:null,cam)
    bird(s,t,cam);act(s,t,pose(s,t,fly));houseAccent?.(s,t,mode)
    if(i===5)sun.intensity=2.19*(s.wait>0?.43+.57*s.sunset:1)
  }}
}

export function theatre(canvas,gpu=null){
  const settings=gpu||graphicsOptions(new URLSearchParams(location.search),canvas.clientWidth||innerWidth,matchMedia('(pointer:coarse)').matches)
  const pixels=pixelController(settings)
  let dpr=0
  const gl=gpu?.gl||webglSurface(canvas)
  if(!gl)throw Error('No WebGL 2 context')
  // On a low-power adapter keep the contact shadows drawn by the characters.
  // Rendering every tree from the light a second time costs a full geometry pass.
  gl.shadowMap.enabled=!gpu?.light&&!gpu?.economy
  gl.shadowMap.type=T.PCFShadowMap
  gl.outputColorSpace=T.SRGBColorSpace
  const cam=new T.PerspectiveCamera(40,1,.08,123)
  let nextStreet=null,world,which=-1,width=0,height=0,aim=V(),eye=V(),start=true,drag=0
  function change(i,frame){
    if(i===which)return
    disposeScene()
    which=i
    if(i>=40)world=finaleSet(i,frame,gpu?.compact)
    else if(i===30)world=crossingSpace(gpu)
    else if(i>=10)world=walkSpace(i-10,gpu?.compact,i===14?nextStreet??undefined:undefined)
    else world=createIsland(i,gpu?.compact)
    start=true;drag=0
    nextStreet=null
    gpu?.prepare(world.scene,cam,i)
  }
  function disposeScene(){
    if(world){
      gpu?.clear()
      world.release?.()
      const geometries=new Set(),materials=new Set()
      world.scene.traverse(o=>{
        if(o.geometry)geometries.add(o.geometry)
        if(o.material)materials.add(o.material)
        if(o.isInstancedMesh)o.dispose()
        if(o.shadow)o.shadow.dispose()
      })
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
    }
    world=null
  }
  function render(s,t,mode,dt,fly=0,orbit=false,still=false,sideView=false){
    change(mode==='finale'?sets[s.part]:mode==='roam'?10+s.i:mode==='flight'?30:s.i,s)
    const reframed=width!==canvas.clientWidth||height!==canvas.clientHeight||dpr!==devicePixelRatio
    if(reframed||pixels.observe()){
      width=canvas.clientWidth;height=canvas.clientHeight
      if(!width||!height)return
      dpr=devicePixelRatio
      gl.setPixelRatio(pixels.resize(width,height,dpr))
      gl.setSize(width,height,false)
      if(reframed){cam.aspect=width/height;cam.updateProjectionMatrix();start=true}
    }
    const mix=sideView?1:0
    const fov=mode==='flight'?cam.fov:40-5*mix
    if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
    if(mode==='finale'){
      world.render(s,cam)
      if(gpu)gpu.render(world.scene,cam);else gl.render(world.scene,cam)
      return
    }
    if(mode==='roam'||mode==='flight'){
      if(mode==='roam')world.render(s.walk,t,cam,dt,still,s.walk.turn)
      else world.render(s.journey,t,cam,dt,still)
      if(gpu)gpu.render(world.scene,cam);else gl.render(world.scene,cam)
      if(mode==='flight'){
        const route=s.journey
        if(route.to===4&&route.leg!=='choose'){
          nextStreet??=prepareDistrict(4,gpu?.compact)
          nextStreet.prepare()
        }else nextStreet=null
      }
      return
    }
    const i=s.i,ratio=cam.aspect,narrow=ratio<.94,portrait=ratio<.74
    const card=mode!=='play'&&mode!=='intro'&&mode!=='outro'
    const cover=mode==='cover'
    const focus=mode==='play'&&!orbit
    const quiet=still?0:1
    const span=focus?[8.48,8.93,7.84,7.39,7.57,7.38,4.55][i]:cover?10.47:10.3
    const extent=focus?(i===6?4:7.05):card&&!narrow?14.8:9.1
    const dist=Math.max(span,extent/ratio)/(2*Math.tan(cam.fov*PI/360))*(mode==='intro'||mode==='outro'?1.14-.32*clamp(s.shot??0):1)
    const cinematic=mode==='intro'||mode==='outro'
    const angle=sideView?-.29:cinematic?quiet*(.65-.91*clamp(s.shot??0)):orbit?drag+.32*sin(t*.24)*quiet:focus?(i===6?.08:0):-.19+.102*sin(t*.31)*quiet
    const pitch=sideView?.256:focus?[.125,.119,.211,.082,.14,.411,.087][i]:.272+.05*sin(.33*t)*quiet
    const y=cinematic?(i===6?.83:1.04):focus?[2.48,2.24,1.86,1.8,1.8,1.33,1.19][i]:.68
    const z=focus?(i===6?.52:.512):0
    const center=V(0,y,z)
    const goal=V(dist*sin(angle)*cos(pitch),dist*sin(pitch),dist*cos(angle)*cos(pitch)).add(center)
    if(mode==='outro'&&(i===2||i===3)&&!still){
      const amount=inFocus(s.shot||0),water=i===2
      const detail=V(0,water?.714:.98,water?1.09:.15)
      const a=sideView?-.29:.072-.139*s.shot
      const zoom=Math.max(water?5.59:5.21,(water?3.77:3.42)/ratio)
      const closeUp=V(zoom*sin(a),zoom*(water?.148:.084),zoom*cos(a)).add(detail)
      goal.lerp(closeUp,amount);center.lerp(detail,amount)
    }
    if(i===5&&s.lampShot!==undefined){
      const u=s.lampShot,open=T.MathUtils.smoothstep(u,.298,.768)
      const turn=sideView?-.084:-.098+.095*open
      const reach=Math.max(4.96+1.09*open,(5.036+.631*open)/(2*ratio*Math.tan(cam.fov*PI/360)))
      center.set(-.866+(.92-(portrait?.252:0))*open,1.477-.365*open,-.198)
      goal.set(reach*sin(turn),reach*(.046+.061*open),reach*cos(turn)).add(center)
    }
    if(card&&!narrow){
      const shift=V(cos(angle),0,-sin(angle)).multiplyScalar(-.173*.728*dist*ratio)
      goal.add(shift);center.add(shift)
    }
    if(narrow&&card){goal.y-=dist*.106;center.y-=dist*.106}
    if(focus){
      const offset=(portrait?.041:height<505?.022:.04)*dist
      goal.y-=offset;center.y-=offset
    }
    const smooth=start||still?1:1-Math.exp(-dt*5)
    eye.lerp(goal,smooth);aim.lerp(center,smooth);start=false
    cam.position.copy(eye);cam.lookAt(aim)
    world.update(s,t,cam,fly,mode)
    if(gpu)gpu.render(world.scene,cam);else gl.render(world.scene,cam)
  }
  return {render,api:gpu?'webgpu':'webgl',vendor:gpu?.vendor||'',quality:settings.quality,dispose(){nextStreet=null;disposeScene();if(gpu)gpu.dispose();else gl.dispose()},turn(delta){drag=clamp(drag+delta,-PI,PI)},get info(){return gl.info.render},get world(){return world},cam}
}

export async function startStage(canvas,preferGPU=false,recover=()=>{}){
  await Promise.all([openWorkshop(),globes().catch(()=>null),openPieces({
    maceta:pottery,jardinera:planter,
    farol:new URL('../oficios/farol.glb',import.meta.url).href,
    panera:new URL('../oficios/panera.glb',import.meta.url).href,
    cantaro:new URL('../oficios/cantaro.glb',import.meta.url).href,
    taza:new URL('../oficios/taza.glb',import.meta.url).href,
    campana:new URL('../oficios/campana.glb',import.meta.url).href,
    paloma:new URL('../oficios/paloma.glb',import.meta.url).href,
    sol:new URL('../oficios/sol.glb',import.meta.url).href,
    banco:new URL('../oficios/banco.glb',import.meta.url).href,
    llave:new URL('../oficios/llave.glb',import.meta.url).href,
    bolillo:new URL('../oficios/bolillo.glb',import.meta.url).href,
    reloj:new URL('../oficios/reloj.glb',import.meta.url).href,
    abanico:new URL('../oficios/abanico.glb',import.meta.url).href
  })])
  if(preferGPU&&isSecureContext&&navigator.gpu){
    const {createGPU}=await import('./gpu.js')
    const gpu=await createGPU(canvas,recover)
    try{return theatre(canvas,gpu)}
    catch(error){gpu.dispose();throw error}
  }
  return theatre(canvas)
}
