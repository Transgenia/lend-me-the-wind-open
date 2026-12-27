import {airMotion,approachSide,planeAt,ribbonAt,wishAt} from './air-paths.js'

const {sin,cos,PI}=Math
const ink='#252340',blue='#17546f',teal='#117c82',mint='#75e6d7',ivory='#fff1cc',
  gold='#ffc552',orange='#ed692f',rose='#d94260'
const tracks=new WeakMap()
function cut(c,color,...points){
  c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
}
function oval(c,color,x,y,rx,ry=rx,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*PI);c.fillStyle=color;c.fill()
}
function thread(c,color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.stroke()
}
function place(c,m,h){
  const k=m.size*h,dir=m.side||1
  c.save();c.translate(m.x*h,m.y*h);c.rotate((m.angle||0)*dir)
  c.scale(dir*k,-k)
}
function kite(c,m,w,h){
  place(c,m,h)
  c.scale(cos(m.bank),1)
  const tail=[]
  for(let j=0;j<=17;j++){
    const [x,y]=ribbonAt(m,j/17)
    tail.push(x,y)
  }
  thread(c,'#ffe9b9',.016,...tail)
  for(let j=0;j<3;j++){
    const [x,y]=ribbonAt(m,.19+j*.36)
    c.save();c.translate(x,y);c.rotate(.44*sin(5.39*m.t-j*1.33))
    for(const d of [-1,1]){
      cut(c,[orange,mint,gold][j],0,0,d*.083,.05,d*.065,-.027)
      cut(c,ivory,0,0,d*.065,-.027,d*.079,-.051)
    }
    c.restore()
  }
  const corners=[[0,0],[.48,.543],[.966,0],[.46,-.666]]
  const hub=[.47+.033*sin(m.bank),.036]
  for(let j=0;j<4;j++){
    const a=corners[j],b=corners[(j+1)%4]
    cut(c,[teal,gold,rose,blue][j],...a,...hub,...b)
    const mid=a.map((v,i)=>(v+b[i])*.5)
    const mark=f=>mid.map((v,i)=>v*(1-f)+hub[i]*f)
    const stripe=p=>p.map((v,i)=>v*.195+mid[i]*.55+hub[i]*.255)
    cut(c,j%2?ivory:mint,...mark(.10),...stripe(a),...mark(.493),...stripe(b))
    thread(c,ink,.017,...a,...b)
    thread(c,ivory,.012,...a,...hub)
  }
  oval(c,gold,...hub,.047)
  oval(c,ivory,hub[0]-.008,hub[1]+.008,.021)
  c.restore()
}
function plane(c,m,w,h){
  c.save()
  const span=w/h
  for(let j=0;j<18;j++){
    const u=j/18,v=(j+1)/18,a=planeAt(m.p-u*.183,span),b=planeAt(m.p-v*.183,span)
    thread(c,'#fff0d571',m.size*h*.053*(1-u),
      (a.x-m.size*.411)*h,(a.y-u*.007*sin(6*u-m.t))*h,
      (b.x-m.size*.411)*h,(b.y-v*.007*sin(6*v-m.t))*h)
  }
  place(c,m,h)
  const extent=sin(m.bank)
  const wing=d=>{
    c.save();c.scale(1,d*extent)
    cut(c,d>0?ivory:'#edca8e',.232,.015,.075,.663,-.112,.641,-.129,.047)
    cut(c,orange,.109,.526,.075,.663,-.112,.641,-.111,.518)
    thread(c,blue,.021,.113,.49,-.108,.482)
    c.restore()
  }
  wing(1)
  cut(c,orange,-.434,.024,-.528,.233,-.397,.213,-.25,.024)
  cut(c,gold,-.49,.025,-.431,.124,-.226,.032,-.433,-.096)
  thread(c,ivory,.028,-.485,.158,-.367,.155)
  thread(c,ink,.023,.211,-.046,.126,-.16)
  oval(c,ink,.125,-.16,.048)
  oval(c,ivory,.125,-.16,.02)
  oval(c,teal,.089,.098,.183,.121)
  cut(c,mint,.053,.174,.123,.206,.194,.164,.143,.146)
  thread(c,ivory,.018,.113,.215,.153,.087)
  oval(c,gold,.007,0,.456,.122)
  cut(c,blue,.084,.036,-.379,.034,-.17,-.024,.071,-.029)
  wing(-1)
  oval(c,orange,.362,.01,.111,.114)
  oval(c,ink,.446,.016,.051,.063)
  const prop=cos(22*m.t)*.253
  thread(c,ivory,.026,.469,.01-prop,.469,.01+prop)
  oval(c,orange,.488,.018,.042)
  c.restore()
  c.restore()
}
function wish(c,m,w,h){
  const span=w/h
  if(m.trail>.001){
    c.save();c.globalAlpha*=m.trail
    const core=wishAt(m.u,span),tail=wishAt(m.u-m.length,span)
    const streak=c.createLinearGradient(core.x*h,core.y*h,tail.x*h,tail.y*h)
    streak.addColorStop(0,'#fffee7');streak.addColorStop(.49,'#b2efe1db');streak.addColorStop(1,'#91b1ff00')
    for(let j=0;j<22;j++){
      const u=j/22,a=wishAt(m.u-u*m.length,span),b=wishAt(m.u-(j+1)/22*m.length,span)
      const k=h*m.size*(1-u)
      thread(c,'#ecd9e936',k*.79,a.x*h,a.y*h,b.x*h,b.y*h)
      thread(c,streak,k*.228,a.x*h,a.y*h,b.x*h,b.y*h)
    }
    for(let i=0;i<4;i++){
      const u=(i*.219+.39*m.t)%1,a=wishAt(m.u-u*m.length,span)
      oval(c,i%2?gold:ivory,a.x*h,(a.y+.012*u*sin(i*5+m.t))*h,m.size*h*.216*(1-u))
    }
    c.restore()
  }
  if(m.spark<.001)return
  place(c,m,h)
  c.globalAlpha*=m.spark
  const light=c.createRadialGradient(0,0,0,0,0,2.8)
  light.addColorStop(0,'#fff7c295');light.addColorStop(.41,'#ffd6934c');light.addColorStop(1,'#ffcea900')
  oval(c,light,0,0,2.8)
  c.rotate(1.2*m.t)
  for(let j=0;j<8;j++){
    c.rotate(PI/4)
    cut(c,j%2?ivory:gold,j%2?1:.55,0,0,-.19,0,.19)
  }
  oval(c,'#fffde4',0,0,.406)
  c.restore()
}
function swallows(c,flock,w,h){
  for(const m of flock){
    place(c,m,h)
    const wing=d=>{
      c.save()
      const tip=sin(m.flap+d*m.bank)
      c.scale(1,.12+tip)
      cut(c,d<0?blue:teal,.171,.035,.121,.361,-.225,.786,-.242,.312,-.178,.033)
      cut(c,ink,.121,.361,-.225,.786,-.109,.296)
      cut(c,mint,.159,.052,.103,.365,-.093,.57,.047,.317)
      c.restore()
    }
    wing(-1)
    cut(c,ink,-.158,.031,-.58,.178,-.33,.018,-.522,-.091,-.118,-.032)
    cut(c,teal,-.175,.045,-.57,.171,-.31,.052)
    oval(c,blue,.061,.006,.339,.101)
    oval(c,ivory,.113,-.05,.224,.067)
    oval(c,ink,.33,.043,.106,.087)
    oval(c,orange,.336,-.016,.079,.056)
    cut(c,gold,.397,.058,.496,.035,.391,.009)
    oval(c,ivory,.365,.066,.017)
    wing(1)
    c.restore()
  }
}
function seeds(c,tufts,w,h){
  for(const m of tufts){
    place(c,m,h)
    thread(c,ivory,.023,0,-.158,0,.094)
    oval(c,'#804832',0,-.258,.096,.127)
    oval(c,gold,.027,-.218,.068,.085)
    for(let j=0;j<18;j++){
      const a=j*2.4+m.spin,x=(.282+.137*cos(j*.613))*cos(a),y=.419+.127*sin(j*.613)
      c.beginPath()
      c.moveTo(0,.047);c.quadraticCurveTo(0,.357,x,y)
      c.strokeStyle=j%3?'#fff9e2eb':'#e9c4f6db';c.lineWidth=.024;c.stroke()
      oval(c,'#fffaed',x,y,.032,.017,a)
    }
    c.restore()
  }
}

const painters=[kite,plane,wish,swallows,seeds]
export function paintAirVisit(c,cue,w,h){
  if(!cue){tracks.delete(c);return}
  // The folded paper and the crew always print over this layer.
  if(cue.pass==='front'||!painters[cue.index]||!w||!h)return
  if(!tracks.has(c))tracks.set(c,approachSide())
  const side=tracks.get(c)(cue)
  if(!(cue.weight>0))return
  const motion=airMotion(cue,w/h,side)
  c.save();c.globalAlpha*=cue.weight;c.lineCap='round';c.lineJoin='round'
  painters[cue.index](c,motion,w,h)
  c.restore()
}
