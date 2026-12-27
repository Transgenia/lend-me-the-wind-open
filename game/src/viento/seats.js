// The two children sit on the near folded lip, not the central sail.
// These are points on the front edge of cast()'s paper hull, in its own
// coordinates. Keep the fold as a real support when the hull pitches.
const lip=.073/.14
const side=sign=>Object.freeze({
  x:sign*.073,y:.038+lip*.008,z:.057*(1-lip),
  // Both knees clear the sloping side. The heads turn further inward
  // during dialogue while the feet keep pointing out over the water.
  yaw:sign>0?Math.PI+1.21:-1.19
})
const port=side(-1),starboard=side(1)
export const seatAt=nico=>nico?starboard:port
export function seatOn(hull,nico,target,scale=hull.scale.x){
  const seat=seatAt(nico)
  return target.set(seat.x,seat.y,seat.z).multiplyScalar(scale)
    .applyQuaternion(hull.quaternion).add(hull.position)
}

// Same fold in the cut-paper drawing, along (-59,-35)..(0,-12)..(62,-35).
// The returned offset already includes the boat's roll and scale.
export const paperRoll=(t,angle=0)=>angle+.038*Math.sin(t*3.1)
export function paperSeat(nico,scale,angle){
  const x=(nico?62:-59)*lip,y=-12-23*lip
  const c=Math.cos(angle)*scale,s=Math.sin(angle)*scale
  return {x:x*c-y*s,y:x*s+y*c}
}
