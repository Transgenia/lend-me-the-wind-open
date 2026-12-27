import * as T from 'three'
import { V, group, shape, box, blob, rod, tri, lit, halo, seeded, bake } from './art.js'
import { particles } from './air.js'
import { LIFT_TARGET, LIFT_TOLERANCE } from './sim.js'

const { sin, cos, PI, abs } = Math
const cedar=0xa34a29, walnut=0x4f2230, honey=0xe28b45, teal=0x0e5663
const brass=0xefa940, gilt=0xffdc84, bronze=0xa45123, cord=0xffd893
const mastX=-1.08, axisZ=.12, drumY=.55, drumX=.512, drumR=.31
const wheelY=3.035, wheelR=.244, feedX=drumX+drumR
const wheelX=feedX+wheelR, loadX=wheelX+wheelR
const hook=.268,eye=.034
const height=lift=>.4+1.6*lift

// Batch parts that travel together. Keep the turned brass shinier than the lacquer.
function finish(parts,metal=false){
  bake(parts)
  const mesh=parts.children.at(-1)
  mesh.material.roughness=metal?.29:.58
  mesh.material.metalness=metal?.42:.04
}

function ring(p,c,x,y,z,r,wire,arc=2*PI){
  return shape(p,new T.TorusGeometry(r,wire,6,44,arc),c,x,y,z)
}

// Block-printed cotton. All ink, stitches and thread grain follow the moving surface.
function cotton(){
  const w=320,h=400,rgba=new Uint8Array(4*w*h),rnd=seeded(72)
  const ink=0x125c70,red=0xbe2741,orange=0xf56628,yellow=0xffbf31,cream=0xffebbd
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5)/w,v=(j+.5)/h
    const x=(u-.5)*1.76+.12*v, y=(v-.355)*2.17
    const edge=.88*(1-v)-abs(x)
    const chevron=Math.abs((u*13)%1-.5)
    const r=Math.hypot(x,y),a=Math.atan2(y,x)
    let c=cream
    if(v<.16||v>.805){
      const stripe=v<.16?v:1-v
      c=stripe<.027?ink:stripe<.043?yellow:stripe<.119?red:stripe<.137?orange:ink
      const diamond=chevron+abs(stripe-.081)*10
      if(diamond<.32)c=diamond<.125?ink:cream
      if(stripe>.153)c=yellow
    }else if(abs(v-.64)<.002||abs(v-.19)<.002)c=0xc97543
    // A marigold with twelve folded petals and a four-pointed heart.
    if(r<.34+.065*cos(a*12))c=red
    if(r<.31+.06*cos(a*12))c=sin(a*12)>0?yellow:orange
    if(r<.201)c=r>.182?ink:r>.15?yellow:ink
    if(Math.sqrt(abs(x))+Math.sqrt(abs(y))<.38)c=cream
    if(edge<.05)c=edge<.031?ink:orange
    if(edge<.023&&edge>.014&&j%7<4)c=cream
    const grain=(rnd()-.5)*16+((i+j)%2?4:-4)
    const k=(i+j*w)*4
    for(let b=0;b<3;b++)rgba[k+b]=Math.min(255,((c>>(16-b*8))&255)+grain)
    rgba[k+3]=255
  }
  const map=new T.DataTexture(rgba,w,h)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.88})
}

