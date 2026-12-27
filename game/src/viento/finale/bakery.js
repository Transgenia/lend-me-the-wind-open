import {T,group,shape,box,stone,tri,link,stroke,fix,disc,ring,wood,honey,jade,ivory,PI,sin,cos} from '../craft.js'

const ink=0x392a40,terracotta=0xb64e3d,cream=0xffe5b2,teal=0x207777,plum=0x614574
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}

function villageHouse(parent,x,z,{shop=false,accent=teal,scale=1}={}){
  const g=group(parent,x,.69,z);g.scale.setScalar(scale)
  const width=shop?1.08:.9,height=shop ? .87 : .7
  box(g,shop?0xdf8b4e:0xe7b977,0,height*.5,0,width,height,.68)
  box(g,terracotta,0,height+.08,0,width+.15,.14,.77)
  for(let j=0;j<8;j++){
    const xx=(j-3.5)*.145
    link(g,j%2?0xd55b3f:0xee8b52,[xx,height+.14,-.36],[xx,height+.14,.36],.039,.039,6)
  }
  box(g,accent,0,.31,.352,.26,.44,.035)
  box(g,ink,0,.32,.375,.207,.372,.024)
  for(const side of [-1,1]){
    box(g,ink,side*.29,.45,.356,.17,.19,.035)
    box(g,0xffce78,side*.29,.45,.378,.13,.15,.024)
    box(g,wood,side*.29,.45,.395,.018,.16,.022)
    box(g,wood,side*.29,.45,.397,.139,.018,.022)
  }
  box(g,wood,0,.08,.36,.32,.1,.06)
  if(shop){
    for(let j=-4;j<=4;j++){
      const c=j%2?0xf6d391:0xb74138
      box(g,c,j*.105,.72,.43,.105,.2,.03)
    }
    box(g,0xffd488,0,.92,.45,.96,.045,.18)
    for(const j of [-1,1]){
      const bread=group(g,j*.21,.24,.41)
      shape(bread,new T.SphereGeometry(1,12,8),0xa65b34,0,.04,0,.09,.06,.14)
      for(let k=-1;k<=1;k++)link(bread,0xf1c180,[k*.04,.079,-.045],[k*.04,.079,.045],.006,.006,4)
    }
    box(g,0xffb85a,0,.25,.37,.7,.025,.026)
  }else{
    box(g,wood,0,.04,.382,.23,.08,.03)
    // One jacaranda crown anchors the new street without a forest of props.
    link(g,0x5a3b45,[0,.99,-.18],[0,1.58,-.18],.06,.045,7)
    for(let j=0;j<5;j++){
      const a=j*PI*2/5
      stone(g,[0x76599c,0x9372bb,0xb28bd1][j%3],.23*cos(a),1.67+.045*sin(a*2),-.18+.19*sin(a),.23,.19,.21)
    }
  }
  return g
}

function paperBoat(parent){
  const g=group(parent)
  tri(g,cream,-.31,0,-.12,.31,0,-.12,0,.23,-.12)
  tri(g,0xeee0be,-.31,0,-.12,0,.23,-.12,-.12,.04,.16)
  tri(g,0xfff1cd,.31,0,-.12,.12,.04,.16,0,.23,-.12)
  tri(g,0xe9a250,0,.02,.11,0,.35,.1,.17,.03,.02)
  tri(g,teal,0,.02,.11,-.17,.03,.02,0,.35,.1)
  return g
}

