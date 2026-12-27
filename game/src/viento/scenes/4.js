import {T,group,shape,box,stone,link,stroke,tri,ring,disc,fix,wood} from '../craft.js'
import {R,channel,halfStream} from '../roam.js'
import {clamp} from '../tide.js'

const lilacs=[0x6c4ba4,0x9270cb,0xb68cdd,0xd1a6ec]
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const effectAge=(r,bit,zone)=>r.effect?.bit===bit&&r.effect.zone===zone?Math.max(0,r.effect.age||0):-1

function blossom(parent,x,y,z,size=1,turn=0){
  const g=group(parent,x,y,z);g.rotation.z=turn
  for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5,mid=a+.17
    const color=lilacs[j%lilacs.length]
    tri(g,color,0,0,0,
      Math.cos(a)*.145*size,Math.sin(a)*.145*size,0,
      Math.cos(mid)*.084*size,Math.sin(mid)*.084*size,.008)
    tri(g,color,0,0,0,
      Math.cos(mid)*.084*size,Math.sin(mid)*.084*size,.008,
      Math.cos(a+.34)*.145*size,Math.sin(a+.34)*.145*size,0)
  }
  stone(g,0xffd48e,0,0,.022,.045*size,.041*size,.025*size)
  return g
}

function station(parent,scale=1,compact=false){
  parent.scale.setScalar(scale)
  const fixed=group(parent),moving=group(parent)
  // A small carved basin catches the breeze’s petals beside the existing stream.
  box(fixed,0x6a4c63,0,.065,0,1.52,.12,.72)
  box(fixed,0x997466,0,.132,0,1.4,.045,.65)
  for(const side of [-1,1]){
    link(fixed,wood,[side*.56,.17,-.18],[side*.43,1.23,-.14],.055,.037,8)
    link(fixed,wood,[side*.56,.17,.27],[side*.43,1.23,.19],.055,.037,8)
    link(fixed,0x9d6f50,[side*.43,1.23,-.14],[side*.43,1.23,.19],.035,.035,7)
    box(fixed,0xc38a66,side*.56,.16,.04,.19,.13,.57)
  }
  link(fixed,wood,[-.43,1.23,.025],[.43,1.23,.025],.046,.046,8)
  link(fixed,0xd6ad76,[-.32,1.07,.04],[.32,1.07,.04],.012,.012,6)
  disc(fixed,0x7d5868,0,.195,.12,.43,.08,.36,18)
  disc(fixed,0x286f70,0,.248,.12,.355,.035,.355,24)
  ring(fixed,0xe5bb7c,0,.27,.12,.337,.015,32).rotation.x=-Math.PI/2
  for(let j=0;j<(compact?3:5);j++){
    const x=(j-(compact?1:2))*.19
    link(fixed,0x7b5864,[x,1.16,.04],[x,.7,.04],.006,.006,5)
  }
  fix(fixed)

  const hangers=[]
  const count=compact?3:5
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*.19
    const y=.78+.18*(1-Math.abs(j-(count-1)/2)/((count-1)/2||1))
    const flower=blossom(moving,x,y,.048,.62,j*.73)
    hangers.push(flower)
  }
  const floating=blossom(moving,0,.35,.17,.48,.4)
  const ripples=ring(moving,0xb6f0d9,0,.292,.12,.08,.009,28)
  ripples.rotation.x=-Math.PI/2
  const reflection=box(moving,0xffd18d,0,.284,.14,.18,.009,.035)
  for(const mesh of [ripples,reflection]){
    mesh.material.transparent=true
    mesh.material.depthWrite=false
  }
  const live={fixed,moving,hangers,floating,ripples,reflection,scale}
  parent.userData.jacarandaStation=live
  return live
}

