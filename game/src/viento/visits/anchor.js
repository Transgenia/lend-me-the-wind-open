// boatX/Y are the centre of the keel in normalised viewport coordinates.
// Positive roll is clockwise on a screen. Include perspective at both ends.
export function projectedKeel(hull){
  const prow=hull.getObjectByName('BowGrip')
  const bow=prow.position.clone(),stern=bow.clone(),centre=bow.clone()
  return (visit,cam)=>{
    if(!visit)return null
    cam.updateMatrixWorld()
    hull.updateWorldMatrix(true,false)
    bow.copy(prow.position)
    stern.copy(bow);stern.x=-bow.x
    for(const p of [bow,stern,centre.set(0,0,0)])p.applyMatrix4(hull.matrixWorld).project(cam)
    const dx=bow.x-stern.x,dy=(stern.y-bow.y)/cam.aspect
    return {...visit,boatX:.5+.5*centre.x,boatY:.5-.5*centre.y,
       boatWidth:.5*Math.hypot(dx,dy),roll:Math.atan2(dy,dx),pass:'behind'}
  }
}
export function paperKeel(visit,w,h,sx,sy,outer,inner,drop,width){
  if(!visit)return null
  return {...visit,boatX:(sx-drop*Math.sin(outer))/w,boatY:(sy+drop*Math.cos(outer))/h,
    boatWidth:width/w,roll:outer+inner,pass:'behind'}
}
