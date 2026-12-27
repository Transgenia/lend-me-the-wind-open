import {breadCue,sillCue} from './home-cues.js'

const {sin,cos,PI}=Math
const cream='#fff0c7',ink='#3b202e'
function brushes(c){
  const oval=(color,x,y,w,h=w,a=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=color;c.fill()
  }
  const line=(color,w,x,y,...pts)=>{
    c.beginPath();c.moveTo(x,y)
    for(let k=0;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1])
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  return {oval,line,box}
}
export function paperBaker(c,r,t){
  const {oval,line,box}=brushes(c),pose=breadCue(r,t)
  const blue='#156379',skin='#c47646'
  c.save()
  for(const sign of [-1,1]){
    line('#39304a',11,sign*8,-2,sign*7,-36)
    oval(ink,sign*8-2,-3,9,4.6)
  }
  const arm=pose.hand*(1.5+.26*sin(pose.t*6.8))-.71
  const x=-12-24*cos(arm),y=-53-24*sin(arm)
  line(blue,9,-12,-53,x,y);oval(skin,x,y,5)
  c.save();c.translate(x-1,y);c.rotate(-.18+.41*sin(t*5.1)*pose.hand)
  box(cream,-12,0,14,21);box(blue,-12,14,14,3);c.restore()
  oval(blue,0,-44,18,23);box(cream,-14,-55,23,30)
  line('#deba82',1.5,-12,-32,6,-32)
  line(blue,10,13,-50,20,-38,14,-35)
  oval(skin,13,-35,5);box('#85441f',1,-41,34,4)
  for(let j=0;j<3;j++){
    oval('#eca94e',6+j*12,-45,6,5);line(cream,1,4+j*12,-48,7+j*12,-46)
  }
  c.save();c.translate(-3+pose.face*5,-71+32*pose.nod);c.rotate(-pose.nod-.1)
  oval(ink,0,-2,16,17);oval(skin,-3,1,16,16)
  oval(skin,13,0,4,5)
  for(const sign of [-1,1]){
    oval(ink,-5+sign*6,-1,1.8,cos(pose.t*2.11)>.984?.45:2.45)
    oval(ink,-5+sign*4,7,5.9,2.3,sign*.2)
    oval('#ce563a',-5+10*sign,4,2.3,1.5)
  }
  oval('#ef9958',-6,3,3.7,3)
  box(cream,-16,-24,31,15)
  for(const j of [-1,0,1])oval(cream,j*11,-23+3*Math.abs(j),10,10)
  line('#dfb473',2,-15,-13,14,-13)
  c.restore();c.restore()
}

export function paperNeighbour(c,r,t,i,x){
  const {oval,line,box}=brushes(c),cue=sillCue(r,t,i,x)
  const skin=['#dc8650','#ac5a39','#df9463'][i]
  const shirt=['#108e97','#d83e68','#216692'][i]
  const hair=[ink,'#301c29','#ffe7c6'][i],scarf=['#ee3859','#ffc84b','#47c7ad'][i]
  const side=x<0?1:-1,now=cue.t+i*3.7
  c.save();c.scale(side,1);c.translate(0,2*(1-cue.lean))
  box('#552f3a',-19,-37,38,38)
  box(cue.lit?'#ffba6c':'#81515c',-16,-34,32,31)
  oval(shirt,0,-9,9,11);oval(scarf,-1,-15,8,3)
  line(shirt,4,-6,-12,-9,-5);oval(skin,-9,-4,2.8)
  const a=.28+(1+.2*sin(now*8))*cue.wave
  line(shirt,4,6,-13,7+9*cos(a),-13-12*sin(a))
  oval(skin,7+9*cos(a),-13-12*sin(a),2.7)
  c.save();c.translate(0,-21+.6*cos(now*2));c.rotate(.05*sin(now)+.1*cue.wave)
  oval(hair,0,-1,8.7,8.7);oval(skin,1,1,7.4,7.1)
  for(const j of [-1,1])oval(ink,2+j*3,0,1,cos(now*1.89)>.984?.35:1.33)
  line(ink,.8,.4,4,2,4.8,4,4)
  oval(hair,-2,-5,6,3,-.24)
  if(i===0){
    oval(hair,-5,-8,4);oval(scarf,-6,-4,2.4);oval(cream,-6,-4,.93)
  }else if(i===1){
    oval(scarf,-1,-6,9,4);oval(shirt,0,-5,8.8,1.65)
  }else for(let k=-2;k<=2;k++)oval(hair,k*3,-6+.54*k*k,2.55)
  c.restore()
  box('#f0bd79',-22,-2,44,4);line('#663437',1.6,-20,-7,20,-7)
  for(let k=-2;k<=2;k++)line('#663437',1,k*9,-7,k*9,1)
  for(const sign of [-1,1]){
    oval('#4c8053',16*sign,-4,4.4,2.4)
    oval(scarf,16*sign,-7,1.8)
  }
  c.restore()
}
