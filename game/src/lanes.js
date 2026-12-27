import * as T from 'three'
import {V,group,person,halo,lit,shape,rod,blob,tri,bake,seeded} from './art.js'
import {shadows,particles} from './air.js'
import {AREAS,SPOTS,WORKSHOP,inspectAt,spotAt} from './sim.js'
import {dayLife} from './dayLife.js'
import {nightLife} from './nightLife.js'

const {sin,cos,PI}=Math
const {smoothstep,damp,clamp}=T.MathUtils
const base=import.meta.env.BASE_URL
const models={tiles:base+'tiles.glb',bakery:base+'bakery.glb',bridge:base+'bridge.glb',shade:base+'shade.glb'}
const benches={tiles:import.meta.env.BASE_URL+'wind-marker.glb',bridge:import.meta.env.BASE_URL+'glass-marker.glb'}

// The player walks the same continuous surface used to generate the Blender meshes.
function floor(area,x,z){
  if(area==='tiles')return (2.6-z)*.38
  if(area==='bridge')return .58*(1-(x/4.65)**2)
  return 0
}

function addModel(parent,mesh){
  mesh.traverse(m=>{
    if(m.isMesh){m.receiveShadow=true;m.castShadow=true}
  })
  parent.add(mesh)
}

function workshopMarker(root,area,loader){
  const [x,z]=WORKSHOP,wind=area==='tiles'
  // A narrow brass foot levels the instrument uphill of the player's standing point.
  const stand=group(root,x,floor(area,x,z-.4)+.05,z-.4)
  const gold=0xffbf48,wood=0x683340,cyan=0x78ffff
  rod(stand,gold,V(0,-.15),V(),.105,.105)
  const simple=group(stand)
  rod(simple,wood,V(),V(0,.21),.09,.34)
  rod(simple,gold,V(0,.21),V(0,.25),.34)
  if(wind){
    rod(simple,wood,V(-.15,.23),V(-.15,1),.024)
    tri(simple,0xfff2bf,-.39,.33,.04,-.15,.98,-.1,.09,.33,.04)
    blob(simple,0xee782f,-.15,.54,.035,.08,.08,.04)
    rod(simple,wood,V(.14,.23),V(.14,.88),.03)
    rod(simple,gold,V(.14,.88),V(.28,.88),.035)
    rod(simple,gold,V(.25,.87),V(.25,.48),.012)
    rod(simple,0xf59138,V(.25,.39),V(.25,.52),.09,.13)
  }else{
    for(const side of [-1,1]){
      rod(simple,gold,V(.13*side,.24),V(.23*side,.75),.021)
      shape(simple,new T.OctahedronGeometry(.17),side<0?cyan:gold,.23*side,.75,0,1,1.32,1)
    }
    blob(simple,cyan,0,.39,.09,.27,.065,.27).rotation.x=.62
  }
  bake(simple)
  loader.loadAsync(benches[area]).then(asset=>{
    addModel(stand,asset.scene)
    simple.visible=false
  }).catch(()=>{
    // The miniature stays in place if its detailed model is unavailable.
  })
  const tint=wind?0xffda66:cyan
  const glow=halo(stand,tint,1.48,0,.81,.12)
  const rim=shape(root,new T.RingGeometry(.66,.7,40),lit(tint))
  rim.geometry.rotateX(-PI/2)
  const points=rim.geometry.attributes.position
  for(let i=0;i<points.count;i++){
    const u=x+points.getX(i),v=z+points.getZ(i)
    points.setXYZ(i,u,floor(area,u,v)+.027,v)
  }
  const check=group(stand,0,1.25,0)
  check.rotation.x=-.6
  const light=lit(0xffed96)
  rod(check,light,V(-.16,0),V(-.04,-.11),.032)
  rod(check,light,V(-.04,-.11),V(.18,.13),.032)
  return {target:stand.position.clone().add(V(0,1.07)),update(s,steady){
    const done=wind?s.byWind:s.byGlass===3
    check.visible=done
    rim.visible=!done
    glow.material.opacity=done?.18:(inspectAt(s)?.9:.58)+(steady?0:.1*sin(3*s.t))
    return !simple.visible
  }}
}

