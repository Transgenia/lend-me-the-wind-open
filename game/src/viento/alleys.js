// A different craft at the player's feet on every globe. Ink on a continuous
// longitude keeps every motif where it was when the player walks round again.
import {T,seeded,tau,cos,sin,PI} from './craft.js'
import {firedClay} from '../oficios/light.js'
import {R} from './roam.js'
const hues=[
 ['#a54f42','#e79353','#fec477','#dfa262','#1c757a','#fcdf9b'],
 ['#532f49','#834550','#ae5a51','#ce8460','#df9649','#ffdb92'],
 ['#143b4b','#23767c','#238f8b','#4caca0','#c7bf78','#a0ebd4'],
 ['#443146','#8d5247','#b67059','#99554e','#d8aa5e','#ffdda2'],
 null,
 ['#291e43','#47385c','#624364','#77495f','#bf7543','#ffcc72'],
 null,
 ['#0c233e','#134362','#206083','#2f7389','#a2d6d3','#ffe8ac'],
 ['#682f39','#913f38','#bf5840','#dd754e','#fa9c4e','#ffe09e']
]
export function streetMaterial(i,compact){
 const canvas=document.createElement('canvas')
 canvas.width=compact?1536:2304;canvas.height=canvas.width/2
 const c=canvas.getContext('2d',{alpha:false}),rnd=seeded(1674+i*53)
 const w=2304,h=1152,unit=w/(tau*R)
 c.scale(canvas.width/w,canvas.height/h)
 const palette=hues[i]
 const [base,middle,sun,high,metal,light]=palette
 c.fillStyle=base;c.fillRect(0,0,w,h)
 function stroke(col,size,pts,fill=false){
   c.beginPath();c.moveTo(pts[0],pts[1])
   for(let k=2;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1])
   c.strokeStyle=col;c.lineWidth=size
   if(fill){c.closePath();c.fillStyle=col;c.fill()}else c.stroke()
 }
 function circle(x,y,r,color,width){
   c.beginPath();c.arc(x,y,r,0,tau)
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
   else{c.fillStyle=color;c.fill()}
 }
 for(let row=-23;row<=23;row++){
   const cols=i===7?96:i===8?116:i===1?96:112
   const width=w/cols
   for(let col=-1;col<=cols;col++){
     const u=(col+.5*(row%2))/cols,x=w*u,y=h/2+row*(i===7?18:16)
     const road=Math.abs(y-h/2+17*cos(u*tau*5))<53||Math.abs(sin(u*12*PI))<.236
     const tone=road?(rnd()<.54?high:sun):(rnd()<.42?middle:sun)
     c.save();c.translate(x,y)
     c.globalAlpha=(.78+.188*rnd())*(road?1:.817)
     if(i===0){
        stroke(tone,0,[-11,0,0,-15,11,0,0,15],true)
        stroke('#ffce9269',1.05,[-9,0,0,-13,9,0])
        if(!road&&row%3===0&&col%3===1)stroke(metal,0,[-9,0,0,12,0,-12],true)
     }else if(i===2){
        const points=[]
        for(let k=0;k<6;k++)points.push(11.12*cos(k*PI/3+PI*.5),10.29*sin(k*PI/3+PI*.5))
        stroke(tone,0,points,true)
        stroke('#bbf2d079',1.28,[-8,-4,0,-9,8,-4])
        if(row%4===0&&col%3===1)circle(0,0,3.7,base,1.4)
     }else if(i===8){
        c.fillStyle=tone
        c.beginPath();c.moveTo(-width*.49,-11);c.lineTo(width*.49,-11)
        c.lineTo(width*.44,3);c.quadraticCurveTo(0,15,-width*.44,3);c.closePath();c.fill()
        c.strokeStyle='#ffaf6a85';c.lineWidth=1.42;c.stroke()
        stroke('#732d3848',1.4,[2,-9,0,6])
     }else{
        c.beginPath();c.roundRect(-width*.482,-7.49,width*.954,i===7?16.7:15.08,i===1?5:1.62)
        c.fillStyle=tone;c.fill()
        stroke(i===7?'#71d6eb9d':'#ffd8a54d',1.1,[-width*.41,5,-width*.41,-6,width*.39,-6])
        if(i===7&&rnd()<.174)stroke('#c7faf977',1.5,[-5,6,3,-4,6,-4])
        if(i===3&&row%4===1&&col%2===0)stroke(metal,0,[0,-6,5,0,0,6,-5,0],true)
        if(i===5&&rnd()<.087)circle(0,0,1.75,light)
     }
     c.restore()
   }
 }
 // Inlaid lanes at the threshold of the workshops.
 for(let j=0;j<2;j++){
    const points=[]
    for(let n=0;n<=196;n++){
       const u=n/196,offset=sin(u*tau*5)*.27
       points.push(w*u,h/2+unit*((j?-1:1)*(i===8?1.12:1.34)+offset))
    }
    stroke(base,11,points);stroke(metal,6,points);stroke(light,1.96,points)
 }
 for(let j=0;j<=12;j++){
    const x=j*w/12,y=h*.5+Math.sin(PI*j/2)*19
    c.save();c.translate(x,y)
    circle(0,0,54,base)
    circle(0,0,51,metal,2.1)
    circle(0,0,44,sun)
    circle(0,0,42,light,1.6)
    if(i===3||i===1){
       for(let k=0;k<24;k++){c.rotate(tau/24);stroke(creamColour(k),1.7,[0,-37,0,k%2?-33:-30])}
       if(i===3)stroke(base,3.9,[0,-27,0,0,-17,9])
       else for(let k=0;k<3;k++)circle(0,0,10+k*8,metal,2.45)
    }else if(i===0||i===7){
       for(let k=0;k<4;k++){
          stroke(k%2?metal:high,0,[0,-39,18,-12,0,0,-18,-12],true)
          stroke(light,1,[0,0,0,-39]);c.rotate(PI*.5)
       }
    }else if(i===8){
       for(let k=0;k<4;k++){
         stroke(light,0,[1,-5,4,-36,14,-29,10,-7],true);c.rotate(PI*.5)
       }
    }else{
       for(let k=0;k<8;k++){
          stroke(k%2?high:light,0,[0,-36,-5,-19,0,-7,5,-19],true);c.rotate(PI*.25)
       }
    }
    circle(0,0,4.1,light);c.restore()
 }
 function creamColour(k){return k%2?base:light}
 for(let j=0;j<8400;j++){
   const x=rnd()*w,y=238+rnd()*680
   c.fillStyle=j%3?'#fbe7ba26':'#170c341a'
   c.fillRect(x,y,1+rnd()*3.4,.62+rnd())
 }
 const fade=c.createLinearGradient(0,120,0,h-120)
 for(const [f,col] of [[0,base],[.31,base+'15'],[.62,base+'00'],[1,base]])fade.addColorStop(f,col)
 c.fillStyle=fade;c.fillRect(0,0,w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping
 map.anisotropy=compact?2:4;map.name='Tepic · Street '+i
 const mat=new T.MeshStandardMaterial({map,roughness:i===7?.33:.863,metalness:i===7?.21:.018,side:T.DoubleSide})
 let released=false
 mat.addEventListener('dispose',()=>{released=true;map.dispose()})
 if(i===8||i===0||i===3)firedClay().then(image=>{
   if(!image||released)return
   c.save()
   c.globalCompositeOperation='soft-light';c.globalAlpha=.55
   for(let u=0;u<8;u++)for(let v=0;v<4;v++)c.drawImage(image,u*w/8,v*h/4,w/8,h/4)
   c.restore()
   map.needsUpdate=true
 })
 return mat
}
