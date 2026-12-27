import {tepicHorizon} from './viento/horizon-space.js'
import {seatAt,seatOn} from './viento/seats.js'
import * as T from 'three'
import {V,group,shape,box,rod,halo,lit,seeded,cast,blob} from './art.js'
import {createTurn} from './turn.js'
import {paperTexture} from './prologue.js'
import {particles,clothMotion,shadows} from './air.js'
import {makeLife} from './worlds.js'
import {neighbours,baker} from './neighbours.js'
import {mark as inkMark} from './viento/ink.js'
import {stamp,gifts} from './first-gust.js'
import {streetSignals} from './street-signals.js'
import {goldenRoad} from './lanterns.js'

const {PI,sin,cos}=Math
const smooth=T.MathUtils.smoothstep
const ground=x=>-.045*x*x
const skyBlue=0x73eef9
function ribbon(parent,material,n=16){
  const geo=new T.BufferGeometry().setFromPoints(Array.from({length:n+1},()=>V()))
  const line=new T.Line(geo,new T.LineBasicMaterial({color:material}))
  line.frustumCulled=false
  parent.add(line)
  return fn=>{
    const position=geo.attributes.position
    for(let i=0;i<=n;i++)position.setXYZ(i,...fn(i/n))
    position.needsUpdate=true
  }
}
function harbor(parent,night){
  const wood=0x663424,brass=0xffbd46
  const bell=group(parent,-2,ground(-2),-.24)
  rod(bell,wood,V(-.25,0,0),V(-.25,1.35,0),.037)
  rod(bell,wood,V(-.27,1.32,0),V(.21,1.32,0),.04)
  const hinge=group(bell,0,1.32,0)
  rod(hinge,brass,V(0,-.26,0),V(0,-.05,0),.147,.067,15)
  rod(hinge,brass,V(0,-.27,0),V(0,-.24,0),.162,.16,15)
  blob(hinge,0x945630,0,-.29,0,.05,.056,.05)
  const gleam=halo(bell,0xffc563,.78,0,1.06,.17,.26)
  let lastBell=0,hit=-30
  const bread=night?null:baker(parent)
  const rope=group(parent,0,0,-.28)
  const top=night?2.04:1.98
  for(const x of [-.085,1.65]){
    rod(rope,wood,V(x,ground(x)-.03,0),V(x,top+.08,0),.046,.034)
    rod(rope,brass,V(x,top-.02,0),V(x,top+.025,0),.064)
  }
  rod(rope,0xe5b882,V(-.125,top,0),V(1.73,top,0),.013)
  const pulley=group(rope,0,top-.04,.04)
  shape(pulley,new T.TorusGeometry(.108,.024,6,25),brass)
  for(let i=0;i<3;i++)box(pulley,wood,0,0,0,.018,.202,.03).rotation.z=i*PI/3
  const cable=[0,1,2].map(()=>ribbon(rope,0xffd598))
  const handle=blob(rope,0xf78b24,.1,.55,.31,.07,.088,.053)
  const knob=halo(rope,0xffb644,.53,0,0,.1,.64)
  const fabric=new T.PlaneGeometry(1,1,22,14)
  const textile=clothMotion(23,15)
  const cloth=shape(rope,fabric,new T.MeshStandardMaterial({color:night?0xfbc36f:0xfff7d9,side:T.DoubleSide,roughness:.82}))
  if(night){
    cloth.material.map=paperTexture(false).map
    cloth.material.color.set(0xffecbe)
  }
  cloth.frustumCulled=false
  const marks=[]
  const stars=group(rope)
  if(night){
    const coords=Array.from({length:7},(_,i)=>[(60+i*103)/768,1-(158+53*cos(i*1.5))/480])
    const pinch=lit(0xfffbdb)
    const points=[]
    for(const [u,v] of coords){
      const spot=blob(stars,pinch,0,0,0,.024,.024,.024)
      const glow=halo(stars,0xffef8f,.42,0,0,0,.45)
      marks.push({u,v,spot,glow})
      points.push(V(u*1.46+.07,top-(1-v)*.91,.165))
    }
    const links=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x8a4826}))
    stars.add(links)
  }
  const warm=night?skyBlue:0xffb553
  const beacon=halo(parent,warm,1.8,4.18,ground(4)+.45,-.4,.35)
  const bellAnchor=group(bell,0,1.33,0)
  const line=group(rope,0,.64,.12)
  let imprint='',opened=null
  function update(s){
    const t=s.t
    if(s.bells!==lastBell){hit=t;lastBell=s.bells}
    if(s.bells===0)hit=-30
    hinge.rotation.z=sin((t-hit)*16)*Math.exp(-2*Math.max(0,t-hit))*.78
    gleam.material.opacity=.24+Math.max(0,1-(t-hit))*.6
    if(!s.freed)opened=null
    if(s.freed && opened===null)opened=t
    const freed=opened===null?0:smooth(t-opened,0,1.04)
    if(bread)bread(s,(s.windMask&2)?1:0)
    const windDisplacement=night?null:textile(s,freed)
    const spread=night?s.light:.12+.28*s.slack+.14*s.pull+.46*freed
    const drag=night?s.light:s.slack-s.pull
    const y=.59-.23*drag+.19*s.pull
    const dx=night?.10+.15*s.light:.08-.19*s.slack+.25*s.pull
    pulley.rotation.z=5*drag-4*freed
    handle.position.set(dx,y,.275)
    knob.position.copy(handle.position);knob.position.z+=.07
    line.position.copy(handle.position)
    for(let i=0;i<cable.length;i++){
      cable[i](f=>[.015*i-.1+(.085+dx)*f-.075*drag*sin(PI*f),top-.04+(y-top+.04)*f,.048+.22*f])
    }
    const attr=fabric.attributes.position,uv=fabric.attributes.uv
    const w=.26+1.19*spread
    for(let i=0;i<attr.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const fold=sin(u*PI*6+t*.8)*(1-spread)
      const swell=night?0:windDisplacement[i]
      const wave=night?0:freed*.045*s.wind*sin(t*6-u*7+v)*(1-v)
      attr.setXYZ(i,.09+u*w+swell*.27+wave,top-.064-(1-v)*(.95+.115*fold)+.45*swell*swell-.12*(1-spread)*sin(PI*u),.069+.042*fold+swell+wave)
    }
    attr.needsUpdate=true
    fabric.computeVertexNormals()
    if(night){
      const key=s.phase==='reveal'?gifts(s.firstGift,s.windMask).join(''):''
      if(imprint!==key){
        imprint=key
        cloth.material.map.dispose()
        const paper=paperTexture(false)
        cloth.material.map=paper.map
        const g=paper.map.image.getContext('2d')
        gifts(s.firstGift,s.windMask).forEach((kind,j)=>{
          if(key)stamp(g,kind,j?686:260,j?79:82,j?1.76:2.31,'#9e4829','#35606f')
        })
        if(key)inkMark(g,7,397,414,1.963,s.firstGift)
        paper.map.needsUpdate=true;paper.dispose()
      }
      stars.visible=spread>.25
      for(const {spot,glow,u,v} of marks){
        spot.position.set(.08+w*u,top-.05-(1-v)*.91,.143)
        glow.position.copy(spot.position)
        glow.material.opacity=.12+spread*(.62+.18*sin(t*3+u*6))
      }
      stars.children.at(-1).visible=spread>.98
      cloth.material.emissive.setRGB(.16*s.light,.065*s.light,.016*s.light)
    }
    beacon.visible=!night&&s.windMask!==0
    return handle.getWorldPosition(V())
  }
  return {update,bellAnchor,line}
}

