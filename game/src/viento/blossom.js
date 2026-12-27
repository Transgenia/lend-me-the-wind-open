// The canopy is built in metres from tapering forks, fern leaves and sprays of
// trumpet flowers. All the brush strokes are geometry, viewed from either side.
import {T,V,group,seeded,sin,cos,tau,PI} from './craft.js'

const lilacs=[0x352458,0x4c307e,0x6940a7,0x8752c6,0xa56ee4,0xcc91f0,0xeab4ef,0xffdbdb].map(c=>new T.Color(c))
const bole=[0x291831,0x422637,0x613a44,0x95554d,0xdd8558].map(c=>new T.Color(c))
const greens=[0x163948,0x25615c,0x519067,0x93b570,0xf7d384].map(c=>new T.Color(c))
const up=V(0,1,0)
const axis=V(1,0,0)
const tint=(inks,x)=>{
  const k=Math.min(inks.length-1.0001,Math.max(0,x*(inks.length-1)))
  return inks[k|0].clone().lerp(inks[(k|0)+1],k%1)
}
function brush(){
  const verts=[],colors=[],indices=[]
  function point(v,c){
    const n=verts.length/3
    verts.push(v.x,v.y,v.z)
    colors.push(c.r,c.g,c.b)
    return n
  }
  function strip(a,b,j,m){
    const n=(j+1)%m
    indices.push(a+j,b+j,a+n,b+j,b+n,a+n)
  }
  function bud(center,u,v,dir,size,colour,rnd,detail){
    const r=size*(.68+rnd()*.64),q=rnd()*tau
    const f=point(center.clone().addScaledVector(dir,-.29*r),tint(lilacs,colour-.18))
    const sides=detail?10:8
    for(let j=0;j<sides;j++){
      const a=q+j*tau/sides,k=j%2?.78:1
      const p=center.clone().addScaledVector(u,cos(a)*r*k).addScaledVector(v,sin(a)*r*k*.91)
      const hue=colour+.13*k-.075*cos(a)
      point(p.addScaledVector(dir,r*(k*.31+rnd()*.15)),tint(lilacs,hue))
      indices.push(f,f+1+j,f+1+(j+1)%sides)
    }
  }
  function leaf(p,dir,across,r,c){
    const m=p.clone().addScaledVector(dir,r*.49),f=point(p,tint(greens,c-.22))
    point(m.clone().addScaledVector(across,r*.23),tint(greens,c))
    point(p.clone().addScaledVector(dir,r),tint(greens,c+.17))
    point(m.clone().addScaledVector(across,-r*.19).addScaledVector(up,r*.096),tint(greens,c-.11))
    indices.push(f,f+1,f+3,f+1,f+2,f+3)
  }
  function mesh(parent,name,ink){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
    const obj=new T.Mesh(g,ink)
    obj.name=name;obj.castShadow=true;obj.receiveShadow=true;parent.add(obj)
    return obj
  }
  return {point,strip,bud,leaf,mesh}
}
function drawBranch(wood,coords,base,end,radial,steps,rand){
  const path=new T.CatmullRomCurve3(coords)
  let side=V(0,0,1),prev=-1
  const grooves=Array.from({length:radial},()=>rand()*.11)
  for(let l=0;l<=steps;l++){
    const pct=l/steps,p=path.getPoint(pct),tangent=path.getTangent(pct)
    const perp=tangent.clone().cross(side).normalize()
    side=perp.clone().cross(tangent).normalize()
    const radius=end+(base-end)*(1-pct)**1.35
    let start
    for(let j=0;j<radial;j++){
      const a=tau*j/radial+.4*pct
      const offset=side.clone().multiplyScalar(cos(a)).addScaledVector(perp,sin(a))
      const r=radius*(1+grooves[j]+.039*sin(j*3.8+p.y*13))
      const warm=.41+.15*offset.x+.11*offset.y-.1*offset.z+grooves[j]*1.45
      const idx=wood.point(p.clone().addScaledVector(offset,r),tint(bole,warm))
      if(j===0)start=idx
      if(l>0)wood.strip(prev,start,j,radial)
    }
    prev=start
  }
}

