import {stamp,memoryLine} from '../first-gust.js'
import {at,beforeGust,gustTape} from './gust-replay.js'

// The page in Lía's notebook is a replay. There is no reference to the active
// simulation here. Both ink paths begin at the same loose sheet in Tejados.
export function gustBook(parent,first,mask,still){
 const ink='#30243a',cream='#ffefa9',clay='#bc503f',wood='#633337',sea='#146e77'
 const base=beforeGust(),mill=gustTape(base,-1),bread=gustTape(base,1)
 const create=(p,tag,text='',cls='')=>{
    const e=document.createElement(tag);e.textContent=text;e.className=cls;p.append(e);return e
 }
 const block=create(parent,'div','','wind-book')
 const canvas=create(block,'canvas')
 canvas.width=1600;canvas.height=820
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label','The mill stands to the left of the sheet, the bakery to the right.')
 const c=canvas.getContext('2d')
 const {cos,sin,PI}=Math
 const row=create(block,'div','','row')
 const note=create(block,'p','','gust-choice');note.setAttribute('role','status')
 const log=create(block,'small','In my notebook · '+memoryLine(first,mask));log.id='trueGift'
 function box(d,x,y,w,h){c.fillStyle=d;c.fillRect(x,y,w,h)}
 function path(d,a,l=0){
   c.beginPath()
   for(let i=0;i<a.length;i+=2)c[i?'lineTo':'moveTo'](a[i],a[i+1])
   if(l){c.lineWidth=l;c.strokeStyle=d;c.stroke()}
   else{c.closePath();c.fillStyle=d;c.fill()}
 }
 function dot(d,x,y,w,h=w,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=d;c.fill()
 }
 function glow(x,y,r,hex){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,hex);g.addColorStop(1,'#ffb43500')
   box(g,x-r,y-r,r*2,r*2)
 }
 const line=(d,w,...a)=>path(d,a,w)
 const mix=(x,y,a)=>x+(y-x)*a
 function ease(x){const n=Math.min(1,Math.max(0,x));return n*n*(3-2*n)}
 function sky(){
    const paper=c.createLinearGradient(0,0,0,399)
    paper.addColorStop(0,'#131c47');paper.addColorStop(.36,'#70517f')
    paper.addColorStop(.57,'#d67866');paper.addColorStop(.76,'#feb465')
    box(paper,0,0,800,410)
    for(let i=1;i<61;i++)dot(i%3?'#ffe7a8a4':'#fae3b556',(i*143.58)%796,(i*i*13.72)%206,i%11?.91:1.42)
    glow(547,135,66,'#ffcf855f');dot(cream,547,135,14);dot('#84577e',554,131,14)
    for(let j=0;j<3;j++){
      const terrain=[0,410]
      for(let k=0;k<48;k++){
        const x=k*18
        terrain.push(x,244+j*24+14*cos(.036*x+j*2)-71*Math.exp(-.00039*(x-274-j*83)**2))
      }
      path(['#80445f','#513653','#392849'][j],[...terrain,814,410])
    }
    for(let j=0;j<14;j++){
      const x=j*63-15,y=258+13*sin(j*1.82)
      box(j%2?'#c6664a':'#995658',x,y,54,123)
      path('#773746',[x-5,y+2,x+26,y-25,x+59,y+2])
      for(let k=0;k<2;k++){
        box(ink,x+10+22*k,y+9,13,19)
        box(k%2?'#e9955a':'#ffdd7b',x+13+22*k,y+11,7,14)
      }
    }
 }
 function millHouse(t,a){
    path('#8e3d39',[89,326,112,160,196,160,219,326])
    path('#e39756',[99,319,122,160,183,160,199,319])
    path('#94343a',[94,170,147,99,160,99,213,170])
    box(wood,97,163,115,11);box(wood,133,264,43,62)
    box(sea,138,271,33,55);dot(cream,164,300,2.5)
    box(wood,139,207,30,35);box(a>0?'#fff0af':'#3c4152',144,211,20,26)
    if(a>0)glow(154,222,64,'#ffbc579d')
    c.save();c.translate(155,151);c.rotate(.41+t*.99)
    for(let j=0;j<4;j++){
      c.rotate(PI/2)
      line(wood,6,0,0,0,-89);path('#ffe8ab',[-3,-27,-22,-31,-26,-88,-3,-88])
      box('#db6e44',-25,-76,23,10)
      line('#ab7556',2,-4,-49,-23,-50,-24,-84)
    }
    dot(wood,0,0,11);dot('#ffc25f',0,0,6)
    c.restore()
 }
 function bakery(t,a){
    box('#f1a85b',576,181,150,151);box(wood,681,116,22,76)
    box(clay,675,112,34,12)
    path('#843639',[562,182,600,129,704,129,739,182])
    for(let j=0;j<9;j++)line('#d86543',8,599+13*j,134,569+20*j,179)
    for(let j=0;j<9;j++){
      const dye=j%2?'#ffd785':'#c24539'
      box(dye,570+18*j,178,18,30);dot(dye,579+18*j,207,9)
    }
    box(wood,589,223,122,92)
    box(a?'#ac503d':'#2e263e',594,229,112,80)
    if(a)glow(647,268,83,'#ffad39ce')
    for(let j=0;j<3;j++){
      const x=611+37*j
      dot('#c66339',x,279,18,10,.08)
      dot('#f3ad55',x,275,18,9,.08)
      for(let k=-1;k<=1;k++)line('#fff0b0',2.8,x+k*7,270,x-3+k*7,274)
    }
    box('#72323d',561,289,175,11);box('#ffcc84',561,285,175,7)
    if(a>0)for(let j=0;j<25;j++){
       const u=(j*.618+t*.4)%1
       dot('rgba(251,228,179,'+((1-u)*.79)+')',588+(j*43)%98+u*39,272-75*u,1.1+1.6*sin(j*2)**2)
    }
 }
 function lia(x,y,t,d,carry){
    c.save();c.translate(x,y);c.scale(d,1)
    const stride=carry?sin(t*11):0
    dot('#2a16397a',0,1,23,4)
    for(const side of [-1,1]){
       const foot=side*(7+8*stride)
       line('#1d374b',8,side*6,-24,foot,-3)
       dot(wood,foot+3,-3,7.1,3.4)
    }
    path(sea,[-9,-58,10,-58,16,-20,-16,-20])
    line('#efa152',3,-12,-24,12,-24)
    dot('#d88050',0,-66,15,16)
    dot(ink,-4,-76,17,9,-.21);dot(ink,-13,-66,6.3,13,.43)
    dot(ink,-19,-66,8);dot(ink,-21,-55,6);dot(clay,-20,-49,3)
    dot(ink,9,-65,1.65,2.31)
    line(cream,9,3,-48,10,-39)
    line('#eb9157',7,10,-39,carry?24:12,carry?-42:-30)
    c.restore()
 }
 function draw(t,side){
   const tape=side===1?mill:bread
   const q=at(tape,t),ready=q.first===side,a=ease((t-2.505)*1.83),u=still?0:Math.max(0,t-2.51)
   const sign=side===1?-1:1
   c.setTransform(2,0,0,2,0,0);c.lineCap=c.lineJoin='round'
   sky()
   const zoom=1-.16*ease((t-2.7)/1.4)
   c.save();c.translate(400,325);c.scale(zoom,zoom);c.translate(-400,-325)
   for(const x of [316,482])line(wood,6,x,164,x,323)
   line('#ecc87a',3,317,175,403,180,482,175)
   const gust=sin(t*2.46)*4
   path('#fce6ae',[344,177,453,177,449+gust,232,413+gust,237,351+gust,232])
   for(const x of [354,441])line(wood,5,x,171,x,184)
   millHouse(side===1?u:0,side===1?a:0)
   bakery(side===2?u:0,side===2?a:0)
   box('#6a3546',-180,325,1160,130);box('#f2b666',-180,323,1160,7)
   for(let k=-3;k<=11;k++){
     const x=80*k+10
     dot(ink,x,403,30,56);line('#dd814c',1.5,x-18,334,x+22,334)
   }
   const x=403+q.x*63
   lia(x,321,t,sign,t<2.7)
   const dest=side===1?[154,222]:[654,262]
   for(let j=0;j<3;j++){
     const pts=[]
     for(let k=0;k<29;k++){
        const f=k/28,at=mix(400,x+sign*24,f)
        pts.push(mix(at,dest[0],a*f),mix(273+6*sin(9*f+2*j+t*3)-48*sin(PI*f)*ease(t*1.3),dest[1],a*f))
     }
     c.globalAlpha=(1-a*.75)*(.61-j*.14);line(cream,2.34-j*.43,...pts);c.globalAlpha=1
   }
   const xx=mix(x+sign*24,dest[0],a),yy=mix(277,dest[1],a)
   glow(xx,yy,39,'#ffbb42d7')
   for(let j=0;j<12;j++)dot(cream,xx+14*sin(4*t+j*.49),yy+9*cos(t*3+j*.68),j%3===0?2.61:1.5)
   c.restore()
   if(ready){
      const w=ease((t-2.55)/1.47)
      const X=side===1?182:617
      const mx=mix(X,399,w),my=mix(209,85,w)-53*sin(PI*w)
      c.globalAlpha=w;glow(mx,my,79,'#ffbf5399')
      stamp(c,side,mx,my,1.48,cream,'#fffbdc');c.globalAlpha=1
   }
 }
 let raf=0,op=0
 const choices=[[1,'Mill first'],[2,'Bakery first']].map(([bit,txt])=>{
    const b=create(row,'button',txt,'secondary')
    b.type='button';b.dataset.gust=bit;b.onclick=()=>play(bit)
    return b
 })
 function play(bit){
    cancelAnimationFrame(raf);const seq=++op
    for(const b of choices)b.setAttribute('aria-pressed',String(Number(b.dataset.gust)===bit))
    block.dataset.side=bit;block.dataset.stage='wind'
    note.textContent=bit===first?'The way I remember it.':'What if I had turned the other way?'
    let start
    const frame=now=>{
      if(seq!==op||!canvas.isConnected)return
      start??=now
      const t=Math.max(0,(now-start)/1000)
      draw(t,bit)
      if(t<5.43)raf=requestAnimationFrame(frame)
      else block.dataset.stage='settled'
    }
    if(still){draw(4.61,bit);block.dataset.stage='settled'}
    else {draw(0,bit);raf=requestAnimationFrame(frame)}
 }
 play(first)
 return {destroy(){op++;cancelAnimationFrame(raf)}}
}
