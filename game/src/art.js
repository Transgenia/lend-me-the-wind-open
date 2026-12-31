import {terrace,windowLight,inlay,tile} from './oficios/light.js'
import {piece} from './oficios/pieces.js'
import {printingPlate} from './chart.js'
import {sole,pelvisHeight,forwardKnee,tuck} from './stance.js'
import {idlePose} from './idle-poses.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const {sin,cos,PI}=Math
export function seeded(seed=19){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function set(parent,obj,x=0,y=0,z=0) {
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
export const group=(p,...pos)=>set(p,new T.Group(),...pos)
const paints=new Map()
function paint(c){
  if(c.isMaterial)return c
  if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.78,side:T.DoubleSide}))
  return paints.get(c)
}
export const lightweight=window.innerWidth<900 || (import.meta.env.DEV && new URLSearchParams(location.search).get('quality')==='low')
const sphere=lightweight?new T.SphereGeometry(1,7,5):new T.SphereGeometry(1,9,7),cube=new T.BoxGeometry(),pebble=new T.IcosahedronGeometry(1,0)
export function shape(p,geo,col,x,y,z,w=1,h=1,d=1){
  let mesh=set(p,new T.Mesh(geo,paint(col)),x,y,z)
  mesh.scale.set(w,h,d)
  return mesh
}
export const blob=(p,c,...a)=>shape(p,sphere,c,...a)
const chip=(p,c,...a)=>shape(p,pebble,c,...a)
export const box=(p,c,...a)=>shape(p,cube,c,...a)
const rounded=(p,c,x,y,z,w,h,d,r=.02)=>lightweight?box(p,c,x,y,z,w,h,d):shape(p,new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z)
export function rod(p,c,a,b,r,r2=r,n=10){
  const delta=b.clone().sub(a)
  const mesh=shape(p,new T.CylinderGeometry(r2,r,delta.length(),n),c,...a.clone().lerp(b,.5).toArray())
  mesh.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
  return mesh
}
export function tri(p,c,...xyz){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.computeVertexNormals()
  return shape(p,geo,c)
}
export const lit=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,toneMapped:false})
const glowMap=(()=>{
  const c=document.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d'), grad=g.createRadialGradient(48,48,0,48,48,48)
  for(const [n,a] of [[0,1],[.12,.65],[.34,.23],[.65,.045],[1,0]])grad.addColorStop(n,'rgba(255,255,255,'+a+')')
  g.fillStyle=grad;g.fillRect(0,0,96,96)
  return new T.CanvasTexture(c)
})()
export function halo(p,col,size,x,y,z,power=.5){
  const s=set(p,new T.Sprite(new T.SpriteMaterial({map:glowMap,color:col,opacity:power,depthWrite:false,transparent:true,blending:T.AdditiveBlending})),x,y,z)
  s.scale.setScalar(size)
  return s
}
// Batch fixed scenery without baking any part of the animation.
export function bake(p) {
  const inv=p.matrixWorld.clone()
  p.updateWorldMatrix(true,true)
  inv.copy(p.matrixWorld).invert()
  const parts=[]
  p.traverse(m=>{
    if(!m.isMesh || !m.material.isMeshStandardMaterial || m.material.map)return
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    g.deleteAttribute('uv')
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
    const colors=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push([m,g])
  })
  if(!parts.length)return
  const merged=mergeGeometries(parts.map(x=>x[1]))
  for(const [m,g] of parts){m.removeFromParent();g.dispose()}
  shape(p,merged,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86}))
}
export function courtyard(scene){
  const p=group(scene),rnd=seeded(176)
  const sun=lit(0xffb451),wood=0x522332,glass=windowLight()
  terrace(p,3.01,true)
  box(p,0x493144,-3.24,-.38,-.52,6.19,.81,3.0)
  for(let i=0;i<11;i++){
    const x=-.4-i*.55
    for(let k=0;k<5;k++)box(p,[0xbe8058,0xb87856,0x996455,0xc28759][Math.floor(rnd()*4)],x,.019,.6-k*.56,.542,.054,.547)
    rounded(p,[0x857274,0x976a5c,0x796366][i%3],x,-.06,.98,.545,.23,.32,.025)
  }
  for(let j=0;j<6;j++)rounded(p,0x9d7769,-.18,-.055,.71-j*.5,.23,.22,.49,.025)
  // A limewashed arcade, open on the side of the valley.
  box(p,0xbb663c,-4.25,1.65,-3.12,6.1,3.88,.25)
  box(p,0x934138,-3.85,-.118,-2.62,6.55,.28,1.94)
  for(let i=0;i<7;i++){
    box(p,wood,-1.2-i*.74,2.96,-2.42,.092,.18,1.7)
  }
  for(const x of [-5.55,-3.64,-1.75]){
    box(p,wood,x,1.23,-2.92,1.21,1.98,.18)
    box(p,glass,x,1.25,-2.815,x===-1.75?-1.05:1.05,1.73,.04)
    for(const y of [.9,1.54])box(p,wood,x,y,-2.774,1.09,.049,.06)
    box(p,wood,x,1.24,-2.77,.046,1.8,.065)
    box(p,wood,x,.33,-2.74,1.3,.08,.29)
    if(x!==-1.75)piece(p,'jardinera',x,.368,-2.69,.66)
    halo(p,0xff8127,2.8,x,1.15,-2.49,.36)
  }
  for(let i=0;i<4;i++){
    const x=-5.94+i*1.76
    box(p,0xd58b54,x,1.0,-1.57,.34,2,.36)
    for(const y of [.15,1.89])rounded(p,0xb6744b,x,y,-1.57,.46,.22,.48,.024)
    // Cover the join between consecutive arches with a raised pier.
    box(p,0xbe6a40,x,2.401,-1.431,.151,.632,.053)
    box(p,wood,x,2.378,-1.394,.099,.099,.034).rotation.z=PI*.25
    box(p,0xffc969,x,2.378,-1.367,.061,.061,.023).rotation.z=PI*.25
    for(const y of [.264,1.757])box(p,0x364e52,x,y,-1.57,.393,.061,.401)
    for(const y of [.31,1.71])box(p,0xffc16c,x,y,-1.57,.398,.025,.408)
    if(i<3){
      const arc=new T.Shape()
      arc.moveTo(-.91,1.98);arc.lineTo(-.70,1.98)
      arc.absarc(0,1.98,.7,PI,0,true)
      arc.lineTo(.91,1.98);arc.lineTo(.91,2.93);arc.lineTo(-.91,2.93);arc.closePath()
      shape(p,new T.ExtrudeGeometry(arc,{depth:.32,bevelEnabled:false}),0xd48a51,x+.88,0,-1.77)
    }
  }
  for(const y of [2.84,2.92])box(p,wood,-3.92,y,-1.55,6.95,.09,.77)
  inlay(p,tile,-3.28,2.767,-1.374,5.23,.145,35)
  for(let i=0;i<51;i++){
    const x=-.49-i*.135
    rod(p,[0xb0412b,0xba532e,0x913522][i%3],V(x,2.94,-1.11),V(x,3.42,-2.35),.084,.078,7)
  }
  const shadowMap=new T.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,color:0x170e2c,opacity:.93})
  const shade=(x,z,w,d)=>{
    const shadow=shape(p,new T.PlaneGeometry(w,d),shadowMap,x,.056,z)
    shadow.rotation.x=-PI/2
  }
  shade(-2.12,-.47,3.65,2.08)
  shade(-.72,-1.34,2.36,1.85)
  for(let i=0;i<65;i++){
    const a=i*.67
    const fallen=chip(p,[0xa7154b,0xc72a52,0xe26063][i%3],-.25-3*rnd(),.065,rnd()*1.88-.96,.024+.026*rnd(),.006,.026)
    fallen.rotation.y=a
  }
  const pot=(x,z,s)=>{
    shade(x,z,1.23*s,.86*s)
    if(!piece(p,'maceta',x,.043,z,.558*s,x*.96)){
      rod(p,0xa64a2a,V(x,.04,z),V(x,.04+.45*s,z),.14*s,.215*s)
      rod(p,0xd87542,V(x,.42*s,z),V(x,.51*s,z),.23*s,.23*s)
    }
    for(let i=0;i<15;i++){
      let a=i*2.4,b=rnd()*.26*s
      const leaf=chip(p,[0x2a6761,0x346048,0x83a34d][i%3],x+b*sin(a),.68*s,z+b*cos(a),.06*s,(.13+rnd()*.26)*s,.072*s)
      leaf.rotation.set(cos(a)*i*.1,0,-sin(a)*i*.095)
    }
  }
  pot(-.74,-1.02,1.12);pot(-2.86,-.93,.79);pot(-3.95,.59,1.02)
  const pine=new URL('./oficios/madera.webp',import.meta.url).href
  for(const [x,y,z,w] of [[-2,.31,-.8,.64],[-2.68,.26,-.74,.51],[-2.11,.76,-.85,.43]]){
    rounded(p,0xc07e46,x,y,z,w,w*.85,w*.79,.017)
    inlay(p,pine,x,y,z+w*.396,w-.022,w*.85-.02,1,.48)
    const label=box(p,0xffe2ae,x-w*.256,y+.055,z+w*.398,w*.24,w*.153,.006)
    label.rotation.z=.115
    box(p,0x206467,x-w*.282,y+.062,z+w*.409,w*.104,.016,.006).rotation.z=.115
    box(p,0xbd5031,x-w*.196,y+.071,z+w*.409,w*.043,.027,.006).rotation.z=.115
    box(p,0xe0aa71,x,y,z,w*.14,w*.86,w*.803)
    box(p,0x8d512a,x,y+w*.425,z,w,.009,.015)
  }
  // Bougainvillea hugs the outer column and the arch.
  for(let j=0;j<13;j++){
    const h=.34+j*.22, x=-.65+sin(j*.48)*.09
    if(j>0)rod(p,0x48352b,V(x,h-.26,-1.29),V(x+.07,h,-1.29),.031)
    for(let i=0;i<18;i++){
      const a=2*PI*rnd(),b=rnd()*.35, petal=i%3!==0
      const flower=chip(p,petal?[0xd51960,0xfe4781,0x9f185e][i%3]:0x225840,x+cos(a)*b+(j>9?-rnd()*1.45:0),h+sin(a)*b,-1.26+rnd()*.19,petal?.066:.145,.069,.05)
      flower.rotation.z=rnd()*PI
    }
  }
  for(let i=0;i<11;i++){
    const x=-.69-i*.35,y=2.35-.41*sin(PI*i/10)
    if(i)rod(p,wood,V(x+.35,2.35-.41*sin(PI*(i-1)/10),-.85),V(x,y,-.85),.008)
    blob(p,sun,x,y-.045,-.85,.03,.05,.03)
    halo(p,0xff9b37,.48,x,y-.045,-.78,.67)
  }
  const lamp=set(p,new T.PointLight(0xffa246,5.8,6,2),-1.9,1.8,-1.54)
  bake(p)
  return lamp
}

