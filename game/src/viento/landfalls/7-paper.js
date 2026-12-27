const PI=Math.PI,tau=PI*2
const ink='#302339',stone='#76565b',cut='#513f4d',limestone='#c79c78',brass='#d9ac72',teal='#187c83',glass='#66d4d1',deep='#285669',warm='#ffca70',cream='#f6e6bd'

function line(c,color,width,x,y,a,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}
function poly(c,color,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=color;c.fill()}
function octagon(c,x,y,r,color,stroke,width=1){
  c.beginPath();for(let j=0;j<8;j++){const a=PI/8+j*PI/4,px=x+r*Math.cos(a),py=y+r*Math.sin(a);if(!j)c.moveTo(px,py);else c.lineTo(px,py)}
  c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function suspended(c,x,y,w,h,index,t,k,q,still){
  const sway=still?0:Math.sin(t*.58+index*.83)*2.2*(1-k*.5)
  line(c,cut,2,x,y-28,x+sway,y-h*.54)
  line(c,brass,1,x,y-27,x+sway,y-h*.55)
  c.save();c.translate(x+sway,y);c.rotate((still?0:Math.sin(t*.64+index)*.035)*(1-q*.3))
  c.fillStyle=cut;c.fillRect(-w*.58,-h*.56,w*1.16,h*1.12)
  c.fillStyle=limestone;c.fillRect(-w*.5,-h*.5,w,h)
  c.fillStyle=index%2?'#459fa4':'#58c4c4';c.fillRect(-w*.36,-h*.36,w*.72,h*.72)
  c.fillStyle='#9de7d8';c.globalAlpha=.27+.24*k+.52*q;c.beginPath();c.moveTo(-w*.28,h*.26);c.lineTo(-w*.17,-h*.25);c.lineTo(w*.03,-h*.13);c.lineTo(w*.23,h*.27);c.closePath();c.fill();c.globalAlpha=1
  line(c,cream,Math.max(1,w*.045),-w*.37,0,w*.37,0)
  line(c,brass,Math.max(1,w*.045),0,-h*.36,0,h*.36)
  c.restore()
}
function mirror(c,t,k,q,still){
  const time=still?0:t,turn=.025*Math.sin(time*.61)*k-.63*q
  // Quarry jambs and an uneven arch keep the round glass in a human scale.
  poly(c,cut,-95,0,-91,-150,-67,-176,-50,-171,-55,-14,-34,0)
  poly(c,limestone,-82,-12,-78,-142,-64,-160,-61,-18,-51,-9)
  poly(c,stone,49,-8,48,-165,68,-178,91,-151,95,0)
  poly(c,limestone,67,-13,65,-145,76,-157,83,-136,84,-11)
  poly(c,stone,-70,-158,-68,-174,-47,-196,-22,-210,8,-216,34,-202,59,-177,64,-159)
  for(let j=0;j<7;j++){
    const x=-55+j*18,y=-177-Math.sqrt(Math.max(0,1-((x+1)/62)**2))*32
    poly(c,j%3?limestone:brass,x-9,y-8,x+8,y-7,x+10,y+7,x-8,y+8)
  }
  poly(c,teal,-85,-1,-52,-1,-46,0,-84,0)
  // The swivel mirror carries a quiet blue sky until the final warm flash.
  c.save();c.translate(-2,-122);c.rotate(turn)
  octagon(c,0,0,61,cut,brass,5)
  octagon(c,0,0,54,glass,'#d6bd91',2)
  c.save();c.beginPath();for(let j=0;j<8;j++){const a=PI/8+j*PI/4,x=54*Math.cos(a),y=54*Math.sin(a);if(!j)c.moveTo(x,y);else c.lineTo(x,y)}c.closePath();c.clip()
  poly(c,'#4fa8ae',-60,22,-18,-39,3,-17,23,25,60,12,60,70,-60,70)
  poly(c,'#247284',-60,-33,-23,-56,4,-31,40,-51,60,-34,60,-60,-60,-60)
  poly(c,'#b2e1cc',-55,31,-29,-8,-7,5,12,-18,40,31)
  line(c,'#e6ffffa8',3,-39,23,37,-26)
  for(let j=0;j<4;j++)line(c,'#d5fff082',1,-32+j*19,-51,-29+j*18,-34)
  c.restore()
  c.strokeStyle='#f2d8a6';c.lineWidth=2.1
  for(let j=0;j<8;j++){const a=PI/8+j*PI/4;line(c,brass,1.4,57*Math.cos(a),57*Math.sin(a),64*Math.cos(a),64*Math.sin(a))}
  // Last light travels into the mirror and stays as a small warm diamond.
  if(q>0){
    const f=Math.min(1,q/.72),x=-39+39*f,y=-16+16*f
    c.globalAlpha=.3+.7*f
    line(c,'#ffe4a6',2,-46,-23,x-6,y-3,x+6,y+3)
    poly(c,warm,x,y-10*f,x+7*f,y,x,y+10*f,x-7*f,y)
    if(q>.66){c.globalAlpha=.48;c.beginPath();c.arc(0,0,30+q*12,0,tau);c.strokeStyle='#ffd277';c.lineWidth=1.6;c.stroke()}
  }
  c.restore()
  // A suspended pair of turquoise panes hangs beside the mirror, never in front of it.
  suspended(c,-91,-182,18,38,0,t,k,q,still)
  suspended(c,93,-151,15,32,1,t,k,q,still)
  line(c,brass,2,-103,-206,-72,-213,-46,-208)
  line(c,brass,2,48,-202,78,-194,105,-181)
}
function lattice(c,t,k,q,still){
  const time=still?0:t
  // A tall carved celosía answers in steps, unlike the single turning mirror.
  poly(c,cut,-93,0,-88,-185,-70,-210,-53,-191,-56,-10,-35,0)
  poly(c,limestone,-81,-10,-77,-181,-68,-191,-64,-17,-49,-9)
  poly(c,stone,55,-7,53,-193,72,-210,90,-184,94,0)
  poly(c,limestone,72,-12,70,-181,80,-195,83,-14)
  poly(c,cut,-76,-184,-70,-209,-43,-221,45,-221,73,-205,78,-184)
  for(const x of [-66,-42,-18,6,30,54])line(c,brass,4,x,-191,x*.87,-210)
  poly(c,'#315c68',-61,-177,61,-177,54,-34,-53,-34)
  const shutters=4,tw=25,base=-40
  for(let j=0;j<shutters;j++){
    const x=(j-(shutters-1)/2)*(tw+4),phase=j/(shutters-1),open=Math.max(0,Math.min(1,.09+.29*k+.62*q*(.64+.36*phase)))
    const yaw=(.07*Math.sin(time*.56+j*.92))*(1-q*.3)+open*.96
    c.save();c.translate(x,base);c.rotate(yaw)
    c.fillStyle=j%2?'#3ca0a0':'#59c5bd';c.fillRect(-tw*.45,-65,tw*.9,65)
    c.strokeStyle='#c6dfb7';c.lineWidth=2;c.strokeRect(-tw*.45,-65,tw*.9,65)
    line(c,'#2d6b70',2,-tw*.38,-50,tw*.38,-50)
    line(c,'#b3e9d7',2,-tw*.34,-34,tw*.34,-34)
    c.fillStyle='#f3d6a3';c.fillRect(-tw*.4,-10,tw*.8,4)
    c.restore()
  }
  // Stone mullions over the glazed leaves; the openings read clearly at approach.
  for(let j=0;j<=shutters;j++){const x=-58+j*29;line(c,limestone,3,x,-177,x*.92,-35)}
  line(c,brass,5,-62,-174,62,-174);line(c,limestone,5,-53,-25,55,-25)
  // The last light opens the shutters toward the lighthouse and throws three warm bars.
  const beam=.12+.88*q
  c.globalAlpha=beam
  for(let j=0;j<3;j++){
    const y=-146+j*17
    line(c,j%2?'#ffe5a5':'#9df2e4',2.5,-58,y,-99+j*4,y+2)
  }
  c.globalAlpha=1
  if(q>.12){
    const x=-61-29*Math.min(1,q),y=-141
    poly(c,warm,x,y-8*q,x+7*q,y,x,y+8*q,x-7*q,y)
  }
  // Lintel-hung ceramic windows sway as the leaves open and answer the beam.
  for(const [x,y,w,h,j] of [[-101,-196,15,28,0],[100,-178,18,34,1],[72,-190,13,23,2]]){
    const a=still?0:Math.sin(time*.52+j*.91)*2*(1-q*.25)
    line(c,brass,1.7,x,y-22,x+a,y-h*.5)
    c.save();c.translate(x+a,y);c.rotate(a*.005)
    c.fillStyle=cut;c.fillRect(-w*.6,-h*.58,w*1.2,h*1.16)
    c.fillStyle=limestone;c.fillRect(-w*.48,-h*.46,w*.96,h*.92)
    c.fillStyle=j%2?'#48adb0':'#69d7cf';c.fillRect(-w*.33,-h*.33,w*.66,h*.66)
    line(c,cream,1.2,-w*.33,0,w*.33,0);line(c,brass,1.1,0,-h*.33,0,h*.33)
    c.restore()
  }
}

export function draw(c,side,{t,k,q,still}){
  c.save();c.lineJoin='round';c.lineCap='round'
  if(side<0)mirror(c,t,k,q,still)
  else lattice(c,t,k,q,still)
  c.restore()
}
