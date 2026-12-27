// The first trickle. The street already has its wheel, gates and trough.
// A relief sits on the existing lintel, and the water follows its stonework.
import {T,group,shape,box,disc,fix,PI,sin,cos} from '../craft.js'
import {floor as ground,R} from '../roam.js'
import {silhouette,relief,reflection,flow,shine,smooth,glimmer,reflectedX,reflectedZ,
  elapsed,rillX,rillZ,jarArc,fillAt,poolX,poolZ,sunAt,sunStrips} from './2-paper.js'

const rise=.88
function batch(parent,xyz,faces,colors,glass=false){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,colors.length===xyz.length?3:4))
  geo.setIndex(faces)
  const pigment=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,
    side:glass?T.FrontSide:T.DoubleSide,transparent:glass,depthWrite:!glass})
  return shape(parent,geo,pigment,0,0,0)
}
function outline(pts){
  const points=[]
  for(let k=0;k<pts.length;k+=2)points.push(new T.Vector2(pts[k],pts[k+1]))
  return points
}
function parapet(root){
  const stone=group(root)
  box(stone,0x84533d,0,3.033,-.085,4.77,.122,.445)
  box(stone,0xffcb83,0,3.052,.15,4.81,.064,.092)
  const edge=new T.Shape(outline(silhouette))
  const carving=new T.ExtrudeGeometry(edge,{depth:.33,bevelThickness:.018,bevelSize:.022,bevelSegments:1})
  shape(stone,carving,0xd18a50,0,3.084,-.191).scale.y=rise
  // The central lip projects just beyond the existing coping.
  box(stone,0x277f80,0,3.018,.186,.155,.157,.058)
  box(stone,0xffce77,0,3.086,.189,.246,.044,.09)
  for(const x of [-2.12,2.12]){
    box(stone,0x995236,x,2.603,-.109,.22,.198,.191)
    box(stone,0xf0bc79,x,2.675,-.109,.29,.06,.25)
    disc(stone,0x1c7680,x,2.329,.102,.117,.149,.061,10)
    disc(stone,0xf6bd64,x,2.393,.102,.132,.03,.132,10)
    disc(stone,0xf6bd64,x,2.252,.102,.074,.026,.074,10)
  }
  fix(stone)
}

// A single batch for the inlaid ceramic. The second use of the same cut
// pattern is a translucent reflection parallel to the sloping tiled floor.
function glaze(root,echo){
  const xyz=[],rgb=[],faces=[],cuts=[]
  for(const part of echo?reflection:relief){
    const start=xyz.length/3,pts=outline(part.xy)
    const tint=new T.Color(part.color)
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[])){
      if(echo)faces.push(start+a,start+c,start+b)
      else faces.push(start+a,start+b,start+c)
    }
    for(const p of pts){
      if(echo)xyz.push(p.x,p.y,part.layer)
      else xyz.push(p.x,3.084+p.y*rise,.164+part.layer*.0045)
      rgb.push(tint.r,tint.g,tint.b);if(echo)rgb.push(1)
    }
    cuts.push({start,end:xyz.length/3,at:.08+.18*Math.abs(pts[0].x),tint,body:part.layer>=3})
  }
  const mesh=batch(root,xyz,faces,rgb,echo)
  const {position,color}=mesh.geometry.attributes
  if(echo){
    mesh.name='Cisterns · reflected fish'
    position.setUsage(T.DynamicDrawUsage)
    mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.3,-1.27),2.62)
    color.setUsage(T.DynamicDrawUsage)
    return (r,t,still)=>{
      const age=elapsed(r,2,still)
      mesh.material.opacity=glimmer(r,still)
      const left=smooth(.08,.95,age),right=smooth(.74,1.61,age)
      for(let k=0;k<xyz.length;k+=3){
        const x=xyz[k],y=xyz[k+1],z=reflectedZ(x,y,t)
        const u=x<0?left:right
        const dx=age<0?0:Math.sign(x)*(1-u)*.47
        position.setXYZ(k/3,reflectedX(x,y,t)+dx,.024-.2*z+xyz[k+2]*.001,z)
        color.setW(k/3,u)
      }
      position.needsUpdate=color.needsUpdate=true
    }
  }
  mesh.name='Cisterns · fired glaze'
  color.setUsage(T.DynamicDrawUsage)
  return (amount,t)=>{
    for(let i=0;i<cuts.length;i++){
      const part=cuts[i],c=part.tint
      const wet=shine(part.at,t,amount)
      const light=part.body?.37+.74*wet:.75+.24*wet
      for(let k=part.start;k<part.end;k++)color.setXYZ(k,c.r*light,c.g*light,c.b*light)
    }
    color.needsUpdate=true
  }
}

