import {printFolds,printingPlate} from './chart.js'
import {paperChild} from './paper-child.js'
import {patioPose} from './patio-pose.js'
import {paperRoll,paperSeat} from './viento/seats.js'
import {mark as inkMark} from './viento/ink.js'
import {stamp,gifts} from './first-gust.js'
import {lightPath,flightOfPaper} from './home-lights.js'
import {tepicPaper} from './viento/horizon-paper.js'
import {AREAS, SPOTS, WORKSHOP, inspectAt, spotAt, GATES, gateSide, echoes,
  GLASS_ANGLE, GLASS_TOLERANCE, LIFT_TARGET, LIFT_TOLERANCE, SKY_TOLERANCE} from './sim.js'
import {BOAT, DEPTH, LINKS} from './skyPuzzle.js'

const {sin, cos, PI, min, max} = Math
const cream = '#fff4cb', gold = '#ffc765', rust = '#c85239', ink = '#281f37', wood = '#653044'
const mix = (a,b,u) => a + (b-a)*u
function ease(x,a,b){
  const u = max(0,min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}

// All scenes draw in CSS pixels. Local illustrations use a 100-unit character height.
export function illustrated(canvas){
  printingPlate()
  const c = canvas.getContext('2d',{alpha:false})
  const targets = {spots:[]}
  let w,h,t,short,portrait,renderCount=0,steady=false
  let prevX,prevZ,prevScene,face=1,stride=0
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
  function passenger(s,x,y,size,angle,nico,k,reach,starboard=nico){
    const seat=paperSeat(starboard,size,paperRoll(t,angle))
    child(x+seat.x,y+seat.y,k,nico,starboard?-1:1,0,reach,0,{seated:1,idle:s.idle,deck:s.deck})
  }
  function boat(x,y,k,angle=0){
    begin(x,y,k,paperRoll(t,angle))
    oval('#12213c57',0,2,47,5)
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
    star(28,-14,5,'#b75a41')
    glow(1,-53,20)
    star(1,-53,4+sin(t*4))
    end()
    return point(x,y-15*k)
  }
  function sky(night,sunX=.72,orbit=false,grounded=false){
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
    if(orbit){tepicPaper(c,w,h,t,{horizon:.69,shift:.2*sin(t*.3),house:true,extend:true});return}
    tepicPaper(c,w,h,t,{horizon:horizon/h,shift:.13*sin(t*.23),house:false,planets:grounded?[]:undefined})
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
  function courtyard(edge,y,k){
    begin(edge,y,k)
    box('#88434a',-760,-225,430,225)
    for(let i=0;i<2;i++){
      const x=-520+i*123
      oval('#4b2941',x,-124,53,67)
      box('#4b2941',x-53,-124,106,112)
      glow(x,-104,80)
      box('#ffb459',x-21,-145,42,70)
      line(wood,6,x,-145,x,-75)
      line(wood,6,x-21,-114,x+21,-114)
      box('#da8650',x+52,-180,17,170)
      box('#efae69',x+48,-174,25,13)
    }
    cut('#ad3e34',-760,-249,-353,-249,-296,-196,-760,-196)
    for(let j=0;j<20;j++)line('#ef8250',6,-357-j*21,-249,-300-j*21,-196)
    line('#ffbc76',5,-760,-196,-296,-196)
    for(let j=0;j<6;j++)flowers(-550+j*45,-192+sin(j)*16,.85)
    box(gradient(0,215,'#754459','#1b1b36'),-900,0,887,580)
    for(let j=0;j<13;j++){
      const x=-13-j*74
      cut(j%2?'#b76550':'#c78058',x-73,15,x-58,-31,x+13,-31,x,15)
      box(j%2?'#90505a':'#9d6158',x-73,15,72,32)
      line('#e79c69',3,x-71,15,x-2,15)
    }
    flowers(-367,-23,1.46)
    for(let j=0;j<23;j++)oval(j%2?'#eb4f68':'#ff846f',-19-(j*73)%336,7-(j*29)%30,5,2,j)
    end()
  }
  function petals(x,y,range,k,force){
    for(let i=0;i<27;i++){
      const p=(i*.618+t*.27+force*.035)%1
      const py=y+k*(-30-24*sin(p*5)+sin(t*2+i*7)*19+9*cos(i))
      oval(i%3?'#ff8068':cream,x+p*range,py,k*(2+3*sin(p*PI)),k*2,t*4+i)
    }
  }
  function title(){
    const x=(portrait?.61:.737)*w,y=(portrait?.785:.72)*h
    const k=min(w/510,h/540)
    sky(false,.81)
    isle(x+.03*w,(portrait?.58:.422)*h,k*(portrait?.79:1.1))
    isle(.42*w,.33*h,k*.36,true)
    const bob=4*sin(t*2)
    for(let i=0;i<5;i++)oval('#ffe7ae85',x+k*(i*28-40),y+k*(10+11*i),k*(107-14*i+5*cos(t*3+i)),1.6)
    boat(x,y+bob*k,k*2)
    passenger({},x,y+bob*k,k*2,0,false,k*1.13,[18,-39])
    petals(x-260*k,y-22*k,415*k,k,.1)
    flowers(w*.91,h*1.03,k*2.65)
    flowers(w*.99,h*1.02,k*3.7)
  }
  function chart(x,y,k,memory){
    begin(x,y,k,-.05)
    box('#e49b56',-77,-48,154,96)
    box(cream,-73,-44,146,88)
    for(let j=0;j<5;j++){
      house(j*26-52,35,.24,true)
      star(j*26-53,-18+10*sin(j*2),4,wood)
      if(j<4)line('#6b5a81',1,j*26-53,-18+10*sin(j*2),j*26-27,-18+10*sin((j+1)*2))
    }
    if(memory?.phase==='reveal')inkMark(c,7,0,-33,.345,memory.firstGift)
    if(memory?.phase==='reveal')gifts(memory.firstGift,memory.windMask).forEach((kind,j)=>{
       stamp(c,kind,j?45:-42,-32,j?.287:.38,'#9e4829','#35606f')
    })
    begin(2,2,1,-.06)
    const folds=BOAT.map(([x,y])=>[19*x,-19*y])
    for(const [a,b] of LINKS)line('#326077',1.5,...folds[a],...folds[b])
    for(const [x,y] of folds)oval(wood,x,y,1.4)
    for(const side of [-1,1])line('#68969e',1.2,side*15,8,side*20,6,side*25,8,side*31,6)
    end()
    end()
  }
  function intro({id,u}){
    const k=min(w/480,h/370),x=w*.5,y=h*.665
    sky(false)
    if(id==='p5'){
      const launch=ease(u,0,.81)
      courtyard(x+45*k,y,k)
      child(x-166*k,y,k*.87,true,1,0,[19,-37])
      child(x-72*k,y,k)
      fan(x-149*k,y-32*k,k,.52-.9*sin(u*PI*5))
      boat(x+(-101+212*launch)*k,y-(55*(1-launch)+52*sin(launch*PI))*k,k,-.5*launch)
      petals(x-162*k,y,385*k,k,launch)
      return
    }
    box(gradient(y,h,'#c66c45','#522a41'),0,y,w,h-y)
    child(x-141*k,y,k*(id==='p1'?1.25+u*.32:1.45))
    child(x+144*k,y,1.24*k,true,-1,0,id==='p4'?[32,-43]:null)
    if(id==='p4'){
      const fold=ease(u,.12,.76)
      glow(x,y-k*72,k*134)
      begin(x,y-k*72,k)
      if(fold<1){
        c.scale(1,1-fold)
        chart(0,0,1)
        cut(gold,-75,-43,-75+71*fold,43,0,0)
      }
      end()
      if(fold>0)boat(x,y-k*(57+6*sin(t*2)),k*fold*1.18)
      return
    }
    const pack=id==='p2'?u:id==='p1'?0:1
    begin(x,y,k)
    box(wood,-72,-73,144,73)
    const dy=63*ease(pack,.25,.74)
    oval(rust,21,-95+dy,30)
    oval(cream,21,-95+dy,25)
    line(ink,3,9,-97+dy,21,-95+dy,33,-111+dy)
    const cup=-95+60*ease(pack,.05,.43)
    oval('#087390',-27,cup,12)
    oval(wood,-27,cup,7)
    box('#1788a3',-57,cup-18,31,35)
    box(gold,-57,cup-18,31,4)
    box('#b95d39',-72,-61,144,61)
    for(const side of [-1,1]){
      begin(side*72,-64,1,side*2.12*(1-ease(pack,.72,.96)))
      box('#ffbb67',0,-6,-side*72,8)
      end()
    }
    box(cream,-33,-46,66,34)
    c.font='bold 23px Georgia'
    c.fillStyle=ink
    c.fillText('SKY',-25,-21)
    if(id==='p3'){
      const lift=-65-75*ease(u,0,.56)
      glow(0,lift,135)
      chart(0,lift,.78+.21*u)
    }
    for(let i=0;i<13;i++)star(75*cos(i+t),-61-111*((t*.55+i*.618)%1),2+sin(i+t))
    end()
  }
  function hands(s){
    sky(true)
    const k=min(w/410,h/370)*(1+.15*ease(s.age,0,7))
    begin(w*.5,h*.56,k)
    glow(0,0,195)
    // Nico cradles the wrist that is still holding the folded fan.
    const rub=9*sin(t*4)*sin(PI*min(1,s.age/8)),lift=ease(s.age,6.4,9)
    line(rust,62,-190,65,-75,25)
    line('#ff9957',57,-76,24,-48,15)
    line('#c26d49',39,-45,15,18,9-13*lift)
    fan(45,-3-13*lift,2.75,.38+.16*lift+.035*sin(t*3))
    oval('#efa168',37,-13*lift,31,25,-.22)
    for(let i=0;i<4;i++)oval('#ffbb7b',44+i*6,6-13*lift-i*6,16,6,-.3)
    line(rust,54,182,95,54+rub,60)
    line('#db8058',41,62+rub,61,-9+rub,39)
    oval('#ffaf74',-11+rub,29,29,23)
    for(let i=0;i<4;i++)oval('#ffbb7b',-30+rub+i*10,18+i*1.2,6,20,-.28)
    end()
  }
  function globe(world,x,y,r,s){
    const port=world==='windows',dawn=world==='haven',tepic=world==='tepic'
    begin(x,y,r/100)
    glow(0,0,159,port?'#84f8ffa8':'#ffe197bd')
    oval(port?'#abffff':'#ffe5a3',0,0,103)
    oval(gradient(-100,100,...(port?['#5896b0','#24496d','#192346']:dawn?
      ['#fffbad','#ffc75f','#c55343']:['#e18a60','#873758','#2a234e'])),0,0,100)
    c.save()
    c.clip()
    for(let i=0;i<24;i++){
      const u=(.37*i+t*.028)%1
      oval(i%3?'#fff0ad70':'#fffec6cf',225*u-112,-32+i*5,6+5*sin(i),1.3)
    }
    if(!dawn){
      for(let j=0;j<3;j++){
        const base=-11+30*j
        for(let i=-5;i<=5;i++){
          const a=17*i,b=base-13*cos(i*3+j)
          box(j===0?'#35284473':'#241d4266',a-7,b,15,29)
          box(i%2?gold:'#fff8be',a,b+4,3,6)
        }
      }
    }
    const shade=c.createRadialGradient(20,-38,45,15,-28,132)
    shade.addColorStop(0,'#240e3800')
    shade.addColorStop(1,'#190e3caf')
    box(shade,-100,-100,200,200)
    c.restore()
    if(tepic){
      for(let i=0;i<4;i++){
        const p=(t*.32+i*.25)%1
        oval('#ffdfc644',-13-32*p,-122-30*p,10+11*p,4+4*p)
      }
      cut('#513854',-91,-43,-50,-82,-28,-124,2,-124,23,-89,83,-53,56,-34)
      cut('#b75a58',-26,-122,2,-124,23,-89,76,-54,10,-71)
      cut('#fdab73',-28,-124,2,-124,12,-107,0,-111,-5,-102,-18,-115,-35,-110)
      oval('#572946',-13,-124,15,3)
    }
    oval(port?'#214763':'#37675e',0,-40,93,28)
    if(dawn){
      jacaranda(-39,-36,1.13)
      house(33,-33,.91,true,'#f59b5a',true)
      oval(wood,36,-49,8,12)
      box(wood,28,-49,16,16)
      line(wood,8,35,-26,-3,32)
      for(let j=0;j<7;j++){
        const x=34-j*6,y=-27+j*9
        line('#d88442',8,x-16,y,x+15,y)
        line(cream,2,x-15,y-3,x+15,y-3)
      }
      for(const dx of [-17,12])line(wood,5,dx,20,dx,39)
      for(let j=0;j<4;j++)star(-49+j*18,11+13*sin(t+j)+j*12,4+sin(t*2+j))
    }else{
      for(let i=-2;i<=2;i++)house(i*35,-37+6*i*i,.46+.12*cos(i*2),true,i%2?'#d0764f':'#bc5362')
      if(port){
        const sweep=sin(t*.85)
        cut('#98f6ff56',0,-119,209*sweep,-154,209*sweep,-100)
        cut(cream,-20,-30,-10,-109,10,-109,21,-30)
        box(rust,-15,-83,30,14)
        box(ink,-15,-130,30,23)
        box(cream,-10,-126,20,15)
        cut(rust,-22,-129,0,-148,22,-129)
        glow(0,-119,40,'#bdffff')
      }else if(tepic){
        jacaranda(63,-22,.62)
        if(s.phase==='ending'){
          child(0,3,.45,false,1,0,[22,-45])
          fan(10,-17,.57,.76-1.1*s.wind)
        }
      }else mill(-5,-29,.79,!!(s.windMask&1))
    }
    end()
  }
  function lantern(s,i,x,y,water,k){
    const side=gateSide(s,i),lit=i<s.gates,active=i===s.gates
    const light=lit?gold:active?'#afffff':'#adbadb'
    const height=(water-y)/k
    const motion=steady?0:1
    begin(x,y,k)
    if(active||lit){
      cut(active?'#68fafd40':'#fff7993d',-8,32,8,32,20,height,-20,height)
      for(let j=0;j<5;j++)star(6*sin(t*2+j),mix(42,height,(j*.2+t*.38)%1),2.2,light)
      oval(lit?'#fff8a7':'#15647a',0,height,19,4)
      oval(light,0,height,13+motion*4*sin(6*t),2)
    }
    begin(0,0,active?1.19:1,motion*.105*sin(3*t+i))
    line(gold,2,0,0,0,16)
    oval(cream,0,0,3)
    if(active||lit)glow(0,25,lit?45:51+motion*7*sin(t*4),lit?'#ffb327ef':'#66eeffba')
    cut(ink,-21,15,0,6,21,15,14,41,-14,41)
    cut(lit?'#ff882d':'#233559',-17,15,17,15,12,39,-12,39)
    line(light,2,-17,15,17,15,12,39,-12,39,-17,15)
    line(gold,2,-19,14,0,6,19,14)
    line(light,3,0,40,0,49)
    if(lit){
      glow(0,27,25,'#ffd83b')
      star(0,27,9+motion*sin(t*4))
    }else{
      const dx=active&&s.waiting?motion*2*sin(6*t):0
      c.scale(side,1)
      line(light,3.1,dx-8,27,dx+7,27)
      line(light,3.1,dx+1,21,dx+7,27,dx+1,33)
    }
    end()
    end()
  }
  function passage(s){
    if(s.together){havenCrossing(s);return}
    const u=s.flight,glide=steady?.5:ease(u,0,1),last=s.phase==='ending',back=s.phase==='homebound'
    const r=min((last?.154:.116)*w,.153*h),k=min(w/750,h/540)
    const x0=w*.044+r*(.99-.42*glide),x1=w*.956-r*(.59+.57*glide)
    const y0=h*(.421-.046*glide),y1=h*(.348+.066*glide)
    const r0=r*(.95-.46*glide),r1=r*(.57+.48*glide)
    sky(!last,.539,true)
    // Shear the golden current across the screen so both steering directions stay legible.
    const shore0=y0+r0*.8,shore1=y1+r1*.8
    const crest=h*(portrait?.68:.7)-(shore0+shore1)/2
    function course(p,z=0){
      const offset=z*sin(PI*p)
      const along=p+.112*offset
      return {x:mix(x0,x1,along),y:mix(shore0,shore1,along)+crest*sin(PI*along)+h*.068*offset}
    }
    const bank=[],near=[]
    for(let j=0;j<=40;j++){
      const a=course(j/40,-1),b=course(1-j/40,1)
      bank.push(a.x,a.y)
      near.push(b.x,b.y)
    }
    line('#ffaf4b52',19*k,...bank,...near)
    cut(gradient(.46*h,.76*h,'#ffc85c','#ef8d3a','#ffdc6c','#b84d47'),...bank,...near)
    line(cream,2.5*k,...bank,...near)
    for(let j=0;j<85;j++){
      const a=(j*.618+t*.061)%1,z=.96*sin(8*j)
      const p=course(a,z),q=course(min(a+.011,1),z)
      if(j%6)line('#fff9c58c',k*(1.5+.65*sin(j+t*4)),p.x,p.y,q.x,q.y)
      else star(p.x,p.y,k*(3.8+1.4*sin(t*3+j)))
    }
    globe(last?'tepic':back?'windows':'roofs',x0,y0,r0,s)
    globe(last?'haven':back?'tepic':'windows',x1,y1,r1,s)
    // The lights travel separately until the final change of perspective.
    BOAT.forEach(([,y],i)=>{
      const lit=i<s.lit,px=w*(.217+i*.098+(i>=3?.095:0)),py=h*(.25-y*.074+DEPTH[i]*.037)
      if(lit)glow(px,py,23*k,'#ffce65c4')
      star(px,py,k*(lit?6.4+(steady?0:sin(3*t+i)):3.7),lit?cream:'#a8c4ef98')
    })
    if(!last){
      const cord=x=>{
        const v=(x-x0)/(x1-x0)
        return mix(y0-r0*.48,y1-r1*.48,v)+h*(portrait?.12:.061)*sin(PI*v)
      }
      const string=[]
      for(let i=0;i<=24;i++){
        const x=mix(x0+.88*r0,x1-.88*r1,i/24)
        string.push(x,cord(x))
        if(i%2)oval(gold,x,cord(x),2.2*k)
      }
      line('#ffdc9abf',1.6*k,...string)
      GATES.forEach((gate,i)=>{
        const p=course(gate,.51*gateSide(s,i))
        lantern(s,i,p.x,cord(p.x),p.y,min(w/465,h/560))
      })
    }
    const {x,y}=course(u,s.boatZ)
    const size=k*(.77+.36*sin(PI*u))
    for(const side of [-1,1]){
      for(let j=0;j<12;j++){
        const age=(j/12+1.4*t)%1
        const p=course(max(0,u-.102*age),s.boatZ+age*(side*.37-.19*s.steer))
        oval(cream,p.x,p.y,size*(6-4*age),1.45*size)
      }
    }
    for(let i=0;i<2;i++)if(s.windMask&(1<<i))star(x-(78+25*i)*size,y+(-31+9*sin(t*4+i))*size,6*size,gold)
    const pitch=-s.steer*.23
    targets.boat=boat(x,y,size,pitch)
    if(s.together&&!last){
      passenger(s,x,y,size,pitch,false,.51*size,[18,-39])
      passenger(s,x,y,size,pitch,true,.425*size,[15,-37])
    }else passenger(s,x,y,size,pitch,last,.55*size,[19,-42],false)
  }
  function charge(x,y,r,u){
    if(u<=0)return
    c.beginPath()
    c.arc(x,y,r,-PI/2,(2*u-.5)*PI)
    c.lineWidth=3.6
    c.strokeStyle=cream
    c.stroke()
  }
  function winch(s){
    sky(false,.13)
    const k=min(w/(portrait?480:532),h/540),half=w*(portrait?.46:.35)/k
    const left=-half*.47,right=half*.5,top=-.48*h/k,hub=top*.49
    const radius=min(105,-top*.345,half*.46)
    const liftY=value=>-29+(top+116)*value/1.35
    const y=liftY(s.lift),band=liftY(LIFT_TARGET),margin=liftY(LIFT_TARGET-LIFT_TOLERANCE)-band
    begin(w*.5,h*.715,k)
    // A dock with the two pulleys fastened to its upper beam.
    for(const x of [left,right+66]){
      line(wood,19,x,0,x,top-14)
      line('#b66148',6,x-4,0,x-4,top-12)
      line(wood,10,x,top+52,x-Math.sign(x)*56,top)
      box('#e69550',x-13,-21,26,21)
    }
    line(wood,18,left-29,top,right+87,top)
    line('#fdab63',4,left-29,top-7,right+87,top-7)
    box(gradient(0,120,'#903e47','#291d39'),-w/k,0,2*w/k,h/k)
    for(let i=-Math.ceil(half/56)-2;i<=Math.ceil(half/56)+2;i++){
      box(i%2?'#d1754a':'#b85544',56*i,-3,55,15)
      oval('#743043',56*i+6,5,1.9)
    }
    line('#ffc87a',3,-w/k,-3,w/k,-3)
    for(const x of [left+18,right-18]){
      begin(x,top,1,-(y+29)/18)
      oval(ink,0,0,19)
      oval('#c76038',0,0,15)
      for(let i=0;i<3;i++){
        c.rotate(PI/3)
        line(gold,3,-14,0,14,0)
      }
      oval(wood,0,0,8)
      oval(cream,0,0,4)
      end()
    }
    c.beginPath()
    c.moveTo(left,hub)
    c.arc(left+18,top,18,PI,1.5*PI)
    c.arc(right-18,top,18,1.5*PI,2*PI)
    c.lineTo(right,y-56)
    c.lineWidth=6
    c.strokeStyle=ink
    c.stroke()
    c.lineWidth=3
    c.strokeStyle=cream
    c.stroke()
    // Wind flows horizontally past the vertical reference mark on the sail.
    for(let i=0;i<17;i++){
      const p=(i*.618+t*(.23+.5*s.air))%1
      const x=mix(-w*.55/k,left+radius,p),dy=hub+radius*(.77*sin(i*7)+.065*sin(t+i))
      const length=12+44*s.air
      line('#fff5cebf',1+2*s.air,x-length,dy,x,dy)
      if(i%3===0)line(cream,2.7,x-7,dy-5,x,dy,x-7,dy+5)
    }
    begin(left,hub,radius/100)
    oval('#42264591',0,0,105)
    for(let i=-5;i<=5;i++){
      begin(0,0,1,i*PI/12)
      line(i?gold:cream,i?2:5,0,-102,0,i?-96:-88)
      end()
    }
    c.rotate(s.sail*PI/180)
    cut('#f6b04d',0,-84,46,-55,55,43,0,84,-50,53,-45,-55)
    cut(cream,0,-84,46,-55,31,43,0,84)
    cut('#ec6c44',-45,-55,0,-84,0,0,-50,53)
    cut('#ff9562',0,-84,46,-55,0,0)
    line(wood,5,0,-90,0,89)
    line(wood,3,-45,-55,55,43)
    line(wood,3,-50,53,46,-55)
    cut(cream,-9,-87,0,-102,9,-87)
    oval(wood,0,0,18)
    oval(gold,0,0,13)
    star(0,0,7,wood)
    end()
    // The fixed band and the moving badge use the same height scale.
    for(let i=0;i<=9;i++)line('#edb27e',2,right+62,liftY(i*.15),right+72,liftY(i*.15))
    begin(right,band)
    box('#4020438a',-81,-margin-3,162,2*margin+6)
    box('#ffc52f78',-81,-margin,162,2*margin)
    for(const side of [-1,1]){
      line(gold,3,-81,side*margin,81,side*margin)
      cut(cream,side*79,-8,side*65,0,side*79,8)
    }
    end()
    begin(right,y)
    line(wood,6,-43,-17,0,-56,43,-17)
    line(gold,2.5,-43,-17,0,-56,43,-17)
    oval(wood,0,-56,6)
    oval(gold,0,-56,3)
    const weights=s.mass*2
    for(let j=0;j<weights;j++){
      const x=(j-(weights-1)/2)*21
      oval(ink,x,-34,6)
      oval('#efab58',x,-34,3)
      cut('#22334d',x-7,-32,x+7,-32,x+10,-14,x-10,-14)
      line('#799aaf',3,x-4,-28,x-5,-21)
    }
    cut(wood,-48,-18,48,-18,39,22,-39,22)
    cut('#d66e38',-43,-14,43,-14,36,18,-36,18)
    for(let i=-3;i<=3;i++)line('#ffb552',3,i*12,-12,i*10,17)
    for(let j=-1;j<=1;j++)line('#964239',2,-39,j*8+2,39,j*8+2)
    line('#ffd170',5,-47,-17,47,-17)
    const ready=s.byWind||Math.abs(y-band)<=margin
    if(ready)glow(0,0,52)
    oval(ink,0,0,17)
    star(0,0,9,ready?cream:gold)
    charge(0,0,14,s.byWind?1:s.stable)
    end()
    for(const side of [-1,1])flowers(side*(half+19),21,1.16)
    end()
  }
  function optic(s){
    sky(true,.105)
    box('#0d163f80',0,0,w,h)
    const unit=PI/180,k=min(w/(portrait?465:524),h/540)
    const pivot=.676*h,source=(.22*h-pivot)/k,distance=214
    const span=w*(portrait?.47:.35)/k,angle=2*s.tilt*unit
    begin(w*.5,pivot,k)
    // The brass arc is centred on the mirror's pivot.
    for(const side of [-1,1]){
      const x=span*side
      line(ink,20,x,33,x,-105,side*201,-105)
      line('#ba6948',7,x,33,x,-105,side*201,-105)
      line(gold,2,x-3,33,x-3,-108,side*201,-108)
      oval(wood,x,-105,14)
      oval(gold,x,-105,9)
      star(x,-105,5,wood)
      line(wood,8,x,33,x-side*54,33)
    }
    c.beginPath()
    c.arc(0,0,distance+15,-160*unit,-20*unit)
    c.strokeStyle=ink
    c.lineWidth=14
    c.stroke()
    c.strokeStyle='#cc875b'
    c.lineWidth=5
    c.stroke()
    for(let i=-11;i<=11;i++){
      begin(0,0,1,i*6*unit)
      line(gold,2,0,-distance-12,0,-distance-(i%3?7:2))
      end()
    }
    line(wood,12,-span,37,span,37)
    line(gold,3,-span,31,span,31)
    cut('#9f4c42',-36,31,-15,0,15,0,36,31)
    oval(wood,0,0,23)
    oval(gold,0,0,18)
    oval(ink,0,0,12)
    line('#ffd46447',21,0,source,0,0)
    line(gold,5,0,source,0,0)
    line(cream,2,0,source,0,0)
    begin(0,0,1,angle)
    line('#84f9ff40',22,0,0,0,-distance)
    line('#94fbff',6,0,0,0,-distance)
    line('#ffffff',2,0,0,0,-distance)
    glow(0,-distance,33,'#8effffcf')
    star(0,-distance,6,'#eeffff')
    end()
    for(let j=0;j<3;j++){
      const p=.18+.62*((j/3+t*.58)%1)
      begin(0,0,1,angle)
      line('#baffff',2.8,-7,7-distance*p,0,-distance*p,7,7-distance*p)
      end()
      line(gold,2.8,-7,source*(1-p)-7,0,source*(1-p),7,source*(1-p)-7)
    }
    glow(0,source,52)
    oval(wood,0,source,17)
    oval(gold,0,source,13)
    star(0,source,10)
    for(const side of [-1,1]){
      const a=side*GLASS_ANGLE*unit,r=distance*sin(GLASS_TOLERANCE*unit)
      const done=s.byGlass&(side<0?1:2),hit=Math.abs(2*s.tilt-side*GLASS_ANGLE)<=GLASS_TOLERANCE
      begin(distance*sin(a),-distance*cos(a),1,a)
      if(done||hit)glow(0,0,71,done?'#ffc259da':'#85ffffcc')
      oval('#141f40',0,0,29)
      oval(done?gold:'#5e8fbb',0,0,26)
      oval('#253463',0,0,23)
      cut(done?'#ff8a35':'#856cd9',-r,0,0,-27,r,0,0,27)
      cut(done?cream:'#b6ffff',-r,0,0,-27,0,0)
      cut(done?gold:'#64e4ed',0,0,r,0,0,27)
      if(done||hit)star(0,0,9)
      if(done||hit)charge(0,0,29,done?1:s.stable)
      end()
    }
    // A positive tilt rotates the mirror clockwise. Its normal bisects both rays.
    begin(0,0,1,s.tilt*unit)
    box(wood,-63,0,126,13)
    box('#59a7cf',-58,0,116,8)
    line('#f1ffff',4,-60,0,60,0)
    for(const x of [-62,62])oval(gold,x,4,6)
    glow(0,0,34,'#adffffb9')
    star(0,0,7)
    end()
    end()
  }
  function nightBoat(s){
    const a=s.constellation?0:s.skyAngle,aligned=Math.abs(a)<SKY_TOLERANCE
    const k=min(.32*w,.37*h)/170,horizon=h*.79
    sky(true,.094,true)
    box(gradient(0,horizon,'#061135a4','#0b183697','#45367336'),0,0,w,horizon)
    // Layers of translucent light drift behind the six nearer stars.
    for(let j=0;j<3;j++){
      const rim=[0,0]
      for(let i=0;i<=40;i++){
        const u=i/40
        rim.push(u*w,h*(.4+.15*sin(5*u+.16*t+j*.5)+.042*cos(14*u+j+a*.25)))
      }
      cut(gradient(0,.58*h,'#203c8400',j===1?'#9362eb28':'#57dfe722','#7bffff09'),...rim,w,0)
    }
    for(let i=0;i<135;i++){
      const x=((i*.618034+1.5-a*.046*(1+i%3))%1)*w,y=(.047+i*.319%1*.669)*h
      oval(i%4?'#92d7ff91':'#ffe7bfb3',x,y,.8+.38*sin(t+i))
    }
    for(let j=0;j<2;j++){
      const ridge=[0,horizon]
      for(let i=0;i<=26;i++){
        const u=i/26
        ridge.push(u*w,horizon-h*(.026+.022*cos(i*1.65+j)+(.44-j*.18)*(u-.5)**2))
      }
      cut(j?'#152143':'#303066',...ridge,w,horizon)
    }
    for(const side of [-1,1]){
      for(let j=0;j<4;j++)house(w*(.5+side*.464)-side*j*k*33,horizon,k*(.69-j*.095),true,'#454365')
    }
    box(gradient(horizon,h,'#42669d','#122650','#0b1333'),0,horizon,w,h-horizon)
    for(let i=0;i<82;i++){
      const p=i*.38197%1,x=w*(i%3?i*.7449%1:.094+.027*sin(i)) + 7*sin(t+i)
      oval(i%3?'#8cd0ff60':'#ffd6a4af',x,horizon+.21*h*p,k*(7+6*cos(t+i)),1.2)
    }
    begin(w*.5,h*.5175,k)
    const lights=s.logSky||{points:BOAT,depth:DEPTH,links:LINKS}
    const stars=lights.points.map(([x,y],i)=>[170*(x-a*lights.depth[i]),-170*(y-.36*a*lights.depth[i])])
    if(s.constellation){
      glow(0,0,231,'#ffb14751')
      for(const [i,j] of lights.links){
        line('#ffbd4e4d',10,...stars[i],...stars[j])
        line('#ffe8a3',2.5,...stars[i],...stars[j])
      }
    }
    stars.forEach(([x,y],i)=>{
      const r=8+lights.depth[i]*2+sin(t*2+i)
      glow(x,y,aligned?54:34,aligned?'#ffc64bd9':'#67ecffbd')
      star(x,y,r*1.4,aligned?gold:'#76dcff')
      star(x,y,r,'#fffedb')
      if(aligned&&!s.constellation)charge(x,y,19,s.stable)
    })
    end()
  }
  function river(s){
    const swap=s.phase==='gift'?ease(s.age,0,1.08):0
    const home=s.phase==='home'||s.phase==='gift'
    const u=home?0:s.travel
    const leave=ease(u,.035,.29),aboard=ease(u,0,.096)
    const glide=ease(u,0,1)
    const held=s.phase==='hold'
    const edge=portrait?max(w*.51,min(w*.58,w-141)):w*.57,y=h*(portrait?.704:.684)
    const k=min((edge-.077*w)/365,h/350),x=edge-w*.75*leave
    const open=min(w/580,h/410)
    const size=mix(k,open*(.94+.3*sin(u*PI)),leave)
    const bx=mix(edge+s.boatX*100*k,w*(.38+.22*glide+.16*s.boatZ),leave)
    const by=mix(y+k*(12+s.boatZ*55+3*sin(t*4)),h*(.706-.124*glide+.035*sin(u*PI*3)+.045*s.boatZ),leave)
    const nx=x+(-365+345*swap)*k,ny=y-k*56*sin(swap*PI)
    const lx=x+(s.x-.44)*100*k,dir=held||swap?1:face
    const patio=patioPose(s,steady),little=patio?.nico,big=patio?.lia
    const liftN=78*k*(little?.lift||0),liftL=78*k*(big?.lift||0)
    sky(home,.8,false,home)
    if(!home){
      isle(w*(.779-.076*glide),h*(portrait?.47:.395),short*(.00128+.00088*glide))
      isle(w*(.47-.36*glide),h*.24,short*.00045,true)
    }
    const angle=home?0:s.angle*.65*(1-aboard)
    if(leave<1){
      courtyard(x-40*k,y,k)
      if(patio){
        if(little.lift>=.08)oval('#160d295c',nx,ny+k,(21-6*little.lift)*k,4*k)
        if(big.lift>=.08)oval('#160d295c',lx,y+k,(25-7*big.lift)*k,5*k)
        for(const p of patio.petals){
          oval('#ff7287',(p.nico?nx:lx)+78*k*p.x,y-78*k*p.y,95*k*p.size,46*k*p.size,-p.angle)
        }
      }
      const hand=little?[20+4*little.swing-2*little.bend,-41-6*little.swing+5*little.bend]:[20,-41]
      if(swap<1)child(nx,ny-liftN,k*(.85-.5*swap),true,1,swap?sin(t*12):0,hand,0,
        {idle:s.idle,fan:!swap,size:.96,tilt:home?1.18:.86-1.27*s.fan+(patio?.fanTilt||0),
          leap:little?.gait.leap,duck:little?.bend,lean:little?.lean,glance:little?.glance})
      if(!home||swap)petals(x-312*k,y,w*.43+315*k,k,home?s.breath:s.wind)
      if(swap){
        child(lx,y,k,false,dir,stride,[24,-43])
        fan(lx+24*k,y-43*k,k*.93,.73-1.1*s.breath)
      }
      if(!u)targets.nico=point(nx,ny-liftN-97*k)
    }
    if(u>0){
      for(let i=0;i<24;i++){
        const p=(i*.618+2*t)%1
        oval('#ffeaac99',bx-size*(40+178*p),by+size*p*26*sin(i*7),size*(14-13*p),size*1.4)
      }
    }
    const pitch=-angle-s.steer*.17
    if(aboard||swap===1)targets.boat=boat(bx,by,size,pitch)
    if(swap===1)passenger(s,bx,by,size,pitch,true,size*(.39+.08*aboard),null,false)
    else if(!swap){
      const grip=[(bx-lx)/k-48*cos(angle)-29*sin(angle),(by-y)/k+48*sin(angle)-29*cos(angle)]
      const spot=paperSeat(false,size,paperRoll(t,pitch))
      const step=stride*(1-(big?.gait.leap?.crest||0))
      const reach=big?[-9+10*step-9*big.swing+17*big.bend,-31-10*big.swing+3*big.bend]:null
      child(mix(lx,bx+spot.x,aboard),mix(y,by+spot.y,aboard)-k*31*sin(aboard*PI)-liftL,
        mix(k,size*.47,aboard),false,aboard?1:dir,step,held?grip:reach,0,
        {idle:s.idle,deck:s.deck,seated:ease(aboard,.71,1),leap:big?.gait.leap,duck:big?.bend,lean:big?.lean,glance:big?.glance})
    }
    if(!aboard&&swap!==1)targets.boat=boat(bx,by,size,pitch)
    if(s.phase==='arrived')targets.exit=targets.boat
    if(held){
      const ready=s.angle<=PI/6
      line(ready?cream:gold,k*3,bx+59*k,by-10*k,bx+96*k,by-10*k,bx+88*k,by-18*k)
      if(ready)star(bx+94*k,by-10*k,k*8)
    }
  }
  function sleepingCat(x,y,k){
    begin(x,y,k)
    const breath=1.5*sin(t*2.6)
    oval('#3b1f37af',0,0,42,6)
    oval('#cc5b29',7,-17,32,17+breath)
    oval('#f69239',7,-19,30,14+breath)
    for(let i=0;i<3;i++)oval('#b53f22',i*9,-27-breath,2.4,6,.29)
    line('#a63921',10,32,-19,39,-10,32,-3,17,-2,10,-4+breath)
    line('#ffce89',9,13,-3,6,-5+breath)
    begin(-21,-15+breath*.35,1,-.15)
    cut('#f28534',-18,-2,-20,-27,-4,-14,7,-13,18,-26,16,-3)
    cut('#85383b',-16,-11,-17,-21,-8,-14)
    cut('#85383b',10,-11,15,-20,15,-7)
    oval('#ffaf49',0,-1,19,15)
    oval(cream,-4,6,11,6)
    for(const side of [-1,1])line(wood,2,side*7-4,0,side*7-1,2,side*7+2,0)
    oval(wood,-2,5,2,1.5)
    end()
    end()
  }
  function haven(s){
    if(s.together){havenCrossing(s);return}
    const u=s.phase==='end'?1:ease(s.age,0,6.3)
    const k=min(w/570,h/415),x=w*(.35+.38*u),y=h*(portrait?.73:.69)-15*k*u
    sky(false,.735)
    glow(w*.73,y,147*k,'#ffcb63d9')
    const dock=w*.82
    const bank=y-26*k
    box('#804450',dock-37*k,bank,w,21*k)
    line(gold,4*k,dock-37*k,bank,w,bank)
    jacaranda(w*.92,bank,2.12*k)
    for(let i=0;i<4;i++)house(w*.83+65*i*k,bank,k*(1-.12*i),true,'#c9744b',i===0)
    box(wood,dock,y-4*k,w,22*k)
    for(let i=0;i<6;i++){
      const px=dock+i*47*k
      box('#dfa05a',px,y-17*k,45*k,17*k)
      if(i%2===0)box('#874644',px+8*k,y-28*k,11*k,85*k)
    }
    if(echoes(s)&1)sleepingCat(dock+53*k,y-17*k,1.1*k)
    targets.boat=boat(x,y,k)
    passenger(s,x,y,k,0,true,k*.61,[17,-60+sin(t*6)*8],false)
    flowers(w,h,k*2.4)
    petals(x-k*215,y-80*k,345*k,k,.2)
  }
  function havenCrossing(s){
    // A short, continuous homecoming across the visible channel. No planet cutaway.
    const u=s.phase==='ending'?ease(s.age,1.14,8.85):1,k=min(w/640,h/460),waterY=h*(portrait?.634:.683)
    const horizon=waterY-89*k
    box(gradient(0,horizon,'#222859','#a66483','#fe9d68','#ffdea0'),0,0,w,horizon)
    const sunX=w*.474,sunY=horizon-49*k
    glow(sunX,sunY,short*.38,'#ffd17e97');oval('#fff0b0',sunX,sunY,short*.051)
    for(let j=0;j<52;j++){
      const x=(j*.7834%1)*w,y=(j*.4361%1)*horizon*.71
      if(j%7)oval('#fff1d69e',x,y,.96+.36*cos(t+j))
      else star(x,y,2+.82*sin(t+j))
    }
    tepicPaper(c,w,h,t,{horizon:horizon/h,house:false,planets:[],shift:0})
    box(gradient(horizon,h,'#ffc183','#c57e77','#476685','#214963','#11243d'),0,horizon,w,h-horizon)
    for(let j=0;j<193;j++){
      const x=(j*.6288%1)*w+3*k*sin(t+j),y=horizon+(j*.41421%1)*(h-horizon)
      const shimmer=Math.abs(x-sunX)<(y-horizon)*.36+17*k
      oval(shimmer?'#ffe493b0':'#ffe9d649',x,y,(.3+.6*(y-horizon)/(h-horizon))*k*(28+16*sin(t+j)),.68*k)
    }
    const left=w*.19,right=w*.81,dockY=waterY-13*k
    const bx=w*.224,width=w*.552,level=u=>waterY-(41+43*sin(u*PI))*k
    for(let j=0;j<44;j++){
      const a=j/44,b=(j+1)/44,x=bx+a*width,xx=bx+b*width+.74,y=level(a),yy=level(b)
      cut(j%3?'#924450':'#ca6957',x,y,xx,yy,xx,yy+13*k,x,y+13*k)
      line('#ffca76',2.1*k,x,y,xx,yy)
      line(wood,1.7*k,x,y-11*k,xx,yy-11*k)
      if(j%4===0)line(wood,2*k,x,y,x,y-11*k)
      if(j%8===2){glow(x,y-12*k,11*k);oval(cream,x,y-12*k,1.76*k)}
    }
    for(const d of [-1,1]){
       const x=w*(.5+.478*d),y=waterY-39*k
       oval('#513751',x,y,w*.267,22*k)
       oval('#426456',x,y-6*k,w*.265,18*k)
       house(x-17*d*k,y-9*k,1.16*k,true,d===1?'#efa253':'#ce6c4b')
       jacaranda(x-d*97*k,y-3*k,1.51*k)
       for(let i=0;i<23;i++){
          const xx=x-d*k*(44+4.4*i),yy=y+cos(i*2)*5*k
          oval(i%3?'#236c54':'#5d8639',xx,yy,k*6,k*4)
          oval(i%2?'#ff9049':'#ffbe25',xx,yy-4*k,2.7*k)
       }
    }
    cut('#5d4b59',0,waterY-40*k,w*.22,waterY-40*k,w*.26,waterY+3*k,0,waterY+8*k)
    cut('#755349',w*.72,waterY-43*k,w,waterY-58*k,w,waterY+8*k,w*.74,waterY+4*k)
    line('#e6b36c',5*k,0,dockY,w*.28,dockY)
    line('#e6b36c',5*k,w*.70,dockY,w,dockY)
    for(const [x,side] of [[w*.22,1],[w*.77,-1]]){
      box('#75494a',x-32*k,dockY-5*k,64*k,13*k)
      for(let j=0;j<3;j++)box('#8d5c4c',x+(j-1)*23*k-3*k,dockY+4*k,6*k,30*k)
      const post=x-side*27*k
      line(wood,4*k,post,dockY,post,dockY-79*k)
      glow(post,dockY-83*k,38*k)
      box(wood,post-7*k,dockY-94*k,14*k,22*k)
      box(cream,post-4.4*k,dockY-92*k,8.8*k,16*k)
      cut(rust,post-9*k,dockY-94*k,post,dockY-102*k,post+9*k,dockY-94*k)
    }
    const nx=mix(left+61*k,right-52*k,u),ny=waterY-22*k+sin(t*2.6)*2*k
    if(s.tabby||(s.found&1))sleepingCat(right+22*k,dockY-10*k,.58*k)
    // Lía stays on the first quay, holding the fan as she watches Nico cross.
    child(left-9*k,dockY-8*k,.57*k,false,1,.08*sin(t*2),[16,-48])
    fan(left+17*k,dockY-48*k,.43*k,.75+.11*sin(t*2))
    for(let j=0;j<17;j++){
      const p=j/17,x=mix(left+18*k,nx-30*k,p),y=ny+sin(t*3+j*.8)*p*9*k
      oval('#f6dba38c',x,y,2*k*(1-p*.7),1.5*k)
    }
    const wave=u>.88?[20,-55+sin(t*7)*11]:[16,-43]
    const pitch=-.035*sin(t*2.1)
    targets.boat=boat(nx,ny+17*k,.55*k,pitch)
    const seat=paperSeat(false,.55*k,paperRoll(t,pitch))
    child(nx+seat.x,ny+17*k+seat.y,.49*k,true,u>.89?-1:1,0,wave,0,{seated:1})
    if(u>=1){
      for(let j=0;j<3;j++)star(right+26*k+j*14*k,waterY-106*k+sin(t*3+j)*4*k,4*k,'#fff2bf')
    }
    if(s.patched){
      box('#117e80',nx-4*k,ny-5*k,8*k,7*k)
      for(const d of [-1,1])line(cream,.7*k,nx-2.6*k,ny+(-1.5+d*2.3)*k,nx+2.6*k,ny+(-1.5-d*2.3)*k)
    }
  }
  function bell(x,y,k,ringing){
    begin(x,y,k,ringing?.3*sin(11*t):0)
    oval(wood,0,20,5)
    oval('#f8ad38',0,-1,16,18)
    cut(gold,-16,-2,16,-2,18,11,24,16,-24,16,-18,11)
    line('#bc5a32',3,-23,16,23,16)
    oval(cream,6,-6,3,6,-.17)
    if(ringing)star(27,-18,5+2*sin(t*6))
    end()
  }
  function loaf(x,y,k){
    begin(x,y,k,-.1)
    oval('#ae4e2d',0,0,27,13)
    oval('#f6a54b',0,-3,26,12)
    for(let i=-1;i<=1;i++)oval(cream,i*11,-7,2.5,6,.43)
    end()
  }
  function concha(){
    oval('#8d3d32',0,-24,32,15)
    oval('#e37a32',0,-28,31,17)
    oval(cream,0,-31,29,15)
    for(let i=-2;i<=2;i++)line('#dc803a',2.5,i*6,-44+1.4*i*i,i*11,-34,i*10,-20)
    line('#dc803a',2.5,-27,-26,-9,-31,9,-31,27,-26)
    for(let i=0;i<3;i++){
      const u=(i/3+t*.38)%1
      oval('#fff9debd',-11+10*i+3*sin(i+4*t),-47-u*20,2*(1-u),5*(1-u))
    }
  }
  function rooster(x,y,k){
    begin(x,y,k)
    oval('#201d4877',0,0,31,7)
    line(wood,6,0,0,0,-65)
    oval(gold,0,-48,8)
    begin(0,-64,1,.075*sin(t*3))
    line(gold,5,-38,0,44,0)
    cut(gold,60,0,37,-11,37,11)
    cut(gold,-49,-9,-35,-9,-25,0,-35,9,-49,9,-41,0)
    const spectrum=['#ff6358','#ffb943','#e6fe74','#64ffd2','#73d3ff','#b38bff']
    for(let i=0;i<spectrum.length;i++){
      const a=.95+i*.36
      oval(spectrum[i],-17+18*cos(a),-22-18*sin(a),7,24,PI*.5-a)
    }
    oval('#ff7460',1,-23,21,16)
    oval('#fdb93e',14,-36,11,17,.4)
    for(let i=0;i<3;i++)oval('#f03b4e',10+7*i,-53+2*sin(i+2),5,7)
    oval('#ffc948',20,-43,12,10)
    oval(ink,23,-44,2.2)
    cut(cream,30,-46,41,-41,30,-38)
    oval('#7adbf5',-4,-23,14,8,.22)
    line(gold,3,5,-12,8,-1)
    end()
    end()
  }
  function arrow(x,y,k,up=true){
    begin(x,y+sin(3*t)*2,k)
    oval('#132943dd',0,0,15)
    c.rotate(up?0:PI)
    line(cream,3,0,8,0,-7)
    line(cream,3,-7,-1,0,-8,7,-1)
    end()
  }
  function bakery(x,y,k,cool){
    begin(x,y,k)
    house(0,0,1.28,true,'#b16a52')
    oval('#e69660',-3,-56,15,17)
    oval(cream,-3,-72,22,9)
    oval(cream,-1,-79,13,10)
    oval(ink,2,-59,2)
    oval(wood,3,-50,6,2)
    box(wood,-43,-27,86,27)
    box('#ffb965',-47,-32,94,6)
    loaf(11,-38,.8)
    if(cool)petals(-33,-12,92,.45,1)
    else for(let i=0;i<3;i++){
      const p=(.5*t+i*.33)%1
      oval('#fff1c971',24+sin(t*4+i)*4,-53-p*26,3*(1-p),6*(1-p))
    }
    end()
  }
  function laundry(s,x,y,k){
    begin(x,y,k)
    const length=38+76*(s.freed?1:s.slack*.47+s.pull*.53)
    const sway=(s.freed?14:2)*sin(t*4)
    for(const ox of [0,149])line(wood,6,ox,0,ox,-139)
    line(cream,2,0,-132,149,-132)
    cut(cream,13,-132,length,-132,length+sway,-61,18+sway,-53)
    cut('#ffda92',13,-132,28,-132,33+sway,-57,18+sway,-53)
    line(rust,3,19+sway,-62,length-2+sway,-69)
    oval(wood,0,-126,13)
    oval(gold,0,-126,7)
    const hx=10-25*s.slack+43*s.pull,hy=-65+18*(s.slack-s.pull)
    line(gold,3,0,-126,hx,hy)
    if(!s.freed){
      oval('#a14a2c',hx,hy,9)
      oval(gold,hx,hy,6)
    }else{
      glow(0,-73,54)
      for(let j=0;j<3;j++)oval(cream,13*sin(4*t+j),-62-9*j,13,1.9)
    }
    end()
    targets.puzzle=point(x+hx*k,y+hy*k)
  }
  function mirrors(s,x,y,k,dx){
    const top=y-134*k
    for(const side of [-1,1]){
      const px=x+3.28*side*dx
      const active=s.lensSide===side,done=s.lensMask&(side<0?1:2)
      const error=active?s.aim-s.goal:0
      if(done||active){
        const focus=x+error*dx*2.2
        line('#95feff5e',14*k,px,top+27*k,focus,top)
        line('#feffd5',2*k,px,top+27*k,focus,top)
        glow(focus,top,37*k)
      }
      begin(px,top+27*k,k)
      line(wood,8,0,0,0,94)
      c.rotate(-side*.1+(active?s.aim*.7:done?side*.44:0))
      oval(gold,0,0,27,37)
      oval(gradient(-32,32,'#e0fff2','#7bdeea','#5879be'),0,0,23,33)
      line(cream,4,-13,-2,5,-22)
      if(done)star(3,0,10)
      end()
      targets[side<0?'west':'east']=point(px,top+27*k)
    }
    line(wood,7,x,top,x,y)
    chart(x,top+36*k,k*(.54+.75*s.light),s)
    glow(x,top,42*k)
    star(x,top,k*(12+2*sin(t*3)))
    targets.puzzle=point(x,top+36*k)
  }
  function passerby(x,y,k,side){
    const pace=sin(t*9),shawl=side>0?'#843657':'#25776c'
    begin(x,y,k)
    c.scale(cos(t*.47+side)<0?-1:1,1)
    oval('#27152b80',0,1,16,3)
    for(const sign of [-1,1])line(ink,5,sign*4,-16,sign*(4+6*pace),0)
    c.translate(0,Math.abs(pace)*2)
    cut(shawl,-7,-43,7,-43,13,-9,-14,-9)
    line(gold,2,-13,-13,11,-13)
    oval('#e69766',0,-49,9,11)
    oval(ink,5,-49,1.2,2)
    if(side>0){
      oval(ink,-4,-56,10,5,-.33)
      oval(ink,-11,-53,6)
      oval('#ff7b52',-8,-50,3)
    }else{
      oval('#e59949',0,-57,11,6)
      oval('#ffdb8b',0,-54,16,3)
    }
    line('#f7b564',5,0,-35,10,-25,17,-31)
    if(side>0){
      oval('#e46050',16,-33,6,4)
      cut('#d38a48',10,-32,27,-32,24,-23,14,-23)
    }else{
      glow(18,-22,20)
      box(gold,14,-28,8,12)
      box(cream,16,-26,4,8)
    }
    end()
  }
  function neighbourhood(cx,y,dx,k,night,awake){
    const walls=night?['#556184','#4b4766','#306377']:['#be6854','#a55156','#da834a']
    box(night?'#2e2d49':'#843b45',cx-6*dx,y,12*dx,16*k)
    line('#f8aa64',2*k,cx-6*dx,y,cx+6*dx,y)
    for(let i=-6;i<=6;i++){
      const size=.88+.24*cos(i*3.4)+.17*sin(i*1.2)
      const lit=awake>.22*Math.abs(i)
      const x=cx+i*dx+k*12
      if(i%3===0)jacaranda(x+37*k,y-9*k,k*1.44)
      house(x,y,k*size,lit,walls[(i+6)%3],i%2!==0)
      if(i%3===1&&lit){
        for(let j=0;j<4;j++){
          const p=(j*.25+t*.31)%1
          oval('#fff1d746',x+(22*p+16)*k,y-(size*89+p*49)*k,k*(3+12*p),k*(2+5*p))
        }
      }
    }
    // The breeze picks up a string of papel picado along the eaves.
    for(const side of [-1,1]){
      begin(cx,y,k)
      c.scale(side*dx/(k*91),1)
      const fabric=['#fc746b','#fbc562','#56dbcf','#cd72b4']
      const cord=[]
      for(const x of [91,471])line(wood,3,x,0,x,-136)
      for(let j=0;j<=10;j++){
        const x=91+38*j,hook=-102-30*(j/5-1)**2
        cord.push(x,hook)
        const shift=5*sin(t*3+j*.7+side)
        cut(fabric[(j+side+1)%4],x-13,hook-1,x+13,hook+1,x+12+shift,hook+15,x+shift,hook+22,x-12+shift,hook+15)
        star(x+shift*.5,hook+9,4,'#fff7dfbc')
      }
      line(cream,1.3,...cord)
      end()
    }
    if(awake>0){
      for(const side of [-1,1]){
        const x=cx+dx*(1.55*side+.46*sin(t*.47+side))
        passerby(x,y,k*.82,side)
      }
    }
  }
  let freedAt=-1,lastStreetTime=-1
  function street(s){
    if(!s.freed||s.t<lastStreetTime)freedAt=-1
    else if(freedAt<0)freedAt=s.t
    lastStreetTime=s.t
    const night=['windowLanding','windows','lens','map','reveal'].includes(s.phase)
    const landing=s.phase==='windowLanding'||s.phase==='disembark'
    const progress=landing&&!steady?ease(s.age,.25,6.4):1
    const y=h*(portrait?.69:.717),dx=min(w/10.35,h*.236),k=min(dx/91,h/432)
    const cx=w*.5+(1-progress)*dx*.63,px=cx+dx*(landing?-4.3:s.x)
    sky(night)
    neighbourhood(cx,y-34*k,dx,k,night,!night?2:s.phase==='reveal'?s.age:0)
    // The lamp on the sleeping harbour wakes with the rest of the street.
    if(night){
      begin(cx+1.91*dx,y-40*k,k)
      cut('#a87a82',-34,0,-19,-143,19,-143,34,0)
      box(wood,-22,-98,44,19)
      box(ink,-24,-167,48,31)
      cut(rust,-31,-167,0,-193,31,-167)
      if(s.phase==='reveal'){
        box(cream,-18,-161,36,18)
        glow(0,-152,80)
      }
      end()
    }
    for(let j=-7;j<=7;j++){
      const x=cx+dx*j
      box(night?'#373249':'#953f43',x-dx*.5,y-24*k,dx+1,h-y+24*k)
      oval(night?'#1a2035':'#46233e',x,y+136*k,dx*.4,k*84)
      box(night?'#64627a':'#de8155',x-dx*.5,y-24*k,dx-1,43*k)
      line('#ffc988',3*k,x-dx*.5,y+19*k,x+dx*.5,y+19*k)
    }
    const bellX=cx-2*dx
    line(wood,6*k,bellX-19*k,y,bellX-19*k,y-115*k,bellX+10*k,y-115*k)
    bell(bellX,y-97*k,k,s.bells>0)
    targets.bell=point(bellX,y-97*k)
    if(night)mirrors(s,cx,y,k,dx)
    else{
      mill(cx-3.28*dx,y-10*k,k,!!(s.windMask&1))
      bakery(cx+2.67*dx,y-6*k,k,s.windMask&2)
      laundry(s,cx,y,k)
      targets.mill=point(cx-3.28*dx,y-97*k)
      targets.baker=point(cx+2.67*dx,y-57*k)
      targets.boat=targets.exit=boat(cx+4*dx,y-5*k,k*.84)
    }
    for(const ox of [-3.28,night?3.28:2.67])arrow(cx+ox*dx,y+39*k,max(.68,k))
    if(night&&s.together){
      const watch=s.phase==='reveal'?ease(s.age,.5,2.5)*(1-ease(s.age,4.15,6.17)):0
      child(Math.max(cx-5*dx,px-.699*dx),y+5*k,k*.719,true,1,stride*.92,watch>.07?[21+22*watch,-33-40*watch]:null,0,{idle:s.idle})
    }
    if(night&&s.phase==='reveal'){
       for(let j=0;j<3;j++){
          const color=j===1?'#abfff8':'#ffe3a1'
          const pos=age=>{
             const p=lightPath(age,j,steady,s.firstGift)
             return [cx+(p.x-.804)*dx,y-p.y*78*k+13*k,p]
          }
          const [x,yy,p]=pos(s.age)
          if(!steady&&s.age<6.73)for(let h=0;h<14;h++){
             const a=pos(s.age-h*.044),b=pos(s.age-(h+1)*.044)
             line(color+'ac',(1-h/14)*2.16*k,a[0],a[1],b[0],b[1])
          }
          glow(x,yy,p.size*k*718,color+'ba')
          star(x,yy,p.size*k*165,color)
       }
    }else if(!night&&s.freed&&!steady&&s.t-freedAt<4.38){
       for(let j=0;j<7;j++){
          const p=flightOfPaper(s.t-freedAt,j)
          if(p.size<.001)continue
          begin(cx+(p.x-.53)*dx,y-p.y*77*k,7.48*k*p.size)
          c.scale(j%2?1:-1,1);c.rotate(-p.pitch)
          cut('#ffac65',12,-2,-8,0,-11,5)
          cut('#ffd497',5,-1,-7,-p.fold*18,-4,2)
          cut(j===3?'#ffb848':cream,9,-1,-12,-2+p.fold*14,-5,4)
          end()
       }
    }
    const carry=s.phase==='carry'
    child(px,y,k*.91,false,face,stride,carry?[28,-42]:null,0,{idle:s.idle})
    if(carry){
      const gx=px+26*face*k
      glow(gx,y-45*k,k*48)
      for(let i=0;i<8;i++)star(gx+k*14*cos(t*3+i),y+k*(-45+11*sin(t*3+i)),k*3)
      targets.cargo=point(gx,y-45*k)
    }
    if(s.freed&&!night)petals(cx-60*k,y-44*k,dx*4,.8*k,s.wind)
    flowers(cx-4.93*dx,y+37*k,k*1.14)
    flowers(cx+4.8*dx,y+26*k,k*.9)
    return point(px,y).x
  }
  function encounter(id,p,lit,memory){
    const bob=sin(t*4)
    if(lit)glow(0,-41,82)
    switch(id){
      case 0: {
        const dy=lit?-21+bob*2:0
        line(rust,8,-13,-11,-38,-18,-37,-33+p*12)
        oval('#f59938',-8,-16+dy*.4,29,15-dy*.22)
        cut('#ffae54',-6,-23+dy,-8,-48+dy,9,-36+dy,25,-50+dy,27,-24+dy)
        oval('#ffae54',11,-22+dy,21,18)
        for(const sx of [4,20])oval(ink,sx,-24+dy,3,lit?5:1)
        oval(wood,13,-18+dy,3,2)
        break
      }
      case 1: {
        const x=8+19*p*sin(t*2),y=-39-58*p+5*p*bob
        line(cream,2,0,0,18,-15,x,y)
        begin(x,y,1,p*.34*sin(t*3))
        cut(rust,-29,0,0,-30,27,0,0,38)
        cut(gold,-29,0,0,-30,0,38)
        cut('#ffdfae',0,-30,27,0,0,0)
        line(cream,1,-29,0,27,0)
        end()
        break
      }
      case 2:
        line(wood,6,0,0,0,-104)
        begin(0,-73,1,-.5+p*PI+(lit?.1*bob:0))
        cut(gold,-46,-14,-29,-14,-16,0,-29,14,-46,14,-33,0)
        line(gold,5,-34,0,31,0)
        cut(gold,46,0,20,-14,20,14)
        oval(wood,0,0,5)
        end()
        break
      case 3:
        line(wood,6,-34,0,-34,-91,9,-91)
        bell(0,-60,1.42,lit)
        break
      case 4:
        box(wood,-42,-23,84,23)
        box('#e89252',-49,-29,98,8)
        if(lit)loaf(0,-45,1.36)
        else oval(cream,0,-39,26+p*6,-4*sin(p*PI*6)+14)
        break
      case 5:
        oval('#a75145',0,-32,46,52)
        box(rust,-46,-39,92,39)
        oval(ink,0,-33,33,31)
        if(p){
          glow(0,-33,90*p)
          for(let j=-1;j<=1;j++)cut(j?gold:cream,j*17-12,-14,j*17+6*bob,-14-p*(43-j*9+4*bob),j*17+9,-14)
        }
        break
      case 6:
        for(let i=0;i<8;i++){
          const a=i*PI/4
          oval(lit?(i%2?gold:'#71edf6'):'#7d92c5',24*cos(a),-48+24*sin(a),18,8,a)
        }
        star(0,-48,12,lit?cream:ink)
        break
      case 7:
        oval('#225077',0,-12,53,17)
        boat(-29+29*p,-10+4*bob,.43+p*.38)
        break
      case 8:
        begin(0,-47,1,p*2)
        if(p)for(let i=0;i<4;i++)line(['#ff8279',gold,'#9af2ac','#89eaff'][i],4,0,0,p*101,p*(i-1)*23)
        cut('#6ce1dc',-42,29,0,-39,41,29)
        cut('#ceedff',-42,29,0,-39,5,14)
        cut('#806cbe',-42,29,5,14,41,29)
        end()
        break
      case 9:
        begin(lit?22*sin(t*2):0,-33-p*(39+19*bob))
        for(const side of [-1,1]){
          oval(gold,side*16,-8,11+6*sin(11*t),21,-side*.84)
          oval(cream,side*12,8,9,12,side*.54)
        }
        oval(wood,0,0,5,18)
        end()
        break
      case 10:
        box('#fed98f',memory&2?-93:-49,-94,memory&2?142:98,88)
        if(memory&2){
          begin(-56+4*sin(t*2),-60+3*bob,1,.27*sin(t*3))
          cut(ink,-20,0,0,-23,19,0,0,24)
          line('#dda768',1.5,-18,0,17,0)
          line('#dda768',1.5,0,-21,0,21)
          line(ink,1.8,0,23,4,30,-6,36,-4,43)
          cut(ink,-2,27,9,34,11,27,0,34)
          end()
        }
        oval(ink,0,-24,26,18)
        oval(ink,4,-50,19,16)
        for(const side of [-1,1])oval(ink,4+9*side,-58-p*15,6,8+10*p,side*(.35+.11*bob))
        oval(cream,14,-52,3)
        break
      case 11:
        box(wood,-47,-96,94,96)
        box(gradient(-91,-7,'#29375c',p>.5?'#fff680':'#815487'),-41,-90,82,84)
        if(p)oval(gold,3,-8-35*p,19*p)
        for(const side of [-1,1])box('#266574',side*43,-92,-side*(41-52*p),87)
        if(memory&4)concha()
        box(wood,-49,-12,98,13)
        break
    }
  }
  function workshopMarker(s,x,y,k,dx,dz){
    const wind=s.area==='tiles',done=wind?s.byWind:s.byGlass===3
    const cyan='#77ffff',tint=wind?'#ffdd79':cyan
    if(!done){
      c.beginPath()
      c.ellipse(x,y,.68*dx,.68*dz,0,0,2*PI)
      c.strokeStyle=tint
      c.lineWidth=max(1.4,3*k)
      c.stroke()
    }
    const base=y-.4*dz
    begin(x,base,k)
    oval('#160f2f66',0,0,40,10)
    if(!done)glow(0,-59,(inspectAt(s)?83:66)+(steady?0:4*sin(3*t)),wind?'#ffcf49cc':'#66ffffaa')
    oval(ink,0,-11,33,12)
    oval(gold,0,-15,33,11)
    oval(wind?wood:'#1b6479',0,-17,30,9)
    if(wind){
      line(wood,5,-13,-16,-13,-88)
      line(wood,5,12,-16,12,-75,28,-75)
      line(cream,2,21,-75,21,-55,12,-44,30,-44,21,-55)
      oval(wood,21,-75,9)
      oval(gold,21,-75,6)
      cut('#da692c',9,-44,33,-44,30,-31,12,-31)
      for(let j=0;j<3;j++)line(gold,2,11+j,-43+j*5,31-j,-43+j*5)
      cut(cream,-35,-26,-13,-88,9,-26)
      cut('#f9ab3f',-35,-26,-13,-88,-13,-26)
      line(rust,4,-31,-31,5,-31)
      oval('#176a77',-13,-49,9)
      star(-13,-49,6)
    }else{
      line(gold,4,-13,-16,-20,-66,0,-83,20,-66,13,-16)
      for(const side of [-1,1]){
        const lit=s.byGlass&(side<0?1:2)
        begin(20*side,-66)
        oval(ink,0,0,18,21)
        oval(gold,0,0,16,19)
        oval('#18547a',0,0,14,17)
        cut(side<0?cyan:'#ff9439',-10,0,0,-15,10,0,0,15)
        cut(cream,-10,0,0,-15,0,0)
        if(lit)star(0,0,8)
        end()
      }
      begin(0,-33,1,-.29)
      oval(gold,0,0,25,15)
      oval('#399fc8',0,0,22,12)
      line(cream,4,-11,5,0,-8)
      line(cyan,2,-4,7,6,-7)
      star(13,0,5)
      end()
    }
    if(done){
      oval(ink,0,-106,14)
      line(gold,4,-7,-106,-2,-101,8,-112)
    }
    end()
    targets.bench=point(x,base-92*k)
  }
  function explore(s){
    const index=AREAS.indexOf(s.area),night=index>1
    const dx=min(w/10.36,h*.24),dz=h*(portrait?.071:.077),k=min(dx/88,h/494)
    const left=w*.5,top=h*(portrait?.59:.567)
    const sx=x=>left+x*dx,sy=z=>top+z*dz
    sky(night)
    neighbourhood(left,sy(-2.85),dx,k,night,2)
    box(wood,sx(-4.8),sy(-2.93),9.6*dx,6.22*dz)
    const tile=['#c3654a','#a86a52','#546596','#444167'][index]
    for(let j=0;j<8;j++)for(let i=0;i<12;i++){
      const x=sx(-4.8+i*.8),y=sy(-2.88+j*.72)
      box(tile,x,y,.8*dx-1,.72*dz-1)
      if((i+j)%2)box('#ffd5a017',x,y,.8*dx-1,.72*dz-1)
      if(i%3===0&&j%2)star(x+.4*dx,y+.36*dz,6*k,'#ffdfa726')
    }
    for(const side of [-1,1]){
      line('#ffdb90',k*3,sx(side*4.76),sy(-2.84),sx(side*4.76),sy(2.86))
      line('#ffdb90',k*3,sx(side*.89),sy(2.86),sx(side*4.76),sy(2.86))
      for(let i=0;i<5;i++)oval('#ffcf72',sx(side*(1.4+.67*i)),sy(3.05),3*k)
    }
    for(let j=-1;j<=1;j+=2){
      box('#14253899',sx(-.8),sy(j*2.55)-.38*dz,1.6*dx,.76*dz)
      arrow(left,sy(j*2.55),max(k,.77),j<0)
      flowers(sx(j*4.42),sy(2.87),k*1.25)
    }
    const current=spotAt(s),memory=echoes(s)
    if(s.area==='bridge'&&(memory&8))rooster(sx(1.79),sy(1.95),k)
    SPOTS.forEach(([x,z],i)=>{
      const id=index*3+i,done=!!(s.found&(1<<id))
      const p=done?1:i===current?s.effort:0
      const px=sx(x),py=sy(z)
      oval(done?'#ffdd5a7a':'#fffae989',px,py,dx*.79,dz*.74)
      oval('#39234199',px,py,dx*.76,dz*.69)
      begin(px,py,k)
      encounter(id,p,done,memory)
      star(39,-74+4*sin(t*3+i),done?10:6,done?gold:cream)
      end()
      targets.spots[i]=point(px,py-43*k)
    })
    if(s.area==='tiles'||s.area==='bridge')workshopMarker(s,sx(WORKSHOP[0]),sy(WORKSHOP[1]),k,dx,dz)
    const px=sx(s.x),py=sy(s.z)
    child(px,py,k*(.81+.045*s.z),false,face,stride,s.working?[22,-46+6*sin(t*11)]:null,0,{idle:s.idle})
    targets.exit=point(left,sy(2.55))
    return point(px,py).x
  }
  function draw(s,controls,dt,story){
    steady=!!controls.steady
    targets.bench=undefined
    w=max(1,canvas.clientWidth)
    h=max(1,canvas.clientHeight)
    const ratio=min(window.devicePixelRatio,1.5,Math.sqrt(1800000/(w*h)))
    if(canvas.width!==Math.round(w*ratio))canvas.width=Math.round(w*ratio)
    if(canvas.height!==Math.round(h*ratio))canvas.height=Math.round(h*ratio)
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    c.lineJoin='round'
    c.lineCap='round'
    portrait=w<h
    short=min(w,h)
    t=story.stage==='play'?s.t:story.time
    const scene=story.stage==='play'?s.area||s.phase:story.stage
    if(scene!==prevScene)face=s.phase==='home'?-1:1
    const moving=scene===prevScene&&(s.x!==prevX||s.z!==prevZ)
    if(moving&&s.x!==prevX)face=Math.sign(s.x-prevX)
    stride=moving?sin(t*13):0
    prevScene=scene
    prevX=s.x
    prevZ=s.z
    renderCount++
    if(story.stage==='title')title()
    else if(story.stage==='intro')intro(story.cue)
    else switch(s.phase){
      case 'walk': case 'hold': case 'return': case 'home': case 'gift':
      case 'sail': case 'arrived': river(s); break
      case 'crossing': case 'homebound': case 'ending': passage(s); break
      case 'winch': case 'optic': case 'sky':
        if(steady)t=0
        if(s.phase==='winch')winch(s)
        else if(s.phase==='optic')optic(s)
        else nightBoat(s)
        break
      case 'hands': hands(s); break
      case 'haven': case 'end': haven(s); break
      case 'roam': return explore(s)
      default: return street(s)
    }
    return max(-1,min(1,targets.boat?.x||0))
  }
  return {illustrated:true,ready:true,failed:false,loadAct(){},targets,draw,
    stats:()=>({illustrated:true,renderCount,benchReady:!!targets.bench})}
}
