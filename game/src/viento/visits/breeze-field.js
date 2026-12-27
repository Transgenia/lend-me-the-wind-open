// X and Y are measured in picture heights, Z in distances to the keel.
// Both renderers sample this field. Nothing here advances the voyage.
const {sin,cos,PI,abs}=Math,tau=2*PI
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const cycle=x=>x-Math.floor(x)
const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
const point=()=>({x:0,y:0,z:1,r:0,a:0,nx:0,ny:0,nz:0})
const path=(count,color,kind)=>({points:Array.from({length:count},point),color,kind})
export const tones=['#fff1d2','#cfdced','#f5d2bf','#c4d5e3','#f6deae',
  '#e7bf88','#8faeaa','#bc7566','#da9168','#596988','#66a3a8','#eedbad']

// Cross sections turn in space. The translucent edge travels in depth
// as well as height, especially as a ribbon curls under the paper hull.
function normals(row){
  const pts=row.points
  for(let i=0;i<pts.length;i++){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(i+1,pts.length-1)],p=pts[i]
    const dx=b.x-a.x,dy=b.y-a.y,k=p.r/Math.max(1e-7,Math.hypot(dx,dy))
    p.nx=-dy*k;p.ny=dx*k
  }
}

// Soft, irregular gusts. A strand grows from nothing, drifts across a
// small part of the sky and evaporates before the next one can appear.
function veil(row,i,f){
  const {time:t,w,short,bend,drive,soft,parallax}=f
  const far=i<3,rate=(far?.068:.142)+.021*sin(7.05*i)
  const phase=t*rate+i*.618034+.127,age=cycle(phase)
  const seed=3.74*Math.floor(phase)+i*4.084
  const power=ease(age/.254)*ease((1-age)/.343)
  const x0=w*(.087+.827*cycle(.197+i*.415+.073*sin(seed)))
    +short*((far?.156:.27)*(.5-age)-parallax*(far?.12:.057))
  const y0=.484+cycle(.73*i+.226+.094*cos(seed))*.281
  const span=short*(far?.402:.217)*(1+.214*cos(seed*1.85)+.207*age+.134*drive)
  const altitude=(far?1.975:1.29)+.238*cos(seed)
  const lift=.069*short*(.59+age)*sin(seed*.83)
  const start=seed+.737*t,roll=.63*cos(.63*t+seed)+.39*bend
  const k=(far?.073:.102)*power*soft
  for(let j=0;j<row.points.length;j++){
    const p=row.points[j],u=j/(row.points.length-1),a=sin(PI*u),v=u-.5
    const curl=sin(start+4.68*u),turn=cos(start*.547+2.14*u)
    const fan=roll+.74*curl
    p.x=x0+span*(v+.071*turn*a)-.034*short*bend*a
    p.y=y0+lift*v+short*(.013*sin(1.8*seed+.67*t)+.022*curl+.037*a*turn)
    p.z=altitude+.141*turn+.113*v+.046*bend*curl
    p.r=short*(far?.059:.029)*a*(.83+.17*curl+.13*turn)*(.86+.14*cos(fan))
    p.nz=p.r*1.17*sin(fan)
    p.a=k*a*(.76+.24*turn)
  }
  normals(row)
}

// The outer edge carries more air as the pilot turns. The two wakes
// open at different rates and roll back into the lee of the keel.
function rollAt(p,f,side,u){
  const {x,y,width,bend,time:t,drive,roll}=f
  const a=side>0?1.27:.24
  const angle=(side>0?7.64:8.81)*u+a+.74*sin(.922*t+a)+bend*(.35+u)
  const radius=(.053+.109*u)*(.88+.13*cos(.791*t+a))
  const drift=(.053+u*(.52+.13*drive)+radius*sin(angle))*side-.427*bend*u*u
  const lift=.041+.134*u+radius*(.48-.34*cos(angle))+.031*u*sin(t*1.149+side)
  p.x=x+drift*width
  p.y=y+width*(lift+roll*drift*.53+.028*bend*side*u)
  p.z=1+.135*side*sin(angle+.354)+.12*bend*u-.093*cos(angle*1.3)
}
function eddy(row,f,side){
  const phase=.78*f.time+side*1.24
  const force=(.86-side*.33*f.bend)*(.78+.22*sin(phase))
  const end=.817+.122*cos(phase*.923)
  for(let i=0;i<row.points.length;i++){
    const q=i/(row.points.length-1),p=row.points[i],spread=sin(PI*q)
    const wave=sin(phase*2.19-q*7.22)
    rollAt(p,f,side,end*q)
    p.a=(.224+.034*wave)*force*spread*f.soft
    p.r=f.width*(.071+.026*wave)*spread*(1-.42*q)
    p.nz=p.r*(.89*cos(phase+q*5.2)+.34*f.bend)
  }
  normals(row)
}

function leafAt(leaf,i,f){
  const side=i%2?1:-1,a=i*2.401
  const u=cycle(f.phase*(.275+.052*cos(a))+i*.38197)
  const lift=sin(PI*u),flap=f.time*(2.8+.43*cos(a))+a
  const weight=ease(u/.118)*ease((1-u)/.238)
  const trace=leaf.trace
  for(let n=0;n<trace.points.length;n++){
    const p=trace.points[n],q=n/(trace.points.length-1),v=Math.max(0,u-.157*q)
    rollAt(p,f,side,v)
    p.x+=f.width*lift*(.086*sin(a+v*5.88)+.034*cos(flap))
    p.y+=f.width*lift*(.072*cos(a+v*4.41)+.029*sin(flap))
    p.z+=.12*cos(a+.684*f.time)*lift
    p.r=f.short*(.00119+.00044*f.drive)*(1-q)*weight
    p.a=weight*f.soft*(.292+.042*sin(a))*(1-q)
    p.nz=0
  }
  normals(trace)
  const p=trace.points[0],before=trace.points[1]
  leaf.x=p.x;leaf.y=p.y;leaf.z=p.z
  leaf.angle=Math.atan2(p.y-before.y,p.x-before.x)+.493*sin(flap*.61)
  leaf.bank=flap+.61*f.bend
  leaf.size=f.short*(.0061+.00182*cos(a))*(.741+.251*lift)*weight
  leaf.alpha=f.soft*(.59+.146*sin(a+flap))*(.836-.122*f.bend*side)
}

