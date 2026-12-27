// Transparent paper-cut mountain horizon shared by both story editions.
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const palette=[
  ['#313451','#494166','#70506f','#f2a16f'],
  ['#263c5b','#3a4c70','#694c72','#e79586'],
  ['#174556','#236675','#487783','#a0d7c3'],
  ['#372b51','#4f3b61','#75516d','#efa078'],
  ['#44365d','#5c4671','#856184','#f2a5b6'],
  ['#49304f','#684057','#8d5867','#f59665']
]
function polygon(c,color,pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=color;c.fill()
}
function stroke(c,color,width,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()
}
function ellipse(c,color,x,y,rx,ry,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fillStyle=color;c.fill()
}
function star(c,x,y,r,color){
  c.beginPath()
  for(let j=0;j<8;j++){
    const a=-PI/2+j*PI/4,rr=j%2?r*.2:r
    if(!j)c.moveTo(x+cos(a)*rr,y+sin(a)*rr);else c.lineTo(x+cos(a)*rr,y+sin(a)*rr)
  }
  c.closePath();c.fillStyle=color;c.fill()
}
function hash(n){const v=sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}

function houseOnRidge(c,x,base,s,large=false){
  c.save();c.translate(x,base);c.scale(s/100,s/100)
  ellipse(c,'#241d3447',0,3,58,8)
  polygon(c,large?'#d99a60':'#c98159',[-42,-57,39,-57,42,0,-40,0])
  polygon(c,'#ae5149',[-52,-58,-10,-91,51,-63,44,-54,-8,-80,-42,-54])
  stroke(c,'#703b44',2.5,-52,-58,-10,-89,51,-63)
  for(let j=0;j<6;j++)stroke(c,j%2?'#ef9b50':'#cb6542',1.5,-43+j*15,-64,-8+j*13,-87)
  // Porch and warm interior light are anchored directly to the house wall.
  polygon(c,'#714047',[-18,0,-18,-33,2,-45,22,-33,22,0])
  polygon(c,'#e8ae68',[-13,-3,-13,-30,2,-39,17,-30,17,-3])
  const lamp=c.createRadialGradient(3,-21,1,3,-21,28)
  lamp.addColorStop(0,'#fff4bce0');lamp.addColorStop(1,'#ffd26b00')
  c.fillStyle=lamp;c.fillRect(-28,-52,62,54)
  for(const xx of [-32,33]){
    polygon(c,'#355761',[xx-6,-42,xx+6,-42,xx+6,-23,xx-6,-23])
    stroke(c,'#e7b675',1.3,xx,-43,xx,-21)
  }
  polygon(c,'#b8634c',[-25,1,26,1,31,7,-31,7])
  if(large){
    polygon(c,'#75505b',[-49,-60,-35,-60,-34,-67,-47,-67])
    ellipse(c,'#f5bd7a',-40,-69,5,2)
  }
  c.restore()
}
function jacarandaOnRidge(c,x,base,s,t){
  c.save();c.translate(x,base);c.scale(s/100,s/100)
  ellipse(c,'#241d3445',0,3,45,6)
  stroke(c,'#533947',7,0,2,0,-31,1,-64)
  stroke(c,'#533947',4,0,-39,-18,-53,-24,-69)
  stroke(c,'#533947',4,1,-44,18,-59,23,-71)
  for(let j=0;j<11;j++){
    const a=j*2.4+t*.012,px=cos(a)*27,py=-69+sin(a)*15-(j%3)*2
    ellipse(c,j%3?'#9871ba':'#ae7bc5',px,py,18,11,a*.13)
    ellipse(c,j%2?'#cf91d6':'#e2a2d7',px+2,py-4,12,7,a*.13)
    ellipse(c,'#f4c8de',px+6,py-6,2.5,1.8)
  }
  for(let j=0;j<3;j++)ellipse(c,'#efb4d9',-20+j*20,8+sin(t+j)*1.2,1.8,2.7,t+j)
  c.restore()
}
// A single coordinate convention throughout the game: y is the far waterline.
// Give the hills the same proportions on a tall phone and a wide monitor.
function paintTepic(c,w,h,y,shift,t,showHome){
  const d=Math.min(h,w*.91),peak=.169-.022*shift
  const at=(k,v)=>{
    const a=v+.029*shift*(.38+k*.28)
    if(k===0){
      const slope=Math.max(0,Math.abs(v-peak)-.015)
      const cone=.067*Math.exp(-Math.pow(slope/.091,1.46))
      const hills=.021*sin(a*7.9+2.12)+.013*cos(a*19.52)+.004*sin(77*a)
      return y-d*(.117+Math.max(cone,hills)+.002*sin(117*a))
    }
    if(k===1)return y-d*(.085+.017*sin(a*8+1.2)+.014*sin(a*19.6+1)+.005*sin(a*51))
    if(k===2)return y-d*(.054+.016*sin(a*6.33+2.42)+.009*cos(a*30)+.004*sin(a*71))
    return y-d*(.018+.006*cos(a*20)+.009*sin(a*13.51+2.43))
  }
  const shades=[['#965973','#dc8274'],['#74506e','#a86d7e'],['#514160','#755373'],['#262943','#453652']]
  for(let k=0;k<4;k++){
    const grad=c.createLinearGradient(0,y-d*(.18-.043*k),0,y)
    grad.addColorStop(0,shades[k][0]);grad.addColorStop(1,shades[k][1])
    c.beginPath();c.moveTo(-2,y+1)
    for(let j=-1;j<=151;j++)c.lineTo(w*j/150,at(k,j/150))
    c.lineTo(w+2,y+1);c.closePath();c.fillStyle=grad;c.fill()
    if(k===0){
      const top=at(0,peak)
      for(let j=0;j<7;j++){
        const travel=(t*.046+j*.143)%1,rr=d*(.0045+.017*travel)
        ellipse(c,'rgba(255,210,169,'+(.35*(1-travel))+')',peak*w+travel*d*.065,top-d*.079*travel,rr*1.74,rr,-.38)
      }
      for(const side of [-1,1])for(let n=0;n<5;n++){
        const offset=w*side*.004*n
        stroke(c,side===1?'#77445866':'#ffb26c88',1.2,peak*w+offset,top+3,peak*w+offset*2+d*side*.024,top+d*.034,peak*w+offset*2.4+d*.09*side,top+d*.063)
      }
    }
    if(k===1||k===2)for(let j=0;j<74;j++){
      const v=hash(j+41*k)
      const base=at(k,v)+(.012+hash(j+55)*.037)*d
      const x=v*w
      ellipse(c,j%4?'#ffbc738c':'#ffdc98d5',x,base,.7+hash(2*j)*.72,.6+hash(j)*.45)
      if(j%6===0)stroke(c,'#ffad805e',.87,x,base,x+d*.028,base+.7)
    }
  }
  if(showHome){
    const x=.775-.053*shift,b=y-.012*d,size=Math.min(w*.075,d*.064,48)
    ellipse(c,'#362e4c',w*x,b,size*2.17,d*.016)
    jacarandaOnRidge(c,w*x-size*.78,b-size*.05,size*1.16,t)
    houseOnRidge(c,w*x,b,size,true)
    houseOnRidge(c,w*x+.75*size,b,size*.61)
    for(let j=0;j<5;j++)ellipse(c,'#ffce7f',w*x+size*(1.27-.68*j),b+.035*size,1.3,.85)
  }
}
function miniPlanet(c,id,x,y,r,t){
  const p=palette[id%palette.length],w=r*2,h=r*1.08
  c.save();c.translate(x,y)
  // soft orbital halo and the oval world, with a hand-cut underside
  c.beginPath();c.ellipse(0,0,r*1.56,r*.43,-.1,0,TAU);c.strokeStyle='#ffe7b886';c.lineWidth=1.4;c.stroke()
  ellipse(c,'#261e384c',0,r*.58,r*1.03,r*.25)
  c.beginPath();c.ellipse(0,0,r,r*.59,0,0,TAU);c.fillStyle=p[1];c.fill()
  c.save();c.beginPath();c.ellipse(0,0,r,r*.59,0,0,TAU);c.clip()
  polygon(c,p[2],[-r,-r*.08,-r*.68,-r*.3,-r*.34,-r*.11,0,-r*.33,r*.42,-r*.12,r*.72,-r*.3,r,-r*.15,r,r*.59,-r,r*.59])
  // striped streets and tiny amber windows
  for(let j=-2;j<=2;j++){
    const xx=j*r*.29
    stroke(c,id===2?'#8ee3d2':'#e5b274',Math.max(1,r*.018),xx,-r*.04,xx+j*r*.045,r*.43)
  }
  for(let j=0;j<5;j++){
    const xx=(j-2)*r*.28,yy=r*(.02+hash(id*29+j)*.16)
    if(id===0||id===3||id===5){
      polygon(c,j%2?'#d4784d':'#e0a568',[xx-r*.12,yy,xx+r*.12,yy,xx+r*.105,yy-r*.2,xx-r*.11,yy-r*.2])
      polygon(c,'#c85e44',[xx-r*.15,yy-r*.19,xx,yy-r*.32,xx+r*.16,yy-r*.18])
      ellipse(c,'#ffe5a8',xx,yy-r*.08,Math.max(1,r*.026),Math.max(1,r*.025))
    }
  }
  if(id===0){
    polygon(c,'#ed7847',[-r*.15,-r*.14,r*.14,-r*.14,0,-r*.54]);stroke(c,'#fff0c4',1.2,0,-r*.52,0,r*.04)
  }else if(id===1){
    for(let j=-1;j<=1;j++){
      const xx=j*r*.34
      ellipse(c,'#edaa55',xx,-r*.18,r*.095,r*.14)
      stroke(c,'#71414b',1.1,xx-r*.12,-r*.04,xx+r*.12,-r*.04)
    }
  }else if(id===2){
    for(let j=-1;j<=1;j++){
      c.beginPath();c.ellipse(j*r*.43,r*.14,r*.29,r*.15,0,0,TAU);c.strokeStyle='#8be0d2';c.lineWidth=Math.max(1,r*.035);c.stroke()
      ellipse(c,'#62d2c2',j*r*.43,r*.13,r*.22,r*.07)
    }
  }else if(id===3){
    ellipse(c,'#c95749',0,-r*.22,r*.18,r*.18);ellipse(c,'#f1d7a2',0,-r*.22,r*.13,r*.13)
    stroke(c,'#68434b',Math.max(1,r*.018),0,-r*.22,0,-r*.32);stroke(c,'#68434b',Math.max(1,r*.018),0,-r*.22,r*.09,-r*.16)
  }else if(id===4){
    stroke(c,'#70434a',Math.max(1,r*.04),0,r*.07,0,-r*.41)
    for(let j=0;j<9;j++){
      const a=j*2.4,xx=cos(a)*r*.35,yy=-r*.28+sin(a)*r*.19
      ellipse(c,j%2?'#e19be0':'#a77cca',xx,yy,r*.14,r*.075,a)
    }
    ellipse(c,'#ffd993',0,-r*.28,r*.07,r*.05)
  }else{
    ellipse(c,'#ffd885',0,-r*.23,r*.24,r*.24)
    ellipse(c,'#7b4b5f',r*.11,-r*.27,r*.22,r*.24)
    for(let j=0;j<4;j++)ellipse(c,'#ffe8ad',-r*.38+j*r*.24,r*.07,r*.025,r*.025)
  }
  c.restore()
  // folded underside in a darker cut-paper layer
  polygon(c,p[0],[-r*.91,r*.05,-r*.55,r*.38,0,r*.48,r*.58,r*.34,r*.92,r*.03,r*.78,r*.56,-r*.72,r*.57])
  stroke(c,'#e3a266',Math.max(1,r*.025),-r*.72,r*.37,-r*.38,r*.45,0,r*.49,r*.42,r*.42,r*.73,r*.33)
  for(let j=0;j<6;j++)ellipse(c,j%2?'#ffd27c':'#6ccab2',-r*.61+j*r*.245,r*.57+Math.sin(t*.7+j)*r*.012,Math.max(1,r*.024),Math.max(1,r*.02))
  c.restore()
}

/** Draw a transparent, layered Tepic mountain horizon and optional small worlds. */
export function tepicPaper(c,w,h,t,opts={}){
  const waterline=clamp(opts.horizon??.47)*h,shift=clamp(opts.shift??0,-1,1)
  const planets=opts.planets===undefined?[0,1,2,3,4]:opts.planets
  c.save()
  if(opts.extend){
    const valley=c.createLinearGradient(0,waterline,0,h)
    valley.addColorStop(0,'#382f50');valley.addColorStop(1,'#191f38')
    c.fillStyle=valley;c.fillRect(0,waterline,w,h-waterline)
  }
  paintTepic(c,w,h,waterline,shift,t,opts.house!==false)
  const arc=w<h?[[.09,.065],[.29,.041],[.5,.08],[.7,.049],[.881,.089]]:[[.426,.097],[.514,.151],[.588,.081],[.834,.137],[.94,.092]]
  if(Array.isArray(planets))for(const [j,id] of planets.entries()){
    const [x,y]=arc[j%5]
    miniPlanet(c,id,w*(x+shift*.033),h*(y+.007*sin(t*.47+id)),Math.min(w*.037,h*.049),t)
  }
  c.restore()
}
