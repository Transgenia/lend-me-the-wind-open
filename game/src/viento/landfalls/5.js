import {roseHead} from '../rose.js'
import {T,group,shape,disc,flat,ring,stone,tri,link,box,stroke,halo,fix,sun,PI,tau,cos,sin} from '../craft.js'
import {kindle} from './5-paper.js'

const brass=0xf0ad54,amber=0xdd8039,bronze=0xa85332,edge=0x613040
const navy=0x20334c,blue=0x216078,jade=0x2b9b83,cream=0xffedb3,glass=0xb8f6ec
function turned(p,c,profile,n,x=0,y=0,z=0){
  const points=profile.map(([r,h])=>new T.Vector2(r,h))
  return shape(p,new T.LatheGeometry(points,n),c,x,y,z)
}
function rivet(p,c,x,y,z,r,d){
  disc(p,c,x,y,z,r,d,r,12).rotation.x=PI/2
}

// A double crease along each petal keeps a warm and a cool face in the light.
function petal(p,h,w,c,fold){
  const a=[0,0,0],b=[0,h*.49,.055],tip=[0,h,.019]
  for(const d of [-1,1]){
    const flank=[w*d,h*.52,0],lip=[w*.68*d,h*.862,.044]
    const col=d<0?c:fold
    tri(p,col,...a,...flank,...b);tri(p,col,...flank,...lip,...b)
    tri(p,col,...lip,...tip,...b)
  }
}
// The visible pier is a clock and a flint. Keep the hidden visitors for
// the three successful sits in the square.
function watch(root){
  const casework=group(root),dial=group(root,0,.992,.052)
  rivet(casework,blue,0,0,0,.167,.154);rivet(casework,brass,0,0,.085,.084,.028)
  link(casework,jade,[0,.118,0],[0,.783,0],.043,.082,8)
  for(let j=0;j<3;j++)flat(casework,brass,0,.21+j*.154,0,.109-j*.014,.024,18)
  fix(casework)
  rivet(dial,bronze,0,0,0,.72,.181);rivet(dial,brass,0,0,.081,.675,.082)
  rivet(dial,navy,0,0,.13,.621,.039);rivet(dial,blue,0,0,.146,.475,.026)
  for(let j=0;j<12;j++){
    const a=j*PI/6
    const mark=box(dial,j%3?cream:brass,sin(a)*.543,cos(a)*.543,.163,.028,j%3?.052:.098,.024)
    mark.rotation.z=-a
  }
  rivet(dial,brass,0,0,.221,.064,.046);fix(dial)
  const hour=group(root),minute=group(root)
  for(const [i,h] of [hour,minute].entries()){
    const y=i?.444:.329
    link(h,i?cream:brass,[0,-.058,0],[0,y,0],i?.023:.033,.014,7)
    stone(h,cream,0,y,0,.034,.067,.023);fix(h)
    h.position.set(0,.992,.234+i*.018)
  }
  return s=>{
    const k=s.fire
    dial.position.y=hour.position.y=minute.position.y=.992+.043*k
    hour.rotation.z=-PI*(1-(1-k)/6)
    minute.rotation.z=-tau*k
  }
}

