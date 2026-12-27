import {T,V,group,shape,stone,disc,box,link,stroke,tri,fix,wood,honey,jade} from '../craft.js'
import {floor,R} from '../roam.js'
import {cx,cz,span,wire,bellSize,response,sway,panes,dove,poolX,poolZ,keyLight,keyTravel,
  elapsed,flight,wingBeat,perch,perchY,spill,inlay,inlayColor} from './1-paper.js'

function cord(parent,compact,offsets){
  const frame=group(parent)
  frame.name='Echo Plaza • carved uprights'
  // Slender supports stay outside the bell ropes and the door to the tower.
  for(const side of [-1,1]){
    const x=side*span
    link(frame,wood,[x,-.6,0],[x,3.43,0],.052,.036,7)
    disc(frame,jade,x,-.11,0,.083,1.06,.123,8)
    disc(frame,honey,x,.381,0,.111,.052,.111,8)
    disc(frame,wood,x,3.34,0,.075,.163,.076,8)
    disc(frame,honey,x,3.424,0,.09,.039,.095,8)
    stone(frame,0xf1a34d,x,3.521,0,.071,.115,.071)
    link(frame,0xbd6c47,[x,3.08,0],[x-side*.31,3.233,0],.027,.017)
    if(!compact){
      for(let k=0;k<3;k++)disc(frame,k===1?0xeca352:0xf8d698,x,.248-.118*k,0,.096,.028,.096,8)
      box(frame,0xa56838,x,3.283,.07,.105,.102,.035).rotation.z=Math.PI/4
    }
  }
  const samples=[]
  for(let j=0;j<=12;j++){
    const x=span*(j/6-1)
    samples.push([x,wire(x),0])
  }
  stroke(frame,0x793f30,samples,.021)
  if(!compact)stroke(frame,0xf9b866,samples.map(([x,y])=>[x,y+.014,.012]),.009)
  for(const {x,y} of offsets)link(frame,wood,[x,y,0],[x,wire(x),0],.011)
  return fix(frame)
}

function copper(compact){
  const body=new T.Group(),n=compact?9:14
  const rim=[[.316,-.754],[.387,-.738],[.389,-.694],[.305,-.615],[.248,-.492],
    [.217,-.285],[.162,-.188],[.076,-.145],[.061,-.079],[0,-.059]]
  shape(body,new T.LatheGeometry(rim.map(p=>new T.Vector2(...p)),n),0xd47a39)
  disc(body,0x753929,0,-.752,0,.357,.029,.331,n)
  disc(body,0xfdb454,0,-.704,0,.387,.026,.401,n)
  disc(body,0xf2a359,0,-.299,0,.223,.031,.235,n)
  disc(body,0x914638,0,-.052,0,.033,.124,.06,7)
  stone(body,0x683338,0,-.811,0,.088,.099,.088)
  fix(body)
  const bell=body.children.find(m=>m.isMesh)
  bell.material.metalness=.19
  bell.material.roughness=.46
  bell.material.side=T.FrontSide
  bell.material.transparent=true
  return bell
}

// Two polished facets follow the curved shoulder and lip, rather than a
// billboard sparkle. They stay on the casting in every camera direction.
function glintGeometry(){
  const p=[]
  function strip(hi,lo,r0,r1,a,b,n){
    for(let i=0;i<n;i++){
      const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
      const x=Math.sin(u),xx=Math.sin(v),z=Math.cos(u),zz=Math.cos(v)
      p.push(r0*x,hi,r0*z,r1*x,lo,r1*z,r0*xx,hi,r0*zz,
        r0*xx,hi,r0*zz,r1*x,lo,r1*z,r1*xx,lo,r1*zz)
    }
  }
  strip(-.323,-.49,.234,.258,-.804,-.532,2)
  strip(-.49,-.602,.258,.311,-.804,-.66,2)
  strip(-.685,-.718,.404,.416,-1.09,.45,9)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  return geo
}

