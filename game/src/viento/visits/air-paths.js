// Screen coordinates in units of the viewport height, with +Y down.
// A paper fold and a projected Three vertex can therefore share a track.
const {sin,cos,PI}=Math
const tau=2*PI,mix=(a,b,u)=>a+(b-a)*u
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
const pulse=(p,a,b,c,d)=>ease((p-a)/(b-a))*(1-ease((p-c)/(d-c)))
export const brushTime=.43

// Keep the same side throughout a visit, even if the player steers across
// the screen. Choose the open end afresh when the next encounter starts.
export function approachSide(){
  let last=-1,progress=-1,side=1
  return cue=>{
    if(!cue){last=-1;return side}
    if(cue.index!==last||cue.progress<progress)side=cue.boatX>.5?-1:1
    last=cue.index;progress=cue.progress
    return side
  }
}

export function paperTip(cue,aspect,side){
  const k=cue.boatWidth*aspect/124,a=cue.roll||0,x=side>0?62:-59
  return {x:cue.boatX*aspect+k*(x*cos(a)+35*sin(a)),
    y:cue.boatY+k*(x*sin(a)-35*cos(a))}
}

// The wingtip is the pivot. Its incoming velocity points into the bow.
// At contact the normal component reverses while the updraft continues.
function kite(p,t,w,short,side,tip,steer){
  const incoming=p<brushTime,u=incoming?1-p/brushTime:(p-brushTime)/(1-brushTime)
  const clear=Math.max(.08*short,side>0?w-tip.x:tip.x)
  const span=Math.min(.115*short,clear*.37)
  const distance=clear*u*(incoming?.82+.085*sin(5*u):.76+.21*(1-u))
  const shiver=incoming?0:sin(u*29)*Math.exp(-8*u)
  return {side,x:tip.x+side*distance,
    y:tip.y+short*(incoming?.092*u+.022*sin(5.8*u):-.126*u-.023*sin(4.36*u)),
    size:span*(1-.29*u+.025*shiver),
    angle:.15+.104*sin(2.34*t)+.08*steer+.077*sin(t*4.38)
      -(incoming?0:.54*ease(u/.166)+.21*shiver-.245*ease((u-.28)/.54)),
    bank:.186*sin(t*1.8)+.287*shiver,
    depth:1+(incoming?.53:.72)*u*u,
    turn:ease((p-brushTime)/.19),t}
}

// Silk tail, measured down from the kite's fourth corner. The change
// in direction travels down the knots rather than turning them as a unit.
export function ribbonAt(k,u){
  const bend=ease((k.turn-u*.38)/.62)
  return [.46+u*(.52-.82*bend+.126*sin(5.4*k.t-5*u)),
    -.666-u*(.566+.096*sin(2.18*k.t-u*3.1)),u*.126*cos(4.6*k.t-u*5.8)]
}

export function planeAt(p,w){
  return {x:w*(-.095+1.19*p),
    y:.414+.011*sin(5.87*p+.24)-.005*sin(10.6*p)}
}
export function wishAt(p,w){
  // A brief streak, followed by a longer, soft trail of cooling sparks.
  const u=clamp(p)
  return {x:w*(.953-.851*u),y:.388+.052*u+.105*u*u*u}
}

function swallow(p,t,w,short,side,tip,waterline,second){
  const u=clamp((p-(second?.048:0))/.952)
  const pass=tip.x+side*.07*short
  const edge=side>0?w:0
  const before=u<.39
  const x=before?mix(edge+side*.056*short,pass,u/.39):
    mix(pass,w-edge-side*.07*short,(u-.39)/.61)
  const separate=pulse(u,.246,.483,.703,.962)
  const y=.523+.026*sin(t*2.36+second*1.74)
  const level=second?Math.min(.774,waterline+.119):.423
  const beat=tau*(t*3.54+.174*sin(t*1.84)+.22*second)
  const glide=pulse(u,.36,.45,.54,.62)+pulse(u,.71,.774,.802,.88)
  return {x,y:mix(y,level+.011*cos(3.12*t),separate),
    depth:(second?1.47:1.72)-.32*separate,side:-side,
    size:short*(second?.057:.067)*(1+.27*separate),
    angle:.103*cos(2.36*t+second*1.74)+(second?.42:-.238)*
      (pulse(u,.219,.301,.374,.50)-pulse(u,.698,.813,.883,.964)),
    flap:.19+(1-.947*glide)*(.823*sin(beat)+.125*sin(2*beat+.76)),
    bank:(second?-.39:.43)*separate+.125*sin(2*t)}
}

function floss(p,t,w,short,side,tip,line,i){
  const u=clamp((p-i*.036)/.925),s=i===0?1:i===1?.54:.39
  const curl=pulse(u,.22,.476,.557,.83)
  const a=tau*(u-.264)+i*.45
  const x=tip.x+side*short*(.062+.082*i+.328*(1-ease(u/.525))
    +.236*ease((u-.557)/.439)+.087*curl*cos(a))
  const y=mix(.453,.428,ease(u))+.018*i+.017*sin(t*1.78+i)+curl*(line-.423+.062*sin(a))
  return {x,y:Math.min(.779,y),side,size:short*s*(.078+.011*curl),depth:1.64+.22*i-.652*curl,
    angle:.33*sin(t*1.68+i)+.47*curl*cos(2*a),spin:t*1.593+i*1.82}
}

export function airMotion(cue,w,side,tip=paperTip(cue,w,side)){
  const p=clamp(cue.progress),t=cue.elapsed??p*cue.duration,short=Math.min(1,w)
  switch(cue.index){
    case 0:return kite(p,t,w,short,side,tip,cue.steer||0)
    case 1:return {...planeAt(p,w),p,t,angle:.051*cos(t*.64)-.026*cos(t*1.21),
      bank:.606+.105*sin(t*.93)+.038*sin(t*1.91),size:short*(.076+.024*sin(PI*p))}
    case 2:{
      const flight=clamp((p-.066)/.663),u=.46*flight+.54*flight*flight
      return {...wishAt(u,w),u,t,size:short*(.011+.008*sin(PI*u)),
        spark:pulse(p,.033,.16,.695,.774),trail:pulse(p,.066,.27,.68,.953),
        length:Math.min(u,.328)*(1-ease((p-.73)/.23))}
    }
    case 3:return [0,1].map(i=>swallow(p,t,w,short,side,tip,cue.boatY,i))
    case 4:return [0,1,2].map(i=>floss(p,t,w,short,side,tip,cue.boatY,i))
  }
}
