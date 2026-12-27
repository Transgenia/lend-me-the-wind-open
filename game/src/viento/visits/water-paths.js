// The anchor of each visitor lies on the water, in viewport-height units.
// Its local X points towards the nose, Y up, Z towards the near bank.
// Both editions use these same anatomy, contact and timing cues.
const {PI,sin,cos,abs,min,max}=Math,tau=2*PI
const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n))
const mix=(a,b,t)=>a+(b-a)*t
export function fade(t,a,b){const v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
const pulse=(t,a,b,c,d)=>fade(t,a,b)*(1-fade(t,c,d))
const leap=(t,start,end)=>{const u=clamp((t-start)/(end-start));return 4*u*(1-u)}

export function waterTrack(){
  let prior=-1,last=0,side=-1
  return (cue,w)=>{
    if(!cue||cue.medium&&cue.medium!=='water'||!(cue.weight>0)||
        !Number.isInteger(cue.index)||cue.index<0||cue.index>4){
      prior=-1
      return null
    }
    if(prior!==cue.index||cue.progress<last){
      side=cue.boatX<.355?1:cue.boatX>.645?-1:[-1,1,-1,1,-1][cue.index]
      prior=cue.index
    }
    last=cue.progress
    return waterPose(cue,w,side)
  }
}

// The leading fish turn before the trailing ones. One group crosses behind
// the stern, the other downstream of the reflection, then they close ranks.
function school(f){
  const {u,t,w,s,bx,by,bw,dir,steer}=f
  return Array.from({length:9},(_,i)=>{
    const lane=i%2?1:-1,rank=Math.floor((i+1)/2)
    const x=w*.5+dir*(w*(1.27*u-.525)+s*(-.126*rank+.027*sin(i*2.57+t*.83)))
    const d=abs(x-bx+.024*steer*s)
    const separate=1-fade(d,.21*bw,.79*bw+.128*s)
    const r=(.054+.007*sin(i*1.45)+.006*(i%2))*s
    const y=clamp(mix(.637,by+.011,separate)
      +lane*(.013+.004*rank+separate*.045)+.011*s*sin(.79*t+i),.551,.744)
    const launch=i===1?.238:i===6?.438:i===5?.681:-1
    const toss=leap(u,launch,launch+.079)
    const phase=6.1*t+i*1.82
    return {i,x,y,r,dir,phase,separate,toss,
      height:.007+.055*sin(phase*.39)+.56*toss,
      pitch:mix(.017*sin(phase),(.48-toss*.115)*(launch+.0395-u)*25,fade(toss,0,.37)),
      yaw:.19*sin(.72*t+i)-.21*lane*separate+.08*steer,
      shine:.54+.46*cos(i*2.65+2.3*t),rings:[]}
  })
}

const nearX=(f,x)=>1-fade(abs(x-f.bx),.39*f.bw,.67*f.bw+.137*f.s)
function landing(f,x,y,r){
  const {u,t,s,dir,steer}=f
  return {u,t,x,y,r:r*s,dir,yaw:.054*steer,near:nearX(f,x),rings:[]}
}

// Ring age runs from zero at a physical contact to one when the last
// broken arc has vanished. A trailing displacement keeps the origin still.
function ripple(a,start,life,x,z,radius,strength=1,drift=0){
  const v=(a.u-start)/life
  if(v>=0&&v<1)a.rings.push({x:x-v*drift,z,r:radius*(.12+.88*(1-(1-v)**2)),v,
    opacity:strength*fade(v,0,.115)*(1-fade(v,.17,1))})
}

function stork(f){
  const {u,t,w,s,dir,anchor}=f
  const x=anchor+dir*(w*.737*(u-.46)+s*.077*fade(u,.57,.95))
  const touch=pulse(u,.244,.414,.49,.663)
  const a=landing(f,x,.583+.012*touch-.022*fade(u,.571,.915),.081-.025*fade(u,.68,1))
  const lift=fade(u,.476,.654)
  a.touch=touch
  a.height=1.32-.437*touch+.055*cos(t*8.1)*(1-touch)
  a.pitch=.033+.086*lift-.109*fade(u,.16,.42)
  a.yaw=.31*cos(u*PI)+.167
  a.flap=tau*(1.19*t+.13*sin(u*PI*4))
  a.power=.62-.44*touch+.32*pulse(u,.481,.562,.711,.865)
  a.lean=-.048*sin(PI*u)+.26*(1-touch)
  a.toes=[-1,1].map(k=>{
    const reach=pulse(u,.275,.41+.008*k,.5+.008*k,.669)
    return {k,x:-1.32+1.145*reach+(.052+.099*reach)*k,
      y:-.222+(.222-.883)*reach-.07*sin(9*t+k)*reach*(1-reach),z:k*.091}
  })
  for(const [k,start] of [[-1,.397],[1,.422],[-1,.468],[1,.495]]){
    ripple(a,start,.102,-.19+.151*k,.083*k,.49,.73,.102*w*.737/a.r)
  }
  return a
}

function humpback(f){
  const {u,t,w,anchor,dir}=f
  const a=landing(f,anchor+dir*w*(.187*(u-.32)),.539+.003*sin(t),.116)
  a.yaw=-.09-.54*fade(u,.405,.756)
  a.rise=pulse(u,.004,.213,.424,.651)
  a.blow=pulse(u,.156,.271,.309,.493)
  a.dive=fade(u,.367,.68)
  a.fluke=pulse(u,.488,.706,.746,.961)
  a.height=-.451+.362*a.rise-.173*a.dive+.014*sin(t*1.9)
  // Keep both outer tips below the surface before the first lift and
  // after the last sweep, including the higher tip of the banked fluke.
  a.stem=-.502+.953*a.fluke
  a.tilt=.47*fade(u,.556,.786)
  for(const [start,x,z] of [[.128,.48,.08],[.225,.61,-.05],[.394,.27,.19],[.52,-.296,.1],
      [.615,-.78,.03],[.807,-.81,-.07],[.89,-.77,.07]]){
    ripple(a,start,.186,x,z,.91,.76,.186*w*.187/a.r)
  }
  return a
}

function turtle(f){
  const {u,t,w,s,dir,anchor}=f
  const x=anchor+dir*s*(.31*(u-.47)+.047*sin(PI*u))+.012*w*sin(3*u)
  const a=landing(f,x,.681-.072*nearX(f,x)+.015*sin(t*.83),.107)
  a.rise=pulse(u,.023,.225,.731,.971)
  a.breath=pulse(u,.247,.414,.515,.72)
  a.height=-.36+.296*a.rise+.017*cos(t*2)
  a.yaw=.287+.173*sin(t*.56)
  a.stroke=tau*(.576*t+.11*cos(3.6*t))
  a.blink=1-.88*pulse(u,.455,.468,.477,.486)
  for(const [when,dx] of [[.165,.16],[.318,.724],[.555,.852],[.676,.48],[.808,-.15]]){
    ripple(a,when,.163,dx,.044,.578,.69,.53)
  }
  return a
}

function pelican(f){
  const {u,t,w,anchor,dir}=f
  const x=anchor+dir*w*(.69*(min(u,.514)-.426)+.042*fade(u,.497,1))
  const a=landing(f,x,.607+.018*fade(u,.383,.526),.082)
  const plunge=fade(u,.347,.53),surface=fade(u,.526,.692)
  a.height=1.41+.113*sin(PI*u*2)-2.46*plunge+1.134*surface
  a.pitch=-1.127*pulse(u,.302,.459,.51,.655)+.132*pulse(u,.642,.719,.776,.866)
  a.flap=tau*(1.51*t+.085*cos(u*7.6))
  a.fold=fade(u,.352,.473)
  a.yaw=.07+.179*sin(PI*u)+.23*surface
  a.power=.62-.52*fade(u,.214,.344)
  a.lean=0
  a.shake=.094*pulse(u,.716,.75,.809,.878)*sin(t*27)
  a.splash=leap(u,.438,.573)
  for(const start of [.437,.472,.505,.63,.70,.777]){
    const moving=start<.53
    ripple(a,start,.18,moving?.27:.17,.023,moving?1.21:.67,moving?.89:.57,
      moving?.69*w*(.514-start)/a.r:.24)
  }
  return a
}

export function waterPose(cue,w,side=-1){
  const s=min(1,w),u=clamp(cue.progress),dir=-side
  const anchor=w*(.5+.291*side)
  const f={index:cue.index,s,w,u,t:cue.elapsed??u*cue.duration,dir,anchor,
    bx:cue.boatX*w,by:cue.boatY,bw:cue.boatWidth*w,roll:cue.roll||0,
    steer:cue.steer||0,weight:clamp(cue.weight)}
  f.animals=f.index===0?school(f):[visitors[f.index](f)]
  return f
}
const visitors=[null,stork,humpback,turtle,pelican]

// Primaries lag the wrist on the upstroke. The stork glides while wading;
// the pelican folds both wings behind its shoulders before breaking water.
export function wing(a,sign,v,back){
  const fold=a.fold||0
  const phase=a.flap-1.284*v-.413*back
  const sweep=v*v
  const chord=(.712-.392*sweep)*(1-.239*fold)
  const x=.246-.267*v-.413*sweep-back*chord-.313*v*fold
  const y=.089+(a.toes?.32:.187)*v+.137*sin(PI*v)-.105*back+
    v*(a.power*sin(phase)+sign*a.lean)-fold*(.234*v+.073*sin(PI*v))
  const z=sign*(.113+v*(1.654-1.52*fold)-.057*back)
  return [x,y,z]
}

export function whaleBack(a,x){
  return a.height-.24*x*a.dive+.091*cos(1.51*x)+
    a.fluke*.38*clamp(-x-.17)+.018*sin(3.4*x+a.t*1.25)
}

export function flukePoint(a,sign,v,back){
  const tip=.405*v*v+.126*sin(PI*v)
  const width=.344*sin(PI*v)**.86+.051*(1-v)
  return [-.81+sign*.991*v,a.stem+tip-back*width+.056*sign*v,
    -.064+.206*sign*v-.13*back-a.tilt*v]
}

export function turtlePaddle(a,side,v){
  const swing=.58*sin(a.stroke-.81*v+side*.18)
  return [.246+(.08+swing)*v,.006+.133*cos(a.stroke-.73*v)*v,
    side*(.371+v*(.538-.08*sin(a.stroke)))]
}
