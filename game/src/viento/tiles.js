// A handmade paving atlas, painted once in the sphere's own longitude and
// latitude. There are no network textures, fonts or photographic layers.
import {T,sin,cos,PI,tau,seeded} from './craft.js'
import {R,channel,halfStream} from './roam.js'

let avenue
export function* clayRoad(){
 if(avenue)return avenue
 const sheet=document.createElement('canvas')
 const width=2700,height=1350
 sheet.width=width;sheet.height=height
 const c=sheet.getContext('2d',{alpha:false})
 const r=seeded(11435),unit=width/(tau*R),theory=x=>(x/width-.5)*tau*R
 const colour=a=>a[Math.floor(r()*a.length)]
 const horizon=c.createLinearGradient(0,0,0,height)
 for(const [pos,tint] of [[0,'#293d53'],[.27,'#38695f'],[.36,'#5d525e'],[.465,'#836478'],[.57,'#774b5e'],[.7,'#214752'],[1,'#293d53']])horizon.addColorStop(pos,tint)
 c.fillStyle=horizon;c.fillRect(0,0,width,height)
 function oval(x,y,a,b,heading,tint){
   c.beginPath();c.ellipse(x,y,a,b,heading,0,tau);c.fillStyle=tint;c.fill()
 }
 function line(points,pen,weight){
   c.strokeStyle=pen;c.lineWidth=weight
   c.beginPath();c.moveTo(points[0],points[1])
   for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.stroke()
 }
 function leaf(x,y,length,a,tint){
   c.save();c.translate(x,y);c.rotate(a)
   c.fillStyle=tint
   c.beginPath();c.moveTo(0,0)
   c.bezierCurveTo(.27*length,-.33*length,.54*length,-.31*length,length,0)
   c.bezierCurveTo(.68*length,.21*length,.28*length,.28*length,0,0)
   c.fill();c.restore()
 }
 const ochre=['#c78a66','#d4986d','#d49a73','#bd795e','#cf946e','#b5735a']
 const tile=['#995e68','#b16f77','#a46872','#a06979','#af737a','#a4686a']
 const heather=['#625673','#78556f','#655271','#886783','#8b617a']
 const green=['#2f695d','#426262','#355654','#49645e']
 const size=18
 for(let row=-24;row<=24;row++){
   if(row%3===0)yield
   for(let column=-1;column<=150;column++){
     const x=column*size+(row%2===0?9:0),y=height/2+row*14.4
     const lat=(y-height*.5)/unit,lon=theory(x)
     const alley=Math.abs(lat+.25*sin(lon*.72)+.11*cos(lon*1.41))
     const spur=Math.abs(sin(lon*3/R))
     const pavement=alley<.99||spur<.19
     const broadwalk=lat>2.24&&lat<3.34
     const ink=colour(pavement?ochre:Math.abs(lat)>4.1?green:broadwalk?tile:heather)
     const a=r()*.056-.028
     c.save();c.translate(x,y);c.rotate(a)
     const w=16.4+1.46*r(),h=12.71+.88*r()
     c.fillStyle=ink;c.beginPath();c.roundRect(-w*.5,-h*.5,w,h,2.4+r()*.87);c.fill()
     line([-w*.408,-h*.445,w*.28,-h*.449,w*.39,-h*.38],'#fed9a144',.8)
     line([w*.4,h*.4,-w*.33,h*.449,-w*.42,h*.329],'#301a4844',1.11)
     if(r()<.26)oval(r()*5-2.5,r()*5-2.5,w*.143,.62,r()-.5,'#ffe1ba37')
     c.restore()
   }
 }
 for(let side of [-1,1]){
   const linePts=[]
   for(let j=0;j<=485;j++){
     const x=j*width/485,u=theory(x),z=channel(u)+side*(halfStream(u)+.13)
     linePts.push(x,height*.5+unit*z)
   }
   line(linePts,'#3d4450',5.3)
   line(linePts,'#ffab71',2.3)
 }
 for(let j=-9;j<=9;j++){
   const x=width*(.5+j/18)
   const y=height*.5+unit*(j%2?2.82:-.018)
   const scale=j===0?1.48:.71
   c.save();c.translate(x,y);c.scale(scale,scale)
   for(const radius of [62,58,52,42]){
     c.lineWidth=radius===52?7:1.7;c.strokeStyle=radius===52?'#366b6c':'#efb77f'
     c.beginPath();c.arc(0,0,radius,0,tau);c.stroke()
   }
   for(let k=0;k<28;k++){
     const a=tau*k/28
     oval(52*cos(a),52*sin(a),2,3.47,a,'#f9d7a5')
   }
   for(let k=0;k<12;k++){
     const a=k*tau/12
     leaf(4*cos(a),4*sin(a),k%2?29:38,a,k%2?'#985b8f':'#fcd09a')
   }
   c.restore()
 }
 // Fallen blossoms gather at the edges of the paving and in the lee of roots.
 for(let k=0;k<95;k++){
   if(k%8===0)yield
   const x=r()*width,y=height*.5+unit*(r()*8.7-4.37)
   const rho=16+r()*66
   const shade=c.createRadialGradient(x,y,0,x,y,rho)
   shade.addColorStop(0,'#45204e5c');shade.addColorStop(1,'#45204e00')
   c.fillStyle=shade;c.fillRect(x-rho,y-rho,2*rho,2*rho)
   for(let n=0;n<41;n++){
     const a=n*2.4,q=r()**.7
     const X=x+cos(a)*q*rho,Y=y+sin(a)*q*rho*.53
     const length=2.1+r()*4.51
     leaf(X+.92,Y+1.11,length,a,'#381e438c')
     leaf(X,Y,length,a,colour(['#cb8ae8','#edb1d8','#dda2eb','#865fc8','#b06bc8','#ffcd98']))
   }
 }
 for(let k=0;k<13800;k++){
   if(k%1150===0)yield
   oval(r()*width,height*.5+(r()-.5)*850,r()*1.91+.23,.56,r()*2,'#ffede632')
 }
 avenue=new T.CanvasTexture(sheet)
 avenue.name='Tepic · Ceramic pavement'
 avenue.wrapS=T.RepeatWrapping;avenue.colorSpace=T.SRGBColorSpace
 avenue.anisotropy=4;avenue.needsUpdate=true
 return avenue
}
