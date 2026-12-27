import {wrap} from '../roam.js'

// The cut edges are shared with the layers of paper inside the tin lantern.
export const lampX=-1.34,lampZ=-1.93,cupX=2.24,cupZ=-1.91
export const stoolX=3.96,stoolZ=-1.36,boatX=2.75,boatZ=-.89,mapX=-13.65,mapZ=-3.55
export const hills=[
  [-.63,1.21,-.54,1.25,-.35,1.14,-.24,1.16,-.08,1.04,.12,.99,.33,1.14,.4,1.12,.63,1.29],
  [-.63,1.01,-.48,.97,-.27,1.03,-.14,.96,.04,.86,.28,.91,.49,1.04,.63,1.06],
  [-.63,.92,-.44,.85,-.36,.86,-.03,.73,.19,.8,.41,.82,.63,.93]
]
export const layers=['#a34154','#633755','#292843']
export const skyStops=[[.55,'#ff9341'],[1.02,'#ffbb56'],[1.34,'#f56b50'],[1.64,'#983956'],[1.92,'#322746']]
export const gleams=[[.44,.52],[.61,.38],[.84,.44],[1.06,.26],[1.39,.21],[1.78,.105]]
const {sin,cos,PI}=Math
export const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
// A return visit and a reduced-motion visit both show the settled composition.
export function actionAge(r,bit,still){
  if(!(r.found&bit))return -1
  const event=r.effect
  return !still&&event?.bit===bit&&event.zone===r.zone?event.age:4
}
export const passage=age=>ease(age/.76)
export const course=(age,t)=>-.36+5.36*ease((age-.56)/2.81)+.16*sin(t*.69)
export const drift=(age,t)=>.048*sin(t*1.67)+.215*sin(PI*ease((age-.54)/2.84))*sin(5.1*age)
export const slide=age=>ease(age/1.14)
export const seatX=u=>stoolX+.625*u,seatZ=u=>stoolZ-.838*u
export const rayPower=age=>ease((age-.52)/.68)*(1-.79*ease((age-1.64)/1.65))
export const mapTurn=age=>ease(age/1.69)
export function lightAt(r,interior,still){
  const d=interior?Math.hypot(r.x-2.4,r.z+.62):Math.hypot(wrap(r.x+.98),r.z-.11)
  const near=still?.78:ease((3.56-d)/2.42)
  if(interior)return .3*near+.7*passage(actionAge(r,2,still))
  const first=slide(actionAge(r,1,still)),last=mapTurn(actionAge(r,4,still))
  const open=.67*near+.175*first+.055*passage(actionAge(r,2,still))
  return open+(1-open)*last
}

