import {inkTile} from './maker-ink.js'
import {paperBaker} from './residents-paper.js'
import {firstBreeze} from './first-breeze.js'
// Short silhouettes on the skyline. Each shares the projection and parallax of
// the ground. A shop on the far side is a landmark, never another map button.
export function paperStreets(c,{poly,stroke,ellipse,radial,ring,call}){
 const {sin,cos,PI}=Math,TAU=PI*2
 const cream='#ffe1a0',brass='#fcab56',cyan='#8ddccd',wood='#663a43',ink='#38314b',brick='#c75e3f'
 const box=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function arcade(x,y,w,h,tint,dark,light){
   c.save();c.translate(x,y);c.scale(w/100,h/100)
   c.beginPath();c.moveTo(-50,0);c.lineTo(-50,-100);c.lineTo(50,-100);c.lineTo(50,0)
   c.lineTo(36,0);c.lineTo(36,-37);c.arc(0,-37,36,0,-PI,true);c.lineTo(-36,0)
   c.closePath();c.fillStyle=tint;c.fill()
   for(let j=0;j<9;j++){
     const a=PI*(1+j/9),b=a+PI/9
     poly(j%2?light:tint,[36*cos(a),-37+36*sin(a),46*cos(a),-37+46*sin(a),46*cos(b),-37+46*sin(b),36*cos(b),-37+36*sin(b)])
   }
   box(dark,-51,-101,102,6);box(light,-51,-96,102,3)
   for(const d of [-50,36]){box(dark,d,-39,14,5);box(light,d,-35,14,3);box(dark,d,-7,14,7)}
   c.restore()
 }
 function wheel(x,y,r,t,wet){
    c.save();c.translate(x,y);c.scale(r/60,r/60)
    c.rotate((wet?.32:-.41)*t)
    for(let i=0;i<12;i++){
       c.rotate(PI/6)
       stroke(wood,5,0,0,0,-54);box('#995042',-11,-64,22,14);box('#ef9751',-12,-65,24,4)
       if(wet&&i%2===0)box(cyan,-8,-60,15,5)
    }
    ring(0,0,49,49,wood,6);ring(0,0,51,51,brass,2)
    ellipse(wood,0,0,11,11);ellipse(cream,0,0,6,6)
    c.restore()
 }
 function kite(x,y,k,col,t,phase){
    c.save();c.translate(x+3*sin(t+phase),y+5*sin(t*1.14+phase))
    c.rotate(.23*sin(t+.4*phase));c.scale(k,k)
    const pts=[]
    for(let n=0;n<18;n++)pts.push(9*sin(n*.4+t*2.21+phase),28+n*2.18)
    stroke(cream,1.65,...pts)
    poly(cream,[0,-27,24,-8,0,31,-23,-8])
    poly(col,[0,-27,-23,-8,0,-8]);poly(col,[0,-8,24,-8,0,31])
    stroke('#542c4280',1,0,-26,0,30)
    c.restore()
 }
 function bellTower(t){
    box('#844444',-39,-118,78,118);box('#cd7852',-34,-116,68,113)
    box(ink,-23,-114,46,69)
    arcade(0,-38,76,92,'#dc935b',wood,'#ffce85')
    box(cream,-44,-41,88,6);box(wood,-46,-36,92,5)
    poly('#2c717d',[-43,-132,-26,-158,-9,-172,0,-184,8,-172,26,-158,43,-132])
    stroke(cyan,2,-19,-132,-8,-165,0,-179,9,-163,19,-132)
    ellipse(brass,0,-181,5,5);box(cream,-46,-135,92,4)
    stroke(wood,3,0,-105,0,-78)
    call('bell',0,-74,.69,.16*sin(t*1.2),true,0)
    for(const x of [-22,0,22])box('#ffdb7d',x-5,-27,10,18)
 }
 function shop(){
   box('#cf7243',-66,-71,132,71);box(ink,-57,-64,114,44)
   for(let k=0;k<12;k++){
     const col=k%2?'#267b86':'#64bcaf'
     box(col,-72+12*k,-76,12,19);ellipse(col,-66+12*k,-58,6,4)
   }
   for(let k=-7;k<=7;k++){
     ellipse(k%3?'#fed467':'#f08f55',k*6,-23-4*cos(k*1.54),5,5)
     ellipse('#569662',k*6+3,-27-4*cos(k*1.54),4,1.5,-.41)
   }
   box(wood,-62,-22,124,22);box('#e9a256',-65,-22,130,6)
 }
 function clockHouse(t){
   box('#a94149',-53,-118,106,118);box('#de8156',-45,-119,90,117)
   box(wood,-24,-48,48,48);box('#28757a',-19,-45,38,45);box(cream,-22,-40,2,22)
   for(let n=0;n<4;n++)box('#fee6aa',17,-13-7*n,9,1.45)
   poly('#884452',[-67,-114,0,-163,67,-114])
   stroke('#ffc080',6,-66,-116,0,-164,66,-116)
   ellipse(wood,0,-98,42,42);ellipse(cream,0,-98,36,36)
   for(let n=0;n<12;n++)ellipse(ink,29*cos(n*PI/6),-98+29*sin(n*PI/6),1.8,1.8)
   stroke(ink,4,0,-122,0,-98,0,-78)
   stroke(brick,1.66,0,-98,24*cos(t*.5),-98+24*sin(t*.5))
   ellipse(brick,0,-98,3,3)
 }
 function windMill({mill:active,spin}){
   box('#9c604b',-48,-4,96,8);box('#e3a067',-43,-2,86,3)
   box('#d48250',-34,-65,68,63);box('#f1bc75',-27,-57,54,55)
   poly('#74434b',[-42,-63,0,-96,42,-63]);box('#70414a',-15,-37,30,35);box('#305e69',-10,-31,20,29)
   const a=1.32*spin
   c.save();c.translate(0,-91);c.rotate(a)
   for(let j=0;j<4;j++){
     c.rotate(PI/2);poly(active?'#ffe4a1':'#b9825e',[-5,-5,-19,-62,1,-72,8,-7]);stroke('#70414a',2,-4,-8,-11,-57)
   }
   ellipse('#f7d99b',0,0,8,8);ellipse(wood,0,0,3,3);c.restore()
   if(active){radial(0,-90,93,'#fff0ac3a');for(let j=0;j<3;j++)stroke('#ffe8a1a8',1.2,-60+j*32,-76,60-j*30,-92+j*8)}
 }
 function bakery(t,lit){
   box('#b45d49',-61,-64,122,64);box('#e19a62',-54,-60,108,57)
   poly('#77444a',[-68,-62,0,-101,68,-62]);poly('#cf7950',[-59,-62,0,-95,59,-62])
   box('#66404a',-43,-42,86,38);box(lit?'#ffc56e':'#4c6970',-37,-37,74,32)
   box('#e9ba7a',-46,-9,92,8);box('#70414a',-14,-31,28,31)
   for(let j=-1;j<=1;j++){
     const x=j*22
     c.beginPath();c.ellipse(x,-28,12,7,0,PI,TAU);c.fillStyle=lit?'#ffe1a0':'#d59a61';c.fill()
     stroke('#fff0be',1.2,x-6,-29,x+5,-31)
   }
   if(lit){radial(0,-23,77,'#ffc46f78');for(let j=0;j<5;j++)ellipse('#ffe49b',-24+j*12,-18-4*sin(t*2+j),2.3,2.3)}
   else ellipse('#c7e2d57a',-25,-19,12,5,.17*sin(t))
   inkTile(c,-48,-15,14)
 }
 function mirror(t,lit,aim,west){
   box('#5c6971',-37,-3,74,7);box('#e7bc80',-33,-1,66,3)
   poly('#87534d',[-23,-4,-18,-74,18,-74,23,-4]);poly('#d6a878',[-18,-10,-14,-69,14,-69,18,-10])
   poly('#fff1c5',[-10,-19,-7,-58,7,-58,10,-19]);poly(lit?'#a9e7e2':'#597c87',[-7,-22,-5,-54,5,-54,7,-22])
   stroke('#f9e7b1',2,-10,-56,10,-56,8,-24,-8,-24,-10,-56)
   for(let j=0;j<3;j++)stroke('#fff5cc85',1,-5,-51+j*12,6,-48+j*12)
   if(west)inkTile(c,0,-13,13)
   if(lit){radial(0,-42,79,'#b9fbef69');const skew=aim*18;stroke('#fff0a8',2,0,-42,skew,-50);ellipse('#fff4bf',skew,-50,4,4)}
 }
 return (i,put,t,span,r)=>{
    if(i===0){
       for(const x of [-2.51,10.52,-14.38]){
          put(x,-2.69,0,.944,()=>{
             for(let k=-1;k<=1;k++){
               const xx=k*43
               stroke('#ffeac993',1.63,0,-33,xx*.44,-83,xx,-123-23*(1-k*k))
               kite(xx,-126-24*(1-k*k),k?.69:.91,[brick,'#3889ac','#df9843'][k+1],t,k)
             }
             shop()
          })
       }
    }else if(i===1){
       for(const x of [-1.68,10,-13.5])put(x,-2.62,.05,.92,()=>bellTower(t))
    }else if(i===2){
       const dx=12*PI/18
       for(let n=0;n<18;n++)span(n*dx-dx*.5,n*dx+dx*.5,-3.5,()=>{
          arcade(0,0,100,66,'#b66c48',wood,'#f1ac70')
          box('#287c8c',-50,-73,100,7)
          for(let k=0;k<5;k++){
             const x=-47+20*k,y=-69+1.24*sin(t*1.8+.4*k+n)
             stroke(cyan,1.3,x,y,x+14,y+.57)
          }
       })
       for(const x of [-2.31,11.05,-12.7])put(x,-2.27,0,.843,()=>wheel(0,-57,62,t,true))
    }else if(i===3){
       for(const x of [-1.76,9.11,-13.28]){
          put(x,-2.91,0,1.01,()=>clockHouse(t))
          put(x+2.62,-2.87,.05,.918,()=>{
             for(const j of [-1,1])stroke(wood,4,j*64,-2,j*64,-95)
             stroke(cream,1.5,-64,-92,0,-79,64,-92)
             for(let j=-1;j<=1;j++){
                c.save();c.translate(j*38,-80-j*j*7);c.rotate(sin(t+j)*.119)
                box('#ffe9be',-14,0,28,32);box(['#bb7062','#7a576c','#397f88'][j+1],-11,3,22,21)
                ellipse('#f8cf85',-3,12,5,5);box(wood,-1,-3,3,6);c.restore()
             }
          })
       }
    }else if(i===5){
       for(const x of [-2.75,8.73,-12.81,16.14])put(x,-2.98,.12,.77,()=>{
          const g=c.createLinearGradient(0,-146,0,-39)
          g.addColorStop(0,'#fff1aa');g.addColorStop(1,'#ff8a46')
          radial(0,-96,119,'#ff9c3fa2');ellipse(g,0,-96,49,49)
          for(let j=0;j<4;j++)stroke('#ffcc80a4',2,-73+j*4,-38+7*j,47-j*5,-38+7*j)
       })
    }else if(i===4){
       // The Jacarandas hatch stays in open ground on the far edge of the avenue.
       put(-12.86,-2.79,.02,.9,()=>{
         box('#64414a',-39,-56,78,58);box('#be7951',-33,-51,66,49)
         poly('#70404a',[-47,-52,0,-83,47,-52]);poly('#ddad71',[-33,-49,0,-72,33,-49])
         box('#285c68',-19,-42,38,38);box('#eecb89',-14,-38,28,34);ellipse('#69434a',8,-22,2,2)
         for(let j=0;j<4;j++)stroke('#583a45',2,-44+j*2,7+j*6,44-j*2,7+j*6)
         stroke('#eacb93',2,-53,9,53,9)
       })
    }else if(i===8){
       const d=r?.quay?.d,wind=firstBreeze(r?.quay)
       for(const x of [-5.4,8.8,-15.4])put(x,-2.471,0,.91,()=>{
          poly('#d97b46',[-37,0,-23,-86,21,-86,36,0])
          poly('#873540',[-40,-86,0,-122,40,-86])
          box(wood,-11,-39,23,39);box('#fac677',-6,-31,13,19)
          c.save();c.translate(0,-82);c.rotate(.317+wind.spin*.281)
          for(let j=0;j<4;j++){
             c.rotate(PI/2);stroke(wood,4,0,0,0,-64)
             poly('#ffedbf',[-2,-16,-16,-23,-19,-64,-2,-64]);box(brick,-17,-50,15,7)
          }
          ellipse(wood,0,0,8,8);ellipse(cream,0,0,4,4);c.restore()
       })
       put(-3.28,.44,.05,1.03,()=>windMill(wind))
       put(2.67,.44,.05,1.03,()=>bakery(t,wind.baker))
       put(3.73,.66,.045,.93,()=>paperBaker(c,r,t))
       if(d?.phase==='carry'){
         const start=d.targetBit===1?0:1,end=d.targetBit===1?-3.28:2.67
         const from=start? -3.28:2.67
         span(from,end,.44,()=>{
           for(let j=0;j<5;j++){const a=j*.26+t*1.8
             stroke('#d9f7d6',2.4,-42+j*19,Math.sin(a)*8,42-j*19,Math.cos(a)*10)
             ellipse(j%2?'#fff1ba':'#b6f1de',-29+j*15,Math.sin(a)*11,3,2.3)
           }
         })
       }
    }else if(i===7){
       const d=r?.quay?.d,mask=d?.lensMask||0,aim=d?.aim||0
       for(const [x,bit,west] of [[-3.28,1,true],[3.28,2,false]])put(x,.44,.05,.92,()=>mirror(t,!!(mask&bit)||d?.phase==='lens'&&(d.lensSide<0)===west,aim,west))
       for(const [x,bit] of [[-3.28,1],[3.28,2]])if((mask&bit)||d?.phase==='lens'&&(d.lensSide<0)===(bit===1)){
         span(x,0,.44,()=>{
           const slope=(d?.phase==='lens'?aim:0)*14
           stroke('#fff0b6b8',2,-50,0,0,slope,50,0)
           for(let j=0;j<5;j++)ellipse('#fff5c6',-37+j*18,slope*(1-Math.abs(-37+j*18)/50),1.7,1.7)
         })
       }
       if(d?.phase==='map'||d?.phase==='reveal')put(0,0,.09,1.12,()=>{
         radial(0,-20,140,'#fff0a47d');box('#725348',-87,-5,174,12);box('#ffe6a7',-82,-45,78,39);box('#f5d49a',4,-45,78,39)
         stroke('#71454a',2,0,-45,0,-7);ring(0,-25,31,12,'#fff8cd',2)
         for(let j=0;j<3;j++){const x=-48+j*48;stroke('#8d5b48',1.5,x,-36,x+16,-23,x,-10);ellipse('#fff1b2',x+16,-23,2.8,2.8)}
         for(const x of [-68,68])ellipse('#fff6ca',x,-25,5,5)
       })
    }
 }
}
