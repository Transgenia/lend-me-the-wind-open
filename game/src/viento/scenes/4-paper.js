const {sin,cos,abs,hypot,PI}=Math
const R=6,wrap=x=>((x+PI*R)%(2*PI*R)+2*PI*R)%(2*PI*R)-PI*R
const channelZ=x=>1.48+.29*sin(x/R*3+.18)+.115*sin(x/R*7)
const waterZ=x=>1.48+.29*sin(x/R*3+.18)+.115*sin(x/R*7)+.36+.056*cos(4*x/R)+.12
const lilac=['#7454aa','#9473c5','#b998dc','#d7b3eb']

function blossom(c,x,y,r,turn,light='#ffd58e'){
  c.save();c.translate(x,y);c.rotate(turn)
  for(let j=0;j<5;j++){
    const a=j*2*PI/5
    c.fillStyle=lilac[j%lilac.length]
    c.beginPath();c.moveTo(0,0)
    c.quadraticCurveTo(Math.cos(a+.12)*r*.92,Math.sin(a+.12)*r*.92,Math.cos(a+.38)*r,Math.sin(a+.38)*r)
    c.quadraticCurveTo(Math.cos(a+.58)*r*.34,Math.sin(a+.58)*r*.34,0,0);c.fill()
  }
  c.fillStyle=light;c.beginPath();c.ellipse(0,0,r*.13,r*.11,0,0,2*PI);c.fill()
  c.restore()
}

function station(c,p,t,activity,progress){
  const scale=p.unit,wind=activity,phase=t*.78
  c.save();c.translate(p.x,p.y);c.scale(scale,-scale)
  c.globalAlpha*=Math.max(.17,Math.min(1,1-Math.max(0,p.depth-.18)*.73))
  // Low cantera-and-wood sill: it sits beside the water rather than replacing it.
  c.fillStyle='#553b50';c.beginPath();c.moveTo(-.83,.01);c.lineTo(.83,.01);c.lineTo(.75,.15);c.lineTo(-.75,.15);c.closePath();c.fill()
  c.fillStyle='#9c796d';c.fillRect(-.76,.16,1.52,.055)
  c.fillStyle='#392b45';c.beginPath();c.ellipse(0,.235,.42,.22,0,0,2*PI);c.fill()
  const water=c.createLinearGradient(0,.08,0,.35)
  water.addColorStop(0,'#51b1a7');water.addColorStop(.56,'#267c7b');water.addColorStop(1,'#194c61')
  c.fillStyle=water;c.beginPath();c.ellipse(0,.25,.345,.165,0,0,2*PI);c.fill()
  c.save();c.globalAlpha*=.25+.4*wind
  c.strokeStyle='#f5d48e';c.lineWidth=.018;c.beginPath();c.ellipse(.04+.05*sin(phase),.245,.16+.055*wind,.069,0,0,2*PI);c.stroke()
  c.strokeStyle='#b6eee0';c.lineWidth=.013;c.beginPath();c.moveTo(-.18,.23);c.quadraticCurveTo(-.02,.28,.14,.22);c.stroke();c.restore()
  if(progress&1){
    c.save();c.globalAlpha*=.52;c.strokeStyle='#a8d28a';c.lineWidth=.016
    c.beginPath();c.moveTo(-.11,.28);c.quadraticCurveTo(-.06,.19,.025,.18);c.moveTo(.025,.18);c.quadraticCurveTo(.09,.2,.13,.26);c.stroke();c.restore()
  }
  if(progress&2){
    c.save();c.globalAlpha*=.19+.13*activity;c.strokeStyle='#eac08a';c.lineWidth=.012
    c.beginPath();c.moveTo(-.08,.38);c.quadraticCurveTo(-.21,.48,-.12,.56);c.moveTo(.07,.39);c.quadraticCurveTo(.19,.48,.1,.57);c.stroke();c.restore()
  }
  if(progress&4){
    c.save();c.globalAlpha*=.42;c.fillStyle='#ffdc9a';c.beginPath();c.ellipse(.18,.24,.037,.012,-.24,0,2*PI);c.fill();c.restore()
  }
  c.strokeStyle='#714d4c';c.lineWidth=.065;c.lineCap='round'
  c.beginPath();c.moveTo(-.58,.18);c.lineTo(-.43,1.14);c.quadraticCurveTo(0,1.34,.43,1.14);c.lineTo(.58,.18);c.stroke()
  c.strokeStyle='#cc9a6b';c.lineWidth=.027;c.beginPath();c.moveTo(-.43,1.14);c.quadraticCurveTo(0,1.34,.43,1.14);c.stroke()
  for(let j=-2;j<=2;j++){
    const x=j*.19,y=1.08+.2*(1-abs(j)/2)
    c.strokeStyle='#846052';c.lineWidth=.013;c.beginPath();c.moveTo(x,1.17);c.lineTo(x,y-.14);c.stroke()
    blossom(c,x+.025*sin(phase+j),y-.2,.105,.09*sin(phase*1.3+j*.7))
  }
  // One petal completes a slow arc from the hanging flowers into the basin.
  if(wind>.04){
    const u=(t*.19+.11)%1
    const x=.22*sin(phase*.72),y=.34+.64*(1-u)+.13*sin(PI*u)
    blossom(c,x,y,.085,.35+phase*.2,'#ffdda1')
    c.save();c.globalAlpha*=.22+.55*wind
    c.strokeStyle='#f2d59b';c.lineWidth=.014;c.beginPath();c.ellipse(0,.24,.12+.13*progress,.052+.044*progress,.03,0,2*PI);c.stroke();c.restore()
  }
  c.restore()
}