function rig(root){
  const spar=group(root,mastX,0,axisZ),wood=group(spar),metal=group(spar)
  const head=V(-.12,3.08,0)
  rod(wood,walnut,V(0,.56,-.066),V(0,3.14,-.066),.049,.031)
  rod(wood,cedar,V(-.936,.875,0),V(.936,.875,0),.038,.038)
  rod(metal,brass,V(-.16,3.095,0),V(.04,3.095,-.066),.033)
  rod(metal,brass,V(0,3.08,-.066),V(0,3.21,-.066),.054,.033)
  blob(metal,gilt,0,3.21,-.066,.064,.077,.064)
  for(const side of [-1,1]){
    const foot=V(side*.88,.91,0)
    rod(wood,cord,foot,head,.013,.013,6)
    rod(wood,cord,V(side*.82,.879,0),V(0,.63,0),.011,.011,6)
    rod(metal,brass,V(side*.859,.875,0),V(side*.937,.875,0),.047)
    blob(metal,gilt,side*.937,.875,0,.034,.045,.045)
    for(const t of [.035,.29,.55,.82,.966]){
      const knot=foot.clone().lerp(head,t)
      blob(metal,brass,...knot.toArray(),.024,.032,.024)
    }
  }
  for(const y of [.65,.69,.73,.856,.891,.926])
    rod(metal,gilt,V(0,y,-.04),V(0,y+.026,-.04),.072,.072,14)
  finish(wood)
  finish(metal,true)

  const cols=32,rows=36
  const cloth=new T.PlaneGeometry(1,1,cols,rows)
  const {position,uv}=cloth.attributes
  const billow=new Float32Array(position.count)
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=uv.getY(i)
    const x=(u-.5)*1.76*(1-v)-.12*v
    position.setXYZ(i,x,.91+v*2.17,0)
    uv.setX(i,.5+x/1.76)
    billow[i]=sin(PI*u)*sin(PI*v)*(1.21-.8*v)
  }
  position.setUsage(T.DynamicDrawUsage)
  shape(spar,cloth,cotton())
  return (angle,air,t)=>{
    spar.rotation.y=angle
    const pressure=(air*cos(angle))**2
    const bulge=.041+.323*pressure
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),v=uv.getY(i)
      const fold=.021*sin(19*x+9*v-6*t)+.012*sin(39*x-4*v+8*t)
      position.setZ(i,billow[i]*(bulge+air*fold))
    }
    position.needsUpdate=true
    cloth.computeVertexNormals()
  }
}

function frame(root){
  const wood=group(root),metal=group(root)
  for(const [y,w,h,d,c] of [[.089,4.28,.078,1.19,walnut],[.141,4.22,.054,1.135,cedar],[.175,4.25,.014,1.15,honey]])
    box(wood,c,0,y,.075,w,h,d)
  box(metal,brass,0,.123,.66,4.24,.017,.019)
  for(const x of [.10,1.97]){
    const side=x<wheelX?1:-1
    box(wood,walnut,x,1.605,-.258,.19,2.85,.235)
    box(wood,cedar,x,1.605,-.132,.131,2.85,.022)
    box(wood,honey,x-.044,1.54,-.119,.012,2.41,.01)
    rod(wood,cedar,V(x,2.58,-.245),V(x+.462*side,3.029,-.245),.068,.068,8)
    box(wood,teal,x,.34,-.25,.262,.31,.31)
    for(const y of [.208,.48,2.575,2.89,3.166])
      box(metal,brass,x,y,-.245,.273,.042,.326)
    for(const y of [.354,2.724,3.026])
      blob(metal,gilt,x,y,-.092,.042,.042,.034)
  }
  box(wood,walnut,wheelX,3.042,-.255,2.246,.218,.31)
  box(wood,teal,wheelX,3.043,-.092,2.208,.134,.026)
  for(const y of [2.965,3.121])box(metal,brass,wheelX,y,-.079,2.208,.018,.016)
  for(let j=-5;j<=5;j++)if(abs(j)>=2)
    box(metal,gilt,wheelX+j*.175,3.043,-.067,.055,.055,.02).rotation.z=PI/4
  rod(metal,bronze,V(wheelX,wheelY,-.25),V(wheelX,wheelY,axisZ),.067)

  // The lower shaft ties the swivel's bearing to the winding drum.
  rod(metal,bronze,V(mastX,drumY,-.064),V(drumX,drumY,-.064),.068)
  for(let i=0;i<9;i++){
    const x=mastX+.34+i*.116
    rod(metal,brass,V(x,drumY,-.064),V(x+.044,drumY,-.064),.08)
  }
  for(const [a,b,r,r2,c] of [[.182,.246,.495,.49,walnut],[.246,.284,.48,.45,brass],[.284,.456,.426,.268,teal],[.456,.50,.29,.29,gilt],[.50,.628,.24,.21,cedar],[.628,.676,.224,.218,brass]]){
    rod(c===brass||c===gilt?metal:wood,c,V(mastX,a,axisZ),V(mastX,b,axisZ),r,r2,32)
  }
  for(let j=-6;j<=6;j++){
    const a=j*.228
    box(metal,gilt,mastX+.345*sin(a),.364,axisZ+.345*cos(a),.036,j%3?.056:.093,.029).rotation.set(-.71,a,0,'YXZ')
  }
  box(wood,walnut,drumX,.355,-.094,.22,.35,.239)
  rod(metal,brass,V(drumX,drumY,-.094),V(drumX,drumY,axisZ),.08)
  finish(wood)
  finish(metal,true)
}