function cutLight(root,faces,order){
  const positions=[],colors=[],color=new T.Color()
  for(const face of faces){
    color.set(face[0])
    const outline=face.slice(1).map(([x,z])=>new T.Vector2(x,z))
    for(const triangle of T.ShapeUtils.triangulateShape(outline,[])){
      for(const j of triangle){
        positions.push(outline[j].x,0,outline[j].y)
        colors.push(color.r,color.g,color.b)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    side:T.DoubleSide,toneMapped:false,forceSinglePass:true})
  const mesh=shape(root,geo,mat,0,0,0)
  mesh.renderOrder=order
  return mesh
}

function glassOnTiles(place){
  const anchor=place(poolX,poolZ,true)
  anchor.name='Bell Tower • the Quiet Key'
  // This lies on the sloping floor, below every prop and the two children.
  const slope=group(anchor,0,.067,0)
  slope.rotation.x=Math.atan(.2)
  slope.scale.z=Math.hypot(1,.2)
  const glow=group(slope)
  const iris=cutLight(glow,panes,2),bird=cutLight(glow,dove,3)
  const prism=cutLight(glow,spill,2)
  return (r,t,still)=>{
    const on=keyLight(r,still),travel=keyTravel(r,still)
    const a=(still?0:.035*Math.sin(.626*t))+.039*r.x
    glow.position.x=Math.sin(a)*.43
    glow.position.z=Math.sin(a)*.25
    glow.rotation.y=-a
    iris.scale.setScalar(.93+.07*on)
    iris.material.opacity=.38+.095*on
    prism.visible=bird.visible=on>.006
    if(bird.visible){
      prism.material.opacity=.6*on
      // First catch the light at the key in Lía's hand. Then let it glide
      // down the floor into the stained-glass rose, leaving a trail of light.
      bird.position.set(1.94*travel,0,.67*travel)
      bird.scale.setScalar(1.18-.61*travel)
      bird.material.opacity=.94*on
    }
  }
}

function hammeredPath(globe){
  const positions=[],color=new T.Color()
  const geo=new T.BufferGeometry()
  for(const tile of inlay)for(const i of [0,1,2,0,2,3]){
    const [x,z]=tile[i],a=x/R,b=z/R,radius=R+floor(1,x,z)+.036
    positions.push(radius*Math.cos(b)*Math.sin(a),radius*Math.cos(b)*Math.cos(a),radius*Math.sin(b))
  }
  const tint=new T.BufferAttribute(new Float32Array(positions.length),3)
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',tint)
  const path=shape(globe,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}),0,0,0)
  path.name='Corn Seller Street • inlaid copper'
  path.userData.solidFloor=true
  let last
  return (r,still)=>{
    const age=elapsed(r,1,still)
    if(last===age)return
    last=age;path.visible=age>=0
    if(!path.visible)return
    let drawn=0
    for(let j=0;j<inlay.length;j++){
      const shade=inlayColor(age,j)
      if(!shade)break
      color.set(shade)
      for(let k=0;k<6;k++)tint.setXYZ(drawn++,color.r,color.g,color.b)
    }
    tint.needsUpdate=true
    geo.setDrawRange(0,drawn)
  }
}

function doveRoof(place){
  const start=place(-14.25,-3.16),cord=place(perch,-4.74)
  start.updateMatrix();cord.updateMatrix()
  const local=start.matrix.clone().invert().multiply(cord.matrix)
  const end=V(-1.02,perchY+.012,0).applyMatrix4(local)
  const tilt=new T.Quaternion().setFromRotationMatrix(local),up=new T.Quaternion()
  const motion=group(start),bird=group(motion),body=group(bird),wings=[]
  motion.name='Dove Roof • listener'
  stone(body,0xffedcd,0,.18,0,.294,.145,.116)
  stone(body,0xfff7df,.212,.31,0,.119,.123,.106)
  stone(body,honey,.346,.3,0,.094,.041,.042)
  for(const side of [-1,1]){
    stone(body,0x492d39,.25,.33,side*.087,.021,.023,.016)
    link(body,0xab6144,[.047,0,side*.049],[.021,.124,side*.049],.014)
    tri(body,0xffcd86,-.094,.19,0,-.468,.12,side*.127,-.439,.194,0)
    const wing=group(bird,.027,.242,side*.052)
    tri(wing,0xfff6d2,.158,0,0,-.18,0,0,-.102,.045,side*.45)
    tri(wing,0xffda8b,.158,0,0,-.102,.045,side*.45,.041,.025,side*.588)
    tri(wing,0x93d5c9,-.18,0,0,-.312,.015,side*.335,-.102,.045,side*.45)
    fix(wing);wings.push(wing)
  }
  fix(body)
  return (r,t,still)=>{
    motion.visible=!!(r.found&4)
    if(!motion.visible)return
    const u=flight(r,still),arc=Math.sin(Math.PI*u)
    const beat=wingBeat(u)
    motion.position.set(.12*(1-u)+end.x*u-.57*arc,
      1.03*(1-u)+end.y*u+1.31*arc+.052*beat,
      end.z*u-.16*arc)
    motion.quaternion.slerpQuaternions(up,tilt,u)
    bird.rotation.y=Math.PI*(1+T.MathUtils.smoothstep(u,.72,1))
    bird.rotation.z=.21*arc*Math.cos(Math.PI*u)
    bird.position.y=still?0:.009*Math.sin(t*2.26)
    const lift=-.45+arc*.88+beat*.71
    wings[0].rotation.x=lift;wings[1].rotation.x=-lift
  }
}

