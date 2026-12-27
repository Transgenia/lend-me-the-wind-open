import * as T from 'three'
import {visitTrack,visitLight,wingPoint,finLight,finShade,ice,teal,gold,cream,lilac,rose} from './stars-paths.js'

const {sin,cos,PI}=Math,tau=2*PI
const navy=0x253359,indigo=0x384781,sky=0x579cbb,turquoise=0x277d98
const white=0xfffae6,sand=0xe2ab79,clay=0xd46b46,plum=0x694667

// Each visitor is two draws: one solid faceted body, one translucent set
// of trails. Attribute storage is kept for the lifetime of the passage.
function batch(parent,name,light){
  const geo=new T.BufferGeometry(),colors=new Map()
  const count=light?2560:2048
  const pos=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage)
  const rgb=new T.BufferAttribute(new Float32Array(4*count),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos);geo.setAttribute('color',rgb)
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,
    transparent:true,depthWrite:!light,blending:light?T.AdditiveBlending:T.NormalBlending})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.name=name;mesh.frustumCulled=false
  if(light)mesh.renderOrder=1
  parent.add(mesh)
  let n=0
  function vertex(x,y,z,color,alpha=1){
    let ink=colors.get(color)
    if(!ink){ink=new T.Color(color);colors.set(color,ink)}
    pos.setXYZ(n,x,y,z);rgb.setXYZW(n++,ink.r,ink.g,ink.b,alpha)
  }
  function finish(opacity){
    geo.setDrawRange(0,n)
    mat.opacity=opacity
    for(const attr of [pos,rgb]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,attr.itemSize*n)
      attr.needsUpdate=true
    }
    n=0
  }
  return {mesh,vertex,finish}
}

function lightPen(vertex){
  let halfH=0,axis=0
  function ink(x,y,z,color,a){
    vertex((x-.5)*z,(halfH-y)*z,-axis*z,color,a)
  }
  return {
    frame(h,focal){halfH=h*.5;axis=focal},
    line(x,y,a,b,r,s,color,alpha,z,w){
      const d=Math.hypot(a-x,b-y)
      if(d<1e-9)return
      const dx=(b-y)/d,dy=(x-a)/d
      ink(x-r*dx,y-r*dy,z,color,alpha);ink(x+r*dx,y+r*dy,z,color,alpha);ink(a-s*dx,b-s*dy,w,color,alpha)
      ink(a-s*dx,b-s*dy,w,color,alpha);ink(x+r*dx,y+r*dy,z,color,alpha);ink(a+s*dx,b+s*dy,w,color,alpha)
    },
    pin(x,y,r,color,a,z,angle){
      for(let k=0;k<8;k++){
        const first=angle+k*PI/4,next=first+PI/4,m=k%2?.19:1,n=k%2?1:.19
        ink(x,y,z,color,a)
        ink(x+m*r*cos(first),y+m*r*sin(first),z,color,a*.71)
        ink(x+n*r*cos(next),y+n*r*sin(next),z,color,a*.71)
      }
    },
    glow(x,y,w,h,angle,color,a,z){
      const c=cos(angle),s=sin(angle)
      for(let k=0;k<16;k++){
        const p=tau*k/16,q=tau*(k+1)/16
        const ax=w*cos(p)*c-h*sin(p)*s,ay=w*cos(p)*s+h*sin(p)*c
        const bx=w*cos(q)*c-h*sin(q)*s,by=w*cos(q)*s+h*sin(q)*c
        const x1=x+.36*ax,y1=y+.36*ay,x2=x+.36*bx,y2=y+.36*by
        ink(x,y,z,color,a);ink(x1,y1,z,color,a*.39);ink(x2,y2,z,color,a*.39)
        ink(x1,y1,z,color,a*.39);ink(x+ax,y+ay,z,color,0);ink(x2,y2,z,color,a*.39)
        ink(x2,y2,z,color,a*.39);ink(x+ax,y+ay,z,color,0);ink(x+bx,y+by,z,color,0)
      }
    }
  }
}

