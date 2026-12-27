// Echo Plaza. The two projections share the bell maker's proportions and
// the exact cuts of the glass on the floor of the tower.
const {sin,cos,abs,PI}=Math
export const cx=-.22,cz=-2.4,span=1.85
export const wire=x=>2.93+.45*(x/span)**2
export const bellSize=x=>.562-abs(x)*.106
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const local=x=>x-12*PI*Math.round(x/(12*PI))
export function elapsed(r,bit,still){
  if(!(r.found&bit))return -1
  return !still&&r.effect?.bit===bit&&r.effect.zone===r.zone?r.effect.age:4
}
// The copper call travels from Corn Seller Street to the nearest bell
// first. Each hanging bell carries a little less force than the last.
const delay=x=>.57+(1.416-x)*.465
export function response(r,t,x,still){
  const dx=local(r.x-cx)-x
  const touch=smooth(1-abs(dx)/1.07)*smooth((3.46-abs(r.z+.51))/1.65)
  const progress=r.cinematic?.kind==='arrival'?(r.cinematic.u||0):((t*.137+(r.walked||0)*.035)%1)
  const sweep=still?0:smooth(1-abs(x+2.66-5.32*progress)/.98)
  const age=elapsed(r,1,still)-delay(x)
  const struck=age>0&&age<1.5?sin(Math.sqrt(age/1.5)*PI)**2:0
  return Math.max(touch,sweep*.66,(r.found&1)?.26:0,struck)
}
export function sway(t,x,shine,still,r){
  if(still)return 0
  const age=elapsed(r,1,still)-delay(x)
  const peal=age>0&&age<1.85?.54*sin(9.4*age)*Math.exp(-1.5*age):0
  return peal+(.026+.124*shine)*sin(3.37*t-x*1.64)+.017*sin(t*1.73+2*x)
}
export const keyLight=(r,still)=>smooth(elapsed(r,2,still)/.44)
export const keyTravel=(r,still)=>1-smooth((elapsed(r,2,still)-.2)/1.48)
export const flight=(r,still)=>smooth((elapsed(r,4,still)-.065)/2.63)
export const wingBeat=u=>sin(PI*u)**.45*sin(24*PI*u+.16)
// The sixth span of the existing fiesta cord on Dove Roof.
export const perch=6*3.77-12*PI
export const perchY=1.97-.293*sin(PI*(1.44-1.02)/2.88)
// A thin ascending strip of hammered copper in the paving. Its far end
// meets the compass rose which is already part of the square.
export const inlay=[]
const edge=(u,s)=>[4.56-3.29*u,-.12+1.03*sin(PI*u*.72)+.126*sin(PI*u*3.65)+s*(.036+.055*sin(PI*u))]
for(let i=0;i<24;i++){
  const a=i/24,b=(i+.95)/24
  inlay.push([edge(a,-1),edge(b,-1),edge(b,1),edge(a,1)])
}
export function inlayColor(age,j){
  const time=age-j*.024
  return time<0?null:time<.27?'#fff4b6':time<.62?'#ffce66':j%3?'#dda25b':'#ffe19a'
}