const ink='#362337',copper='#ae5236',brass='#f1ab51',blue='#18455a',cream='#ffe3a0'
function oval(c,color,x,y,w,h){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
function rect(c,color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function bloom(c,x,y,r,power){
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,'#ffec98');glow.addColorStop(.37,'#ff994466');glow.addColorStop(1,'#ff762300')
  c.save();c.globalAlpha*=power;rect(c,glow,x-r,y-r,2*r,2*r);c.restore()
}
function shutter(c,side,amount){
  // Foreshorten the boards as they swing past the edge of the glass.
  const a=.69+1.61*amount,edge=-cos(a)*.622
  c.save();c.translate(side*.628,0);c.scale(side,1)
  rect(c,ink,-.025,.52,edge,1.399)
  rect(c,blue,0,.55,edge,1.34)
  rect(c,'#266277',edge*.13,.64,edge*.75,1.17)
  rect(c,brass,edge*.86,.629,edge*.04,1.19)
  for(let j=0;j<3;j++){
    const h=.856+j*.259
    c.fillStyle=amount>.54?brass:'#a97858'
    c.beginPath();c.moveTo(edge*.14,h-.035);c.lineTo(edge*.8,h+.11*(j-1))
    c.lineTo(edge*.14,h+.035);c.closePath();c.fill()
  }
  rect(c,copper,-.036,.518,.065,1.418)
  rect(c,brass,-.02,.6,.04,.19);rect(c,brass,-.02,1.65,.04,.19)
  c.restore()
}
function lantern(c,u,t){
  const x=-.143+.251*u,y=1.56-.532*u
  oval(c,'#31193466',0,0,.77,.142)
  rect(c,ink,-.61,0,1.22,.18);rect(c,copper,-.65,.06,1.3,.093)
  rect(c,blue,-.51,.152,1.02,.334)
  rect(c,brass,-.55,.346,1.1,.031)
  rect(c,ink,-.712,.425,1.424,1.583)
  rect(c,brass,-.747,.461,1.494,.065)
  const sky=c.createLinearGradient(0,.55,0,1.92)
  for(let j=0;j<skyStops.length;j++)sky.addColorStop((skyStops[j][0]-.55)/1.37,skyStops[j][1])
  rect(c,sky,-.63,.55,1.26,1.37)
  oval(c,'#ffd48988',-.438,1.37,.184,.016)
  oval(c,'#ffe79d88',.363,1.672,.203,.012)
  bloom(c,x,y,.59,.59)
  oval(c,'#fff6c2',x,y,.239,.239)
  for(let n=0;n<hills.length;n++){
    const edge=hills[n]
    c.fillStyle=layers[n];c.beginPath();c.moveTo(-.63,.55)
    for(let j=0;j<edge.length;j+=2)c.lineTo(edge[j],edge[j+1])
    c.lineTo(.63,.55);c.closePath();c.fill()
  }
  rect(c,layers[2],.31,.795,.198,.165)
  c.fillStyle=layers[2];c.beginPath();c.moveTo(.275,.946)
  c.lineTo(.411,1.045);c.lineTo(.54,.946);c.fill()
  // Only the square caught on the map can light this window.
  c.save();c.globalAlpha*=ease((u-.91)/.09)
  rect(c,cream,.349,.832,.073,.089);bloom(c,.385,.875,.22,.82);c.restore()
  shutter(c,-1,u);shutter(c,1,u)
  rect(c,brass,-.786,1.916,1.572,.062)
  c.fillStyle=blue;c.beginPath();c.moveTo(-.818,1.98);c.lineTo(-.262,2.245)
  c.lineTo(.262,2.245);c.lineTo(.818,1.98);c.fill()
  c.fillStyle='#32707a';c.beginPath();c.moveTo(-.818,1.98);c.lineTo(-.262,2.245);c.lineTo(.22,1.98);c.fill()
  c.strokeStyle=ink;c.lineWidth=.044;c.beginPath();c.arc(0,2.282,.19,0,PI);c.stroke()
  rect(c,copper,-.28,2.221,.56,.076);rect(c,brass,-.239,2.29,.478,.032)
  bloom(c,x,y,.972,u*(.19+.024*sin(t*1.41)))
}
function rainCup(c,u,t,age,originX,originY){
  oval(c,'#3517345c',0,0,.634,.121)
  c.strokeStyle=blue;c.lineWidth=.085;c.beginPath();c.ellipse(-.53,.48,.231,.217,0,0,PI*2);c.stroke()
  rect(c,ink,-.283,0,.566,.1);rect(c,brass,-.302,.063,.604,.076)
  c.fillStyle=blue;c.beginPath();c.moveTo(-.561,.761)
  c.quadraticCurveTo(-.55,.194,-.264,.114);c.lineTo(.264,.114)
  c.quadraticCurveTo(.55,.194,.561,.761);c.fill()
  c.strokeStyle=brass;c.lineWidth=.04;c.beginPath()
  c.moveTo(-.496,.414);c.quadraticCurveTo(0,.255,.496,.414);c.stroke()
  oval(c,cream,0,.757,.57,.176);oval(c,'#1f6975',0,.752,.512,.14)
  oval(c,'#e49259',.156,.752,.296,.109)
  bloom(c,.183,.759,.9,.18+.5*u)
  oval(c,'#ffefa7',.202,.739,.083+.074*u,.036+.017*u)
  if(age<0)return
  const travel=passage(age),angle=course(age,t)
  const x=.196*cos(angle),y=.796-.061*sin(angle)+.009*sin(t*1.67)
  const wind=sin(PI*ease(age/1.58))
  if(wind>.001){
    c.save();c.globalAlpha*=wind*.8
    c.strokeStyle='#fff3d5';c.lineWidth=.026
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(originX+.13,originY+.31+j*.12)
      c.quadraticCurveTo(.515,1.378+j*.114,.156,.863+.158*j);c.stroke()
    }
    c.restore()
  }
  c.save();c.translate(x*travel+originX*(1-travel),y*travel+originY*(1-travel)+.257*sin(PI*travel))
  c.rotate(drift(age,t));c.scale(.69+.31*Math.abs(sin(angle)),1)
  c.fillStyle='#fff4d4';c.beginPath();c.moveTo(-.334,.11);c.lineTo(-.149,.042)
  c.lineTo(.008,.245);c.lineTo(.157,.042);c.lineTo(.334,.11);c.lineTo(.172,-.069);c.lineTo(-.169,-.069);c.fill()
  c.fillStyle='#db6f40';c.beginPath();c.moveTo(-.334,.11);c.lineTo(.172,-.069);c.lineTo(-.169,-.069);c.fill()
  c.fillStyle='#e9b56c';c.beginPath();c.moveTo(.008,.245);c.lineTo(.157,.042);c.lineTo(.009,.004);c.fill()
  c.restore()
}
function firstRay(c,age,point){
  const u=slide(age),power=rayPower(age),p=point(seatX(u),seatZ(u))
  c.save();c.translate(p.x,p.y);c.scale(p.unit,-p.unit)
  oval(c,'#36193454',0,0,.453,.092)
  c.translate(0,.4*(1-u)+.078*sin(PI*u));c.rotate(.115*(1-u))
  rect(c,ink,-.31,.017,.076,.39);rect(c,ink,.242,.017,.076,.39)
  rect(c,copper,-.274,.134,.548,.053)
  rect(c,copper,-.43,.37,.86,.124);rect(c,brass,-.438,.465,.876,.074)
  c.strokeStyle='#e66229';c.lineWidth=.061
  c.beginPath();c.arc(-.102,.579,.084,-PI*.13,PI*1.56);c.stroke()
  c.beginPath();c.moveTo(.072,.56);c.quadraticCurveTo(.178,.663,.275,.564);c.stroke()
  c.save();c.globalAlpha*=power
  const ray=c.createLinearGradient(0,.54,0,2.5)
  ray.addColorStop(0,'#fff39fc4');ray.addColorStop(1,'#f4b04500')
  c.fillStyle=ray;c.beginPath();c.moveTo(-.367,.537);c.lineTo(.314,.537)
  c.lineTo(-.473,2.53);c.lineTo(-.812,2.53);c.fill()
  bloom(c,-.072,.543,1.02,.83);c.restore()
  c.save();c.globalAlpha*=ease((age-.59)/.55)
  oval(c,'#fff6ba',.023,.524,.257,.036);c.restore()
  c.restore()
}
function foldedMap(c,age,point){
  const p=point(mapX,mapZ),u=mapTurn(age)
  c.save();c.translate(p.x,p.y);c.scale(p.unit,-p.unit)
  oval(c,'#2a153855',0,0,.716,.124)
  rect(c,ink,-.633,0,1.266,.163);rect(c,copper,-.663,.135,1.326,.078)
  c.translate(0,.19)
  c.scale(1,.51+.49*u)
  rect(c,'#db9e58',-.612,0,1.224,.882)
  rect(c,'#f4cd87',-.595,.017,.394,.829);rect(c,'#ffe4aa',.201,.017,.394,.829)
  const ridge=hills[0]
  c.strokeStyle='#76405b';c.lineWidth=.038;c.beginPath()
  for(let j=0;j<ridge.length;j+=2){
    const x=.907*ridge[j],y=.569+(ridge[j+1]-1.12)*.877
    if(j)c.lineTo(x,y);else c.moveTo(x,y)
  }
  c.stroke()
  c.strokeStyle=blue;c.lineWidth=.028;c.beginPath();c.moveTo(-.568,.325)
  c.lineTo(-.315,.21);c.lineTo(-.052,.267);c.lineTo(.297,.275);c.lineTo(.58,.402);c.stroke()
  c.save();c.translate(.293,.278);c.rotate(1.91*(1-u));c.globalAlpha*=u
  rect(c,'#ff8d3a',-.149,-.149,.298,.298);rect(c,'#fff9bf',-.111,-.111,.222,.222)
  bloom(c,0,0,.896,.47+.53*rayPower(age));c.restore()
  c.save();c.translate(.29,.272);c.rotate(1.31-1.93*u);c.globalAlpha*=rayPower(age)
  const shade=c.createLinearGradient(0,0,0,1.61)
  shade.addColorStop(0,'#fff5b6ec');shade.addColorStop(1,'#ff973100')
  c.fillStyle=shade;c.beginPath();c.moveTo(-.138,0);c.lineTo(.138,0)
  c.lineTo(.551,1.61);c.lineTo(-.544,1.61);c.fill();c.restore()
  c.restore()
}
export function paper(c,r,t,{w,h,interior,point,still}){
  if(!interior){
    if((r.found&1)&&Math.abs(wrap(stoolX-r.x))<7)firstRay(c,actionAge(r,1,still),point)
    if((r.found&4)&&Math.abs(wrap(mapX-r.x))<7)foldedMap(c,actionAge(r,4,still),point)
  }
  const x=interior?cupX:lampX,z=interior?cupZ:lampZ
  if(Math.abs(interior?x-r.x:wrap(x-r.x))>7)return
  const p=point(x,z),k=p.unit
  if(p.x<-1.2*k||p.x>w+1.2*k||p.y<0||p.y>h+2.5*k)return
  const u=lightAt(r,interior,still)
  c.save()
  if(p.depth>-.16&&Math.abs(p.x-w*.5)<1.65*k)c.globalAlpha*=.13
  if(!interior){
    c.save();c.globalAlpha*=.12+.53*u
    for(let j=0;j<gleams.length;j++){
      const q=point(x+.046*j,z+gleams[j][0],.047)
      oval(c,cream,q.x,q.y,q.unit*gleams[j][1],q.unit*.036)
    }
    c.restore()
  }
  c.translate(p.x,p.y);c.scale(k,-k)
  if(interior){
    const age=actionAge(r,2,still),start=age>=0&&age<.76?point(boatX,boatZ,.883):p
    rainCup(c,u,still?0:t,age,(start.x-p.x)/k,(p.y-start.y)/k)
  }
  else lantern(c,u,still?0:t)
  c.restore()
}
