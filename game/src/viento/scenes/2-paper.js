// Both renderers cut the fish from this pattern. Positive y is up on the
// parapet, and towards the children in the reflection on the clay floor.
const {sin,cos,PI,abs,min,max,hypot}=Math
const blue='#133858',lagoon='#116176',aqua='#28a9ac',mint='#95efda'
const maize='#ffbf57',coral='#de653e',cream='#fff0b4'
export const relief=[],reflection=[]
export const silhouette=[-2.38,0,-2.38,.15,-2.19,.23,-2.06,.41,-1.99,.65,-1.94,.69,
 -1.76,.63,-1.59,.6,-1.41,.62,-1.09,.76,-.83,.8,-.57,.77,-.35,.69,
 -.22,.72,0,.88,.22,.72,.35,.69,.57,.77,.83,.8,1.09,.76,1.41,.62,
 1.59,.6,1.76,.63,1.94,.69,1.99,.65,2.06,.41,2.19,.23,2.38,.15,2.38,0]
function tile(color,layer,pts,side=1,echo=false){
  const xy=pts.slice()
  for(let k=0;k<xy.length;k+=2)xy[k]*=side
  const piece={color,layer,xy}
  relief.push(piece)
  if(echo)reflection.push({xy,layer,color:color===coral?lagoon:color===maize?aqua:color})
}
tile(blue,0,silhouette)
for(const side of [-1,1]){
  const cut=(color,layer,...xy)=>tile(color,layer,xy,side)
  const fish=(color,layer,...xy)=>tile(color,layer,xy,side,true)
  // A rolled lip of cream slip, then a curl of green over cobalt.
  cut(cream,1,0,.81,.2,.67,.36,.64,.6,.72,.85,.75,1.09,.71,1.41,.575,
    1.63,.56,1.91,.63,2.02,.39,2.17,.195,2.35,.12,2.12,.17,1.95,.365,
    1.88,.578,1.63,.51,1.39,.525,1.07,.657,.82,.7,.6,.665,.36,.59,.19,.62,0,.734)
  cut(lagoon,1,.07,.205,.39,.55,.63,.618,.96,.628,1.49,.452,1.83,.48,2.02,.2,1.3,.077,.43,.12)
  cut(aqua,2,.046,.09,.29,.205,.6,.243,.95,.218,1.32,.116,1.56,.125,1.86,.265,
    1.97,.24,2.1,.133,2.24,.091,2,.103,1.872,.162,1.56,.056,.35,.052)
  cut(mint,3,.095,.111,.47,.202,.713,.19,1.1,.107,.47,.155)
  cut(mint,3,1.39,.089,1.8,.22,1.9,.224,2.025,.137,1.865,.18)
  // A forked tail, then a broad back and belly. Each scale is a cut of glaze.
  fish(coral,3,1.225,.296,1.5,.379,1.73,.488,1.646,.333,1.57,.279,1.762,.138,1.53,.159,1.357,.224)
  fish(maize,4,1.322,.282,1.64,.427,1.555,.303,1.443,.275,1.673,.174,1.527,.184)
  fish(coral,3,.564,.506,.772,.67,.948,.663,1.121,.551,1.228,.505,1.048,.463)
  fish(maize,4,.25,.386,.363,.515,.545,.592,.753,.587,.928,.548,1.134,.413,
    1.39,.287,1.259,.24,.979,.249,.73,.266,.518,.29,.31,.33)
  fish(cream,5,.25,.386,.37,.458,.563,.526,.643,.469,.665,.369,.84,.319,
    1.109,.272,.847,.255,.518,.29,.31,.33)
  fish(coral,6,.636,.535,.707,.475,.719,.37,.679,.321,.687,.421)
  fish(coral,6,.768,.358,.979,.351,.883,.259,.738,.213)
  fish(cream,7,.763,.354,.909,.332,.754,.244)
  fish(blue,6,.373,.435,.398,.479,.464,.481,.489,.435,.457,.389,.397,.391)
  fish(cream,7,.391,.45,.416,.47,.44,.443,.418,.423)
  for(let k=0;k<3;k++){
    const x=.775+.122*k,y=.53-.053*k
    cut(cream,6,x,y,x+.08,y-.066,x+.028,y-.12,x+.108,y-.068)
  }
  cut(aqua,2,.053,.707,.194,.596,.19,.45,.134,.385,.076,.334)
  cut(mint,3,.033,.757,.108,.616,.11,.526,.052,.404)
}
tile(maize,4,[0,.71,.045,.6,0,.31,-.045,.6])

