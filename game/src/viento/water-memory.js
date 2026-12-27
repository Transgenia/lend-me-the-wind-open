import {T,V,group,shape,box,blob,stone,link,tri,halo,disc,ring,flat,stroke,arch,house,lantern,fiesta,fix,seeded,wood,honey,clay,ivory,dark,blue,jade,petal,leaf,gold,sun,ice,rose,sin,cos,PI,tau} from './craft.js'
import {remembered} from './memory-cutouts.js'
import {clamp} from './tide.js'

const limestone=0xd9b788,shadow=0x30243a,waterBlue=0x54d5d0,deepWater=0x147d86
const standard=(color,emissive=0x000000,intensity=0)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity:intensity,roughness:.62,metalness:.06,side:T.DoubleSide})
const litGlass=(color,opacity=.8)=>new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,toneMapped:false})

function clock(parent,x,y,z,r=.3,color=honey){
  const g=group(parent,x,y,z)
  const rim=disc(g,color,0,0,0,r,.045,r,28);rim.rotation.x=PI/2
  const face=disc(g,0xffe7b1,0,0,.025,r*.86,.023,r*.86,28);face.rotation.x=PI/2
  for(let j=0;j<12;j++){
    const a=j*tau/12
    box(g,wood,.72*r*sin(a),.72*r*cos(a),.045,.018,.045,.012).rotation.z=-a
  }
  link(g,wood,[0,.012,.062],[0,.62*r,.062],.012)
  link(g,wood,[0,.012,.064],[0,-.45*r,.064],.009)
  blob(g,clay,0,.012,.066,.026,.026,.018)
  return g
}
function windowFrame(parent,x,y,z,w,h,glowColor=0xffd18b){
  box(parent,wood,x,y,z,w+.1,h+.1,.09)
  const pane=box(parent,glowColor,x,y,z+.052,w,h,.025)
  box(parent,0x79484a,x,y,z+.071,.045,h,.02)
  box(parent,0x79484a,x,y,z+.073,w,.045,.02)
  const rail=box(parent,0xffd38d,x,y-h*.5-.035,z+.074,w+.13,.055,.045)
  return {pane,rail}
}
function channel(parent,x,z,length,width=.38){
  const g=group(parent,x,0,z)
  box(g,0x765142,0,.055,0,length,.11,width+.18)
  box(g,limestone,0,.13,0,length,.12,width+.08)
  const mat=standard(0x2a9d9f,0x0b4d58,.3)
  const surface=box(g,mat,0,.198,0,length-.12,.022,width-.06)
  for(const side of [-1,1]){
    box(g,0xf0c483,0,.217,side*(width*.5+.055),length-.08,.052,.065)
    for(let k=0;k<Math.floor(length/.55);k++)
      box(g,wood,-length*.5+.28+k*.55,.19,side*(width*.5+.105),.033,.056,.012)
  }
  return {g,surface}
}
function fountain(parent,x,z,scale=1,compact=false){
  const g=group(parent,x,0,z);g.scale.setScalar(scale)
  disc(g,0x79513f,0,.07,0,.45,.14,.42,compact?12:20)
  disc(g,limestone,0,.16,0,.42,.12,.42,compact?12:20)
  flat(g,honey,0,.235,0,.37,.026,compact?18:30)
  disc(g,0x246e78,0,.245,0,.322,.035,.322,compact?12:20)
  ring(g,0xe2b46e,0,.275,0,.323,.022,compact?16:28)
  for(let k=0;k<4;k++){
    const a=k*PI/2
    link(g,0x9e7650,[.30*cos(a),.19,.30*sin(a)],[.30*cos(a),.46,.30*sin(a)],.028)
  }
  const nozzle=disc(g,0xe5c58f,0,.38,0,.105,.22,.13,compact?10:16)
  ring(g,0xb37a51,0,.5,0,.115,.021,compact?14:22)
  const jet=shape(g,new T.CylinderGeometry(.014,.056,1,compact?7:12),litGlass(0x8ce5df,.65),0,.64,0)
  const crown=blob(g,litGlass(0xc1fff3,.82),0,1.17,0,.068,.11,.068)
  const lamp=new T.PointLight(0x74e7dc,.48,2.4,2);lamp.position.set(0,.8,0);g.add(lamp)
  return {g,jet,crown,lamp,nozzle}
}
function instancedGlints(parent,count,colors){
  const geo=new T.IcosahedronGeometry(1,0),mat=new T.MeshStandardMaterial({roughness:.35,metalness:.08})
  const mesh=new T.InstancedMesh(geo,mat,count);mesh.frustumCulled=false;parent.add(mesh)
  for(let i=0;i<count;i++)mesh.setColorAt(i,new T.Color(colors[i%colors.length]))
  const helper=new T.Object3D()
  return {mesh,helper}
}
function cisternSquare(parent,update,compact){
  const masonry=group(parent,0,.015,0)
  // A tall cut-stone arch frames the wheel and stands behind the play lane.
  arch(masonry,0,.12,-2.65,5.6,2.85,limestone)
  box(masonry,0x835a45,0,2.88,-2.65,5.72,.19,.46)
  box(masonry,0xf0cf90,0,2.99,-2.40,5.52,.055,.12)
  for(const x of [-2.2,-1.1,0,1.1,2.2]){
    const column=group(masonry,x,.1,-2.75)
    box(column,0x7d5947,0,.13,0,.23,.26,.38)
    box(column,0xead1a1,0,.29,0,.33,.08,.45)
  }
  // Three basins receive narrow streams into one cut-stone canal.
  const water=group(parent),fountains=[]
  channel(masonry,0,-1.38,5.15,.43)
  const sites=[[-2.82,.48,.08,.78],[0,-2.55,2.98,.56],[2.82,.48,.08,.78]]
  for(const [x,z,y,scale] of sites){
    const f=fountain(masonry,x,z,scale,compact)
    f.g.position.y=y;fountains.push(f)
  }
  fix(masonry)
  const falls=[]
  for(const side of [-1,1]){
    const material=litGlass(0x7fe8e0,.12)
    const sheet=shape(water,new T.PlaneGeometry(.26,2.62),material,side*2.83,1.5,-1.38)
    sheet.rotation.z=side*.025
    stroke(water,0xa6f2e4,[[side*2.94,2.82,-1.34],[side*2.94,1.95,-1.33],[side*2.94,1.08,-1.32],[side*2.94,.22,-1.31]],compact?.014:.022)
    const glow=new T.PointLight(0x71d7d4,.22,2.6,2);glow.position.set(side*2.83,2.45,-1.16);water.add(glow)
    falls.push({material,glow})
  }
  const count=compact?28:64,glints=instancedGlints(parent,count,[0x8af2e4,0xffdf9a,0xb3fff2])
  const drops=[]
  for(let j=0;j<(compact?15:36);j++)drops.push({source:j%3,phase:(j*0.61803398875)%1,spread:(j%5-2)*.026})
  update.push((s,t)=>{
    const surge=s.done?1:clamp((s.wheel||0)*1.65+(s.hit||0)*.28)
    fountains.forEach((f,j)=>{
      const flow=.12+.9*surge+.05*sin(t*1.8+j)
      f.jet.scale.y=flow;f.jet.position.y=.35+flow*.5
      f.crown.position.y=.35+flow+.02*sin(t*3+j)
      const crownScale=.72+.32*surge
      f.crown.scale.set(.068*crownScale,.11*crownScale,.068*crownScale)
      f.lamp.intensity=.34+1.9*surge+.16*sin(t*2+j)
    })
    for(let n=0;n<glints.mesh.count;n++){
      const x=((n%16)/15-.5)*4.7,z=-1.38+((n/16)|0)*.105,y=.217+.01*sin(t*2+n)
      glints.helper.position.set(x,y,z);glints.helper.scale.set(.016,.012,.035)
      glints.helper.rotation.set(0,.22*sin(t+n),0);glints.helper.updateMatrix()
      glints.mesh.setMatrixAt(n,glints.helper.matrix)
    }
    glints.mesh.instanceMatrix.needsUpdate=true
    falls.forEach(({material,glow},j)=>{
      material.opacity=.07+.36*surge+.04*sin(t*2+j)
      glow.intensity=.18+1.3*surge+.12*sin(t*1.8+j)
    })
    drops.forEach((d,j)=>{
      const f=fountains[d.source],u=(d.phase+t*(.44+.12*surge))%1
      const x=f.g.position.x+d.spread+.035*sin(t*3+j),z=f.g.position.z+.18*u
      glints.helper.position.set(x,f.g.position.y+f.g.scale.x*(.42+1.08*u),z);glints.helper.scale.setScalar(.018+.012*surge)
      glints.helper.rotation.set(t*1.1,0,t*1.7+j);glints.helper.updateMatrix()
      // The second half of the instanced pool carries flying droplets.
      const id=(j%Math.max(1,glints.mesh.count-16))+16
      if(id<glints.mesh.count)glints.mesh.setMatrixAt(id,glints.helper.matrix)
    })
    glints.mesh.instanceMatrix.needsUpdate=true
  })
}
function memorySilhouette(parent,x,y,z,scale,color){
  const root=group(parent,x,y,z);root.name='RecorteMemoria';root.scale.setScalar(scale)
  const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,depthTest:false,toneMapped:false})
  const make=(geo,x=0,y=0,z=.008,sx=1,sy=1,sz=1)=>{
    const mesh=shape(root,geo,mat,x,y,z,sx,sy,sz);mesh.renderOrder=20;return mesh
  }
  const figure=new T.Shape()
  figure.moveTo(-.17,-.48);figure.lineTo(-.13,-.19);figure.quadraticCurveTo(-.21,-.06,-.1,.02)
  figure.quadraticCurveTo(-.16,.26,0,.29);figure.quadraticCurveTo(.16,.26,.1,.02)
  figure.quadraticCurveTo(.21,-.06,.13,-.19);figure.lineTo(.17,-.48)
  figure.lineTo(.035,-.52);figure.lineTo(-.17,-.48);figure.closePath()
  make(new T.ShapeGeometry(figure),0,0,0)
  const cup=new T.Shape();cup.moveTo(.18,-.39);cup.lineTo(.23,-.39);cup.lineTo(.22,-.30);cup.lineTo(.19,-.30);cup.closePath()
  make(new T.ShapeGeometry(cup),0,0,.006)
  return {root,mat}
}
function memorySquare(parent,update,compact){
  const kitchen=group(parent,0,.02,-3.28)
  box(kitchen,0x76504b,0,1.45,0,5.35,2.95,.22)
  box(kitchen,0xe4bd83,0,.12,.15,5.48,.22,.58)
  for(const x of [-1.9,0,1.9]){
    arch(kitchen,x,.23,.14,1.38,2.12,0xc9855c)
    box(kitchen,0x63414a,x,.99,.275,1.04,1.3,.06)
    const pane=box(kitchen,0x564259,x,.99,.315,.86,1.1,.025)
    pane.material=standard(0x635569,0x442e3c,.18)
    box(kitchen,0xe5bb7f,x,.99,.341,.047,1.13,.018)
    box(kitchen,0xe5bb7f,x,.99,.343,.89,.045,.018)
    box(kitchen,0xbb7654,x,2.0,.25,1.12,.12,.3)
  }
  clock(kitchen,0,2.24,.34,.37,0xd9aa62)
  // A stove, a bread board and the little kitchen clock set the remembered room.
  box(kitchen,0x563747,-2.23,.58,.37,.96,.95,.68)
  box(kitchen,0xc7724c,-2.23,1.08,.4,1.05,.13,.72)
  box(kitchen,0x311f32,-2.23,.65,.73,.48,.4,.035)
  for(let j=0;j<3;j++)blob(kitchen,[0xeaa969,0xe8c586,0xd97b48][j],-1.65+j*.25,.97,.32,.08,.045,.03)
  box(kitchen,0x6f493e,1.96,.44,.49,1.02,.57,.48)
  box(kitchen,0xe2be8b,1.96,.75,.5,1.15,.08,.59)
  for(const x of [-1.32,1.35])lantern(kitchen,x,.16,.4,.74)
  fix(kitchen)
  // Side homes and clocks remain visible around the large shadow screen.
  const wings=group(parent)
  for(const side of [-1,1]){
    const x=side*3.08
    house(wings,x,.04,-.08,.88,1.73,side<0?0xc9855d:0xd49a63,side*.05)
    box(wings,0x7b4d40,x,.82,.34,1.04,.11,.38)
    for(let k=-2;k<=2;k++)box(wings,0xc9976c,x+k*.18,.99,.37,.035,.3,.034)
    clock(wings,x,1.88,.42,.23,0xe1bb7d)
    for(const dx of [-.35,.35]){
      const potGroup=group(wings,x+dx,.05,.44)
      disc(potGroup,0xa85543,0,.17,0,.12,.31,.083,10)
      for(let q=0;q<5;q++)stone(potGroup,q%2?jade:leaf,.1*cos(q*1.2),.4+.08*sin(q*2.1),.07*sin(q*1.2),.06,.15,.04)
    }
  }
  fix(wings)
  const paneMaterial=litGlass(0xf6d39c,0)
  paneMaterial.depthTest=false
  const panes=[-3.3,3.3].map(x=>{
    const mesh=box(parent,paneMaterial,x,1.08,.43,.25,.43,.012);mesh.renderOrder=10;return mesh
  })
  const silhouettes=[
    memorySilhouette(parent,-3.3,1.08,.46,.78,0x674754),
    memorySilhouette(parent,3.3,1.08,.461,.75,0x674754),
  ]
  const tableInk=new T.MeshBasicMaterial({color:0x34283b,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,depthTest:false,toneMapped:false})
  const table=box(parent,tableInk,0,1.36,.18,2.7,.075,.018);table.name='MemoryTable';table.renderOrder=18
  const chairs=[]
  for(const x of [-1.16,1.16]){
    const back=box(parent,tableInk,x,1.62,.18,.075,.43,.02);back.renderOrder=18
    const seat=box(parent,tableInk,x,1.39,.18,.33,.055,.02);seat.renderOrder=18
    chairs.push(back,seat)
  }
  const clockGlow=halo(parent,0xffbf6f,1.2,0,3.26,-.04,.04)
  const lamps=[-2.15,2.15].map(x=>{const l=new T.PointLight(0xffbe76,.12,1.8,2);l.position.set(x,2.1,.28);parent.add(l);return l})
  update.push((s,t)=>{
    const story=s.done||s.phase>=3?1:clamp((s.hit||0)*.36)
    panes.forEach((p,j)=>{p.material.opacity=.03+.04*(.5+.5*sin(t*.6+j))+.28*story})
    silhouettes.forEach(({root,mat},j)=>{
      mat.opacity=.16+.64*story
      root.position.y=1.08+.06*story+.02*sin(t*1.4+j)
      root.rotation.z=.07*sin(t*.83+j)*story
    })
    tableInk.opacity=(s.shot?.15:.54)*story
    lamps.forEach((l,j)=>l.intensity=.14+.45*story+.06*sin(t*1.7+j))
    clockGlow.material.opacity=.08+.37*story+.05*sin(t*2)
  })
}
function projection(parent,i,update){
  const plate=document.createElement('canvas')
  plate.width=600;plate.height=464
  const pen=plate.getContext('2d')
  const tex=new T.CanvasTexture(plate)
  tex.colorSpace=T.SRGBColorSpace
  tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false})
  mat.addEventListener('dispose',()=>tex.dispose())
  const water=i===2
  const card=shape(parent,new T.PlaneGeometry(water?1.186:1.505,water?.488:1.296),mat,0,water?.445:.735,water?1.087:.184)
  card.visible=false;card.name=water?'ReflejoDeLasSeis':'DosSombras'
  let last=-1
  update.push(s=>{
     card.visible=!!s.done&&s.shot>0
     if(!card.visible)return
     const tick=Math.round(s.shot*150)
     if(last===tick)return
     last=tick
     pen.setTransform(4,0,0,4,300,232)
     pen.clearRect(-75,-58,150,116)
     remembered(pen,i,tick/150)
     tex.needsUpdate=true
  })
}
export function waterMemorySquare(parent,i,update,compact=false){
  if(i===2)cisternSquare(parent,update,compact)
  else if(i===3)memorySquare(parent,update,compact)
  if(i===2||i===3)projection(parent,i,update)
}