function tabletop(root,route,stamps,first){
  const staticRoot=group(root),map=group(staticRoot)
  // A grounded kitchen table carries the map, paper layers and both streets.
  box(staticRoot,0x60413e,0,.47,0,9.15,.18,3.05)
  box(staticRoot,0x90624a,0,.37,0,8.9,.08,2.84)
  for(const x of [-4.05,4.05])for(const z of [-1.1,1.1]){
    box(staticRoot,0x583b38,x,.19,z,.16,.42,.16)
    box(staticRoot,0x966146,x,.09,z,.25,.1,.24)
  }
  const paperShape=new T.Shape()
  paperShape.moveTo(-2.92,-.95);paperShape.lineTo(-2.75,-1.07);paperShape.lineTo(-2.3,-1.02)
  paperShape.lineTo(-1.55,-1.1);paperShape.lineTo(-.8,-1.02);paperShape.lineTo(0,-1.08)
  paperShape.lineTo(.83,-1.01);paperShape.lineTo(1.65,-1.1);paperShape.lineTo(2.44,-1.02)
  paperShape.lineTo(2.9,-.95);paperShape.lineTo(2.82,.96);paperShape.lineTo(2.48,1.03)
  paperShape.lineTo(1.74,.98);paperShape.lineTo(.92,1.07);paperShape.lineTo(.12,1.0)
  paperShape.lineTo(-.76,1.07);paperShape.lineTo(-1.58,1.0);paperShape.lineTo(-2.33,1.07)
  paperShape.lineTo(-2.9,.96);paperShape.closePath()
  const sheet=shape(map,new T.ShapeGeometry(paperShape),0xffe8bd,0,.618,0)
  sheet.rotation.x=-PI/2
  box(map,0xc8a47d,0,.607,0,5.79,.022,2.1)
  // Folded paper terrain makes the route feel like a place, not a floating island.
  for(const side of [-1,1]){
    const fold=group(map,side*2.58,.638,-.03);fold.rotation.z=side*.17
    box(fold,side<0?0xe9c990:0xd6ad84,0,.16,0,.55,.035,1.63)
    box(fold,0xf7deaf,0,.18,.02,.47,.018,1.48)
  }
  // A few inked planting rows tell the paper where the neighborhood begins.
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const x=side*(.48+j*.29)
      link(map,j%2?0x6d8c62:0x889965,[x,.653,-.88],[x+side*.12,.653,-.67],.009,.007,4)
    }
  }
  // The left doorstep and the Tepic bakery are richly different landmarks.
  const home=villageHouse(map,-2.15,.24,{accent:first===1?0x337e7b:0x785885,scale:.9})
  const bakery=villageHouse(map,2.16,.24,{shop:true,accent:teal,scale:1.02})
  const lamp=group(map,-2.72,.65,.46)
  link(lamp,wood,[0,0,0],[0,.61,0],.028,.021,6)
  box(lamp,honey,0,.59,0,.16,.18,.14)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    stone(map,j%2?0xb28bd1:0x76599c,-2.72+.17*cos(a),1.45,-.31+.17*sin(a),.13,.11,.14)
  }
  // The city recedes in cut-paper blocks behind the map’s far fold.
  for(let j=0;j<9;j++){
    const x=-4.25+j*1.06,h=.36+(j%3)*.11
    const homeBack=group(staticRoot,x,.63,-1.34)
    box(homeBack,[0x684961,0x7e4e49,0x46636b][j%3],0,h*.5,0,.86,h,.2)
    box(homeBack,j%2?0xc45f47:0xd89b63,0,h+.045,0,.93,.09,.24)
    for(const s of [-1,1])box(homeBack,0xffcf77,s*.19,h*.48,.112,.12,.13,.018)
  }
  fix(staticRoot)
  // The remembered route is pinned flush to the front edge, below the rail.
  const ledger=group(root,0,.311,1.559)
  box(ledger,0x684749,0,0,0,2.18,.473,.079)
  box(ledger,0xffdfac,0,0,.045,2.09,.412,.018)
  if(stamps)stamps(ledger,0,0,.058,2.02,.36)
  return {map,home,bakery,ledger}
}

function bridgePieces(root,compact){
  const bridge=group(root),planks=[],rails=[]
  const count=compact?9:13
  const v=[],faces=[]
  for(let j=0;j<=20;j++){
    const u=j/20,x=-1.24+2.48*u,y=1.02+.34*Math.sin(PI*u),z=.2
    for(const side of [-1,1])v.push(x,y,z+side*.215)
    if(j<20){const a=2*j;faces.push(a,a+2,a+1,a+1,a+2,a+3)}
  }
  const deckGeometry=new T.BufferGeometry()
  deckGeometry.setAttribute('position',new T.Float32BufferAttribute(v,3));deckGeometry.setIndex(faces);deckGeometry.computeVertexNormals()
  const deck=shape(bridge,deckGeometry,0xe6aa68);deck.material.side=T.DoubleSide
  for(let j=0;j<count;j++){
    const u=j/(count-1),x=-1.2+2.4*u,y=1.04+.34*Math.sin(PI*u)
    const fold=group(bridge,x,y,.2)
    box(fold,j%2?0xe0804c:0xf2ca83,0,0,0,2.54/count,.065,.4)
    box(fold,wood,0,-.04,.17,2.34/count,.023,.022)
    fold.rotation.z=(j%2?1:-1)*.82
    planks.push(fold)
  }
  const piers=[]
  for(const x of [-1.14,1.14])for(const z of [.01,.39]){
    const pier=group(bridge,x,.67,z)
    box(pier,0x95654e,0,.18,0,.16,.36,.16)
    box(pier,0xd69c60,0,.37,0,.23,.07,.22)
    box(pier,0x805347,0,.02,0,.31,.04,.29)
    piers.push(pier)
  }
  for(const side of [-1,1]){
    const rail=group(bridge)
    const points=Array.from({length:13},(_,j)=>{
      const u=j/12,x=-1.18+2.36*u,y=1.1+.34*Math.sin(PI*u)+.22
      return [x,y,.2+side*.19]
    })
    stroke(rail,side<0?wood:0xc08d61,points,.028)
    for(let j=0;j<5;j++){
      const u=(j+.5)/5,x=-1.17+2.34*u,y=1.11+.34*Math.sin(PI*u)+.08
      link(rail,0xb8805e,[x,y,.2+side*.19],[x,y+.17,.2+side*.19],.017,.014,5)
    }
    rails.push(rail)
  }
  const arch=group(bridge)
  for(const side of [-1,1]){
    const pts=[]
    for(let j=0;j<9;j++){
      const a=PI*j/8,x=-1.1+2.2*j/8,y=.8+.44*Math.sin(a)
      pts.push([x,y,.19+side*.19])
    }
    stroke(arch,side<0?0x6c4550:0x92675a,pts,.033)
  }
  const boat=paperBoat(bridge);boat.position.set(.04,.91,-.08)
  return {bridge,deck,planks,rails,arch,piers,boat}
}

