// Echo Plaza comes out into the wind. The large bell calls first.
// The strike times are fractions of the eased landfall, shared with the helm.
const {PI,cos,sin,abs}=Math
export const solo=[{x:0,y:1.376,r:.73,s:1.035,hit:.12}]
export const choir=[
  {x:-.662,y:1.094,r:.331,s:.455,hit:.41},
  {x:0,y:1.57,r:.331,s:.548,hit:.55},
  {x:.662,y:1.19,r:.331,s:.446,hit:.68}
]
export const glass=['#47cbb3','#348590','#ffb056','#ed6b61','#ffe499','#ce5581','#8256a1','#60d9d7','#ef9e48']
export const tissue=['#ce4a56','#ffaf35','#219c92','#f17978','#fcda82','#27778a','#ce4a56']
export function impulse(b,q){
  const u=(q-b.hit)/(b.s>.8?.54:.35)+.196
  return u<=0||u>=1?0:sin(2.17*PI*u)*(1-u)
}
export function tilt(b,t,k,q,still){
  if(still)return 0
  return (.025+.018*k)*sin(t*1.73+b.x*2.12)+.014*cos(.69*t+b.hit*5)
    +(b.s>.8?-.38:.2)*impulse(b,q)
}
export const flash=(hit,q,still)=>still?0:Math.max(0,1-abs(q-hit)/.131)**2
const cream='#ffdfa0',ink='#633942',copper='#b95734'
function line(c,x,y,u,v,color,w){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function kite(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y+h);c.lineTo(x+w,y)
  c.lineTo(x,y-h);c.closePath();c.fill()
}
function arch(c,b,k,q,still){
  const {x,y,r,hit}=b,n=r>.4?9:5,rr=r-.045
  c.save();c.translate(x,y)
  c.save();c.globalAlpha*=Math.min(1,.64+.11*k+.21*q+.24*flash(hit,q,still))
  for(let j=0;j<n;j++){
    const a=j*PI/n,z=(j+1)*PI/n
    c.beginPath();c.moveTo(0,0);c.lineTo(rr*cos(a),rr*sin(a));c.lineTo(rr*cos(z),rr*sin(z))
    c.closePath();c.fillStyle=glass[(j+(r>.4?0:2))%9];c.fill()
    c.lineWidth=.013;c.strokeStyle=ink;c.stroke()
  }
  c.restore()
  c.beginPath();c.arc(0,0,r,0,PI);c.strokeStyle=ink;c.lineWidth=r>.4?.172:.118;c.stroke()
  c.strokeStyle=cream;c.lineWidth=r>.4?.127:.081;c.stroke()
  for(let j=0;j<=n;j++){
    const a=PI*j/n
    line(c,(r-.047)*cos(a),(r-.047)*sin(a),(r+.046)*cos(a),(r+.046)*sin(a),'#b67f51',.014)
  }
  line(c,-r,0,r,0,ink,.078);line(c,-r,.023,r,.023,'#eda04a',.022)
  kite(c,0,r,.076,.089,'#dda34c')
  c.restore()
}
function bell(c,b,t,k,q,still){
  const pulse=flash(b.hit,q,still),a=tilt(b,t,k,q,still)
  c.save();c.translate(b.x,b.y-.037);c.rotate(a);c.scale(b.s,b.s)
  c.save();c.translate(0,-.31);c.rotate(-a*1.51)
  line(c,0,0,0,-.515,ink,.041);kite(c,0,-.52,.079,.103,'#b86631');c.restore()
  c.fillStyle=copper;c.strokeStyle=ink;c.lineWidth=.024
  c.beginPath();c.moveTo(-.047,0);c.lineTo(.047,0);c.lineTo(.078,-.121)
  c.bezierCurveTo(.363,-.174,.164,-.481,.409,-.681)
  c.lineTo(.414,-.747);c.quadraticCurveTo(0,-.799,-.414,-.747)
  c.lineTo(-.409,-.681);c.bezierCurveTo(-.164,-.481,-.363,-.174,-.078,-.121)
  c.closePath();c.fill();c.stroke()
  c.fillStyle='#e98537';c.beginPath();c.moveTo(-.31,-.652);c.lineTo(.213,-.641)
  c.lineTo(.058,-.155);c.lineTo(-.139,-.164);c.lineTo(-.218,-.276);c.closePath();c.fill()
  line(c,-.147,-.214,-.223,-.501,cream,.035)
  line(c,-.24,-.281,.24,-.281,'#ffbc52',.036)
  line(c,-.385,-.68,.385,-.68,'#ffc163',.041)
  kite(c,.021,-.457,.074,.109,ink);kite(c,.021,-.457,.042,.069,'#75d4c1')
  c.fillStyle='#fc9a35';c.beginPath();c.ellipse(0,-.748,.401,.042,0,0,2*PI);c.fill()
  c.globalAlpha*=Math.min(1,.22+.25*q+.8*pulse)
  line(c,-.371,-.72,.371,-.72,'#fff6b6',.072)
  c.restore()
}
function paper(c,span,t,k,q,still,phase){
  const n=span>.8?9:7
  c.strokeStyle=ink;c.lineWidth=.016
  c.beginPath();c.moveTo(-span,.491);c.quadraticCurveTo(0,.231,span,.491);c.stroke()
  for(let j=0;j<n;j++){
    const u=(j+.5)/n,x=span*(2*u-1),y=.491-.52*u*(1-u)
    c.save();c.translate(x,y);c.rotate(.186*(2*u-1))
    const flutter=still?0:.062*sin(2.51*t-j)+.19*flash(phase,q,false)
    c.scale(span*1.62/n,.185*(1+flutter))
    c.beginPath();c.moveTo(-.5,0);c.lineTo(.5,0);c.lineTo(.5,-1);c.lineTo(.2,-.86)
    c.lineTo(0,-1.12);c.lineTo(-.2,-.86);c.lineTo(-.5,-1);c.closePath()
    c.moveTo(0,-.18);c.lineTo(-.21,-.44);c.lineTo(0,-.73);c.lineTo(.21,-.44);c.closePath()
    c.fillStyle=tissue[j%7];c.fill('evenodd');c.restore()
  }
}
export function draw(c,side,{t,k,q,still}){
  const left=side<0,row=left?solo:choir,span=left?.73:.993
  c.save();c.scale(100,-100);c.lineJoin='round';c.lineCap='round'
  for(let i=0;i<=row.length;i++){
    const x=span*(2*i/row.length-1)
    const y=Math.max(row[Math.max(0,i-1)].y,row[Math.min(i,row.length-1)].y)
    line(c,x,.426,x,y,ink,.137);line(c,x,.426,x,y,cream,.093)
    line(c,x-.019,.506,x-.019,y-.05,'#e7a665',.025)
    line(c,x-.073,.49,x+.073,.49,'#b26337',.094)
    kite(c,x,.319,.086,.13,'#166e70');kite(c,x,.313,.042,.073,'#64d3c3')
    if(!i||i===row.length)kite(c,x,.145,.036,.083,'#ffba49')
  }
  for(const b of row)arch(c,b,k,q,still)
  if(left)kite(c,0,2.156,.071,.098,'#39afa1')
  else{
    line(c,-.24,1.99,.24,1.99,copper,.061)
    kite(c,0,2.093,.164,.132,'#157472')
    kite(c,0,2.093,.094,.083,'#ffe486')
  }
  paper(c,span,t,k,q,still,left?.12:.55)
  for(const b of row)bell(c,b,t,k,q,still)
  c.restore()
}