function streetHouse(parent,x,z,kind,compact){
  const p=group(parent,x,0,z)
  const widths=kind==='memory'?1.45:1.32,height=kind==='memory'?1.85:1.66
  box(p,kind==='memory'?0xc27d58:0x9c6952,0,height*.5,0,widths,height,.36)
  box(p,0x6b4142,0,height+.1,-.01,widths+.12,.18,.5)
  for(const side of [-1,1]){
    box(p,wood,side*widths*.5,.75,.202,.073,1.38,.075)
    windowFrame(p,side*.31,.91,.22,.44,.62,kind==='memory'?0xffd899:0x72bec2)
    box(p,0xc99769,side*.31,.58,.292,.58,.095,.18)
    for(let j=0;j<3;j++)stone(p,kind==='memory'?0xe9ad69:0x85d1c0,side*.31+(j-1)*.135,.635,.35,.055,.046,.03)
  }
  if(kind==='memory'){
    const balcony=group(p,0,1.36,.29)
    box(balcony,0x7c4b40,0,0,0,1.38,.1,.28)
    for(let j=-3;j<=3;j++)box(balcony,jade,j*.18,.17,.07,.026,.31,.027)
    box(balcony,wood,0,.34,.07,1.45,.055,.045)
    clock(p,0,1.98,.24,.24,0xe2ba7b)
  }else{
    // Wall spouts and small basins repeat the public works of the main square.
    ring(p,0xe5bf83,0,.82,.24,.14,.027,18)
    disc(p,0x27898c,0,.77,.24,.11,.03,.1,14)
    link(p,0xc59868,[0,1.22,.2],[0,.92,.25],.04)
  }
  fix(p);return p
}
function streetWater(parent,i,point,compact){
  const hub=point(parent,i,0,-1.86),stonework=group(hub)
  // A high gate frames the street while its broad center stays open to the player.
  for(const side of [-1,1]){
    const x=side*2.12
    arch(stonework,x,.05,-.12,1.48,2.32,limestone)
    box(stonework,0x7c5847,x,.17,.07,1.18,.22,.64)
    box(stonework,0x236f7d,x,.30,.08,.9,.04,.44)
  }
  arch(stonework,0,.05,-.14,3.15,2.85,0xd8b584)
  box(stonework,0x805a48,0,2.82,-.14,4.96,.23,.5)
  box(stonework,0xe1c18b,0,2.95,.12,4.76,.055,.12)
  for(let j=-2;j<=2;j++)box(stonework,0xf0cf92,j*.98,2.99,.18,.055,.08,.1)
  fix(stonework)
  const channelWater=box(hub,standard(0x2f9da3,0x0a5664,.28),0,.32,.1,4.45,.026,.34)
  const spray=[]
  for(const x of [-2.32,2.32]){
    const fountainBase=fountain(hub,x,-.95,.56,compact)
    spray.push(fountainBase)
  }
  const jets=[]
  for(const x of [-2.12,2.12]){
    const jet=shape(hub,new T.CylinderGeometry(.012,.041,.7,compact?6:9),litGlass(0x8ce5df,.56),x,1.18,.1)
    const light=new T.PointLight(0x7ee7e1,.32,1.8,2);light.position.set(x,1.15,.22);hub.add(light)
    jets.push({jet,light,x})
  }
  return (r,t)=>{
    const wet=!!(r.found&1)
    for(const v of spray){v.jet.visible=v.crown.visible=v.lamp.visible=wet}
    for(const v of jets)v.jet.visible=v.light.visible=wet
    channelWater.visible=wet
    if(!wet)return
    const flow=.46+.18*sin(t*.57+r.x*.11)
    channelWater.material.emissiveIntensity=.14+.28*flow
    spray.forEach(({jet,crown,lamp},j)=>{
      const amp=.36+.23*flow
      jet.scale.y=amp;jet.position.y=.35+amp*.5+.03*sin(t*2+j)
      crown.position.y=.35+amp+.02*sin(t*1.8+j);lamp.intensity=.24+.45*flow
    })
    jets.forEach(({jet,light},j)=>{jet.scale.y=.28+.34*flow;jet.position.y=.78+jet.scale.y*.5+.035*sin(t*2+j);light.intensity=.22+.55*flow})
  }
}
function memoryStreet(parent,i,point,compact){
  const facade=group(parent)
  for(const x of [-2.72,2.72]){
    const p=point(facade,i,x,-1.48)
    streetHouse(p,0,0,'memory',compact)
  }
  const gate=point(facade,i,0,-1.82)
  arch(gate,0,.04,0,3.45,3.2,0xd8b584)
  for(const x of [-1.55,1.55]){
    box(gate,0x794e45,x,.15,.08,.34,.3,.48)
    box(gate,0xe0c08c,x,.34,.12,.52,.11,.6)
  }
  clock(gate,0,2.9,.18,.62,0xe5bd7e)
  box(gate,0x7e5243,0,3.6,.03,2.2,.2,.47)
  fix(facade)
  const windows=[]
  for(let j=0;j<2;j++){
    const x=j===0?-2.72:2.72,p=point(parent,i,x,-1.48)
    const material=litGlass(0xffd08e,.06)
    const pane=shape(p,new T.PlaneGeometry(.52,.83),material,0,1.02,.37)
    const shadowMat=litGlass(0x30243a,0)
    const silhouette=shape(p,new T.CapsuleGeometry(.19,.74,4,8),shadowMat,j===0?-.32:.3,.99,.39)
    const head=blob(p,shadowMat,0,.56,.39,.13,.14,.08)
    const glow=halo(p,0xffc876,1.1,0,1.05,.46,.02)
    windows.push({material,shadowMat,silhouette,head,glow})
  }
  return (r,t)=>{
    const reveal=clamp((Number(r.found)||0)/7 + .1*sin(t*.4))
    windows.forEach(({material,shadowMat,silhouette,head,glow},j)=>{
      material.opacity=.025+.09*(.5+.5*sin(t*.53+j))
      shadowMat.opacity=.04+.28*reveal
      silhouette.position.x=(j===1?-.32:.3)+.08*reveal*sin(t*.65+j)
      head.position.y=.56+.04*reveal*sin(t*1.1+j)
      glow.material.opacity=.025+.16*reveal
    })
  }
}
function insideCistern(parent,i,point,compact){
  const back=point(parent,i,0,-3.36,true),g=group(back),water=group(back)
  box(g,0x785046,0,1.28,0,4.6,2.65,.16)
  box(g,0xf0c88a,0,2.55,.12,4.8,.16,.34)
  for(let j=-2;j<=2;j++){
    const x=j*.88
    arch(g,x,.12,.1,.78,1.84,0xd4ad7e)
    box(g,0x4b3a49,x,.88,.19,.56,1.32,.035)
    box(g,0x1a7180,x,.91,.22,.45,1.05,.025)
  }
  const tanks=[]
  for(let j=-1;j<=1;j++){
    const x=j*1.3
    disc(g,0x765044,x,.14,.48,.42,.28,.38,compact?12:18)
    ring(g,0xe8c787,x,.3,.48,.39,.035,compact?14:24)
    const surface=box(water,standard(0x3aaeb2,0x0a5967,.38),x,.52,.48,.52,.018,.36)
    const top=ring(water,0xa5f5e7,x,.545,.48,.28,.013,compact?14:24)
    tanks.push({water:surface,top,x})
  }
  for(let j=-2;j<=2;j++)lantern(g,j*.93,.36,-.15,.66)
  fix(g)
  return (r,t)=>{
    const level=.42+.13*sin(t*.7)+(Number(r.found)? .12:0)
    tanks.forEach(({water,top,x},j)=>{water.position.y=level+.09*sin(t*1.2+j);top.position.y=water.position.y+.016})
  }
}
function insideKitchen(parent,i,point,compact){
  const back=point(parent,i,0,-3.4,true),kitchen=group(back)
  box(kitchen,0x7e5146,0,1.32,0,4.75,2.68,.16)
  box(kitchen,0xf0c58a,0,2.61,.1,4.9,.16,.35)
  // A broad oven and low cabinets leave the room center clear for the player.
  box(kitchen,0x71473d,-1.45,.76,.28,1.1,1.35,.58)
  box(kitchen,0x492e38,-1.45,.65,.59,.55,.58,.034)
  ring(kitchen,0xe4bc7d,-1.45,.66,.63,.28,.025,compact?14:24)
  box(kitchen,0x98634b,1.32,.48,.24,1.22,.76,.48)
  box(kitchen,0xe4bb80,1.32,.88,.28,1.32,.1,.6)
  clock(kitchen,0,2.22,.22,.39,0xe6c78f)
  for(const x of [-.75,.75]){
    box(kitchen,0x6b4342,x,1.82,.13,.11,1.32,.1)
    windowFrame(kitchen,x,1.85,.2,.68,1.06,x<0?0xffd497:0x9ac9c4)
  }
  for(let j=0;j<3;j++){
    const cup=group(kitchen,.6+j*.28,1.0,.36)
    disc(cup,j===1?0x3d7778:0xf0d29b,0,0,0,.08,.13,.065,compact?8:12)
    ring(cup,0x91654e,0,.068,0,.073,.009,compact?10:16)
  }
  for(const x of [-2,2])lantern(kitchen,x,.14,.35,.75)
  fix(kitchen)
  const memoryShape=group(back,0,1.55,.4)
  const moving=shape(memoryShape,new T.SphereGeometry(.16,12,8),litGlass(0x34283b,0),-.48,.07,0,.8,1.2,.08)
  const fadingClock=clock(memoryShape,.46,.04,.02,.28,0x33243b)
  fadingClock.traverse(o=>{if(o.material?.isMeshStandardMaterial){o.material=litGlass(0x33243b,0)}})
  return (r,t)=>{
    const show=clamp((Number(r.found)||0)/7 + .05*sin(t*.7))
    moving.material.opacity=.07+.25*show
    memoryShape.position.x=.08*show*sin(t*.64)
    memoryShape.position.y=1.55+.05*show*sin(t*1.1)
  }
}
export function waterMemoryWalk(globe,hall,i,point,animate,inside,compact=false){
  if(i===2){animate.push(streetWater(globe,i,point,compact));inside.push(insideCistern(hall,i,point,compact))}
  else if(i===3){animate.push(memoryStreet(globe,i,point,compact));inside.push(insideKitchen(hall,i,point,compact))}
}
