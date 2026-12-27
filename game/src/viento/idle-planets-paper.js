import {planetMotion,streetMarks} from './idle-planets.js'
import {folds} from './idle-planets-folds.js'

function paperMark(c,id,mark,unit){
  if(mark.alpha<=.001)return
  c.save()
  c.globalAlpha*=mark.alpha
  c.translate(mark.x*unit,-mark.y*unit)
  c.rotate(-mark.turn)
  const radius=mark.radius*unit
  c.scale(radius*Math.cos(mark.tilt),-radius)
  for(const {color,points:[a,b,d]} of folds[id]){
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  c.restore()
}

export function paperOrbit(c,m,r,back){
  for(const mark of m.marks)if((mark.z<0)===back)paperMark(c,m.id,mark,r)
}

export function paperWeather(c,idle,id,w,h,indoors=false){
  const m=planetMotion(idle,id)
  if(!m)return
  c.save();c.translate(.5*w,.5*h)
  for(const mark of streetMarks(m,w/h,indoors))paperMark(c,id,mark,h*.5)
  c.restore()
}

// Redraw the vector street and its walkers in the same moving coordinate
// system. The distant mountains and the interface keep their own horizon.
export function paperGround(c,idle,id,w,h){
  const m=planetMotion(idle,id)
  if(!m)return
  const reach=Math.min(w,h)*.029
  c.translate(w*.5+m.x*reach,h*.69-m.y*reach)
  c.rotate(-m.roll*.047-m.yaw*.005)
  const margin=.021*m.marks.reduce((a,b)=>Math.max(a,b.alpha),0)
  c.scale(1+margin+(m.scale-1)*.071,1+margin+m.pitch*.02)
  c.translate(-w*.5,-h*.69)
}
