const {sin,cos,PI}=Math,tau=2*PI
const clamp=x=>Math.max(0,Math.min(1,x))
function ease(t,a,b){
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
const bell=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const arc=(t,a,b)=>{const p=clamp((t-a)/(b-a));return 4*p*(1-p)}

// The original courtyard stretch, followed by a paw strike, a pounce and a
// slow blink. Evaluate absolutely so scrubbing, revisits and camera changes
// can never move the ball twice. Distances on the floor are in metres.
export function tabbyMotion({age=-1,t=0,still=false,near=false,met=false,knock=false},atHome=false){
  if(atHome&&!met)return null
  const a=atHome||still?-1:age,time=still?0:t
  const rest=a<0?1:ease(a,4.62,5.78)
  const known=met?rest:0,alert=atHome&&!still?clamp(Number(knock)):0
  const listen=!still&&near&&!atHome&&!met?rest:0
  const rise=bell(a,0,.649,4.53,5.64)
  const stretch=sin(PI*ease(a,.23,1.54))*rise
  const lift=bell(a,1.29,1.54,1.59,1.796)
  const swipe=bell(a,1.54,1.754,1.81,2.014)
  const crouch=bell(a,1.854,2.07,2.094,2.204)+bell(a,2.605,2.775,2.834,3.102)
  const hop=arc(a,2.14,2.73),jump=.157*hop
  const chase=bell(a,2.14,2.73,4.12,5.32)
  const catchPaw=bell(a,2.471,2.717,2.94,3.395)
  const joy=bell(a,2.971,3.326,3.887,4.427)
  const settle=bell(a,3.042,3.66,4.558,5.515)
  const purr=joy*sin(10.6*a),breath=still?0:.008*sin(2.62*time)
  const x=-.079+.133*chase+.012*swipe+.009*purr
  const furY=.156+.065*rise+breath-.028*settle-.053*crouch+.014*hop
  const chin=.189+.148*rise-.121*stretch-.079*crouch+.026*hop+
    .022*joy+.013*listen+.024*alert-.012*known+.32*breath
  const blink=still?0:ease(cos(1.7*time+.41*sin(time)),.99,.999)
  const eye=clamp(rise*(1-joy)*(1-blink)+.42*listen+.23*alert)
  const ears=[-1,1].map((side,i)=>{
    const twitch=still?0:ease(cos(2.17*time+1.23*i),.91,1)
    return side*(-.359*(1-rise)+.238*twitch*(.29+.71*listen)+
      alert*(i?.449:.293)+.17*lift-.16*crouch+.064*purr)
  })
  const yaw=.97+.34*rise-.17*joy-.12*settle
  const headYaw=-.676+.245*rise-.316*joy+.061*sin(1.78*time)-.153*listen
  const tilt=.21*(1-rise)-.13*rise+.24*stretch+.14*swipe-.163*joy-.101*alert
  const lean=.17*(1-rise)+.058*rise*sin(3.4*a)+.083*purr-.146*alert
  const flick=still?0:sin(time*2.3)*.057*rest+.43*rise*sin(3.4*a)+.14*purr
  // First roll decelerates against the thread; the landing paw rolls it
  // back. Leave the loop snug against the sleeping cat after a meeting.
  const out=1-(1-clamp((a-1.741)/.715))**2,back=ease(a,2.723,3.605)
  const toyX=.206+.084*out-.092*back-.022*known
  const toyZ=.188-.065*out+.069*back+.011*known
  const toyY=.057+.034*arc(a,1.743,2.033)+.011*arc(a,2.033,2.184)+.012*arc(a,2.737,2.932)
  const spin=-(toyX-.206)/.056
  return {side:atHome?-1:1,x,jump,rise,stretch,lift,swipe,hop,crouch,chase,catchPaw,
    joy,settle,purr,breath,furY,chin,eye,ears,yaw,headYaw,tilt,lean,flick,known,
    toyX,toyY,toyZ,spin}
}

const cream='#ffedbd',ink='#392338',honey='#ffbb42',fur='#f69239',stripe='#b53f22'
const teal='#138888',dark='#20676b',thread='#df355b'

export function paintTabby(c,x,y,scale,state,atHome=false){
  const f=tabbyMotion(state,atHome)
  if(!f||scale<=0)return
  const oval=(color,x,y,w,h,a=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
  const line=(color,width,...v)=>{
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(v[0],v[1])
    for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1])
    c.stroke()
  }
  const triangle=(color,x1,y1,x2,y2,x3,y3)=>{
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x3,y3)
    c.fillStyle=color;c.closePath();c.fill()
  }
  c.save();c.translate(x,y);c.scale(scale*f.side,scale)
  c.lineCap='round';c.lineJoin='round'
  if(!atHome){
    oval(teal,-3,-.6,34,6.2);oval(honey,-3,-1,32,5.6);oval(dark,-3,-1.35,30.2,5.1)
  }
  oval('#3b1f3766',100*f.x,0,27-6*f.hop,3.5-.68*f.hop)
  c.save();c.translate(f.x*100,-f.jump*100);c.scale(.9,.9)
  const rear=-13-3*f.stretch,front=14+12*f.stretch
  const top=-100*f.furY
  const tailX=-21-5*f.stretch
  const tailY=top+8*f.settle
  // The white end of the striped tail uncurls before the jump.
  const tx=tailX+12-18*f.rise+6*f.flick,ty=-4-42*f.rise-8*f.flick+9*f.settle
  c.beginPath();c.moveTo(tailX,tailY)
  c.bezierCurveTo(tailX-24,tailY-30*f.rise,tx-21,ty+6-15*f.rise,tx,ty)
  c.strokeStyle='#b54c25';c.lineWidth=9;c.stroke()
  line('#ffce89',8,tx-5,ty-2*f.rise,tx+2,ty)

  function paw(bias,back,swat){
    const forward=back?rear:front
    const dx=swat?12*f.swipe+6*f.catchPaw-2*f.lift:0
    const up=swat?9*f.lift+3.5*f.swipe:0
    const px=forward+bias+dx,py=-4-up-3*f.hop
    line(bias>0?'#cc5b29':fur,10.5,back?-11:10,top+2,px,py)
    oval(cream,px+.9,py,6.2,4.1)
  }
  paw(4,true,false);paw(3.5,false,false)
  c.save();c.translate(-4,top);c.rotate(.335*f.stretch-.26*f.settle)
  const width=25.8+3*f.stretch
  oval('#cc5b29',0,1,width+1,14.8)
  oval(fur,0,-1,width,13.3+f.rise)
  for(let j=-1;j<=1;j++)oval(stripe,j*8.4,-10,2.45,5.6,.29)
  oval(cream,12,4,12,9.5)
  c.restore()
  paw(-2,true,false)
  const hx=17+7*f.stretch,hy=-f.chin*100
  line(teal,5.7,hx-13,hy+7,hx-3,hy+13,hx+8,hy+10)
  oval(honey,hx-2,hy+15,3.7,3.7)
  c.save();c.translate(hx,hy);c.rotate(-f.lean)
  for(const side of [-1,1]){
    c.save();c.translate(side*11,-8);c.rotate(-f.ears[side<0?0:1])
    triangle('#f28534',-side*7,-3,side*5,-16.5,side*8,6)
    triangle('#994449',-side*3,-3,side*4,-12,side*5,1)
    c.restore()
  }
  oval('#ffaf49',0,0,19.7,16)
  oval(cream,2.4,6.3,14.7,9)
  const face=2.1+2.7*(f.headYaw+.68)
  for(const side of [-1,1]){
    oval(stripe,side*5,-11.4,1.75,4.7,-side*.29)
    const ex=face+side*7.5
    if(f.eye<.15){
      const lift=f.joy>.5?-2:1.75
      line(ink,1.87,ex-3,0,ex,lift,ex+3,0)
    }else{
      oval(ink,ex,0,2.86,4.04*f.eye)
      if(f.eye>.46)oval(cream,ex-.65,-1.58*f.eye,.89,.89)
    }
    for(let k=-1;k<=1;k++)line(cream,.79,face+side*7,6,side*22,5+k*3.9)
  }
  oval(ink,face,4.6,2.36,1.51)
  line('#86432c',1.02,face-3,7,face-1.5,8,face,6.1,face+1.5,8,face+3,7)
  c.restore()
  paw(-.25,false,true)
  c.restore()

  const bx=f.toyX*100,by=-f.toyY*100
  line(thread,1.03,bx-.5,by+3.1,bx-4,-.4,bx-9,-1.1,bx-13.3,-.3,bx-17,-1.9)
  c.save();c.translate(bx,by);c.rotate(-f.spin)
  oval('#9f2747',0,0,5.82,5.72)
  oval(thread,-.26,-.67,5.28,5.04)
  line('#ff9da4',.92,-4.1,-3.1,-.8,-2.7,2.6,-1.6,5.1,.11)
  line('#ffbe89',.92,-4.86,-.7,-1,.1,3.92,2.7)
  line('#ff8898',.91,-.72,-5.12,-2.65,.14,-2.54,4.43)
  c.restore()
  if(f.known){
    c.save();c.translate(bx-4.1,by-3);c.scale(f.known,f.known)
    triangle(honey,0,0,-4.01,-3.16,-4.27,.51)
    triangle(honey,0,0,.9,-4.35,3.67,-3.11)
    oval(cream,0,0,1.34,1.34);c.restore()
  }
  c.restore()
}