function flowerPress(c,p,t,activity,progress){
  c.save();c.translate(p.x,p.y);c.scale(p.unit,-p.unit)
  c.globalAlpha*=Math.max(.19,Math.min(1,1-Math.max(0,p.depth-.16)*.7))
  c.fillStyle='#554151';c.beginPath();c.moveTo(-.62,0);c.lineTo(.62,0);c.lineTo(.52,.13);c.lineTo(-.52,.13);c.closePath();c.fill()
  c.fillStyle='#916a60';c.fillRect(-.55,.16,1.1,.09)
  c.fillStyle='#4c3848';c.fillRect(-.41,.28,.82,.57)
  c.fillStyle='#b58b7a';c.fillRect(-.34,.33,.68,.46)
  c.fillStyle='#477775';c.fillRect(-.26,.38,.52,.36)
  c.strokeStyle='#d3a57e';c.lineWidth=.027
  for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(j*.19,.3);c.lineTo(j*.19,.86);c.stroke()}
  for(let j=-1;j<=1;j++)blossom(c,j*.2,.57,.09,.08*j,'#e8ca93')
  if(progress&4){
    c.strokeStyle='#f2d397';c.lineWidth=.014;c.beginPath();c.moveTo(-.23,.69);c.quadraticCurveTo(0,.77,.24,.69);c.stroke()
  }
  c.save();c.globalAlpha*=.18+.62*activity+.14*progress
  c.fillStyle='#f6dfaa';c.beginPath();c.moveTo(-.35,.31);c.lineTo(-.1,.34);c.lineTo(.11,.74);c.lineTo(-.2,.72);c.closePath();c.fill()
  c.restore();c.restore()
}

function interiorEcho(c,p,t,activity,progress,still){
  const scale=p.unit
  c.save();c.translate(p.x,p.y);c.scale(scale,-scale)
  c.globalAlpha*=Math.max(.19,Math.min(1,1-Math.max(0,p.depth-.15)*.7))
  // A high mobile casts a soft flower-shaped reflection across the oven tile.
  c.fillStyle='#694b52';c.fillRect(-.62,0,1.24,.075)
  c.strokeStyle='#8c655c';c.lineWidth=.017
  for(let j=-1;j<=1;j++){
    const x=j*.31,turn=still?0:t*.18*(j+1)
    c.beginPath();c.moveTo(x,-.01);c.lineTo(x,-.48);c.stroke()
    blossom(c,x+.035*sin(turn),-.57,.115,turn)
  }
  c.fillStyle='#493647';c.beginPath();c.moveTo(-.49,-.86);c.lineTo(.49,-.86);c.lineTo(.41,-.72);c.lineTo(-.41,-.72);c.closePath();c.fill()
  c.fillStyle='#3a8c85';c.beginPath();c.ellipse(0,-.81,.34,.055,0,0,2*PI);c.fill()
  c.save();c.globalAlpha*=.15+.37*activity+((progress&7)? .16:0)
  c.fillStyle='#d7b3eb';c.beginPath();c.moveTo(-.77,.43);c.lineTo(-.1,.08);c.lineTo(.58,.35);c.lineTo(.03,.55);c.closePath();c.fill()
  if(progress&2){
    c.strokeStyle='#f1c186';c.lineWidth=.035;c.lineCap='round'
    c.beginPath();c.moveTo(-.42,.28);c.bezierCurveTo(-.18,.06,.16,.37,.36,.11);c.stroke()
  }
  c.restore();c.restore()
}

