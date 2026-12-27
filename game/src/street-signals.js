import * as T from 'three'
import {group,halo,lit,tri} from './art.js'
import {lightPath,flightOfPaper} from './home-lights.js'

// Folded swallows lift from the sheet once. Thin glass trails gather on the
// unfolded chart. Everything is parented to the streets, so V and orbit agree.
export function streetSignals(roofs,port){
 const flight=group(roofs),spark=group(port)
 const wings=Array.from({length:7},(_,i)=>{
    const body=group(flight),cream=lit(i===3?0xffc764:0xfff0d3),shade=lit(i===3?0xe8753a:0xffbc83)
    tri(body,shade,1,.11,0,-.61,.11,0,-1,-.39,0)
    tri(body,cream,1.23,.28,0,.16,.22,.21,-.72,-.28,0)
    const leaves=[-1,1].map(sign=>{
       const side=group(body)
       tri(side,sign>0?cream:shade,.56,.03,0,-.52,-.1,0,-.68,.69,sign*.98)
       tri(side,sign>0?shade:cream,-.52,-.1,0,-1,.31,sign*.95,-.68,.69,sign*.98)
       return side
    })
    return {body,leaves}
 })
 const paths=Array.from({length:3},(_,j)=>{
    const tint=j===1?0x90fffa:0xffba52
    const center=group(spark)
    const pin=new T.Mesh(new T.OctahedronGeometry(1),lit(j===1?0xc3ffff:0xffecb5))
    pin.scale.y=1.41;center.add(pin)
    const flare=halo(center,tint,15,0,0,1,.7)
    const points=new T.BufferAttribute(new Float32Array(3*17),3).setUsage(T.DynamicDrawUsage)
    const line=new T.Line(new T.BufferGeometry().setAttribute('position',points),
      new T.LineBasicMaterial({color:tint,transparent:true,depthWrite:false,opacity:.66,blending:T.AdditiveBlending}))
    line.frustumCulled=false;spark.add(line)
    return {center,pin,flare,line,points}
 })
 let start=-1,t0=-1
 return (s,steady)=>{
   if(!s.freed||s.t<t0)start=-1
   else if(start<0)start=s.t
   t0=s.t
   flight.visible=!steady&&s.freed&&s.t-start<4.38
   if(flight.visible)wings.forEach(({body,leaves},i)=>{
      const p=flightOfPaper(s.t-start,i)
      body.visible=p.size>.001
      body.scale.setScalar(p.size)
      body.position.set(p.x,p.y,p.z)
      body.rotation.set(.19,i%2?0:Math.PI,p.pitch)
      leaves[0].rotation.x=p.fold
      leaves[1].rotation.x=-p.fold
   })
   spark.visible=s.phase==='reveal'
   if(spark.visible)paths.forEach(({center,pin,flare,line,points},j)=>{
      const p=lightPath(s.age,j,steady,s.firstGift)
      center.position.set(p.x,p.y,p.z)
      center.scale.setScalar(p.size)
      pin.rotation.y=steady?0:s.t*3.39
      flare.material.opacity=p.strength
      line.visible=!steady&&s.age<6.73
      if(line.visible){
        for(let k=0;k<points.count;k++){
           const q=lightPath(s.age-.043*k,j,false,s.firstGift)
           points.setXYZ(k,q.x,q.y,q.z)
        }
        points.needsUpdate=true
      }
   })
   const age=s.t-start
   return flight.visible?T.MathUtils.smoothstep(age,0,1.06)*(1-T.MathUtils.smoothstep(age,2.38,4.27)):0
 }
}
