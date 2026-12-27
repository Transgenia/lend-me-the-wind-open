// Lía uses one little vocabulary of marks. The book, the paper bridge and the
// folded page between the last two windows all keep the player's order.
import {stamp} from '../first-gust.js'
const {PI,cos,sin}=Math
const ink='#313249',gold='#f7ad39',white='#fff2ce',sea='#197376',red='#b9443a',cedar='#774140'
function pens(c){
 const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(color,x,y,r,h=r,a=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,a,0,2*PI);c.fill()}
 const path=(col,a,w=0)=>{
   c.beginPath()
   for(let k=0;k<a.length;k+=2)c[k?'lineTo':'moveTo'](a[k],a[k+1])
   if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
   else{c.closePath();c.fillStyle=col;c.fill()}
 }
 const line=(col,w,...a)=>path(col,a,w)
 return {box,dot,line,path}
}

export function mark(c,id,x,y,size,first=1,t=0){
 c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round';c.lineJoin='round'
 const {box,dot,line,path}=pens(c)
 switch(id){
   case 'moons':
    for(let j=0;j<5;j++){
       const px=(j-2)*9,py=-12+3*Math.cos(j*1.24+t*.75)
       dot(ink,px,py,3.34);dot(gold,px,py,2.53)
       dot(sea,px,13+Math.sin(j+t),3.7,1.25)
    }
    path(sea,[-17,1,17,1,9,9,-9,9])
    path(red,[1,-8,10,0,1,0])
    path(gold,[-1,-5,-11,0,-1,0])
    line(ink,1.55,-1,-9,-1,4)
    break
   case 8:
    stamp(c,first||1,0,3,.995,ink,red);break
   case 0:
    line(ink,1.4,0,9,6,12,13,11,18,15)
    c.rotate(-.24+.048*sin(t*2))
    path('#2182ba',[0,-20,-16,-6,0,12,16,-6])
    path('#53b2cc',[0,-20,0,-6,16,-6]);path(gold,[0,-6,-16,-6,0,12])
    line(ink,1,0,-20,0,12);line(ink,1,-15,-6,15,-6)
    for(const k of [-1,1])path(red,[13,11,13+4*k,8,13+3*k,15])
    break
   case 1:
    c.rotate(.078*sin(t*2))
    line(ink,3.1,0,-12,0,-17);dot(ink,0,5,3)
    path('#ce6736',[-13,3,-9,-3,-7,-11,-4,-14,3,-14,8,-10,11,-1,14,4,-13,4])
    line('#ffe7a0',2,-5,-4,-3,-10);line(ink,2,-12,4,13,4)
    dot(sea,-5,14,2.5);dot(sea,5,14,2.5);break
   case 2:
    dot(sea,0,-2,15)
    dot(white,0,-2,12)
    line(ink,1.6,0,-12,0,-2);line(red,2,0,-2,0,6);dot(ink,0,-2,1.7)
    for(let i=0;i<2;i++)line(sea,1.67,-17,13+i*4,-6,12+i*4,4,14+i*4,16,12+i*4)
    break
   case 3:
    line(cedar,3,-13,15,-13,-16,13,-16,13,15)
    for(const k of [-1,1]){
       const a=k>0?3:0,x=k*5
       dot(ink,x,-5+a,3.58)
       path(k<0?sea:red,[x-3,-1+a,x+3,-1+a,x+4,9,x-4,9])
       line(ink,2,x-1,9,x-1,14);line(ink,2,x+2,9,x+2,14)
       line(red,1.22,k*9,-10+a,k*17,-10+a)
    }
    break
   case 4:
    line(cedar,3,0,17,-1,-3,6,-11);line(cedar,2,-1,1,-9,-8)
    for(let k=0;k<25;k++){
       const a=k*2.41,r=3+12*k/25
       dot(['#7951a1','#b666b5','#d19bde','#a74a9a'][k%4],r*cos(a),-7+r*.68*sin(a),4.84,4.02,a)
    }
    for(let k=0;k<4;k++)dot('#ad53a8',8+3*k,1+sin(t+k)*4+k*3,2.1,1.11,.66)
    break
   case 5:
    line(ink,2.76,-10,16,-10,-17,8,-17,8,-14)
    path(red,[1,-9,8,-15,15,-9]);box(gold,3,-9,10,11);dot(white,8,-4,2.5)
    line(cedar,2,1,16,2,8,13,8,14,16);line(cedar,3,0,8,15,8)
    break
   case 7:case 'end':
    if(id==='end'){
       box('#c76c4e',-20,-7,40,23)
       path(red,[-24,-6,-16,-17,13,-17,24,-6])
    }
    for(const d of [-1,1]){
       box(sea,d*10-8,-7,16,20)
       box('#ffdf85',d*10-6,-6,12,16)
       if(id===7){
          c.save();c.translate(d*10,6);c.rotate(d*(.32+.17*sin(3*t+d)))
          line(cedar,2.2,0,3,0,-6)
          for(let j=-1;j<=1;j++)line(cedar,1.6,0,-3,j*2.7,-6+(j===0?-1:0))
          c.restore()
       }else dot(cedar,d*10,4,3.7)
    }
    if(id===7)for(const x of [-13,0,13])dot('#c96c3a',x,-13,2.5)
    break
   case 6:
    c.rotate(-.67);box('#ffb143',-4,-17,8,30);box('#af5240',-4,-17,8,6)
    line(white,1.31,-1,-9,-1,10);path('#b5804b',[-4,13,4,13,0,20]);dot(ink,0,19,1.51);break
   case 'bridge':
    c.beginPath();c.arc(0,14,15,PI,2*PI);c.lineWidth=4;c.strokeStyle=sea;c.stroke()
    line(red,2.64,1,-20,5,-7,11,-13);line(red,2.64,-3,-11,5,-7)
    line(ink,1,-19,18,-5,16,4,18,17,16);break
   case 'fan':
    for(let k=-4;k<=4;k++){
       const a=k*.285
       path(k%2?red:gold,[0,10,24*sin(a-.15),10-24*cos(a-.15),24*sin(a+.15),10-24*cos(a+.15)])
       line(cedar,.73,0,10,24*sin(a),10-24*cos(a))
    }
    dot(ink,0,11,2.6);break
   default:
    path(red,[-21,0,0,5,21,0,10,13,-10,13])
    path(gold,[-21,0,0,5,-10,13])
    path(white,[-12,3,0,-16,12,3]);path(sea,[0,-16,12,3,0,3])
    line(ink,1.62,-20,16,-12,15,0,17,13,15,19,16)
 }
 c.restore()
}

