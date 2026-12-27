import {T,group,shape,box,blob,disc,flat,ring,link,stroke,fix,PI,sin,cos} from '../craft.js'
import {sunday,velvet,daylight,curl,theatreX,theatreZ,shelfX,shelfZ,
  filmX,filmZ,filmW,filmH,printW,printH,portrait,contactPrint} from './3-paper.js'

const ink=0x322039,walnut=0x67313b,copper=0xd48242,cream=0xffdf96,enamel=0x107474

// A translucent-paper sunset sits behind the carved silhouettes. No canvas
// updates during play. All the changing shadows are separate physical pieces.
function printed(w,h,compact,draw){
  const paper=document.createElement('canvas')
  const resolution=compact?106:208
  paper.width=Math.round(w*resolution);paper.height=Math.round(h*resolution)
  const c=paper.getContext('2d')
  c.translate(paper.width/2,paper.height/2)
  c.scale(paper.width/w,-paper.height/h)
  draw(c)
  const map=new T.CanvasTexture(paper)
  map.colorSpace=T.SRGBColorSpace
  const glass=new T.MeshBasicMaterial({map,toneMapped:false})
  glass.addEventListener('dispose',()=>map.dispose())
  return glass
}
function paperWindow(root,compact){
  const glass=printed(2.12,1.68,compact,c=>{c.translate(0,-1.48);daylight(c)})
  shape(root,new T.PlaneGeometry(2.12,1.68),glass,0,1.48,.032)
  return glass
}