export function scene({globe,place,compact}){
  const stage=place(cx,cz)
  stage.name='Echo Plaza • copper chimes'
  const count=compact?5:7
  const offsets=Array.from({length:count},(_,j)=>{
    const x=2.832*(j/(count-1)-.5)
    return {x,y:wire(x)-.117,size:bellSize(x)}
  })
  cord(stage,compact,offsets)
  const cast=copper(compact)
  const bells=new T.InstancedMesh(cast.geometry,cast.material,count)
  const edges=new T.InstancedMesh(glintGeometry(),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false}),count)
  edges.renderOrder=1
  stage.add(bells,edges)
  const matrix=new T.Object3D(),pt=V(),color=new T.Color()
  const amber=new T.Color(0xc27f41),white=new T.Color(0xfff5bd)
  const inside=glassOnTiles(place),path=hammeredPath(globe),listener=doveRoof(place)
  bells.instanceMatrix.setUsage(T.DynamicDrawUsage)
  edges.instanceMatrix.setUsage(T.DynamicDrawUsage)
  bells.castShadow=true
  // Instance bounds include the full swing, even in reduced motion.
  bells.boundingSphere=new T.Sphere(V(0,2.98,0),1.96)
  edges.boundingSphere=bells.boundingSphere.clone()
  return (r,t,cam,dt,still)=>{
    if(r.zone==='inside'){inside(r,t,still);return}
    path(r,still)
    listener(r,t,still)
    const near=Math.abs(r.x)<8
    if(!near&&!r.panorama&&!r.cinematic&&bells.instanceColor)return
    const eye=cam.position,reach=Math.max(.001,Math.hypot(eye.x,eye.z))
    const chest=r.y+.87+(r.air||0),slope=(eye.y-chest)/reach
    let through=0
    stage.updateWorldMatrix(true,false)
    for(let j=0;j<count;j++){
      const {x,y,size}=offsets[j]
      const shine=response(r,t,x,still)
      matrix.position.set(x,y,0)
      matrix.rotation.z=sway(t,x,shine,still,r)
      matrix.scale.setScalar(size)
      matrix.updateMatrix()
      bells.setMatrixAt(j,matrix.matrix);edges.setMatrixAt(j,matrix.matrix)
      bells.setColorAt(j,color.setRGB(1+shine*.91,1+shine*1.38,1+shine*1.15))
      edges.setColorAt(j,color.lerpColors(amber,white,shine))
      // The main occlusion pass handles the posts. Instances need their
      // own check for the bells when someone passes behind the cord.
      if(!r.panorama&&near){
        pt.set(x,y-.42*size,0).applyMatrix4(stage.matrixWorld)
        const depth=(pt.x*eye.x+pt.z*eye.z)/reach
        if(depth<0||depth>reach)continue
        const side=Math.abs(pt.x*eye.z-pt.z*eye.x)/reach
        const height=Math.abs(pt.y-chest-depth*slope)
        through=Math.max(through,Math.min(1,(1.59-side)*3,(1.47-height)*3))
      }
    }
    bells.material.opacity=edges.material.opacity=1-through*.95
    bells.castShadow=through<.8
    bells.instanceMatrix.needsUpdate=edges.instanceMatrix.needsUpdate=true
    bells.instanceColor.needsUpdate=edges.instanceColor.needsUpdate=true
  }
}
