// One clock, two views. All distances are fractions of the planet radius.
// The first score moves the world, the second describes the path of its
// little companions. Nothing here advances the voyage or moves a port.
const {sin,cos,PI}=Math, tau=2*PI
const clamp=x=>Math.max(0,Math.min(x,1))
const beat=(u,at,width)=>.5+.5*cos(PI*clamp(Math.abs(u-at)/width))
const ellipse=(a,high=.63,y=0,wide=1.72)=>[wide*cos(a),y+high*sin(a),1.7*sin(a)]

// Body: east, rise, roll, yaw, pitch, growth, ring cant and opening.
// h is a single arch, s the return stroke, d the quicker answering stroke.
const phrases=[
  ['A curious bow',
    (u,h,s)=>[.13*h,-.17*h,-.25*h,.11*s,.24*h,.04*h,.22*h,-.18*h],
    u=>ellipse(PI*(.06+.90*u),.78,-.49)],
  ['Follow the tide',
    (u,h,s,d)=>[.14*s,.19*s+.04*d,.17*s,-.14*h,-.10*s,-.03*s,-.16*s,.14*h],
    u=>[1.82-3.64*u,.52*sin(tau*u)-.75,1.53]],
  ['The high swing',
    (u,h,s)=>[-.13*s,.21*h,.31*s,-.31*s,-.14*h,.02*h,.08*h,.21*s],
    u=>ellipse(PI*(1.85-1.69*u),1.05,.10)],
  ['Turn out a pocket',
    (u,h,s)=>[-.08*h,.06*s,-.11*h,.72*h,.19*s,.04*h,-.29*h,.33*h],
    u=>ellipse(tau*u-.55,.59,.29*sin(PI*u),1.24+.57*sin(PI*u))],
  ['Two answering beats',
    (u,h,s,d)=>{
      const bump=beat(u,.32,.20)+.8*beat(u,.68,.17)
      return [0,.14*bump,-.08*s,.09*d,-.12*bump,.083*bump,.13*s,-.27*bump]
    },
    (u,k)=>ellipse(tau*u+k*.87,.72,.28*sin(2*tau*u),1.35+.50*sin(2*PI*u)**2)],
  ['A seed takes flight',
    (u,h,s)=>[.11*h,-.16*beat(u,.38,.27)+.09*beat(u,.66,.27),.21*s,-.29*h,-.13*h,.03*s,-.18*h,.24*s],
    u=>[-1.76+3.52*u,.19+.99*sin(PI*u),.77+sin(PI*u)]],
  ['Ring on its edge',
    (u,h,s)=>[0,.08*h,-.14*s,.22*s,.15*h,.021*h,.49*h,.58*h],
    u=>ellipse(tau*u-.36,1.18,0,1.39)],
  ['The slow inhale',
    (u,h,s)=>[-.06*s,.14*h,.07*h,-.21*h,.13*h,.086*h,-.15*h,-.32*h],
    (u,k)=>ellipse((.25+.5*u)*PI+k*2.09,.82,0,1.87-.58*sin(PI*u))],
  ['Fold a figure eight',
    (u,h,s,d)=>[.16*s,.12*d,.16*d,.35*s,-.10*h,.031*h,.25*s,-.12*d],
    u=>[1.71*sin(tau*u),.76*sin(tau*u*2),1.55*cos(tau*u)]],
  ['A little sneeze',
    (u,h,s)=>{
      const snap=beat(u,.51,.124)-.39*beat(u,.28,.21)-.31*beat(u,.69,.14)
      return [.09*s,-.19*snap,.17*snap,-.20*h,.37*snap,-.064*snap,.28*snap,.15*h]
    },
    (u,k)=>[.4+1.47*clamp((u-.32)/.55),.03+.83*sin(PI*u)+(.13-k*.13)*u,1.5]],
  ['Lantern pendulum',
    (u,h,s,d)=>[-.08*d,.08*h,.31*d*(1-.49*u),.20*s,-.11*h,.02*h,-.21*d,.24*h],
    u=>[1.72*sin(tau*u*1.5),-1.14+.64*sin(tau*u*1.5)**2,1.35]],
  ['A moon in tow',
    (u,h,s)=>[.13*h,.05*s,-.17*h,-.42*h,.08*s,.046*h,-.26*h,.21*s],
    (u,k)=>ellipse(.18+PI*u+k*.15,1,.08,1.79)],
  ['Wind the spring',
    (u,h,s,d)=>[.07*s,.12*s,.28*h,-.46*s,.17*d,-.04*s,-.30*s,.34*h],
    u=>ellipse(tau*(2*u-u*u),.87-.36*u,.23,1.24+.64*u)],
  ['Undertow',
    (u,h,s)=>[-.1*h,-.24*h,-.12*s,.23*h,-.21*h,-.054*h,.21*h,.32*s],
    u=>ellipse(PI*(1+u),.93,-.12,1.75)],
  ['A sail filling',
    (u,h,s)=>[.16*h,.10*h,.20*h,.25*h,-.11*h,.056*h,.26*s,-.21*s],
    u=>[-1.76+3.47*u,-.62+1.61*u+.22*sin(PI*3*u),1.31]],
  ['A skimming stone',
    (u,h,s,d)=>{
      const skip=(1-.58*u)*sin(3*PI*u)**2
      return [.14*s,.27*skip,-.15*d,.19*h,-.09*s,-.055*skip,.13*d,.23*skip]
    },
    u=>[-1.78+3.56*u,-1.03+.84*(1-.61*u)*sin(3*PI*u)**2,1.44]],
  ['Stitch the sky',
    (u,h,s,d)=>[-.11*s,.07*d,-.18*s,.21*d,.19*h,.013*s,.20*d,.33*s],
    u=>[1.74*cos(PI*u),.66*sin(3*PI*u),1.62*cos(3*PI*u)]],
  ['A shy retreat',
    (u,h,s)=>[-.15*h,-.06*s,.25*h,.39*h,.18*s,-.073*h,-.16*s,.24*h],
    u=>ellipse(-PI*.18-tau*u*.64,.78,.26,1.77-.39*u)],
  ['Spiral staircase',
    (u,h,s,d)=>[.06*d,.21*h,.10*s,.54*h,-.21*s,.015*d,.28*h,.18*d],
    u=>[1.72*cos(2*tau*u),-1.06+2.17*u,1.63*sin(2*tau*u)]],
  ['Eclipse and return',
    (u,h,s)=>[.14*s,.11*h,.16*h,-.36*h,.08*s,-.055*h,-.41*h,.21*h],
    u=>ellipse(-tau*u,.17,.62*cos(PI*u),1.75)],
  ['A ribbon unspools',
    (u,h,s)=>[.09*h,.11*s,.29*s,.24*h,.14*s,.017*h,-.26*h,-.21*h],
    u=>ellipse(.23+tau*u*1.33,.54+.43*u,0,.93+.93*u)],
  ['Fireflies returning',
    (u,h,s,d)=>[-.08*s,.06*h,.08*d,.21*s,-.14*h,.071*h,-.17*h,-.25*s],
    (u,k)=>ellipse(k*2.11+.69+1.26*u,1.12-.56*u,.18,1.91-.93*u)],
  ['Compass rose',
    (u,h,s,d)=>[.08*d,.11*s,-.17*h,.31*d,.24*s,.026*h,.44*s,-.27*d],
    u=>ellipse(tau*u,.91+.28*cos(4*tau*u),0,1.59+.28*cos(4*tau*u))],
  ['A last look back',
    (u,h,s)=>{
      const look=beat(u,.29,.275)-.83*beat(u,.66,.27)
      return [-.14*look,.08*h,-.24*look,.49*look,.13*h,.034*h,.23*look,.20*s]
    },
    (u,k)=>[1.65*cos(tau*u),.22+.68*sin(PI*u)-.18*k,1.54*sin(tau*u)]]
]
export const planetNames=phrases.map(([name])=>name)

