const PI=Math.PI,tau=PI*2,cos=Math.cos,sin=Math.sin
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function line(c,color,w,x,y,a,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()}
function poly(c,color,p){c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=color;c.fill()}
function oval(c,color,x,y,rx,ry=rx){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill()}
function balcony(c,{t,k,q,still}){
  const time=still?0:t,arrival=.5+.5*smooth(k),gust=still?0:sin(time*2.1)*.5+sin(time*3.3+.4)*.24,catching=smooth(q,.56,.99)
  // Limewashed neighbour wall and a deep clay roof lip.
  poly(c,'#87545a',[-112,0,-105,-163,-89,-183,94,-183,111,-160,112,0])
  poly(c,'#be775d',[-102,-8,-98,-152,-82,-168,78,-168,99,-148,103,-8])
  poly(c,'#944f4d',[-111,-159,-90,-184,91,-184,111,-158])
  poly(c,'#d99263',[-98,-161,-87,-177,82,-177,98,-159])
  line(c,'#f2c186',3,-103,-160,101,-160)
  for(const x of [-73,73]){
    poly(c,'#65464c',[x-15,-89,x-13,-145,x,-157,x+14,-144,x+15,-89])
    poly(c,'#72aaa6',[x-10,-95,x-9,-140,x,-149,x+10,-139,x+10,-95])
    line(c,'#f2d198',1.5,x,-143,x,-96);line(c,'#f2d198',1.5,x-9,-119,x+10,-119)
  }
  // Iron curls and a broad balcony ledge give the laundry a believable home.
  poly(c,'#66454a',[-112,-48,112,-48,112,-33,-112,-33])
  poly(c,'#c78c63',[-112,-47,112,-47,112,-39,-112,-39])
  line(c,'#f3d39f',2,-107,-69,107,-69)
  for(let x=-100;x<=100;x+=20){
    line(c,'#765158',1.5,x,-68,x,-38)
    if(x%40===20){c.beginPath();c.arc(x,-55,5,PI,0);c.strokeStyle='#e4bc89';c.lineWidth=1.3;c.stroke()}
  }
  // Window glow warms the shaded face at dusk without a drawn light fixture.
  const warm=c.createRadialGradient(0,-118,2,0,-118,34)
  warm.addColorStop(0,'rgba(255,199,112,'+(.19+.18*arrival)+')');warm.addColorStop(1,'rgba(255,199,112,0)')
  c.fillStyle=warm;c.fillRect(-36,-154,72,72)
  // Two small flower boxes sit on the balcony ends, below the path of the cloth.
  for(const side of [-1,1]){
    const x=side*79
    poly(c,'#7b4a49',[x-17,-41,x+17,-41,x+14,-27,x-14,-27])
    poly(c,'#c27c52',[x-18,-42,x+18,-42,x+17,-36,x-17,-36])
    for(let j=0;j<5;j++){
      const px=x+(j-2)*6,yy=-47-(j%2)*5
      line(c,'#456c57',1.6,px,-40,px,yy)
      oval(c,j%3?'#9b72a7':'#d68e91',px,yy,3.2,3)
      oval(c,'#f1c27e',px,yy,1.1,1.1)
    }
  }
  // A single linen sheet is the quiet protagonist of the left shore.
  line(c,'#573f4b',2,-96,-188,96,-188)
  for(const x of [-96,96]){
    line(c,'#67464b',2,x,-188,x,-205);oval(c,'#d6aa78',x,-205,3,3)
  }
  const x=-21,y=-185,w=85,h=62,flutter=still?0:gust*Math.sin(PI*q),u=catching
  const bottom=y+h-u*h*.78,dx=flutter*10+u*17
  poly(c,'#efe0bf',[x,y,x+w,y,x+w+dx*.15,bottom+4,x+w*.58+dx*.55,bottom+sin(time*2)*flutter,x+dx,bottom-2,x-4,y+5])
  poly(c,'#d2bc93',[x+4,y+7,x+w-4,y+7,x+w-5+dx*.2,bottom-4,x+4+dx*.26,bottom-5])
  line(c,'#957059',1.5,x+3,y+7,x+w-4,y+7)
  for(let j=0;j<5;j++)oval(c,'#9e5d52',x+8+j*15,y+2,1.5,1.5)
  const pinX=x+w+dx*.18,pinY=bottom-4
  if(q>.45){
    line(c,'#774a48',2,pinX,pinY,pinX+8,pinY-17)
    oval(c,'#f5c77e',pinX+8,pinY-17,3.2,3.2)
  }
  for(let j=0;j<3;j++)line(c,j%2?'#f4d8aa':'#d8c7a7',1.4,x+12+j*17,bottom+5,x+25+j*17+dx*.16,bottom+5+flutter*2)
}
function windmill(c,{t,k,q,still}){
  const time=still?0:t,arrival=.5+.5*smooth(k),target=-PI/4,spin=time*.64+.2*sin(time*.31),angle=spin+shortest(spin,target)*smooth(q)
  // The tower tapers into a limestone foot; dark grout and glazed tile break up the silhouette.
  poly(c,'#65454b',[-80,0,-73,-37,-55,-49,-55,-147,-66,-156,-63,-172,-45,-179,43,-179,63,-168,65,-152,53,-144,55,-47,73,-37,81,0])
  poly(c,'#927061',[-70,-5,-65,-39,-49,-53,-49,-143,-57,-151,-55,-165,-39,-171,37,-171,55,-163,56,-151,45,-142,47,-52,64,-38,70,-6])
  poly(c,'#b45c43',[-68,-168,-53,-189,-30,-201,31,-201,54,-189,69,-168,58,-160,45,-177,-40,-177,-55,-160])
  for(let j=-4;j<=4;j++){
    const x=j*13,y=-188-Math.max(0,1-Math.abs(j)/5)*11
    line(c,j%2?'#e28c52':'#dc9d63',2,x,y,x+11,y+9)
    line(c,'#7b4748',1,x+11,y+9,x+19,y+9)
  }
  poly(c,'#60434b',[-61,-7,61,-7,73,0,-73,0])
  poly(c,'#d49a65',[-47,-38,-43,-151,-30,-158,30,-158,44,-148,48,-38])
  poly(c,'#70454a',[-28,-35,-26,-105,26,-105,28,-35])
  poly(c,'#3f7f81',[-21,-39,-20,-96,20,-96,21,-39])
  line(c,'#d9bb8a',1.8,0,-95,0,-40);line(c,'#d9bb8a',1.8,-19,-67,19,-67)
  for(let j=0;j<3;j++){
    const x=-30+j*30
    line(c,'#f3d49c',1.5,x,-152,x,-111);line(c,'#66444a',2,x-5,-131,x+5,-131)
  }
  // Rotor sails pivot around one stone boss, then settle toward the caught sheet.
  c.save();c.translate(0,-171);c.rotate(angle)
  for(let j=0;j<4;j++){
    c.save();c.rotate(j*PI/2)
    line(c,'#563f49',5,0,0,0,-70)
    poly(c,j%2?'#efd6a5':'#d68153',[-11,-11,11,-11,11,-68,3,-80,-11,-68])
    poly(c,'#f5dfb3',[-6,-18,7,-18,7,-61,-6,-61])
    line(c,'#875250',1.5,-11,-11,11,-11)
    c.restore()
  }
  oval(c,'#68444b',0,0,10,10);oval(c,'#e7ba79',0,0,5,5)
  c.restore()
  // A small oven window is the destination the ticket wakes.
  const oven=c.createRadialGradient(0,-76,1,0,-76,30)
  oven.addColorStop(0,'rgba(255,203,114,'+(.22+.55*(k+q)*.5)+')');oven.addColorStop(1,'rgba(255,203,114,0)')
  c.fillStyle=oven;c.fillRect(-35,-110,70,68)
  poly(c,'#67444a',[-17,-54,17,-54,17,-98,0,-108,-17,-98])
  poly(c,'#ffc76e',[-12,-60,12,-60,12,-95,0,-102,-12,-95])
  for(let j=0;j<3;j++)line(c,'#fff0be',1.5,-7+j*7,-86,-5+j*7,-72)
  if(q>.72){
    const y=-74,signal=10+10*smooth(q,.72,1)
    line(c,'#ffdda0',2,-signal,y,-5,y)
    oval(c,'#fff1bd',-5,y,3,3)
  }
}

export function draw(c,side,{t,k,q,still}){
  c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=.48+.52*smooth(k)
  if(side<0)balcony(c,{t,k,q,still})
  else windmill(c,{t,k,q,still})
  c.restore()
}
