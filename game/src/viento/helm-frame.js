// The last shot on a planet and the first frame with the player's hands on
// the helm share the same framing. These values never set a port or a rudder.
export function helmFrame(aspect,side){
  const fov=40-5*side
  const distance=Math.max(7.2,4.62/aspect)*(1+.31*side)
  const tan=Math.tan(fov*Math.PI/360)
  const rise=.188+.077*side
  const tilt=Math.atan(rise)-Math.atan((.26+.081*side)*tan)
  const scale=Math.min(.756,distance*tan*aspect*.185)
  return {fov,distance,tilt,rise,scale}
}

export function helmLift(t,medium,steer=0){
  const {sin}=Math
  if(medium==='water')return .046*sin(t*1.99)+.013*sin(t*3.71)
  if(medium==='stars')return .067*sin(t*.83)
  const gust=.69*sin(t*.81+.4)+.31*sin(t*1.96+.22*sin(t*.6))
  return .168*gust+.052*steer
}

export function paperHelm(width,height,t){
  const short=Math.min(width,height)
  const size=Math.min(width*.28,short*.495)/124
  const offset=short*.018,angle=Math.sin(t*1.12)*.018
  return {size,angle,y:height*.63+Math.sin(t*2.2)*short*.004,
    offset,person:Math.min(short/310,size*.47)}
}
