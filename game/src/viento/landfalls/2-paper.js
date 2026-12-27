// The sluice fills the first bucket before its weight starts the wheel.
const {sin,cos,PI,min,max}=Math,step=PI/5
const ink='#382b41',wood='#773e35',sienna='#b75c39',honey='#f5ac53',cream='#ffe5a6'
const deep='#133c54',lagoon='#147880',jade='#2bb6a4',foam='#ceffec'
const stones=['#bf6e47','#de935f','#eeb378','#cc7952','#edab6c']
const unit=x=>min(1,max(0,x))
const ease=x=>{const a=unit(x);return a*a*(3-2*a)}
export const lift=(t,k,q)=>.038+.045*k+.008*sin(t*1.23)+.758*ease(q/.68)
export const charge=q=>ease((q-.15)/.27)
export function spin(t,k,q){
  const u=unit((q-.36)/.64)
  return .026*sin(t*.86)+.024*k-2.51*u*u*(1.55-.55*u)
}
export function filling(angle,q){
  const a=(angle+2*PI)%(2*PI)
  return ease((q-.29)/.2)*ease((a-.31)/.29)*(1-ease((a-1.69)/.67))
}
function box(c,color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function circle(c,color,x,y,r,w){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function line(c,color,w,x,y,a,b){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b)
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function wedge(c,color,a,b,r,s){
  c.beginPath();c.moveTo(r*cos(a),-r*sin(a));c.lineTo(s*cos(a),-s*sin(a))
  c.lineTo(s*cos(b),-s*sin(b));c.lineTo(r*cos(b),-r*sin(b))
  c.closePath();c.fillStyle=color;c.fill()
}
function sluice(c,t,k,q){
  const h=100*lift(t,k,q)
  box(c,deep,-68,-106,136,106)
  // A broad sheet, striped and folded like a piece of silk.
  box(c,lagoon,-65,-h,130,h)
  for(let j=0;j<13;j++){
    const x=-61+j*10,a=(t*.68+j*.383)%1
    line(c,j%3===0?'#54dcca':jade,7,x,-max(4,h),x+3*sin(j*3+t),-4)
    line(c,j%2?foam:'#7ff1dd',2.5,x,-max(1.3,h*(1-a*a)),x+2,-max(1.3,h*(.82-a*a)))
  }
  for(let j=0;j<9;j++){
    const x=-59+14.7*j
    c.fillStyle=j%2?foam:'#86efdc'
    const y=(2.7+.8*sin(t*3+j))*(.35+.75*q)
    c.beginPath();c.ellipse(x,-y,9,y,0,0,2*PI);c.fill()
  }
  c.save();c.translate(0,-h)
  for(let j=0;j<5;j++){
    box(c,wood,-66,-18-j*16,132,17)
    box(c,j%2?'#a84d37':'#ba6340',-66,-17-j*16,132,13)
    line(c,'#dd8151',1.5,-61,-16-j*16,55,-16-j*16)
  }
  for(let j=-1;j<=1;j+=2){
    box(c,ink,j*52-4,-83,8,80)
    line(c,honey,4,j*52,-83,j*52,-6)
    for(let n=0;n<3;n++)circle(c,cream,j*52,-14-n*29,2.5)
    line(c,wood,8,0,-13,j*48,-62)
    line(c,honey,2,0,-15,j*48,-64)
  }
  box(c,ink,-67,-9,134,9);box(c,honey,-67,-9,134,4);c.restore()
  for(let d=-1;d<=1;d+=2){
    const x=d*83
    box(c,wood,x-18,-104,36,104)
    for(let j=0;j<5;j++){
      box(c,stones[(j+(d>0?2:0))%5],x-17,-22-j*19,34,18)
      box(c,'#f5bd86',x-17,-22-j*19,31,3)
      box(c,'#a4533d',x+10,-18-j*19,7,14)
    }
    box(c,sienna,x-23,-17,46,17);box(c,cream,x-23,-18,46,5)
    box(c,wood,x-22,-112,44,18);box(c,honey,x-21,-112,42,6)
  }
  // Fanlight of fired tiles under alternating blocks of sandstone.
  c.save();c.translate(0,-105)
  for(let j=0;j<13;j++){
    const a=j*PI/13,b=(j+1)*PI/13,r=j===6?105:96+1.7*sin(3*j)
    wedge(c,deep,a,b,0,99)
    wedge(c,stones[(j*3+2)%5],a+.006,b-.006,68,r)
    wedge(c,j===6?cream:'#f8c482',a+.007,b-.007,r-5,r)
    wedge(c,j===6?honey:lagoon,a+.008,b-.008,61,67)
    if(j%2===0)wedge(c,j===6?cream:jade,a+.034,b-.034,17,54)
  }
  c.restore()
  box(c,wood,-89,-114,178,18);box(c,sienna,-89,-111,178,11)
  line(c,honey,3,-84,-106+4*sin(h*.106),84,-106+4*sin(h*.106))
  for(let d=-1;d<=1;d+=2){
    const x=d*81
    circle(c,wood,x,-105,11);circle(c,honey,x,-105,8)
    line(c,ink,3,x-6*cos(h*.106),-105-6*sin(h*.106),x+6*cos(h*.106),-105+6*sin(h*.106))
  }
}
function wheel(c,t,k,q){
  const angle=spin(t,k,q),f=charge(q)
  // Back timber and little raised flume. The outlet faces the upper buckets.
  for(let j=0;j<7;j++){
    box(c,stones[(j+3)%5],86,-30-j*30,26,30)
    box(c,'#975039',86,-30-j*30,26,3)
  }
  line(c,wood,9,99,-169,59,-211)
  box(c,wood,44,-225,71,12);box(c,honey,43,-226,72,5)
  box(c,lagoon,40,-219,31,8);box(c,cream,39,-212,31,4)
  line(c,wood,13,-10,-99,-68,-7);line(c,wood,13,-10,-99,43,-7)
  c.save();c.translate(-10,-100);c.rotate(-angle)
  circle(c,wood,0,0,76,15);circle(c,honey,0,0,69,3)
  for(let j=0;j<10;j++){
    const wet=filling(j*step-angle,q)
    line(c,wood,7,0,-8,0,-75);line(c,'#cc7540',2,-1,-11,-1,-71)
    c.save();c.translate(0,-84.5);c.rotate(-.39)
    c.beginPath();c.moveTo(-13,-8);c.lineTo(13,-8);c.lineTo(8,10);c.lineTo(-8,10)
    c.closePath();c.fillStyle=j%2?lagoon:'#29669c';c.fill()
    box(c,cream,-13,-10,26,4);box(c,jade,-9,3,18,3)
    box(c,deep,-10,-11,20,2)
    if(wet>0){
      c.globalAlpha*=wet
      box(c,foam,-10,-11,20,4);line(c,'#72eeec',3,-6,-8,-5,-1)
    }
    c.restore();circle(c,cream,0,-74,2.8)
    c.rotate(step)
  }
  c.restore()
  if(f>.001){
    const h=f*38
    c.beginPath();c.moveTo(46,-208);c.quadraticCurveTo(39,-208,39,-208+h)
    c.lineWidth=4+6*f;c.strokeStyle=jade;c.stroke()
    line(c,foam,3,44,-208+h*((.87*t)%1)*.65,40,-208+h*.88)
  }
  line(c,wood,12,-10,-100,14,-6);line(c,honey,3,-8,-100,16,-5)
  circle(c,ink,-10,-100,19);circle(c,honey,-10,-100,16)
  circle(c,lagoon,-10,-100,11);circle(c,cream,-10,-100,6)
}
export function draw(c,side,{t,k,q,still}){
  c.lineCap='round';c.lineJoin='round'
  if(side<0)sluice(c,still?0:t,k,q)
  else wheel(c,still?0:t,k,q)
}
