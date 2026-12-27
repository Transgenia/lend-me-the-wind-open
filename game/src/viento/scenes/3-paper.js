// The theatre is close enough to watch from the clock even on a narrow screen.
// The film clips onto the existing pair of posts below the papel picado.
export const theatreX=4.86,theatreZ=-1.76,shelfX=4.45,shelfZ=-1.59
export const filmX=6*3.77-12*Math.PI,filmZ=-4.74,filmW=2.72,filmH=.866
export const printW=1.31,printH=.945
const {PI,sin,cos,abs,hypot}=Math
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const around=x=>x-12*PI*Math.round(x/(12*PI))
function age(r,bit,still){
  if(!(r.found&bit))return -1
  const fx=r.effect
  return !still&&fx?.bit===bit&&fx.zone===r.zone?Math.min(4,fx.age):4
}
export function sunday(s,r,t,still){
  const time=still?1.5:t,clock=age(r,1,still),photo=age(r,2,still),film=age(r,4,still)
  const nearby=ease((4.32-hypot(around(r.x-4.38),r.z-1.03))/3.07)
  const lift=ease((clock-.46)/.88)*(1-ease((clock-3.07)/.78))
  const pour=lift*ease((clock-1.07)/.61)*(1-ease((clock-2.68)/.55))
  const winding=ease(clock/.54)
  s.mount=ease(clock/.184)
  s.minute=PI*5/6*(1-winding)
  s.hour=-PI+PI*5/72*(1-winding)
  s.chimes=Math.max(0,Math.min(6,1+Math.floor((clock-.5)/.404)))
  s.print=ease(photo/.56)
  s.develop=ease((photo-.235)/1.54)
  s.film=ease(film/1.96)
  s.open=r.zone==='inside'?s.develop:ease((clock-.18)/.81)
  s.curtain=.39+(.749-.09*nearby)*(1-s.open)
  s.kx=-.338+.074*lift
  s.ky=1.004+.601*lift
  s.angle=-.75*pour
  s.flow=ease((pour-.73)/.26)
  s.tipX=s.kx+.612*cos(s.angle)-.19*sin(s.angle)
  s.tipY=s.ky+.612*sin(s.angle)+.19*cos(s.angle)
  s.heat=r.zone==='inside'?.16+.84*s.develop:ease((clock-1.48)/1.24)
  s.spoon=.22+s.develop*(.24*sin(3.8*time)+.065*sin(7.6*time))
  s.time=time
}
const ink='#37243b',wood='#783943',brass='#e79a52',ivory='#ffe3ab',jade='#197572'
function rect(c,col,x,y,w,h){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function oval(c,col,x,y,w,h,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fillStyle=col;c.fill()
}
function line(c,col,width,x,y,a,b){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function stroke(c,col,width){
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function fill(c,col){c.fillStyle=col;c.fill()}

// The edge of the Sunday print cuts through Mother's hair. A laughing eye,
// a loose curl and a single earring survive even in a very small print.
export function portrait(c){
  c.save();c.scale(-.01,.01)
  c.beginPath();c.rect(-65.5,-47.25,131,94.5);c.clip()
  const wash=c.createLinearGradient(-42,-41,57,39)
  wash.addColorStop(0,'#cf6153');wash.addColorStop(.55,'#f9b568');wash.addColorStop(1,'#fff3b1')
  rect(c,wash,-66,-48,132,96)
  rect(c,'#ab4c474f',24,-48,5,96);rect(c,'#ab4c474f',-66,13,132,4)
  oval(c,'#fff6bf',45,28,14,14)
  c.beginPath();c.moveTo(67,-22);c.quadraticCurveTo(65,18,28,40);stroke(c,'#985147',2)
  for(let j=0;j<4;j++){
    const x=60-j*6,y=2+10*j
    oval(c,'#a55548',x-8,y,10,3.8,-.3)
    oval(c,'#a55548',x+3,y+6,8,3.6,1.03)
  }
  const hair='#392239',skin='#ba5c42'
  oval(c,hair,-46,21,36,38);oval(c,hair,-61,-3,21,24)
  c.beginPath();c.moveTo(-66,-49);c.lineTo(-65,-29)
  c.bezierCurveTo(-46,-18,-7,-18,11,-51);fill(c,jade)
  c.beginPath();c.moveTo(-45,-7);c.lineTo(-45,-22)
  c.quadraticCurveTo(-29,-38,-21,-31);c.lineTo(-26,-7);fill(c,'#8e3f39')
  c.save();c.translate(-20,10);c.rotate(.26)
  oval(c,skin,0,0,27,30)
  oval(c,hair,-14,29,33,17,.14)
  oval(c,hair,-24,18,12,20,-.27)
  oval(c,skin,-25,-3,7,9)
  c.beginPath();c.moveTo(-33,13);c.quadraticCurveTo(-13,32,25,12)
  c.quadraticCurveTo(-3,43,-30,31);fill(c,hair)
  c.beginPath();c.moveTo(19,4);c.lineTo(33,-4);c.lineTo(20,-10);fill(c,skin)
  c.beginPath();c.moveTo(1,2);c.quadraticCurveTo(8,11,16,3);stroke(c,hair,3.5)
  oval(c,'#db764d',2,-5,6,3.5)
  c.beginPath();c.moveTo(3,-10);c.quadraticCurveTo(11,-14,23,-10)
  c.bezierCurveTo(19,-25,9,-24,3,-10);fill(c,'#57233b')
  c.beginPath();c.moveTo(5,-10);c.quadraticCurveTo(11,-14,21,-11);stroke(c,'#ffdbab',2.7)
  c.beginPath();c.moveTo(-21,19);c.quadraticCurveTo(-11,13,-16,4);stroke(c,hair,3)
  oval(c,'#ffe78b',-25,-14,3.5,6)
  c.restore()
  for(let j=0;j<4;j++){
    const x=-59+14*j,y=-35-2*j
    oval(c,'#ffe3a3',x,y,2.7,5,-.6)
    oval(c,'#ff9961',x+5,y+3,2.3,4.6,.75)
  }
  c.restore()
}

// A strip of positive film. The window stays put from exposure to exposure.
// Only the little boy and the last, slightly crooked, pencil line get taller.
export function contactPrint(c){
  c.save();c.scale(.01,.01)
  rect(c,'#36213a',-137,-44,274,88)
  for(let j=0;j<24;j++){
    const x=-131.5+j*11.2
    rect(c,'#f0bd7f',x,-41,5.8,5.2);rect(c,'#f0bd7f',x,36,5.8,5.2)
  }
  for(let j=0;j<3;j++){
    const x=(j-1)*89,head=-7+8*j
    c.save();c.translate(x,0)
    rect(c,j===0?'#ffc581':j===1?'#ffe9a5':'#ffa96e',-41,-32,82,64)
    oval(c,'#fff5c4',-28+7*j,17-5*j,10,10)
    c.beginPath();c.moveTo(-41,-11);c.lineTo(-21,1);c.lineTo(6,-11)
    c.lineTo(27,1);c.lineTo(41,-15);c.lineTo(41,-32);c.lineTo(-41,-32)
    fill(c,'#b86958')
    rect(c,'#804448',-17,-32,4,64);rect(c,'#804448',-41,7,82,4)
    rect(c,'#6e3a40',26,-32,15,64)
    line(c,ivory,2,28,23,40,23)
    line(c,'#ff996e',2.7,27,head+11,39,head+11+(j===2?3:0))
    c.beginPath();c.moveTo(-4,-32);c.lineTo(3,head-11)
    c.lineTo(8,head-8);c.lineTo(15,head-8);c.lineTo(19,head-12);c.lineTo(24,-32);fill(c,ink)
    oval(c,ink,11,head,9.4,11.4)
    oval(c,ink,9,head+6,10.8,5,.38)
    oval(c,ink,20,head-.4,3,2.1)
    c.restore()
  }
  c.restore()
}

// Painted paper at the back of the shadow box. In space this is printed
// only once. The curtains, pot, cup and stream sit at different depths.
export function daylight(c){
  c.save()
  c.beginPath();c.rect(-1.06,.64,2.12,1.68);c.clip()
  const sky=c.createLinearGradient(0,.65,0,2.33)
  sky.addColorStop(0,'#f8a14a');sky.addColorStop(.45,'#fff0a3');sky.addColorStop(1,'#f79a57')
  rect(c,sky,-1.07,.63,2.14,1.7)
  oval(c,'#fff5b6',.46,1.78,.35,.35)
  c.beginPath();c.moveTo(-1.1,.6);c.lineTo(-1.1,1.52)
  c.bezierCurveTo(-.71,1.3,-.45,1.73,-.19,1.5)
  c.bezierCurveTo(.1,1.24,.16,1.51,.37,1.44)
  c.bezierCurveTo(.76,1.29,.74,1.71,1.1,1.58)
  c.lineTo(1.1,.6);fill(c,'#df74433e')
  rect(c,'#b756353d',-.64,.63,.043,1.7)
  rect(c,'#b756353d',.663,.63,.04,1.7)
  rect(c,'#b756353d',-1.07,1.93,2.14,.046)
  for(let j=0;j<3;j++){
    const x=-.88+.14*j,y=1.78+.063*j
    line(c,'#95453789',.015,x,2.33,x,y)
    oval(c,'#95453789',x,y,.04,.073)
  }
  c.beginPath();c.moveTo(1.1,1.36);c.quadraticCurveTo(.833,2.12,.261,2.26);stroke(c,'#9f453f8c',.024)
  for(let j=0;j<5;j++){
    const a=j/5,x=1.025-.627*a,y=1.56+.89*a-.309*a*a
    oval(c,'#b34f408c',x-.073,y,.106,.04,-.34+a*.61)
    oval(c,'#9b453f86',x+.031,y+.083,.093,.038,1.31+a*.53)
  }
  c.restore()
}

// Both renderers cut the velvet from this pattern. The narrow point stays
// at the tieback as the fabric gathers towards the two sides.
export function velvet(path){
  path.moveTo(0,.64);path.lineTo(0,2.34);path.lineTo(.706,2.34)
  path.bezierCurveTo(.665,1.84,.39,1.43,.174,1.21)
  path.bezierCurveTo(.19,1.01,.29,.775,.383,.675)
  path.bezierCurveTo(.261,.586,.21,.722,.134,.666)
  path.lineTo(0,.64)
}
function drape(c,side,k){
  c.save();c.translate(1.04*side,0);c.scale(-side*k,1)
  c.beginPath();velvet(c);fill(c,'#a33945');stroke(c,ink,.018)
  for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(.128+j*.216,2.32)
    c.quadraticCurveTo(.11+j*.14,1.72,.069+j*.04,1.24)
    c.lineTo(.108+j*.109,.721);stroke(c,j===1?'#772f42':'#d34846',.061)
  }
  line(c,brass,.065,0,1.18,.23,1.22)
  line(c,ivory,.014,.17,1.19,.22,1.02)
  oval(c,brass,.22,.999,.044,.067)
  c.restore()
}
function pot(c,s){
  c.save();c.translate(s.kx,s.ky);c.rotate(s.angle)
  c.beginPath();c.moveTo(-.27,.107)
  c.bezierCurveTo(-.55,.754,.42,.766,.261,.117);stroke(c,ink,.057)
  c.beginPath();c.moveTo(.228,-.142)
  c.bezierCurveTo(.464,-.157,.47,.173,.62,.167)
  c.lineTo(.605,.226);c.bezierCurveTo(.436,.236,.447,.067,.25,.085)
  c.closePath();fill(c,ink)
  c.beginPath();c.moveTo(-.195,-.277)
  c.bezierCurveTo(-.43,-.128,-.385,.154,-.221,.218)
  c.lineTo(.221,.218);c.bezierCurveTo(.393,.14,.423,-.127,.195,-.277)
  c.closePath();fill(c,ink)
  oval(c,ink,0,.218,.25,.079);oval(c,ink,0,.314,.056,.052)
  line(c,'#c77943',.018,-.218,.2,.219,.2)
  c.beginPath();c.moveTo(-.272,.089);c.quadraticCurveTo(-.319,.005,-.278,-.091);stroke(c,'#ea984c',.025)
  line(c,wood,.035,-.196,-.266,.196,-.266)
  c.restore()
  if(s.flow>.01){
    c.beginPath();c.moveTo(s.tipX,s.tipY)
    c.quadraticCurveTo(.48,s.tipY-.04,.48,1.018)
    stroke(c,'#a94238',.046*s.flow);stroke(c,'#ffe59a',.014*s.flow)
  }
}
function cup(c,real){
  c.beginPath();c.ellipse(.233,.179,.113,.106,0,0,2*PI);stroke(c,real?jade:ink,.047)
  c.beginPath();c.moveTo(-.251,.31);c.quadraticCurveTo(-.23,.049,-.129,.017)
  c.lineTo(.129,.017);c.quadraticCurveTo(.237,.048,.251,.31);c.closePath();fill(c,real?jade:ink)
  oval(c,real?'#ffdd9e':'#e99359',0,.31,.252,.036)
  oval(c,'#663240',0,.311,.221,.025)
  oval(c,real?'#eab660':ink,0,.01,.328,.037)
  if(real){
    line(c,ivory,.018,-.223,.231,.223,.231)
    for(let j=-1;j<=1;j++)oval(c,ivory,j*.101,.138,.025,.053,j*.73)
  }
}
export const curl=(u,t,n)=>.061*sin(6.92*u-2.23*t+n*2.85)*sin(PI*u)+.076*u
function steam(c,s,real){
  c.save();c.globalAlpha*=s.heat
  for(let j=0;j<2;j++){
    c.beginPath()
    for(let i=0;i<=14;i++){
      const u=i/14,x=-.071+.135*j+curl(u,s.time,j),y=.337+u*(j?.485:.653)
      if(i)c.lineTo(x,y);else c.moveTo(x,y)
    }
    stroke(c,real?'#fff3ceca':'#8b464680',.023)
  }
  c.restore()
}
function street(c,s){
  oval(c,'#31192d62',0,-.02,1.38,.153)
  rect(c,ink,-1.129,.103,2.258,2.3)
  rect(c,jade,-1.069,.142,2.138,.54)
  daylight(c)
  pot(c,s)
  c.save();c.translate(.48,.728)
  cup(c,false);steam(c,s,false);c.restore()
  for(let d=-1;d<=1;d+=2){
    drape(c,d,s.curtain)
    rect(c,wood,d*1.082-.072,.08,.144,2.3)
    rect(c,brass,d*1.032-.015,.105,.03,2.27)
    rect(c,wood,d*.94-.097,0,.194,.194)
    oval(c,brass,d*1.078,2.521,.055,.089)
  }
  rect(c,wood,-1.23,.56,2.46,.156);rect(c,brass,-1.239,.654,2.478,.061)
  // Six inlaid diamonds light in sequence as the dial strikes six.
  for(let j=0;j<6;j++){
    const x=(j<3?-1:1)*(.393+.232*(j<3?2-j:j-3))
    c.save();c.translate(x,.344);c.rotate(PI/4)
    rect(c,j<s.chimes?'#fff6ac':brass,-.066,-.066,.132,.132);c.restore()
  }
  if(s.mount>0){
    c.save();c.translate(0,.342);c.scale(1,s.mount)
    oval(c,wood,0,0,.256,.256);oval(c,brass,0,0,.228,.228)
    oval(c,ivory,0,0,.195,.195)
    for(let j=0;j<12;j++)oval(c,wood,.166*sin(j*PI/6),.166*cos(j*PI/6),.011,.011)
    line(c,ink,.027,0,0,-.158*sin(s.minute),.158*cos(s.minute))
    line(c,'#a63433',.039,0,0,-.12*sin(s.hour),.12*cos(s.hour))
    oval(c,ink,0,0,.024,.024);c.restore()
  }
  rect(c,wood,-1.19,2.28,2.38,.155)
  rect(c,brass,-1.24,2.391,2.48,.058)
  c.beginPath();c.moveTo(-.763,2.426)
  c.bezierCurveTo(-.231,2.488,-.28,2.716,0,2.716)
  c.bezierCurveTo(.28,2.716,.231,2.488,.763,2.426);fill(c,jade);stroke(c,brass,.031)
  for(let j=-2;j<=2;j++)oval(c,ivory,j*.099,2.529-.011*j*j,.029,.085,-j*.605)
}
function kitchen(c,s){
  const amount=.12+.22*s.open
  c.save();c.globalAlpha*=amount
  c.beginPath();c.moveTo(-1.47,2.98);c.lineTo(-.769,2.98)
  c.lineTo(.534,.62);c.lineTo(-.53,.62);fill(c,'#ffdfa2')
  c.restore()
  oval(c,'#3e22396b',0,-.02,.827,.139)
  for(let d=-1;d<=1;d+=2)rect(c,wood,d*.47-.06,0,.12,.62)
  rect(c,wood,-.68,.491,1.36,.164);rect(c,brass,-.715,.602,1.43,.063)
  rect(c,'#cf4943',-.275,.247,.55,.419)
  rect(c,ivory,-.276,.319,.552,.027);rect(c,ivory,-.276,.375,.552,.016)
  c.save();c.translate(0,.701);c.scale(1.34,1.34)
  cup(c,true)
  const x=.043+.421*sin(s.spoon),y=.33+.421*cos(s.spoon)
  line(c,ink,.035,.043,.32,x,y)
  oval(c,ink,x,y,.055,.086,-s.spoon)
  line(c,ivory,.013,.044,.339,x,y)
  steam(c,s,true);c.restore()
}
const pose={}
export function paper(c,r,t,{w,h,interior,point,still}){
  sunday(pose,r,t,still)
  if(interior&&pose.print>0&&abs(3-r.x)<=7){
    // Develop in the existing mount on the back wall.
    const q=point(3,-3.64,1.42)
    c.save();c.translate(q.x,q.y);c.scale(q.unit,-q.unit)
    c.globalAlpha*=pose.print
    rect(c,wood,-.73,-.55,1.46,1.1);rect(c,'#ffedc6',-.7,-.522,1.4,1.044)
    c.globalAlpha*=pose.develop
    portrait(c);c.restore()
  }
  if(!interior&&pose.film>0&&abs(around(filmX-r.x))<=7){
    const q=point(filmX,filmZ,.934)
    c.save();c.translate(q.x,q.y);c.scale(q.unit,-q.unit)
    if(q.depth>-.22&&abs(q.x-w*.5)<2*q.unit)c.globalAlpha*=.135
    const edge=filmW*(pose.film-.5)
    for(let k=-1;k<=1;k+=2){
      line(c,wood,.046,k*1.44,-.934,k*1.44,.552)
      line(c,brass,.036,k*1.44,.338,k*1.347,.338)
    }
    c.save();c.beginPath();c.rect(-filmW*.5,-filmH*.5,filmW*pose.film,filmH);c.clip()
    contactPrint(c);c.restore()
    rect(c,'#7c4348',edge-.026,-filmH/2,.045,filmH)
    if(pose.film<1)rect(c,'#ffdb92',edge-.057,-filmH/2,.026,filmH)
    c.restore()
  }
  const x=interior?shelfX:theatreX,z=interior?shelfZ:theatreZ
  if(abs(interior?x-r.x:around(x-r.x))>7)return
  const p=point(x,z)
  if(p.x< -1.4*p.unit||p.x>w+1.4*p.unit||p.y<24||p.y>h+2.76*p.unit)return
  c.save();c.translate(p.x,p.y);c.scale(p.unit,-p.unit)
  c.lineCap=c.lineJoin='round'
  if(p.depth>-.22&&abs(p.x-w*.5)<p.unit*(interior?1.44:2.01))c.globalAlpha*=.135
  if(interior)kitchen(c,pose);else street(c,pose)
  c.restore()
}
