import {firstBreeze} from '../first-breeze.js'
import {clamp} from '../tide.js'
const TAU=Math.PI*2,SPAN=TAU*6
const wrap=(x,at)=>((x-at+SPAN*.5)%SPAN+SPAN)%SPAN-SPAN*.5
const colors=['#c9784d','#55959a','#e0b66c','#a16478','#77a8a1']

function flag(c,x,y,s,color,phase,t){
  c.save();c.translate(x,y);c.rotate(.14*Math.sin(t*1.7+phase))
  c.beginPath();c.moveTo(-s*.52,0);c.lineTo(s*.52,0)
  c.quadraticCurveTo(s*.44,s*.62,0,s*.83)
  c.quadraticCurveTo(-s*.29,s*.43,-s*.52,0)
  c.closePath();c.fillStyle=color;c.fill()
  c.strokeStyle='#674448';c.lineWidth=Math.max(.7,s*.052);c.stroke()
  c.beginPath();c.moveTo(-s*.35,s*.1);c.lineTo(s*.23,s*.1+s*.12*Math.sin(t*1.5+phase))
  c.strokeStyle='#fff0cc';c.lineWidth=Math.max(.65,s*.045);c.stroke()
  c.restore()
}
function ray(c,x,y,r,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba(255,207,122,'+alpha+')');g.addColorStop(.44,'rgba(247,171,87,'+(alpha*.28)+')');g.addColorStop(1,'rgba(239,162,91,0)')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function window(c,p,lit,t){
  const u=clamp(p.unit||18,8,44),w=u*.45,h=u*.58
  c.save();c.translate(p.x,p.y)
  c.fillStyle='#7a463e';c.fillRect(-w*.62,-h*.61,w*1.24,h*1.22)
  c.fillStyle=lit?'#ffd276':'#70999a';c.fillRect(-w*.47,-h*.48,w*.94,h*.96)
  c.fillStyle='#62414a';c.fillRect(-w*.04,-h*.49,w*.08,h*.98)
  c.fillStyle='#fff0bd';c.fillRect(-w*.5,h*.49,w,h*.09)
  if(lit)ray(c,0,0,u*1.5,.42+.2*Math.sin(t*2.1))
  c.restore()
}
function featherMark(c,p,s,angle,t,progress,still){
  const lift=still?0:s*.72*Math.sin(Math.PI*progress),flap=still?0:.18*Math.sin(t*4.3)
  c.save();c.translate(p.x,p.y-lift);c.rotate(angle+flap);c.scale(s,s)
  c.beginPath();c.moveTo(-.58,0);c.quadraticCurveTo(-.24,-.56,.45,-.19)
  c.quadraticCurveTo(.24,.05,.58,.12);c.quadraticCurveTo(.06,.48,-.58,0)
  c.closePath();c.fillStyle='#0c6470';c.fill();c.strokeStyle='#68444a';c.lineWidth=.065;c.stroke()
  c.beginPath();c.moveTo(-.58,0);c.quadraticCurveTo(-.03,.12,.56,.1)
  c.strokeStyle='#f1e2c0';c.lineWidth=.052;c.stroke()
  for(let j=0;j<5;j++){
    const x=-.31+j*.17,y=.02+j*.018
    c.beginPath();c.moveTo(x,y);c.lineTo(x+.14,y-.16);c.strokeStyle=j%2?'#68a9a4':'#d6c59f';c.lineWidth=.035;c.stroke()
  }
  c.beginPath();c.moveTo(.44,-.18);c.lineTo(.78,-.23);c.lineTo(.52,-.07);c.closePath();c.fillStyle='#f1ddb5';c.fill()
  c.restore()
}
function breadTicket(c,p,s,t,progress,still){
  const lift=still?0:s*.58*Math.sin(Math.PI*progress),tilt=still?0:.1*Math.sin(progress*TAU)
  c.save();c.translate(p.x,p.y-lift);c.rotate(tilt);c.scale(s,s)
  c.fillStyle='#61454a';c.fillRect(-.39,-.52,.78,1.04)
  c.fillStyle='#f2dfb5';c.fillRect(-.34,-.49,.68,.96)
  c.beginPath();c.moveTo(.14,-.49);c.lineTo(.34,-.29);c.lineTo(.14,-.29);c.closePath();c.fillStyle='#d5b57f';c.fill()
  c.strokeStyle='#8b5a4d';c.lineWidth=.038;c.strokeRect(-.28,-.39,.56,.34)
  c.beginPath();c.moveTo(-.2,-.18);c.quadraticCurveTo(-.23,-.34,0,-.32);c.quadraticCurveTo(.24,-.3,.2,-.17);c.quadraticCurveTo(0,-.05,-.2,-.18)
  c.fillStyle='#c57c50';c.fill();c.strokeStyle='#73474a';c.lineWidth=.032;c.stroke()
  for(let j=-1;j<=1;j++){
    c.beginPath();c.moveTo(j*.06,-.275);c.lineTo(j*.052,-.24);c.strokeStyle='#f4d79f';c.lineWidth=.025;c.stroke()
  }
  c.fillStyle='#6f5353';c.fillRect(-.21,.04,.42,.035);c.fillRect(-.21,.14,.27,.025)
  c.restore()
}
function ticketSignal(c,r,effect,t,{w,h,point,still}){
  if(!effect)return
  const progress=still?1:clamp(effect.age/4),start=point(-15.31,-2.76,.35)
  const x=-15.31+(3.51+15.31)*progress,z=-2.76+(-1.02+2.76)*progress
  const end=point(x,z,1.45+1.45*Math.sin(Math.PI*progress))
  const shown=p=>p.x>-16&&p.x<w+16&&p.y>-18&&p.y<h+18
  if(shown(start)&&shown(end)){
    c.beginPath();c.moveTo(start.x,start.y)
    c.quadraticCurveTo((start.x+end.x)*.5,Math.min(start.y,end.y)-Math.min(h*.19,Math.abs(end.x-start.x)*.11),end.x,end.y)
    c.strokeStyle='#ffdfa0a8';c.lineWidth=Math.max(1.2,(end.unit||16)*.025);c.lineCap='round';c.stroke()
  }else if(shown(start)){
    c.beginPath();c.moveTo(start.x,start.y);c.quadraticCurveTo(start.x+Math.sign(3.51+15.31)*start.unit*1.8,start.y-start.unit*.7,start.x+Math.sign(3.51+15.31)*start.unit*3.1,start.y-start.unit*1.35)
    c.strokeStyle='#ffdfa08c';c.lineWidth=Math.max(1.2,(start.unit||16)*.025);c.lineCap='round';c.stroke()
  }
  if(shown(end)){
    const radius=clamp((end.unit||16)*.19,3,10)
    ray(c,end.x,end.y,Math.max(9,radius*3),.43+.4*Math.sin(Math.PI*progress))
    c.save();c.translate(end.x,end.y);c.rotate(Math.PI/4+t*.28)
    c.fillStyle='#fff0b9';c.fillRect(-radius*.5,-radius*.5,radius,radius)
    c.strokeStyle='#8c584a';c.lineWidth=.8;c.strokeRect(-radius*.5,-radius*.5,radius,radius);c.restore()
  }
}
export function paper(c,r,t,{w,h,interior,orbit,point,still}){
  const time=still?0:t
  const gift=firstBreeze(r.quay,still)
  c.save()
  if(interior){
    const back=point(0,-3.28,3.7),s=clamp((back.unit||26)*.38,9,24)
    if(back.x>-s&&back.x<w+s&&back.y>-s&&back.y<h+s){
      // A hanging loft sail receives the small turning shadow of the mill.
      c.save();c.translate(back.x,back.y)
      c.fillStyle='#60434b';c.fillRect(-s*1.3,-s*.92,s*2.6,s*.12)
      c.beginPath();c.moveTo(-s*.94,-s*.82);c.lineTo(s*.82,-s*.82);c.lineTo(s*.27,s*1.28);c.closePath()
      c.fillStyle='#f2e4c8';c.fill();c.strokeStyle='#886357';c.lineWidth=1.5;c.stroke()
      c.beginPath();c.moveTo(s*.22,-s*.68);c.lineTo(s*.64,-s*.63);c.lineTo(s*.31,s*.62);c.lineTo(s*.04,s*.63);c.closePath()
      c.fillStyle='#d2b583';c.fill()
      if(gift.mill){
        c.save();c.translate(-s*.65,-s*.08);c.rotate(gift.spin*.62)
        c.fillStyle='#694e54a8'
        for(let j=0;j<4;j++){
          c.save();c.rotate(j*Math.PI/2)
          c.beginPath();c.moveTo(-s*.055,0);c.lineTo(s*.055,0);c.lineTo(s*.105,s*.58);c.lineTo(0,s*.75);c.lineTo(-s*.105,s*.58);c.closePath();c.fill()
          c.restore()
        }
        c.beginPath();c.arc(0,0,s*.1,0,TAU);c.fillStyle='#edbd7c';c.fill()
        c.restore()
      }
      c.restore()
    }
    c.restore();return
  }

  const xs=[-3.06,-2.28,-1.44,-.6,.24,1.08,1.92,2.67],z=-1.68
  if(xs.some(x=>Math.abs(wrap(x,r.x))>7)) {c.restore();return}
  const p=xs.map((x,i)=>point(x,z,2.18+.12*Math.cos(i*.9)))
  c.beginPath();c.moveTo(p[0].x,p[0].y)
  for(let j=1;j<p.length-1;j++){
    const mx=(p[j].x+p[j+1].x)*.5,my=(p[j].y+p[j+1].y)*.5
    c.quadraticCurveTo(p[j].x,p[j].y,mx,my)
  }
  c.lineTo(p.at(-1).x,p.at(-1).y)
  c.strokeStyle='#64454b';c.lineWidth=clamp((p[3].unit||20)*.016,.9,2.2);c.stroke()
  for(let j=0;j<5;j++){
    const u=(j+1)/6,index=u*(p.length-1),a=Math.floor(index),f=index-a
    const q={x:p[a].x+(p[a+1].x-p[a].x)*f,y:p[a].y+(p[a+1].y-p[a].y)*f,unit:p[a].unit+(p[a+1].unit-p[a].unit)*f}
    const s=clamp(q.unit*.19,4,12)
    flag(c,q.x,q.y+2,s,colors[j],j,time)
  }

  const featherEffect=r.effect?.bit===1&&r.effect.zone==='globe'?r.effect:null
  const ticketEffect=r.effect?.bit===4&&r.effect.zone==='globe'?r.effect:null
  const feather=point(4.31,1.21,.27),featherSize=clamp((feather.unit||18)*.28,5,17)
  if((r.found&1)&&Math.abs(wrap(4.31,r.x))<7)featherMark(c,feather,featherSize,.42,time,featherEffect?clamp(featherEffect.age/4):1,still)
  const ticket=point(-15.31,-2.76,.24),ticketSize=clamp((ticket.unit||18)*.28,5,17)
  if((r.found&4)&&Math.abs(wrap(-15.31,r.x))<7)breadTicket(c,ticket,ticketSize,time,ticketEffect?clamp(ticketEffect.age/4):1,still)
  if(ticketEffect)ticketSignal(c,r,ticketEffect,time,{w,h,point,still})
  const mill=point(-3.28,.44,3.55),baker=point(2.67,.44,2.65)
  if(Math.abs(wrap(-3.28,r.x))<7){
    window(c,mill,gift.mill,time)
    if(r.near?.id==='mill')ray(c,mill.x,mill.y,Math.max(9,mill.unit*.54),.28)
  }
  if(Math.abs(wrap(2.67,r.x))<7){
    window(c,baker,gift.baker,time)
    if(r.near?.id==='baker')ray(c,baker.x,baker.y,Math.max(9,baker.unit*.54),.28)
  }

  // A small mote travels the roof thread at the instant a gift is carried.
  if(gift.signal>0){
    const u=gift.path,xf=-3.06+u*5.73
    const pt=point(xf,z-.04,2.18+.12*Math.sin(u*Math.PI))
    ray(c,pt.x,pt.y,clamp(pt.unit*.39,6,22),gift.signal*(.5+.35*Math.sin(Math.PI*gift.progress)))
    const size=clamp(pt.unit*.1,2.7,7.5)*gift.signal
    c.save();c.translate(pt.x,pt.y);c.rotate(Math.PI/4+Math.sin(time*3)*.06)
    c.fillStyle='#ffe6a7';c.fillRect(-size*.53,-size*.53,size*1.06,size*1.06)
    c.strokeStyle='#a7654b';c.lineWidth=.8;c.strokeRect(-size*.53,-size*.53,size*1.06,size*1.06)
    c.restore()
  }

  const vent=point(3.51,-1.02,.15),unit=clamp(vent.unit||18,8,40),ss=unit*.23
  if(Math.abs(wrap(3.51,r.x))<7&&vent.x>-ss&&vent.x<w+ss&&vent.y>-ss&&vent.y<h+ss){
    c.save();c.translate(vent.x,vent.y)
    c.fillStyle='#81483f';c.fillRect(-ss*.48,-ss*.42,ss*.96,ss*.42)
    c.fillStyle='#c0784e';c.fillRect(-ss*.55,-ss*.51,ss*1.1,ss*.12)
    c.fillStyle='#65414a';c.fillRect(ss*.22,-ss*.78,ss*.21,ss*.41)
    c.fillStyle='#ae5a44';c.fillRect(ss*.17,-ss*.83,ss*.31,ss*.1)
    if(gift.baker){
      ray(c,-ss*.15,-ss*.19,ss*1.55,gift.heat*(.36+.15*Math.sin(time*2.4)))
      for(let j=0;j<2;j++){
        const f=(time*.22+j*.49)%1,ox=-ss*.12+j*ss*.23
        c.beginPath();c.moveTo(ox,-ss*.67-f*ss*.88)
        c.bezierCurveTo(ox+ss*.27,-ss*.88-f*ss*.88,ox-ss*.22,-ss*1.05-f*ss*.88,ox+ss*.06,-ss*1.25-f*ss*.88)
        c.strokeStyle=j?'#d6d0bb':'#fff0c7';c.lineWidth=Math.max(.8,unit*.014);c.stroke()
      }
    }
    c.restore()
  }
  c.restore()
}