// The actual focus is intentionally untouched. Between harbours, give the
// nearest unlocked island the solo without pretending the helm selected it.
export function chartMotion(j){
  if(!j.idle||j.reveal)return null
  let closest=Infinity,solo=-1
  for(const port of j.ports||[]){
    if(!port||port.later||!Number.isInteger(port.id)||!Number.isFinite(port.x))continue
    const d=Math.abs(port.x-(j.x||0))
    if(port.id===j.focus||port.id===j.to){solo=port.id;break}
    if(d<closest){closest=d;solo=port.id}
  }
  return planetMotion(j.idle,solo)
}

export function planetMotion(idle,id){
  if(!idle||!(idle.weight>0)||!phrases[idle.planet]||!Number.isInteger(id)||id<0||id>8)return null
  const [,body,path]=phrases[idle.planet]
  const u=clamp(idle.progress),w=clamp(idle.weight)
  const h=sin(PI*u),s=sin(tau*u),d=sin(2*tau*u)
  let [x,y,roll,yaw,pitch,grow,cant,open]=body(u,h,s,d)
  // Each medium carries the same score differently: buoyancy, a crosswind,
  // or the slow weightless drift of two bodies orbiting one another.
  const sea=idle.medium==='water',air=idle.medium==='air',stars=idle.medium==='stars'
  if(sea){y+=.044*d;roll+=.036*s}
  if(air){x+=.061*s;roll-=.06*h;pitch+=.045*d}
  if(stars){x-=.048*s;y+=.06*h;cant+=.11*s;yaw-=.102*h}
  const marks=[]
  for(let k=0;k<3;k++){
    const p=clamp((u-.083*k)/.834)
    const [mx,my,mz]=path(p,k)
    const breeze=sin(tau*(p+k*.143))
    const drift=stars?.22*breeze:air?.12*breeze:0
    const radius=(.194-.042*k)*(1+.09*breeze)
    marks.push({
      x:mx*cos(drift)-my*sin(drift),
      y:my*cos(drift)+mx*sin(drift)+(sea?.12*sin(2*tau*p):air?.16*sin(PI*p):0),
      z:mz,turn:(id===8?tau*p:id===4?PI*p:roll+.39*breeze),tilt:.51*breeze,
      radius,alpha:w*clamp(9*p)*clamp(9*(1-p))*(.98-.14*k)
    })
  }
  return {id,x:x*w,y:y*w,roll:roll*w,yaw:yaw*w,pitch:pitch*w,scale:1+grow*w,cant:cant*w,open:open*w,marks}
}

// Weather crosses the high street, above the actors and below the progress
// row. Use half-screen units, shortening the arc on ultrawide displays.
export function streetMarks(m,aspect,indoors=false){
  const wide=Math.min(.302*aspect,.466),size=Math.min(1,aspect)*(indoors?.157:.21)
  return m.marks.map(mark=>{
    const east=mark.x+m.x,up=mark.y+m.y
    return {
      x:wide*(east*cos(m.roll)-up*sin(m.roll)),
      y:.38+.145*(up*cos(m.roll)+east*sin(m.roll)),
      z:.077*mark.z,turn:mark.turn,tilt:mark.tilt+m.yaw,
      radius:size*mark.radius*m.scale,alpha:mark.alpha*(indoors?.63:.89)
    }
  })
}
