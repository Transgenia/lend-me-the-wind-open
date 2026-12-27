import * as T from 'three'
import {waterTrack} from './water-paths.js'
import {waterAnimals,waterMarks} from './water-figures.js'

// Two reusable draws in the existing scene. The lagoon already owns
// reflection, distortion and the depth at which a diving silhouette vanishes.
function surface(parent,foam){
  const cap=foam?3072:6144
  const geometry=new T.BufferGeometry()
  const attr=(name,n)=>{
    const a=new T.BufferAttribute(new Float32Array(cap*n),n)
    geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
  }
  const position=attr('position',3),normal=foam?null:attr('normal',3),color=attr('color',4)
  const Paint=foam?T.MeshBasicMaterial:T.MeshLambertMaterial
  const material=new Paint({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:!foam})
  material.forceSinglePass=true
  const mesh=new T.Mesh(geometry,material)
  mesh.name=foam?'Touching the water':'Coastal visitors'
  mesh.frustumCulled=false
  if(foam)mesh.renderOrder=1
  parent.add(mesh)
  const shades=new Map(),centre=new T.Vector3()
  const cross=new T.Vector3(),edge=new T.Vector3()
  let n=0,dx,dz,rz,rx,size,level,up,forward
  function locate(origin,scale,bearing,face){
    centre.copy(origin);size=scale
    dx=face*Math.cos(bearing);dz=Math.sin(bearing)
    rx=-face*dz;rz=Math.cos(bearing)
    pose(0,0)
  }
  function pose(height=0,pitch=0){
    level=height;up=Math.sin(pitch);forward=Math.cos(pitch)
  }
  function vertex(p,ink,alpha){
    const x=p[0]*forward-p[1]*up,z=p[2]
    const y=level+p[0]*up+p[1]*forward
    position.setXYZ(n,centre.x+size*(dx*x+rx*z),size*y,centre.z+size*(dz*x+rz*z))
    color.setXYZW(n++,ink.r,ink.g,ink.b,alpha)
  }
  function polygon(tone,alpha,points){
    if(alpha<=.001)return
    let ink=shades.get(tone)
    if(!ink){ink=new T.Color(tone);shades.set(tone,ink)}
    for(let j=1;j<points.length-1;j++){
      vertex(points[0],ink,alpha);vertex(points[j],ink,alpha);vertex(points[j+1],ink,alpha)
      if(normal){
        const v=position.array,i=3*(n-3)
        cross.set(v[i+3]-v[i],v[i+4]-v[i+1],v[i+5]-v[i+2])
        edge.set(v[i+6]-v[i],v[i+7]-v[i+1],v[i+8]-v[i+2])
        cross.cross(edge).normalize()
        for(let k=n-3;k<n;k++)normal.setXYZ(k,cross.x,cross.y,cross.z)
      }
    }
  }
  function finish(weight){
    geometry.setDrawRange(0,n);mesh.visible=n>0
    if(n>0){
      for(const a of [position,color,normal])if(a){
        a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
      }
      material.opacity=weight
    }
    n=0
  }
  return {
    locate,pose,finish,
    face:(color,...points)=>polygon(color,1,points),
    wash:(color,opacity,...points)=>polygon(color,opacity,points)
  }
}

export function waterVisits(scene){
  const track=waterTrack()
  let root,body,wash,ray,origin
  return (cue,cam,boat)=>{
    const f=track(cue,cam?.aspect)
    if(!f||!(cam.position.y>0)){
      if(root)root.visible=false
      return
    }
    if(!root){
      root=new T.Group();root.name='Nayarit waters';scene.add(root)
      body=surface(root,false);wash=surface(root,true)
      ray=new T.Vector3();origin=new T.Vector3()
    }
    root.visible=true
    const tan=1/cam.projectionMatrix.elements[5]
    const hullDepth=cam.position.z-boat.position.z
    for(const a of f.animals){
      // Intersect this camera's current anchor ray with the real y=0
      // surface. Do not pin the feet to a billboard at the hull's depth.
      ray.set((2*a.x-f.w)*tan,(1-2*a.y)*tan,-1).applyQuaternion(cam.quaternion)
      if(ray.y>=-.00001)continue
      const distance=-cam.position.y/ray.y
      origin.copy(cam.position).addScaledVector(ray,distance)
      origin.y=0
      const scale=2*tan*distance*a.r
      // A very shallow bank towards the boat lets us see the near flank.
      const yaw=a.yaw+.049*Math.atan2(boat.position.x-origin.x,Math.max(1,hullDepth))
      body.locate(origin,scale,yaw,a.dir)
      wash.locate(origin,scale,yaw,a.dir)
      waterAnimals[f.index](body,a)
      waterMarks(wash,a,f)
    }
    body.finish(f.weight);wash.finish(f.weight)
  }
}
