import * as T from 'three'
import {planetMotion,streetMarks} from './idle-planets.js'
import {folds} from './idle-planets-folds.js'

// Three small, folded sculptures per featured planet. Build lazily and reuse
// the same geometry through later rests, including during interruption fades.
function companions(parent,id){
  const root=new T.Group(),geometry=new T.BufferGeometry(),points=[],inks=[]
  root.name='Idle orbit · '+id
  for(const {points:vertices,color} of folds[id]){
    const ink=new T.Color(color)
    for(const [x,y,z=0] of vertices){
      points.push(x,y,z);inks.push(ink.r,ink.g,ink.b)
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(inks,3))
  for(let k=0;k<3;k++){
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false})
    material.forceSinglePass=true
    root.add(new T.Mesh(geometry,material))
  }
  parent.add(root)
  return root
}
function pose(root,marks,orbit=false){
  root.visible=true
  for(const [k,mark] of marks.entries()){
    const mesh=root.children[k]
    mesh.visible=mark.alpha>.001
    if(!mesh.visible)continue
    mesh.position.set(mark.x,mark.y,mark.z)
    // On the wide camera the moving forms really pass behind the sphere.
    // Keep them above the roof line instead of cutting through buildings.
    if(orbit)mesh.position.setLength(1.48+.065*k)
    mesh.rotation.set(.21*mark.tilt,mark.tilt,mark.turn,'ZXY')
    mesh.scale.setScalar(mark.radius*(orbit?.56:1))
    mesh.material.opacity=mark.alpha
  }
}

export function portOrbit(entry,m,yaw,roll){
  const {holder,band}=entry
  if(!m){
    holder.rotation.set(.03,yaw,roll)
    if(entry.companions?.visible){
      entry.companions.visible=false
      holder.position.set(0,0,0);holder.scale.setScalar(1)
      band.rotation.copy(entry.restingBand)
    }
    return
  }
  entry.restingBand??=band.rotation.clone()
  entry.companions??=companions(entry.node,m.id)
  holder.position.set(m.x,m.y,0)
  holder.rotation.set(.03+m.pitch,yaw+m.yaw,roll+m.roll)
  holder.scale.setScalar(m.scale)
  band.rotation.set(entry.restingBand.x+m.open,entry.restingBand.y,entry.restingBand.z+m.cant)
  entry.companions.position.copy(holder.position)
  pose(entry.companions,m.marks)
}

// Panoramas have a real planetary centre. Street-level and workshop views
// instead see a little of that same procession crossing the upper skyline.
export function planetWeather(scene,id){
  let sky
  return (idle,cam,globe=null,indoors=false)=>{
    const m=planetMotion(idle,id)
    if(!m){if(sky)sky.visible=false;return}
    sky??=companions(scene,id)
    sky.quaternion.copy(cam.quaternion)
    if(globe){
      sky.position.copy(globe.position)
      sky.scale.setScalar(6)
      sky.rotateZ(m.roll);sky.rotateY(m.yaw);sky.rotateX(m.pitch)
      pose(sky,m.marks,true)
      return
    }
    const depth=Math.max(1.75,Math.min(8,cam.position.length()*.62))
    const halfH=depth*Math.tan(cam.fov*Math.PI/360)
    sky.position.set(0,0,-depth).applyQuaternion(cam.quaternion).add(cam.position)
    sky.scale.setScalar(halfH)
    pose(sky,streetMarks(m,cam.aspect,indoors))
  }
}

// The whole planet and everything resting on it share a carrier. No change
// to latitude, contacts, camera inputs or the discovery coordinates.
// At street level the ground shifts by a few pixels. The orbit camera can
// see the full arc around the centre, with the sky staying independent.
export function movingGround(parent,id,radius){
  const carrier=new T.Group()
  carrier.name='Planet in repose · '+id
  parent?.add(carrier)
  const centre=new T.Vector3(0,-radius,0),pivot=new T.Vector3()
  let active=false
  function pose(idle,wide=false){
    const m=planetMotion(idle,id)
    if(!m){
      if(active){
        carrier.quaternion.identity()
        carrier.position.set(0,0,0)
        carrier.scale.setScalar(1)
      }
      active=false
      return
    }
    active=true
    const spin=wide?.67:.067,reach=wide?1.97:.201
    carrier.rotation.set(m.pitch*spin,m.yaw*spin,m.roll*spin,'YXZ')
    carrier.scale.setScalar(1+(m.scale-1)*(wide?.58:.055))
    carrier.position.set(m.x*reach,m.y*reach,0)
    if(wide){
      pivot.copy(centre).multiplyScalar(carrier.scale.x).applyQuaternion(carrier.quaternion)
      carrier.position.add(centre).sub(pivot)
    }
  }
  return {carrier,pose}
}