// Five cross-section samples let a fine white thread run inside a much
// darker blue groove. Depth changes at the cornice and the rim of the trough.
function spill(root,compact){
  const xyz=[],rgb=[],faces=[],samples=[]
  const arc=compact?17:29,leg=compact?6:11,total=arc+leg
  for(const side of [-1,1]){
    for(let i=0;i<=total;i++){
      const a=Math.min(i/arc,1)*PI/2,drop=Math.max(i-arc,0)/leg
      const at=.163+.804*i/total
      for(let k=0;k<5;k++){
        const radius=1.637+(k-2)*.025
        const x=side*radius*sin(a),y=1.325+radius*cos(a)-.982*drop
        const z=.044+.082*smooth(2.58,2.685,y)+.103*smooth(2.84,2.911,y)
        const n=xyz.length/3
        if(i&&k)faces.push(n-6,n-1,n,n,n-5,n-6)
        xyz.push(x,y,z);rgb.push(0,0,0)
        samples.push(at,k===2?1:k===1||k===3?.32:0)
      }
    }
    for(let j=0;j<3;j++){
      const x=side*1.637,z=.01+j*.102,w=.48-j*.061,n=xyz.length/3
      xyz.push(x-w,.339,z,x-.07,.341,z+.028,x+w,.339,z-.018,x+.13,.34,z-.024)
      faces.push(n,n+1,n+2,n,n+2,n+3)
      for(let k=0;k<4;k++){
        rgb.push(0,0,0)
        samples.push(k%2?.972:1.041,k%2?.96:.23)
      }
    }
  }
  const mesh=batch(root,xyz,faces,rgb)
  mesh.name='Cisterns · first thread'
  const {color}=mesh.geometry.attributes
  color.setUsage(T.DynamicDrawUsage)
  return (amount,t)=>{
    for(let i=0;i<samples.length;i+=2){
      const s=samples[i],light=samples[i+1]*shine(s,t,amount)
      color.setXYZ(i/2,.009+.84*light*light,.106+.98*light,.147+.77*light)
    }
    color.needsUpdate=true
  }
}

