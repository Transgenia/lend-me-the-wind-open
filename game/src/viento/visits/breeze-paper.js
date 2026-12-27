import {breezeField,tones} from './breeze-field.js'

// Watercolour washes are clipped by curved, tapered paths. They use the
// very same shoulder folds, knots and trajectories as the sculpted sky.
export function paperCurrent(c){
  const sample=breezeField()
  let alpha
  function triangle(color,a,x,y,x1,y1,x2,y2){
    c.globalAlpha=alpha*a;c.fillStyle=tones[color]
    c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineTo(x2,y2);c.closePath();c.fill()
  }
  function poly(row,width,power,sheen=false){
    const pts=row.points,end=pts.length-1
    let peak=0
    for(const p of pts)if(p.a>peak)peak=p.a
    if(peak<.001)return
    const fill=c.createLinearGradient(pts[0].x,pts[0].y,pts[end].x,pts[end].y)
    const tone=tones[sheen?0:row.color]
    for(let i=0;i<=4;i++){
      const a=pts[Math.round(end*i/4)].a/peak*(sheen?Math.sin(Math.PI*i/4)**4:1)
      fill.addColorStop(i/4,tone+Math.round(255*a).toString(16).padStart(2,'0'))
    }
    c.globalAlpha=alpha*peak*power;c.fillStyle=fill;c.beginPath()
    for(const d of [1,-1])for(let j=0;j<=end;j++){
      const n=d===1?j:end-j,p=pts[n]
      const k=width*d+(sheen?.29*Math.sin(4.7*n/end+row.color):0)
      if(!n&&d===1)c.moveTo(p.x+k*p.nx,p.y+k*p.ny)
      else c.lineTo(p.x+k*p.nx,p.y+k*p.ny)
    }
    c.closePath();c.fill()
  }
  function wash(row){
    poly(row,1,.055);poly(row,.711,.113);poly(row,.459,.207)
    poly(row,.238,.26);poly(row,.116,.184)
    if(row.kind!=='mist')poly(row,.057,.93,true)
  }
  function kite(k){
    if(k.alpha<.001)return
    const centre=k.corners[4]
    for(let i=0;i<4;i++){
      const p=k.corners[i],q=k.corners[(i+1)%4]
      triangle(k.colors[i],k.alpha,p.x,p.y,q.x,q.y,centre.x,centre.y)
      triangle(11,k.alpha*.7,p.x,p.y,centre.x,centre.y,p.x+(q.x-p.x)*.037,p.y+(q.y-p.y)*.037)
    }
    poly(k.tail,.89,.884)
    for(let j=3;j<=11;j+=4)for(const d of [-1,1]){
      const p=k.tail.points[j],x=p.nx*7.6*d,y=p.ny*7.6*d
      triangle(k.colors[j===7?0:2],k.alpha,p.x,p.y,p.x+x-y*.55,p.y+y+x*.55,p.x+x+y*.55,p.y+y-x*.55)
    }
  }
  function leaf(p,i){
    if(p.size<.0001)return
    if(i%3===0)poly(p.trace,.82,.74)
    const dx=Math.cos(p.angle)*p.size,dy=Math.sin(p.angle)*p.size
    const width=.47*Math.cos(p.bank)
    const x=p.x,y=p.y
    triangle(i%3?4:3,p.alpha,x+1.13*dx,y+1.13*dy,x-dy*width,y+dx*width,x-.82*dx,y-.82*dy)
    triangle(i%3?2:1,p.alpha,x+1.13*dx,y+1.13*dy,x+dy*width,y-dx*width,x-.82*dx,y-.82*dy)
  }
  return (j,t,w,h,x,y,width,roll)=>{
    const f=sample(j,t,{w:w/h,x:x/h,y:y/h,width:width/h,roll})
    c.save();c.scale(h,h);alpha=c.globalAlpha
    f.veils.forEach(wash)
    f.eddies.forEach(wash)
    f.kites.forEach(kite)
    f.leaves.forEach(leaf)
    c.restore()
  }
}
