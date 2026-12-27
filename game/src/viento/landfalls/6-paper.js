// Nico's two knocks in the kitchen glass, answered from near to far along
// the footbridge. Keep the timing tied to the crossing, even on a replay.
const {sin,cos,PI}=Math
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export const lamps=[.756,-.012,-.754]
export const deck=x=>.49+.52*cos(1.56*x)
export const hook=i=>deck(lamps[i])+(i===1?1.048:i===0?.927:.837)
export function answer(q,i){return smooth((q-.447-i*.166)/.143)}
export function sway(t,q,i,still){
  const a=answer(q,i)
  return still?0:.041*sin(t*1.67+i*.81)-.167*sin(PI*a)+.067*sin(PI*answer(q-.068,i))
}
export function knock(q,still){
  if(still)return 0
  return smooth(q*10)-smooth((q-.103)*9.1)+smooth((q-.214)*9.4)-smooth((q-.331)*9)
}
export function warmth(k,q,beat){return .12+.146*k+.593*beat+.394*smooth((q-.42)*2.33)}
export function opening(t,k,q,d,still){
  return 1-.11*k-.32*smooth((q-.065)*1.71)+(still?0:.029*sin(t*1.25+d*.78))
}
export const hem=[[0,.99],[.26,.8],[.52,.41],[.57,.405],[.85,.62],[.89,.645],[1,.686]]

const ink='#3c263c',gold='#ffda85',cream='#fff2bd',pine='#106665'
const masonry=['#975666','#c98166','#ae6d66','#dc9472']
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function petal(c,col,x,y,rx,ry,a=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,PI*2);c.fill()
}
function stroke(c,col,w,x,y,u,v){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function cut(c,col,x,y,u,v,b,h,e=x,f=y){
  c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(b,h);c.lineTo(e,f);c.closePath();c.fill()
}
const glowByCanvas=new WeakMap()
function glow(c,x,y,r,p){
  let g=glowByCanvas.get(c)
  if(!g){
    g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'#ffea90');g.addColorStop(.32,'#ffb23b99');g.addColorStop(1,'#ff882400')
    glowByCanvas.set(c,g)
  }
  c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha*=p
  box(c,g,-1,-1,2,2);c.restore()
}
function blossom(c,x,y,r,col){
  for(let j=0;j<5;j++){
    const a=j*1.25664+.22
    petal(c,col,x+r*.5*cos(a),y+r*.5*sin(a),r*.6,r*.37,a)
  }
  petal(c,cream,x,y,r*.28,r*.28)
}

function span(c,t,q,still){
  for(let i=0;i<15;i++){
    const l=-102+i*13.6,r=l+13.6,a=-100*deck(l/100),b=-100*deck(r/100)
    cut(c,ink,l,a,r+.4,b,r*.78,b+28,l*.78,a+28)
    cut(c,masonry[i%4],l,a,r-.9,b,r*.78-1,b+24,l*.78,a+24)
    cut(c,i%2?'#2a8d8b':'#206370',l,a+3,r,b+3,r,b+11,l,a+11)
    stroke(c,'#ffe1a0',3,l,a,r,b)
    if(i===7)cut(c,gold,0,a+11,9,a+20,0,a+30,-9,a+20)
  }
  for(let d=-1;d<=1;d+=2){
    box(c,'#75465a',d*90-17,-40,34,28);box(c,'#c37c63',d*90-20,-42,40,10)
    for(let j=0;j<3;j++){
      petal(c,masonry[j],d*(76+j*12),-16+(j%2)*5,13,10,-.31*d)
      petal(c,pine,d*(80+j*10),-24,5,14,.69*d-j*.5)
    }
  }
  for(let j=0;j<=12;j++){
    const x=(j-6)*16,y=-100*deck(x/100)
    stroke(c,ink,2.5,x,y,x,y-22)
    if(j<12)stroke(c,ink,3.6,x,y-22,x+16,-100*deck((x+16)/100)-22)
  }
  for(let i=0;i<3;i++){
    const x=lamps[i]*100,y=-100*hook(i),a=answer(q,i)
    c.save();c.translate(x,y)
    const foot=-100*deck((x-20)/100)-y
    stroke(c,ink,4.4,-20,foot,-20,3)
    stroke(c,'#d88950',3,-24,foot-6,-16,foot-6)
    c.beginPath();c.arc(-10,3,10,PI,2*PI);c.strokeStyle=ink;c.lineWidth=4;c.stroke()
    c.rotate(sway(t,q,i,still))
    stroke(c,ink,3,0,2,0,10)
    cut(c,ink,-14,17,14,17,11,42,-11,42)
    cut(c,'#ac5a36',-11,18,11,18,8,39,-8,39)
    c.save();c.globalAlpha*=a;cut(c,cream,-11,18,11,18,8,39,-8,39);c.restore()
    stroke(c,'#efaa57',2.5,-6,21,-5,33)
    cut(c,ink,-18,18,0,7,18,18)
    stroke(c,gold,2,-15,17,15,17);cut(c,ink,-10,41,0,48,10,41)
    glow(c,0,29,44,.09+.73*a)
    c.restore()
  }
}