function cup(g,full,n){
  const color=full?enamel:ink
  disc(g,full?copper:ink,0,.017,0,.322,.038,.24,n)
  disc(g,color,0,.084,0,.199,.106,.124,n)
  disc(g,color,0,.217,0,.25,.166,.199,n)
  flat(g,full?cream:copper,0,.308,0,.243,.018,n)
  disc(g,walnut,0,.308,0,.228,.012,.228,n)
  ring(g,color,.242,.181,0,.102,.027,n)
  if(full){
    flat(g,cream,0,.245,0,.235,.009,n)
    for(let j=-1;j<=1;j++){
      blob(g,cream,.095*j,.153,.201-.019*j*j,.022,.058,.017).rotation.z=.63*j
    }
  }
}
function cabinet(root,compact){
  const body=group(root),n=compact?10:18
  box(body,walnut,0,1.248,-.12,2.22,2.268,.28)
  box(body,enamel,0,.331,.21,2.05,.482,.347)
  box(body,walnut,0,.56,.134,2.305,.155,.54)
  box(body,copper,0,.65,.14,2.47,.093,.634)
  box(body,ink,0,.707,.137,2.116,.033,.579)
  box(body,walnut,0,2.325,.122,2.391,.133,.563)
  box(body,copper,0,2.421,.135,2.485,.065,.64)
  // The clock becomes the theatre's movement. Each strike catches another
  // piece of brass in the apron, even when the original pickup is gone.
  const strikes=new T.InstancedMesh(new T.BoxGeometry(.132,.132,.026),
    new T.MeshBasicMaterial({color:0xfff49d,toneMapped:false}),6)
  root.add(strikes)
  const matrix=new T.Matrix4().makeRotationZ(PI/4)
  for(let j=0;j<6;j++){
    const x=(j<3?-1:1)*(.393+.232*(j<3?2-j:j-3))
    box(body,copper,x,.344,.399,.132,.132,.042).rotation.z=PI*.25
    strikes.setMatrixAt(j,matrix.setPosition(x,.344,.421))
  }
  strikes.computeBoundingSphere()
  const movement=group(root,0,.342,0),face=group(movement)
  for(const [r,z,col] of [[.256,.408,walnut],[.229,.431,copper],[.195,.452,cream]])
    disc(face,col,0,0,z,r,.029,r,n+6).rotation.x=PI/2
  for(let j=0;j<12;j++)box(face,walnut,.166*sin(j*PI/6),.166*cos(j*PI/6),.47,.017,.023,.014).rotation.z=-j*PI/6
  const minute=group(movement,0,0,.481),hour=group(movement,0,0,.496)
  box(minute,ink,0,.079,0,.026,.158,.017)
  box(hour,0xb23332,0,.06,0,.04,.12,.014)
  blob(face,ink,0,0,.509,.026,.026,.018)
  fix(face)
  for(let d=-1;d<=1;d+=2){
    // The left foot reaches a little farther down the curved street.
    const drop=d<0?.15:0
    box(body,walnut,d*.94,.039-drop*.5,.02,.213,.312+drop,.422)
    box(body,walnut,d*1.084,1.22,.109,.136,2.215,.585)
    box(body,copper,d*1.039,1.477,.407,.031,1.588,.026)
    blob(body,copper,1.079*d,2.511,.152,.051,.096,.052)
  }
  const crown=new T.Shape()
  crown.moveTo(-.762,2.441)
  crown.bezierCurveTo(-.231,2.49,-.28,2.727,0,2.727)
  crown.bezierCurveTo(.28,2.727,.231,2.49,.762,2.441)
  crown.closePath()
  shape(body,new T.ExtrudeGeometry(crown,{depth:.127,curveSegments:compact?4:9,bevelEnabled:false}),enamel,0,0,.196)
  for(let j=-2;j<=2;j++){
    blob(body,cream,j*.102,2.544-.011*j*j,.337,.027,.081,.017).rotation.z=-j*.605
  }
  const china=group(body,.48,.729,.205)
  china.scale.z=.591;cup(china,false,n)
  fix(body)
  return s=>{
    movement.visible=s.mount>0
    movement.scale.y=Math.max(.001,s.mount)
    minute.rotation.z=s.minute
    hour.rotation.z=s.hour
    strikes.count=s.chimes
  }
}
function drape(root,side,compact){
  const pivot=group(root,1.04*side,0,.354)
  const cloth=group(pivot),cut=new T.Shape()
  velvet(cut)
  shape(cloth,new T.ShapeGeometry(cut,compact?5:10),0xa33945,0,0,0)
  for(let j=0;j<3;j++){
    stroke(cloth,j===1?0x772f42:0xd34846,[
      [.128+j*.216,2.32,0],[.11+j*.143,1.8,.024],[.069+j*.04,1.24,.006],[.108+j*.109,.714,.021]
    ],.03)
  }
  link(cloth,copper,[0,1.18,.06],[.23,1.22,.06],.032)
  link(cloth,cream,[.17,1.19,.068],[.22,1.02,.07],.009)
  blob(cloth,copper,.22,.995,.071,.042,.068,.034)
  fix(cloth)
  return pivot
}
function kettle(root,compact){
  const pivot=group(root,0,0,.19),cut=group(pivot),n=compact?10:18
  const wall=[[0,-.262],[.193,-.262],[.296,-.177],[.349,-.059],[.352,.043],[.306,.164],[.22,.21],[0,.211]]
  shape(cut,new T.LatheGeometry(wall.map(([x,y])=>new T.Vector2(x,y)),n),ink,0,0,0)
  stroke(cut,ink,[[-.27,.107,0],[-.305,.374,0],[-.196,.545,0],[.064,.571,0],[.259,.442,0],[.261,.117,0]],.029)
  link(cut,ink,[.244,-.042,0],[.407,.012,0],.126,.076)
  link(cut,ink,[.391,.016,0],[.503,.136,0],.079,.046)
  link(cut,ink,[.486,.129,0],[.612,.19,0],.049,.032)
  disc(cut,walnut,0,-.266,0,.199,.027,.202,n)
  blob(cut,ink,0,.218,0,.25,.079,.25)
  blob(cut,ink,0,.314,0,.057,.052,.055)
  flat(cut,copper,0,.2,0,.224,.014,n)
  stroke(cut,copper,[[-.267,.091,.22],[-.292,.013,.207],[-.268,-.091,.213]],.013)
  fix(cut);cut.scale.z=.39
  return pivot
}