export function smooth(a,b,x){
  const u=min(1,max(0,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
// The walk owns the keepsakes. A completed gesture survives a return visit,
// a change of room or another action, without retaining a local timer.
export function elapsed(r,bit,still=false){
  if(!(r.found&bit))return -1
  const e=r.effect
  return !still&&e?.bit===bit&&e.zone===r.zone?e.age:4
}
// Before the jar is poured the dawn light can cross the enamel, but the
// spouts stay dry. Only the first bit feeds the aqueduct.
export function flow(r,still){
  if((r.found&1)||r.cleared)return 1
  const opening=still?1:r.cinematic?.kind==='arrival'?.34*smooth(.6,1,r.cinematic.u):
    .34+.66*smooth(0,1.95,r.age??2)
  return opening*(1-smooth(3.17,6.22,hypot(r.x,r.z-.2)))
}
export const fillAt=(age,u)=>smooth(.14+1.22*u,.38+1.29*u,age)
export const sunAt=(age,j)=>smooth(.08+j*.46,.7+j*.46,age)
export const poolX=j=>16+.72*(j-1),poolZ=j=>j===1?-1.59:-2.02
export const rillX=u=>-4.66+2.76*u+.19*sin(2*PI*u)
export const rillZ=u=>1.61-3.14*u+.235*sin(2*PI*u+.15)
export const jarArc=(age,u)=>smooth(.15*u,.13+.15*u,age)*(1-smooth(.85+.25*u,1.07+.25*u,age))
export const sunStrips=[.086,.15,.183,.109,.058]
export function shine(s,t,water){
  const wet=smooth(s-.09,s+.07,water*1.15)
  return wet*(.59+.41*(.5+.5*cos(11*s-2.54*t+.4*sin(5*s-t)))**5)
}

// The original paper aqueduct has spans of 2π/3. Interpolate the actual
// ends of each span so the glazed edge remains seated when the camera turns.
const stream=Array.from({length:33},(_,j)=>{
  const u=j/32
  return 'rgb('+Math.round(17+222*u*u)+','+Math.round(97+158*u)+','+Math.round(118+108*u)+')'
})
function facade(c,r,t,point,still){
  const dx=abs(r.x-12*PI*Math.round(r.x/(12*PI)))
  if(dx>7-PI)return
  const d=PI/3,a=point(-PI,-3.5),b=point(-d,-3.5),e=point(d,-3.5),f=point(PI,-3.5)
  const unit=(b.unit+e.unit)/2,span=e.x-b.x
  if(span<.32*unit||b.depth>1.6&&e.depth>1.6)return
  const reveal=flow(r,still),wet=smooth(1.31,2.83,elapsed(r,1,still))
  c.globalAlpha*=(1-smooth(2.95,7-PI,dx))*smooth(.32,1.18,span/unit)
  const base=c.globalAlpha
  for(const part of relief){
    const pts=part.xy
    c.beginPath()
    for(let j=0;j<pts.length;j+=2){
      const x=pts[j],p=x<-d?a:x>d?e:b,q=x<-d?b:x>d?f:e
      const u=(x+(x<-d?3:x>d?-1:1)*d)/(2*d)
      const xx=p.x+(q.x-p.x)*u
      const yy=p.y+(q.y-p.y)*u-(1.412+pts[j+1])*(p.unit+(q.unit-p.unit)*u)
      if(!j)c.moveTo(xx,yy)
      else c.lineTo(xx,yy)
    }
    c.closePath()
    c.globalAlpha=part.layer<3?base:base*(.56+.29*smooth(.02,.5,reveal-.12*abs(pts[0]))+.15*wet)
    c.fillStyle=part.color;c.fill()
  }
  c.globalAlpha=base
  c.transform(span/(2*d),(e.y-b.y)/(2*d),0,-unit,(b.x+e.x)/2,(b.y+e.y)/2)
  c.lineCap='round'
  // The three sunlit pools reappear in the wet glaze over the gate.
  const sunAge=elapsed(r,4,still)
  if(sunAge>=0)for(let j=0;j<3;j++){
    c.globalAlpha=base*sunAt(sunAge,j)
    const x=(j-1)*1.45
    c.fillStyle=maize;c.fillRect(x-.19,1.46,.38,.035)
    c.fillStyle=cream;c.fillRect(x-.12+.045*sin(t+j),1.498,.18,.028)
  }
  c.globalAlpha=base
  // The line runs in the joints of the centre arch and over its two piers.
  const length=c.createLinearGradient(0,1.483,0,.065)
  for(let j=0;j<=20;j++){
    const v=j/20
    length.addColorStop(v,stream[Math.round(32*shine(.163+.804*v,t,wet))])
  }
  for(let k=0;k<2;k++){
    c.save()
    if(k)c.scale(-1,1)
    c.beginPath();c.moveTo(0,1.475)
    c.bezierCurveTo(.48,1.475,.854,1.25,.854,.74);c.lineTo(.854,.079)
    c.strokeStyle=lagoon;c.lineWidth=.077;c.stroke()
    c.strokeStyle=length;c.lineWidth=.046;c.stroke()
    c.restore()
  }
}

export function glimmer(r,still=false){
  const age=elapsed(r,2,still)
  return smooth(.12,.78,age)*(.66+.3*(1-smooth(.75,2.55,age)))
}
export function reflectedX(x,y,t){
  const side=Math.sign(x)
  return .813*x+side*.79+.09*(y-.415)*sin(t*1.42+side)+.023*cos(t+side)+.018*sin(12*y-1.3*t)
}
export function reflectedZ(x,y,t){
  const side=Math.sign(x)
  return -2.015+1.87*y+.051*(x-side)*sin(.9*t+side)+.029*cos(t*1.1+side)
}

function echo(c,r,t,point,still){
  const age=elapsed(r,2,still)
  if(age<0)return
  const alpha=c.globalAlpha*glimmer(r,still)
  const a=point(0,-1.42,.04),b=point(.94,-1.42,.04),d=point(0,-.42,.04)
  c.transform(b.x-a.x,b.y-a.y,d.x-a.x,d.y-a.y,a.x,a.y)
  // A tap on the cup sends a silver stroke across the tiles.
  if(age<1.95){
    const u=smooth(.04,1.95,age),x=-2.97+5.39*u
    c.globalAlpha*=.86*(1-smooth(.9,1.95,age))
    c.beginPath();c.moveTo(x-.13,-.22-.38*u)
    c.quadraticCurveTo(x+.36,-.16,x-.18,.32+.2*u)
    c.lineWidth=.054;c.strokeStyle=cream;c.stroke()
  }
  for(let side=-1;side<=1;side+=2){
    const pool=c.createRadialGradient(side*1.5,0,.035,side*1.5,0,.88)
    pool.addColorStop(0,'#4bd4c4a6');pool.addColorStop(1,'#209baf00')
    c.globalAlpha=alpha*.74*smooth(0,.7,age-(side>0?.77:0));c.fillStyle=pool;c.fillRect(side*1.5-.9,-.9,1.8,1.8)
  }
  c.globalAlpha=alpha
  for(const piece of reflection){
    const v=piece.xy,side=Math.sign(v[0]),u=smooth(.08,.95,age-(side>0?.66:0))
    c.globalAlpha=alpha*u
    c.beginPath()
    for(let i=0;i<v.length;i+=2){
      const x=reflectedX(v[i],v[i+1],t)+side*(1-u)*.47,z=reflectedZ(v[i],v[i+1],t)+1.24
      if(!i)c.moveTo(x,z)
      else c.lineTo(x,z)
    }
    c.closePath()
    c.fillStyle=piece.color;c.fill()
  }
  c.lineCap='round'
  for(let k=-1;k<=1;k+=2){
    for(let j=0;j<4;j++){
      const x=.78+.2*j+.13*sin(t*.93+j),z=-.57+.31*j
      c.globalAlpha=alpha*(.51+.29*sin(1.26*t+j))*smooth(0,.7,age-(k>0?.77:0))
      c.beginPath();c.moveTo(k*x,z)
      c.quadraticCurveTo(k*(x+.37),z+.074*sin(t+j),k*(x+.75),z-.014)
      c.strokeStyle=mint;c.lineWidth=.039;c.stroke()
    }
  }
}
const near=(x,r)=>abs(x-r.x-12*PI*Math.round((x-r.x)/(12*PI)))<7
// The paper street has three low tanks instead of the tall stone trays.
// End at the foot of the left one, leaving the old wheel unobstructed.
function spring(c,r,t,point,still){
  const age=elapsed(r,1,still)
  if(age<0||!near(-4.56,r)||!near(-2.49,r))return
  const base=c.globalAlpha,drop=point(-4.56,1.64,.061)
  const tip=min(1,max(0,(age-.14)/1.28))
  if(tip>0){
    const mid=point(-3.32,.67,.062),end=point(-2.49,-.67,.04)
    const bx=2*mid.x-(drop.x+end.x)*.5,by=2*mid.y-(drop.y+end.y)*.5
    c.lineCap='round';c.lineJoin='round'
    c.beginPath();c.moveTo(drop.x,drop.y)
    const n=Math.ceil(18*tip)
    for(let i=1;i<=n;i++){
      const u=i/n*tip,v=1-u,bend=.098*drop.unit*sin(2*PI*u)
      c.lineTo(drop.x*v*v+2*bx*u*v+end.x*u*u+bend,drop.y*v*v+2*by*u*v+end.y*u*u+bend*.53)
    }
    c.globalAlpha=base*.87;c.lineWidth=drop.unit*.225;c.strokeStyle=blue;c.stroke()
    c.lineWidth=drop.unit*.166;c.strokeStyle=aqua;c.stroke()
    c.lineWidth=drop.unit*.035;c.strokeStyle=mint;c.stroke()
  }
  c.globalAlpha=base*fillAt(age,0)
  c.save();c.transform(drop.unit,0,0,drop.unit,drop.x,drop.y)
  c.beginPath();c.moveTo(-.27,.03);c.bezierCurveTo(-.25,-.106,.16,-.17,.27,-.03)
  c.bezierCurveTo(.23,.11,-.19,.15,-.27,.03)
  c.fillStyle=aqua;c.fill()
  c.fillStyle=mint;c.fillRect(-.16,-.03,.24,.024)
  c.restore()
  if(age<1.35&&near(-5.14,r)){
    const mouth=point(-5.14,1.46,.78)
    c.globalAlpha=base*jarArc(age,.5)
    c.beginPath();c.moveTo(mouth.x,mouth.y)
    c.quadraticCurveTo(drop.x,mouth.y+.045*drop.unit,drop.x,drop.y)
    c.strokeStyle=aqua;c.lineWidth=.102*drop.unit;c.stroke()
    c.strokeStyle='#e0fff7';c.lineWidth=.039*drop.unit;c.stroke()
  }
  c.globalAlpha=base
}
function suns(c,r,t,point,still){
  const age=elapsed(r,4,still)
  if(age<0||!near(16,r))return
  for(let j=0;j<3;j++){
    const u=sunAt(age,j)
    if(!u||!near(poolX(j),r))continue
    const p=point(poolX(j),poolZ(j),.072)
    c.save();c.transform(p.unit,0,0,p.unit*.56,p.x,p.y)
    c.globalAlpha*=u
    c.beginPath();c.moveTo(-.347,-.052)
    c.bezierCurveTo(-.326,-.33,.249,-.376,.342,-.095)
    c.bezierCurveTo(.478,.312,-.366,.483,-.347,-.052)
    c.fillStyle=lagoon;c.fill()
    c.strokeStyle='#d19c64';c.lineWidth=.042;c.stroke()
    c.beginPath();c.moveTo(-.294,-.018)
    c.bezierCurveTo(-.29,-.238,.224,-.299,.283,-.066)
    c.bezierCurveTo(.338,.262,-.302,.352,-.294,-.018)
    c.fillStyle='#2c9f9f';c.fill()
    for(let k=0;k<5;k++){
      const w=sunStrips[k]*u,xx=.033*sin(1.65*t+2*k+j)
      c.fillStyle=k===1||k===2?cream:maize
      c.fillRect(xx-w,(k-2)*.061-.022,2*w,.041)
    }
    c.restore()
  }
}
export function paper(c,r,t,{interior,point,still}){
  c.save()
  const clock=still?0:t
  if(interior)echo(c,r,clock,point,still)
  else{
    spring(c,r,clock,point,still)
    suns(c,r,clock,point,still)
    facade(c,r,clock,point,still)
  }
  c.restore()
}
