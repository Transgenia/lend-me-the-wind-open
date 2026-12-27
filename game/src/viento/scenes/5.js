import {T,group,box,disc,ring,flat,shape,tri,halo,fix,sun,gold,sin,cos,PI,link,stroke} from '../craft.js'
import {R,wrap,floor} from '../roam.js'
import {lampX,lampZ,cupX,cupZ,hills,layers,skyStops,gleams,lightAt,actionAge,passage,course,drift,
  stoolX,stoolZ,seatX,seatZ,boatX,boatZ,mapX,mapZ,ease,slide,rayPower,mapTurn} from './5-paper.js'

const ink=0x35263b,blue=0x14455a,petrol=0x296679,copper=0xb45134,brass=0xecac51

// One sheet of coloured paper, with enough space between the cuts for the sun
// to slip behind the hills. The sky stays warm even on the dark side of the globe.
function valley(root){
  const xyz=[],rgb=[],faces=[]
  function panel(x0,y0,x1,y1,x2,y2,x3,y3,z,tint,upper=tint){
    const k=xyz.length/3
    xyz.push(x0,y0,z,x1,y1,z,x2,y2,z,x3,y3,z)
    faces.push(k,k+1,k+2,k,k+2,k+3)
    const low=new T.Color(tint),high=new T.Color(upper)
    rgb.push(...low.toArray(),...low.toArray(),...high.toArray(),...high.toArray())
  }
  for(let i=1;i<skyStops.length;i++){
    const [a,c]=skyStops[i-1],[b,d]=skyStops[i]
    panel(-.63,a,.63,a,.63,b,-.63,b,.064,c,d)
  }
  panel(-.61,1.366,-.254,1.366,-.353,1.393,-.553,1.383,.073,0xffac70)
  panel(.156,1.668,.562,1.668,.457,1.691,.239,1.686,.073,0xffb372)
  for(let n=0;n<hills.length;n++){
    const cut=hills[n]
    for(let j=2;j<cut.length;j+=2){
      const a=cut[j-2],b=cut[j]
      panel(a,.55,b,.55,b,cut[j+1],a,cut[j-1],.132+n*.031,layers[n])
    }
  }
  panel(.31,.778,.51,.778,.51,.949,.31,.949,.198,layers[2])
  panel(.271,.948,.54,.948,.423,1.04,.401,1.04,.198,layers[2])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(faces)
  shape(root,geo,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}),0,0,0)
}

function shutter(root,side){
  const hinge=group(root,side*.628,0,.239)
  const frame=group(hinge,-side*.311,1.222,0)
  box(frame,ink,0,0,0,.62,1.39,.051)
  box(frame,blue,0,0,0,.579,1.331,.073)
  box(frame,petrol,0,0,0,.458,1.151,.082)
  box(frame,brass,-side*.233,0,0,.023,1.165,.087)
  for(let j=-1;j<=1;j++){
    // The copper cuts on the outsides give way to gilded leaves on the insides.
    const y=-.106+.259*j
    for(const face of [-1,1]){
      const z=.043*face
      tri(frame,face>0?copper:brass,side*.217,y-.045,z,-side*.193,y+j*.108,z,side*.217,y+.045,z)
    }
  }
  box(frame,copper,side*.311,0,0,.069,1.408,.089)
  for(const d of [-1,1])disc(frame,brass,side*.311,d*.534,0,.052,.177,.052,7)
  fix(frame)
  return hinge
}

function cabinet(root,compact){
  const shell=group(root)
  function cap(c,y,height,top,base){
    const tin=disc(shell,c,0,y,-.036,top*Math.SQRT2,height,base*Math.SQRT2,4)
    // Square up the four facets before flattening the roof front to back.
    tin.geometry.rotateY(PI/4);tin.scale.z=.592
  }
  cap(ink,.039,.197,.584,.658)
  cap(copper,.138,.062,.646,.663)
  cap(blue,.305,.316,.465,.555)
  cap(brass,.37,.04,.527,.538)
  cap(ink,.477,.131,.74,.624)
  cap(brass,.54,.057,.745,.752)
  box(shell,ink,0,1.23,-.13,1.401,1.423,.349)
  for(const side of [-1,1]){
    box(shell,blue,.673*side,1.23,.098,.094,1.4,.246)
    box(shell,brass,.701*side,1.23,-.123,.023,1.201,.204)
    box(shell,petrol,.714*side,1.23,-.123,.017,1.079,.159)
  }
  cap(brass,1.946,.072,.796,.771)
  cap(blue,2.104,.274,.241,.822)
  cap(copper,2.255,.071,.284,.296)
  cap(brass,2.303,.034,.239,.252)
  shape(shell,new T.TorusGeometry(.19,.025,5,compact?9:16,PI),ink,0,2.31,-.027)
  fix(shell)
  valley(root)
  const left=shutter(root,-1),right=shutter(root,1)
  const sunset=shape(root,new T.CircleGeometry(.239,compact?18:34),sun,0,0,.096)
  const kitchen=box(root,gold,.385,.875,.203,.073,.089,.007)
  const warmth=halo(root,0xff922d,2.21,0,0,.229,.28)
  return (u,t)=>{
    left.rotation.y=-(.69+1.61*u);right.rotation.y=-left.rotation.y
    sunset.position.set(-.143+.251*u,1.56-.532*u,.096)
    warmth.position.set(sunset.position.x,sunset.position.y,.229)
    warmth.material.opacity=.19+u*(.41+.038*sin(t*1.41))
    const lit=T.MathUtils.smoothstep(u,.91,1)
    kitchen.visible=lit>.001;kitchen.scale.y=.089*lit
  }
}