// Thin strips share one buffer. A quadratic arc follows the moving spout,
// while the two wisps rise at different heights from the surface of the tea.
function wisps(parent,room,compact){
  const steps=compact?8:14,lanes=room?2:3
  const positions=new T.BufferAttribute(new Float32Array(lanes*(steps+1)*6),3)
  const colors=[],indices=[]
  for(let lane=0;lane<lanes;lane++){
    const color=new T.Color(lane===2?0x983b31:room?0xfff4c9:0x86403b)
    for(let j=0;j<=steps;j++){
      const a=2*(lane*(steps+1)+j)
      const alpha=lane===2?1:(1-j/steps)*(room?.95:.83)
      colors.push(color.r,color.g,color.b,alpha,color.r,color.g,color.b,alpha)
      if(j<steps)indices.push(a,a+1,a+2,a+1,a+3,a+2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));geo.setIndex(indices)
  const vapor=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false})
  vapor.forceSinglePass=true
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,.65,0),.58)
  shape(parent,geo,vapor,0,0,0)
  return s=>{
    let a=0
    for(let lane=0;lane<lanes;lane++){
      for(let j=0;j<=steps;j++){
        const u=j/steps,v=1-u
        if(lane===2){
          const x=(s.tipX-.48)*v*v,y=(s.tipY-.729)*(1-u*u)-.08*v*u+.308*u*u
          const w=(.023-.011*u)*s.flow
          positions.setXYZ(a++,x-w,y,-.013);positions.setXYZ(a++,x+w,y,-.013)
        }else{
          const x=-.071+.135*lane+curl(u,s.time,lane)
          const y=.337+u*(lane?.485:.653),w=(.023-.009*u)*s.heat
          positions.setXYZ(a++,x-w,y,.036);positions.setXYZ(a++,x+w,y,.036)
        }
      }
    }
    positions.needsUpdate=true
  }
}

// The same cup, now glazed and full-sized, on a table under the actual
// right-hand window. Leave the photograph and the centre of the room clear.
function sideTable(parent,compact){
  const base=group(parent)
  for(let d=-1;d<=1;d+=2){
    for(let k=-1;k<=1;k+=2)box(base,walnut,d*.47,.263,k*.278,.112,.717,.109)
    box(base,copper,d*.47,.115,0,.092,.083,.621)
  }
  box(base,walnut,0,.55,0,1.328,.146,.715)
  box(base,copper,0,.648,0,1.429,.067,.864)
  box(base,0xc1413c,0,.69,0,.55,.016,.899)
  box(base,0xc1413c,0,.489,.442,.551,.417,.02)
  for(const y of [.326,.371])box(base,cream,0,y,.458,.55,.021,.013)
  const china=group(base,0,.701,0)
  china.scale.setScalar(1.34)
  cup(china,true,compact?12:22)
  fix(base)
  const tabletop=group(parent,0,.701,0)
  tabletop.scale.setScalar(1.34)
  const spoon=group(tabletop,.044,.307,0),metal=group(spoon)
  link(metal,walnut,[0,-.038,0],[0,.421,0],.025,.017)
  link(metal,cream,[0,.01,.016],[0,.419,.016],.009)
  blob(metal,copper,0,.423,0,.058,.083,.022)
  blob(metal,cream,-.013,.437,.019,.025,.048,.005)
  fix(metal)
  // Tapered shafts from the two panes, split by the wooden window mullion.
  const coords=[],light=[]
  for(let d=-1;d<=1;d+=2){
    const a=-1.15+d*.225,b=d*.303
    coords.push(a-.189,2.83,-2.21,a+.189,2.83,-2.21,b-.261,.703,.166,b+.261,.703,.166)
    light.push(1,.65,.26,.12,1,.65,.26,.12,1,.75,.4,.85,1,.75,.4,.83)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(light,4))
  geo.setIndex([0,1,2,1,3,2,4,5,6,5,7,6])
  const shafts=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false})
  shafts.forceSinglePass=true
  shape(parent,geo,shafts,0,0,0)
  const steam=wisps(tabletop,true,compact)
  return s=>{
    spoon.rotation.z=-s.spoon
    shafts.opacity=.13+.24*s.open
    steam(s)
  }
}