// The two old side jets in streetWater end above their stone trays. A
// narrowing veil connects each one to a glazed spout below its keystone.
function sideFalls(root,compact){
  const xyz=[],rgba=[],faces=[],steps=compact?11:19
  for(const side of [-1,1]){
    for(let j=0;j<=steps;j++){
      const v=j/steps,y=2.243-1.908*v
      const width=.055/(1+2*v)+.062*v**12
      for(let k=0;k<5;k++){
        const n=xyz.length/3
        xyz.push(side*(2.12+(k-2)*width),y,.136+.016*v)
        rgba.push(.18,.87,.84,0)
        if(j&&k)faces.push(n-6,n-1,n,n,n-5,n-6)
      }
    }
  }
  // Sunlight from the terrace is split by the three sections of the trough.
  const firstSun=xyz.length/3
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const x=(j-1)*1.1,z=.025+k*.087,w=k===1?.221:.133,n=xyz.length/3
    xyz.push(x-w,.349,z,x,.349,z+.033,x+w,.349,z-.005,x-.035,.349,z-.028)
    faces.push(n,n+1,n+2,n,n+2,n+3)
    for(let q=0;q<4;q++)rgba.push(1,k===1?.94:.62,.21,0)
  }
  const mesh=batch(root,xyz,faces,rgba,true)
  mesh.name='Cisterns · side spouts'
  mesh.material.side=T.DoubleSide;mesh.material.forceSinglePass=true
  const color=mesh.geometry.attributes.color
  color.setUsage(T.DynamicDrawUsage)
  return (amount,t,sunAge)=>{
    mesh.visible=amount>0||sunAge>=0
    if(!mesh.visible)return
    for(let i=0;i<firstSun;i+=5){
      const v=(i/5%(steps+1))/steps
      const wet=smooth(.41+.36*v,.62+.33*v,amount)
      const sun=(.5+.5*cos(t*3.72-15*v**.68))**8
      const strength=.82*wet
      color.setW(i+1,.26*strength)
      color.setXYZW(i+2,.17+.71*sun,.84+.15*sun,.87+.08*sun,strength)
      color.setW(i+3,.38*strength)
    }
    for(let i=firstSun;i<color.count;i++){
      const j=Math.floor((i-firstSun)/12)
      color.setW(i,sunAt(sunAge,j)*(.79+.18*cos(t*1.51+(i-firstSun)*.23)))
    }
    color.needsUpdate=true
  }
}
function slivers(root){
  const xyz=[],rgba=[],faces=[]
  for(let k=0;k<8;k++){
    const n=k*4
    faces.push(n,n+1,n+2,n,n+2,n+3)
    for(let j=0;j<4;j++){xyz.push(0,0,0);rgba.push(.32,.95,.84,.84)}
  }
  // Low, feathered washes refracted from the outer two water tanks.
  for(const side of [-1,1]){
    for(let j=0;j<=6;j++){
      const v=j/6,z=-2.46+2.12*v
      for(let i=0;i<5;i++){
        const n=xyz.length/3,u=(i-2)*.5
        const x=side*(1.3+.32*v)+(.37+.78*v)*u
        xyz.push(x,.021-.2*z,z)
        rgba.push(.11,.74,.72,.46*sin(v*PI)*(1-u*u))
        if(i&&j)faces.push(n-6,n-1,n,n,n-5,n-6)
      }
    }
  }
  const mesh=batch(root,xyz,faces,rgba,true)
  mesh.name='Cisterns · refracted light'
  const p=mesh.geometry.attributes.position
  p.setUsage(T.DynamicDrawUsage)
  mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.31,-1.31),3.13)
  return (r,t,still)=>{
    const age=elapsed(r,2,still)
    mesh.material.opacity=glimmer(r,still)
    for(let k=0;k<8;k++){
      const j=k%4,side=k<4?-1:1,sweep=1-smooth(.12,1.22,age)
      const x=side*(1.15+.2*j+.13*sin(t*.93+j)+(side<0?1.14*sweep:0)),z=-1.81+.31*j
      const w=.273+.146*sin(t*1.72+j*4),y=.038-.2*z
      p.setXYZ(k*4,x-w,y,z)
      p.setXYZ(k*4+1,x-.054,y-.006,z+.03)
      p.setXYZ(k*4+2,x+w,y+.002,z-.01)
      p.setXYZ(k*4+3,x+.034,y+.004,z-.02)
    }
    p.needsUpdate=true
  }
}
// The spill is set into the same curved tiles as the walker. Its final
// bend slips beneath the existing left-hand stone tray.
function surface(xyz,x,z,h){
  const rad=R+ground(2,x,z)+h,meridian=rad*cos(z/R)
  xyz.push(meridian*sin(x/R),meridian*cos(x/R),rad*sin(z/R))
}
function wetSurface(root,xyz,faces,rgba,name){
  const m=batch(root,xyz,faces,rgba,true)
  m.name=name;m.material.side=T.DoubleSide;m.material.forceSinglePass=true
  m.geometry.attributes.color.setUsage(T.DynamicDrawUsage)
  return m
}
function spillway(root,compact){
  const xyz=[],rgba=[],faces=[],steps=compact?22:35
  for(let i=0;i<=steps;i++){
    const u=i/steps,x=rillX(u),z=rillZ(u)
    const width=.115+.152*Math.exp(-97*(u-.075)**2)+.019*sin(u*28)
    const h=.048
    for(let j=0;j<5;j++){
      const k=xyz.length/3,v=(j-2)*.5
      surface(xyz,x+width*v*.84,z+width*v*.56,h)
      rgba.push(.016,.239,.286,0)
      if(i&&j)faces.push(k-6,k-1,k,k,k-5,k-6)
    }
  }
  const lip=xyz.length/3
  for(let i=0;i<=12;i++){
    const u=i/12,x=-5.14+.589*u,z=1.46+.165*u
    for(let k=0;k<3;k++){
      const n=xyz.length/3
      surface(xyz,x+(k-1)*(.031+.028*u),z,.783-.73*u*u)
      rgba.push(k===1?.73:.045,k===1?1:.64,.86,0)
      if(i&&k)faces.push(n-4,n-1,n,n,n-3,n-4)
    }
  }
  const mesh=wetSurface(root,xyz,faces,rgba,'Cisterns · jar to the left tray')
  const col=mesh.geometry.attributes.color
  return (age,t)=>{
    mesh.visible=age>=0
    if(!mesh.visible)return
    for(let i=0;i<=steps;i++){
      const u=i/steps,wet=fillAt(age,u),n=5*i
      const rim=.35+.31*(.5+.5*cos(u*29-3.1*t))**4+.32*(1-fillAt(age-.32,u))
      col.setW(n,wet*.59);col.setW(n+4,wet*.74)
      col.setXYZW(n+1,.07,.65,.56,wet*.92)
      col.setXYZW(n+2,rim*.46,.44+rim*.53,.52+rim*.35,wet)
      col.setXYZW(n+3,.021,.39,.41,wet*.96)
    }
    for(let i=0;i<=12;i++){
      const n=lip+i*3,a=jarArc(age,i/12)
      col.setW(n,a*.56);col.setW(n+1,a);col.setW(n+2,a*.83)
    }
    col.needsUpdate=true
  }
}