function solidPen(vertex){
  function tri(a,b,c,ink){
    vertex(a[0],a[1],a[2],ink);vertex(b[0],b[1],b[2],ink);vertex(c[0],c[1],c[2],ink)
  }
  function quad(a,b,c,d,ink,shade=ink){tri(a,b,c,ink);tri(c,d,a,shade)}
  function jewel(x,y,z,w,h,d,ink,shade=ink){
    const top=[x,y+h,z],bottom=[x,y-h,z]
    const rim=[[x+w,y,z],[x,y,z+d],[x-w,y,z],[x,y,z-d]]
    for(let k=0;k<4;k++)quad(top,rim[k],bottom,rim[(k+1)%4],k<2?ink:shade,shade)
  }
  // Cross sections are drawn from the keel to the canopy (saucer) or
  // from the engine to the tip (scout). Radial panels catch different hues.
  function lathe(profile,n,longitudinal=false,cy=0,cz=0){
    let previous
    for(const [axis,r,lit,mid,dark] of profile){
      const loop=[]
      for(let k=0;k<n;k++){
        const a=tau*k/n
        loop.push(longitudinal?[axis,cy+r*cos(a),cz+r*sin(a)]:[r*cos(a),axis,r*sin(a)])
      }
      if(previous)for(let k=0;k<n;k++){
        const i=(k+1)%n,l=cos(tau*(k+.5)/n-(longitudinal?.85:2.18))
        quad(previous[k],previous[i],loop[i],loop[k],l>.5?lit:l>-.18?mid:dark,l>.56?lit:l>.08?mid:dark)
      }
      previous=loop
    }
  }
  return {tri,quad,jewel,lathe}
}

function comet(f,{tri,jewel}){
  // Two irregular caps turn at a different rate from the trailing ice.
  const spine=[.18,.36,.97],base=[-.16,-.14,-.88]
  const rim=Array.from({length:9},(_,i)=>{
    const a=i*tau/9,r=.87+.13*sin(i*4.65)
    return [r*cos(a),r*sin(a),.23*cos(i*2.7)]
  })
  for(let i=0;i<9;i++){
    const a=rim[i],b=rim[(i+1)%9]
    tri(spine,a,b,[cream,white,ice,white][i%4]);tri(base,b,a,[ice,teal,lilac][i%3])
  }
  for(let k=0;k<5;k++){
    const a=1.94*k+f.u*2
    jewel(1.3*cos(a),1.27*sin(a),.67*cos(k),.113,.16,.12,k%2?cream:ice,sky)
  }
}

function saucer(f,{jewel,lathe,tri}){
  lathe([[-.30,0],[-.245,.29,ice,teal,sky],[-.18,.58,plum,navy,indigo],
    [-.071,.945,turquoise,indigo,navy],[-.028,1,sand,clay,plum],
    [.027,1,cream,gold,sand],[.084,.875,cream,sand,clay],
    [.159,.51,ice,sky,turquoise],[.191,.48,white,cream,sand],
    [.35,.405,teal,turquoise,indigo],[.48,.285,ice,teal,turquoise],
    [.525,.103,white,ice,teal],[.534,0,white,cream,ice]],20)
  // A travelling row of cabin lights, polished canopy and tiny aerial.
  for(let k=0;k<12;k++){
    const a=k*tau/12,pulse=.5+.5*sin(3*a-f.u*tau*4),r=.042+.014*pulse
    jewel(.984*cos(a),.045,.984*sin(a),r,.043,r,pulse>.55?white:gold,pulse>.55?gold:rose)
  }
  const look=.045*sin(PI*f.u)+f.nod*.033
  for(const sign of [-1,1]){
    const x=.03+look+sign*.094
    jewel(x,.302,.453,.057,.072-.039*f.nod,.034,navy,indigo)
    jewel(x+.009,.316,.482,.014,.014,.012,white,ice)
  }
  tri([-.313,.31,.312],[-.178,.458,.281],[-.251,.344,.374],white)
  tri([.024,.485,0],[.112,.485,0],[.07,.734,0],gold)
  jewel(.07,.73,0,.065,.069,.065,cream,rose)
}

function nova(f,{tri}){
  const star=(x,y,z,r,n,angle,top,side)=>{
    if(r<.001)return
    const a=[x,y,z+r*.43],b=[x,y,z-r*.43]
    const edge=i=>{
      const t=i*PI/n+angle,d=i%2?.318*r:r
      return [x+cos(t)*d,y+sin(t)*d,z]
    }
    let previous=edge(0)
    for(let k=1;k<=2*n;k++){
      const next=edge(k)
      tri(a,previous,next,k%2?top:side);tri(b,next,previous,side);previous=next
    }
  }
  const x=f.dx/f.r,y=-f.dy/f.r,spin=tau*f.u
  star(-x,-y,.38*sin(spin),.87*f.pair,5,spin,white,ice)
  star(x,y,-.38*sin(spin),.97*f.pair,6,-spin,cream,gold)
  star(0,0,.22,(.70+.46*f.tint)*(1-f.pair),8,spin*.38,white,cream)
}

