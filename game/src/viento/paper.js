import {printFolds,printingPlate} from '../chart.js'
import {stoolPose} from './tide.js'
import {plazaCloud} from './little-cloud-paper.js'
import {paperWeather} from './idle-planets-paper.js'
import {paperRoll,paperSeat} from './seats.js'
import {capacity as tankLimits,goal as targetLitres,balanced as tanksReady} from './cisterns.js'
import {places} from './places-paper.js'
import {paperChild} from '../paper-child.js'
import {inFocus,remembered} from './memory-cutouts.js'
// The first journey's original cut-paper characters, folds and hillside houses.
// Canvas draws directly from the same physics as WebGL. No GPU context is needed.
import {tepicPaper} from './horizon-paper.js'
import {jacarandaPaper} from './jacaranda-paper.js'
import {artesPaper} from './artes-paper.js'
import {paperWalk} from './walk-paper.js'
import {floor} from './roam.js'
import {paperCrossing} from './crossing-paper.js'
import {birdPaper} from './bird-paper.js'
import {kiteDrift,ribbons,turnAngle,beds,seedAt,trajectory,targetSeat,clamp} from './tide.js'
const {sin, cos, PI, min, max} = Math
const cream = '#fff4cb', gold = '#ffc765', rust = '#c85239', ink = '#281f37', wood = '#653044'
const mix = (a,b,u) => a + (b-a)*u
function ease(x,a,b){
  const u = max(0,min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}

// All scenes draw in CSS pixels. Local illustrations use a 100-unit character height.
export function paperTheatre(canvas){
  printingPlate()
  const c = canvas.getContext('2d',{alpha:false})

  let w,h,t,short,portrait
  let width=0,height=0,pan=0,current=-1
  const point = (x,y) => ({x:2*x/w-1,y:1-2*y/h})
  function begin(x,y,k=1,angle=0){
    c.save()
    c.translate(x,y)
    if(angle)c.rotate(angle)
    c.scale(k,k)
  }
  const end = () => c.restore()
  function gradient(y,y2,...colors){
    const shade=c.createLinearGradient(0,y,0,y2)
    colors.forEach((color,i)=>shade.addColorStop(i/(colors.length-1),color))
    return shade
  }
  function box(color,x,y,width,height){
    c.fillStyle=color
    c.fillRect(x,y,width,height)
  }
  function oval(color,x,y,rx,ry=rx,angle=0){
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,2*PI)
    c.fill()
  }
  function glow(x,y,r,color='#ffb844a8'){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,'#ffae4200')
    box(g,x-r,y-r,r*2,r*2)
  }
  function path(points){
    c.beginPath()
    c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  }
  function cut(color,...points){
    c.fillStyle=color
    path(points)
    c.fill()
  }
  function line(color,size,...points){
    c.strokeStyle=color
    c.lineWidth=size
    path(points)
    c.stroke()
  }
  function star(x,y,r,color=cream){
    cut(color,x-r,y,x-r*.2,y-r*.23,x,y-r*1.5,x+r*.2,y-r*.23,x+r,y,x+r*.2,y+r*.23,x,y+r*1.5,x-r*.2,y+r*.23)
  }
  function fan(x,y,k,angle){
    begin(x,y,k,angle)
    for(let i=-5;i<5;i++){
      const a=i*.21,b=a+.21
      cut(i%2?'#ee702c':gold,0,0,44*sin(a),-44*cos(a),44*sin(b),-44*cos(b))
      line('#853f2a',1,0,0,44*sin(a),-44*cos(a))
    }
    oval(cream,0,0,4)
    end()
  }
  const child=paperChild(c,{begin,end,line,oval,cut,fan},()=>t)
  function boat(x,y,k,angle=0,patched=false,water=true){
    begin(x,y,k,paperRoll(t,angle))
    if(water)oval('#12213c57',0,2,47,5)
    glow(0,-18,82,'#ffb84460')
    cut('#da7945',-59,-35,0,-26,62,-35,32,0,-29,0)
    cut(cream,-31,-14,1,-54,32,-14)
    cut(gold,1,-54,3,-10,32,-14)
    cut('#ffcf7e',-59,-35,33,0,-29,0)
    cut('#fff7d9',62,-35,33,0,-24,0)
    cut('#eb9f58',-59,-35,1,-13,-29,0)
    printFolds(c)
    line('#a64837',1.4,-59,-35,-29,0,33,0,62,-35)
    line(cream,1.8,-59,-35,0,-12,62,-35)
    if(patched){
      cut('#148c86',-5,-38,5,-38,5,-30,-5,-30)
      for(const d of [-1,1])line(cream,.93,-3,-34-2*d,3,-34+2*d)
    }
    star(28,-14,5,'#b75a41')
    glow(1,-53,20)
    star(1,-53,4+sin(t*4))
    end()
    return point(x,y-15*k)
  }
  function sky(night,sunX=.72,orbit=false){
    const horizon=orbit?h:h*.58,sx=w*sunX,sy=h*(orbit?.23:portrait?.41:.31)
    const colors=night?['#091835','#274577','#716294','#e5968a']:['#21315f','#83577e','#f58069','#ffd588']
    box(gradient(0,horizon,...colors),0,0,w,h)
    glow(sx,sy,short*.37,night?'#c5faff77':'#ffdb8ce6')
    oval(night?'#d4f7ff':'#fff2b4',sx,sy,short*(orbit?.043:.069))
    for(let i=1;i<=67;i++){
      const x=(i*.618%1)*w,y=(i*.113%1)*h*(orbit?1:.43)
      if(i%6)oval('#ffefceaf',x,y,1+.55*sin(t+i))
      else star(x,y,short*(.004+.0018*sin(i+t*2)))
    }
    for(let i=0;i<7;i++){
      const x=((i*.347+t*.004)%1*1.4-.2)*w,y=h*(.23+.045*(i%5))
      cut('#ffdcbe44',x-.12*w,y,x-.02*w,y-7,x+.02*w,y-4,x+.04*w,y-10,x+.15*w,y)
    }
    if(orbit)return
    for(let row=0;row<3;row++){
      const ridge=[0,horizon]
      for(let i=0;i<=22;i++)ridge.push(w*i/22,horizon-h*(.17-.039*row+.035*sin(i*.89+row)+.041*cos(i*1.7-row)))
      cut(['#79527b78','#49376595','#253256d0'][row],...ridge,w,horizon)
    }
    box(gradient(horizon,h,night?'#457ba2':'#fa9e72','#28627b','#14233f'),0,horizon,w,h)
    for(let i=0;i<96;i++){
      const y=horizon+h*.42*(i*.38197%1),x=i%3?w*(i*.7449%1):sx+short*.092*cos(i)
      oval(i%3?'#8adce755':'#ffdfa2ba',x+9*sin(i+t),y,short*(.025+.019*cos(i+t)),1.3)
    }
  }
  function mill(x,y,k,turning){
    begin(x,y,k)
    cut('#f4ba76',-40,0,-21,-108,21,-108,40,0)
    cut('#b05c4b',-40,0,-21,-108,-7,-108,-14,0)
    cut(rust,-32,-98,0,-132,33,-98)
    oval(ink,5,-26,10,13)
    box(ink,-5,-26,20,26)
    begin(0,-87,1,.5+(turning?t*1.25:0))
    for(let i=0;i<4;i++){
      c.rotate(PI/2)
      cut(cream,0,-18,1,-72,18,-75,9,-22)
      line(wood,4,0,0,0,-74)
    }
    oval(wood,0,0,9)
    oval(gold,0,0,5)
    end()
    end()
  }
  function house(x,y,k,lit,wall='#cd7555',neighbour=false){
    begin(x,y,k)
    box(wall,-37,-68,74,68)
    box('#481f424a',-37,-68,22,68)
    cut(wood,-47,-64,-19,-89,34,-89,46,-64)
    cut(rust,-44,-69,-19,-91,34,-91,44,-69)
    for(let i=0;i<5;i++)line('#ff905c',2,-37+16*i,-71,-16+12*i,-89)
    line('#ffb574',3,-44,-69,44,-69)
    for(const ox of [-19,6,24]){
      if(lit)glow(ox,-37,27)
      box(lit?cream:'#313452',ox-5,-49,10,21)
      if(neighbour&&lit&&ox===6){
        const lean=1.5*sin(t*1.7+x)
        oval(wood,ox+lean,-41,3,4)
        oval('#164860',ox+lean,-32,4,5)
        line(wood,2,ox+1,-34,ox+6,-37,ox+6+2*cos(t*6+x),-42)
      }else line(wood,2,ox-5,-40,ox+5,-40)
      line('#ffb874',2,ox-6,-28,ox+6,-28)
    }
    end()
  }
  function jacaranda(x,y,k){
    begin(x,y,k)
    line(wood,7,0,0,-4,-34,8,-61)
    line(wood,4,-3,-28,-20,-47,-26,-50)
    line(wood,4,-2,-24,20,-42,24,-53)
    for(let i=0;i<8;i++){
      const px=27*cos(i*2.4)+sin(t+i),py=-53-11*sin(i*2.4)-i
      oval(i%2?'#743584':'#944592',px,py,19,15)
      oval(i%3?'#c770dc':'#ee9ee7',px+2,py-6,16,9)
      oval('#ffd2ed',px+9,py-9,4,2)
      const fall=(i*.61+t*.28)%1
      oval('#ffbced',px+9*sin(t*2+i),py+60*fall,2,3,t+i)
    }
    end()
  }
  function isle(x,y,k,night=false){
    begin(x,y+sin(t*1.25)*4,k)
    glow(0,-40,202,night?'#a4eeff55':'#ffad4266')
    cut('#3f2746',-142,-7,138,-7,107,48,61,46,34,81,-14,108,-49,56,-91,60)
    cut('#915056',138,-7,107,48,11,66,42,12)
    cut('#75394e',-142,-7,42,12,-14,108,-49,56)
    cut('#20554f',-146,-12,-30,-28,144,-10,107,16,-49,25,-121,9)
    for(let i=-2;i<=2;i++)house(i*42,-8,.67+.23*cos(i*2),true,i%2?'#ad5963':'#df884b')
    if(night){
      cut(cream,-19,-6,-9,-125,11,-125,24,-6)
      box(rust,-16,-98,32,16)
      box(wood,-17,-149,34,25)
      box(cream,-10,-145,20,14)
      cut(rust,-23,-149,0,-169,23,-149)
      glow(0,-138,52)
    }else mill(13,-8,1.04,true)
    line(gold,2,-106,-7,-96,1,57,7,127,-4)
    for(let i=0;i<8;i++)oval(cream,75-i*21,26+(i*19)%54,1.8)
    end()
  }
  function flowers(x,y,k){
    begin(x,y,k)
    for(let i=0;i<16;i++){
      const a=(i*2.42)%PI,r=20+i*2
      const ox=r*cos(a),oy=-r*sin(a)
      cut(i%2?'#154552':'#297063',0,0,ox*.7+7,oy*.8+5,ox,oy,ox*.7-7,oy*.8-5)
      if(i%3===0){
        for(let p=0;p<4;p++)oval(p%2?'#ff8672':'#e73b65',ox+4*cos(p*1.57),oy+4*sin(p*1.57),5)
        oval(cream,ox,oy,2)
      }
    }
    end()
  }
  const jacarandaArt=jacarandaPaper(c,{begin,end,line,cut,oval,glow,star,box})


  // Screen-printed inks. Base drawings from the Tepic chapter, new cutouts below.
  const mint='#93f6df',turquoise='#128a8a',clay='#eb7642',navy='#142e49',pink='#eb94c3'
  const tau=PI*2
  function rim(color,r,x,y,stroke=2,ry=r){
    c.lineWidth=stroke;c.strokeStyle=color;c.beginPath()
    c.ellipse(x,y,r,ry,0,0,tau);c.stroke()
  }
  function rope(ax,ay,bx,by,dip=44,n=16){
    const colors=[cream,rust,gold,turquoise,pink]
    let px=ax,py=ay
    for(let j=1;j<=n;j++){
      const u=j/n,x=mix(ax,bx,u),y=mix(ay,by,u)+sin(u*PI)*dip
      line(wood,2,px,py,x,y)
      begin((px+x)/2,(py+y)/2,1,Math.atan2(y-py,x-px))
      const r=(bx-ax)*.424/n
      cut(colors[j%5],-r,0,r,0,r,r*2,r*.4,r*2.32,0,r*2,-r*.4,r*2.32,-r,r*2)
      star(0,r,r*.38,j%5?cream:rust)
      end();px=x;py=y
    }
  }
  function lamp(x,y,k=1){
    begin(x,y,k)
    line(wood,6,0,0,0,-24)
    cut(ink,-14,-44,14,-44,9,-15,-9,-15)
    cut(gold,-10,-41,10,-41,6,-19,-6,-19)
    cut(ink,-17,-43,0,-56,17,-43)
    glow(0,-32,46+sin(t*4)*4)
    star(0,-30,7);end()
  }
  function jar(x,y,k=1){
    begin(x,y,k)
    rim(navy,14,23,-45,5)
    oval(cream,0,-31,29,29)
    box(cream,-16,-66,32,29)
    for(const yy of [-64,-52,-13])line(navy,5,-19,yy,19,yy)
    oval(navy,0,-65,18,5);oval(mint,0,-65,14,3)
    for(let j=-1;j<2;j++){
      for(let v=0;v<5;v++)oval(j?navy:turquoise,j*18+5*sin(v*1.25),-31+6*cos(v*1.25),3.6)
      oval(gold,18*j,-31,3.1)
    }
    end()
  }
  function bird(x,y,k,dir=1){
    birdPaper(c,x,y,k,dir,t)
  }
  function bell(x,y,k,r,selected,strike){
    begin(x,y,k)
    if(selected){glow(0,44,105);rim(cream,53,0,41,3)}
    if(strike>0)rim(mint,94-42*strike,0,39,3)
    begin(0,0,1,r)
    line(wood,7,0,0,0,75)
    oval(ink,0,76,9)
    oval('#ef8b30',0,25,25,24)
    cut(gradient(-52,51,'#fff5bd','#fbd269','#d87022'),-23,17,23,17,30,53,43,65,-43,65,-30,53)
    cut('#ac4727aa',-22,17,-10,14,-13,57,-35,63,-28,49)
    line(cream,4,-31,53,31,53);line(gold,6,-43,65,43,65)
    oval(cream,12,25,4,10,.2)
    end();end()
  }
  function placita(i){
    const r=i===5?246:337
    oval('#441f3b',0,12,r,139)
    for(let j=-6;j<=6;j++){
      const a=j*.215
      cut(['#182948','#223a56','#344666','#454a62'][Math.abs(j)%4],
        r*sin(a)-37,44*cos(a),r*sin(a)+41,44*cos(a),r*sin(a)*.72,144*cos(a)+35+18*sin(j*8))
    }
    for(let j=0;j<2;j++)rim(j?gold:wood,r,0,6+j*7,2.6,82)
    oval(wood,0,0,r+2,86)
    oval(gradient(-75,70,...(i===2?['#17697d','#31b3bb']:['#bf7653','#f0b36c'])),0,-6,r,84)
    for(let k=0;k<34;k++){
      const a=k*PI/34
      const x=(r-4)*cos(a),y=83*sin(a)-8
      oval(k%2?'#874233':'#de7f4b',x,y,r/21,6)
      if(k%3===0)for(let j=0;j<5;j++)oval(j%2?turquoise:'#398761',x+4*cos(j*3),y+6*j+4,5,10,.48*sin(j))
    }
    rim('#ffecb19c',r-32,0,-2,1.7,66)
    for(let j=0;j<8;j++){
      const x=(j-3.5)*78
      if(i===5||i!==0&&Math.abs(x)<222)continue
      house(x,-25,1.13+.18*sin(j*2),true,[rust,'#d28754','#a45954',turquoise][j%4],true)
    }
    if(i!==5)for(const side of [-1,1]){
      flowers(269*side,18,.99)
      lamp(239*side,41,1.24)
    }
    for(let j=-4;j<=4;j++){
      box(j%2?'#854031':'#ad5940',j*19-9,50,18,50)
      line('#f3b365',1.5,j*19-7,58,j*19-6,89)
    }
    for(const x of [-82,82])line(wood,7,x,62,x,103)
  }
  function cometa(x,y,k,r,col){
    begin(x,y,k,r)
    cut(cream,0,-46,-37,-5,0,0)
    cut(col,0,-46,37,-5,0,0)
    cut(col,-37,-5,0,0,0,49)
    cut(gold,37,-5,0,0,0,49)
    line(wood,1.4,0,-46,0,49);line(wood,1.4,-37,-5,0,0,37,-5)
    star(0,0,8)
    let v=0
    for(let j=1;j<=8;j++){
      const u=sin(t*3+j*.6)*j*2.4
      line(cream,1.5,v,39+10*j,u,49+10*j)
      if(j%3===1)for(const h of [-1,1])cut(j===4?turquoise:col,u,49+j*10,u+h*13,42+j*10,u+h*13,56+j*10)
      v=u
    }
    end()
  }
  function kites(s){
    for(const x of [-260,260])line(wood,5,x,-12,x,-184)
    rope(-260,-178,260,-178,61)
    for(let j=0;j<6;j++){
      const d=j%2?1:-1
      cometa(d*(249+j*46),-252-j*17+14*sin(t+j),.62+.12*(j%3),d*.31+.15*cos(j+t),[rust,mint,pink][j%3])
    }
    for(let j=s.phase;j<3;j++){
      const [x,y]=ribbons[j],now=j===s.phase
      if(now)glow(x*92,-y*86,86)
      rim(now?cream:gold,now?45:32,x*92,-y*86,now?4:2)
      for(const side of [-1,1])cut(rust,x*92+side*38,-y*86-14,x*92+side*54,-y*86+4,x*92+side*47,-y*86+32)
    }
    const swing=kiteDrift(s)
    const x=(s.x+.89*swing)*92,y=-s.y*86+10*s.charge+3*sin(t*3)
    line(cream,2,-49,-28,x,y)
    cometa(x,y,.92,.09*sin(2*t)-s.v*.09+.752*swing,'#e95232')
  }
  function tower(s){
    for(let j=0;j<3;j++){
      const h=[224,290,224][j],x=(j-1)*157,col=[rust,'#d28249',turquoise][j]
      begin(x,-21)
      box(col,-72,-h+104,144,h-87)
      box(wood,-29,-h+121,58,h-110)
      oval(wood,0,-h+132,29,30)
      for(const d of [-1,1]){
        box('#ffc883',d*64-10,-h-4,20,113)
        line(cream,4,d*64-10,-h+10,d*64+10,-h+10)
      }
      for(const b of [0,103])box(cream,-82,b-h-6,164,14)
      c.beginPath();c.arc(0,-h-6,61,PI,tau);c.fillStyle=j===1?turquoise:'#c44e47';c.fill()
      for(let k=-2;k<=2;k++)line('#ffb963',3,0,-h-66,k*24,-h-6)
      star(0,-h-72,10)
      bell(0,-h+15,1,.03*sin(t+j)+(s.flash===j?s.ring*.61*sin(12*s.ring):0),j===s.select,s.flash===j?s.ring:0)
      for(let k=0;k<=j;k++)star((k-j/2)*14,-h+141,5)
      end()
    }
    rope(-233,-95,233,-95,44)
    jar(-178,21,.89)
  }
  function reservoirs(s){
    begin(0,-215,1,s.wheel*tau)
    for(let j=0;j<16;j++){
      c.rotate(tau/16)
      line(wood,6,0,0,0,-115);box(clay,-17,-123,34,13);line(gold,3,-17,-117,17,-117)
    }
    rim(wood,111,0,0,11);rim(gold,106,0,0,3)
    for(let j=0;j<12;j++){c.rotate(tau/12);cut(gold,-6,-22,0,-41,6,-22)}
    oval('#f99736',0,0,25);rim(cream,21,0,0,2)
    for(const x of [-8,8])oval(wood,x,-4,2,3)
    line(wood,2,-7,6,0,9,7,6)
    end()
    if(s.select===3&&!s.done)rim(cream,131,0,-215,4)
    if(tanksReady(s)&&!s.done)rim(mint,32,0,-215,3)
    // The sill stays above the children's heads. All three scales have
    // the same origin, not a different percentage for each capacity.
    const drop=48*s.wheel*s.wheel*(3-2*s.wheel)
    const base=-66+drop,litre=16,goal=base-targetLitres*litre
    for(let i=0;i<3;i++){
      const x=(i-1)*165,cap=tankLimits[i],top=base-cap*litre
      const y=base-clamp(s.levels[i],0,cap)*litre
      box(wood,x-65,base,130,-base-3)
      box('#a0583c',x-55,base+10,110,max(0,-base-21))
      box('#f6ba79',x-68,top-7,136,base-top+15)
      box(navy,x-56,top-5,112,base-top+5)
      if(y<base){
        box(gradient(y,base,'#72e8d3','#148b9b'),x-56,y,112,base-y)
        line(mint,3,x-56,y,x+56,y)
        line('#b1f8dbac',1.6,x-46,y+5,x-14+5*sin(t*2+i),y+5)
      }
      for(let j=1;j<=cap;j++)if(j!==targetLitres){
        line('#955032',3,x+65,base-j*litre,x+50,base-j*litre)
        line(cream,1.4,x+64,base-j*litre,x+51,base-j*litre)
      }
      box('#b65937',x-71,top-15,142,11);box(gold,x-71,top-17,142,3)
      box(gold,x-70,base,140,5)
      // Hand-cut digits on each lip match the stamps on the 3D tanks.
      begin(x+(i===2?0:31),top-15)
      box(wood,-14,-12,28,24)
      if(cap===9)line(cream,2.8,5,0,-2,1,-5,-2,-5,-6,-2,-8,3,-8,5,-5,5,2,2,7,-4,8)
      else if(cap===7)line(cream,2.8,-6,-8,6,-8,-3,8)
      else line(cream,2.8,-5,-6,-2,-8,4,-8,6,-4,1,0,6,3,5,7,0,8,-5,6)
      end()
      for(const side of [-1,1]){
        line(wood,7,x+side*65,goal,x+side*34,goal)
        line(gold,4,x+side*65,goal,x+side*34,goal)
      }
      if(s.levels[i]===targetLitres)line('#ffdf75',5,x-64,goal,x+64,goal)
    }
    for(let j=0;j<3;j++){
      const returning=j===2,x=returning?217:j===0?-82.5:82.5,y=returning?-181:-144
      const active=s.gate===j,move=active&&s.pour?.index===j?s.pour:null
      const reverse=!!move?.reverse,dir=(returning?-1:1)*(reverse?-1:1)
      const progress=move?clamp(move.t/move.duration):(t*1.45)%1
      // Trace the copper arch in water order. The short legs enter the
      // other vessels just below their lids, clear of the gauges.
      const channel=(tail,front)=>{
        const count=returning?56:6
        c.beginPath()
        let px,py
        for(let i=0;i<=count;i++){
          const u=mix(tail,front,i/count),v=reverse?1-u:u,a=PI*v
          px=returning?206*cos(a)+37*sin(2*a):x+79*(v-.5)
          py=returning?(v<.5?-127-238*sin(a):-226-139*sin(a))+drop*(1-sin(a)):-90+drop
          if(i)c.lineTo(px,py)
          else c.moveTo(px,py)
        }
        return {px,py}
      }
      if(!returning){
        line(wood,9,x,y,x,-90+drop)
        line(gold,4,x-4,-112,x+4,-112)
      }
      channel(0,1)
      c.lineWidth=18;c.strokeStyle=wood;c.stroke()
      c.lineWidth=14;c.strokeStyle='#d78846';c.stroke()
      c.lineWidth=8;c.strokeStyle='#204d5c';c.stroke()
      if(active){
        const front=min(1,.025+progress*1.18),tail=max(0,(progress-.58)/.42)
        const {px,py}=channel(tail,front)
        c.lineWidth=6;c.strokeStyle=mint;c.stroke()
        oval(cream,px,py,5.8)
      }
      begin(x,y)
      oval(navy,0,0,21)
      rim(wood,20,0,0,11);rim(rust,20,0,0,7)
      begin(0,0,1,active?dir*progress*tau:0)
      for(let i=0;i<6;i++){c.rotate(PI/3);oval(gold,0,-20,2.7)}
      end()
      line(cream,4.5,-dir*12,0,dir*4,0)
      cut(cream,dir*14,0,dir*2,-9,dir*2,9)
      if(s.select===j&&!s.done)rim(cream,29,0,0,3.6)
      end()
    }
  }


  function stencil(j,color,k,angle,x,y){
    begin(x,y,k,angle)
    if(j===0){
      rim(color,12,22,-3,6);box(color,-25,-18,42,33)
      oval(color,-4,14,21,8);line(color,4,-27,22,22,22)
      line(color,3,-7,-24,-3,-29,-9,-38)
    }else if(j===1){
      rim(color,25,0,0,6);line(color,5,0,13,0,0,0,-17)
      for(const d of [-1,1]){
        oval(color,17*d,-23,11,6,d*.54)
        line(color,5,13*d,22,18*d,30)
      }
    }else{
      for(let h=-5;h<5;h++){
        const a=h*.231,b=a+.231
        cut(color,0,18,42*sin(a),18-42*cos(a),42*sin(b),18-42*cos(b))
      }
      line(color,7,0,17,0,29)
    }
    end()
  }
  function clock(x,y,k){
    begin(x,y,k)
    for(const d of [-1,1]){
      line(wood,5,d*19,-14,d*27,0)
      oval(rust,d*28,-68,16,8,d*.6)
    }
    oval(rust,0,-37,36);oval(cream,0,-37,29)
    for(let a=0;a<tau;a+=PI/6)oval(wood,23*cos(a),-37+23*sin(a),1.6)
    line(wood,3,0,-55,0,-37);line(rust,4,0,-37,0,-24);oval(gold,0,-37,4);end()
  }
  function shadows(s){
    box(wood,-226,-302,452,276)
    box(gradient(-302,-26,'#f3b45c',cream,'#ea954a'),-214,-292,428,247)
    glow(0,-182,211)
    for(const d of [-1,1]){
      begin(221*d,-303)
      c.scale(-d,1)
      cut('#a4374d',0,0,68,0,27,148,42,276,0,276)
      line(rust,12,18,8,13,148,18,266);line(gold,8,0,147,30,147)
      end();lamp(256*d,-6,1.48)
    }
    rope(-220,-301,220,-301,29,16)
    for(let j=0;j<3;j++){
      const x=(j-1)*118
      if(j===s.phase)glow(x,-173,89)
      rim(j===s.phase?cream:'#ca7142',53,x,-173,j===s.phase?4:1.6)
      stencil(j,'#e1802e',1.23,0,x,-173)
      stencil(j,ink,1.066,-turnAngle(s.turns[j]),x,-173)
      if(j<s.phase)star(x,-97,8)
    }
    for(let j=0;j<4;j++){
      const x=j%2?135:-199,y=j>1?-86:-34
      box('#ba6542',x,y,65,50);box('#eaaf68',x+5,y+3,54,41)
      box('#fbe2af',x+27,y,10,46);box(cream,x+40,y+26,15,10)
      line(wood,2,x,y+49,x+65,y+49)
    }
    clock(167,-86,.84)
    if(s.done){
      line(wood,7,-54,3,-54,-103,54,-103,54,3)
      for(const y of [-63,-78])line(cream,3,48,y,61,y)
    }
  }
  function spring(s){
    // A layered grove frames the three seed beds while leaving the center open.
    const trees=[[-328,-36,1.12],[-246,-27,1.34],[-164,-18,.95],[164,-18,.95],[246,-27,1.34],[328,-36,1.12]]
    trees.forEach(([x,y,k],j)=>jacarandaArt.tree(x,y,k,t,j,.9))
    rope(-178,-194,178,-194,39)
    jacarandaArt.petalCurrent(-330,-155,660,.86,t,1,3,1.25)
    // A narrow stream below the roots carries a broken reflection of the canopy.
    line('#184e61',22,-420,91,-335,85,-248,93,-158,86,-62,95,30,88,128,94,218,86,316,94,420,87)
    line('#2f8290',13,-420,86,-335,80,-248,88,-158,81,-62,90,30,83,128,89,218,81,316,89,420,82)
    line('#abe8d9a0',2,-405,84,-353,81,-321,84)
    line('#dfb1dc87',1.8,-274,89,-235,87,-197,91)
    line('#e8c98c9a',2,208,87,260,85,307,89)
    for(let j=0;j<9;j++){
      const x=-315+j*78,y=88+sin(j*1.8+t*.35)*4
      jacarandaArt.reflection(x,y,.75,t,j%2?1:-1,48)
    }
    // Low violet and lavender flower rows sit beside the water, not above it.
    for(let j=0;j<8;j++)jacarandaArt.flowerBed(-350+j*100,72,.62,t,j,.72)
    for(let j=0;j<3;j++){
      const x=beds[j]*92
      oval('#261f4066',x,7,48,9)
      cut(rust,x-39,-21,x+39,-21,x+27,6,x-27,6)
      oval(wood,x,-20,40,11);rim(j===s.phase?cream:clay,40,x,-20,5,11)
      if(s.phase===j)glow(x,-25,57)
      if(s.phase>j){
        begin(x,-18,s.phase===j+1?max(.02,1-s.hit):1)
        line(turquoise,4,0,0,0,-40)
        for(let r=0;r<5;r++)oval(r%2?turquoise:'#96bc59',r%2?9:-9,-11-r*6,13,5,r%2?-.61:.61)
        oval(pink,0,-48,10,9);star(0,-47,5)
        end()
      }
    }
    if(s.done)return
    const flight=s.seed||trajectory(s)
    for(let j=0;j<=26;j++){
      const dt=j*flight.duration/26
      if(s.seed&&dt>flight.t)break
      const [x,y]=seedAt(flight,dt)
      if(j===26)star(x*92,-19-y*86,8,mint)
      else oval(cream,x*92,-19-y*86,2.7)
    }
    if(s.trace!==null&&!s.seed)rim(pink,9,clamp(s.trace,-3.3,3.3)*92,-16,2,5)
    const [x,y]=seedAt(flight,flight.t)
    begin(x*92,-19-y*86,1,s.seed?t*3:s.x*.36)
    glow(0,0,43);oval(cream,0,0,6,10)
    for(const d of [-1,1])oval(gold,10*d,-5,11,4,-.59*d)
    end()
  }
  function sunset(s){
    const r=targetSeat(s)*PI/4
    const offer=s.lampShot===undefined?0:ease(s.lampShot,.486,.899)
    const dx=s.lampShot===undefined?218*sin(r):79*(1-offer)
    const dy=s.lampShot===undefined?-216+(s.wait>0?(1-s.sunset)*142:0):-242+222*offer
    line(ink,8,116,0,116,-223,144,-248,186,-226,186,-195)
    lamp(186,-147,1.38);clock(-116,-16,.512);plazaCloud(c,s,t)
    const radius=59-32*offer
    glow(dx,dy,146-70*offer,'#ff975a')
    c.save();c.beginPath();c.rect(dx-61,dy-61,122,61+radius*(1-offer));c.clip()
    oval(cream,dx,dy,radius)
    c.restore()
    if(offer>.32)for(let i=0;i<3;i++){
      const width=offer*(34-7*i),y=dy+radius*(1-offer)+i*4
      line(cream,1.8,dx-width,y,dx+width,y)
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4,x=186*sin(a),y=57*cos(a)-7,active=j===targetSeat(s)
      if(active)glow(x,y,47)
      rim(active?cream:'#f4c695',active?34:20,x,y,active?4:1.8,active?13:7)
    }
    const step=stoolPose(s),a=step.seat*PI/4
    c.save();c.translate(186*sin(a),57*cos(a)-7-step.hop*74);c.rotate(-step.tilt)
    for(const d of [-1,1])line(wood,6,d*16,0,d*13,-25)
    box(clay,-25,-32,50,10);line(cream,3,-25,-32,25,-32);c.restore()
  }
  function home(s){
    for(const [j,d] of [-1,1].entries())jacarandaArt.tree(171*d,-25,1.65,t,j,.35*d)
    box('#e28d4d',-177,-202,354,213)
    box('#ffd28c',-167,-199,334,204)
    for(let j=-11;j<=11;j++){
      line(wood,17,j*16,-230,j*17,-193);line(j%2?rust:clay,15,j*16,-232,j*17,-198)
      oval(wood,j*17,-195,7,3)
    }
    box(wood,-84,-185,168,192);box('#176d77',-74,-176,148,182)
    cut('#c98557',-68,12,-50,3,50,3,68,12,53,23,-52,23)
    for(let j=0;j<6;j++){
      const yy=31+j*13,span=24+j*8
      cut(j%2?'#d99b62':'#c98154',-span,yy,-span*.72,yy-7,span*.72,yy-7,span,yy)
      line('#f0c58b',1.1,-span*.72,yy-6,span*.72,yy-6)
    }
    for(const d of [-1,1]){
      for(let j=0;j<2;j++){
        box('#0e4c60',d*34-29,-163+j*80,58,73)
        box('#1e8084',d*34-26,-160+j*80,52,66)
      }
      box(wood,d*124-27,-151,54,87)
      box(gold,d*124-21,-145,42,74)
      line(wood,4,d*124,-145,d*124,-71)
      line(wood,4,d*124-23,-110,d*124+22,-110)
      glow(d*124,-94,51)
      flowers(d*147,5,.91)
    }
    box('#e4aa6b',54,-183,19,190)
    for(let j=0;j<18;j++)line(wood,1.2,74,-10*j,j%5===0?63:69,-10*j)
    oval(gold,-59,-78,5);rim(gold,4,-59,-69,1.7);line(gold,3,-59,-64,-59,-49)
    clock(-122,-62,.56);jar(-108,19,.81)
    const y=-80-s.heel*88
    if(s.ink)line(ink,2.2,54,-80,54+s.ink*19,-80)
    child(35,9,.824,true,-1,0,null,s.heel*98,{idle:s.idle})
    child(-23,9,1,false,1,0,s.notch?[41+s.ink*14,y-10]:[21,-34],0,{duck:s.duck,idle:s.idle})
    if(s.duck>.02){
      glow(35,10,32*s.duck,'#fdee987f')
      line(cream,2,19,10,52,10)
    }else if(!s.notch){
      line(gold,3.1,-7,-27,14,-18);line(ink,2,14,-18,17,-17)
    }else if(!s.done){
      line(gold,5,8+s.ink*14,y-8,54+s.ink*19,y)
      line(ink,3,52+s.ink*19,y,56+s.ink*19,y)
    }
  }
  function pilgrims(s,f){
    const i=s.i,boarding=clamp(f/.415),leap=clamp((f-.49)/.51)**1.45
    const bx=leap*488,by=101-321*leap+3*sin(1.8*t)
    const both=i>=4
    const onlyLia=i===1||i===3
    const walk=sin(PI*boarding)*sin(PI*boarding*7)
    const seated=ease(f,.415,.51)
    const angle=.02-.38*leap
    boat(bx,by,1.38,angle)
    for(const nico of [false,true]){
      const second=!both&&nico===onlyLia
      const xx=both?(nico?62:-65):second?95:[-76,-97,-161,-70][i]
      const seat=paperSeat(nico,1.38,paperRoll(t,angle))
      const x=mix(xx,bx+seat.x,boarding)
      const y=mix(26,by+seat.y,boarding)-sin(PI*boarding)*29
      const k=(nico?.84:1)*(1-.47*boarding)
      const sign=boarding>.65?(nico?-1:1):second||both&&nico?-1:1
      const holding=!f&&nico&&(onlyLia||i===4)
      const reach=i===5&&s.lampShot!==undefined?[23+21*ease(s.lampShot,.42,.89),nico?-51:-43]:holding?[29,-44-9*s.charge]:second?[11+walk*6,-27]:[27,-46-10*s.charge]
      child(x,y,k,nico,sign,walk,reach,0,{fan:holding,tilt:1.03+sin(t*3)*.27,seated,idle:s.idle})
    }
  }
  // The paper edition has its own parallax, independent of the WebGL scene graph.
  const tools={begin,end,child,fan,boat,house,jacaranda,flowers,isle,box,oval,glow,cut,line,star,gradient,rim,lamp,jar,bird,cometa,bell,clock,rope,sky,floor}
  const worldArt=artesPaper(c,tools,jacarandaArt)
  const field=paperWalk(c,tools),journey=paperCrossing(c,tools)
  function draw(s,time,mode,dt,flight,orbit,still){
    t=time
    if(width!==canvas.clientWidth||height!==canvas.clientHeight){
      w=width=canvas.clientWidth;h=height=canvas.clientHeight
      const d=min(devicePixelRatio||1,2,Math.sqrt(2700000/(w*h)))
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
      c.setTransform(d,0,0,d,0,0);c.lineCap='round';c.lineJoin='round'
    }
    short=min(w,h);portrait=w/h<.94
    if(mode==='roam'){field(s.walk,t,w,h,s.walk.turn+(s.walk.view===3?.89:0),still);return}
    if(mode==='flight'){journey(s.journey,t,w,h);return}
    const cinema=mode==='intro'||mode==='outro'
    const i=s.i,card=mode!=='play'&&!cinema
    if(i!==current){pan=0;current=i}
    short=min(w,h);portrait=w/h<.94
    const off=orbit?pan:0
    sky([0,1,3,4].includes(i),i===5?1.3:.826,true)
    tepicPaper(c,w,h,t,{horizon:.5,shift:.27*sin(t*.11),planets:[],extend:true})
    const tint=['#70345724','#1d387c34','#02bfcd34','#bf457032','#8e36db30','#e8424623','#feac3d23'][i]
    box(tint,0,0,w,h)
    if(mode==='play')paperWeather(c,s.idle,i,w,h)
    for(let j=0;j<15;j++){
      const x=((j*.271+.06+t*.002)%1*1.54-.22)*w+off*8
      const y=h*(.63+.24*sin(j*6.8))
      for(let a=0;a<6;a++)oval('#e9c8ee37',x+a*short*.05,y+7*sin(a),short*.088,short*(.029+.014*sin(a)))
    }
    for(const k of [-1,1])isle(w*(k<0?.082:.905)+off*17,h*(k<0?.469:.363),short*(k<0?.00051:.00042),k<0)
    const panel=card&&!portrait
    const center=w*(panel?.684:.5)+(cinema?short*.043*sin(PI*(s.shot??0)):0)
    const y=h*(cinema?.617:card?(portrait?.413:.628):portrait?.615:.715)
    const scale=min((panel?w*.592:w*.99)/(i===6&&!card?481:712),h/(card?766:i===6?434:735))*(orbit?.94:1)
    const detail=mode==='outro'&&(i===2||i===3)
    const closer=detail&&!still?inFocus(s.shot||0):0
    const share=i===5&&s.lampShot!==undefined
    const depth=scale*(cinema?.79+.219*(s.shot??0):1)*(1+1.19*closer)*(share?(portrait?1.266:1.337):1)
    begin(center+off*27*scale,y+closer*(h*.55+depth*(i===2?53:62)-y),depth)
    for(let j=0;j<5;j++){
      c.save();c.rotate(-.156)
      rim(j%2?'#ffba57a8':'#ffefa7',495+j*8,12,55,1.4,103+j*5)
      for(let m=0;m<29;m++){
        const a=t*.196+m*2.4+j*1.5
        star(12+(495+j*8)*cos(a),55+(103+j*5)*sin(a),1.46+cos(a+m))
      }
      c.restore()
    }
    placita(i)
    worldArt.ambience(i,t)
    ;[kites,tower,reservoirs,shadows,spring,sunset,home][i](s)
    worldArt.moment(i,s,t)
    if(i===6){c.save();places[6](c,s,t,mode);c.restore()}
    if(detail){
      begin(0,i===2?-42:-51)
      c.scale(i===2?.741:.847,i===2?.495:.85)
      remembered(c,i,s.shot||0,still)
      end()
    }
    if(i!==6)pilgrims(s,flight)
    if(s.guide)bird(i>=4?-187:189,-97,.61,i>=4?1:-1)
    for(let j=0;j<(i===4?66:i===6?34:137);j++){
      const x=sin(j*1.93)*450+31*sin(t+j),y=(j*73+t*(i===4?43:12))%603-423
      if(i===4)jacarandaArt.petal(x,y,.48+.19*(j%3),t*.45+j*.74,j%3?'#d892d5':'#f1b4e1')
      else if(i===6)oval(j%2?pink:'#dbc4fa',x,y,4.7,2.4,t+j)
      else star(x,y,1.78+sin(t*2+j))
    }
    end()
  }
  return {render:draw,turn(delta){pan=clamp(pan+delta,-2,2)}}
}
