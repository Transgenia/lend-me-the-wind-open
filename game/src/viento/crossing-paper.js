import {paintWaterVisit} from './visits/water-paper.js'
import {paintAirVisit} from './visits/air-paper.js'
import {paperCurrent} from './visits/breeze-paper.js'
import {paintStarVisit} from './visits/stars-paper.js'
import {paperKeel} from './visits/anchor.js'
import {paperHelm} from './helm-frame.js'
import {landfallPaper} from './landfalls/paper.js'
import {leapPose} from '../stance.js'
import {paperRoll,paperSeat} from './seats.js'
import {inkField} from './sidereal.js'
import {scoutOverWater} from './bird-flight.js'
import {constellations} from './star-charts.js'
import {tepicPaper} from './horizon-paper.js'
import {planetScale} from './planet-scale.js'
import {chartMotion} from './idle-planets.js'
import {paperOrbit} from './idle-planets-paper.js'

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(a,b,u)=>a+(b-a)*u
const ease=(v,a,b)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
const sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2

// A set of separate cut-paper planets sits in the horizon, like a route you can steer toward.
export function paperCrossing(c,tools={}){
  const cream='#fff4cb',gold='#ffc765',rust='#c85239',wood='#653044',mint='#93f6df',pink='#eb94c3'
  const use=(name,...args)=>{if(typeof tools[name]==='function')return tools[name](...args)}
  const underKeel=inkField(c)
  const wind=paperCurrent(c)
  let lastX=null,flowDir=1
  function oval(color,x,y,rx,ry=rx,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=color;c.fill()
  }
  function line(color,size,...p){
    c.strokeStyle=color;c.lineWidth=size;c.lineCap='round';c.lineJoin='round'
    c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.stroke()
  }
  function cut(color,...p){
    c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=color;c.fill()
  }
  function ring(x,y,rx,ry,color,width=2){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function drawPort(port,x,y,r,t,active,later=false,motion=null){
    const id=clamp(Number(port.id)||0,0,8),pulse=active?1+.045*sin(t*3):1
    c.save();c.translate(x,y);c.scale(pulse,pulse*1.16)
    if(later)c.globalAlpha=.7
    // The alignment halo belongs to the helm. Only the world inside it moves.
    if(active){glow(0,0,r*2.75,'#ffd67a84');ring(0,0,r*1.64,r*.76,'#fff0b6',2.4)}
    if(motion){
      c.translate(motion.x*r,-motion.y*r)
      paperOrbit(c,motion,r,true)
      c.save();c.rotate(-motion.roll)
      c.transform(motion.scale,.16*motion.pitch,-.24*motion.yaw,motion.scale,0,0)
    }
    const colors=[['#4b456c','#ca7453','#ebaa68'],['#4a4770','#c96d53','#e8a765'],['#1e586b','#278d8a','#70d8c2'],['#4c3b64','#a45657','#d9895e'],['#56436d','#825c89','#ce8cc8'],['#563a5d','#a34d58','#ee9058'],['#175665','#ce824a','#ffdda2'],['#214d62','#4b9292','#f6d38b'],['#812f31','#c25c40','#f7a04a']][id]
    if(motion){c.save();c.rotate(-motion.cant);c.scale(1,1-motion.open)}
    ring(0,0,r*1.5,r*.7,'#f4d59895',1.2)
    for(let j=0;j<11;j++){
      const a=j*TAU/11+t*.025,xx=cos(a)*r*1.51,yy=sin(a)*r*.7
      oval(j%2?'#fff0cc':'#99e3d3',xx,yy,1.2,1.1)
    }
    if(motion)c.restore()
    // Floating paper globe with a folded lower edge.
    c.beginPath();c.ellipse(0,0,r,r*.59,0,0,TAU);c.fillStyle=colors[0];c.fill()
    c.save();c.beginPath();c.ellipse(0,0,r,r*.59,0,0,TAU);c.clip()
    cut(colors[1],-r,-r*.08,-r*.69,-r*.31,-r*.38,-r*.12,0,-r*.34,r*.36,-r*.1,r*.7,-r*.29,r,-r*.13,r,r*.59,-r,r*.59)
    cut(colors[2],-r,-r*.1,-r*.55,-r*.23,-r*.2,-r*.13,.12*r,-r*.31,.52*r,-r*.1,.82*r,-r*.24,r,.07*r,r,.59*r,-r,.59*r)
    // Tiny paving arcs give each world its own colour and surface.
    for(let j=-2;j<=2;j++){
      const xx=j*r*.29
      line(id===2?'#a2f0db':'#e7bd81',Math.max(1,r*.018),xx,-r*.06,xx+j*r*.04,r*.43)
    }
    if(id===0){
      // Kite lane and a little sail over Amanecer.
      cut('#f4d987',-r*.1,-r*.2,r*.1,-r*.2,0,-r*.5)
      line(wood,1.2,0,-r*.48,0,r*.15)
      cut('#ee7944',-r*.48,r*.23,-r*.2,r*.23,-r*.13,r*.12,-r*.41,r*.12)
      cut('#ffe8b1',-r*.23,r*.13,-r*.05,r*.13,-r*.14,-r*.04)
    }else if(id===1){
      for(let j=-1;j<=1;j++){
        const xx=j*r*.38
        cut('#71414b',xx-r*.14,-r*.04,xx-r*.1,-r*.29,xx,-r*.39,xx+r*.1,-r*.29,xx+r*.14,-r*.04)
        cut('#efae57',xx-r*.12,-r*.05,xx-r*.08,-r*.26,xx,-r*.34,xx+r*.08,-r*.26,xx+r*.12,-r*.05)
        oval(wood,xx,-r*.02,r*.14,r*.04)
      }
    }else if(id===2){
      for(let j=-1;j<=1;j++){
        c.beginPath();c.ellipse(j*r*.43,r*.13,r*.31,r*.14,0,0,TAU);c.strokeStyle='#9df2dc';c.lineWidth=Math.max(1,r*.028);c.stroke()
        oval('#67d7c3',j*r*.43,r*.13,r*.24,r*.07)
      }
      for(let j=0;j<3;j++)line('#b0f0de',1.2,-r*.7+j*r*.45,r*.3,-r*.45+j*r*.45,r*.27)
    }else if(id===3){
      cut('#dba26a',-r*.73,-r*.15,-r*.57,-r*.28,-r*.38,-r*.15,-r*.2,-r*.26,-r*.02,-r*.15,r*.18,-r*.29,r*.4,-r*.12,r*.58,-r*.23,r*.75,-r*.08,r*.69,r*.39,-r*.69,r*.39)
      oval('#8d4b4b',r*.53,-r*.05,r*.17,r*.17);oval('#f5d99b',r*.53,-r*.05,r*.12,r*.12)
      line(inkColor(),1,0,-r*.05,0,-r*.16);line(inkColor(),1,0,-r*.05,r*.08,r*.01)
    }else if(id===4){
      line('#624154',Math.max(2,r*.05),0,r*.29,0,-r*.39)
      for(let j=0;j<10;j++){
        const a=j*2.4,xx=cos(a)*r*.39,yy=-r*.26+sin(a)*r*.21
        oval(j%2?'#e8a5dc':'#ad83d0',xx,yy,r*.15,r*.074,a)
        oval('#ffd998',xx+r*.055,yy-r*.025,r*.025,r*.02)
      }
      for(let j=0;j<4;j++)oval('#eda9d8',-r*.5+j*r*.27,r*.35+sin(t+j)*r*.012,r*.034,r*.022)
    }else if(id===6){
      use('house',0,r*.23,r*.014,true,'#df9958',true)
      use('jacaranda',-r*.56,r*.15,r*.009)
     }else if(id===8){
      cut('#ffcc8a',-r*.31,r*.37,-r*.216,-r*.38,r*.216,-r*.38,r*.31,r*.37)
      cut('#8d4539',-r*.36,-r*.32,0,-r*.622,r*.36,-r*.32)
      c.save();c.translate(0,-r*.24);c.rotate(-t*.42)
      for(let k=0;k<4;k++){
        line('#472c33',Math.max(1,r*.054),0,0,0,-.649*r)
        cut('#fff2c9',0,-r*.216,-.146*r,-.216*r,-.146*r,-.622*r,0,-.622*r)
        c.rotate(Math.PI/2)
      }
      c.restore()
      oval('#903c2c',0,-r*.24,.064*r,.064*r)
    }else if(id===7){
      // Ventanas: a calm cliff-top light with a glass lantern and low balconies.
      cut('#d7a86e',-r*.78,r*.34,-r*.52,r*.17,-r*.18,r*.29,r*.18,r*.17,r*.54,r*.34)
      cut('#4f6970',-r*.24,r*.29,-r*.16,-r*.34,r*.16,-r*.34,r*.24,r*.29)
      cut('#e1c88d',-r*.29,-r*.34,0,-r*.56,r*.29,-r*.34)
      cut('#366b7b',-r*.19,r*.27,-r*.13,-r*.29,r*.13,-r*.29,r*.19,r*.27)
      line('#fff3c5',Math.max(1.2,r*.045),0,-r*.5,0,r*.27)
      oval('#fff1b5',0,-r*.38,r*.11,r*.08)
      for(const side of [-1,1]){
        line('#85b8b8',Math.max(1,r*.035),side*r*.23,-r*.04,side*r*.44,-r*.04,side*r*.55,r*.03)
        for(let j=0;j<3;j++)line('#7a5962',Math.max(1,r*.021),side*(r*.3+j*r*.07),-r*.05,side*(r*.3+j*r*.07),r*.1)
      }
    }else{
      oval('#ffdb80',0,-r*.22,r*.23,r*.23);oval('#75495e',r*.11,-r*.25,r*.22,r*.24)
      cut('#d4764b',-r*.7,r*.36,-r*.55,r*.1,-r*.4,r*.34,-r*.56,r*.49)
      cut('#faad57',-r*.75,r*.31,-r*.58,r*.06,-r*.43,r*.3,-r*.59,r*.44)
    }
    c.restore()
    cut(colors[0],-r*.91,r*.06,-r*.58,r*.39,0,r*.5,r*.6,r*.36,r*.92,r*.03,r*.76,r*.56,-r*.72,r*.57)
    line('#edb979',Math.max(1,r*.024),-r*.74,r*.37,-r*.37,r*.46,0,r*.49,r*.39,r*.43,r*.72,r*.34)
    for(let j=0;j<5;j++)oval(j%2?'#ffd37a':'#62cdb6',-r*.56+j*r*.28,r*.57,Math.max(1,r*.024),Math.max(1,r*.02))
    if(later){
      c.beginPath();c.ellipse(0,0,r*1.03,r*.61,0,0,TAU)
      c.fillStyle='#7e89965c';c.fill()
    }
    if(id===0){
      c.save();c.translate(0,-r*.79);c.rotate(-.21)
      cut('#cb443f',-.33*r,0,0,-.44*r,.33*r,0,0,.43*r)
      cut('#ffca7d',-.33*r,0,0,-.44*r,0,0,.33*r,0,0,.43*r,0,0)
      line('#f6e3a3',1.2,0,.46*r,.07*r,.59*r,-.08*r,.72*r)
      c.restore()
    }else if(id===2){
      ring(0,-.41*r,.49*r,.49*r,'#ea9d59',r*.09)
      for(let j=0;j<5;j++){
        const a=t*.31+j*PI/5,dx=.49*r*cos(a),dy=.49*r*sin(a)
        line('#db9b65',r*.04,dx,-.41*r+dy,-dx,-.41*r-dy)
      }
    }else if(id===3){
      oval('#8c454b',0,-.36*r,.49*r,.49*r);oval('#ffe290',0,-.36*r,.416*r,.416*r)
      line('#493045',Math.max(1.1,r*.062),0,-.68*r,0,-.36*r,-.27*r,-.36*r)
    }else if(id===4){
      for(let j=-1;j<=1;j++)line(wood,r*.08,0,.02*r,j*.43*r,-.57*r)
      for(let j=0;j<15;j++){
        const a=j*2.4
        oval(j%2?'#bb81dc':'#eeb4eb',cos(a)*r*.48,(-.58+sin(a)*.23)*r,r*.22,r*.126,a*.06)
      }
     }else if(id===8){
      cut('#ffcc8a',-r*.31,r*.37,-r*.216,-r*.38,r*.216,-r*.38,r*.31,r*.37)
      cut('#8d4539',-r*.36,-r*.32,0,-r*.622,r*.36,-r*.32)
      c.save();c.translate(0,-r*.24);c.rotate(-t*.42)
      for(let k=0;k<4;k++){
        line('#472c33',Math.max(1,r*.054),0,0,0,-.649*r)
        cut('#fff2c9',0,-r*.216,-.146*r,-.216*r,-.146*r,-.622*r,0,-.622*r)
        c.rotate(Math.PI/2)
      }
      c.restore()
      oval('#903c2c',0,-r*.24,.064*r,.064*r)
    }else if(id===7){
      c.save();c.globalAlpha=.72
      line('#fff0ba',1.3,r*.16,-r*.34,r*.76,-r*.5,r*.91,-r*.33)
      line('#fff0ba',1.1,-r*.16,-r*.34,-r*.76,-r*.5,-r*.91,-r*.33)
      for(let j=0;j<4;j++)oval('#fff3bd',-r*.64+j*r*.38,r*.42,1.5,1.2)
      c.restore()
    }
    // Narrow dock and its tied lantern make the planet readable at small scale.
    cut('#8a4b3d',-r*.29,r*.42,r*.29,r*.42,r*.18,r*.58,-r*.18,r*.58)
    line('#f3ca83',1.1,-r*.24,r*.46,r*.23,r*.46)
    if(motion){c.restore();paperOrbit(c,motion,r,false)}
    c.restore()
  }
  function inkColor(){return '#533747'}

  function drawSecretTrial(journey,t,w,h,horizon,boatY,short){
    const trial=journey.trial
    if(journey.to!==5||journey.leg!=='cross'||!trial)return
    const approach=clamp(trial.approach||0),clearance=clamp(trial.clearance||0),passed=!!trial.passed
    const x=w*(.5+.36*clamp(trial.x??journey.x??0,-1,1))
    const away=passed?clearance:0,alpha=passed?1-clearance:1
    if(alpha<=.015)return
    const y=mix(horizon+short*.035,boatY+short*.07,approach)+away*short*.1
    const size=short*(.54+.44*approach)*(1-.3*away)
    c.save();c.globalAlpha*=alpha
    if(trial.move==='jump'){
      // The second light folds the water into a bright paper ramp under the boat.
      const span=size*.19,crest=size*(.028+.028*approach)
      glow(x,y,short*(.045+.052*approach),'#fff1b989')
      c.beginPath();c.moveTo(x-span,y+crest*.6)
      c.bezierCurveTo(x-span*.53,y-crest*1.4,x+span*.41,y-crest*1.4,x+span,y+crest*.3)
      c.bezierCurveTo(x+span*.52,y+crest*.1,x-span*.45,y+crest*2.1,x-span,y+crest*.6)
      c.closePath();c.fillStyle='#ffe8a8';c.fill()
      line('#fff8d5',Math.max(1.4,short*.003),x-span*.86,y+crest*.16,x-span*.37,y-crest*.92,x+span*.36,y-crest*.9,x+span*.85,y+crest*.08)
      for(let j=-1;j<=1;j++){
        const dx=x+j*span*.46,dy=y+crest*(.2+Math.abs(j)*.44)
        c.beginPath();c.moveTo(dx,dy-short*.012);c.lineTo(dx+short*.009,dy);c.lineTo(dx,dy+short*.011);c.lineTo(dx-short*.009,dy);c.closePath();c.fillStyle=j===0?'#fff5c5':'#bce9dd';c.fill()
      }
      ring(x,y+short*.018,span*1.12,short*(.021+.012*approach),'#c5f1e57a',1.4)
    }else{
      // The third light sets a low garland of warm paper lanterns over the deck.
      const span=size*.23,top=boatY-short*(.16+.012*approach)+away*short*.045
      c.beginPath();c.moveTo(x-span,top);c.quadraticCurveTo(x,top+short*.019,x+span,top)
      c.strokeStyle='#74414b';c.lineWidth=Math.max(1.2,short*.002);c.stroke()
      c.beginPath();c.moveTo(x-span,top-1);c.quadraticCurveTo(x,top+short*.017,x+span,top-1)
      c.strokeStyle='#ffdfa0';c.lineWidth=Math.max(1,short*.0015);c.stroke()
      for(let j=-2;j<=2;j++){
        const f=j/2,px=x+f*span,py=top+short*.019*(1-f*f)
        line('#68434b',1,px,py,px,py+short*.012)
        const r=short*(.0075+(2-Math.abs(j))*.0008)
        glow(px,py+short*.021,r*2.3,'#ffd17575')
        oval(j%2?'#ffe4a1':'#fff1c4',px,py+short*.021,r,r*1.22)
        cut('#dc8851',px-r*.72,py+short*.015,px,py+short*.009,px+r*.72,py+short*.015,px+r*.54,py+short*.024,px-r*.55,py+short*.024)
      }
    }
    c.restore()
  }

  function aqueduct(w,h,short,p){
    const opacity=1-ease(p,.72,1);if(opacity<.01)return
    const y=h*.477,x0=w*.1,x1=w*.9,span=x1-x0,deck=y-short*.082
    c.save();c.globalAlpha*=opacity
    cut('#855052',x0,deck+short*.02,x1,deck+short*.02,x1,deck-short*.043,x0,deck-short*.043)
    line('#f1c080',Math.max(2,short*.004),x0,deck-short*.045,x1,deck-short*.045)
    for(let j=0;j<9;j++){
      const x=x0+span*j/8
      line(j%2?'#7d4951':'#98595b',Math.max(4,short*.012),x,deck-short*.037,x,y+short*.014)
      line('#e3aa73',Math.max(1,short*.002),x-short*.008,deck-short*.03,x-short*.008,y+short*.01)
    }
    for(const [a,b] of [[x0+span*.05,x0+span*.29],[x0+span*.29,x0+span*.71],[x0+span*.71,x1-span*.05]]){
      const mid=(a+b)*.5,base=y-short*.012,rise=short*.059
      c.beginPath();c.moveTo(a,base);c.quadraticCurveTo(a,base-rise,mid,base-rise);c.quadraticCurveTo(b,base-rise,b,base)
      c.strokeStyle='#dda878';c.lineWidth=Math.max(3,short*.009);c.lineCap='round';c.stroke()
      c.beginPath();c.moveTo(a+short*.012,base);c.quadraticCurveTo(a+short*.012,base-rise+short*.009,mid,base-rise+short*.009);c.quadraticCurveTo(b-short*.012,base-rise+short*.009,b-short*.012,base)
      c.strokeStyle='#69464c';c.lineWidth=Math.max(1,short*.003);c.stroke()
    }
    c.restore()
  }

  function reflectedMoons(ports,w,h,short,p,t){
    const opacity=ease(p,.02,.23)*(1-ease(p,.83,1));if(opacity<.01)return
    c.save();c.globalAlpha*=opacity
    for(let j=0;j<5;j++){
      const port=ports[j],x=w*(.5+.36*clamp(Number(port?.x)||0,-1,1)),y=h*.733-short*(.025*Math.abs(j-2)+.006*cos(j*1.7)),r=short*(.012+(j%2)*.0015)
      glow(x,y,r*3.5,j%2?'#ffe5aa80':'#d8f4eb7b');oval('#fff1c7',x,y,r,r*.86);oval('#7d7386',x+r*.33,y-r*.13,r*.67,r*.68)
      for(let k=0;k<7;k++){
        const yy=y+short*(.023+k*.027),width=short*(.007+(j+k)%4*.0024),dx=sin(t*.82+j*1.7+k*.72)*short*.009
        line(k%3?'#d7efe4a8':'#ffdfaaaf',Math.max(.8,short*.0016),x-width+dx,yy,x+width+dx,yy+sin(t+j+k)*short*.002)
      }
      for(let k=0;k<3;k++)ring(x+sin(t*.37+j+k)*short*.009,y+short*(.09+k*.045),short*(.015+k*.009),short*(.003+k*.001),j%2?'#fff0c35c':'#b9ead477',1)
    }
    c.restore()
  }

  function foldedMap(w,h,short,t,p){
    const open=ease(p,0,.9),opacity=1-ease(p,.73,1);if(open<.01||opacity<.01)return
    const x=w*.5,y=h*.755,width=short*(.11+.58*open),panel=width/5,fold=short*(.03+.035*open)
    c.save();c.globalAlpha*=opacity
    c.beginPath();c.moveTo(x-width*.54,y+fold*.45)
    for(let j=0;j<5;j++){
      const a=x-width*.5+j*panel,b=a+panel,top=y+sin(t*.22+j*.75)*fold*.14
      c.lineTo(a,top-fold*.8);c.lineTo(b,top+fold*.05)
    }
    c.lineTo(x+width*.54,y+fold*.6);c.lineTo(x+width*.51,y+fold*1.72);c.lineTo(x-width*.51,y+fold*1.72);c.closePath()
    c.fillStyle='#e7c894';c.fill();c.strokeStyle='#704852';c.lineWidth=Math.max(1,short*.0025);c.stroke()
    for(let j=0;j<5;j++){
      const cx=x-width*.4+(j+.5)*panel,top=y+sin(t*.22+j*.75)*fold*.14
      c.beginPath();c.moveTo(cx-panel*.49,top);c.lineTo(cx,top+fold*.22);c.lineTo(cx+panel*.49,top+fold*.08)
      c.strokeStyle=j%2?'#8d625b':'#fff0c5';c.lineWidth=Math.max(.8,short*.002);c.stroke()
      const s=Math.max(1.7,short*.0034)
      if(j===0){cut('#a85948',cx-s*2,top+fold*.72,cx,top+fold*.34,cx+s*2,top+fold*.72);line('#65404a',1,cx,top+fold*.34,cx,top+fold*1.34)}
      else if(j===1){for(let k=0;k<3;k++)oval('#d99c5c',cx+(k-1)*s*1.5,top+fold*(.81+(k%2)*.17),s,s*.75)}
      else if(j===2){for(let k=0;k<3;k++)ring(cx,top+fold*(.72+k*.22),s*(1.8-k*.28),s*.27,'#4f9b95',1)}
      else if(j===3){ring(cx,top+fold*.92,s*1.7,s*1.7,'#8a5860',1.2);line('#62444c',1.2,cx,top+fold*.92,cx,top+fold*.45)}
      else{for(let k=-1;k<=1;k++)oval('#9974a2',cx+k*s*1.2,top+fold*(.72+Math.abs(k)*.11),s*1.2,s*.75)}
    }
    for(let j=0;j<7;j++){
      const u=(j/7+t*.09)%1,px=x-width*.5+u*width,py=y+fold*(1.87+.12*sin(t+j))
      oval(j%2?'#fff1ce':'#b5e3d2',px,py,Math.max(1,short*.0024),Math.max(1,short*.0017))
    }
    c.restore()
  }

  function revealPorts(ports,w,h,short,t,p,index,focus){
    if(index<2||ports.length!==5)return
    const amount=index===2?ease(p,.03,.91):1
    for(const port of ports){
      if(!Number.isFinite(port?.x)||!Number.isFinite(Number(port?.id)))continue
      const x=w*(.5+.36*clamp(port.x,-1,1)),targetY=h*.31,land=ease(amount,.04,.97)
      const y=mix(h*.63+short*.04,targetY,land),base=Math.min(short*.052,w*.038)*planetScale(port.id,!!port.later)
      c.save();c.globalAlpha*=index===2?clamp(amount*1.45):1
      drawPort(port,x,y,base*(.48+.52*land),t,index===3&&focus===port.id,!!port.later)
      c.restore()
    }
  }

  function draw(journey,t,w,h){
    const u=clamp(journey.u),phase=u*u*(3-2*u),steer=clamp(journey.steer,-1,1)
    const from=journey.from??-1,to=journey.to??0,medium=journey.medium||'water'
    const ports=Array.isArray(journey.ports)?journey.ports:[]
    const jacaranda=from===4||to===4,stars=medium==='stars',air=medium==='air'
    const water=medium==='water'
    const revealData=journey.reveal
    const revealActive=!!revealData&&from===8&&water&&journey.leg==='choose'&&ports.length===5
    const revealIndex=revealActive?clamp(Math.round(revealData.index||0),0,3):-1
    const revealProgress=revealActive?clamp(Number(revealData.progress)||0):0
    const sceneClock=revealActive&&revealData.still?0:t
    const short=Math.min(w,h),horizon=h*.445,dawn=to>=from
    const shipX=clamp(journey.x??steer,-1,1),baseSx=w*(.5+.36*shipX*(1-(journey.to===4?0:.43*(journey.finalBeat||0))))
    if(lastX!==null){const dx=shipX-lastX;if(Math.abs(dx)>.00035)flowDir=Math.sign(dx)}
    else flowDir=to>=from?1:-1
    lastX=shipX
    const frame=paperHelm(w,h,t)
    let sx=baseSx,sy=frame.y+steer*short*.007
    if(revealActive&&revealIndex===0){
      const landing=ease(revealProgress,.08,.94)
      sx=mix(w*.72,baseSx,landing)
      sy=mix(h*.345,h*.63+steer*short*.007+sin(t*2.2)*short*.004,landing)
    }
    const boatK=frame.size,boatWidth=boatK*124,personK=frame.person
    const sunX=mix(w*.751,w*.234,phase),sunY=h*(dawn?.307:.281)
    const palette=stars?['#0c1939','#284270','#785879','#e79b88']:
      dawn?['#182d4b','#6e5477','#e98070','#ffd48b']:['#112746','#3d5077','#92718c','#f0b18d']
    c.save()
    const sky=c.createLinearGradient(0,0,0,horizon+h*.06)
    palette.forEach((color,j)=>sky.addColorStop(j/(palette.length-1),color))
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    const sunRadius=short*.034
    const sunGlow=c.createRadialGradient(sunX,sunY,0,sunX,sunY,short*.22)
    sunGlow.addColorStop(0,stars?'#bcefff87':'#ffcf7b9c');sunGlow.addColorStop(1,'#ffc46600')
    c.fillStyle=sunGlow;c.fillRect(sunX-short*.22,sunY-short*.22,short*.44,short*.44)
    oval(stars?'#d8f8ff':'#fff0bc',sunX,sunY,sunRadius,sunRadius)
    for(let j=0;j<56;j++){
      const x=((j*137.507+t*short*(j%3+1)*.0016)%(w+18))-9
      const y=(j*83.17)%(h*.39)
      if(stars||j%7===0)use('star',x,y,1.1+(j%4)*.38,j%3?cream:mint)
      else oval('#fff5dcad',x,y,.9,.9)
    }
    // River or night-water occupies only the lower crossing. The jacaranda route
    // keeps its blue current, then layers pink petals and their broken reflections.
    if(water){
      const waterTop=h*.477
      const river=c.createLinearGradient(0,waterTop,0,h)
      if(stars){river.addColorStop(0,'#8b718e');river.addColorStop(.22,'#435c80');river.addColorStop(.6,'#214561');river.addColorStop(1,'#102942')}
      else if(jacaranda){river.addColorStop(0,'#e1a0a5');river.addColorStop(.13,'#3c8e98');river.addColorStop(.55,'#246b7a');river.addColorStop(1,'#193a58')}
      else {river.addColorStop(0,'#efb186');river.addColorStop(.14,'#328994');river.addColorStop(.55,'#216477');river.addColorStop(1,'#123451')}
      c.fillStyle=river;c.fillRect(0,waterTop,w,h-waterTop)
      tepicPaper(c,w,h,t,{horizon:.477,shift:shipX,house:true,planets:[]})
      for(let j=0;j<17;j++){
        const x=w*(.775-.053*shipX)+short*.009*sin(t+2.15*j),y=waterTop+short*(.008+.008*j)
        const span=short*(.006+.0012*j)
        line('rgba(255,205,126,'+(.51-.025*j)+')',1.8,x-span,y,x+span,y+.1)
      }
      // Sunlight and current run in long, hand-cut ribbons across the water.
      for(let j=0;j<18;j++){
        const q=j/17,y=waterTop+short*(.02+q*.53)
        const spread=short*(.018+q*.12),x=sunX+sin(t*.45+j*.79)*spread*.62
        const span=spread*(.42+.2*sin(t+j*1.5))
        line(j%3?'#f9d19b75':'#fff0c9ae',1.3+q*2.2,x-span,y,x-span*.28,y+sin(t*1.6+j)*2,x+span*.56,y,x+span,y+sin(t+j)*1.8)
      }
      if(revealActive&&revealIndex===0)aqueduct(w,h,short,revealProgress)
      if(revealActive&&revealIndex===1)reflectedMoons(ports,w,h,short,revealProgress,sceneClock)
      if(revealActive&&revealIndex>=2)foldedMap(w,h,short,sceneClock,revealIndex===2?revealProgress:1)
      for(let j=0;j<28;j++){
        const q=j/28,y=waterTop+short*(.018+q*.59)
        const period=w+short*.62
        const x=(((j*71.3+flowDir*t*short*(.023+j*.0018))%period+period)%period)-short*.24
        const span=short*(.022+(j%5)*.012)
        line(j%4?'#b8f0e2a0':'#ffe5b5bf',1+(j%3)*.48,x,y,x+span*.42,y+sin(t*2+j)*1.8,x+span,y-sin(t+j)*1.2)
      }
      if(jacaranda){
        for(let j=0;j<32;j++){
          const x=((j*.137+flowDir*t*.013*(j%2?1:-1)+1.3)%1.18-.09)*w
          const y=waterTop+short*(.08+(j%7)*.036)+sin(t*.72+j)*3
          const tilt=.26*sin(t+j*1.9),s=short*(.006+(j%3)*.0014)
          c.save();c.translate(x,y);c.rotate(tilt)
          cut(j%3?'#e8a4d1':'#fff0d7',-s,0,0,-s*.55,s*1.4,-s*.1,s*.7,s*.45)
          c.restore()
          line('#e6b0d555',1.1,x-s*1.2,y+short*.026,x+s*1.5,y+short*.026)
        }
        for(const side of [-1,1]){
          const x=side<0?w*.064:w*.954,y=waterTop-short*.002
          oval('#352c46',x,y,short*.056,short*.009);use('jacaranda',x,y,short*.00067)
          use('lamp',x+side*short*.031,y-short*.048,short*.00025)
          use('flowers',x-side*short*.034,y-short*.014,short*.00034)
          // Broken purple reflections hang below each flowering bank.
          for(let j=0;j<9;j++){
            const yy=waterTop+short*(.018+j*.016),xx=x+sin(t*.42+j*.7)*short*(.006+j*.0015)
            const len=short*(.008+(j%3)*.003)
            line(j%2?'#d895d26a':'#f0b4d77a',1.1,xx-len,yy,xx+len,yy+sin(t+j)*.8)
          }
        }
      }
    }else if(air){
      wind(journey,t,w,h,sx,sy+frame.offset,boatWidth,frame.angle+steer*.075)
    }else if(stars){
      // Deep space stays continuous to the bottom; only sparse stars and links remain.
      const deep=c.createLinearGradient(0,h*.12,0,h)
      deep.addColorStop(0,'#151d49');deep.addColorStop(.5,'#1a254c');deep.addColorStop(1,'#101b3b')
      c.fillStyle=deep;c.fillRect(0,0,w,h)
      const nebula=c.createRadialGradient(w*(.72-.16*phase),h*.51,2,w*(.72-.16*phase),h*.51,short*.42)
      nebula.addColorStop(0,'#a180cf32');nebula.addColorStop(.48,'#5479bd22');nebula.addColorStop(1,'#334c9700')
      c.fillStyle=nebula;c.fillRect(0,h*.12,w,h*.77)
      for(let j=0;j<45;j++){
        const x=((j*137.507+flowDir*t*short*.0017)%(w+14)+w+14)%(w+14)-7
        const y=(j*83.17)%h
        const tw=.55+.45*sin(t*1.4+j)
        if(j%5===0)use('star',x,y,1.3+tw*1.7,j%2?cream:mint)
        else oval('#d9e7ffb3',x,y,.7+tw*.55,.7+tw*.45)
      }
    }
    if(stars){
      const k=Math.min(short*.071,w*.084)
      for(const [j,path] of constellations.entries()){
        const x=w*(-.21+j*.324-.59*phase)+sin(.37*t+j)*k*.27
        const y=h*(j%2?.457:.72)+cos(j*1.63+t*.31)*k*.57
        if(x<-k*1.28||x>w+k*1.28)continue
        c.save();c.translate(x,y);c.rotate(.22*sin(j*1.53))
        line('#f3c96f87',1.1,...path.flatMap(([px,py])=>[k*px,-k*py]))
        path.forEach(([px,py],m)=>{
          const size=.068+.031*sin(j*2.73+m*.53+t*1.23)
          use('glow',px*k,-py*k,k*.28,'#ffbf5d8c')
          use('star',px*k,-py*k,size*k,cream)
        })
        c.restore()
      }
    }

    // The planet of departure stays at the edge, then recedes along a quiet,
    // luminous current toward the active port. A missing home origin stays blank.
    const sourceId=Number(journey.from),targetPort=ports.find(p=>Number(p?.id)===Number(to))||ports[0]
    if(journey.leg!=='choose'&&Number.isFinite(sourceId)&&sourceId>=0&&sourceId<=8&&sourceId!==to&&targetPort){
      const destination=clamp(Number(targetPort.x)||0,-1,1)
      const side=destination>0?-1:destination<0?1:(sourceId%2?-1:1)
      const sourceNorm=side*.78*(1-.26*phase),sourceX=w*(.5+.36*sourceNorm)
      const destinationX=w*(.5+.36*destination*(1-.91*(journey.approach||0)))
      const sourceY=h*(.31-.018*phase),destinationY=h*.31
      const p0=[sourceX,sourceY],p1=[mix(sourceX,destinationX,.28),h*.445],p2=[mix(sourceX,destinationX,.72),h*.445],p3=[destinationX,destinationY]
      const bezier=q=>{
        const v=1-q
        return [v*v*v*p0[0]+3*v*v*q*p1[0]+3*v*q*q*p2[0]+q*q*q*p3[0],v*v*v*p0[1]+3*v*v*q*p1[1]+3*v*q*q*p2[1]+q*q*q*p3[1]]
      }
      c.save();c.globalAlpha=.2*(1-.45*phase)
      c.beginPath();for(let n=0;n<=28;n++){const [x,y]=bezier(n/28);if(!n)c.moveTo(x,y);else c.lineTo(x,y)}
      c.strokeStyle=jacaranda?'#e5a9dc':'#f3d49e';c.lineWidth=Math.max(1.3,short*.002);c.lineCap='round';c.stroke()
      c.restore()
      const at=bezier(clamp(phase*.88+.06)),before=bezier(Math.max(0,phase*.88-.035)),after=bezier(Math.min(1,phase*.88+.035))
      line(jacaranda?'#f4bce9d8':'#ffe7b9d8',Math.max(2,short*.004),before[0],before[1],at[0],at[1],after[0],after[1])
      glow(at[0],at[1],short*.018,jacaranda?'#e7a7ef80':'#ffe0a280')
      const radius=Math.min(short*.052,w*(ports.length>5?.028:.038))*planetScale(sourceId,true)*(.72-.22*phase)
      c.save();c.globalAlpha=.8*(1-.48*phase)
      drawPort({id:sourceId,x:sourceNorm},sourceX,sourceY,radius,t,false,true)
      c.restore()
    }

    landfallPaper(c,journey,t,w,h,h*.477)
    // The arrival sequence withholds solid destinations until they rise from
    // the folded map; every other chart keeps the normal navigation coordinates.
    const motion=chartMotion(journey)
    if(revealActive)revealPorts(ports,w,h,short,sceneClock,revealProgress,revealIndex,journey.focus)
    else for(const port of ports){
      if(!Number.isFinite(port?.x)||!Number.isFinite(Number(port?.id)))continue
      const growth=journey.approach||0
      const x=w*(.5+.36*clamp(port.x,-1,1)*(1-.91*growth)),y=h*.31
      const later=!!port.later
      drawPort(port,x,y,Math.min(short*.052,w*(ports.length>5?.032:.038))*planetScale(port.id,later)*(1+(later?0:growth*.89)),t,journey.focus===port.id&&!later,later,motion?.id===port.id?motion:null)
    }

    // Boat x is the physical rudder coordinate, and remains exactly on its rail.
    const wakeY=sy+short*.033,bend=steer*short*.018
    if(water){
      c.save()
      if(revealActive&&revealIndex===0)c.globalAlpha*=ease(revealProgress,.43,.96)
      for(let j=0;j<8;j++){
        const back=sx-flowDir*(boatWidth*.32+j*short*.024),length=short*(.075+j*.018)
        line(j%3?'#a9ece0ae':'#fff3d7db',Math.max(1.1,2.8-j*.21),back,wakeY+j*short*.009,back-flowDir*length*.47,wakeY+j*short*.009+bend,back-flowDir*length,wakeY+j*short*.009-bend*.25)
      }
      for(let j=0;j<18;j++){
        const a=j*TAU/18+t*.53,x=sx+cos(a)*(boatWidth*.42+short*.013*sin(t*2+j)),y=wakeY+sin(a)*short*.033
        oval(j%3?'#fff2d8c9':'#c6f3e4d0',x,y,short*(.0035+j%3*.0012),short*.0028)
      }
      ring(sx,wakeY+short*.02,boatWidth*.56,short*.052,'#fff1d4a6',2)
      ring(sx,wakeY+short*.027,boatWidth*.68,short*.069,'#d9fbec68',1.2)
      if(revealActive&&revealIndex===0){
        const land=ease(revealProgress,.5,.93),tail=1-ease(revealProgress,.86,1)
        c.save();c.globalAlpha*=land*tail
        for(let j=0;j<4;j++){
          const q=(j+1)/4,r=boatWidth*(.38+q*.55),y=wakeY+short*.015+q*short*.026
          ring(sx,y,r,short*(.025+q*.027),j%2?'#fff1c99a':'#bff1e3a6',Math.max(1.1,2.4-q*.22))
        }
        for(let j=0;j<8;j++){
          const a=TAU*j/8+sin(sceneClock*1.1)*.06,px=sx+cos(a)*boatWidth*.71,py=wakeY+short*.02+sin(a)*short*.049
          oval(j%2?'#fff1c9':'#c9f2e4',px,py,short*.004,short*.0028)
        }
        c.restore()
      }
      c.restore()
    }else if(stars){
      underKeel(journey,t,sx,sy+short*.018,boatWidth*.53)
    }
    drawSecretTrial(journey,t,w,h,horizon,sy,short)
    const trial=journey.to===5&&journey.leg==='cross'?journey.trial:null
    const lift=trial?.move==='jump'?clamp(journey.air||0,0,.89)*short*.13:0
    const rideY=sy-lift
    if(lift>short*.008){
      c.save();c.globalAlpha=.34;c.translate(sx,sy+short*.018);c.scale(1,.2)
      oval('#182c44',0,0,boatWidth*.24,short*.026);c.restore()
    }
    const boatAngle=steer*.075+frame.angle-clamp(journey.air||0,0,.89)*.14
    use('glow',sx,rideY-short*.04,boatWidth*.39,stars?'#c3efff70':jacaranda?'#ee9bc779':'#ffc65d6c')
    const offsetY=frame.offset,roll=paperRoll(t,steer*.04)
    const cue=paperKeel(journey.still||revealActive||trial||journey.solo?null:journey.visit,w,h,sx,rideY,boatAngle,roll,offsetY,boatWidth)
    paintWaterVisit(c,water?cue:null,w,h)
    paintAirVisit(c,medium==='air'?cue:null,w,h)
    paintStarVisit(c,stars?cue:null,w,h)
    c.save();c.translate(sx,rideY);c.rotate(boatAngle)
    use('boat',0,offsetY,boatK,steer*.04,!!journey.patched,water)
    const rebound=leapPose(journey,true)
    const duck=trial?.move==='duck'?clamp(journey.duck||0):.86*(rebound?.bend||0)
    const ride={duck,seated:1,idle:journey.idle,deck:journey.deck,lean:-.42*boatAngle}
    const left=paperSeat(false,boatK,roll)
    use('child',left.x,offsetY+left.y,personK*(journey.solo?1.08:1.03),false,1,0,[21,-34],0,ride)
    if(!journey.solo){
      const right=paperSeat(true,boatK,roll)
      use('child',right.x,offsetY+right.y,personK*.88,true,-1,0,[22,-37],0,{
        ...ride,lean:-ride.lean,fan:true,size:.52,tilt:.98+steer*.11+sin(t*2.25)*.12})
    }
    c.restore()
    if(cue){
      cue.pass='front'
      if(water)paintWaterVisit(c,cue,w,h)
      else if(stars)paintStarVisit(c,cue,w,h)
      else if(medium==='air')paintAirVisit(c,cue,w,h)
    }
    const flight=scoutOverWater(journey,t)
    if(flight){
      use('glow',w*flight.x,h*flight.y,short*.047,'#ffe39b68')
      use('bird',w*flight.x,h*flight.y,short*.000575,flight.dir)
    }
    c.restore()
  }
  return draw
}