function flowerPress(parent,compact=false){
  parent.scale.setScalar(.72)
  const fixed=group(parent),moving=group(parent)
  box(fixed,0x614756,0,.075,0,1.08,.14,.56)
  box(fixed,0x966c59,0,.15,0,.97,.05,.47)
  box(fixed,0x71515d,0,.49,-.04,.75,.56,.08)
  box(fixed,0xb58a78,0,.49,.012,.65,.43,.026)
  box(fixed,0x547c79,0,.49,.03,.51,.31,.012)
  for(const side of [-1,1]){
    box(fixed,0xc29a78,side*.37,.49,.047,.03,.47,.025)
    link(fixed,0x79565a,[side*.42,.22,.06],[side*.42,.84,.06],.022,.022,6)
  }
  link(fixed,0x846157,[-.42,.84,.06],[.42,.84,.06],.028,.028,6)
  for(let j=-1;j<=1;j++){
    const x=j*.17
    link(fixed,0xb78874,[x,.72,.063],[x,.61,.064],.008,.008,5)
    blossom(moving,x,.48,.074,.48,j*.73)
  }
  const glint=box(moving,0xf1d49a,0,.485,.087,.22,.012,.014)
  glint.material.transparent=true;glint.material.opacity=.28
  fix(fixed)
  return {fixed,moving,flowers:moving.children.slice(0,3),glint}
}

function stationPass(view,r,t,near,still){
  const energy=still?0:near*(.35+.4*(((r.found||0)&7)?1:0)+.25*(r.trial?.passed?r.trial.clearance||0:0))
  for(let j=0;j<view._flowers.length;j++){
    const flower=view._flowers[j]
    flower.rotation.y=near*.28*Math.sin(t*.71+j*1.9)
    flower.rotation.z=.035*near*Math.sin(t*1.37+j*.93)
  }
  const u=near>0?(t*.19+.11)%1:0
  view._float.position.set(.22*Math.sin(t*.57),.32+.53*u-((r.found&1)? .06:0),.12+.065*Math.cos(t*.83))
  view._float.rotation.set(.09*Math.sin(t*.8),t*.22,.24*Math.sin(t*.68))
  view._ring.scale.setScalar(.72+energy*.58+.12*Math.sin(t*1.3)*near)
  const planted=!!(r.found&1),bread=!!(r.found&2),seed=!!(r.found&4)
  const seedAge=effectAge(r,4,'globe')
  view._ring.material.opacity=.13+.3*energy+(seed ? .14 : 0)+(seedAge>=0&&seedAge<2 ? .2*(1-seedAge/2) : 0)
  view._shine.material.color.setHex(bread?0xffb779:seed?0xffd690:0xffd18d)
  view._shine.material.opacity=.19+.34*energy+(bread ? .17 : 0)+(planted ? .1 : 0)
}

function plantingBed(parent){
  const fixed=group(parent),plant=group(parent)
  box(fixed,0x76594b,0,.035,0,.74,.07,.46)
  box(fixed,0x3e5442,0,.081,0,.58,.035,.32)
  link(plant,0x647850,[0,.075,0],[0,.48,0],.024,.012,6)
  for(const side of [-1,1]){
    link(plant,0x557c58,[0,.27,0],[side*.2,.37,.015],.015,.01,5)
    tri(plant,side<0?0x8cb77c:0x6d9e72,side*.2,.37,.015,
      side*.34,.42,.018,side*.2,.48,.015)
    tri(plant,0x7ca86e,side*.2,.37,.016,side*.05,.48,.018,side*.2,.48,.016)
  }
  stone(plant,0xd6b477,0,.1,.02,.04,.03,.04)
  fix(fixed)
  return {fixed,plant}
}

function splitBread(parent){
  const fixed=group(parent),halves=group(parent),aroma=group(parent)
  box(fixed,0x76574a,0,.06,0,.75,.12,.48)
  box(fixed,0xb18a68,0,.128,.02,.67,.026,.4)
  for(const side of [-1,1]){
    const half=group(halves,side*.058,.22,.015)
    shape(half,new T.SphereGeometry(1,16,10),0xb96b37,0,0,0,.13,.078,.099)
    shape(half,new T.SphereGeometry(1,14,9),0xffd08b,side*.027,.005,.071,.095,.057,.031)
    link(half,0x8d4e30,[side*.065,-.037,.074],[side*.11,-.01,.069],.009,.009,5)
  }
  for(let j=-1;j<=1;j++){
    const x=j*.12
    stroke(aroma,0xd59b6d,[[x,.18,.04],[x+.06,.35,-.07],[x-.04,.53,-.19],[x+.07,.72,-.33]],.012)
    stroke(aroma,0xf3cb88,[[x+.02,.2,.05],[x+.09,.35,-.02],[x+.01,.48,-.16]],.006)
  }
  fix(fixed)
  return {fixed,halves,aroma}
}