// A strip of woven lights marks the far passage between the two streets.
function gate(root,area){
  const y=floor(area,0,-2.63)
  const doorway=group(root,0,y,-2.63)
  const arch=group(doorway)
  const night=area==='shade'||area==='bridge'
  const warm=night?0x88eeff:0xffc05d
  const colour=night?0x266b8e:0xa3492a
  const gold=0xf8af49
  for(const x of [-.86,.86]){
    rod(arch,colour,V(x,-.09,0),V(x,1.36,0),.084,.062)
    for(const j of [0,.14,1.3])rod(arch,gold,V(x,j,0),V(x,j+.076,0),.11,.11)
  }
  shape(arch,new T.TorusGeometry(.86,.078,7,22,PI),colour,0,1.35,0)
  const lamps=[]
  for(let i=0;i<=12;i++){
    const a=PI*i/12
    const x=.86*cos(a),h=1.35+.86*sin(a)
    blob(arch,gold,x,h,.071,.045,.045,.045)
    lamps.push(halo(doorway,warm,.29,x,h,.098,.7))
  }
  bake(arch)
  const trail=group(doorway)
  for(let i=0;i<3;i++){
    const dx=.16
    for(const sign of [-1,1])tri(trail,lit(warm),0,0,0,sign*dx,0,.14,0,0,.058).position.set(0,.054-.38*(area==='tiles')*i*.24,.14+i*.24)
  }
  const dust=particles(doorway,'FIREFLY',530,warm)
  return s=>{
    for(const [i,l] of lamps.entries())l.material.opacity=.51+.44*cos(2.8*s.t-i*.63)
    trail.position.y=.046+.03*cos(s.t*3)
    dust(s.t,night?.77:.56,s.t*.16)
  }
}