// Hinge the mount up from the sill first. The colour then develops in the
// white paper, leaving a complete print in the kitchen on return visits.
function sundayPrint(parent,compact){
  const hinge=group(parent,0,.03,.02),frame=group(hinge)
  box(frame,walnut,0,.552,0,1.448,1.104,.077)
  box(frame,0xffeac1,0,.555,.046,1.391,1.044,.027)
  for(let d=-1;d<=1;d+=2)box(frame,copper,d*.662,1.04,.073,.067,.067,.018).rotation.z=PI*.25
  fix(frame)
  const emulsion=printed(printW,printH,compact,portrait)
  emulsion.transparent=true;emulsion.depthWrite=false
  shape(hinge,new T.PlaneGeometry(printW,printH),emulsion,0,.555,.063)
  return s=>{
    hinge.visible=s.print>0
    hinge.rotation.x=1.35*(1-s.print)
    emulsion.opacity=s.develop
  }
}

// A real curl rolls along the lower rail. Sample the exposed fraction of the
// negative, so the three frames retain their proportions as the strip opens.
function windowFilm(parent,compact){
  const rail=group(parent,0,.934,.19),clips=group(rail)
  for(let d=-1;d<=1;d+=2){
    link(clips,walnut,[d*1.44,.334,-.19],[d*1.343,.334,.01],.024)
    box(clips,copper,d*1.339,.367,.024,.068,.179,.055)
  }
  fix(clips)
  const n=compact?24:48
  const stock=printed(filmW,filmH,compact,contactPrint)
  stock.side=T.DoubleSide
  const geo=new T.PlaneGeometry(filmW,filmH,n,1)
  const pos=geo.attributes.position,uv=geo.attributes.uv
  pos.setUsage(T.DynamicDrawUsage);uv.setUsage(T.DynamicDrawUsage)
  geo.boundingSphere=new T.Sphere(new T.Vector3(),1.53)
  shape(rail,geo,stock,0,0,0)
  let previous=-1
  return s=>{
    const q=s.film
    rail.visible=q>0
    if(!rail.visible||previous===q)return
    previous=q
    const length=filmW*q,radius=Math.min(.114,length/PI,.86*(1-q))
    const flatLength=length-PI*radius
    for(let j=0;j<=n;j++){
      const d=j*length/n,turn=radius?Math.max(0,d-flatLength)/radius:0
      const x=Math.min(d,flatLength)+radius*sin(turn)-filmW*.5
      const bend=radius*(1-cos(turn)),fall=.058*sin(PI*d/filmW)
      pos.setXYZ(j,x,filmH*.5-fall,bend)
      pos.setXYZ(n+1+j,x,-filmH*.5-fall,bend)
      uv.setX(j,d/filmW);uv.setX(n+1+j,d/filmW)
    }
    pos.needsUpdate=uv.needsUpdate=true
  }
}

export function scene({place,compact}){
  const stage=group(place(theatreX,theatreZ))
  stage.rotation.y=-.15
  const clock=cabinet(stage,compact)
  const glow=paperWindow(stage,compact),left=drape(stage,-1,compact),right=drape(stage,1,compact)
  const pot=kettle(stage,compact),surface=group(stage,.48,.729,.205)
  const interior=sideTable(place(shelfX,shelfZ,true),compact)
  const print=sundayPrint(place(3.47,-3.715,true),compact)
  const film=windowFilm(place(filmX,filmZ),compact)
  const pose={},animate=wisps(surface,false,compact)
  return (r,t,cam,dt,still)=>{
    sunday(pose,r,t,still)
    if(r.zone==='inside'){interior(pose);print(pose);return}
    film(pose);clock(pose)
    left.scale.x=pose.curtain
    right.scale.x=-pose.curtain
    glow.color.setRGB(.76+.24*pose.open,.52+.48*pose.open,.55+.45*pose.open)
    pot.position.x=pose.kx;pot.position.y=pose.ky
    pot.rotation.z=pose.angle
    animate(pose)
  }
}