function sculptFace(){
  const geo=new T.SphereGeometry(1,26,18)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const jaw=.88+.12*T.MathUtils.clamp((y+.88)/1.12,0,1)
    const cheek=.99+.025*Math.exp(-Math.pow((y+.12)/.48,2))
    pos.setXYZ(i,x*.177*cheek,y*.189,z*.164*jaw)
  }
  pos.needsUpdate=true;geo.computeVertexNormals();return geo
}
// Continuous hairline fitted to the sculpted head. A swept crown tapers behind
// the ears and meets the forehead at a different height on either side.
function hairStyle(parent,color,big){
  const curve=(a,f)=>{
    const front=T.MathUtils.smoothstep(cos(a),.07,.72)
    const temple=Math.exp(-Math.pow(cos(a),2)/.117)
    const hairline=-.069+.071*cos(a)+front*(.127+.009*sin(3*a+.7)+.005*sin(7*a))
      +.096*temple+(big?0:.055)*(1-front)*(1-.35*temple)
    const t=f*Math.acos(T.MathUtils.clamp((hairline-.015)/.222,-1,1))
    const wave=.004*sin(4*a-.6)*sin(t)
    return V((.202+wave)*sin(t)*cos(a)-.014-.013*cos(t),.015+.222*cos(t),(.186+wave)*sin(t)*sin(a))
  }
  const xyz=[],idx=[]
  const cols=52,rows=15
  for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
    const a=2*PI*k/cols
    const v=curve(a,Math.min(j,rows-1)/(rows-1))
    if(j===rows){v.x*=.79;v.z*=.79;v.y-=.011}
    xyz.push(...v.toArray())
    const i=j*cols+k,n=j*cols+(k+1)%cols
    if(j<rows)idx.push(i,n,i+cols,n,n+cols,i+cols)
  }
  const scalp=new T.BufferGeometry()
  scalp.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  scalp.setIndex(idx);scalp.computeVertexNormals()
  shape(parent,scalp,color,0,0,0)
  function lock(a,b,width,length,base){
    const g=new T.SphereGeometry(1,14,18)
    const v=g.attributes.position
    for(let i=0;i<v.count;i++){
      const f=(1-v.getY(i))*.5
      const ang=a+(b-a)*f+.16*sin(PI*f)
      const u=curve(ang+v.getX(i)*width, .13+length*f)
      const h=(v.getZ(i)+.31)*.02*(.45+.54*sin(f*PI))
      u.addScaledVector(u.clone().normalize(),h)
      v.setXYZ(i,u.x,u.y,u.z)
    }
    g.computeVertexNormals()
    shape(parent,g,base,0,0,0)
  }
  if(big){
    lock(-.61,.86,.52,1.006,0x3e2028)
    lock(-.74,.405,.52,.947,0x43242c)
    lock(-.87,-.947,.36,.947,0x39202a)
  }else{
    lock(.61,-.657,.56,.993,0x41222b)
    lock(.79,-.137,.47,.967,0x48242a)
    lock(.63,.93,.42,.955,0x3a202a)
  }
}
function strokeMesh(parent,color,points,radius=.01,radial=7){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  return shape(parent,new T.TubeGeometry(curve,Math.max(8,points.length*5),radius,radial,false),color,0,0,0)
}
function softHand(parent,skin){
  const hand=group(parent)
  blob(hand,skin,.002,0,0,.043,.043,.034)
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.014,r=.011-(i===0||i===3?.0015:0)
    const finger=shape(hand,new T.CapsuleGeometry(r,.028,3,7),skin,.021,-.037,z)
    finger.rotation.z=-.33+.044*i
  }
  blob(hand,skin,.02,.005,.037,.033,.02,.018)
  return hand
}
function softShoe(parent,boots){
  const foot=group(parent)
  blob(foot,boots,.013,-.024,0,.118,.028,.064)
  blob(foot,0x72433a,.002,.005,0,.091,.045,.054)
  blob(foot,0x804b3d,.062,.001,0,.062,.039,.05)
  return foot
}
function smoothTorso(parent,color){
  const profile=[[0,.395],[.082,.395],[.125,.408],[.143,.438],[.141,.49],[.138,.56],[.147,.65],[.175,.745],[.153,.796],[.108,.826],[0,.826]]
  return shape(parent,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16),color,0,0,0)
}
const limbProfiles=[
 [[0,-.63],[.052,-.565],[.071,-.426],[.073,-.21],[.068,.171],[.064,.381],[.054,.501],[.026,.59],[0,.63]],
 [[0,-.63],[.041,-.573],[.062,-.399],[.063,-.165],[.058,.227],[.056,.375],[.059,.419],[.058,.453],[.046,.482],[0,.51]],
 [[0,-.674],[.037,-.637],[.062,-.534],[.075,-.353],[.075,-.23],[.067,.152],[.066,.281],[.068,.318],[.069,.356],[.061,.391],[0,.411]],
 [[0,-.66],[.028,-.599],[.047,-.501],[.054,-.323],[.052,-.134],[.039,.27],[.037,.43],[.025,.52],[0,.577]]
].map(pts=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),14))
export function person(scene,big,expressive=false){
  const actor=group(scene), body=group(actor), head=group(body,.005,1.02,0)
  const skin=0xbf7047, hair=0x321b25, suit=big?0x135866:0xca4a21, pants=big?0x124356:0x394055, shirt=big?0xf4bb5c:suit
  const boots=0x5f3229
  shape(head,sculptFace(),skin,.003,.005,0)
  hairStyle(head,hair,big)
  const eyes=[],tail=expressive&&big?group(head):null
  for(const side of [-1,1]){
    blob(head,skin,.002,-.006,side*.154,.03,.043,.026)
    blob(head,0xad674f,.015,-.008,side*.173,.011,.023,.009)
    const eye=group(head,.16,.023,side*.07);eye.rotation.y=-side*.452
    if(expressive)eyes.push(eye)
    const lens=new T.SphereGeometry(1,16,10)
    shape(eye,lens,0xf7d7b3,.001,.001,0,.008,.021,.019)
    shape(eye,lens,0x6c392e,.005,.001,.001*side,.008,.019,.016)
    shape(eye,lens,0x24172a,.009,.001,0,.006,.015,.012)
    shape(eye,lens,0xfff5d9,.014,.008,.004,.003,.0047,.0047)
    strokeMesh(eye,hair,[[.002,.008,-.016],[.005,.021,0],[.002,.011,.016]],.00245,5)
    strokeMesh(head,hair,[[.128,.056,side*.105],[.153,.067,side*.074],[.167,.064,side*.048]],.0037,6)
  }
  // Nose bridge and tip stay small against the round child-like face.
  strokeMesh(head,0xa86042,[[.15,.018,0],[.169,-.004,0],[.177,-.018,0]],.009,7)
  shape(head,new T.SphereGeometry(1,16,9),0xcf7c53,.176,-.016,0,.013,.015,.017)
  strokeMesh(head,0x782f2e,[[.166,-.057,-.033],[.17,-.065,-.019],[.17,-.067,0],[.17,-.065,.019],[.166,-.057,.033]],.0038,6)
  if(big){
    // One soft ponytail replaces the bead-like curl chain.
    strokeMesh(tail||head,hair,[[-.09,.035,.025],[-.157,-.025,.027],[-.182,-.12,.022],[-.161,-.211,.015],[-.095,-.267,.013]],.047,10)
    const tie=shape(tail||head,new T.TorusGeometry(.052,.013,6,16),0xe65e2e,-.126,-.239,.014)
    tie.rotation.x=PI/2
  }
  smoothTorso(body,suit)
  const neck=shape(body,new T.TorusGeometry(.081,.014,7,22),big?0xf3b149:0x962f28,0,.819,0)
  neck.rotation.x=PI*.5
  if(big){
    for(const k of [-1,1]){
      const collar=shape(body,new T.SphereGeometry(1,14,8),0xffcf74,.106,.799,.039*k,.046,.014,.038)
      collar.rotation.z=-.51
    }
  }
  rod(body,skin,V(0,.797,0),V(0,.93,0),.061,.056,12)
  for(const side of [-1,1]){
    strokeMesh(body,suit,[[.115,.785,side*.085],[.137,.70,side*.092],[.14,.60,side*.09]],.016,6)
    blob(body,0xf2b448,.148,.755,side*.092,.011,.011,.011)
  }
  // Embroidered compass on Lía's bib, rising sun on Nico's shirt.
  // All stitches move with the torso, never with a hand or a gesture.
  const trim=group(body)
  const gold=big?0xffd070:0xffda8a
  if(big){
    for(const k of [-1,1]){
      rod(trim,0x399792,V(.145,.649,.061*k),V(.166,.726,.057*k),.005)
      rod(trim,0xffbb50,V(.145,.649,.061*k),V(.153,.622,0),.003)
    }
    strokeMesh(trim,0x66b9ae,[[.163,.727,-.067],[.175,.727,0],[.163,.727,.067]],.006,5)
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4,l=j%2?.027:.042
    if(big){
      const tip=V(.163+l*.26*sin(a),.677+l*sin(a),l*cos(a))
      rod(trim,gold,V(.163,.677,0),tip,.008,.001,4)
    }else{
      rod(trim,gold,V(.163+.006*sin(a),.677+.028*sin(a),.028*cos(a)),
        V(.163+.012*sin(a),.677+.048*sin(a),.048*cos(a)),.005,.003,5)
    }
  }
  blob(trim,big?0xf07830:gold,.165,.677,0,.008,big?.01:.021,big?.01:.021)
  bake(trim)
  const joints=[]
  for(const side of [-1,1]){
    // Tailored profiles run from shoulder to cuff, elbow to wrist and hip
    // to ankle. The rounded caps overlap only at the animated joints.
    const segments=limbProfiles.map((geo,i)=>shape(actor,geo,[pants,pants,shirt,skin][i],0,0,0))
    const foot=softShoe(actor,boots)
    const hand=softHand(actor,skin)
    if(side>0)hand.name=big?'HandGrip':'FanGrip'
    const thumb=blob(actor,skin,0,0,0,.023,.024,.018)
    joints.push({side,segments,foot,hand,thumb})
  }
  const shadow=shape(scene,new T.PlaneGeometry(.95,.68),new T.MeshBasicMaterial({map:glowMap,color:0x160d29,transparent:true,opacity:1,depthWrite:false}),0,.058,0)
  shadow.rotation.x=-PI/2
  const fan=group(actor);fan.name='FanPin'
  if(!big){
    for(let i=0;i<12;i++){
      let a=PI*(-.35+i*.064),b=a+PI*.064
      const r=.35-(i%2)*.017
      tri(fan,i%2?0xe67525:0xffba41,0,0,0,r*cos(a),r*sin(a),0,.35*cos(b),.35*sin(b),.023)
      rod(fan,0x874022,V(0,0,.024),V(r*cos(a),r*sin(a),.024),.005,.006,5)
    }
    blob(fan,0xffcf75,0,0,.024,.033,.033,.025)
  }
  // Keep the eyes and the loose hair separate only in the walking cast.
  for(const piece of [...eyes,tail])if(piece){piece.removeFromParent();bake(piece)}
  bake(head)
  for(const piece of [...eyes,tail])if(piece)head.add(piece)
  const lips=expressive?blob(head,0x672929,.171,-.064,0,.006,.008,.022):null
  // Permanent watercolour in the cheeks, blended into the face vertex colours.
  const face=head.children.find(c=>c.isMesh&&c.material.vertexColors)
  if(face){
    const vertices=face.geometry.attributes.position,colours=face.geometry.attributes.color
    const base=new T.Color(skin),rouge=new T.Color(0xda745d),point=new T.Color()
    for(let j=0;j<vertices.count;j++){
      point.fromBufferAttribute(colours,j)
      if(Math.abs(point.g-base.g)>.001||vertices.getX(j)<.081)continue
      const d=(Math.abs(vertices.getZ(j))-.089)**2+(vertices.getY(j)+.021)**2
      point.lerp(rouge,.76*Math.exp(-d/.00122))
      colours.setXYZ(j,point.r,point.g,point.b)
    }
  }
  const Y=V(0,1,0)
  function segment(mesh,a,b){
    const dir=b.clone().sub(a)
    mesh.position.copy(a).lerp(b,.5)
    mesh.scale.y=Math.max(.004,dir.length()+.017)
    mesh.quaternion.setFromUnitVectors(Y,dir.normalize())
  }
  // Solve towards the outside of the ribs. As a hand rises the elbow
  // stays below the wrist, then opens to the side on an overhead stretch.
  const upperArm=.211,forearm=.201
  function bendElbow(elbow,top,wrist,side,blend){
    const axis=wrist.clone().sub(top),d=Math.max(.001,axis.length())
    axis.multiplyScalar(1/d)
    // Resolve the elbow in the shoulder plane. A single down/back pole
    // flips through the torso when a trailing wrist crosses that vector.
    const axisZ=V(sin(body.rotation.y),0,cos(body.rotation.y))
    const pole=axis.clone().cross(axisZ)
    pole.addScaledVector(axisZ.addScaledVector(axis,-axis.dot(axisZ)),side*.72).normalize()
    const along=.5*d+(upperArm**2-forearm**2)/(2*d)
    const height=Math.sqrt(Math.max(0,upperArm**2-along**2))
    elbow.lerp(top.clone().addScaledVector(axis,along).addScaledVector(pole,height),blend)
  }
  // Lazy props follow the kicked foot or the open palm. Leave the original
  // actor child indices alone, including the ones used by the hand-off film.
  let stone,petal,gnat,mote,posed=false
  function props(motion){
    const r=motion?.rock,p=motion?.petal,g=motion?.gnat,m=motion?.mote
    if(r&&r[3]>0){
      if(!stone){
        stone=chip(actor,0xb68a6a,0,0,0)
        stone.name='IdlePebble'
      }
      stone.visible=true
      stone.position.set(r[0],r[1],r[4])
      stone.rotation.z=r[2]
      stone.scale.set(.055,.039,.045).multiplyScalar(r[3])
    }else if(stone)stone.visible=false
    if(p&&p[3]>0){
      if(!petal){
        petal=group(actor)
        petal.name='IdlePetal'
        blob(petal,0xe481ac,.006,0,0,.059,.011,.029).rotation.z=.16
        blob(petal,0xffcf72,-.023,.006,.001,.025,.009,.013).rotation.z=-.26
      }
      petal.visible=true
      petal.position.set(p[0],p[1],p[4]).applyMatrix4(body.matrix)
      petal.rotation.set(.63,body.rotation.y,p[2]+body.rotation.z)
      petal.scale.setScalar(p[3])
    }else if(petal)petal.visible=false
    if(g&&g[3]>0){
      if(!gnat){
        gnat=group(actor);gnat.name='DeckMosquito'
        blob(gnat,0x3e2842,0,0,0,.023,.009,.009).rotation.z=-.36
        for(const side of [-1,1])blob(gnat,0xfbead4,-.003,.012,side*.01,.01,.022,.004)
      }
      gnat.visible=true
      gnat.position.set(g[0],g[1],g[2]).applyMatrix4(body.matrix)
      gnat.scale.setScalar(g[3])
      gnat.children[1].rotation.x=.59+.47*g[4]
      gnat.children[2].rotation.x=-.59-.47*g[4]
    }else if(gnat)gnat.visible=false
    if(m&&m[3]>0){
      if(!mote){
        mote=blob(actor,0xffefb6,0,0,0)
        mote.name='DeckSpeck'
      }
      mote.visible=true
      mote.position.set(m[0],m[1],m[2]).applyMatrix4(body.matrix)
      mote.scale.setScalar(.014*m[3])
    }else if(mote)mote.visible=false
  }
  function pose(x,t,crouch,stride,holdPos,fanAmp,aboard,reach=null,feet=null,carrying=false,gait=null){
    const scale=(big?1:.82)*(aboard?.13:1)
    actor.scale.setScalar(scale)
    if(!aboard) actor.position.set(x,.058,big?.03:-.15)
    shadow.visible=!aboard
    shadow.position.x=x;shadow.position.z=actor.position.z
    const breath=gait?.natural?(gait.still?.18:1):1
    const bounce=.009*sin(t*2.8)*breath+.024*Math.abs(stride)
    const tracked=!aboard&&!feet
    const bend=Math.max(0,Math.min(1,crouch))
    const seat=T.MathUtils.clamp(gait?.seated||0,0,1)
    const motion=idlePose(gait?.idle,big?'lia':'nico',seat,gait?.hasFan??(!big&&fan.visible),
      gait?.still?null:gait?.deck)
    // Settle the elbow before the hand reaches its mark. During interruption
    // the wrist starts its return while the elbow still has a little give.
    const idleMix=motion?1-Math.max(0,1-1.25*(gait.idle?.weight??motion.weight))**2:0
    const relax=!!(motion||seat),restore=posed&&!relax
    posed=relax
    const hipX=((gait?.bodyLean||0)-.122*bend)*(1-seat)+(motion?.shift||0)
    let hipY=T.MathUtils.lerp(.47-.199*bend+bounce,.087,seat)-(motion?.sink||0)
    for(const {side,foot} of joints){
      if(feet)foot.position.copy(feet[side>0?1:0])
      else sole(side,bend,side*stride,foot.position)
      if(gait?.natural||relax||restore)foot.rotation.z=gait?.leap?tuck(foot.position,side,gait.leap):0
      if(seat){
        const swing=gait?.still?0:sin(t*(big?1.29:1.57)+side*(big?.54:1.21))
        foot.position.lerp(V(.254+side*.011+.009*swing,-.214+side*.005+.007*swing,side*.104),seat)
        foot.rotation.z+=seat*(-.137+.048*swing)
      }
      const step=side>0?motion?.near:motion?.far
      if(step){
        foot.position.x+=step[0];foot.position.y+=step[1];foot.rotation.z+=step[2]
        if(step[3])foot.position.z+=step[3]
      }
    }
    if(tracked)hipY=pelvisHeight(hipX,hipY,joints)
    const dy=hipY-.47+.383*seat
    // The trunk pivots about the hips. The feet stay on the floor and the
    // pelvis moves back while the shoulders move forward to counterbalance.
    const tilt=(gait?.bodyTilt||0)-.55*bend+seat*((big?-.062:-.034)+1.13*bounce)+(motion?.tilt||0)
    const twist=motion?.twist||0
    if(relax||restore)body.rotation.y=twist
    body.rotation.z=tilt
    body.position.set(hipX+.47*sin(tilt)*cos(twist),hipY-.47*cos(tilt),-.47*sin(tilt)*sin(twist))
    const nod=gait?.natural?(gait.headTilt??(-.025+.014*sin(t*.83+(big?0:.47)))):-.105+.032*sin(t*1.9)
    head.rotation.z=nod+.371*bend+(motion?.nod||0)
    head.rotation.y=(gait?.natural?(gait.headYaw??(.025+.055*sin(t*.47+(big?0:.8)))):.13+.11*sin(.79*t))+(motion?.yaw||0)
    if(relax||restore){
      head.rotation.x=head.userData.idleRoll=motion?.roll||0
      fan.userData.idleTilt=motion?.fan||0
    }
    if(expressive){
      const blink=sin(t*1.33+(big?0:1.903))+.105*cos(t*.52+(big?0:3.47))
      const open=gait?.still?1:1-.94*T.MathUtils.smoothstep(blink,.976,1.026)
      for(const eye of eyes)eye.scale.y=Math.min(open,1-.94*(motion?.close||0))
      if(tail)tail.rotation.z=.21*(gait?.leap?.swing||0)+.087*stride+(gait?.still?0:.019*sin(t*2.31))-.36*(motion?.tilt||0)
      lips.visible=!!(gait?.talk||motion?.mouth)&&!gait?.still
      if(lips.visible)lips.scale.y=.0035+.012*(gait.talk||0)*(.55+.28*sin(17*t)+.17*sin(31.1*t))+.026*(motion?.mouth||0)
    }
    body.updateMatrix()
    if(motion||stone||petal||gnat||mote)props(motion)
    const shoulder=V(0,.778,0).applyMatrix4(body.matrix)
    for(const {side,segments,foot,hand,thumb} of joints){
      // A glance turns the ribcage over a planted pelvis. Rotating the leg
      // sockets with it would stretch the supporting leg during a kick.
      const hip=V(hipX,hipY,side*.079)
      const step=side*stride
      const knee=forwardKnee(hip,foot.position,side,bend,V())
      segment(segments[0],hip,knee);segment(segments[1],knee,foot.position)
      const top=shoulder.clone().add(V(.129*side*sin(twist),0,.129*side*cos(twist)))
      const dst=V(.053-step*.11+.205*bend,.43+dy+.067*bend,.169*side)
      if(gait?.natural){
        if(gait.flying)dst.set(.075-step*.08,.47+dy,side*.255)
        else dst.set(.031-step*(.162-.096*bend)+.245*bend,.383+dy+.133*bend+(gait.armLift||0),side*(.162+.025*bend))
      }else if(!big && side===1)dst.set(.258+fanAmp*.132,.68+.071*fanAmp,.13)
      if(big && side===1 && holdPos)dst.lerp(holdPos.clone().sub(actor.position).multiplyScalar(1/scale),crouch)
      if(aboard)dst.set(.238,.60,side*.12)
      if(carrying)dst.set(.29,.61+.012*sin(3*t),side*.093)
      if(gait?.leap){
        const jump=gait.leap,counter=side===jump.leg
        dst.x+=jump.swing*(counter?-.26:.28)-.223*jump.load+.106*jump.landing
        dst.y+=jump.swing*(counter?.163:.438)+.14*jump.descent+.083*jump.landing
        dst.z+=side*(.102*jump.crest+.134*jump.descent)
      }
      if(side===1&&reach)dst.copy(reach)
      if(side===-1&&gait?.left)dst.copy(gait.left)
      if(side===-1&&gait?.catching){
        dst.lerp(V(.303,1.027,-.145),gait.catching)
      }
      if(seat){
        // Shift authored standing marks with the pelvis. A resting hand
        // lands on the knee. The other can still point or hold the fan.
        const target=side===1?reach:gait?.left
        const lap=target?V(target.x,Math.max(.165,target.y-.383),target.z):
          V(.181+.012*side,.18+(gait?.armLift||0),.137*side)
        dst.lerp(lap,seat)
      }
      const mark=side>0?motion?.right:motion?.left
      if(mark){
        const blend=mark[3],arc=4*blend*(1-blend)*T.MathUtils.smoothstep(mark[1],.675,1.024)
        // The collarbone rises with the arm. A small shoulder roll leaves
        // room for a relaxed elbow while shading the eyes or pointing up.
        const lift=blend*T.MathUtils.smoothstep(mark[1],.862,1.081)
        if(lift)top.addScaledVector(V(.083*mark[0],.033,0).applyQuaternion(body.quaternion),lift)
        const target=V(mark[0],mark[1],mark[2])
        // The boat turns each child's head towards the other passenger.
        // Face contacts must turn with the head, especially the covered yawn.
        if(motion.face&&side<0)target.sub(head.position).applyQuaternion(head.quaternion).add(head.position)
        if(motion.contact&&side<0){
          // A hand on a shoe or knee follows the solved limb as it swings.
          const [anchor,x,y,z]=motion.contact
          target.set(x,y,z).add(anchor==='knee'?knee:foot.position)
        }else target.applyMatrix4(body.matrix)
        dst.lerp(target,blend)
        // Avoid passing the wrist through the shoulder on the way to an ear.
        const around=motion.elbowArc||0
        dst.x+=(.117+around)*arc;dst.z+=side*(.092+1.68*around)*arc
      }
      if(idleMix){
        // Ease out over the final two centimetres of reach, before the
        // two-link chain can lock. Blend back to the original authored
        // positions on input, including the arm resting between gestures.
        const d=top.distanceTo(dst),limit=upperArm+forearm-.004,soft=.02
        const excess=d-(limit-soft)
        if(excess>0){
          const reach=limit-soft*Math.exp(-excess/soft)
          dst.lerp(top,idleMix*(d-reach)/d)
        }
      }
      const elbow=top.clone().lerp(dst,.54).add(V(-.062,-.03,side*.043))
      if(idleMix||seat)bendElbow(elbow,top,dst,side,Math.max(seat,idleMix))
      segment(segments[2],top,elbow);segment(segments[3],elbow,dst)
      if(relax||restore)hand.rotation.z=T.MathUtils.lerp(.37*seat,mark?.[4]||0,mark?.[3]||0)
      hand.position.copy(dst)
      thumb.position.set(.023,.032,.015)
      if(relax)thumb.position.applyQuaternion(hand.quaternion)
      thumb.position.add(dst)
      if(side===1 && !big){
        fan.position.copy(dst)
        fan.rotation.z=.7-fanAmp*1.2+(motion?.fan||0)
      }
    }
  }
  return {actor,pose,body,head,fan,shadow,hand:joints[1].hand,freeHand:joints[0].hand}
}
// Share the print across all sets. The light is baked into each crease, so
// the unlit paper keeps its translucency even under the nighttime sky.
let paperTexture
function fold(hull,a,b,c,tints){
  const print=printingPlate()
  if(print&&!paperTexture){
    paperTexture=new T.CanvasTexture(print.canvas)
    paperTexture.name='Tepic · Carta del río'
    paperTexture.colorSpace=T.SRGBColorSpace
    paperTexture.anisotropy=4
    print.ready.then(()=>{paperTexture.needsUpdate=true})
  }
  const mat=lit(0xffffff)
  mat.map=paperTexture||null;mat.vertexColors=true
  const {geometry}=tri(hull,mat,...a,...b,...c)
  const uv=[a,b,c].flatMap(([x,y])=>[.5+x/.28,y/.14])
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(tints.flatMap(c=>new T.Color(c).toArray()),3))
}