function scout(f,{lathe,tri,jewel,quad}){
  lathe([[-.76,0],[-.74,.143,teal,sky,indigo],[-.53,.169,clay,plum,navy],
    [-.37,.247,white,sand,clay],[-.23,.25,gold,clay,plum],[.35,.231,white,cream,sand],
    [.63,.15,ice,sky,indigo],[.85,.085,white,cream,sand],[.92,0,gold,clay,plum]],12,true)
  for(const side of [-1,1]){
    const y=.233*side
    lathe([[-.74,0],[-.707,.10,ice,teal,sky],[-.57,.092,indigo,navy,navy],
      [-.506,.102,gold,clay,plum],[-.096,.077,white,sand,clay],[.013,0,ice,teal,indigo]],8,true,y,-.013)
    // Two gold-ribbed wings swing open around the engine housings.
    const span=.15+.49*f.wings
    const edge=(u,v)=>[-.36-.305*v+.52*u,y+span*side*v,-.014+v*(.32-.23*f.wings)]
    quad(edge(-.03,0),edge(1.03,0),edge(1.03,1),edge(-.03,1),sand,gold)
    for(let k=0;k<3;k++)for(let j=0;j<3;j++){
      const pane=(a,b)=>{
        const pos=edge((k+a)/3,(j+b)/3)
        pos[2]+=.018
        return pos
      }
      quad(pane(.05,.06),pane(.94,.06),pane(.94,.94),pane(.05,.94),k===j?teal:sky,indigo)
    }
    jewel(...edge(.08,1),.037,.03,.04,side>0?rose:ice,cream)
    tri([-.58,y,0],[-.64,y*1.6,.02],[-.22,y,.024],clay)
  }
  for(let k=0;k<3;k++)jewel(-.21+k*.175,.031,.244,.043,.058,.03,k%2?gold:ice,sky)
  jewel(.45,.139,.171,.16,.098,.077,teal,turquoise)
  jewel(.52,.119,.219,.07,.047,.048,white,ice)
}

function manta(f,{quad,jewel,tri}){
  for(const sign of [-1,1]){
    let rim
    for(let k=0;k<=10;k++){
      const row=[]
      for(let j=0;j<=5;j++)row.push(wingPoint(f,sign,k/10,j/5))
      if(rim)for(let j=0;j<5;j++){
        quad(rim[j],row[j],row[j+1],rim[j+1],finLight[j],finShade[j])
      }
      rim=row
    }
    for(let k=0;k<8;k++){
      const [x,y,z]=wingPoint(f,sign,.18+k*.094,.26+.11*sin(k*2))
      const d=.024+.022*(.5+.5*cos(f.flap-1.3*k))
      jewel(x,y,z+.022,d,d*.81,d,k%2?white:gold,k%2?teal:sand)
    }
    const y=sign*.121
    tri([.37,y,.135],[.72,y*1.38,.053],[.528,y*.66,.19],teal)
    tri([.494,y,.135],[.72,y*1.38,.053],[.61,y*1.62,.062],ice)
    jewel(.35,y,.214,.035,.029,.022,cream,gold)
  }
}

const shapes=[comet,saucer,nova,scout,manta]
export function starVisits(scene){
  const track=visitTrack()
  let root,body,glints,pen,lights,relative,rotation
  return (cue,cam,boat)=>{
    const f=track(cue,cam?.aspect)
    if(!f){if(root)root.visible=false;return}
    if(!root){
      root=new T.Group();root.name='Star visitors';scene.add(root)
      body=batch(root,'Folded visitor',false);glints=batch(root,'Stellar wake',true)
      pen=solidPen(body.vertex);lights=lightPen(glints.vertex)
      relative=new T.Vector3();rotation=new T.Quaternion()
    }
    root.visible=true
    // The boat and camera share the scene's coordinates. Resolve the actual
    // vessel plane, so a change of lens does not detach the reflected light.
    const distance=-relative.copy(boat.position).sub(cam.position).applyQuaternion(rotation.copy(cam.quaternion).invert()).z
    const focal=cam.zoom/(2*Math.tan(cam.fov*PI/360)*cam.aspect)
    root.position.copy(cam.position);root.quaternion.copy(cam.quaternion)
    root.scale.setScalar(distance/focal)
    const model=body.mesh
    model.position.set((f.x-.5)*f.depth,(.5*f.h-f.y)*f.depth,-f.depth*focal)
    const radius=f.r*f.depth
    model.scale.set(f.index===2?radius:f.face*radius,radius,radius)
    if(f.index===2)model.rotation.set(0,0,0)
    else model.rotation.set(f.tilt,f.yaw,-f.bank,'ZXY')
    shapes[f.index](f,pen)
    body.finish(f.weight)
    lights.frame(f.h,focal)
    visitLight(f,lights);visitLight(f,lights,true)
    glints.finish(f.weight)
  }
}