// Each boot maintains its own ground contact. The hips follow the two shifting supports.
export function landingPose(age){
  const mix=(a,b,k)=>a+(b-a)*k
  const lift=u=>.063*Math.sin(PI*u)**2
  const steps=[
    [0.26,.76,-5.035,-4.735],
    [.78,1.29,-4.94,-4.43],
    [1.31,1.78,-4.735,-4.30],
    [1.8,2.12,-4.43,-4.225]
  ]
  const boots=[-5.035,-4.94],height=[0,0]
  steps.forEach(([start,end,a,b],i)=>{
    if(age<=start)return
    const f=smooth(age,start,end)
    boots[i%2]=mix(a,b,f)
    height[i%2]=lift(f)
  })
  const progress=smooth(age,.24,2.2)
  const x=mix(-5.016,-4.3,progress)
  const y=ground(x)+.008+.065*(1-progress)
  const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.atan(-.09*x)).invert()
  const feet=boots.map((at,i)=>{
    const deck=.065*(1-smooth(at,-4.98,-4.65))
    const ankle=V(at-x,ground(at)+.055+deck+height[i]-y,(i?1:-1)*.077)
    return ankle.applyQuaternion(q).divideScalar(.85)
  })
  return {progress,x,y,feet,footLift:Math.max(...height),lean:.28*(1-progress)+.064*sin(PI*progress)}
}