function drape(c,d,width){
  c.save();c.translate(-12+d*54,-158);c.scale(-d*width,1)
  for(let j=3;j>=0;j--){
    c.beginPath();c.moveTo(0,0)
    for(let i=0;i<hem.length;i++)c.lineTo(hem[i][1]*(j+1)*9,hem[i][0]*93)
    c.lineTo(0,93);c.closePath()
    c.fillStyle=j%2?'#ffe7ad':'#dda069';c.fill()
  }
  cut(c,'#bd5043',0,48,15,48,15,54,0,54)
  cut(c,pine,0,79,22,79,23,83,0,83)
  c.restore()
}
function kitchen(c,t,k,q,still){
  const beat=knock(q,still),p=warmth(k,q,beat)
  box(c,'#944548',-86,-180,170,141)
  box(c,'#e79560',-92,-175,164,138)
  for(let j=0;j<7;j++){
    const x=-90+j*24
    box(c,masonry[j%4],x,-41,24,11+(j*29)%19)
    box(c,j%2?pine:'#228987',x,-48,23.5,11)
    cut(c,gold,x+12,-47,x+18,-42,x+12,-38,x+6,-42)
  }
  box(c,'#8b4746',48,-218,24,36);box(c,'#ea8350',44,-224,32,9)
  cut(c,'#8b3740',-105,-172,-80,-205,73,-205,94,-172)
  for(let j=0;j<13;j++){
    const x=-99+j*15.5
    stroke(c,j%2?'#ce5038':'#ea7440',14,x*.8,-199,x,-173)
    petal(c,'#792f39',x,-172,6.9,3.7)
    stroke(c,'#ffa150',2,x*.81-2,-199,x-3,-177)
  }
  box(c,ink,-73,-165,122,108);box(c,'#e38140',-66,-158,108,93)
  c.save();c.globalAlpha*=p;box(c,cream,-66,-158,108,93);c.restore()
  for(let d=-1;d<=1;d+=2)drape(c,d,opening(t,k,q,d,still))
  box(c,'#773744',-14,-158,4,93);box(c,'#773744',-66,-122,108,5)
  glow(c,-12,-108,71,.09+.43*p)
  box(c,'#693346',-81,-63,141,10);box(c,gold,-82,-65,143,5)
  petal(c,cream,-43,-72,8,6);petal(c,'#b46a4b',-43,-72,5,3)
  cut(c,cream,-39,-81,-17,-81,-20,-65,-36,-65)
  box(c,pine,-39,-81,22,4);stroke(c,ink,2,-25,-81,-19,-94)
  c.save();c.translate(65,-49);c.rotate(still?0:.03*sin(t*1.34)-beat*.033)
  for(let j=0;j<10;j++){
    const u=9*sin(j*1.8),v=-11*j
    stroke(c,'#275044',4,u,v,9*sin((j+1)*1.8),v-11)
    petal(c,j%2?'#357155':'#157069',u+(j%2?14:-9),v,8,17,j%2?1:-1)
    if(j%2===0)blossom(c,u+2,v,13,j%4?'#f54c68':'#ff9052')
  }
  c.restore()
  cut(c,'#b34738',46,-52,86,-52,80,-24,53,-24)
  box(c,'#ffe19d',44,-52,43,7)
}
export function draw(c,side,{t,k,q,still}){
  c.lineJoin='round';c.lineCap='round'
  if(side<0)span(c,t,q,still)
  else kitchen(c,t,k,q,still)
}
