// The last cut is a miniature stage. One wall and two pools of light.
import {paintTabby} from './tabby-paper.js'
import {keepsakeRow} from './ink.js'
import {stamp,gifts} from '../first-gust.js'
export function twoWindows(c,t,secret,first,mask,route=[],touch=null,tabby=false){
 const tau=Math.PI*2,sin=Math.sin,cos=Math.cos
 function box(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function dot(col,x,y,a,b=a,rot=0){
   c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);c.fillStyle=col;c.fill()
 }
 function path(col,pts,lw=0){
    c.beginPath();c.moveTo(pts[0],pts[1])
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    if(lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
 }
 const line=(col,width,...pts)=>path(col,pts,width)
 function glow(x,y,r,col){
   const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffc36700')
   box(g,x-r,y-r,2*r,2*r)
 }
 const ink='#291f38',clay='#bb5743',cream='#ffefbe',copper='#ee9a5e',wine='#503044'
 const sky=c.createLinearGradient(0,0,0,430)
 sky.addColorStop(0,'#081938');sky.addColorStop(.6,'#665780');sky.addColorStop(.88,'#e78176');sky.addColorStop(1,'#fad08a')
 c.save()
 c.beginPath();c.moveTo(7,52);c.bezierCurveTo(128,-2,291,22,423,14);c.quadraticCurveTo(589,0,608,68)
 c.lineTo(605,366);c.quadraticCurveTo(597,424,499,413)
 c.lineTo(54,410);c.quadraticCurveTo(9,407,7,369);c.closePath();c.clip()
 box(sky,0,0,620,430)
 for(let k=0;k<106;k++){
   const x=(k*137.51)%620,y=12+(k*73.81)%228
   dot(k%2?'#fff4cead':'#bae4ff8c',x,y,1.1+.55*sin(t*.96+k))
 }
 // Lía remembers the first light most clearly, even if both windows lit.
 gifts(first,mask).forEach((g,k)=>{
   const fade=Math.max(0,Math.min(1,(t-.2-k*.76)*1.13))
   c.globalAlpha=fade*(k?.55:.95)
   stamp(c,g,107+58*k,72-k*12,k?.715:1.146,k?'#ffe6caba':'#ffc681','#fff1b2')
 })
 c.globalAlpha=1
 glow(493,82,81,'#ffd7999e')
 dot(cream,493,82,22)
 dot('#26305a',503,76,19)
 for(let i=0;i<3;i++){
   const pts=[0,440]
   for(let k=0;k<32;k++)pts.push(k*21,239+40*i+31*cos(.32*k+1.54*i)+12*sin(.86*k+i))
   path(['#645475','#403756','#282841'][i],[...pts,633,440])
 }
 box('#40283f',101,189,418,221)
 box('#bd6650',117,188,387,195)
 box('#d07b55',122,198,376,158)
 for(let k=0;k<18;k++)box(k%2?'#aa554f':'#9a4b45',117+(k*49)%362,206+k*9,18,2)
 // The dividing wall remains visible inside one tiled roof.
 path('#642e41',[84,185,146,112,447,112,537,185,528,198,92,198])
 path(clay,[92,181,145,108,452,108,529,181])
 for(let k=0;k<26;k++){
   const x=99+k*16.61,xx=149+k*11.83
   line(k%3?'#d87c4e':'#f09953',4,xx,112,x,181)
   dot('#743343',x,181,6,3.8)
 }
 for(let k=1;k<4;k++)line('#82364193',1.7,145-13*k,108+18*k,451+19*k,108+18*k)
 line(copper,6,145,108,451,108)
 box('#713745',378,86,33,44);box('#bf674b',373,81,44,10)
 for(let j=0;j<4;j++){
   const f=(t*.105+j*.25)%1
   dot('rgba(255,220,192,'+(.25*(1-f))+')',394+f*49+4*sin(t+f*9),78-f*75,7+10*f,5+8*f,-.33)
 }
 // A finished page fits on the narrow strip of wall between their rooms.
 if(route.length){
   c.save();c.translate(309,261);c.rotate(.072)
   path('#71374596',[-19,-17,22,-18,24,20,-19,22])
   path('#ffe7ac',[-21,-21,20,-21,21,17,-21,20])
   line('#b98057',.6,-8,-21,-7,18,5,17,5,-21)
   line('#a54c45',1.26,-18,-4,-6,-12,1,-7,8,-9,17,-3)
   line('#488385',1,-18,0,-8,-1,-3,2,8,-1,19,0)
   c.save();c.translate(-17,10);c.scale(.086,.113);keepsakeRow(c,route,first,0,0,398);c.restore()
   dot('#a04632',0,-18,2.37);c.restore()
 }
 for(const [L,x] of [[false,212],[true,407]]){
   c.save();c.translate(x,285)
   const time=touch?touch.elapsed:t
   const knock=touch?((touch.who==='lia')===L?0:1.12):L?7.2:4.81
   const reply=Math.exp(-9*Math.pow(time-knock-.34,2))
   box(wine,-72,-79,144,145)
   const glass=c.createLinearGradient(0,-77,0,70)
   glass.addColorStop(0,'#ec9956');glass.addColorStop(.59,'#ffde8b');glass.addColorStop(1,'#fcb766')
   box(glass,-65,-74,130,132)
   glow(0,-9,110,'rgba(255,214,111,'+(.34+.24*reply)+')')
   box('#9c593d',-65,-41,130,5)
   box('#9c593d',-2,-74,4,35)
   c.fillStyle='#c8734a';c.beginPath()
   c.moveTo(-65,-74);c.quadraticCurveTo(-25,-60,-43,-8);c.lineTo(-28+sin(t)*3,40);c.lineTo(-65,41);c.fill()
   const direction=L?-1:1,x0=L?24:-14,y0=L?-11:1
   c.save();c.translate(x0,y0);c.scale(direction,1)
   path(L?'#145664':'#cc533c',[-22,48,-18,14,-6,9,10,11,21,47])
   if(L)line('#feb951',9,-15,22,1,36,26,31)
   c.save();c.translate(1,-3);c.rotate(.071*sin(t*.8)-reply*.217)
   if(L){dot('#3c2330',-18,6,9,22,.19);line('#f67737',4,-26,17,-17,19)}
   dot('#bc6542',0,0,19,21)
   dot('#ce7348',17,3,5,5)
   dot('#422331',-3,-9,22,16,-.23)
   dot('#422331',-14,0,8,15,.2)
   dot(ink,11,2,2.35,2.62)
   dot(cream,12,1,.81)
   line('#753342',1.3,11,11,15,10,17,8)
   c.restore();c.restore()
   box('#793e35',-66,40,132,15)
   if(L){
     path(cream,[-58,40,-45,26,-18,25,2,34,11,40])
     line('#c58e6e',1.8,-34,28,-27,39)
     line(ink,2.5,-23+5*sin(3.2*t),35,-4+6*sin(3.2*t),13)
     dot('#ce7247',0,29,9,5,.46)
   }else{
     const shift=8*sin(t*.67)
     c.save();c.translate(shift+16,37+sin(2*t));c.rotate(.054*sin(t*2.3))
     path(cream,[-26,-12,28,-12,15,0,-13,0])
     path('#ffe1a4',[-3,-13,-1,-35,15,-13])
     line(ink,1,-2,-9,-1,-36);c.restore()
   }
   box('#703742',-77,54,154,9);box('#fcc982',-78,52,156,4)
   for(let j=0;j<2;j++){
      const a=(time-knock-j*.32)/.71
      if(touch?.still||a<0||a>1)continue
      c.beginPath();c.arc((L?-1:1)*61,-3,7+24*a,0,tau)
      c.strokeStyle='rgba(255,255,221,'+(1-a)+')';c.lineWidth=3;c.stroke()
   }
   c.restore()
 }
 if(tabby){
   const tap=dt=>Math.max(Math.exp(-(((dt-.08)/.115)**2)),Math.exp(-(((dt-.4)/.115)**2)))
   const knock=touch?Math.max(tap(touch.elapsed),tap(touch.elapsed-1.12)):Math.max(tap(t-4.81),tap(t-7.2))
   paintTabby(c,166,331,.58,{age:t,t,near:false,met:true,still:!!touch?.still,knock},true)
 }
 box(ink,0,388,620,43)
 if(secret){
   for(const x of [289,330])line('#85492f',6,x,362,x-2,392)
   box('#ebb263',278,357,62,10);box('#a65a37',281,367,56,4)
   dot('#ffcb60',298,351,5,3);dot('#ff974b',312,352,6,2,.28)
 }
 // A jacaranda at the edge of the new yard. The last petal crosses both rooms.
 for(const side of [-1,1]){
   const x=side<0?53:565
   line('#30233c',14,x,395,x+side*13,283,x-side*3,214)
   for(let k=0;k<64;k++){
      const a=k*2.4,r=66*Math.sqrt((k+.5)/64)
      dot(['#432965','#77539c','#9362b6','#c389d9'][k%4],x+r*cos(a),231+r*sin(a)*.68+2*sin(t+k),14,10,a)
   }
 }
 for(let i=0;i<21;i++){
    const f=(i*.382+t*.04)%1
    dot('#f2b6da',620*f,339+34*sin(f*5.2+i)+i*3.1,3.5,1.4,sin(t+i))
 }
 c.restore()
}