function sprout(c,p,t,growth,activity){
  c.save();c.translate(p.x,p.y);c.scale(p.unit,-p.unit)
  c.globalAlpha*=Math.max(.22,1-Math.max(0,p.depth-.2)*.68)
  c.fillStyle='#74534c';c.beginPath();c.ellipse(0,.015,.26,.075,0,0,2*PI);c.fill()
  c.strokeStyle='#477353';c.lineWidth=.036;c.lineCap='round';c.beginPath();c.moveTo(0,.04);c.quadraticCurveTo(.018,.25,0,.43*growth);c.stroke()
  const sway=.055*Math.sin(t*.78)*activity
  c.save();c.translate(0,.22*growth);c.rotate(-.32+sway)
  c.fillStyle='#6e9b69';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.2,.17,-.32,.04);c.quadraticCurveTo(-.2,-.07,0,0);c.fill();c.restore()
  c.save();c.translate(0,.32*growth);c.rotate(.34-sway)
  c.fillStyle='#8eb97a';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.2,.18,.32,.04);c.quadraticCurveTo(.2,-.06,0,0);c.fill();c.restore()
  c.restore()
}

function splitBread(c,p,t,age,activity){
  const elapsed=age<0?1:Math.min(1,age/.48),sep=elapsed*elapsed*(3-2*elapsed)
  c.save();c.translate(p.x,p.y);c.scale(p.unit,-p.unit)
  c.globalAlpha*=Math.max(.22,1-Math.max(0,p.depth-.18)*.7)
  c.fillStyle='#59404a';c.beginPath();c.ellipse(0,.1,.44,.16,0,0,2*PI);c.fill()
  c.fillStyle='#a78067';c.fillRect(-.39,.12,.78,.055)
  for(const side of [-1,1]){
    const x=side*(.12+.12*sep)
    c.save();c.translate(x,.27);c.rotate(side*.08)
    c.fillStyle='#95502f';c.beginPath();c.ellipse(0,0,.145,.09,0,0,2*PI);c.fill()
    c.fillStyle='#e7a75c';c.beginPath();c.ellipse(side*.026,.004,.107,.066,0,0,2*PI);c.fill()
    c.strokeStyle='#f3ca88';c.lineWidth=.015;c.beginPath();c.moveTo(-.04,-.025);c.lineTo(.035,-.044);c.stroke()
    c.restore()
  }
  c.save();c.globalAlpha*=age<0 ? .22 : .2+.56*(1-Math.min(1,age/4));c.strokeStyle='#efc38a';c.lineWidth=.018;c.lineCap='round'
  for(let j=-1;j<=1;j++){
    const x=j*.13,flow=.04*Math.sin(t*.8+j)
    c.beginPath();c.moveTo(x,.35);c.bezierCurveTo(x-.08,.53,x+.1,.62,x+flow,.83);c.stroke()
  }
  c.restore();c.restore()
}

function wingedSeed(c,x,y,unit,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(unit,unit)
  c.fillStyle='#8b5b42';c.beginPath();c.ellipse(0,0,.06,.13,0,0,2*PI);c.fill()
  c.fillStyle='#f0d39b';c.beginPath();c.moveTo(-.03,.02);c.quadraticCurveTo(-.48,.42,-.52,.04);c.quadraticCurveTo(-.36,-.12,-.03,-.02);c.fill()
  c.beginPath();c.moveTo(.03,.02);c.quadraticCurveTo(.47,.48,.5,.05);c.quadraticCurveTo(.33,-.11,.03,-.02);c.fill()
  c.strokeStyle='#fff0c4';c.lineWidth=.025;c.beginPath();c.moveTo(-.38,.08);c.lineTo(.37,.08);c.stroke()
  c.restore()
}

