// All positions and radii are in fractions of screen width, y down. Depth
// is a multiple of the camera-to-keel distance. Nothing reads a game clock,
// chooses a heading or changes the vessel's transform.
const {PI,sin,cos,min,max,abs}=Math,tau=2*PI
const lerp=(a,b,u)=>a+(b-a)*u
const limit=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const ease=(v,a,b)=>{const u=limit((v-a)/(b-a));return u*u*(3-2*u)}
const pulse=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d))
export const ice=0x98edfc,teal=0x52cecc,gold=0xffbd6d,cream=0xffefbd,lilac=0xbba5ff,rose=0xff988d

// Hold the choice of side for a whole visit, even if the player crosses
// the middle of the view. Reset when the score ends or is scrubbed back.
export function visitTrack(){
  let previous=-1,last=0,side=1
  return (cue,aspect)=>{
    if(!cue||!(cue.weight>0)||!Number.isInteger(cue.index)||cue.index<0||cue.index>4){
      previous=-1
      return null
    }
    if(cue.index!==previous||cue.progress<last){
      side=cue.boatX<.38?1:cue.boatX>.62?-1:[-1,1,-1,-1,1][cue.index]
      previous=cue.index
    }
    last=cue.progress
    return visitPose(cue,aspect,side)
  }
}

// Sweeping visitors follow a shallow gravity well. The track sags just
// before the bow, runs under the hull and climbs out behind the stern.
function sweep(f,u){
  const {h,s,bx,by,bw,steer,side}=f
  const ray=f.index===4
  const x=.5+side*(ray?.622:.591)*(1-2*u)
  const gap=abs(x-bx+.013*s*steer)
  const near=1-ease(gap,bw*.41+(ray?.065:.03)*s,bw*.62+.244*s)
  const high=h*((ray?.535:.486)+.032*sin(PI*1.73*u)+.016*steer)
  const low=min(.712*h,by+s*((ray?.073:.051)+.008*sin(PI*4*u)))
  return [x,lerp(high,low,near),near]
}

export function visitPose(cue,aspect,side=1){
  const h=1/aspect,s=min(1,h),bx=cue.boatX,by=cue.boatY*h,bw=cue.boatWidth
  const {index,steer,roll}=cue,u=limit(cue.progress)
  const f={index,u,h,s,bx,by,bw,steer,roll,side,face:-side,weight:limit(cue.weight)}
  if(index===0||index===4){
    const ray=index===4
    const [x,y,near]=sweep(f,u)
    const [ax,ay]=sweep(f,u-.002),[cx,cy]=sweep(f,u+.002)
    const bank=limit(Math.atan((cy-ay)/(cx-ax))+.066*steer*near,-.47,.47)
    const depth=1.58-.31*sin(PI*u)-.18*near
    const flap=tau*(2.24*u+.08*sin(tau*u))
    return {...f,x,y,near,depth,flap,bank,tilt:ray?.23*sin(flap):u*5.48,
      yaw:ray?.22*cos(PI*2*u)-.09*steer:u*7.6,
      r:s*(ray?.116:.0174)*(.78+.22*sin(PI*u))*(1-(ray?.29:0)*near)}
  }

  // Keep silhouettes in a lateral pocket below the planets. If the helm
  // moves underneath, dip behind the keel instead of swapping sides.
  const saucer=index===1,nova=index===2
  const approach=nova?1:saucer?pulse(u,0,.34,.68,1):pulse(u,.01,.32,.64,1)
  const reach=bw*.52+s*(nova?.161:saucer?.116:.132)
  const edge=side<0?-.082:1.082
  const stop=limit(bx+side*reach-.019*steer*s,.114*s,1-.114*s)
  const x=lerp(edge,stop,approach)+s*(saucer?.018*sin(3*PI*u):nova?0:.018*sin(tau*u))
  const near=1-ease(abs(x-bx),bw*.39+s*.04,bw*.55+s*.125)
  const nod=saucer?pulse(u,.304,.405,.443,.508)+.58*pulse(u,.512,.556,.58,.67):0
  const sky=nova?.519*h:saucer?.508*h+s*(.036*nod+.018*sin(PI*5*u)):.494*h+s*(.077*sin(PI*u)-.015*sin(3*PI*u))
  const y=lerp(sky,min(.718*h,by+.066*s),near)
  const r=s*(saucer?.082:nova?.034:.093)*(.66+.34*approach)*(1-.41*near)
  const depth=1.78-.49*approach+.129*cos(tau*u)
  const bank=saucer?side*(.16*cos(PI*4*u)-.19*nod)+.093*steer:
    nova?0:side*(.19-.39*sin(1.27*PI*u))+.08*steer
  const f0={...f,x,y,r,near,depth,bank,nod,tilt:saucer?.181+.116*nod:.19+.26*cos(PI*2*u),
    yaw:saucer?.48*sin(u*3.5):-.41+.64*sin(PI*u),wings:pulse(u,.16,.42,.61,.83)}
  if(!nova)return f0
  const joined=ease(u,.25,.525),burst=ease(u,.47,.96)
  const spin=PI*(.1+1.62*u+.18*joined)
  const gap=s*(.126*(1-ease(u,.021,.521)))*(1-.51*near)
  f0.pair=1-joined;f0.burst=burst
  f0.dx=gap*cos(spin);f0.dy=.67*gap*sin(spin)
  f0.tint=pulse(u,.31,.55,.63,.99)
  return f0
}