function seed(root,compact){
  const n=compact?18:32,vessel=group(root)
  turned(vessel,blue,[[0,.023],[.155,.061],[.346,.163],[.47,.288],[.535,.428],[0,.441]],n)
  disc(vessel,brass,0,.064,0,.102,.067,.061,10)
  for(let j=0;j<8;j++){
    const rib=group(vessel);rib.rotation.y=tau*j/8
    stroke(rib,j%2?jade:0x43b098,[[0,.065,.155],[0,.161,.344],[0,.285,.473],[0,.423,.533]],.014)
  }
  disc(vessel,navy,0,.451,0,.514,.047,.51,n)
  flat(vessel,bronze,0,.439,0,.525,.034,n);flat(vessel,brass,0,.465,0,.531,.016,n)
  rivet(vessel,bronze,-.49,.51,-.078,.076,.142);rivet(vessel,cream,-.49,.51,.001,.039,.026)
  fix(vessel)

  // A short telescopic arm lifts the rim clear before tipping the glass.
  const arm=disc(root,brass,-.49,.48,0,.032,1,.032,8)
  const hinge=group(root,-.49,.51,0),cover=group(hinge,.49,0,0),rim=group(cover)
  const glaze=new T.MeshBasicMaterial({color:0x83eacb,transparent:true,opacity:.143,
    side:T.DoubleSide,depthWrite:false,toneMapped:false})
  glaze.forceSinglePass=true
  turned(cover,glaze,[[.49,0],[.457,.076],[.449,.567],[.421,.703],[.352,.814],[.249,.899],[.134,.962],[0,.983]],n)
  flat(rim,brass,0,.009,0,.487,.022,n)
  rivet(rim,bronze,-.49,0,0,.06,.167);rivet(rim,cream,-.49,0,.095,.03,.028)
  for(const d of [-1,1]){
    stroke(rim,glass,[[.485*d,.023,0],[.453*d,.137,0],[.449*d,.566,0],
      [.417*d,.71,0],[.342*d,.831,0],[.227*d,.919,0],[.057*d,.982,0]],.013)
  }
  stroke(rim,cream,[[-.348,.534,.293],[-.317,.716,.287],[-.252,.809,.244],[-.159,.87,.246]],.022)
  link(rim,glass,[.374,.233,.271],[.366,.532,.283],.011,.018)
  disc(rim,bronze,0,.995,0,.103,.062,.098,12)
  stone(rim,brass,0,1.073,0,.095,.089,.095)
  fix(rim)

  const bend=group(root,-.076,.485,.038),stem=group(bend)
  stroke(stem,0x5abe88,[[0,0,0],[-.094,.287,0],[-.043,.497,.026],[.007,.771,.049],[0,1,.076]],.022)
  for(const d of [-1,1]){
    const leaf=group(stem,d<0?-.093:-.063,d<0?.277:.421,.021)
    leaf.rotation.z=-d*.97
    petal(leaf,.31,.092,d<0?blue:jade,d<0?jade:0x88cf74)
  }
  // Two small thorns give the stem a legible silhouette under the glass.
  for(const [x,y,side] of [[-.048,.55,1],[.003,.76,-1]]){
    tri(stem,0x6b9348,x,y,.043,x+side*.073,y+.063,.052,x,y+.035,.057)
  }
  fix(stem)
  const flower=group(root),bloom=roseHead(flower)
  flower.rotation.set(-.235,.19,-.24)
  return s=>{
    arm.position.y=.48+.5*s.rise;arm.scale.y=.06+s.rise
    hinge.position.y=.51+s.rise;hinge.rotation.z=s.lid
    bend.rotation.z=-s.lean;bend.scale.y=s.length
    flower.position.set(s.x,s.y,.114)
    flower.rotation.z=-.24+s.petal
    flower.rotation.y=.19+.44*s.petal
    bloom(s.open)
  }
}