// Six fan-shaped panes like the rose over the bells. The unlit seams
// remain visible as the pattern spreads down the terracotta slope.
export const panes=[]
const glass=['#51d7cc','#fa737a','#ffc364','#908dda','#3ec4a8','#ff914f']
const ray=(a,r)=>[r*cos(a)*1.58,r*sin(a)*1.86]
for(let j=0;j<6;j++){
  const a=j*PI/3,mid=a+PI/6
  const start=a+.025,end=a+PI/3-.025
  const tip=ray(mid,.86),apex=ray(mid,1.06)
  const A=ray(start,.24),B=ray(start,.78),C=ray(end,.78),D=ray(end,.24)
  panes.push([glass[j],A,B,tip,C,D],['#ffda81',ray(start,.82),apex,ray(end,.82),ray(mid,.9)])
}
// The Quiet Key brings out the dove from the far terrace, cut from folds
// of warm and cool light. Nothing is placed between the player and camera.
export const dove=[
  ['#ffe59e',[-.32,.04],[-1.12,.26],[-.69,.51]],
  ['#fff5bd',[-.32,.04],[-.69,.51],[-.19,.28]],
  ['#9be6e3',[-.49,-.02],[-.98,-.94],[-.2,-.5],[.24,.04]],
  ['#fff2ba',[-.47,-.07],[-.93,-.94],[-.52,-.48]],
  ['#fff8cf',[-.28,-.08],[-.06,-1.09],[.34,-.7],[.37,-.22],[.3,.07]],
  ['#ffc471',[-.23,-.06],[.32,-.68],[.35,-.25]],
  ['#fff3c4',[-.64,.03],[.16,-.13],[.51,-.45],[.73,-.39],[.68,-.07],[.18,.31],[-.21,.28]],
  ['#ffc179',[.69,-.38],[.96,-.18],[.67,-.22]],
  ['#8edcd2',[-.24,.24],[.45,.08],[.18,.33]],
  ['#815049',[.535,-.315],[.622,-.311],[.58,-.243]]
]
export const poolX=.08,poolZ=-.36
export const spill=[
  ['#ffe4a4',[1.23,.04],[2.44,.19],[1.43,.28]],
  ['#76dfd4',[1.34,.27],[2.51,.28],[1.71,.53]],
  ['#ffa375',[1.26,.42],[2.24,.58],[1.57,.64]]
]
function projectGlass(c,r,t,point,still){
  const on=keyLight(r,still),travel=keyTravel(r,still)
  const a=(still?0:.035*sin(.626*t))+.039*r.x
  const mx=poolX+sin(a)*.43,mz=poolZ+sin(a)*.25
  const ca=cos(a),sa=sin(a)
  function paint(faces,scale,alpha,lift,dx=0,dz=0){
    for(const face of faces){
      c.beginPath()
      for(let j=1;j<face.length;j++){
        const [u,v]=face[j]
        const p=point(mx+scale*(ca*u-sa*v)+dx,mz+scale*(sa*u+ca*v)+dz,lift)
        if(j===1)c.moveTo(p.x,p.y)
        else c.lineTo(p.x,p.y)
      }
      c.closePath();c.fillStyle=face[0];c.globalAlpha=alpha;c.fill()
    }
  }
  c.save()
  const alpha=c.globalAlpha
  paint(panes,.93+.07*on,alpha*(.31+.11*on),.06)
  if(on>0){
    paint(spill,1,.6*alpha*on,.062)
    paint(dove,1.18-.61*travel,.94*alpha*on,.069,1.94*travel,.67*travel)
  }
  c.restore()
}

function terrace(c,r,point,still){
  const u=flight(r,still),beat=wingBeat(u)
  const a=point(perch-1.44,-4.74,1.97),b=point(perch+1.44,-4.74,1.97)
  const sitting=point(perch-1.02,-4.74,perchY)
  c.save()
  c.strokeStyle='#824c3c';c.lineWidth=Math.max(1,a.unit*.024)
  c.beginPath();c.moveTo(a.x,a.y)
  c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)*.5+a.unit*.51,b.x,b.y)
  c.stroke()
  for(const end of [a,b]){
    const foot=point(perch+(end===a?-1.44:1.44),-4.74)
    c.beginPath();c.moveTo(end.x,end.y);c.lineTo(foot.x,foot.y)
    c.lineWidth=Math.max(.8,end.unit*.042);c.stroke()
  }
  if(r.found&4){
    const start=point(-14.25,-3.16,1.08),rise=sin(PI*u)
    const s=(start.unit+(sitting.unit-start.unit)*u)*(.397+.12*rise)
    c.translate(start.x+(sitting.x-start.x)*u-.4*rise*start.unit,
      start.y+(sitting.y-start.y)*u-1.29*rise*start.unit-.15*s*u)
    c.scale(u>.924?s:-s,s)
    for(let j=0;j<dove.length;j++){
      const face=dove[j]
      c.fillStyle=face[0];c.beginPath()
      for(let k=1;k<face.length;k++){
        const [x,y]=face[k]
        const wing=j>=2&&j<=5
        const v=wing?y*(.39+rise*.54+beat*.72):y
        if(k===1)c.moveTo(x,v)
        else c.lineTo(x,v)
      }
      c.closePath();c.fill()
    }
  }
  c.restore()
}
function copperPath(c,r,point,still){
  const age=elapsed(r,1,still)
  if(age<0||abs(local(r.x-3.19))>7)return
  for(let j=0;j<inlay.length;j++){
    const tint=inlayColor(age,j)
    if(!tint)break
    c.fillStyle=tint;c.beginPath()
    for(let k=0;k<4;k++){
      const [x,z]=inlay[j][k],p=point(x,z,.037)
      if(k)c.lineTo(p.x,p.y)
      else c.moveTo(p.x,p.y)
    }
    c.closePath();c.fill()
  }
}
function chime(c,p,size,angle,shine){
  const scale=p.unit*size
  c.save();c.translate(p.x,p.y);c.rotate(-angle);c.scale(scale,scale)
  c.fillStyle='#653743'
  c.beginPath();c.ellipse(0,.83,.087,.099,0,0,2*PI);c.fill()
  const bronze=c.createLinearGradient(-.38,0,.38,0)
  bronze.addColorStop(0,'#9c4d37');bronze.addColorStop(.29,'#fec471')
  bronze.addColorStop(.63,'#cf713d');bronze.addColorStop(1,'#924734')
  c.fillStyle=bronze;c.strokeStyle='#784033';c.lineWidth=.027
  c.beginPath();c.moveTo(-.051,.052);c.lineTo(.051,.052);c.lineTo(.086,.155)
  c.bezierCurveTo(.34,.256,.183,.523,.39,.712)
  c.lineTo(.39,.768);c.quadraticCurveTo(0,.85,-.39,.768);c.lineTo(-.39,.712)
  c.bezierCurveTo(-.183,.523,-.34,.256,-.086,.155)
  c.closePath();c.fill();c.stroke()
  c.strokeStyle='#ffd083';c.lineWidth=.035
  c.beginPath();c.moveTo(-.385,.706);c.quadraticCurveTo(0,.761,.385,.706)
  c.moveTo(-.212,.315);c.quadraticCurveTo(0,.36,.212,.315);c.stroke()
  c.globalAlpha*=.2+.8*shine;c.strokeStyle='#fff8b7';c.lineWidth=.063
  c.beginPath();c.moveTo(-.145,.294);c.lineTo(-.191,.539)
  c.moveTo(-.33,.718);c.lineTo(.09,.746);c.stroke()
  c.restore()
}