// Short scraps of reflected sunset, bent to the same street as the walkers.
function reflection(globe){
  const points=[],indices=[],colours=[]
  for(let i=0;i<gleams.length;i++){
    const [offset,width]=gleams[i],k=points.length/3
    for(let j=0;j<=6;j++){
      const u=j/3-1,x=lampX+.046*i+u*width,a=x/R
      for(let s=-1;s<=1;s+=2){
        const z=lampZ+offset+.042*s*(1-.91*u*u)+.017*u,b=z/R,d=R+floor(5,x,z)+.049
        points.push(d*sin(a)*cos(b),d*cos(a)*cos(b),d*sin(b))
        colours.push(1,.51,.118,(1-.69*u*u)*(1-.102*i))
      }
      const l=k+2*j
      if(j<6)indices.push(l,l+1,l+2,l+2,l+1,l+3)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,4));geo.setIndex(indices)
  const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
  m.forceSinglePass=true
  return shape(globe,geo,m,0,0,0)
}

// The same evening falls across a seat on one side and a map on the other.
function shaft(parent,x,y,z,foot,tip,height){
  const geo=new T.BufferGeometry(),points=[],colours=[],faces=[]
  for(let i=-2;i<=2;i++){
    points.push(i*foot*.5,0,0,i*tip*.5,height,0)
    colours.push(1,.68,.22,.68*(1-i*i*.25),1,.33,.046,0)
    const j=2*(i+2)
    if(i<2)faces.push(j,j+2,j+1,j+1,j+2,j+3)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,4));geo.setIndex(faces)
  const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
  m.forceSinglePass=true
  return shape(parent,geo,m,x,y,z)
}

function firstRay(root){
  const seat=group(root),joinery=group(seat)
  for(const d of [-1,1]){
    for(const k of [-1,1]){
      link(joinery,ink,[d*.312,-.06,k*.167],[d*.256,.41,k*.134],.046,.059,5)
    }
    box(joinery,copper,0,.164,d*.152,.558,.052,.047)
    box(joinery,copper,d*.265,.318,0,.073,.114,.374)
  }
  box(joinery,copper,0,.422,0,.856,.103,.461)
  box(joinery,brass,0,.495,0,.874,.052,.473)
  // Two curls of orange peel stay on the seat where the light found them.
  shape(joinery,new T.TorusGeometry(.088,.029,5,13,PI*1.72),0xf46728,-.118,.585,-.041).rotation.x=-.37
  stroke(joinery,0xf68025,[[.079,.544,.002],[.162,.612,.043],[.264,.541,.076]],.027)
  fix(joinery)
  const ray=shaft(seat,-.035,.534,.028,.517,.262,2.38)
  const streak=box(seat,sun,.013,.525,0,.49,.006,.253)
  const glow=halo(seat,0xff9c36,2.089,-.061,.574,.115)
  return age=>{
    const u=slide(age),power=rayPower(age),x=seatX(u),z=seatZ(u)
    // Keep the feet on the curved tiles throughout the push.
    root.rotation.set(z/R,0,-x/R,'ZXY')
    root.position.set(0,R+floor(5,x,z),0).applyQuaternion(root.quaternion)
    seat.position.y=.4*(1-u)+.078*sin(PI*u);seat.rotation.y=.29*(1-u)-.09
    ray.rotation.z=.63-.314*u;ray.material.opacity=power
    streak.scale.x=.49*ease((age-.59)/.55);streak.visible=streak.scale.x>.001
    glow.material.opacity=.83*power
  }
}

function foldedMap(root){
  const base=group(root),page=group(root,0,.19,.186),fold=group(page)
  box(base,ink,0,.042,0,1.27,.21,.43)
  box(base,copper,0,.159,0,1.332,.082,.482)
  fix(base)
  box(fold,ink,0,.422,-.074,.093,.793,.094)
  for(let j=-1;j<=1;j++)box(fold,[0xf4cd87,0xdb9e58,0xffe4aa][j+1],j*.405,.44,0,.4,.871,.044)
  const ridge=hills[0]
  for(let j=2;j<ridge.length;j+=2){
    link(fold,0x76405b,[.907*ridge[j-2],.569+.877*(ridge[j-1]-1.12),.026],
      [.907*ridge[j],.569+.877*(ridge[j+1]-1.12),.026],.021,.021,5)
  }
  stroke(fold,blue,[[-.568,.325,.026],[-.315,.21,.026],[-.052,.267,.026],[.297,.275,.026],[.58,.402,.026]],.017)
  fix(fold)
  const square=box(page,sun,.293,.278,.061,.244,.244,.013)
  const ray=shaft(page,.293,.278,.083,.166,.653,1.78)
  const warmth=halo(page,0xff862e,2.638,.293,.278,.114)
  return age=>{
    const u=mapTurn(age),power=rayPower(age)
    page.rotation.x=-1.106+.635*u
    square.rotation.z=1.91*(1-u);square.scale.set(.244*u,.244*u,.013)
    square.visible=u>.001
    ray.rotation.z=1.31-1.93*u;ray.material.opacity=power
    warmth.material.opacity=u*(.527+.416*power)
  }
}