// A bowed bamboo spar, a delta and a long diamond, each cut differently.
// The upper paper resists the gust. Its knots catch up one by one.
const cuts=[
  [[-.51,-.087],[.036,-.614],[.409,-.112],[.084,.61],[0,-.027]],
  [[-.582,.23],[-.087,-.543],[.513,.272],[.035,.068],[-.023,-.118]],
  [[-.379,-.103],[.03,-.514],[.351,-.047],[-.067,.673],[-.023,.018]]
]
function paperKite(kite,i,f){
  const {time:t,w,short,bend,drive,parallax}=f,seed=i*4.26
  const pulse=sin(t*(.583+.053*i)+seed)+.39*sin(1.51*t+seed*.74)
  const side=i===1?1:-1
  const h=short*[.047,.043,.033][i]
  const pitch=.36*pulse+.23*bend
  const tilt=side*.14+.21*sin(t*.85+seed)+.14*bend
  const drift=.024*sin(t*.337+seed)-parallax*.039
  const cx=w*[.078,.933,.265][i]+short*drift
  const cy=[.405,.363,.091][i]+short*(.027*pulse-.024*drive+.009*cos(seed+.39*t))
  const depth=[1.79,2.22,2.57][i]+.146*sin(t*.57+seed)+.088*side*bend
  const visible=1-ease((abs(cx-f.x)-.49*f.width)/(.087*short))
  kite.alpha=(i===2?.43:.69)*f.soft*(1-.78*visible*ease((cy-.318)/.098))
  if(i===2)kite.alpha*=ease((w-1.2)/.38)
  const pose=(p,x,y,z)=>{
    const a=cos(pitch)*x+sin(pitch)*z
    p.x=cx+h*(a*cos(tilt)-y*sin(tilt))
    p.y=cy+h*(a*sin(tilt)+y*cos(tilt))
    p.z=depth+h*(x*sin(pitch)-z*cos(pitch))
  }
  for(let j=0;j<5;j++){
    const [x,y]=cuts[i][j],wing=j===0||j===2
    pose(kite.corners[j],x,y+(wing?.043*sin(2.37*t+j+seed):0),
      j===4?.197:wing?-.104-.081*sin(t*2+j+seed):.011)
  }
  const [x0,y0]=cuts[i][3]
  for(let j=0;j<kite.tail.points.length;j++){
    const p=kite.tail.points[j],u=j/(kite.tail.points.length-1)
    const wave=sin(2.93*t+seed-4.89*u)
    pose(p,x0+u*(.317*side-.43*bend+.248*wave),
      y0+u*(.739+.07*cos(2.23*t+seed-4*u)),.011*(1-u)+.173*u*cos(2.494*t+seed-3.894*u))
    p.r=h*.016*(1-.55*u);p.nz=0;p.a=kite.alpha*.85
  }
  normals(kite.tail)
  kite.size=h
}

export function breezeField(){
  const veils=[1,2,3,0,1,2,0].map((color,i)=>path(i<3?17:20,color,i<3?'mist':'wisp'))
  const eddies=[path(28,1,'curl'),path(28,0,'curl')]
  const leaves=Array.from({length:16},(_,i)=>({trace:path(7,i%3?4:1,'trail')}))
  const kites=cuts.map((_,i)=>({corners:Array.from({length:5},point),tail:path(13,11,'thread'),colors:[
    [8,11,5,7],[6,9,10,11],[8,7,11,5]
  ][i]}))
  const field={veils,eddies,leaves,kites,phase:0,bend:0,drive:0}
  let previous
  return (j,t,anchor,still=false)=>{
    const f=field,quiet=still||j.still,time=quiet?0:t
    const first=previous==null||time<previous||time-previous>.45
    const dt=first?0:time-previous
    previous=time
    const turn=quiet?0:clamp(j.steer||0,-1,1)
    const speed=quiet?0:clamp(4.1*(j.speed||0)+.36*abs(turn))
    f.bend=first?turn:f.bend+(turn-f.bend)*(1-Math.exp(-5.2*dt))
    f.drive=first?speed:f.drive+(speed-f.drive)*(1-Math.exp(-4.6*dt))
    f.phase=first?time:f.phase+dt*(1+.61*f.drive)
    f.time=time;f.short=Math.min(1,anchor.w)
    f.w=anchor.w;f.width=anchor.width;f.x=anchor.x;f.y=anchor.y;f.roll=anchor.roll||0
    f.parallax=clamp(j.x||0,-1,1)
    f.soft=(quiet?.52:1)*(1-.31*(j.visit?.weight||0))*(1-.28*(j.idle?.weight||0))*
      (j.trial?.42:1-.54*(j.finalBeat||0))
    for(let i=0;i<veils.length;i++)veil(veils[i],i,f)
    eddy(eddies[0],f,-1);eddy(eddies[1],f,1)
    for(let i=0;i<leaves.length;i++)leafAt(leaves[i],i,f)
    for(let i=0;i<kites.length;i++)paperKite(kites[i],i,f)
    return f
  }
}