// One constellation ray. The tips lag the shoulder, the trailing edge
// follows the leading edge and the spine bends before the tail catches up.
export function wingPoint(f,sign,v,back){
  const wave=f.flap-1.56*v-.71*back
  const rise=sin(wave)*v*v
  const chord=(1-v)**1.12*(1.226+.072*sin(wave))
  const x=.53-.4*v-.36*v*v+.098*sin(PI*v)-chord*back+.049*sin(wave)*v
  const y=sign*v*(.843-.12*rise+.067*sin(PI*v))+.184*rise+.073*back*sin(wave)
  return [x,y,.23*(1-v)*(1-back)+.46*rise+.08*sign*v]
}

// Narrow creases, from the bright leading edge to the indigo rear fold.
export const finLight=[0x8aebde,0x389eae,0x276e91,0x285982,0x377aa0]
export const finShade=[0x58c9c8,0x288aa2,0x265d89,0x214879,0x326792]

function point(f,x,y){
  const a=f.bank,xx=f.face*x*f.r,yy=-y*f.r
  return [f.x+xx*cos(a)-yy*sin(a),f.y+xx*sin(a)+yy*cos(a)]
}

function trail(ink,steps,sample,color,strength){
  let a=sample(0)
  for(let j=1;j<=steps;j++){
    const b=sample(j/steps)
    ink.line(a[0],a[1],b[0],b[1],a[2],b[2],color,strength*.5*(a[3]+b[3]),a[4],b[4])
    a=b
  }
}

// An illuminated seam on the field beneath the hull. Only this line and
// a few crumbs of light come forward on the illustrated pass.
function reflection(f,ink){
  const {index,u,s,bx,by,bw,roll,steer,near}=f
  let power
  if(index===0||index===4)power=near+(1-near)*.89*sweep(f,u-.105)[2]
  else if(index===1)power=.68*f.nod
  else if(index===2)power=f.tint*.74
  else power=f.wings*.44
  if(power<.004)return
  const tone=index===2||index===3?gold:ice
  const cx=bx-.034*s*steer,cy=by+.025*s
  const span=min(bw*.53,.24*s)
  ink.glow(cx,cy,span,.029*s,roll,tone,.30*power,.96)
  for(let lane=0;lane<3;lane++){
    trail(ink,25,v=>{
      const x=(2*v-1)*span
      const caustic=.004*sin(v*9+u*11+lane)+.0031*cos(v*16-u*7+lane*.71)
      return [cx+x,cy+x*roll+s*(.008*lane+caustic),
        s*(lane?.00091:.00184)*sin(PI*v),sin(PI*v)**2,.968]
    },lane===1?lilac:tone,(lane?.51:.78)*power)
  }
  for(let k=0;k<7;k++){
    const v=(k*.314+u*.42)%1,x=(2*v-1)*span
    ink.pin(cx+x,cy+x*roll+.009*s*sin(2.27*k+tau*u),
      (.0025+.0042*sin(PI*v))*s,k%3?tone:cream,.79*power*sin(PI*v),.958,k*.61)
  }
}

function comet(f,ink){
  const {u,s,x,y,r,depth}=f
  const sample=(v,lane)=>{
    const [a,b]=sweep(f,u-v*.266)
    const trail=v*(1+.17*sin(v*8+u*9))
    const d=trail*(.011*lane+.012*sin(v*7+u*8+lane))*s
    return [a,b+d,(lane===0?.011:.0022)*s*(1-v*.68),Math.pow(1-v,1.51),depth+.26*v]
  }
  for(const lane of [0,1,-1,2])trail(ink,34,v=>sample(v,lane),lane===0?teal:lane===1?cream:lane===2?lilac:ice,lane===0?.47:.86)
  for(let n=0;n<17;n++){
    const v=(.721*n+u*1.08)%1,[a,b]=sample(v,n%5-2)
    ink.pin(a,b+.016*s*sin(n*2.41),(.0018+.0033*(n%3===0))*s, n%4?ice:gold,
      sin(PI*v)*.71,depth+.19*v,n+.6*u)
  }
  ink.glow(x,y,r*4.7,r*3.4,f.bank,ice,.40,depth+.08)
  ink.pin(x,y,r*1.72,cream,.75,depth-.048,u*.53)
}