function near(r,x,z,inside){
  if((r.zone==='inside')!==inside)return 0
  const dx=inside?x-r.x:wrap(x-r.x),dz=z-r.z
  return Math.max(0,Math.min(1,1-hypot(dx,dz)/5.5))
}

export function paper(c,r,t,{w,h,interior,orbit,point,still}){
  const x=interior?0:8.48,z=interior?-2.56:waterZ(8.48)
  const dx=interior?x-r.x:wrap(x-r.x)
  if(abs(dx)>7)return
  const p=point(x,z,interior?3.36:0)
  if(p.x<-2*p.unit||p.x>w+2*p.unit||p.y< -p.unit||p.y>h+2*p.unit)return
  const activity=near(r,x,z,interior),progress=r.found||0
  c.save()
  if(p.depth>-.2&&abs(p.x-w*.5)<p.unit*1.62)c.globalAlpha*=.2
  if(interior)interiorEcho(c,p,still?0:t,activity,progress,still)
  else station(c,p,still?0:t,activity,progress)

  if(!interior&&(progress&1)&&abs(wrap(-4.23-r.x))<=7){
    const seed=point(-4.23,-1.41,0)
    if(seed.x>=-2*seed.unit&&seed.x<=w+2*seed.unit&&seed.y>=-seed.unit&&seed.y<=h+seed.unit){
      const age=r.effect?.bit===1&&r.effect.zone==='globe'?r.effect.age:-1
      const growth=still?1:age>=0?Math.max(0,Math.min(1,age/.68)):1
      sprout(c,seed,still?0:t,growth,near(r,-4.23,-1.41,false))
    }
  }
  if(interior&&(progress&2)){
    const bread=point(-3.47,-.34,0)
    if(bread.x>=-2*bread.unit&&bread.x<=w+2*bread.unit&&bread.y>=-bread.unit&&bread.y<=h+bread.unit){
      const age=r.effect?.bit===2&&r.effect.zone==='inside'?r.effect.age:-1
      splitBread(c,bread,still?0:t,still?-1:age,near(r,-3.47,-.34,true))
    }
  }
  const reverseX=15.7
  if(!interior&&abs(wrap(reverseX-r.x))<=7){
    const q=point(reverseX,waterZ(reverseX),0)
    if(q.x>=-2*q.unit&&q.x<=w+2*q.unit&&q.y>=-q.unit&&q.y<=h+2*q.unit){
      const echo=near(r,reverseX,waterZ(reverseX),false)
      c.save();c.globalAlpha*=.72;flowerPress(c,q,still?0:t,echo,progress);c.restore()
    }
  }
  if(!interior&&(progress&4)){
    const source=point(14.74,-2.46,.28),landing=point(14.74,channelZ(14.74),.08)
    const age=r.effect?.bit===4&&r.effect.zone==='globe'?r.effect.age:-1
    if(!still&&age>=0&&age<1.7){
      const u=Math.max(0,Math.min(1,age/1.7)),curve=Math.sin(Math.PI*u)*source.unit*.74
      c.save();c.globalAlpha*=1-.36*u;c.strokeStyle='#f0d59d';c.lineWidth=Math.max(1,source.unit*.013)
      c.beginPath();c.moveTo(source.x,source.y)
      c.quadraticCurveTo((source.x+landing.x)*.5,(source.y+landing.y)*.5-curve,
        source.x+(landing.x-source.x)*u,source.y+(landing.y-source.y)*u-curve)
      c.stroke()
      wingedSeed(c,source.x+(landing.x-source.x)*u,source.y+(landing.y-source.y)*u-curve,source.unit*.13,.4+u*1.2)
      c.restore()
    }
    if(landing.x>=-2*landing.unit&&landing.x<=w+2*landing.unit&&landing.y>=-landing.unit&&landing.y<=h+landing.unit){
      c.save();c.translate(landing.x,landing.y);c.scale(landing.unit,-landing.unit);c.globalAlpha*=.48
      c.strokeStyle='#f4d69b';c.lineWidth=.014;c.beginPath();c.ellipse(0,0,.2+.025*sin(t),.055,0,0,2*PI);c.stroke()
      c.fillStyle='#f3d99e';c.beginPath();c.ellipse(.16,.012,.04,.013,-.2,0,2*PI);c.fill();c.restore()
    }
  }
  c.restore()
}