function stageFor(renderer,plate,area,targets,loader){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.06,85)
  const a=AREAS.indexOf(area),night=a>=2
  const root=group(scene)
  scene.background=plate
  scene.backgroundIntensity=night?.28:.9
  scene.fog=new T.FogExp2(night?0x234977:0xf9b277,.018)
  const sun=new T.DirectionalLight(night?0x84b9ff:0xffdeb3,night?1.04:1.87)
  sun.position.set(-4,7.1,3.6)
  const back=new T.DirectionalLight(night?0x55e6ff:0xffae54,night?1.78:1.45)
  back.position.set(3,3.6,-5)
  scene.add(sun,back,new T.HemisphereLight(night?0xbeccff:0xffefcc,0x8d657b,night?1.22:1.62))
  const lantern=new T.PointLight(night?0xffac67:0xffb46b,1.2,3.7)
  scene.add(lantern)
  const spots=SPOTS.map(([x,z])=>V(x,floor(area,x,z),z))
  const updateLife=(night?nightLife:dayLife)(root,area,spots)
  const tunnel=gate(root,area)
  const markers=spots.map((p,i)=>{
    const sprite=halo(root,night?0x77ffff:0xffcd54,.75,p.x,p.y+.57,p.z,.9)
    const jewel=shape(root,new T.OctahedronGeometry(.068,0),lit(0xffeab3),p.x,p.y+1.2,p.z+.014)
    return {sprite,jewel}
  })
  const spark=particles(root,'BURST',880,night?0x8beaf5:0xffc05a)
  // The low-poly surface remains walkable while the detailed model is in transit.
  const floorMesh=new T.PlaneGeometry(9.3,5.8,56,14)
  floorMesh.rotateX(-PI/2)
  const points=floorMesh.attributes.position
  for(let i=0;i<points.count;i++)points.setY(i,floor(area,points.getX(i),points.getZ(i))-.035)
  floorMesh.computeVertexNormals()
  const baseMesh=shape(root,floorMesh,night?0x214765:area==='tiles'?0x9f4328:0xce8a56)
  const lia=person(root,true,true)
  shadows(renderer,scene,sun,7.8)
  const iris=group(root)
  const rnd=seeded(93)
  const stars=[]
  for(let i=0;i<580;i++)stars.push(V(rnd()*30-15,rnd()*11-2,-7-9*rnd()))
  iris.add(new T.Points(new T.BufferGeometry().setFromPoints(stars),new T.PointsMaterial({color:0xfff5db,size:.029})))
  let yaw=PI/2,orbit=0,elevation=0,animation=0,walk=0
  let lastX=0,lastZ=2.2,lastAge=-1,prior=0,burst=-9,hot=V(),previous,bench
  function attach(mesh){
    addModel(root,mesh)
    baseMesh.visible=false
  }
  function draw(s,control,dt){
    const {x,z,t,age}=s
    if(benches[area])bench??=workshopMarker(root,area,loader)
    const benchReady=bench?.update(s,control.steady)??false
    const arrive=previous!==s||age<lastAge
    if(arrive){
      lastX=x;lastZ=z;prior=s.found;burst=-9;walk=0;yaw=PI/2;orbit=elevation=0
      previous=s
    }
    lastAge=age
    const dx=x-lastX,dz=z-lastZ,dy=floor(area,x,z),distance=Math.hypot(dx,dz)
    lastX=x;lastZ=z
    const i=spotAt(s)
    if(distance>.001||s.working){
      const angle=s.working&&i!==-1?Math.atan2(z-spots[i].z+.4,spots[i].x-x):Math.atan2(-dz,dx)
      yaw+=Math.atan2(sin(angle-yaw),cos(angle-yaw))*(1-Math.exp(-16*dt))
    }
    walk=damp(walk,distance>.0001?1:0,19,dt)
    animation+=Math.min(distance,.23)*6.8
    const working=s.working&&i>=0
    const lean=working?.49+.09*sin(9*t):.015
    lia.actor.rotation.set(0,yaw,0,'YXZ')
    lia.pose(x,t,lean,walk*sin(animation),null,0,false,working?V(.32,.48+.09*sin(9*t),.13):null,
      null,false,!working&&s.idle?{idle:s.idle,hasFan:false}:null)
    lia.actor.position.set(x,dy+.018,z)
    lia.actor.scale.setScalar(.88)
    lia.shadow.rotation.set(-PI/2+(area==='tiles'?Math.atan(.38):0),0,area==='bridge'?-.054*x:0,'ZXY')
    lia.shadow.position.set(x,dy+.031,z)
    lantern.position.set(x+.31,dy+1.25,z+.55)
    lantern.intensity=night?1.54+.2*sin(4*t):.45
    if(s.found!==prior){
      const index=spots.findIndex((_,n)=>(s.found^prior)&(1<<(a*3+n)))
      if(index>=0){hot.copy(spots[index]);hot.y+=1.03;hot.z-=area==='bakery'&&index===2?1.23:.46;burst=t}
      prior=s.found
    }
    spark(t-burst,t-burst<1.44?.53:0,.58,hot)
    for(const [k,{sprite,jewel}] of markers.entries()){
      const found=s.found&(1<<(a*3+k))
      jewel.visible=!found&&k!==i
      sprite.material.opacity=found?0:.31+.18*sin(3*t+k)
      jewel.position.y=spots[k].y+1.28+.082*cos(2*t+k)
      jewel.rotation.y=t*2
    }
    tunnel(s)
    updateLife(s)
    iris.rotation.z=.07*sin(.3*t)
    const ratio=renderer.domElement.clientWidth/renderer.domElement.clientHeight
    cam.aspect=ratio
    cam.updateProjectionMatrix()
    if(control.free){
      orbit=clamp(orbit+control.dx,-.88,.88)
      elevation=clamp(elevation+control.dy,-.12,.36)
    }else{orbit=damp(orbit,0,7,dt);elevation=damp(elevation,0,7,dt)}
    const f=smoothstep(age,0,1.3)
    const near=clamp(2.0-ratio,.18,1)
    const follow=control.free?.55+.34*near:.25+.43*near
    const focus=V(x*follow,floor(area,x*follow,z*follow)+.86,z*follow)
    const h=control.free?.53+elevation:.73
    const angle=orbit+(control.free?.16:0)
    const radius=((control.free?7.45:8.65)+2.7*(1-f))*Math.max(1,.79/ratio)
    cam.position.copy(focus).add(V(sin(angle)*cos(h),sin(h),cos(angle)*cos(h)).multiplyScalar(radius))
    cam.lookAt(focus)
    renderer.render(scene,cam)
    targets.spots=spots.map(p=>V(p.x,p.y+.88,p.z).project(cam))
    targets.bench=bench?.target.clone().project(cam)
    return {walkY:dy,facingYaw:yaw,pan:lia.actor.position.clone().project(cam).x,sceneCue:area,modelReady:!baseMesh.visible,benchReady}
  }
  function warm(){
    cam.position.set(0,4,7)
    cam.lookAt(0,1,0)
    renderer.render(scene,cam)
  }
  return {draw,attach,warm}
}

export function makeLanes(renderer,plate,loader,targets){
  const stages=new Map()
  const first=stageFor(renderer,plate,'tiles',targets,loader)
  function prepare(area){
    if(!area||stages.has(area))return
    const lane=area==='tiles'?first:stageFor(renderer,plate,area,targets,loader)
    stages.set(area,lane)
    loader.loadAsync(models[area]).then(asset=>lane.attach(asset.scene)).catch(()=>{
      // The interactive floor and all encounters remain available on a failed scenery request.
    })
  }
  function draw(s,control,dt){
    prepare(s.area)
    return stages.get(s.area).draw(s,control,dt)
  }
  return {draw,prepare,warm:first.warm}
}
