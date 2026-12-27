// Only architecture in front of a child or the object they are using is
// ghosted. Keep solid floors, the active marker and distant walls untouched.
import {T,V} from './craft.js'
import {blockerTest} from './blocker.js'

export function sightlines(globe,hall,actors,guide){
 const cast=new T.Raycaster(),blocks=blockerTest(),focus=[],eye=V(),axis=V(),head=V()
 const objectFocus=new Map(),rim=new T.Sphere(),wanted=new Set(),ghosts=new Map()
 const scratch=Array.from({length:14},()=>V())
 let until=0,previous='',lastEye=V(1e4,1e4,1e4),lastX=0,lastZ=0
 function collect(area,zone){
   const list=[]
   area.traverse(m=>{
      const key=m.userData.focusPoint
      if(key)objectFocus.set(zone+key,m)
      if(!m.isMesh||m.isInstancedMesh||m.isSprite||Array.isArray(m.material)||m.material.transparent||m.material.isShaderMaterial)return
      let p=m
      while(p!==area){if(p.userData.solidFloor)return;p=p.parent}
      const g=m.geometry
      if(!g.boundingSphere)g.computeBoundingSphere()
      if(!g.boundingBox)g.computeBoundingBox()
      if(g.boundingSphere.radius<.076)return
      list.push(m)
   })
   return list
 }
 const inside=collect(hall,'inside'),outside=collect(globe,'globe')
 const shown=(m,root)=>{
   for(let o=m;o&&o!==root;o=o.parent)if(!o.visible)return false
   return true
 }
 function pin(x,y,z,key=''){
   const p=scratch[focus.length]
   if(!p)return
   p.set(x,y,z);p.owner=key;focus.push(p)
 }
 function ghost(m){
   if(ghosts.has(m))return
   const original=m.material
   const glass=original.clone()
   glass.transparent=true;glass.depthWrite=false
   glass.side=T.FrontSide;glass.opacity=.055
   const tag={original,glass,shadow:m.castShadow,keep:.12}
   ghosts.set(m,tag);m.material=glass;m.castShadow=false
   m.userData.fadeBlock=true
 }
 function restore(m,tag){
   if(m.material===tag.glass)m.material=tag.original
   m.castShadow=tag.shadow;delete m.userData.fadeBlock
   tag.glass.dispose();ghosts.delete(m)
 }
 function release(){
    for(const [m,g] of ghosts)restore(m,g)
    wanted.clear();previous=''
 }
 function update(r,cam,dt,still){
   if(r.panorama||r.sailing||r.cinematic){if(ghosts.size)release();previous='';return}
   const interior=r.zone==='inside',area=interior?hall:globe
   const target=r.near||r.auto||r.nodes.find(n=>n.id===r.focus)
   const current=Number(!!guide?.visible)+'/'+r.zone+'/'+r.view+'/'+r.sideView+'/'+(target?.id||'')
   const switched=previous!==current
   if(switched){until=0;previous=current}
   until-=dt
   if(until<=0){
     const motion=cam.position.distanceToSquared(lastEye)>.0004||Math.abs(r.x-lastX)+Math.abs(r.z-lastZ)>.013
     until=motion||switched?.052:.204
     lastEye.copy(cam.position);lastX=r.x;lastZ=r.z
     area.updateWorldMatrix(true,true);cam.updateMatrixWorld()
     eye.copy(cam.position);axis.setFromMatrixColumn(cam.matrixWorld,0)
     wanted.clear();focus.length=0
     for(const actor of actors){
       if(!actor.actor.visible)continue
       actor.head.getWorldPosition(head)
       const a=actor.actor.position
       pin(head.x,head.y,head.z)
       pin(a.x,a.y+.59,a.z)
       pin(a.x,a.y+.235,a.z)
       for(const k of [-.164,.164])pin(head.x+axis.x*k,head.y-.145,head.z+axis.z*k)
     }
     if(guide?.visible){
       guide.getWorldPosition(head)
       for(const k of [-.093,.093])pin(head.x+axis.x*k,head.y,head.z+axis.z*k)
     }
     if(target){
        const root=objectFocus.get(r.zone+target.id)
        if(root){
           root.getWorldPosition(head)
           if(head.lengthSq()<7.1){
              pin(head.x,head.y+.94,head.z,root)
              pin(head.x,head.y+.4,head.z,root)
           }
        }
     }
     const list=interior?inside:outside
     for(const m of list){
       if(!shown(m,area))continue
       rim.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld)
       if(rim.radius<.085)continue
       if(!interior&&rim.center.length()>rim.radius+7.2)continue
       for(const end of focus){
          cast.ray.origin.copy(eye)
          cast.ray.direction.subVectors(end,eye)
          const far=cast.ray.direction.length()-.096
          if(far<=0||rim.center.distanceTo(eye)>far+rim.radius)continue
          cast.ray.direction.normalize()
          if(!cast.ray.intersectsSphere(rim))continue
          if(end.owner&&end.owner.getObjectById(m.id))continue
          cast.near=.04;cast.far=far
          if(blocks(m,cast)){wanted.add(m);ghost(m);break}
       }
     }
   }
   for(const [m,tag] of ghosts){
      if(wanted.has(m)){tag.keep=.11;tag.glass.opacity=.055;continue}
      tag.keep-=dt
      if(still||tag.keep<-.21){restore(m,tag);continue}
      if(tag.keep<0)tag.glass.opacity=.055+.945*T.MathUtils.smoothstep(-tag.keep,0,.21)
   }
 }
 return {update,release}
}