function saucer(f,ink){
  const {u,r,x,y,depth,nod,face,bx,by,s}=f
  const [px,py]=point(f,0,-.236)
  const ask=pulse(u,.227,.415,.558,.717)
  const tx=lerp(x+face*r*.56,bx-face*f.bw*.39,.53+.23*nod)
  const ty=max(py+.03*s,min(.724*f.h,by+.022*s))
  ink.glow(x,y,r*1.52,r*.52,f.bank,teal,.25,depth+.065)
  if(ask>.002){
    ink.line(px,py,tx,ty,.027*r,.40*r,ice,.102*ask,depth+.034,1.078)
    ink.line(px,py,tx,ty,.006*r,.026*r,ice,.51*ask,depth+.03,1.069)
    ink.glow(tx,ty,r*.64,r*.087,-.09,ice,.46*ask,1.062)
    ink.pin(tx,ty,r*.11,cream,.87*ask,1.059,.43)
    for(let k=0;k<5;k++){
      const v=(u*1.42+.2*k)%1
      ink.pin(lerp(px,tx,v)+.045*r*sin(k+u*9),lerp(py,ty,v),.036*r,ice,ask*sin(PI*v),1.05,0)
    }
  }
  const [ex,ey]=point(f,.07,.725)
  ink.glow(ex,ey,.15*r,.15*r,0,gold,.66,depth-.059)
}

function nova(f,ink){
  const {x,y,dx,dy,r,depth,burst,tint,pair,u}=f
  for(const side of [-1,1]){
    ink.glow(x+side*dx,y+side*dy,r*1.88,r*1.88,0,side<0?ice:gold,.37*pair,depth+.04)
  }
  if(tint<=0)return
  // Long, overlapping envelopes. The centre cools while the wave expands.
  ink.glow(x,y,r*(3.04+burst*2.21),r*(2.08+burst),-.15,lilac,.33*tint,depth+.09)
  ink.glow(x,y,r*1.77,r*1.77,0,gold,.49*tint,depth+.07)
  for(const side of [-1,1]){
    const rot=side*.35-.13
    trail(ink,44,v=>{
      const a=tau*v+u*side,dx=(.43+3.19*burst)*r*cos(a),dy=(.11+1.19*burst)*r*sin(a)
      return [x+dx*cos(rot)-dy*sin(rot),y+dx*sin(rot)+dy*cos(rot),r*(.035-.016*burst),.67+.27*sin(a),depth+.09*sin(a)]
    },side>0?ice:rose,.76*tint)
  }
  for(let k=0;k<16;k++){
    const a=k*tau/16+.25*burst,b=(.39+burst*(k%2?1.83:3.34))*r
    const dx=cos(a)*b,dy=.72*sin(a)*b
    ink.line(x+.65*dx,y+.65*dy,x+dx,y+dy,.008*r,.026*r,k%3?cream:ice,.41*tint,depth,depth+.04)
    ink.pin(x+dx,y+dy,r*(k%2?.058:.107),k%3?gold:ice,.78*tint,depth-.05,a)
  }
}

function scout(f,ink){
  const {u,r,depth,bank,wings}=f
  for(const side of [-1,1]){
    const [x,y]=point(f,-.65,.233*side)
    const reach=(1.38-.73*wings+.08*sin(29*u))*r
    const endX=x-f.face*reach*cos(bank),endY=y-f.face*reach*sin(bank)
    ink.line(x,y,endX,endY,.094*r,0,lilac,.29,depth+.09,depth+.26)
    ink.line(x,y,endX,endY,.033*r,0,ice,.86,depth+.085,depth+.27)
    ink.glow(x,y,.213*r,.116*r,bank,ice,.65,depth+.013)
  }
  const [x,y]=point(f,.52,.105)
  const wink=pulse(u,.366,.415,.433,.505)+pulse(u,.466,.539,.562,.659)
  if(wink>0)ink.pin(x,y,r*.24,cream,.9*wink,depth-.081,.13)
}

function ray(f,ink){
  const {depth,r,flap}=f
  const path=v=>{
    const [x,y]=point(f,-.54-1.74*v,.13*sin(flap-4.91*v)*v+.056*sin(flap))
    return [x,y,r*(.021-.017*v),1-v*v,depth+.132*v]
  }
  trail(ink,27,path,ice,.72)
  for(let k=0;k<6;k++){
    const [x,y]=path((k+1)/7)
    ink.pin(x,y,r*(.04+.02*sin(k+flap)),k%2?cream:teal,.79,depth+.046,k*.32)
  }
  ink.glow(f.x,f.y,r*1.1,r*.63,f.bank,teal,.13,depth+.096)
  for(const sign of [-1,1]){
    const [ax,ay]=wingPoint(f,sign,1,0),[x,y]=point(f,ax,ay)
    ink.glow(x,y,.16*r,.12*r,f.bank,ice,.42,depth-.084)
    ink.pin(x,y,.087*r,cream,.84,depth-.102,.45)
  }
}

const lights=[comet,saucer,nova,scout,ray]
export function visitLight(f,ink,front=false){
  if(front)reflection(f,ink)
  else lights[f.index](f,ink)
}