export function paper(c,r,t,{w,h,interior,point,still}){
  if(interior){projectGlass(c,r,t,point,still);return}
  if((r.found&4)&&abs(local(r.x+14.25))<7)terrace(c,r,point,still)
  copperPath(c,r,point,still)
  if(abs(local(r.x-cx))>7)return
  const middle=point(cx,cz,2.68)
  if(middle.x < -3*middle.unit||middle.x>w+3*middle.unit||middle.y>h+middle.unit)return
  const left=point(cx-span,cz,3.38),right=point(cx+span,cz,3.38)
  c.save()
  // A narrow edge-on or foreground view must not read as a wall.
  c.globalAlpha*=Math.max(.12,1-smooth((middle.depth-.12)/.92))
  if(r.cinematic?.kind==='arrival')c.globalAlpha*=smooth(((r.cinematic.u||0)-.46)/.38)
  c.lineCap='round';c.lineJoin='round'
  function line(a,b,width,color){
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  for(const side of [-1,1]){
    const x=cx+side*span
    const foot=point(x,cz),top=side<0?left:right
    line(foot,top,foot.unit*.086,'#753e3c')
    line(foot,point(x,cz,.44),foot.unit*.19,'#168980')
    line(point(x,cz,.37),point(x,cz,.426),foot.unit*.216,'#ffbd65')
    line(point(x,cz,3.2),point(x-side*.27,cz,3.32),foot.unit*.046,'#c87948')
    line(point(x,cz,3.38),point(x,cz,3.53),foot.unit*.116,'#ffc377')
  }
  c.beginPath();c.moveTo(left.x,left.y)
  for(let j=1;j<=18;j++){
    const x=-span+2*span*j/18,q=point(cx+x,cz,wire(x))
    c.lineTo(q.x,q.y)
  }
  c.strokeStyle='#714339';c.lineWidth=Math.max(1,middle.unit*.031);c.stroke()
  c.strokeStyle='#ffcc83';c.lineWidth=Math.max(.56,middle.unit*.012);c.stroke()
  if(abs(right.x-left.x)>middle.unit*.86){
    for(let j=-3;j<=3;j++){
      const x=j*.472,shine=response(r,t,x,still),angle=sway(t,x,shine,still,r)
      const start=point(cx+x,cz,wire(x)),end=point(cx+x,cz,wire(x)-.117)
      line(start,end,Math.max(.8,start.unit*.021),'#76483d')
      chime(c,end,bellSize(x),angle,shine)
      const shadow=point(cx+x+.23+.4*angle,cz+.54,.032)
      c.beginPath();c.ellipse(shadow.x,shadow.y,shadow.unit*.169,shadow.unit*.047,-.2,0,2*PI)
      c.fillStyle='#5b363535';c.fill()
    }
  }
  c.restore()
}