function wingseed(parent){
  const g=group(parent)
  stone(g,0x8b5c43,0,0,0,.054,.043,.08)
  tri(g,0xf1d399,-.02,.015,.012,-.43,.22,0,-.31,-.03,.015)
  tri(g,0xf8e0ac,.02,.015,.012,.38,.25,0,.29,-.02,.015)
  link(g,0xffe8b8,[-.31,-.03,.02],[.38,-.02,.02],.009,.006,5)
  return g
}

export function scene({globe,hall,place,compact}){
  // The first listening basin meets the real stream on the sunward approach.
  const mainZ=channel(8.48)+halfStream(8.48)+.12
  const reverseX=15.7,reverseZ=channel(reverseX)+halfStream(reverseX)+.12
  const mainAnchor=place(8.48,mainZ)
  const main=station(mainAnchor,1,compact)
  const reverseAnchor=place(reverseX,reverseZ)
  const reverse=flowerPress(reverseAnchor,compact)
  const streetAnchor=place(-4.23,-1.41)
  const planted=plantingBed(streetAnchor)
  const breadAnchor=place(-3.47,-.34,true)
  const bread=splitBread(breadAnchor)
  bread.aroma.traverse(o=>{if(o.isMesh&&o.material){o.material.transparent=true;o.material.depthWrite=false}})
  const terraceAnchor=place(14.74,-2.46)
  const husk=wingseed(terraceAnchor)
  husk.position.set(0,.105,0);husk.rotation.z=-.28;husk.scale.setScalar(.28)
  const riverAnchor=place(14.74,channel(14.74))
  const landingRipple=ring(riverAnchor,0xe4d09b,0,.09,0,.2,.015,30)
  landingRipple.rotation.x=-Math.PI/2
  landingRipple.material.transparent=true;landingRipple.material.opacity=.25;landingRipple.material.depthWrite=false
  const flight=group(globe),winged=wingseed(flight)

  // Above the oven’s back wall, a folded mobile repeats the shape indoors.
  // It stays high on the wall, clear of the door, shelves and walking lane.
  const inner=group(hall,0,3.36,-2.56)
  const innerFrame=group(inner)
  box(innerFrame,0x704955,0,0,0,1.18,.09,.13)
  box(innerFrame,0xc18b6c,0,-.06,.045,1.02,.025,.055)
  for(const side of [-1,1])link(innerFrame,0x724c56,[side*.48,-.02,0],[side*.48,-.81,0],.019,.012,6)
  for(const k of [-1,0,1]){
    const x=k*.31
    link(innerFrame,0xc09675,[x,-.03,.01],[x,-.46,.01],.01,.01,5)
    const petals=blossom(innerFrame,x,-.55,.04,.62,k*.6)
    petals.rotation.x=.18*k
  }
  // The interior echo has a small painted-water tray on the sill.
  box(innerFrame,0x725257,0,-.89,.04,1.1,.11,.25)
  box(innerFrame,0x31827d,0,-.822,.056,.76,.022,.12)
  fix(innerFrame)
  const echoRing=ring(inner,0xdcc0ed,0,-.803,.126,.19,.009,24)
  echoRing.rotation.x=-Math.PI/2
  echoRing.material.transparent=true;echoRing.material.depthWrite=false

  const mainState={_flowers:main.hangers,_float:main.floating,_ring:main.ripples,_shine:main.reflection}
  return (r,t,cam,dt,still)=>{
    const wrapX=x=>((x+Math.PI*R)%(2*Math.PI*R)+2*Math.PI*R)%(2*Math.PI*R)-Math.PI*R
    const near=(x,z,zone)=>{
      if(r.zone!==zone)return 0
      const dx=zone==='globe'?wrapX(x-r.x):x-r.x,dz=z-r.z
      return clamp(1-Math.hypot(dx,dz)/5.5)
    }
    const a=near(8.48,mainZ,'globe'),b=near(reverseX,reverseZ,'globe'),inside=near(0,1.42,'inside')
    mainAnchor.visible=r.zone==='globe'&&a>.01
    reverseAnchor.visible=r.zone==='globe'&&b>.01
    main.moving.visible=mainAnchor.visible;reverse.moving.visible=reverseAnchor.visible
    stationPass(mainState,r,t,a,still)
    for(let j=0;j<reverse.flowers.length;j++)reverse.flowers[j].rotation.z=still?0:.08*b*Math.sin(t*.67+j*1.8)
    reverse.glint.material.opacity=Math.min(.94,.16+.58*b+(((r.found||0)&4)? .32:0))

    const found=r.found||0,agePlant=effectAge(r,1,'globe'),ageBread=effectAge(r,2,'inside'),ageSeed=effectAge(r,4,'globe')
    const streetNear=near(-4.23,-1.41,'globe'),breadNear=near(-3.47,-.34,'inside'),terraceNear=near(14.74,-2.46,'globe'),riverNear=near(14.74,channel(14.74),'globe')
    streetAnchor.visible=r.zone==='globe'&&streetNear>.01&&(found&1)!==0
    planted.plant.visible=streetAnchor.visible
    const grow=still?1:agePlant>=0?smooth(agePlant/.68):1
    planted.plant.scale.setScalar(grow)
    planted.plant.rotation.z=still?0:.04*streetNear*Math.sin(t*.91)

    breadAnchor.visible=r.zone==='inside'&&breadNear>.01&&(found&2)!==0
    bread.fixed.visible=breadAnchor.visible;bread.halves.visible=breadAnchor.visible;bread.aroma.visible=breadAnchor.visible
    const split=still?1:ageBread>=0?smooth(ageBread/.48):1
    for(const side of [-1,1])bread.halves.children[side>0?1:0].position.x=side*(.058+.12*split)
    bread.aroma.position.x=still?0:.025*Math.sin(t*.82)
    bread.aroma.rotation.y=still?0:.07*Math.sin(t*.43)
    bread.aroma.traverse(o=>{if(o.isMesh&&o.material)o.material.opacity=ageBread>=0 ? .21+.52*(1-clamp(ageBread/4)) : .24})

    terraceAnchor.visible=r.zone==='globe'&&terraceNear>.01&&(found&4)!==0
    husk.visible=terraceAnchor.visible
    const seedLanding=!!(found&4)&&riverNear>.01
    riverAnchor.visible=seedLanding
    landingRipple.visible=seedLanding
    landingRipple.scale.setScalar(.7+.3*(1+Math.sin(t*1.1))*.5)
    const scentSeedAge=effectAge(r,4,'globe')
    landingRipple.material.opacity=.12+(scentSeedAge>=0 ? .38*(1-clamp(scentSeedAge/3.7)) : .14)
    if(!still&&ageSeed>=0&&ageSeed<1.7&&r.zone==='globe'){
      const u=smooth(clamp(ageSeed/1.7))
      flight.position.lerpVectors(terraceAnchor.position,riverAnchor.position,u)
      flight.position.y+=.18+.94*Math.sin(Math.PI*u)
      flight.visible=true;winged.rotation.set(.12*Math.sin(t),t*.7,.35*Math.sin(t*.9))
    }else flight.visible=false

    inner.visible=r.zone==='inside'&&inside>.01
    const aromaPulse=ageBread>=0 ? .42*(1-clamp(ageBread/4)) : .1*(found&2?1:0)
    const bloom=.18+.39*inside+(((found&2)? .2:0))+aromaPulse
    echoRing.material.color.setHex(found&2?0xffc17f:0xdcc0ed)
    echoRing.material.opacity=Math.min(.94,still ? .35 : bloom+.09*Math.sin(t*.84)*inside)
    echoRing.rotation.z=still?0:t*.08*inside
  }
}
