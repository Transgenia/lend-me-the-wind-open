import {Vector3,Quaternion,Euler} from 'three'
import {helmFrame,helmLift} from './helm-frame.js'
import {seatOn,seatAt} from './seats.js'
import {dockScale} from './mooring.js'

const pitchAxis=new Vector3(1,0,0)
const mix=(a,b,u)=>a+(b-a)*u

// Fly the fold off the planet and into the same camera-space pose it has
// on the chart. Both children remain attached throughout this tracking shot.
// No changes to helm coordinates, camera mode, elapsed time or controls.
export function matchHelm(cam,hull,lia,nico,side,medium,t,weight){
  const {rise,distance,tilt,scale}=helmFrame(cam.aspect,side)
  const lift=helmLift(t,medium)
  const lens=cam.quaternion.clone().multiply(new Quaternion().setFromAxisAngle(pitchAxis,tilt))
  const point=new Vector3(0,-rise*distance,-distance).applyQuaternion(lens).add(cam.position)
  const angles=new Euler(.041*Math.sin(t*1.31),-.05+.29*side,.047*Math.sin(t*1.66)+lift*.155)
  const target=lens.multiply(new Quaternion().setFromEuler(angles))
  // Interpolate projected position, not fixed metres in the distance. This
  // keeps the approach smooth even with a tall phone's longer camera boom.
  const forward=new Vector3(0,0,-1).applyQuaternion(cam.quaternion)
  const z=Math.max(.01,hull.position.clone().sub(cam.position).dot(forward))
  const zEnd=point.clone().sub(cam.position).dot(forward)
  const travel=weight*z/mix(zEnd,z,weight)
  hull.position.lerp(point,travel)
  hull.quaternion.slerp(target,weight)
  const size=mix(dockScale,11.4*scale,travel)
  hull.scale.setScalar(size)
  for(const who of [lia,nico]){
    const small=who===nico,seat=seatAt(small)
    const {actor}=who
    actor.scale.multiplyScalar(mix(1,.966*scale/.694,travel))
    seatOn(hull,small,actor.position)
    actor.quaternion.copy(hull.quaternion)
    actor.rotateY(seat.yaw)
  }
  nico.fan.scale.setScalar(mix(.659,1,weight))
  nico.fan.rotation.z=mix(nico.fan.rotation.z,.164+.17*Math.sin(1.79*t),weight)
}