function thumbwheel(root,n){
  const crank=group(root,.53,.82,.348),wheel=group(crank)
  rivet(wheel,edge,0,0,0,.323,.098)
  rivet(wheel,navy,0,0,.055,.271,.023)
  ring(wheel,amber,0,0,.058,.295,.026,n)
  for(let j=0;j<18;j++){
    const a=j*PI/9
    box(wheel,brass,.316*cos(a),.316*sin(a),0,.055,.035,.128).rotation.z=a
    if(j%6===0)link(wheel,brass,[0,0,.072],[.247*cos(a+.304),.247*sin(a+.304),.072],.029,.037,6)
  }
  rivet(wheel,brass,0,0,.087,.093,.052)
  link(wheel,amber,[0,0,.124],[.268,.021,.124],.039,.033)
  rivet(wheel,blue,.268,.021,.174,.069,.096)
  rivet(wheel,cream,.268,.021,.232,.032,.025)
  fix(wheel)
  return crank
}
function dusk(root,n){
  const ember=group(root),geometry=new T.SphereGeometry(.34,n,n<=18?9:15)
  const pos=geometry.attributes.position,colors=[]
  const low=new T.Color(0xee483a),honey=new T.Color(0xff992a),high=new T.Color(0xfff6b4),tint=new T.Color()
  for(let i=0;i<pos.count;i++){
    const h=pos.getY(i)/.34
    if(h<0)tint.copy(honey).lerp(low,-h)
    else tint.copy(honey).lerp(high,h)
    colors.push(tint.r,tint.g,tint.b)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shape(ember,geometry,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),0,0,0)
  const glow=halo(ember,0xff9334,1.174,0,0,.235)
  const bands=group(ember)
  stroke(bands,cream,[[-.251,-.09,.219],[-.158,-.09,.296],[-.032,-.09,.332]],.009)
  stroke(bands,brass,[[.074,-.15,.301],[.161,-.15,.265],[.253,-.15,.178]],.009)
  fix(bands)
  return s=>{
    ember.visible=s.fire>.001
    ember.position.set(-.32,1.28+.25*s.fire,0);ember.scale.setScalar(Math.max(.001,s.fire))
    glow.material.opacity=.899*s.glow
  }
}
function igniter(root,compact){
  const n=compact?18:32,tank=group(root)
  tank.scale.z=.72
  turned(tank,blue,[[0,.042],[.251,.082],[.47,.167],[.588,.291],[.61,.402],[.536,.527],[.411,.606],[0,.614]],n)
  for(let j=0;j<10;j++){
    const rib=group(tank);rib.rotation.y=j*PI/5
    stroke(rib,j%2?brass:amber,[[0,.091,.263],[0,.177,.486],[0,.29,.592],[0,.403,.612],[0,.523,.542],[0,.601,.436]],.016)
  }
  disc(tank,brass,0,.086,0,.278,.074,.219,n);disc(tank,brass,0,.61,0,.432,.079,.451,n)
  fix(tank)
  const bridge=group(root)
  link(bridge,bronze,[-.043,.61,0],[-.322,.997,0],.174,.123)
  link(bridge,brass,[-.072,.657,.123],[-.353,.983,.119],.037,.03)
  link(bridge,amber,[.028,.619,0],[.514,.821,.131],.079,.097)
  link(bridge,bronze,[.071,1.225,0],[.529,.817,.136],.05,.069)
  rivet(bridge,brass,.53,.82,.204,.091,.283)
  disc(bridge,edge,-.32,1.186,0,.052,.29,.064,10)
  disc(bridge,bronze,-.32,1.103,0,.394,.288,.227,n)
  flat(bridge,brass,-.32,1.249,0,.398,.029,n)
  flat(bridge,amber,-.32,.977,0,.233,.029,n)
  for(let j=0;j<12;j++){
    const a=j*PI/6
    link(bridge,edge,[-.32+.278*sin(a),1.036,.278*cos(a)],[-.32+.356*sin(a),1.167,.356*cos(a)],.015,.021,6)
  }
  rivet(bridge,bronze,.07,1.23,0,.081,.214);rivet(bridge,cream,.07,1.23,.121,.04,.031)
  fix(bridge)
  const pin=group(root,.07,1.23,0),cap=group(pin,-.39,0,0)
  turned(cap,bronze,[[0,.053],[.39,.053],[.376,.135],[.315,.232],[.195,.305],[.12,.338],[0,.338]],n)
  flat(cap,brass,0,.062,0,.387,.021,n)
  flat(cap,amber,0,.228,0,.323,.016,n)
  disc(cap,blue,0,.351,0,.122,.047,.152,14)
  fix(cap)
  const crank=thumbwheel(root,n),shine=dusk(root,n)
  return s=>{crank.rotation.z=s.roll;pin.rotation.z=-s.cap;shine(s)}
}
export function build(root,side,compact,rose=false){
  const move=side<0?(rose?seed(root,compact):watch(root)):igniter(root,compact),pose={}
  return state=>{kindle(pose,state);move(pose)}
}
