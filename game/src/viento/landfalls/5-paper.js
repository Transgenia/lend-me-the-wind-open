const {PI,cos,sin}=Math
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)

// One shared beat. The flint rolls, then the cover flicks open. The petals
// wait for the little sun, even when the glass has cleared the stem.
export function kindle(s,{t,k,q,still,petal=0}){
  s.petal=petal
  const time=still?0:t,beat=still?Number(q>0):q
  const reach=ease((beat-.373)/.459)
  s.rise=.438*ease(beat/.396)
  s.lid=.707*ease((beat-.18)/.399)
  s.lean=.088+.668*reach+(still?0:.036*sin(time*1.52)+.019*k)
  s.length=.558+.615*reach
  s.x=-.076+s.length*sin(s.lean);s.y=.485+s.length*cos(s.lean)
  s.open=ease((beat-.56)/.426)
  s.roll=.17+.22*k*(still?0:1)-5.39*ease(beat/.683)
  s.cap=1.696*ease((beat-.103)/.373)
  s.fire=ease((beat-.309)/.445)
  s.glow=s.fire*(.945+.055*sin(time*1.63))
}

const brass='#f0ad54',amber='#dd8039',bronze='#a85332',edge='#613040'
const navy='#20334c',blue='#216078',jade='#2b9b83',cream='#ffedb3',glass='#b8f6ec'
const pose={}
function oval(c,col,x,y,w,h=w){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
function line(c,col,w,x,y,a,b){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function aura(c,x,y,r,opacity){
  if(opacity<=0)return
  c.save();c.globalAlpha*=opacity
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffcb4');g.addColorStop(.5,'#ff9e3b6e');g.addColorStop(1,'#ff683000')
  oval(c,g,x,y,r);c.restore()
}
function leaf(c,x,y,a,h,w,col,fold){
  c.save();c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,h*.36,-w,h*.87,0,h)
  c.bezierCurveTo(w,h*.87,w,h*.36,0,0);c.fillStyle=col;c.fill()
  c.beginPath();c.moveTo(0,0);c.lineTo(0,h)
  c.bezierCurveTo(w,h*.87,w,h*.36,0,0);c.fillStyle=fold;c.fill();c.restore()
}
function flower(c,s){
  // A hanging seed vessel with a brass lip. No plinth beneath it.
  c.fillStyle=blue;c.beginPath();c.moveTo(-54,43)
  c.quadraticCurveTo(-46,12,0,3);c.quadraticCurveTo(46,12,54,43);c.fill()
  for(let d=-1;d<=1;d+=2){
    c.strokeStyle=jade;c.lineWidth=3;c.beginPath();c.moveTo(d*31,41)
    c.quadraticCurveTo(d*27,19,0,5);c.stroke()
  }
  oval(c,brass,0,6,8,5);oval(c,navy,0,44,55,9)
  c.save();c.translate(-7.6,48.5);c.rotate(-s.lean)
  const h=s.length*100
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-23,h*.37,7,h*.61,0,h)
  c.strokeStyle='#5abe88';c.lineWidth=4.9;c.stroke()
  leaf(c,-8,.277*h,.977,30,10,blue,jade)
  leaf(c,-6,.421*h,-.984,33,12,jade,'#88cf74')
  c.restore()
  c.save();c.translate(100*s.x,100*s.y);c.rotate(-.173+s.petal)
  aura(c,0,0,46,s.open*.34)
  for(let i=0;i<3;i++){
    const count=[6,5,3][i],size=[34,24.8,15.4][i]*(.415+.585*s.open)
    for(let j=0;j<count;j++){
      c.save();c.rotate(j*PI*2/count+i*.61+.38*(1-s.open))
      c.beginPath();c.moveTo(-.02*size,0)
      c.bezierCurveTo(-size*.69,.33*size,-size*.64,size*.96,-.15*size,size)
      c.bezierCurveTo(.34*size,size*1.09,.71*size,.53*size,0,0)
      c.fillStyle=['#d53046','#e93a4c','#c51f43'][i];c.fill()
      c.strokeStyle=i?'#ff9a80':'#ff725d';c.lineWidth=1.9;c.stroke()
      c.restore()
    }
  }
  c.beginPath()
  for(let j=0;j<=32;j++){
    const q=j/32,d=(2+7*q)*(.6+.4*s.open),a=4*PI*q
    c.lineTo(d*cos(a),d*sin(a))
  }
  c.strokeStyle='#ffb383';c.lineWidth=2.1;c.stroke();c.restore()
  line(c,brass,6,-49,47,-49,51+s.rise*100)
  c.save();c.translate(-49,51+s.rise*100);c.rotate(s.lid);c.translate(49,0)
  c.beginPath();c.moveTo(-49,0);c.lineTo(-45,56)
  c.bezierCurveTo(-45,81,-23,98,0,98)
  c.bezierCurveTo(23,98,45,81,45,56);c.lineTo(49,0)
  c.fillStyle='#7bdfef2a';c.fill();c.strokeStyle=glass;c.lineWidth=2.2;c.stroke()
  c.beginPath();c.moveTo(-36,54);c.quadraticCurveTo(-37,79,-18,86)
  c.strokeStyle=cream;c.lineWidth=4.6;c.stroke()
  line(c,'#b9ffeb',2.3,39,21,37,56)
  oval(c,bronze,0,99,11,4.6);oval(c,brass,0,107,8.4,7)
  oval(c,cream,-2.8,109,2.8)
  c.beginPath();c.ellipse(0,0,49,5,0,0,2*PI);c.strokeStyle=brass;c.lineWidth=3.4;c.stroke()
  oval(c,bronze,-49,0,6);oval(c,cream,-49,0,3)
  c.restore()
  line(c,bronze,7,-53,43,53,43);line(c,brass,3,-54,46,54,46)
  oval(c,bronze,-49,51,7);oval(c,cream,-49,51,3.8)
}
function igniter(c,s){
  // An oil flask, the wick, the striker and a thumbwheel with a short crank.
  oval(c,bronze,1,35,61,32);oval(c,blue,1,38,60,26)
  oval(c,brass,1,61,44,7);oval(c,brass,1,10,27,5)
  for(let j=-2;j<=2;j++){
    c.beginPath();c.moveTo(12*j,12);c.quadraticCurveTo(31*j,33,19*j,60)
    c.strokeStyle=j%2?amber:brass;c.lineWidth=3.5;c.stroke()
  }
  line(c,bronze,22,-4,63,-31,96);line(c,brass,6,-8,64,-34,96)
  line(c,amber,7,4,60,49,81);line(c,bronze,9,1,116,55,82)
  line(c,edge,9,-32,108,-32,132)
  const rise=s.fire,y=128+25*rise
  if(rise>.001){
    aura(c,-32,y,60,s.glow*.75)
    const g=c.createLinearGradient(0,y-34*rise,0,y+34*rise)
    g.addColorStop(0,'#ef4f40');g.addColorStop(.42,'#ff9e3a');g.addColorStop(1,'#fff9c7')
    oval(c,g,-32,y,34*rise)
    line(c,'#fee798',1.9,-32-25*rise,y-9*rise,-32-3*rise,y-9*rise)
    line(c,'#ffe195',1.8,-32+7*rise,y-15*rise,-32+25*rise,y-15*rise)
  }
  c.fillStyle=bronze;c.beginPath();c.moveTo(-72,124);c.lineTo(-56,95)
  c.lineTo(-9,95);c.lineTo(8,124);c.closePath();c.fill()
  line(c,brass,6,-71,125,7,125);line(c,amber,5,-55,98,-10,98)
  for(let j=-2;j<=2;j++)line(c,edge,3,-32+10*j,104,-32+12*j,116)
  c.save();c.translate(7,123);c.rotate(-s.cap)
  oval(c,bronze,-39,9,40,25);oval(c,amber,-39,13,35,18)
  line(c,brass,5,-78,6,0,6);line(c,cream,2,-56,23,-36,27)
  oval(c,blue,-39,34,13,4);c.restore()
  oval(c,bronze,7,123,8);oval(c,brass,7,123,4)
  c.save();c.translate(53,82);c.rotate(s.roll)
  oval(c,edge,0,0,34);oval(c,amber,0,0,31);oval(c,navy,0,0,25)
  for(let j=0;j<18;j++){
    line(c,brass,3,0,29,0,34)
    if(j%6===0)line(c,brass,6,0,0,-8,24)
    c.rotate(PI/9)
  }
  oval(c,brass,0,0,9);oval(c,bronze,0,0,5)
  line(c,amber,7,0,0,27,2);oval(c,blue,26,2,7.6);oval(c,cream,25,3,3.1)
  c.restore()
}
function watch(c,s){
  line(c,jade,9,0,7,0,81)
  for(let i=0;i<3;i++)oval(c,brass,0,21+i*15,10-i,3.4)
  oval(c,blue,0,0,17);oval(c,brass,0,0,8.4)
  c.save();c.translate(0,99.2+4.3*s.fire)
  oval(c,bronze,0,0,72);oval(c,brass,0,0,67.5);oval(c,navy,0,0,62);oval(c,blue,0,0,47)
  for(let i=0;i<12;i++){
    c.save();c.rotate(i*PI/6)
    line(c,i%3?cream:brass,3,0,i%3?52:48,0,58)
    c.restore()
  }
  for(const [k,angle] of [-PI*(1-(1-s.fire)/6),-2*PI*s.fire].entries()){
    c.save();c.rotate(angle);line(c,k?cream:brass,k?3.8:6,0,-6,0,k?45:34);c.restore()
  }
  oval(c,brass,0,0,6);c.restore()
}
export function draw(c,side,state,rose=false){
  kindle(pose,state)
  c.scale(1,-1);c.lineCap=c.lineJoin='round'
  if(side<0)(rose?flower:watch)(c,pose);else igniter(c,pose)
}