export function keepsakeRow(c,route,first,x,y,w){
 if(!route.length)return
 const gap=w/Math.max(route.length-1,1)
 c.save();c.strokeStyle='#87433480';c.lineWidth=1.31
 c.setLineDash([2,5]);c.beginPath()
 route.forEach((id,k)=>c[k?'lineTo':'moveTo'](x+gap*k,y+6*sin(k*1.83)))
 c.stroke();c.restore()
 for(const [k,id] of route.entries())mark(c,id,x+gap*k,y+6*sin(k*1.83),.842,first)
}

export function paintPage(c,page,first,t){
 c.setTransform(2,0,0,2,0,0)
 const {box,dot,line,path}=pens(c)
 const sky=c.createLinearGradient(0,0,0,218)
 const colors=page.id===7||page.id==='end'?['#143359','#426b87','#faa67b']:['#27204e','#8e5176','#ffbe6a']
 colors.forEach((col,k)=>sky.addColorStop(k*.5,col))
 box(sky,0,0,600,228)
 for(let j=0;j<67;j++)dot(white,(j*158.19)%600,(j*97.31)%143,.68+.38*sin(t+j))
 dot('#ffd389',471,78,35);dot(colors[1],486,67,32)
 for(let l=0;l<3;l++){
    const pts=[-4,234]
    for(let k=-1;k<52;k++){
      const x=k*12
      pts.push(x,147+l*27-47*Math.exp(-.00044*(x-87-l*69)**2)+13*cos(1.52*l+x*.039))
    }
    path(['#703d59','#543553','#302845'][l],[...pts,621,232])
 }
 for(let k=0;k<52;k++){
    const x=(k*56.36)%600,y=186+13*sin(k*2.2)+12*cos(x*.043)
    dot('#ffcc7e',x,y,.76+.89*k%1)
 }
 const rise=2.28*sin(t*1.21)
 c.save();c.translate(300,109+rise);c.rotate(-.044)
 path('#e4a964',[-76,-67,-9,-61,76,-69,78,68,-6,74,-78,63])
 path('#fff1ca',[-76,-67,0,-62,76,-69,72,64,0,70,-76,60])
 line('#d4996380',1.3,0,-61,0,70)
 c.rotate(.044);mark(c,page.id,0,0,2.63,first,t)
 c.restore()
 for(let k=0;k<3;k++){
   const trail=[]
   for(let j=0;j<=28;j++)trail.push(18+j*7,97+6*k+11*sin(j*.31+t))
   line('#fdce8f73',1.23,...trail)
 }
}