// Three little suns are broken reflections, not markers. Each appears in
// its own pool in sequence, starting on the west side of the terrace.
function roofPools(root,compact){
  const xyz=[],rgba=[],faces=[],count=compact?12:21
  const offsets=[]
  for(let j=0;j<3;j++){
    const x=poolX(j),z=poolZ(j)
    offsets.push(xyz.length/3)
    for(let i=0;i<=count;i++){
      const a=2*PI*i/count,w=1+.061*sin(3*a+j*.85)
      for(let k=0;k<4;k++){
        const n=xyz.length/3,q=[.008,.82,.94,1][k]*w
        surface(xyz,x+.334*q*cos(a),z+.259*q*sin(a),.079+.012*(k===2))
        if(k===0)rgba.push(.094,.603,.51,0)
        if(k===1)rgba.push(.013,.18,.242,0)
        if(k===2)rgba.push(.86,.455,.164,0)
        if(k===3)rgba.push(.275,.151,.088,0)
        if(i&&k)faces.push(n-5,n-1,n,n,n-4,n-5)
      }
    }
    for(let k=0;k<5;k++){
      const n=xyz.length/3,cx=x+.024*sin(k*2+j),cz=z+.048*(k-2),w=sunStrips[k]
      surface(xyz,cx-w,cz,.107);surface(xyz,cx-w*.48,cz+.018,.108)
      surface(xyz,cx+w,cz,.107);surface(xyz,cx+w*.52,cz-.019,.108)
      faces.push(n,n+1,n+2,n,n+2,n+3)
      for(let q=0;q<4;q++)rgba.push(1,k===1||k===2?.92:.54,k===1||k===2?.43:.083,0)
    }
  }
  offsets.push(xyz.length/3)
  const mesh=wetSurface(root,xyz,faces,rgba,'Cisterns · three sun roof')
  const col=mesh.geometry.attributes.color
  return (age,t)=>{
    mesh.visible=age>=0
    if(!mesh.visible)return
    for(let j=0;j<3;j++){
      const wet=sunAt(age,j),end=offsets[j+1],start=end-20
      for(let i=offsets[j];i<start;i++)col.setW(i,wet)
      for(let i=start;i<end;i++){
        const ripples=.79+.21*sin(1.65*t+2*Math.floor((i-start)/4)+j)
        col.setW(i,wet*wet*ripples)
      }
    }
    col.needsUpdate=true
  }
}
export function scene({place,compact,globe}){
  const root=place(0,-1.86),floor=group(place(0,0,true))
  parapet(root)
  const light=glaze(root,false),pour=spill(root,compact),veil=sideFalls(root,compact)
  const echo=glaze(floor,true),reflectionLight=slivers(floor)
  const path=spillway(globe,compact),pools=roofPools(globe,compact)
  return (r,t,cam,dt,still)=>{
    const clock=still?0:t
    if(r.zone==='inside'){
      // Frame the two fish at the entrance. At the cup, let the nearer
      // reflection spread all the way to the hand that set it in motion.
      const fit=.744+.256*Math.max(smooth(.46,.66,cam?.aspect??1),smooth(.55,2.1,Math.abs(r.x)))
      const shift=2.36*(1-fit)
      floor.visible=!!(r.found&2)
      floor.scale.setScalar(fit);floor.position.set(0,.212*shift,-shift)
      echo(r,clock,still);reflectionLight(r,clock,still)
    }else{
      const jar=elapsed(r,1,still),sun=elapsed(r,4,still)
      const water=smooth(1.31,2.83,jar)
      light(.64*flow(r,still)+.36*water,clock)
      pour(water,clock);veil(water,clock,sun)
      path(jar,clock);pools(sun,clock)
    }
  }
}
