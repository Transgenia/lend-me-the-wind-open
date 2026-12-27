import {T,group,shape,box,link,ring,halo,fix,wood,ivory,ice,gold,sun,dark} from '../craft.js'
import {clamp} from '../tide.js'

const PI=Math.PI,sin=Math.sin

function answeringWindow(parent,side,index,compact){
  const frame=group(parent)
  const width=compact?.51:.64,height=compact?.91:1.08
  box(frame,0x704650,0,height*.52,-.035,width+.11,height+.1,.095)
  box(frame,0xb78160,0,height*.52,.023,width-.06,height-.04,.035)
  for(const x of [-1,1]){
    box(frame,0x563945,x*(width*.5-.034),height*.52,.055,.052,height-.11,.06)
    box(frame,0xefd09a,0,height+.066,.035,width+.15,.064,.12)
    box(frame,0x5f4046,0,.028,.035,width+.15,.071,.12)
  }
  const staticRoot=group(parent)
  // A second narrow lintel catches the neighbouring pane's returning light.
  box(staticRoot,0xeac78d,0,height*.52,-.11,width*.76,.027,.018)
  for(const v of [-1,1])link(staticRoot,0x8a5c51,[v*width*.46,.07,.002],[v*width*.46,height*.96,.002],.014,.012,5)
  fix(staticRoot)

  const paneMat=new T.MeshStandardMaterial({color:side<0?0x427f91:0xa7655d,emissive:side<0?0x226273:0x703d46,emissiveIntensity:.035,roughness:.26,metalness:.16})
  const pane=box(parent,paneMat,0,height*.52,.058,width*.7,height*.75,.026)
  const paneBase=box(parent,side<0?0x356d82:0x80535a,0,height*.52,.039,width*.78,height*.82,.024)
  paneBase.material.transparent=true;paneBase.material.opacity=.62
  for(const y of [.34,.68])box(parent,0x593b43,0,height*y,.078,width*.7,.022,.024)
  const slats=[]
  for(const x of [-1,1]){
    const hinge=group(parent,x*width*.37,height*.52,.106)
    box(hinge,side<0?0x28586b:0x7a454c,x*width*.17,0,0,width*.34,height*.78,.045)
    for(let k=-1;k<=1;k++)link(hinge,side<0?0x91c3c5:0xe8a572,[x*width*.17-width*.13,k*height*.2,.027],[x*width*.17+width*.13,k*height*.2,.027],.009,.009,5)
    slats.push(hinge)
  }
  const reflectionMat=new T.MeshBasicMaterial({color:side<0?0x9ff5ef:0xffd58e,transparent:true,opacity:0,depthWrite:false})
  const reflection=box(parent,reflectionMat,0,.016,.29,.036,.008,.5)
  reflection.rotation.y=side*.21
  const glint=halo(parent,side<0?0x9bfff2:0xffd486,compact?.47:.59,0,height*.54,.16,.01)
  ring(parent,side<0?0x72d7de:0xffc379,0,.033,.26,width*.39,.006,20)
  return {side,index,pane,paneMat,slats,reflection,glint,frame:parent,height,width}
}