function rainCup(root,compact){
  const glaze=group(root),n=compact?16:28
  disc(glaze,ink,0,.037,0,.286,.178,.275,n)
  disc(glaze,brass,0,.101,0,.304,.071,.305,n)
  disc(glaze,blue,0,.238,0,.447,.217,.266,n)
  disc(glaze,brass,0,.363,0,.465,.042,.447,n)
  disc(glaze,blue,0,.564,0,.553,.372,.462,n)
  ring(glaze,blue,-.53,.48,0,.226,.05,n)
  flat(glaze,0xffe3a0,0,.749,0,.524,.041,n)
  fix(glaze)
  disc(root,0x277780,0,.745,0,.51,.016,.51,n)
  const light=shape(root,new T.CircleGeometry(1,n),gold,.207,.762,.075,.175,.235,1)
  light.rotation.x=-PI/2
  const glow=halo(root,0xff9a40,1.758,.175,.79,.058)
  const boat=group(root),folds=group(boat)
  for(const d of [-1,1]){
    const z=.098*d
    tri(folds,0xffefbf,-.334,.11,0,-.169,-.07,z,.334,.11,0)
    tri(folds,0xd8683c,-.169,-.07,z,.172,-.07,z,.334,.11,0)
    tri(folds,0xfff5d0,-.191,.036,z,.008,.25,0,.009,.002,z)
    tri(folds,0xecaf63,.009,.002,z,.008,.25,0,.185,.04,z)
  }
  fix(folds)
  const breath=group(root)
  const air=new T.MeshBasicMaterial({color:0xfff6ce,transparent:true,depthWrite:false})
  for(let i=0;i<2;i++){
    stroke(breath,air,[[boatX-cupX,1.027+.112*i,boatZ-cupZ],[.511,1.164+.131*i,.587],[.184,.896+.099*i,.044]],.011)
  }
  return (u,t,age)=>{
    boat.visible=age>=0
    breath.visible=age>0&&age<1.58
    if(breath.visible)air.opacity=.74*sin(PI*ease(age/1.58))
    if(boat.visible){
      const travel=passage(age),angle=course(age,t)
      boat.position.set(.196*cos(angle)*travel+(boatX-cupX)*(1-travel),
        .805+.012*sin(t*1.67)-.127*(1-travel)+.257*sin(PI*travel),
        .196*sin(angle)*travel+(boatZ-cupZ)*(1-travel))
      boat.rotation.set(.086*sin(t*1.14),(.5*PI-angle)*travel,drift(age,t))
    }
    light.scale.y=.115+.12*u+.018*sin(t*1.67)
    glow.material.opacity=.14+.61*u
  }
}

export function scene({globe,place,compact}){
  const lantern=place(lampX,lampZ),cup=place(cupX,cupZ,true)
  const open=cabinet(lantern,compact),rock=rainCup(cup,compact),spill=reflection(globe)
  const stool=place(stoolX,stoolZ),map=place(mapX,mapZ)
  const push=firstRay(stool),turn=foldedMap(map)
  return (r,t,cam,dt,still)=>{
    const interior=r.zone==='inside',root=interior?cup:lantern
    const dx=interior?cupX-r.x:wrap(lampX-r.x),dz=(interior?cupZ:lampZ)-r.z
    const yaw=r.sideView?-.29:(r.turn||0)+(r.view===3?1.18:0)
    const ahead=dx*sin(yaw)+dz*cos(yaw),across=dx*cos(yaw)-dz*sin(yaw)
    root.visible=!!r.panorama||Math.abs(dx)<9&&!(ahead>-.16&&ahead<5&&Math.abs(across)<(interior?1.15:1.65))
    if(!interior){
      spill.visible=root.visible
      stool.visible=!!(r.found&1)&&(!!r.panorama||Math.abs(wrap(stoolX-r.x))<9)
      map.visible=!!(r.found&4)&&(!!r.panorama||Math.abs(wrap(mapX-r.x))<9)
      if(stool.visible)push(actionAge(r,1,still))
      if(map.visible)turn(actionAge(r,4,still))
    }
    if(!root.visible)return
    const u=lightAt(r,interior,still)
    if(interior)rock(u,still?0:t,actionAge(r,2,still))
    else{
      open(u,still?0:t)
      spill.material.opacity=.13+.64*u
    }
  }
}
