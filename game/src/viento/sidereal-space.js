import {T,group,halo} from './craft.js'
import {siderealField} from './sidereal.js'

// All 320 glints are one indexed draw. No texture, render target or per-frame
// creation of materials. The boat casts the same soft warp at either focal length.
export function starCurrent(parent){
 const shape=group(parent),field=siderealField(),size=320
 shape.name='Under the keel'
 const g=new T.BufferGeometry()
 const vert=new T.BufferAttribute(new Float32Array(size*12),3)
 const color=new T.BufferAttribute(new Float32Array(size*16),4)
 const indices=[]
 for(let i=0;i<size*4;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3)
 g.setAttribute('position',vert.setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',color.setUsage(T.DynamicDrawUsage));g.setIndex(indices)
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 light.forceSinglePass=true
 const dust=new T.Mesh(g,light)
 dust.frustumCulled=false;shape.add(dust)
 const lightPool=halo(shape,0x7e8dff,2.8,0,-.21,-.17,.265)
 lightPool.scale.y=.56
 const shades=[0x7daffc,0xb6a1ff,0x83ddff,0xbba1ff,0x86c4ff,0xffdfa3].map(x=>new T.Color(x))
 function place(n,x,y,depth,m,l,h,alpha,key,lane){
   const index=4*n,z=depth*.177-.05
   const tint=shades[key?5:lane]
   vert.setXYZ(index,x-l,y-l*m,z);vert.setXYZ(index+1,x,y+h,z)
   vert.setXYZ(index+2,x+l,y+l*m,z);vert.setXYZ(index+3,x,y-h,z)
   for(let v=0;v<4;v++)color.setXYZW(index+v,tint.r,tint.g,tint.b,alpha*(v===0&&!key?.17:1))
 }
 return (j,t,x,y,z,scale)=>{
   shape.position.set(x,y,z);shape.scale.setScalar(scale*1.52)
   field(j,t,place)
   vert.needsUpdate=color.needsUpdate=true
 }
}
