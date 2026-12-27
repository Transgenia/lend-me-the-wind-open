// A small, local crossing closes the adventure. These pages bridge the old
// doorstep and the two new windows without adding a new playable destination.
import {mark,keepsakeRow} from './ink.js'
import {fadeAt} from './mooring.js'
const {sin,cos,PI}=Math
const ink='#24213e',pine='#226c74',cream='#ffefbe',gold='#ffb246',wood='#773937',brick='#bd543a'
const mix=(a,b,x)=>a+(b-a)*x
export function departureArt(c,part,time,first,route){
 const f=Math.max(0,Math.min(1,time)),t=f*5.4
 function oval(col,x,y,w,h=w,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fillStyle=col;c.fill()
 }
 const box=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function path(col,a,l=0){
   c.beginPath()
   for(let k=0;k<a.length;k+=2)c[k?'lineTo':'moveTo'](a[k],a[k+1])
   if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}
   else{c.closePath();c.fillStyle=col;c.fill()}
 }
 const line=(col,w,...a)=>path(col,a,w)
 function glow(x,y,r,light){
   const g=c.createRadialGradient(x,y,1,x,y,r)
   g.addColorStop(0,light);g.addColorStop(1,'#ff983500');box(g,x-r,y-r,2*r,2*r)
 }
 function cabin(x,y,k){
    c.save();c.translate(x,y);c.scale(k,k)
    box('#e99c56',-53,-70,111,70)
    path('#8c4848',[-62,-68,-36,-99,38,-99,69,-68])
    for(let j=0;j<14;j++)line('#d1654c',4,-34+5.5*j,-98,-57+9*j,-69)
    box('#2e5159',-3,-40,20,40)
    for(const dx of [-34,33]){
       box(wood,dx-9,-48,20,34);box(cream,dx-6,-44,14,26)
       line(wood,2,dx+1,-45,dx+1,-20)
       glow(dx,-30,25,'#ff9c4555')
    }
    c.restore()
 }
 function lamp(x,y){
    line(ink,6,x,y,x,y-87,x-18,y-87)
    box(wood,x-26,y-80,16,22);box(cream,x-23,y-77,10,16)
    path(brick,[x-31,y-80,x-18,y-90,x-5,y-80]);glow(x-17,y-70,64+5*cos(t*2),'#ffe5a3da')
 }
 function child(x,y,k,lia,dir,pace=0,wave=0){
    c.save();c.translate(x,y);c.scale(k*dir,k)
    for(const d of [-1,1]){
       const heel=d*(5+pace*8)
       line('#202d43',7,d*5,-23,heel,-4);oval(wood,heel+2,-3,6.5,3)
    }
    c.translate(0,-Math.abs(pace)*3)
    path(lia?pine:brick,[-9,-48,8,-48,13,-19,-13,-19])
    dotHead()
    function dotHead(){
       oval('#d3794f',0,-59,13,15)
       oval(ink,-2,-67,15,9,-.13);oval(ink,-11,-58,5,10)
       if(lia){oval(ink,-13,-51,5,9);oval(ink,-16,-43,4,6);oval('#f3b45a',-15,-45,3,1.5)}
       oval(ink,8,-58,1.6,2)
       line('#9b4228',1,7,-51,11,-52)
    }
    line('#f2ad6a',6,2,-42,13,-32-13*wave,12+pace*6+wave*4*cos(9*t),-23-30*wave)
    c.restore()
 }
 c.save()
 c.beginPath();c.roundRect(4,5,612,418,26);c.clip()
 const sunrise=part==='morning'
 const sky=c.createLinearGradient(0,0,0,320)
 sky.addColorStop(0,sunrise?'#44779b':'#142448')
 sky.addColorStop(.64,sunrise?'#f9b985':'#7e4d7c')
 sky.addColorStop(1,'#ffc376')
 box(sky,0,0,620,430)
 const sunX=sunrise?382:473,sunY=sunrise?151-20*f:77
 glow(sunX,sunY,91,'#ffd080a1');oval(cream,sunX,sunY,sunrise?28:17)
 if(!sunrise){
   oval('#40335d',sunX+6,sunY-6,15)
   for(let i=0;i<75;i++)oval('#fff8df',615*(i*.1783%1),12+185*(i*.726%1),.7+.18*sin(i+t))
 }
 for(let j=0;j<3;j++){
   const pts=[-60,430]
   for(let i=0;i<75;i++){
     const x=i*10-46,xx=x+(sunrise?t*(j+1)*8:0)
     pts.push(x,198+37*j-52*Math.exp(-((xx-187-63*j)**2)/4300)+12*cos(xx*.048+j)+6*sin(xx*.084+j))
   }
   path(['#865077','#553c63','#312945'][j],pts.concat(650,430))
 }
 if(part==='lastBox'){
   box('#583345',0,304,620,130)
   const flap=fadeAt(f,.61,.89)
   const boat=fadeAt(f,.055,.54)
   box('#bf7844',142,151,336,186);box('#813d35',163,164,294,161)
   child(109,337,2.17,true,1,0,.493*(1-boat));child(498,340,1.84,false,-1,0,.58*(1-boat))
   const y=101+121*boat
   mark(c,'origin',310,y,3.26,first,t)
   line(cream,1.7,175,236,448,233)
   box('#e5a658',142,216,336,135);box('#b86c45',292,216,36,135)
   box('#ffe6ae',174,239,272,94)
   keepsakeRow(c,route,first,195,281,233)
   path('#f5c383',[142,216,478,216,454+24*flap,112+103*flap,166-24*flap,112+103*flap])
   if(flap>.92){box('#f9d18d',142,205,336,15);box('#b86c45',292,205,36,12)}
 }else if(sunrise){
   box('#38544e',0,288,620,115);box('#513947',0,324,620,119)
   for(let j=0;j<12;j++)box('#ffe2a8',j*69-66-(t*54)%69,383,37,3)
   cabin(109-91*f,297,.95)
   // The wide side of the cab keeps the two rows and the road in one shot.
   const travel=164*fadeAt(f,0,1),bump=1.13*sin(t*6.3)
   const point=fadeAt(f,.075,.336)*(1-.135*fadeAt(f,.798,.98))
   const turn=fadeAt(f,.296,.467)*(1-fadeAt(f,.685,.87))
   const hair='#382233',skin='#cf764d',light='#ef9d65',beard='#623328',mint='#4bb4a0'
   c.save();c.translate(23+travel,321);c.lineCap=c.lineJoin='round'
   function pad(col,x,y,w,h,r){
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
   }
   function arc(col,width,x,y,a,b,u,v){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v)
      c.lineWidth=width;c.strokeStyle=col;c.stroke()
   }
   function rim(col,x,y,w,h,tilt,weight){
      c.beginPath();c.ellipse(x,y,w,h,tilt,0,2*PI)
      c.lineWidth=weight;c.strokeStyle=col;c.stroke()
   }
   oval('#29203c8a',205,33,201,8)
   c.save();c.translate(0,bump)
   pad(ink,5,-11,384,23,6);pad(wood,0,-21,198,16,3)

   // The sealed carton still shows the boat and the stamps in travel order.
   pad('#8f4937',5,-139,142,120,4);box('#e6a45f',9,-135,134,112)
   box('#f9c37d',9,-135,134,8);box('#bc6845',68,-138,16,116)
   for(const x of [14,134]){
     box('#83403b',x,-137,6,122);box(cream,x-2,-36,10,7)
   }
   pad('#ffdf9f',48,-126,56,47,7);mark(c,'origin',76,-103,1.12,first,t)
   box('#aa573b',22,-72,110,34);box(cream,23,-71,108,31)
   c.save();c.translate(30,-56);c.scale(.337,.337)
   keepsakeRow(c,route||[],first,0,0,277);c.restore()
   for(const d of [-1,1])line('#f3b878',3,76+d*46,-72,76+d*52,-68)

   // Amber glass in the far doors, with recessed seat backs near the window.
   path('#104453',[146,5,146,-126,155,-132,334,-132,349,-122,374,-50,402,-41,406,2])
   path('#16867f',[150,1,150,-123,159,-128,334,-128,346,-119,371,-46,400,-37,401,1])
   pad(cream,145,-136,200,10,5);line('#e59455',2,148,-128,344,-128)
   const glass=c.createLinearGradient(0,-120,0,-43)
   glass.addColorStop(0,'#9ac6b2');glass.addColorStop(.57,'#ffe1a4');glass.addColorStop(1,'#e79760')
   pad(glass,156,-120,93,79,5)
   path(glass,[257,-120,337,-120,364,-43,257,-43])
   for(const x of [162,261])line('#fff4c477',3,x,-100,x+13,-117)
   for(const x of [180,222,278,321])pad('#6b3b43',x-18,-82,28,48,9)
   function shirt(x,top,col){
      path(col,[x-18,-41,x-16,top+5,x-8,top,x+6,top,x+14,top+5,x+18,-41])
      pad(skin,x-4,top-11,10,16,4)
      arc('#ffd693',2,x-6,top+1,x,top+8,x+7,top)
   }
   function belt(x,y,side=1){
      line('#ffe7ad',5.9,x-side*12,y,x+side*7,-45)
      line('#25374b',4.1,x-side*12,y,x+side*7,-45)
      pad('#bf4738',x+side*7-4,-49,8,5,1)
   }
   function profile(x,y,size,who,tilt){
      const mum=who==='mum',lia=who==='lia'
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(size,size)
      if(lia){
        oval(hair,-15,4,5,11,.24);oval(hair,-18,12,4,7,.49)
        line(gold,2.6,-18,4,-12,5)
      }
      if(mum){
        oval(hair,-7,-20,10.6,9.2,.13);arc('#744037',1.8,-14,-20,-9,-29,-1,-24)
        line(gold,2.4,-13,-14,-1,-17)
      }
      oval(hair,-2,-3,14.4,15.6)
      oval(skin,1,.7,12.8,14.1);oval(light,4,1,10.1,12.4)
      path(light,[11,-3,16,2,11,4])
      oval(hair,-3,-10,14.3,7.7,-.04)
      oval(hair,-10,-2,5.9,10.8,.27)
      if(mum||lia)oval(hair,4,-10,10.8,5.1,.44)
      else{
        oval(hair,7,-11,9.8,5.4,-.51);oval(hair,1,-15,7,4.3,.76)
      }
      oval(skin,-7,3,3.4,4.2);arc('#a34d37',1,-8,2,-6,1,-6,4)
      if(mum){oval(gold,-7,7,2.4);oval('#ffe780',-7,11,2.1,3.1)}
      arc(hair,1.5,4,-4,7,-6,10,-4.8)
      oval(ink,8.5,-.45,1.83,2.38);oval(cream,9,-1.3,.63)
      oval('#d96a48',3.6,5,3.32,1.94,.07)
      arc('#863138',1.42,6.4,7,9,9.6,12,6.72)
      c.restore()
   }
   // Back row. Nico's index finger leads towards the hills in the mirror.
   shirt(184,-70,'#ffcd53')
   path('#168484',[174,-67,178,-67,180,-60,190,-60,190,-67,194,-67,197,-42,172,-42])
   for(const x of [178,192])oval(gold,x,-59,1.5)
   belt(184,-66);profile(184,-85,.991,'lia',-.13*point)
   shirt(222,-66,'#ef5e29');belt(222,-63)
   profile(222,-79,.87,'nico',-.19*point)
   const hx=236+2*point,hy=-48-19*point
   line('#eb824e',5.4,229,-58,231,-51,hx,hy)
   line('#ff9e46',7,228,-60,230,-55)
   oval(skin,hx,hy,3.6,3.6);line(skin,3.5,hx,hy-1,hx+7.7,hy-2.5*point)
   line(light,1.7,hx,hy-1.7,hx+7.7,hy-.6-2.5*point)
   // Dad keeps his shoulders in the belt as his gaze crosses the cab.
   const face=1-2*turn
   shirt(280,-73,'#15576b')
   path('#4b96a1',[269,-73,278,-69,275,-62]);path('#4b96a1',[286,-73,281,-69,284,-62])
   belt(280,-70)
   c.save();c.translate(279-2*turn,-89+1.7*turn);c.rotate(-.086*turn)
   oval(beard,-face,-3,16,18)
   oval(skin,0,0,15,16);oval(light,2.1*face,1,12.5,14)
   for(const d of [-1,1])oval(skin,d*14,2,3,4)
   oval(beard,-2,-13,15,8,-.181);oval('#794335',5,-16,10,5,.21)
   c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(-14,20,0,18)
   c.quadraticCurveTo(14,20,15,0);c.quadraticCurveTo(12,8,4*face,8)
   c.quadraticCurveTo(-12,10,-15,0);c.fillStyle=beard;c.fill()
   for(const d of [-1,1]){
      const x=3.15*face+6.07*d
      arc(beard,1.6,x-3.4,-6.5,x,-9,x+3.4,-7)
      oval(ink,x+1.76*face,-.37,1.55,2.15)
      rim(ink,x,-.5,5.45,4.42,-.03*d,1.58)
      line('#ffedcb',1.06,x-3.4,-2,x-1.53,-3.2)
   }
   line(ink,1.43,3.15*face-1,-1,3.15*face+1,-1)
   arc('#a6523c',1.3,4.3*face,1,7.5*face,5.1,3.7*face,5)
   arc('#ffcb97',1.68,4*face-4,9,4*face,12.5,4*face+4,8.7)
   c.restore()
   // Front seat. Mum's eyes stay on the road and both hands stay on the rim.
   shirt(321,-73,'#ffac25')
   profile(321,-89,1.015,'mum',-.038)
   line(ink,4,357,-42,348,-56)
   rim(ink,348,-57,4.93,13.43,-.337,3.2)
   line(skin,5.5,330,-64,336,-58,343,-66)
   oval(light,343,-66,3.5,3.4)
   belt(321,-69,-1)
   line('#ef8633',8.5,311,-62,315,-52)
   line(light,5.5,315,-52,332,-49,351,-52);oval(light,351,-52,3.6)
   // Enamel doors and the narrow divider sit in front of the passengers.
   path(pine,[149,-43,365,-43,400,-38,401,3,149,3])
   box('#218b81',151,-41,214,27)
   line(cream,3.2,151,-43,365,-43);line('#e8ac62',3.4,151,-17,397,-17)
   for(const x of [156,253,356])line('#17515c',1.67,x,-41,x,0)
   for(const x of [169,268]){pad(ink,x,-36,16,4,2);line(cream,2.2,x+1,-36,x+14,-36)}
   pad(cream,148,3,249,6,2);pad('#e87c3a',4,-13,10,7,2)
   pad('#fcd486',384,-36,16,11,3)
   for(let j=0;j<3;j++)line('#103b50',2.2,368+j*5,-35,365+j*5,-24)
   line(cream,3.1,369,-46,396,-42)
   // The little blue mirror carries the silhouette from the mountain road.
   line(ink,4.1,362,-52,380,-54,384,-69)
   c.save();c.translate(382,-87);c.rotate(-.071)
   pad(ink,-27,-19,54,39,8);pad('#ffdd94',-25,-17,50,35,6)
   c.beginPath();c.roundRect(-22,-14,44,29,4);c.clip()
   box('#9cd7e6',-22,-14,44,29);box('#fcd58f',-22,-1,44,16)
   c.save();c.translate(2-4*f,9);c.scale(1-.23*f,1-.36*f)
   path('#72618a',[-24,1,-17,-8,-10,-14,-4,-10,6,-20,18,-7,26,1])
   path('#efae81',[6,-20,18,-7,13,-8,9,-9]);c.restore()
   path('#2e5966',[-23,2,5,11,23,3,23,17,-23,17])
   path(cream,[-10,16,-1,9,3,16]);line('#fff5d5',1.6,-18,-5,-14,-11)
   c.restore();c.restore()
   for(const x of [72,326]){
      oval(ink,x,10,24.4);oval('#4c4258',x,10,19.8);oval('#ffce82',x,10,14.6)
      oval(pine,x,10,11.6);oval(cream,x,10,5.3)
      for(let j=0;j<5;j++){
        const a=j*PI*.4+(travel+t*54)/24.4
        oval('#f3ad58',x+8.3*cos(a),10+8.3*sin(a),1.31)
      }
   }
   c.restore()
   for(let k=-1;k<5;k++){
     const x=204*k-163*f
     line(wood,6,x,417,x+6,342)
     for(let j=0;j<19;j++)oval(j%2?'#8a598d':'#aa75b0',x+29*cos(j*2.4),340+j%5*6,14,13)
   }
 }else{
   const met=part==='reunion',u=met?fadeAt(f,.17,.851):0
   box('#22516b',0,251,620,175)
   for(let i=0;i<139;i++){
      const x=618*(i*.3561%1),y=256+149*(i*.43873%1)
      line(i%3?'#93ccd35c':'#fcdf9066',1.7,x,y,x+7+6*sin(i+t),y)
   }
   // Bridge and pier remain in one frame, so the walk back is clear.
   const base=x=>294-56*sin(PI*clamp01((x-170)/272))
   function clamp01(x){return Math.max(0,Math.min(1,x))}
   for(let x=170;x<444;x+=7){
      const y=base(x)
      box('#e3a960',x,y,7.5,9)
      if((x-170)%28===0)line(wood,2,x,y,x,y-16)
      line('#de8b58',2,x,y-16,x+7,base(x+7)-16)
   }
   for(const x of [0,443]){box(wood,x,286,190,146);box('#e8a462',x,282,190,12)}
   cabin(84,284,1.17);lamp(537,285)
   const x=149+279*u
   child(x,met?Math.min(286,base(x)):286,1.065,true,1,met?sin(t*15)*sin(PI*u):0,met?.61*(1-u):0)
   child(met?472:198,286,.865,false,-1,0,met?1-u:.13)
   mark(c,'origin',met?420:219,322+3*sin(t*2),1.41,first,t)
   if(!met){
      c.setLineDash([3,8]);c.beginPath();c.moveTo(251,318);c.quadraticCurveTo(329,352,414,309)
      c.lineWidth=2.3;c.strokeStyle='#ffecad';c.stroke();c.setLineDash([])
   }
 }
 c.restore()
}