function wheel(root,x,y,r){
  const hub=group(root,x,y,axisZ),metal=group(hub)
  rod(metal,teal,V(0,0,-.081),V(0,0,-.025),r*.98,r*.98,36)
  ring(metal,bronze,0,0,0,r*.87,.036)
  ring(metal,brass,0,0,.048,r*.86,.033)
  ring(metal,gilt,0,0,.074,r*.81,.011)
  for(let i=0;i<8;i++){
    const u=i*PI/4,dx=cos(u),dy=sin(u)
    rod(metal,i%2?brass:gilt,V(0,0,.035),V(r*.84*dx,r*.84*dy,.035),.029,.018,7)
    blob(metal,i===0?teal:gilt,r*.865*dx,r*.865*dy,.078,.021,.021,.019)
  }
  rod(metal,bronze,V(0,0,-.046),V(0,0,.09),.093,.075,20)
  rod(metal,gilt,V(0,0,.089),V(0,0,.105),.061,.052,8)
  box(metal,walnut,0,0,.106,.068,.013,.005)
  finish(metal,true)
  return hub
}

function basket(root){
  const load=group(root,loadX,0,axisZ),wicker=group(load),metal=group(load)
  rod(wicker,cedar,V(0,-.171,0),V(0,0,0),.25,.341,24)
  for(let j=0;j<24;j++){
    const a=j*PI/12
    rod(wicker,j%2?honey:brass,V(.249*cos(a),-.162,.249*sin(a)),V(.343*cos(a),0,.343*sin(a)),.014,.017,5)
  }
  for(const [y,r,c] of [[-.159,.26,brass],[-.112,.29,honey],[-.067,.314,bronze],[-.014,.343,gilt]])
    ring(wicker,c,0,y,0,r,.018).rotation.x=PI/2
  rod(wicker,teal,V(0,-.032,0),V(0,.022,0),.353,.355,36)
  for(const side of [-1,1]){
    rod(wicker,cord,V(side*.345,.008,0),V(0,hook,0),.014)
    blob(metal,gilt,side*.346,.012,0,.029,.029,.029)
  }
  ring(metal,brass,0,hook,0,eye,.012)
  box(metal,brass,0,0,.356,.104,.104,.034).rotation.z=PI/4
  finish(wicker)
  finish(metal,true)
  const jewel=lit(0xfff0ae)
  box(load,jewel,0,0,.378,.068,.068,.012).rotation.z=PI/4
  const weights=[]
  for(let i=0;i<3;i++){
    const disk=group(load,0,.022+i*.055,0),r=.22-i*.062
    rod(disk,bronze,V(0,0,0),V(0,.055,0),r,r-.012,28)
    rod(disk,0x16314b,V(0,.005,0),V(0,.043,0),r+.002,r,28)
    rod(disk,gilt,V(0,.043,0),V(0,.054,0),r,r-.004,28)
    finish(disk,true)
    weights.push(disk)
  }
  return (y,mass,on)=>{
    load.position.y=y
    for(let i=0;i<weights.length;i++)weights[i].visible=i<mass*2
    jewel.color.setHex(on?0x9dfff2:0xfff0ae)
  }
}

function winch(root){
  const drum=wheel(root,drumX,drumY,drumR),pulley=wheel(root,wheelX,wheelY,wheelR)
  const lift=basket(root)
  const rope=group(root)
  rod(rope,cord,V(feedX,drumY,axisZ),V(feedX,wheelY,axisZ),.018)
  ring(rope,cord,wheelX,wheelY,axisZ,wheelR,.018,PI)
  ring(rope,cord,drumX,drumY,axisZ,drumR,.018)
  finish(rope)
  const line=shape(root,new T.CylinderGeometry(.018,.018,1,8),cord,loadX,wheelY,axisZ)
  // Travel is measured along the two tangents and the upper semicircle.
  const up=wheelY-drumY,arc=PI*wheelR,pitch=.245
  const stitches=new T.InstancedMesh(new T.CylinderGeometry(.021,.021,.057,6),new T.MeshStandardMaterial({color:0xbb6230}),Math.ceil((up+arc+wheelY)/pitch))
  const knot=new T.Matrix4()
  stitches.instanceMatrix.setUsage(T.DynamicDrawUsage)
  stitches.frustumCulled=false
  root.add(stitches)
  return (s,on)=>{
    const y=height(s.lift),travel=y-height(0),drop=wheelY-y-hook-eye
    lift(y,s.mass,on)
    line.position.y=wheelY-drop*.5
    line.scale.y=drop
    drum.rotation.z=-travel/drumR
    pulley.rotation.z=travel/wheelR
    let n=0
    for(let d=pitch-travel%pitch;d<up+arc+drop;d+=pitch){
      if(d<up)knot.identity().setPosition(feedX,drumY+d,axisZ)
      else if(d<up+arc){
        const a=(d-up)/wheelR
        knot.makeRotationZ(-a).setPosition(wheelX-wheelR*cos(a),wheelY+wheelR*sin(a),axisZ)
      }else knot.identity().setPosition(loadX,wheelY-(d-up-arc),axisZ)
      stitches.setMatrixAt(n++,knot)
    }
    stitches.count=n
    stitches.instanceMatrix.needsUpdate=true
  }
}