// Project a feathered footprint onto the two actual folds at a seat. The
// seam moves with the hull and nothing extends beyond the edge of the paper.
export function seatShade(hull,seat){
  const right=seat.x>0
  const tip=[right?.14:-.14,.046,0],centre=[0,.038,.057]
  const points=[tip,[right?.074:-.073,0,.018],centre,tip,centre,[0,.046,0]]
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,y,z])=>[
    .5+(x-seat.x)/.115,.5+(y-seat.y-.48*(z-seat.z))/.074
  ]),2))
  const shadow=new T.MeshBasicMaterial({map:glowMap,color:0x681d31,transparent:true,opacity:.77,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false,side:T.DoubleSide})
  return shape(hull,geometry,shadow,0,0,0)
}
export function cast(scene,expressive=false){
  const lia=person(scene,true,expressive),nico=person(scene,false,expressive)
  const hull=group(scene);hull.name='Hull'
  const bow=group(hull,.14,.046,0);bow.name='BowGrip'
  const a=[-.14,.046,0],b=[.14,.046,0],f=[0,.127,0]
  for(const k of [-1,1]){
    const c=[-.073,0,.018*k],d=[.074,0,.018*k],e=[0,.038,k*.057]
    fold(hull,a,c,e,[0xffebaf,0xe87848,k>0?0xffce77:0xffaf60])
    fold(hull,b,d,e,[0xffffff,0xffb264,0xfff5c5])
    fold(hull,c,d,e,[0xffa744,0xffc556,0xffffd7])
    fold(hull,c,d,f,[0xdc7237,0xf48836,0xffca5f])
    fold(hull,a,b,e,[0xffd68c,0xffe3a2,k>0?0xffffff:0xffc351])
  }
  const seam=[.007,.035,.019]
  fold(hull,[-.067,.032,.014],f,seam,[0xffe497,0xffffff,0xfffae4])
  fold(hull,[.067,.032,.014],f,seam,[0xffdd86,0xfff1ae,0xffab51])
  // Thin folded hems catch light as the boat rolls.
  const edge=lit(0xfff9d9)
  for(const tip of [a,b])rod(hull,edge,V(...tip),V(0,.038,.057),.00036,.00086,5)
  rod(hull,edge,V(...f),V(...seam),.00027,.00083,5)
  halo(hull,0xffaa30,.64,0,.036,.03,.45)
  const lamp=set(hull,new T.PointLight(0xff9a36,.09,.59),0,.136,0)
  return {lia,nico,hull,bow,lamp}
}