function makeSky(stage){
  const rnd=seeded(155)
  const dots=[]
  const n=640
  for(let i=0;i<n;i++)dots.push(V(rnd()*32-16,rnd()*13-3,-4-rnd()*9))
  const geo=new T.BufferGeometry().setFromPoints(dots)
  const mist=new T.Points(geo,new T.PointsMaterial({color:0xffedd0,size:.027,transparent:true,opacity:.75}))
  stage.add(mist)
  const dustGeo=new T.BufferGeometry().setFromPoints(dots.slice(0,145))
  const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffcd60,size:.026,transparent:true,opacity:.92}))
  dust.frustumCulled=false
  stage.add(dust)
  return s=>{
    const t=s.t
    mist.rotation.z=.021*sin(t*.16)
    const a=dustGeo.attributes.position
    for(let i=0;i<a.count;i++){
      const q=i*11.172
      const x=((q+t*(s.freed?.42:.055))%14)-7
      a.setXYZ(i,x,1.15+sin(q*13+t*.65)*1.34+.3*cos(x*2+t),sin(q*7)*.61)
    }
    a.needsUpdate=true
  }
}

export async function makePassage(renderer,plate,tejados,ventanas,terraces,models,targets){
  const stage=new T.Scene()
  const horizonTick=tepicHorizon(stage,{house:false,planets:true})
  const view=new T.PerspectiveCamera(36,1,.055,80)
  stage.background=plate
  stage.add(new T.HemisphereLight(0xffefce,0x846f9e,1.7))
  const sun=new T.DirectionalLight(0xffe1be,2.05)
  sun.position.set(-4,7,4);stage.add(sun)
  const edge=new T.DirectionalLight(0x79c9ff,2.1)
  edge.position.set(1,3,-6);stage.add(edge)
  const two=[group(stage),group(stage)]
  const props=two.map((node,i)=>{
    node.add(models[i].scene)
    return harbor(node,i===1)
  })
  const life=makeLife(...two),signals=streetSignals(...two)
  const village=two.map((node,i)=>neighbours(node,i===1))
  const flightTrail=particles(stage,'FLIGHT',1180,0x9bedff)
  const awake=[]
  models[1].scene.traverse(m=>{
    if(m.isMesh&&m.material.emissive && (m.material.emissive.getHex()!==0||m.material.name.includes('WillowWindows'))){
      m.material=m.material.clone()
      awake.push(m.material)
    }
  })
  const sidePlanet=ventanas.clone(),ringed=terraces.clone()
  stage.add(sidePlanet,ringed)
  const {lia,nico,hull,lamp}=cast(stage,true)
  // Keep the same light count through the dock, street and port to reuse GPU programs.
  const lampOffset=lamp.position.clone()
  stage.add(lamp)
  nico.actor.visible=nico.shadow.visible=false
  const breeze=makeSky(stage),route=group(stage),road=goldenRoad(route,[tejados,ventanas,models[2].scene,models[3].scene])
  let facing=createTurn(),lastZone=null
  const light=new T.PointLight(0xfcaf50,0,4)
  stage.add(light)
  const motes=Array.from({length:25},(_,i)=>halo(stage,i%3===0?0x8ce6ff:0xffbf52,.26,0,0,0))
  shadows(renderer,stage,sun,7.8)
  let previousTime=-1,px=0,walking=0,turn=0,lean=0,orbit=0
  function draw(s,control,dt){
    const {phase,t,x,age}=s
    const windowSide=['windowLanding','windows','lens','map','reveal'].includes(phase)
    const finalSail=phase==='ending'
    const crossing=phase==='crossing'||phase==='homebound'||finalSail
    const disembark=phase==='disembark'||phase==='windowLanding'
    const index=windowSide?1:0
    if(index!==lastZone||t<previousTime){
      facing=createTurn()
      lastZone=index
      px=x
    }
    if(previousTime<0||t<previousTime){walking=turn=lean=orbit=0;px=x}
    previousTime=t
    const ratio=renderer.domElement.clientWidth/renderer.domElement.clientHeight
    view.aspect=ratio
    view.updateProjectionMatrix()
    const pullBack=Math.max(1,1.28/ratio)
    stage.backgroundIntensity=windowSide?.35+.34*s.light:crossing?.55:.99
    sun.intensity=windowSide?.46+s.light*1.38:2.05
    const aim=V(),eye=V()
    two[0].visible=!crossing&&!windowSide
    two[1].visible=windowSide
    route.visible=crossing
    sidePlanet.visible=!windowSide&&!crossing
    ringed.visible=!crossing
    lia.actor.visible=!finalSail
    nico.actor.visible=finalSail||!!s.together&&(crossing||windowSide)
    nico.fan.visible=false
    nico.shadow.visible=false
    let orbitNames=null
    hull.visible=crossing||disembark||(!windowSide&&s.windMask!==0)
    lamp.intensity=hull.visible?.22:0
    life.goldGlow.intensity=0
    let yaw=0,foot=null,landingProgress=0,footLift=0,sceneCue='',millSpeed=0
    flightTrail(0,0)
    const camEase=control.free?1:0
    orbit=T.MathUtils.damp(orbit,camEase,6,dt)
    if(control.free){
      turn=T.MathUtils.clamp(turn+control.dx,-.62,.62)
      lean=T.MathUtils.clamp(lean+control.dy,-.18,.33)
    }else{turn=0;lean=0}
    if(crossing){
      const {spot,slope,names}=road.draw(s,control,ratio,aim,eye,turn,lean,orbit)
      orbitNames=names
      flightTrail(t,control.steady?.19:.87,s.gustForce,spot)
      hull.position.copy(spot);hull.position.y+=.057
      const both=!finalSail&&s.together
      hull.scale.setScalar(both?3.94:3.28)
      hull.rotation.set(control.steady?0:.075*sin(t*3),-.12*s.steer,slope)
      lia.shadow.visible=nico.shadow.visible=false
      for(const person of [lia,nico]){
        if(!person.actor.visible)continue
        const right=person===nico&&both
        person.pose(0,t,0,0,null,0,true,null,null,false,{
          natural:true,seated:1,idle:s.idle,deck:s.deck,still:control.steady,headYaw:right?-.39:.43,
          bodyTilt:slope*(right?.41:-.45)
        })
        person.actor.scale.setScalar(both?.266*(right?.82:1):.309)
        seatOn(hull,right,person.actor.position)
        person.actor.quaternion.copy(hull.quaternion)
        person.actor.rotateY(seatAt(right).yaw)
      }
      for(let i=0;i<motes.length;i++){
        const q=i/25
        motes[i].position.copy(spot).add(V(-1.62*q,.14*sin(i+3*t)*q,.22*cos(i*2+t)*q))
        motes[i].material.opacity=(1-q)*.92
        motes[i].scale.setScalar(.11)
      }
      light.intensity=0
    }else{
      const action=phase==='rope'||phase==='map'||phase==='lens'
      const elements=life.update(s,windowSide)
      village[index](s)
      const flightLift=signals(s,control.steady)
      millSpeed=elements.speed
      const grip=props[index].update(s)
      const anchor=phase==='lens'?elements.handle:grip
      const landPose=disembark?landingPose(age):null
      const k=landPose?.progress??1
      if(disembark){
        landingProgress=k
        footLift=landPose.footLift
        sceneCue=windowSide?'The sleeping harbour':'The windless rooftops'
      }
      const ax=landPose?.x??x
      const yy=landPose?.y??ground(ax)+.008
      walking=T.MathUtils.damp(walking,!disembark&&Math.abs(px-x)>.0001?1:0,14,dt)
      px=ax
      const current=facing({t,x:ax,phase,near:action})
      yaw=phase==='lens'&&anchor.x<ax?-PI:action||disembark||phase==='reveal'?0:current
      lia.actor.rotation.set(0,yaw,Math.atan(-.09*ax),'ZXY')
      const size=.85
      const contact=action?anchor.clone().sub(V(ax,yy,0)).applyQuaternion(lia.actor.quaternion.clone().invert()).divideScalar(size):null
      const resting=s.idle&&(phase==='roofs'||phase==='windows')?{idle:s.idle,hasFan:false}:null
      lia.pose(ax,t,landPose?.lean??.02,disembark?.19*sin(age*9)*(1-k):walking*sin(t*11),null,0,false,contact,landPose?.feet,phase==='carry',resting)
      lia.actor.scale.setScalar(size)
      lia.actor.position.set(ax,yy,0)
      lia.head.rotation.y+=disembark?.38*sin(age*1.63):0
      if(!windowSide)life.carry(s,lia.hand.getWorldPosition(V()))
      lia.shadow.visible=true;lia.shadow.rotation.set(-PI/2,0,-.09*ax,'ZXY')
      lia.shadow.position.set(ax,ground(ax)+.018,0)
      foot=ground(ax)
      if(windowSide&&s.together){
        // Nico takes the lower side of the quay, clear of both mirror handles.
        const nx=Math.max(-5.04,ax-.714),ny=ground(nx)+.014
        const watch=phase==='reveal'?smooth(age,.5,2.5)*(1-smooth(age,4.15,6.17)):0
        nico.actor.rotation.set(0,.08,-.09*nx,'ZXY')
        nico.pose(nx,t,.013,walking*sin(t*11+.74),null,0,false,
          watch>.056?V(.228+.28*watch,.561+.346*watch,.104):null,null,false,resting)
        nico.actor.position.set(nx,ny,.245)
        nico.actor.scale.setScalar(.703)
        nico.head.rotation.z+=.285*watch
        nico.shadow.rotation.set(-PI/2,0,-.09*nx,'ZXY')
        nico.shadow.position.set(nx,ny+.013,.245)
        nico.shadow.visible=true
      }
      const dockX=disembark?-5.09:4.44
      hull.position.set(dockX,ground(dockX)+.025,.14)
      if(disembark){
        hull.position.y+=.025*sin(age*8)*(1-k)
        hull.position.x-=.11*k
      }
      hull.scale.setScalar(2.1)
      hull.rotation.set(0,0,disembark?.38:-.31)
      const reveal=phase==='reveal'?smooth(age,0,3.8):0
      for(const mat of awake){
        const pane=/WillowWindows|Glow|Beacon/i.test(mat.name)
        const lit=pane?smooth(reveal,mat.name.includes('Beacon')?.18:.014,mat.name.includes('Beacon')?.69:.97):reveal
        mat.emissiveIntensity=pane?.013+.058*s.light+1.72*lit:.07+.53*lit
        if(!mat.userData.d2Base)mat.userData.d2Base=mat.color.clone()
        mat.color.copy(mat.userData.d2Base).multiplyScalar(pane?.117+.883*lit:.285+.715*lit)
        if(/Lagoon|Glaze|Sand/.test(mat.name)){mat.roughness=.68;mat.metalness=.115}
      }
      light.position.set(.68,1.28,.47)
      light.intensity=windowSide?.3+s.light*1.18:.52+.31*s.wind
      for(let i=0;i<motes.length;i++){
        const a=i*2.4+t*.35,r=.36+reveal*(.68+.45*sin(i))
        motes[i].position.set(.77+cos(a)*r,1.42+sin(a)*r+.75*reveal,.24+.08*sin(i))
        motes[i].material.opacity=windowSide?.46*s.light*(1-.76*reveal):0
        motes[i].scale.setScalar(.06+.12*reveal)
      }
      sidePlanet.position.set(3.8,3.02,-5.45);sidePlanet.scale.setScalar(.56)
      ringed.position.set(-3.1,2.98,-5.38);ringed.scale.setScalar(.38)
      aim.set(T.MathUtils.clamp(ax+.34,-3.28,3.21),.91+yy*.72+(!control.steady?reveal*.748:0),-.14)
      // Reveal the silent mill or the unlit harbour after the feet have settled.
      const survey=disembark&&!control.steady?smooth(age,1.68,3.6)*(1-smooth(age,4.65,6.49)):0
      const pan=disembark&&!control.steady?smooth(age,2.15,4.88):0
      aim.x+=survey*(1.95+2.38*pan)
      if(disembark){
        const close=1-smooth(age,1.6,3.65)
        aim.y-=close*.56
        aim.x-=close*.43
      }
      aim.y+=.256*flightLift+survey*(1.14+.22*sin(age))
      const angle=(-.07+orbit*(.27+turn))+survey*(.33-.49*pan)
      const distance=(5.65-.74*(1-k)+5.8*survey+1.09*flightLift+(control.steady?0:2.96*reveal))*pullBack
      eye.copy(aim).add(V(sin(angle),.206+orbit*(.17+lean),cos(angle)).multiplyScalar(distance))
    }
    if(hull.visible)hull.localToWorld(lamp.position.copy(lampOffset))
    sidePlanet.rotation.y=.23*sin(t*.18)
    ringed.rotation.z=.15*sin(t*.21)
    breeze(s)
    view.position.copy(eye);view.lookAt(aim)
    horizonTick(s.t,view,turn)
    renderer.render(stage,view)
    targets.bell=props[index].bellAnchor.getWorldPosition(V()).project(view)
    targets.puzzle=props[index].line.getWorldPosition(V()).project(view)
    targets.exit=hull.position.clone().project(view)
    if(!crossing){
      const target=(x,y)=>V(x,ground(x)+y,.03).project(view)
      targets.mill=target(-3.28,1.47)
      targets.baker=target(2.67,.96)
      targets.west=target(-3.28,1.19)
      targets.east=target(3.28,1.19)
      targets.cargo=lia.hand.getWorldPosition(V()).project(view)
    }
    const here=(finalSail?nico:lia).actor.position.clone().project(view)
    return {orbitNames,orbitVisible:crossing?road.visible(view):null,pan:here.x,walkY:foot,facingYaw:yaw,landingProgress,footLift,sceneCue,millSpeed,triangles:renderer.info.render.triangles}
  }
  await renderer.compileAsync(stage,view)
  return draw
}