export function scene({globe,hall,place,compact}){
  const windows=[]
  const offsets=compact?[-6.1,-4.8,4.8,6.1]:[-6.5,-5.2,-3.9,3.9,5.2,6.5]
  for(let j=0;j<offsets.length;j++){
    const x=offsets[j],side=Math.sign(x),z=1.68+(j%2)*.12
    const anchor=place(x,z)
    const frame=answeringWindow(anchor,side,j,compact)
    frame.x=x;frame.z=z;windows.push(frame)
  }
  const inner=[]
  for(const side of [-1,1]){
    const anchor=place(side*4.62,-2.74,true)
    const w=answeringWindow(anchor,side,side<0?8:9,true)
    inner.push(w)
    // Inside, a small glazed sill carries the reflection toward the floor.
    box(anchor,0x725256,0,.09,.25,.72,.13,.38)
    const echo=box(anchor,side<0?0x62c9d3:0xffc67e,0,.166,.3,.42,.018,.2)
    echo.material.transparent=true;echo.material.opacity=.16
    w.echo=echo
  }
  // The quay keeps the first light in a hinged, glass-sided keepsake case.
  const dawnAnchor=place(-4.14,-.81),dawnCase=group(dawnAnchor)
  const caseFrame=group(dawnCase)
  box(caseFrame,0x654650,0,.075,0,.46,.13,.3)
  box(caseFrame,0xd1a16c,0,.15,0,.37,.025,.24)
  for(const x of [-1,1])link(caseFrame,0x8c5e50,[x*.18,.16,-.09],[x*.18,.49,-.09],.018,.014,5)
  link(caseFrame,0xdcb878,[-.18,.49,-.09],[.18,.49,-.09],.015,.015,5)
  fix(caseFrame)
  const dawnMaterial=new T.MeshPhysicalMaterial({color:0x9be5e7,emissive:0x4b9b9e,emissiveIntensity:.12,transparent:true,opacity:.64,roughness:.16,metalness:.16,clearcoat:.7})
  const dawnGlass=box(dawnCase,dawnMaterial,0,.31,-.035,.29,.27,.02)
  const dawnShard=shape(dawnCase,new T.OctahedronGeometry(.12,0),new T.MeshStandardMaterial({color:0xffe7a6,emissive:0xffbf62,emissiveIntensity:0,roughness:.22}),0,.32,.008,.72,1.1,.58)
  const dawnLight=halo(dawnCase,0xffd784,.82,0,.33,.04,.01)
  const dawnWindow=windows.find(x=>x.side<0&&x.index===2)||windows[0]
  const dawnReflection=box(dawnWindow.frame,new T.MeshBasicMaterial({color:0xffd995,transparent:true,opacity:0,depthWrite:false}),0,dawnWindow.height*.53,.16,.035,dawnWindow.height*.63,.012)

  // The keeper's watch is set high on the Lantern Room wall, where it can answer the find.
  const watchAnchor=place(4.58,-3.52,true),watchRoot=group(watchAnchor,0,2.18,0)
  const watchFrame=group(watchRoot)
  ring(watchFrame,0x715058,0,0,.015,.42,.08,32)
  ring(watchFrame,0xf2c67e,0,0,.07,.35,.024,32)
  box(watchFrame,0x344a58,0,0,.025,.59,.59,.07)
  ring(watchFrame,0xe8d19b,0,0,.073,.27,.008,24)
  for(let j=0;j<12;j++){
    const a=j*PI/6
    box(watchFrame,0xffe4b0,.222*Math.sin(a),.222*Math.cos(a),.08,.022,.045,.012).rotation.z=-a
  }
  fix(watchFrame)
  const hourHand=group(watchRoot,0,0,.094),minuteHand=group(watchRoot,0,0,.099)
  box(hourHand,0xffd27d,0,.071,0,.027,.15,.014)
  box(minuteHand,0xffe8b1,0,.113,0,.018,.23,.012)
  const watchHub=shape(watchRoot,new T.SphereGeometry(.035,8,6),0xffd989,0,0,.11)
  const watchEcho=[]
  for(let j=0;j<5;j++){
    const u=(j+.5)/5,x=3.28+(4.58-3.28)*u,z=-1.51+(-3.52+1.51)*u
    const anchor=place(x,z,true)
    const mat=new T.MeshBasicMaterial({color:j%2?0xffd38a:0x9fe8e4,transparent:true,opacity:0,depthWrite:false})
    const mark=box(anchor,mat,0,.027,0,.18,.012,.065)
    mark.rotation.y=.54
    const pulse=halo(anchor,j%2?0xffd38a:0xa1f2ec,.23,0,.055,0,0)
    watchEcho.push({mat,pulse,u})
  }
  const watchGlow=halo(watchRoot,0xffce79,1.22,0,0,.06,.02)

  // The terrace window answers toward a familiar kitchen window across the quay.
  const terraceX=15.48,terraceZ=-2.55,homeX=5.8,homeZ=-2.23+.45*sin(1.728)
  const terraceAnchor=place(terraceX,terraceZ),terraceRoot=group(terraceAnchor)
  const terraceFrame=group(terraceRoot)
  box(terraceFrame,0x60424c,0,.71,0,.78,1.44,.12)
  box(terraceFrame,0xc48d68,0,.71,.07,.65,1.3,.045)
  for(const x of [-1,1])box(terraceFrame,0x704852,x*.29,.72,.105,.065,1.23,.045)
  box(terraceFrame,0x704852,0,.72,.108,.62,.065,.045)
  fix(terraceFrame)
  const terraceMat=new T.MeshStandardMaterial({color:0xf4cf93,emissive:0xffae51,emissiveIntensity:0,roughness:.24})
  box(terraceRoot,terraceMat,0,.73,.092,.49,1.13,.025)
  const terraceGlint=halo(terraceRoot,0xffd485,.8,0,.78,.14,.01)
  const homeAnchor=place(homeX,homeZ),homeWindow=group(homeAnchor,0,1.29,.77)
  const homeFrame=group(homeWindow)
  box(homeFrame,dark,0,.33,-.04,.94,.8,.12)
  link(homeFrame,0x624351,[-.55,.72,.018],[0,1.1,.018],.075,.075,5)
  link(homeFrame,0x624351,[0,1.1,.018],[.55,.72,.018],.075,.075,5)
  box(homeFrame,0x69464b,0,0,0,.46,.52,.07)
  box(homeFrame,0xc98e5e,0,0,.045,.37,.42,.025)
  box(homeFrame,0x83584f,0,0,.064,.06,.41,.022)
  const kitchenMaterial=new T.MeshStandardMaterial({color:0xffdaa0,emissive:0xffad52,emissiveIntensity:0,roughness:.34})
  const kitchenGlass=box(homeWindow,kitchenMaterial,0,0,.061,.29,.34,.022)
  fix(homeFrame)
  const kitchenGlow=halo(homeWindow,0xffbe66,.72,0,0,.08,.01)
  const lightPath=[]
  const sourceX=terraceX,sourceZ=terraceZ,targetX=homeX,targetZ=homeZ
  for(let j=0;j<7;j++){
    const u=(j+.5)/7,x=sourceX+(targetX-sourceX)*u,z=sourceZ+(targetZ-sourceZ)*u
    const rail=place(x,z),path=box(rail,new T.MeshBasicMaterial({color:j%2?0xffd18e:0xb1eff0,transparent:true,opacity:0,depthWrite:false}),0,.025,0,.3,.009,.028)
      path.rotation.y=Math.atan2(targetZ-sourceZ,targetX-sourceX)
    const bead=halo(rail,j%2?0xffdc9b:0xaef9f1,.23,0,.045,0,0)
    lightPath.push({path,bead,u})
  }

  const response=(r,t,items)=>{
    const d=r.quay?.d
    const mask=d?.lensMask||0,phase=d?.phase||''
    const cinematic=r.cinematic?.kind==='glass'?clamp(r.cinematic.u||0):0
    const mapped=phase==='map'||phase==='reveal'
    const active=phase==='lens'
    const aim=Number.isFinite(d?.aim)?d.aim:0,goal=Number.isFinite(d?.goal)?d.goal:0
    const fit=1-clamp(Math.abs(aim-goal)/1.2,0,1)
    for(const win of items){
      const bit=win.side<0?1:2,lit=!!(mask&bit)
      const answering=active&&(d.lensSide<0?-1:1)===win.side
      const other=(mask!==0&&!lit)?.16:0
      const pulse=.5+.5*Math.sin(t*1.13-win.index*.42)
      let power=lit?.84+.1*pulse:answering?.18+.62*fit+.18*(d.lock||0):other*pulse
      if(mapped)power=1
      power=Math.max(power,cinematic*.98)
      const settle=lit||mapped
      const open=clamp(power,0,1)
      win.slats[0].rotation.y=-win.side*open*(settle?.9:.71)
      win.slats[1].rotation.y= win.side*open*(settle?.9:.71)
      win.paneMat.emissiveIntensity=.025+.91*open
      win.paneMat.color.setHex(win.side<0?0x7bc2c6:0xf2c592)
      win.glint.material.opacity=.018+.28*open
      win.glint.scale.setScalar((win.width*.7)*(1+.12*pulse*open))
      win.reflection.material.opacity=.025+.54*open
      win.reflection.rotation.y=win.side*(.17+.18*(active?aim:0))
      if(win.echo){win.echo.material.opacity=.08+.57*open;win.echo.material.color.setHex(win.side<0?0x86e9e5:0xffd58b)}
    }
  }
  return (r,t,cam,dt,still)=>{
    const interior=r.zone==='inside'
    for(const w of windows)w.frame.visible=!interior
    for(const w of inner)w.frame.visible=interior
    response(r,t,interior?inner:windows)
    const found=r.found||0,effect=r.effect,age=effect?Math.max(0,effect.age||0):9
    const dawnFound=!!(found&1),watchFound=!!(found&2),kitchenFound=!!(found&4)
    const dawnEvent=effect?.bit===1&&effect.zone==='globe'?Math.exp(-age*.92):0
    const watchEvent=effect?.bit===2&&effect.zone==='inside'?Math.exp(-age*.92):0
    const kitchenEvent=effect?.bit===4&&effect.zone==='globe'?Math.exp(-age*.92):0
    dawnCase.visible=dawnFound&&r.zone==='globe'
    dawnGlass.material.opacity=.46+.28*dawnEvent
    dawnGlass.rotation.y=.1*sin(t*.41)*dawnEvent
    dawnShard.position.y=.32+.07*dawnEvent*sin(t*2.8)
    dawnShard.rotation.set(.22*sin(t*.7),t*.46*dawnEvent,.19*sin(t*1.1))
    dawnShard.material.emissiveIntensity=.09+.9*dawnEvent
    dawnLight.material.opacity=.18+.61*dawnEvent
    dawnReflection.material.opacity=dawnFound?.42:.025
    dawnReflection.scale.y=1+.16*dawnEvent
    watchRoot.visible=r.zone==='inside'
    const watchRate=watchFound?(watchEvent?2.8:1):.04
    hourHand.rotation.z=-t*.085*watchRate
    minuteHand.rotation.z=-t*.47*watchRate
    watchHub.position.y=.012*sin(t*2.4)*watchEvent
    watchGlow.material.opacity=.12+.58*watchEvent+.12*Number(watchFound)
    for(const echo of watchEcho){
      const travel=watchEvent>0?Math.exp(-Math.pow((echo.u-watchEvent*.9)*7,2)):0
      echo.mat.opacity=watchFound?.12+.44*travel:.0
      echo.pulse.material.opacity=.05+.72*travel
    }
    terraceRoot.visible=kitchenFound&&r.zone==='globe'
    terraceMat.emissiveIntensity=.18*Number(kitchenFound)+.78*kitchenEvent
    terraceMat.color.setHex(kitchenFound?0xffe2a0:0xe4b983)
    terraceGlint.material.opacity=.14*Number(kitchenFound)+.66*kitchenEvent
    homeWindow.visible=kitchenFound&&r.zone==='globe'
    kitchenMaterial.emissiveIntensity=.17*Number(kitchenFound)+.76*kitchenEvent
    kitchenMaterial.color.setHex(kitchenFound?0xffe7ad:0xdda870)
    kitchenGlow.material.opacity=.12*Number(kitchenFound)+.68*kitchenEvent
    for(const segment of lightPath){
      const active=kitchenFound?Math.max(.22,kitchenEvent):0
      const travel=kitchenEvent>0?Math.exp(-Math.pow((segment.u-kitchenEvent*.88)*6,2)):0
      segment.path.material.opacity=active*(.14+.53*travel)
      segment.bead.material.opacity=kitchenEvent>.02?(.06+.82*travel):0
    }
  }
}
