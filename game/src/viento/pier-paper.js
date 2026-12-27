import {pierStair} from './mooring.js'

export function paperSteps(origin,scale,width){
  const {count,run,rise,railStart,railEnd,railTop}=pierStair
  const dx=Math.min(78*scale,Math.max(1,width-origin.x-9)/railEnd)
  const dy=96*scale,x=origin.x,y=origin.groundY
  const left=x+railStart*dx,right=x+railEnd*dx,cap=y-railTop*dy
  const project=entry=>{
    const feet=entry.foot.map((foot,j)=>{
      const spacing=6-3.6*Math.min(1,foot.s/run)
      return [(j?1:-1)*spacing+(entry.s-foot.s)*dx/scale,(entry.lift-foot.y)*dy/scale]
    })
    return {x:x+entry.s*dx,y:y-entry.lift*dy,feet}
  }
  function steps(c){
    c.save()
    c.fillStyle='#c86b45';c.fillRect(x-run*dx,y-3*scale,1.5*run*dx,9*scale)
    for(let i=count;i>=1;i--){
      const px=x+(i-.5)*run*dx,py=y+i*rise*dy
      c.fillStyle='#9c5948';c.fillRect(px,py,run*dx+.5,(count+1-i)*rise*dy+6*scale)
      c.fillStyle=i%2?'#d87c4e':'#d89052';c.fillRect(px,py-3*scale,run*dx+.5,4*scale)
      c.fillStyle='#ffcb84';c.fillRect(px,py,run*dx+.5,1.7*scale)
      c.fillStyle='#287573';c.fillRect(px,py+1.7*scale,run*dx+.5,2.3*scale)
    }
    c.restore()
  }
  // The edge hides the lower flight. Clip only Nico, never the boat or Lía.
  function behind(c){
    c.beginPath();c.moveTo(0,0);c.lineTo(width,0);c.lineTo(width,cap)
    c.lineTo(left,cap);c.lineTo(left,c.canvas.height);c.lineTo(0,c.canvas.height)
    c.closePath();c.clip()
  }
  function cheek(c){
    const span=right-left,mid=(right+left)*.5,cy=cap+.399*dy
    c.save()
    c.fillStyle='#ac634c';c.fillRect(left,cap,span,.754*dy)
    c.fillStyle='#287573';c.fillRect(left,cap+2*scale,span,.078*dy)
    c.fillStyle='#ffcb84';c.fillRect(left-1,cap,span+2,2.6*scale)
    for(let j=-3;j<=3;j++)c.fillRect(mid+j*span*.129-scale,cap+4.3*scale,2.3*scale,2.3*scale)
    const r=span*.306
    c.beginPath();c.moveTo(mid-r,cy+.348*dy);c.lineTo(mid-r,cy)
    c.arc(mid,cy,r,Math.PI,2*Math.PI);c.lineTo(mid+r,cy+.348*dy)
    c.fillStyle='#693d42';c.fill()
    c.strokeStyle='#ffc788';c.lineWidth=3.1*scale;c.stroke()
    c.restore()
  }
  return {project,steps,behind,cheek}
}