function gauge(root){
  const center=height(LIFT_TARGET),frame=group(root),light=lit(0xffe184)
  const z=axisZ+.378
  for(const sign of [-1,1]){
    const y=height(LIFT_TARGET+sign*LIFT_TOLERANCE)
    box(frame,bronze,loadX,y,z-.03,.962,.04,.023)
    box(root,light,loadX,y,z,.96,.016,.014)
    for(const side of [-1,1]){
      const x=loadX+side*.48
      tri(root,light,x,y-.061,z,x,y+.061,z,x-side*.081,y,z)
      rod(frame,brass,V(x,y,z-.057),V(x,y,z+.019),.028,.025)
    }
  }
  finish(frame,true)
  const track=ring(root,0x7e5627,loadX,center,.03,.434,.014)
  const progress=shape(root,new T.RingGeometry(.411,.457,72,1,PI/2),lit(0x90fff0),loadX,center,.052)
  const glow=halo(root,0x49ffde,1.79,loadX,center,.23,.37)
  const sparks=particles(root,'SPRAY',180,0x7cfff5)
  const start=V(loadX,center-.26,.55),end=V(loadX,center+.94,.526)
  return (s,on,steady)=>{
    light.color.setHex(on?0x72ffdf:0xffe184)
    const full=s.byWind?1:s.stable
    progress.visible=track.visible=glow.visible=on
    progress.geometry.setDrawRange(0,6*Math.round(progress.geometry.index.count*full/6))
    glow.material.opacity=.22+.46*full
    sparks(s.t,on&&!steady?.5+full*.7:0,full,start,end)
  }
}

// Tapered streamlines keep their arrowheads in reduced-motion mode.
function gust(root){
  const flow=particles(root,'STREAM',250,0x7ceeff)
  const from=V(-2.145,1.13,-.61),to=V(-.92,1.42,.93)
  const ink=lit(0x9ef9ff)
  ink.transparent=true
  ink.depthWrite=false
  const ribbons=[]
  const count=28
  for(let i=0;i<3;i++){
    const geo=new T.PlaneGeometry(1,1,count,1)
    geo.attributes.position.setUsage(T.DynamicDrawUsage)
    const mesh=shape(root,geo,ink)
    mesh.frustumCulled=false
    ribbons.push(geo.attributes.position)
  }
  return (s,t,steady)=>{
    ink.opacity=.36+.46*s.air
    flow(t,steady?0:.38+s.air,.5,from,to)
    for(const [i,points] of ribbons.entries()){
      const sweep=(t*.61+i*.365)%1
      for(let k=0;k<=count;k++){
        const f=k/count,u=.53*sweep+f*.47
        const x=-2.17+u*(i===1?1.38:1.11)
        const y=1.22+i*.438+.16*u+.075*sin(8*u+1.6*i-2*t)
        const z=-.714+u*1.763
        const w=(.55+.69*s.air)*(k<count-4?.016*Math.sqrt(f):.014*(count-k))
        points.setXYZ(k,x,y+w,z)
        points.setXYZ(k+count+1,x,y-w,z)
      }
      points.needsUpdate=true
    }
  }
}

export function windBench(root){
  frame(root)
  const sail=rig(root),raise=winch(root),mark=gauge(root),blow=gust(root)
  return (s,steady)=>{
    if(s.phase!=='winch')return
    const t=steady?0:s.t,on=s.stable>0||s.byWind
    sail(s.sail*PI/180,s.air,t)
    raise(s,on)
    mark(s,on,steady)
    blow(s,t,steady)
  }
}
