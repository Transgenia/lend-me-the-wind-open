import * as T from 'three'
import {projectedKeel} from './anchor.js'
import {breezeField,tones} from './breeze-field.js'

const colors=tones.map(s=>new T.Color(s))
const {cos,sin}=Math
// Several drifting volumes in a single depth-tested batch. Each ribbon
// has a soft cross section, not a constant-width, opaque centre line.
const sections=[-1,-.74,-.47,-.23,-.066,.15,.43,.72,1]
const opacity=[0,.046,.182,.536,.928,.721,.217,.047,0]
const thread=[-1,0,1],edge=[0,1,0]
const thin=[-1,-.44,0,.46,1],shine=[0,.38,1,.49,0]

function batch(root,name,capacity){
  const g=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(capacity*3),3)
  const rgba=new T.BufferAttribute(new Float32Array(capacity*4),4)
  const triangles=new T.BufferAttribute(new Uint16Array(capacity*6),1)
  for(const a of [xyz,rgba,triangles])a.setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',xyz);g.setAttribute('color',rgba);g.setIndex(triangles)
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,
    vertexColors:true,depthWrite:false})
  material.forceSinglePass=true
  const mesh=new T.Mesh(g,material)
  mesh.frustumCulled=false;mesh.name=name;root.add(mesh)
  let count=0,indices=0,halfWidth,height,distance
  function begin(w,d,scale){
    halfWidth=w*.5;height=scale;distance=d
    count=indices=0
  }
  function vertex(x,y,z,c,a){
    const color=colors[c]
    xyz.setXYZ(count,(x-halfWidth)*height*z,(.5-y)*height*z,-distance*z)
    rgba.setXYZW(count,color.r,color.g,color.b,a)
    return count++
  }
  function triangle(a,b,c){
    triangles.array[indices++]=a;triangles.array[indices++]=b;triangles.array[indices++]=c
  }
  function end(){
    g.setDrawRange(0,indices)
    xyz.needsUpdate=rgba.needsUpdate=triangles.needsUpdate=true
  }
  function band(row,lanes=sections,power=opacity,sheen=false){
    const step=lanes.length,pts=row.points
    for(let i=0;i<pts.length;i++){
      const p=pts[i],u=i/(pts.length-1)
      const tilt=sheen?.29*sin(4.7*u+row.color):0
      const alpha=sheen?1.94*p.a*sin(Math.PI*u)**4:p.a
      for(let j=0;j<step;j++){
        const r=sheen?tilt+lanes[j]*.087:lanes[j]
        const n=vertex(p.x+p.nx*r,p.y+p.ny*r,p.z+p.nz*r,
          sheen?0:row.color,alpha*power[j])
        if(j&&i){
          triangle(n-step-1,n-step,n)
          triangle(n-step-1,n,n-1)
        }
      }
    }
  }
  function leaf(p,i){
    const dx=cos(p.angle)*p.size,dy=sin(p.angle)*p.size
    const width=.47*cos(p.bank),depth=.43*sin(p.bank)*p.size
    const a=vertex(p.x+1.13*dx,p.y+1.13*dy,p.z,0,p.alpha)
    const b=vertex(p.x-dy*width,p.y+dx*width,p.z+depth,i%3?4:3,p.alpha)
    const c=vertex(p.x-.82*dx,p.y-.82*dy,p.z,i%2?5:11,p.alpha)
    const d=vertex(p.x+dy*width,p.y-dx*width,p.z-depth,i%3?2:1,p.alpha)
    const v=vertex(p.x,p.y,p.z-.24*p.size,11,p.alpha)
    triangle(a,b,v);triangle(b,c,v);triangle(c,d,v);triangle(d,a,v)
  }
  function kite(k){
    band(k.tail,thread,edge)
    const centre=k.corners[4]
    for(let i=0;i<4;i++){
      const p=k.corners[i],q=k.corners[(i+1)%4]
      const a=vertex(p.x,p.y,p.z,k.colors[i],k.alpha)
      const b=vertex(q.x,q.y,q.z,k.colors[i],k.alpha)
      const c=vertex(centre.x,centre.y,centre.z,k.colors[i],k.alpha)
      triangle(a,b,c)
      // A pale paper rib runs from the fold to each shoulder.
      const x=vertex(p.x,p.y,p.z-.0001,11,k.alpha*.71)
      const y=vertex(centre.x,centre.y,centre.z-.0001,11,k.alpha*.71)
      const z=vertex(p.x+(q.x-p.x)*.037,p.y+(q.y-p.y)*.037,p.z-.0001,11,k.alpha*.54)
      triangle(x,y,z)
    }
    for(let j=3;j<=11;j+=4){
      const p=k.tail.points[j],a=vertex(p.x,p.y,p.z,11,k.alpha)
      for(const d of [-1,1]){
        const x=p.nx*7.6*d,y=p.ny*7.6*d
        const color=k.colors[(j===7?0:2)]
        const b=vertex(p.x+x-y*.55,p.y+y+x*.55,p.z-.051*k.size,color,k.alpha)
        const c=vertex(p.x+x+y*.55,p.y+y-x*.55,p.z+.033*k.size,color,k.alpha)
        triangle(a,b,c)
      }
    }
  }
  return {begin,band,kite,leaf,end}
}

export function airCurrent(root,hull){
  const project=projectedKeel(hull),sample=breezeField(),centre=new T.Vector3()
  const clouds=batch(root,'Warm and cool air',2448)
  const paper=batch(root,'Turning leaves and kites',640)
  root.name='Courtyard breeze'
  return (j,t,cam,still=false)=>{
    const keel=project({},cam),w=cam.aspect
    const f=sample(j,t,{w,x:w*keel.boatX,y:keel.boatY,width:w*keel.boatWidth,roll:keel.roll},still)
    const distance=-centre.setFromMatrixPosition(hull.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z
    const height=2*distance/cam.projectionMatrix.elements[5]
    cam.matrixWorld.decompose(root.position,root.quaternion,root.scale)
    clouds.begin(w,distance,height)
    for(const row of f.veils){
      clouds.band(row)
      if(row.kind==='wisp')clouds.band(row,thin,shine,true)
    }
    for(const row of f.eddies){
      clouds.band(row)
      clouds.band(row,thin,shine,true)
    }
    clouds.end()
    paper.begin(w,distance,height)
    for(const k of f.kites)paper.kite(k)
    f.leaves.forEach((p,i)=>{
      if(i%3===0)paper.band(p.trace,thread,edge)
      paper.leaf(p,i)
    })
    paper.end()
  }
}