function waterChannel(parent){
  const g=group(parent),positions=[],faces=[]
  const steps=28
  for(let j=0;j<=steps;j++){
    const u=j/steps,z=-1.16+2.32*u,x=.035+.065*Math.sin(z*1.8)
    positions.push(x-.34,.655,z,x+.34,.655,z)
    if(j<steps){const a=2*j;faces.push(a,a+2,a+1,a+1,a+2,a+3)}
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(faces);geometry.computeVertexNormals()
  const river=shape(g,geometry,0x268e8a);river.material.side=T.DoubleSide
  const banks=[]
  for(const side of [-1,1]){
    const points=Array.from({length:13},(_,j)=>{
      const z=-1.12+j*2.24/12,x=.035+.065*Math.sin(z*1.8)+side*.34
      return [x,.66,z]
    })
    banks.push(stroke(g,side<0?0xe3c08a:0x8ec6aa,points,.014))
  }
  for(let j=0;j<6;j++){
    const z=-.84+j*.34,x=.035+.065*Math.sin(z*1.8)
    stroke(g,j%2?0x82d3b2:0x45aaa0,[[x-.11,.662,z],[x-.015,.667,z+.035],[x+.12,.662,z+.08]],.012)
  }
  fix(g)
  return g
}

function plotter(parent){
  const frame=group(parent)
  for(const x of [-2.75,2.75]){
    // Broad feet and twin posts visibly anchor the plotting rail to the table.
    box(frame,0x855648,x,.73,.78,.36,.095,.3)
    box(frame,0xdda15d,x,.79,.78,.23,.04,.21)
    link(frame,0x70454a,[x,.82,.78],[x,2.415,.78],.045,.036,7)
    link(frame,0xd1945d,[x-.035,.88,.83],[x-.035,2.345,.83],.012,.012,5)
    for(const y of [.9,2.305])box(frame,0xb8794d,x,y,.78,.22,.055,.23)
  }
  for(const z of [.62,.94])link(frame,0x6c4547,[-2.75,2.415,z],[2.75,2.415,z],.035,.035,7)
  link(frame,0xe0a65d,[-2.55,2.465,.78],[2.55,2.465,.78],.013,.013,6)
  box(frame,0x87564a,0,2.345,.78,5.5,.09,.44)
  fix(frame)

  const carriage=group(parent)
  box(carriage,0x9d5542,0,0,0,.46,.2,.42)
  box(carriage,0xe3aa60,0,.105,.02,.34,.035,.34)
  for(const side of [-1,1]){
    ring(carriage,0x633f43,side*.17,.13,side*.13,.073,.021,14)
    stone(carriage,0xf1c77f,side*.17,.13,side*.13,.031,.031,.025)
  }
  const stylus=pencil(carriage)
  stylus.position.set(0,-1.471,.02);stylus.scale.set(1,1.73,1)
  return {frame,carriage,stylus}
}

function routeInk(parent){
  const ink=group(parent),segments=[],steps=34
  const point=u=>{
    const x=-1.52+3.34*u,z=.82-.11*Math.sin(PI*u)+.02*Math.sin(2*PI*u)
    return [x,.754,z]
  }
  for(let j=0;j<steps;j++){
    const a=point(j/steps),b=point((j+1)/steps)
    const piece=link(ink,j%4===1?0xf04a3c:0xd83c37,a,b,.029,.029,6)
    piece.material.transparent=true;piece.material.opacity=.18;piece.material.depthWrite=false
    piece.visible=false;segments.push(piece)
  }
  const tip=group(ink)
  tri(tip,0xf04a3c,-.16,0,-.14,-.16,0,.14,.18,0,0)
  tri(tip,0xd83c37,-.12,0,-.105,-.12,0,.105,.13,0,0)
  tip.visible=false
  return {ink,segments,tip,point}
}

function scent(root){
  const g=group(root),paths=[]
  for(let j=0;j<3;j++){
    const x=1.86+j*.09,z=.34+j*.09
    const path=stroke(g,j===1?0xeac98f:0xc78e6b,[[x,.85,z],[x+.12,1.05,z-.04],[x-.06,1.26,z-.1],[x+.15,1.47,z-.17]],.014)
    path.material.transparent=true;path.material.depthWrite=false;path.material.opacity=0
    paths.push(path)
  }
  return {g,paths}
}

function pencil(parent){
  const g=group(parent)
  // The graphite point meets the map; the faceted pencil rises into the carriage.
  link(g,0x493544,[0,0,0],[-.012,.14,0],.006,.028,5)
  link(g,0xe5c38f,[-.012,.14,0],[.025,.24,0],.028,.044,6)
  link(g,0x6d3b32,[.025,.24,0],[.1,.86,0],.044,.057,7)
  link(g,0xf0c06e,[.023,.29,.031],[.098,.78,.031],.007,.007,5)
  box(g,0xb94b3e,.064,.84,0,.085,.08,.081)
  return g
}

function bench(root,secret){
  const seat=group(root,1.05,.78,.72)
  const width=secret ? .42 : .78
  box(seat,secret?0x9a553e:0x83534a,0,secret ? .41 : .43,0,width,.075,.24)
  if(!secret)box(seat,0xa9684e,0,.71,-.08,.72,.42,.055)
  for(const x of [-width*.38,width*.38]){
    link(seat,wood,[x,.08,-.07],[x,.41,-.07],.024,.02,5)
    link(seat,wood,[x,.08,.07],[x,.41,.07],.024,.02,5)
  }
  box(seat,honey,0,secret ? .45 : .49,.11,width*.52,.025,.02)
  seat.visible=false
  return seat
}

export function build(root,{compact=false,first=1,secret=false,route=[],stamps}){
  const map=tabletop(root,route,stamps,first)
  waterChannel(root)
  const model=bridgePieces(root,compact),routeDraw=routeInk(root),aroma=scent(root)
  const seat=bench(root,secret),machine=plotter(root)
  const pathPoint=routeDraw.point
  return ({part,u=0,t=0,still=false,knock=null})=>{
    const p=still?1:clamp(u),bridgePart=part==='bridge',benchPart=part==='bench'
    const bridgeProgress=bridgePart?smooth(p):benchPart?1:0
    model.bridge.visible=bridgeProgress>.001
    for(let j=0;j<model.planks.length;j++){
      const phase=clamp((bridgeProgress-j*.045)/.58)
      model.planks[j].visible=phase>.02
      model.planks[j].rotation.z=(j%2?1:-1)*.82*(1-smooth(phase))
    }
    model.rails.forEach(rail=>rail.visible=bridgeProgress>.63)
    model.arch.visible=bridgeProgress>.19
    model.piers.forEach(pier=>pier.visible=bridgeProgress>.05)
    const draw=benchPart?smooth(p):0
    for(let j=0;j<routeDraw.segments.length;j++){
      const piece=routeDraw.segments[j]
      piece.visible=benchPart
      piece.material.opacity=j/routeDraw.segments.length<draw?1:.18
    }
    routeDraw.tip.visible=benchPart
    if(benchPart){
      const [x,y,z]=pathPoint(smooth(p)*.99)
      machine.carriage.position.set(x,2.225,z-.02)
      machine.carriage.rotation.z=-.035+.035*sin(still?0:t*.6)
    const [tx,ty,tz]=pathPoint(.99)
    routeDraw.tip.position.set(tx,ty,tz)
    }else{
      const u=bridgePart?p:0,[x,y,z]=pathPoint(u*.55)
      machine.carriage.position.set(x,2.225,z-.02)
      machine.carriage.rotation.z=-.03
    }
    const aromaAmount=benchPart?smooth((p-.17)/.44):0
    aroma.g.visible=aromaAmount>.01
    for(let j=0;j<aroma.paths.length;j++){
      const wave=still?0:.06*sin(t*1.23+j*.9)
      aroma.paths[j].material.opacity=aromaAmount*(.35+.12*sin((still?0:t)+j))
      aroma.paths[j].rotation.z=wave
    }
    const seatAmount=benchPart?smooth((p-.61)/.39):0
    seat.visible=seatAmount>.02
    seat.scale.setScalar(.72+.28*seatAmount)
    seat.rotation.y=secret ? .08*sin(still?0:t*.7) : 0
    model.boat.position.z=-.11+.08*sin(still?0:t*.6)
    model.boat.position.y=.91+.025*sin(still?0:t*1.4)
    map.ledger.rotation.z=still?0:.015*sin(t*.35)
  }
}