function spray(b,x,az,rnd,rich,shine,compact){
  const width=.092+rnd()*.071,depth=width*(.68+rnd()*.31),height=width*(.39+.24*rnd())
  const direction=V(cos(az),0,sin(az)),cross=V(-sin(az),0,cos(az))
  const coord=(theta,slope,r=1)=>{
    const k=cos(slope)*r*(.98+.12*sin(3*theta+.41)+.066*cos(5*theta+az))
    return x.clone().addScaledVector(direction,width*k*cos(theta))
      .addScaledVector(cross,depth*k*sin(theta)).addScaledVector(up,height*(r*sin(slope)+.22*k*cos(theta)))
  }
  const m=rich?12:compact?7:8,n=rich?6:compact?3:4
  let prev
  for(let i=0;i<=n;i++){
    let index
    for(let j=0;j<m;j++){
      const theta=j*tau/m
      const v=coord(theta,PI*(i/n-.5),.85+rnd()*.143)
      const value=shine+.39*(i/n-.5)+rnd()*.163-.125+.086*cos(4*theta)
      const k=b.point(v,tint(lilacs,value))
      if(!j)index=k
      if(i)b.strip(index,prev,j,m)
    }
    prev=index
  }
  const blooms=rich?68:compact?14:30
  for(let j=0;j<blooms;j++){
    const theta=j*2.39996+rnd()*.43
    const slope=Math.asin(1-2*(j+.5)/blooms)
    const p=coord(theta,slope,1.019+.24*rnd())
    const dir=p.clone().sub(x).normalize()
    const tangent=dir.clone().cross(Math.abs(dir.y)>.94?axis:up).normalize()
    const n=dir.clone().cross(tangent).normalize()
    const value=shine+.17*sin(slope)+.046+.18*rnd()-.068*dir.z
    const flower=(rich?.017:compact?.026:.020)+rnd()*.008
    b.bud(p,tangent,n,dir,flower,value,rnd,rich)
    if(j%5===0){
      const pendant=V(.017*cos(theta),-.018-rnd()*.018,.009*sin(theta))
      for(let k=0;k<3;k++){
        p.add(pendant)
        b.bud(p,tangent,n,dir,flower*(.76-k*.133),value-.066*k,rnd,false)
      }
    }
  }
}
function frond(b,p,angle,rnd){
  const across=V(-sin(angle),0,cos(angle)),dir=V(cos(angle),-.15+rnd()*.42,sin(angle)).normalize()
  for(let j=0;j<7;j++){
    const k=j/7
    const at=p.clone().addScaledVector(dir,.158*k)
    at.y+=.019*sin(k*PI)
    for(const d of [-1,1]){
      const tip=across.clone().multiplyScalar(d).addScaledVector(dir,.42+k).normalize()
      b.leaf(at,tip,dir,.048-.025*k,.29+.38*k+.12*rnd())
    }
  }
}
function jacarandaModel(seed,rich,compact){
  const form=new T.Group(),wood=brush(),petals=brush(),rnd=seeded(seed)
  const lean=(rnd()-.5)*.20
  const elbow=V(lean-.016,.38,.018)
  drawBranch(wood,[V(0,-.045,0),V(-.024,.085,0),V(.013,.207,-.027),elbow,V(lean+.061,.574,-.006)],.085,.024,14,16,rnd)
  for(let j=0;j<8;j++){
    const a=j*tau/8+.28*rnd(),r=.153+.08*rnd()
    drawBranch(wood,[V(-.017,.079,0),V(.066*cos(a),.021,.066*sin(a)),V(r*cos(a),-.007,r*sin(a))],.036,.005,7,5,rnd)
  }
  for(let j=0;j<11;j++){
    const az=j*2.39996+rnd()*.31,len=.192+rnd()*.157
    const dir=V(cos(az),0,sin(az)),orth=V(-sin(az),0,cos(az))
    const low=elbow.clone().addScaledVector(up,.015*j-.032).addScaledVector(axis,.05*j/11)
    const mid=low.clone().addScaledVector(dir,len*.4).addScaledVector(orth,(rnd()-.5)*.096)
    mid.y=low.y+.113+.074*rnd()
    const high=mid.clone().addScaledVector(dir,len*.68)
    high.y=.662+.178*rnd()+.034*sin(j)
    if(j===10||j===5){high.y=.918;high.x*=.43;high.z*=.39}
    drawBranch(wood,[low,low.clone().lerp(mid,.48).addScaledVector(dir,-.023),mid,mid.clone().lerp(high,.57).addScaledVector(orth,.043),high],.026+.021*rnd(),.0065,8,9,rnd)
    for(let k=0;k<4;k++){
      const p=mid.clone().lerp(high,(k+.2)/4)
      const az2=az+1.5*(k%2===0?-1:1)+.23*rnd()
      const tip=p.clone().addScaledVector(dir,.035+.077*rnd()).addScaledVector(orth,(k%2===0?-1:1)*(.028+rnd()*.116))
      tip.y+=.062+.049*rnd()
      drawBranch(wood,[p,p.clone().lerp(tip,.47).addScaledVector(up,-.024),tip],.012+.003*rnd(),.0025,5,4,rnd)
      const light=.407+.78*(tip.y-.65)+.16*(rnd()-.5)-tip.z*.134
      spray(petals,tip,az2,rnd,rich,light,compact)
      if(rnd()<.95)frond(petals,tip.clone().addScaledVector(dir,.088),az2,rnd)
      if(k===0)frond(petals,p,az2,rnd)
    }
  }
  const barkMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const petalMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x1c092b})
  wood.mesh(form,'Tapered branches',barkMat)
  const crown=petals.mesh(form,'Jacaranda in bloom',petalMat)
  crown.castShadow=false
  return form
}
// Share vertex buffers within a scene. Detached trees outside the camera never draw.
export function nursery(rich=false,compact=false){
 const models=[]
 return (parent,x,y,z,h,seed=0)=>{
   const index=seed%3
   models[index]??=jacarandaModel(829+index*114,rich&&!compact,compact)
   const obj=models[index].clone()
   obj.rotation.y=(seed*2.41)%tau
   obj.scale.setScalar(h);obj.position.set(x,y,z)
   parent.add(obj)
   return {tree:obj,crown:obj.children[1],tick(t,wind=0){
     const a=sin(t*1.58+.57*seed),b=sin(t*2.72+seed)
     obj.children[1].rotation.z=(.0053*a+.0022*b+.007*wind)*cos(obj.rotation.y)
     obj.children[1].rotation.x=(.0053*a+.0022*b+.007*wind)*sin(obj.rotation.y)
     obj.children[1].position.y=.0013*b
   }}
 }
}
