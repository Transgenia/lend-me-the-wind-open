// The last light releases the escapement. The two leaves of the negative
// unfold a beat later, just as the minute hand reaches the top of the dial.
const {PI,cos,sin}=Math
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function exposure(s,{t,k,q,still}){
  const time=still?0:t,arrive=still?Number(q>0):q
  const release=ease(arrive/.46),six=ease(arrive/.68)
  s.minute=1.571*(1-six)
  s.hour=-PI+.131*(1-six)
  s.wheel=.155*k+2.96*six
  s.pinion=(24*Math.atan2(.496,-.18)+9*PI)/10-1.4*s.wheel
  s.pendulum=still?.17:(1-release)*(-.36+.012*sin(time))+.459*release*sin(5.18*time)
  s.key=.19+.147*k+PI*2.02*six
  s.turn=.032*sin(1.21*time)+.014*k
  s.door=2.58*ease((arrive-.21)/.76)
  s.light=ease((arrive-.36)/.53)
}
const ink='#392239',oak='#793f42',copper='#d97542',gold='#ffbc62',cream='#ffedba',teal='#126467'
const pose={}
function oval(c,col,x,y,r,h=r){
  c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);c.fillStyle=col;c.fill()
}
function bar(c,col,x,y,w,h){
  c.fillStyle=col;c.fillRect(x-w/2,y-h/2,w,h)
}
function line(c,col,w,x,y,a,b){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function hoop(c,col,x,y,r,w){
  c.beginPath();c.arc(x,y,r,0,2*PI);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function gear(c,x,y,r,n,a){
  c.save();c.translate(x,y);c.rotate(a)
  for(let j=0;j<n;j++){
    bar(c,copper,r,0,8,7)
    bar(c,gold,r+3,0,1.4,6)
    c.rotate(2*PI/n)
  }
  for(let j=0;j<5;j++){line(c,copper,4.4,0,0,r-3,0);c.rotate(PI*.4)}
  hoop(c,oak,0,0,r-4,8);hoop(c,gold,0,0,r-3,4)
  oval(c,copper,0,0,6.6);oval(c,cream,0,0,3);c.restore()
}
function clock(c,s){
  c.translate(9,144)
  line(c,oak,10,-13,-12,-74,-51);line(c,oak,8,-73,-50,-92,-1)
  line(c,oak,10,-91,-1,-28,12)
  gear(c,-75,-50,30.8,14,s.wheel);gear(c,-93,-.4,22,10,s.pinion)
  c.save();c.translate(0,-47);c.rotate(s.pendulum)
  line(c,oak,8,0,0,0,-73);line(c,gold,3,-1,0,-1,-73)
  oval(c,oak,0,-73,21);oval(c,gold,0,-73,18);oval(c,teal,0,-73,14)
  for(let i=0;i<4;i++){
    c.save();c.translate(0,-73);c.rotate(i*PI/2)
    oval(c,cream,0,5.3,2.8,6.2);c.restore()
  }
  oval(c,gold,0,-73,3.2);c.restore()
  const lift=cos(s.key)
  line(c,copper,8,46,0,87,0)
  c.save();c.translate(87,0);c.scale(1,Math.max(.16,Math.abs(lift)))
  hoop(c,gold,1,7,7,4);hoop(c,gold,1,-7,7,4);c.restore()
  hoop(c,copper,0,69,10,4.5);bar(c,gold,0,62,20,8)
  oval(c,oak,0,0,64);oval(c,copper,0,0,61.5);oval(c,teal,0,0,57)
  oval(c,gold,0,0,51.5);oval(c,cream,0,0,48.5)
  for(let i=0;i<60;i++){
    const a=i*PI/30,l=i%5===0?36:42.6
    line(c,i%5===0?ink:'#c97a4d',i%5===0?3.4:1.26,l*sin(a),l*cos(a),45*sin(a),45*cos(a))
    if(i%5===0)oval(c,gold,54*sin(a),54*cos(a),1.5)
  }
  hoop(c,'#ebac6b',0,0,29,1.22)
  line(c,ink,4,0,0,-37*sin(s.minute),37*cos(s.minute))
  line(c,'#ad373a',6,0,0,-25*sin(s.hour),25*cos(s.hour))
  oval(c,ink,0,0,6.3);oval(c,gold,0,0,3)
}
function strip(c,d,bow){
  c.save()
  c.translate(0,d*53)
  c.transform(1,0,.48,1+bow,0,0);c.scale(1,d)
  bar(c,ink,0,23.5,148,47)
  bar(c,'#734356',0,24,116,39)
  bar(c,'#44375a',0,24,110,33)
  for(let j=-1;j<=1;j+=2){
    for(let i=0;i<4;i++)bar(c,'#ffd990',j*66,7+11*i,7,6.2)
    bar(c,copper,j*73,23.5,2,47)
  }
  oval(c,'#efae77',-29*d,26,9.5)
  for(let j=-2;j<=2;j++){
    const x=j*22,h=11+((j+2)*7)%15
    bar(c,teal,x,h/2+7,22,h)
    bar(c,'#ffd591',x+2,h*.5+7,5,7)
  }
  bar(c,gold,0,46,147,2);c.restore()
}
function film(c,s){
  c.translate(0,112);c.rotate(-.048+s.turn)
  strip(c,-1,-s.turn);strip(c,1,s.turn)
  bar(c,ink,0,0,151,114);bar(c,copper,0,0,125,107)
  bar(c,'#503a59',0,0,115,98)
  for(let d=-1;d<=1;d+=2){
    for(let j=-4;j<=4;j++)bar(c,cream,d*68,12*j,6.7,6)
    bar(c,gold,0,d*54,155,5)
  }
  // A tiny lit kitchen, with its red tiles and the hills behind the eaves.
  oval(c,'#ffde97',34,28,14)
  oval(c,'#896177',-32,-10,25,29);oval(c,'#715369',31,-10,26,24)
  bar(c,'#eb9756',0,-16,80,51)
  bar(c,oak,0,-38,89,8)
  c.beginPath();c.moveTo(-43,9);c.lineTo(0,32);c.lineTo(43,9);c.fillStyle='#f7bd77';c.fill()
  for(let d=-1;d<=1;d+=2){
    line(c,'#bc4539',9,0,32,d*47,8);line(c,'#ff965d',2.5,0,36,d*48,12)
  }
  bar(c,teal,-21,-18,18,36);oval(c,gold,-16,-18,1.5)
  bar(c,oak,15,-13,35,30);bar(c,'#ecad6b',15,-13,29,25)
  c.save();c.globalAlpha*=s.light;bar(c,'#fff6ac',15,-13,29,25);c.restore()
  bar(c,oak,15,-13,2.8,27);bar(c,oak,15,-13,31,2.8)
  bar(c,cream,15,-29,38,3)
  // Hinged negative. The two etched roof slopes meet along the central seam.
  for(let d=-1;d<=1;d+=2){
    c.save();c.translate(d*56,0);c.scale(-d*cos(s.door),1)
    bar(c,teal,28,0,55,96)
    if(s.door<PI/2){
      bar(c,'#213955',28,0,48,87);bar(c,gold,52,0,2,91)
      line(c,'#9de1d5',4,9,5,56,31);line(c,'#9de1d5',3,17,7,17,-29)
      line(c,'#9de1d5',3,17,-29,56,-29)
      bar(c,gold,38,-7,14,19);bar(c,teal,38,-7,2,20);bar(c,teal,38,-7,15,2)
    }else for(let j=-1;j<=1;j++)bar(c,'#338e83',28,27*j,41,3.6)
    c.restore()
    for(let j=-1;j<=1;j+=2)bar(c,gold,d*56,j*29,6,12)
  }
}
export function draw(c,side,state){
  exposure(pose,state)
  c.scale(1,-1);c.lineCap=c.lineJoin='round'
  if(side<0)clock(c,pose);else film(c,pose)
}
