const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const plans=[
  [
    {title:'Cloud Harbor',icon:'kite',engine:'route',action:'Catch the breeze',controls:['left','right','up','down','tap'],description:'Guide the kite through a winding cloud harbor and collect three wind bells.',solution:['right','tap','right','tap','up','tap'],targets:[[1,0],[2,0],[2,-1]],hint:'Follow the little wind path and tap each floating bell.',win:'The kite finds a bright way home.'},
    {title:'Ribbon Balance',icon:'fan',engine:'balance',action:'Let it fly',controls:['left','right','tap'],description:'Keep two paper kites level while the fan turns in the rooftop breeze.',solution:['left','left','tap'],target:0,hint:'Nudge the ribbon balance until its center bead rests at the gold mark.',win:'Both kites float at the same height.'}
  ],
  [
    {title:'Window Memory',icon:'bird',engine:'memory',action:'Touch the window',controls:['left','up','right'],description:'Watch three windows blink, then remember their lights after they go dark.',solution:['left','up','right'],pattern:['left','up','right'],hint:'Remember the little window lights, then tap them in order.',win:'The dark windows answer together.'},
    {title:'Echo Slider',icon:'bell',engine:'slider',action:'Catch the echo',controls:['left','right','tap'],description:'Slide a paper shutter until the far echo meets its reflection.',solution:['right','right','tap'],target:.5,hint:'Move the shutter toward the gold echo, then tap to catch it.',win:'One soft echo becomes two.'}
  ],
  [
    {title:'River See Saw',icon:'jar',engine:'balance',action:'Send the boat',controls:['left','right','tap'],description:'Help a little boat balance on the river see saw while water runs below.',solution:['left','left','tap'],target:0,hint:'Nudge the plank until its painted center bead sits level.',win:'The boat slides gently to the other bank.'},
    {title:'Leaf Current',icon:'feather',engine:'route',action:'Guide the leaf',controls:['left','right','up','down','tap'],description:'Steer a leaf through a curving stream without touching the stone edges.',solution:['right','tap','up','tap','left','tap'],targets:[[1,0],[1,-1],[0,-1]],hint:'Guide the leaf along the stream and tap each safe bend.',win:'The leaf reaches the little water wheel.'}
  ],
  [
    {title:'Sunday Memory',icon:'photo',engine:'memory',action:'Touch the keepsake',controls:['left','up','down','right'],description:'Study a few kitchen keepsakes, then find them again after the box closes.',solution:['up','left','down','right'],pattern:['up','left','down','right'],hint:'Remember the keepsakes as they appear, then tap them in order.',win:'The Sunday box opens in your memory.'},
    {title:'Pencil Trail',icon:'reel',engine:'trace',action:'',controls:['left','right','up','down'],description:'Draw one unbroken line around the old kitchen table.',solution:['right','right','down','left','left','up'],path:[[1,0],[2,0],[2,1],[1,1],[0,1],[0,0]],hint:'Use the arrows to follow the dotted path without lifting your pencil.',win:'A bright pencil line circles the whole room.'}
  ],
  [
    {title:'Petal Catch',icon:'feather',engine:'catch',action:'Catch the petal',controls:['left','right','tap'],description:'Slide a little basket beneath three drifting jacaranda petals.',solution:['left','tap','right','tap','right','tap'],targets:[-1,0,1],hint:'Move the basket below each petal and tap to catch it.',win:'Three petals ride home in the basket.'},
    {title:'Shape a Bouquet',icon:'seed',engine:'rotate',action:'Set the petal',controls:['left','right','tap'],description:'Turn three paper petals until they make a flower for the new yard.',solution:['right','right','tap','right','tap','right','right','tap'],angles:[2,1,2],hint:'Turn each petal into the gold flower shape, then tap to tuck it in.',win:'A jacaranda flower is ready for the new yard.'}
  ],
  [
    {title:'Catch the Lamplight',icon:'sun',engine:'slider',action:'Hold the light',controls:['left','right','tap'],description:'Slide a tiny mirror until it catches the lamp and paints a warm square.',solution:['right','right','right','tap'],target:.75,hint:'Slide the mirror toward the lamp glow, then tap to hold the light.',win:'A warm square of evening lands on the floor.'},
    {title:'Six Star Stitch',icon:'boat',engine:'connect',action:'Join the stars',controls:['left','right','up','down','tap'],description:"Join six stars with one pencil trail to find Nico's little boat.",solution:['right','tap','right','tap','down','tap','left','tap'],targets:[[1,0],[2,0],[2,1],[1,1]],hint:'Move from star to star and tap each one to stitch the map.',win:'The six stars make a paper boat.'}
  ]
]

plans[6]=[]
plans[7]=[
 {title:'The Last Windows',icon:'key',engine:'memory',action:'Answer',controls:['left','up','right','down'],pattern:['right','left','up','right'],solution:['right','left','up','right'],description:'Watch the four windows on the quay. Answer in the order they glow.',hint:'Follow the light from window to window.',win:'The keeper sees the answer across the bay.'},
 {title:'A Line of Silver',icon:'sun',engine:'slider',action:'Focus',controls:['left','right','tap'],target:1,solution:['right','right','right','right','tap'],description:'Slide the beam along the lighthouse lens until it meets the golden mark.',hint:'Find the one spot where the two lights meet.',win:'Silver light spills over the sill.'}
]
plans[8]=[
 {title:'Across the Eaves',icon:'kite',engine:'route',action:'Tie a knot',controls:['left','right','up','down','tap'],targets:[[0,-1],[1,-1],[1,0]],solution:['up','tap','right','tap','down','tap'],description:'Carry a line over the rooftops and tie it at three little bells.',hint:'Follow the glow and tie a knot at each bell.',win:'The line runs from the mill to the bakery.'},
 {title:'The Miller’s Scale',icon:'loaf',engine:'balance',action:'Weigh the flour',controls:['left','right','tap'],target:-1,solution:['left','left','left','tap'],description:'Move the miller’s weight to the golden mark to measure one loaf.',hint:'Follow the gold mark on the beam.',win:'Just enough flour for one warm loaf.'}
]
export const sides=plans.map(row=>row.map(({title,icon,description})=>({title,icon,description})))

const labels={left:'Left',right:'Right',up:'Up',down:'Down',tap:'Act',hold:'Hold',listen:'Listen'}
const keyActions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'tap',Enter:'tap'}
const keyLabels={left:'← / A',right:'→ / D',up:'↑ / W',down:'↓ / S',tap:'Space / Enter'}
export function sideKeyAction(code){return keyActions[code]||null}
export function sideKeyHint(i,j){
  const actions=sideControls(i,j)
  const directional=actions.filter(a=>['left','right','up','down'].includes(a)).map(a=>keyLabels[a])
  const act=actions.includes('tap')?'Space / Enter to act':null
  return ['Keyboard: '+directional.join('  '),act,'R to replay','B / Esc to return'].filter(Boolean).join('  ·  ')
}
export function sideEngine(i,j){return plans[i]?.[j]?.engine||null}
export function sideControls(i,j){return plans[i]?.[j]?.controls?.slice()||[]}
export function sideSolution(i,j){return plans[i]?.[j]?.solution?.slice()||[]}
export function sideState(i=0,j=0){return {step:0,pos:0,balance:2,x:0,y:0,trace:0,angle:0,light:0,pattern:0,catch:0}}
const goalCount=plan=>plan.engine==='route'||plan.engine==='connect'?plan.targets.length:
  plan.engine==='trace'?plan.path.length:plan.engine==='memory'?plan.pattern.length:
  plan.engine==='catch'?plan.targets.length:plan.engine==='rotate'?plan.angles.length:1
export function sideMove(i,j,state,action){
  const plan=plans[i]?.[j]
  if(!plan||!state)return {state,outcome:'miss'}
  if(state.step>=goalCount(plan))return {state:{...state},outcome:'miss'}
  const next={...state};let outcome='adjust'
  const complete=()=>{next.step++;next.onTarget=false;outcome=next.step>=goalCount(plan)?'won':'step'}
  if(plan.engine==='memory'){
    if(action!==plan.pattern[state.step])return {state:next,outcome:'miss'}
    next.pattern++
    complete()
  }else if(plan.engine==='balance'){
    if(action==='left')next.balance=Math.max(-3,next.balance-1)
    else if(action==='right')next.balance=Math.min(3,next.balance+1)
    else if(action==='tap'){
      if(Math.abs(next.balance-(plan.target||0))>.05)return {state:next,outcome:'miss'}
      complete()
    }else return {state:next,outcome:'miss'}
  }else if(plan.engine==='slider'){
    if(action==='left')next.pos=Math.max(0,next.pos-.25)
    else if(action==='right')next.pos=Math.min(1,next.pos+.25)
    else if(action==='tap'){
      if(Math.abs(next.pos-plan.target)>.13)return {state:next,outcome:'miss'}
      complete()
    }else return {state:next,outcome:'miss'}
  }else if(plan.engine==='route'||plan.engine==='trace'||plan.engine==='connect'){
    if(['left','right','up','down'].includes(action)){
      const x=state.x+(action==='left'?-1:action==='right'?1:0)
      const y=state.y+(action==='up'?-1:action==='down'?1:0)
      const path=plan[plan.engine==='trace'?'path':'targets']
      if(plan.engine==='trace'){
        const index=path.findIndex(p=>p[0]===x&&p[1]===y)
        if(index!==state.trace)return {state:next,outcome:'miss'}
        next.x=x;next.y=y;next.trace++;complete()
      }else{
        const target=path[state.step]
        if(x!==target[0]||y!==target[1]||state.onTarget)return {state:next,outcome:'miss'}
        next.x=x;next.y=y;next.onTarget=true
      }
    }else if(action==='tap'){
      const target=plan[plan.engine==='trace'?'path':'targets'][state.step]
      if(plan.engine==='trace'||!state.onTarget||next.x!==target[0]||next.y!==target[1])return {state:next,outcome:'miss'}
      complete()
    }else return {state:next,outcome:'miss'}
  }else if(plan.engine==='catch'){
    if(action==='left')next.pos=Math.max(-1,next.pos-1)
    else if(action==='right')next.pos=Math.min(1,next.pos+1)
    else if(action==='tap'){
      if(next.pos!==plan.targets[state.step])return {state:next,outcome:'miss'}
      complete()
    }else return {state:next,outcome:'miss'}
  }else if(plan.engine==='rotate'){
    if(action==='left')next.angle=(next.angle+3)%4
    else if(action==='right')next.angle=(next.angle+1)%4
    else if(action==='tap'){
      if(next.angle!==plan.angles[state.step])return {state:next,outcome:'miss'}
      complete();next.angle=0
    }else return {state:next,outcome:'miss'}
  }
  return {state:next,outcome}
}

const colors={ink:'#281f37',navy:'#142e49',cream:'#fff4cb',gold:'#ffc765',rust:'#c85239',teal:'#128a8a',pink:'#eb94c3',mint:'#93f6df',wood:'#653044'}
const {sin,cos,PI}=Math
const tau=PI*2

function drawArt(c,plan,i,j,state,time,memoryTime,calm,still,w,h){
  const step=state.step
  const short=Math.min(w,h),scale=Math.min(w/430,h/230)
  const ink=colors.ink,cream=colors.cream,gold=colors.gold,rust=colors.rust,teal=colors.teal,wood=colors.wood
  const pulse=still?0:sin(time*(calm?1.2:2.2))*2
  const box=(col,x,y,bw,bh)=>{c.fillStyle=col;c.fillRect(x,y,bw,bh)}
  const oval=(col,x,y,rx,ry=rx,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fill()}
  const path=(col,pts,stroke=false,lw=1)=>{
    c.beginPath();c.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1])
    if(stroke){c.lineWidth=lw;c.strokeStyle=col;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
  }
  const line=(col,lw,...pts)=>path(col,pts,true,lw)
  c.save();c.scale(w/430,h/230)
  const sky=c.createLinearGradient(0,0,0,230)
  sky.addColorStop(0,'#09162f');sky.addColorStop(.5,'#202d55');sky.addColorStop(.8,'#513e61');sky.addColorStop(1,'#9c5f69')
  c.fillStyle=sky;c.fillRect(0,0,430,230)
  const sunX=330-22*sin(time*.16),sunY=47
  const halo=c.createRadialGradient(sunX,sunY,2,sunX,sunY,87)
  halo.addColorStop(0,'#ffd7859c');halo.addColorStop(1,'#ffc76500');box(halo,sunX-87,sunY-87,174,174)
  oval('#fff0bd',sunX,sunY,17);oval('#fff7d7a6',sunX,sunY,25,25)
  for(let k=0;k<112;k++){
    const x=(k*83.17+time*(still?0:1.5)*(k%3+1))%430,y=(k*37.13)%108
    oval(k%7?'#e7e4e9a0':'#9df3e5',x,y,k%7?.8:1.7)
  }
  // A folded-paper valley and warm water sit beneath every world.
  c.beginPath();c.moveTo(0,132);c.bezierCurveTo(46,113,84,120,118,132);c.bezierCurveTo(178,148,210,112,263,124);c.bezierCurveTo(329,140,370,109,430,118);c.lineTo(430,230);c.lineTo(0,230);c.closePath();c.fillStyle='#293047';c.fill()
  c.beginPath();c.moveTo(0,151);c.bezierCurveTo(58,135,99,142,144,151);c.bezierCurveTo(198,163,234,134,283,143);c.bezierCurveTo(335,153,379,135,430,145);c.lineTo(430,230);c.lineTo(0,230);c.closePath();c.fillStyle='#172b43';c.fill()
  for(let k=0;k<10;k++){
    const x=((k*51+time*(still?0:13))%500)-50,y=163+(k%4)*13
    path(k%3?'#b3ece184':'#ffdf9a9c',[x,y,x+18,y-1,x+33,y+1],true,1.4)
  }
  for(let k=0;k<4;k++){
    const x=18+k*102,y=128+sin(k*3+time*.18)*3
    box('#653f4c',x,y,54,18);box(k%2?'#9c514c':'#b56c52',x+4,y-23,45,23)
    path('#342640',[x,y-23,x+18,y-38,x+49,y-37,x+57,y-23])
    path('#c78968',[x,y-23,x+18,y-38,x+49,y-37,x+57,y-23],true,1)
    for(let tile=0;tile<4;tile++){
      const tx=x+6+tile*11
      path(tile%2?'#d18a68':'#9e5a54',[tx,y-26,tx+7,y-32+(tile%2)*2],true,1)
    }
    for(let m=0;m<3;m++){
      box('#fff1bd',x+9+m*14,y-17,6,8)
      const win=c.createRadialGradient(x+12+m*14,y-13,1,x+12+m*14,y-13,16)
      win.addColorStop(0,'#fff3b5b5');win.addColorStop(1,'#ffc76500');box(win,x-4+m*14,y-29,32,32)
    }
    if(k===0||k===3){box(wood,x+47,y-43,5,23);box(gold,x+44,y-48,11,9);oval('#ffd27188',x+49,y-42,20,19)}
  }
  // World specific paper props, with a different play surface in every pair.
  if(i===7){
    if(j===0){
      const windows=['left','up','right','down'],arrows=['←','↑','→','↓']
      const beat=Math.floor(memoryTime/.76)
      for(let k=0;k<4;k++){
        const x=101+k*76,active=memoryTime% .76<.535&&plan.pattern[beat]===windows[k]
        box('#2b5a78',x-29,51,58,96)
        path('#bf594e',[x-36,57,x,28,x+36,57])
        const glow=c.createRadialGradient(x,84,1,x,84,47)
        glow.addColorStop(0,active?'#fff189':'#347095')
        glow.addColorStop(1,'#fbbf6100')
        box(glow,x-47,37,94,94)
        box(active?cream:'#132e51',x-16,66,32,37)
        line('#eda969',2,x,66,x,103);line('#eda969',2,x-16,84,x+16,84)
        c.fillStyle=gold;c.font='bold 19px sans-serif';c.textAlign='center';c.fillText(arrows[k],x,130)
        for(let q=0;q<5;q++)line(active?'#ffd266db':'#7ad1d185',2,x-15+q*1.8,151+q*7,x+16+3*sin(q+time),151+q*7)
      }
    }else{
      const x=84+263*state.pos
      path(cream,[298,134,311,44,339,44,355,134]);path(rust,[302,52,324,19,348,52])
      box('#233c56',311,57,27,17);oval(gold,325,65,6)
      path('#ffdb9166',[327,65,x-20,157,x+20,157])
      line('#e8bd7e',4,84,154,347,154)
      for(let q=0;q<5;q++)oval(q===4?gold:teal,84+263*q/4,154,q===4?12:5)
      oval(cream,x,154,17,8,-.61);oval('#62e7dc',x,154,12,5,-.61)
      line('#9af4f5',2,x-28,175,x+28,175)
    }
  }else if(i===8){
    if(j===0){
      const points=[[0,0],...plan.targets]
      const xy=p=>[153+p[0]*124,146+p[1]*82]
      line('#ffda8b80',3,...points.flatMap(xy))
      plan.targets.forEach((p,k)=>{
        const [x,y]=xy(p),color=k===step?cream:k<step?teal:gold
        oval(color,x,y+13,4,5)
        path(color,[x-13,y+11,x-8,y-7,x,y-15,x+8,y-7,x+13,y+11])
        if(k===step){c.beginPath();c.arc(x,y,22+pulse,0,tau);c.strokeStyle=gold;c.lineWidth=2;c.stroke()}
      })
      const [x,y]=xy([state.x,state.y])
      path('#ed6743',[x,y-14,x-18,y,x,y+15,x+16,y]);line(cream,2,x,y-11,x,y+12)
    }else{
      const tilt=state.balance*9
      path('#975349',[176,171,215,107,254,171]);line(cream,6,76,107-tilt,354,107+tilt)
      for(let q=-3;q<=3;q++)oval(q===plan.target?gold:ink,215+q*39,107+tilt*q/3,5)
      const x=215+state.balance*39,y=107+state.balance*tilt/3
      oval('#f0e6c9',x,y-14,16,17);line(wood,3,x-9,y-21,x+8,y-21)
      oval(gold,215+plan.target*39,143,7)
      c.fillStyle=cream;c.textAlign='center';c.font='600 17px Georgia';c.fillText('←      ✦      →',215,195)
    }
  }else if(i===0){
    if(j===0){
      const way=[[90,100],[159,100],[228,100],[228,75]]
      for(let k=0;k<way.length;k++){
        const [x,y]=way[k]
        if(k)path('#fff0c375',[way[k-1][0],way[k-1][1],x,y],true,2)
        oval(k<=step?'#d5f3b5':'#a4d9d580',x,y,8,8)
        if(k===step)oval('#fff1bd',x,y,4+pulse*.25)
      }
      const kx=90+state.x*69+sin(time*.8)*4,ky=100-state.y*25+pulse
      path(rust,[kx-22,ky,kx,ky-24,kx+22,ky,kx,ky+25]);path(gold,[kx,ky-24,kx+22,ky,kx,ky,kx,ky-24])
      path(cream,[kx,ky+25,kx+6,ky+44,kx-5,ky+55],true,1.5)
    }else{
      const tilt=state.balance*7
      path(wood,[77,92+tilt,354,92-tilt],true,7)
      for(const side of [-1,1]){
        const x=side<0?96:335,y=side<0?92+tilt:92-tilt
        path(side<0?rust:gold,[x-17,y,x,y-24,x+17,y,x,y+23])
        path(cream,[x,y+23,x,y+45],true,1.5)
      }
      oval(cream,215,92,7);path(gold,[215,64,215,119],true,2)
      oval(gold,215+state.balance*28,61,7)
    }
  }else if(i===1){
    for(let k=0;k<3;k++){
      const x=118+k*96,y=68+(k===1?-12:0)
      if(j===0){
        box('#a45247',x-27,y,54,75);path('#da8e56',[x-35,y,x,y-26,x+35,y])
        box('#332a48',x-19,y+6,38,51)
        const patternTime=memoryTime%4.2
        const shown=Math.min(plan.pattern.length-1,Math.floor(patternTime/1.4))
        const lit=memoryTime<8.4&&plan.pattern[shown]===['left','up','right','down'][k]
        if(lit){oval('#ffe9a5',x,y+28,15,18);oval('#fff5c9a6',x,y+28,29,31)}
        else oval('#675569',x,y+28,8,11)
        path('#603c44',[x,y+75,x,y+86],true,2)
      }else{
        box('#a45247',x-27,y,54,75);path('#da8e56',[x-35,y,x,y-26,x+35,y])
        c.beginPath();c.ellipse(x,y+18,22,8,0,0,tau);c.strokeStyle=k===step%3?gold:'#e7bc7480';c.lineWidth=2;c.stroke()
        box(ink,x-12,y+42,24,34)
        if(k===step%3)oval('#fff2c1',x,y+18,4,4)
      }
    }
    if(j===1){
      path('#e8c889',[81,184,350,184],true,3)
        const targetX=92+plan.target*242
        path('#ffe9a4',[targetX,139,targetX,188],true,1.4)
        oval('#fff1be',targetX,139,5)
        const x=92+state.pos*242
      box('#653044',x-13,150,26,37);box(gold,x-18,146,36,7);oval('#fff0c2',x,158,4)
      oval('#ffe18d7a',x,153,30,25)
    }
  }else if(i===2){
    for(let k=0;k<3;k++){
      const x=94+k*121,y=68
      if(j===0){
        box('#aa694c',x-40,y+5,80,15);box('#70434a',x-30,y+20,60,69)
        const tilt=state.balance*9
        path('#d89457',[x-49,y+16+tilt,x+49,y+16-tilt],true,7)
        oval('#fff0bd',x+state.balance*25,y+6,8,8)
        oval('#e98b48',x-26,y+3,12,12);oval('#e98b48',x+26,y+3,12,12)
        for(let m=0;m<6;m++)path('#7ed5ca',[x-20+m*8,y+91,x-17+m*8,y+107+sin(time+m)*2],true,2)
      }else{
        path('#a7e2d6',[94,84,215,84,215,59,94,59],true,12)
        path('#298c94',[94,84,215,84,215,59,94,59],true,5)
        const px=94+state.x*121,py=84+state.y*25
        path('#c4f3da',[px-12,py,px+13,py,px,py-15]);path('#fff4d1',[px-12,py,px+13,py,px,py+6])
        for(let m=0;m<5;m++)oval('#f4db9e',x-25+m*12,y+116,2)
      }
    }
    if(j===0){c.beginPath();c.arc(215,45,21,0,tau);c.strokeStyle=gold;c.lineWidth=5;c.stroke();for(let k=0;k<8;k++){const a=k*PI/4+time*.25;path(rust,[215,45,215+35*cos(a),45+35*sin(a)],true,3)}}
  }else if(i===3){
    if(j===0){
      box('#6c4260',54,25,322,115);box('#f4bd77',62,31,306,103)
      for(let k=0;k<4;k++){
        const x=101+k*76,y=82,lit=memoryTime<8.4
        box(lit?'#e7c589':'#73566a',x-25,y-29,50,58);box('#fff0cb',x-19,y-23,38,46)
        if(lit){
          if(k===0){oval(ink,x,y-6,13,16);path(ink,[x-18,y+11,x+18,y+11],true,3)}
          if(k===1){oval(ink,x,y-3,15,15);path(ink,[x,y-3,x+8,y-12],true,2)}
          if(k===2){path(ink,[x-18,y+8,x,y-19,x+18,y+8]);path(gold,[x,y-16,x,y+9],true,2)}
          if(k===3){box(ink,x-16,y-15,32,29);path(gold,[x-12,y-11,x+12,y+11],true,2)}
          oval('#fff6d5a0',x,y-5,29,34)
        }
      }
      box(wood,70,141,294,13)
    }else{
      box('#6c4260',54,25,322,115);box('#f4bd77',62,31,306,103)
      const pts=[[115,60],[204,60],[293,60],[293,103],[204,103],[115,103],[115,60]]
      for(let k=0;k<pts.length-1;k++)path(k<state.trace?gold:'#996b72',[...pts[k],...pts[k+1]],true,k<state.trace?4:2)
      for(const [x,y] of pts.slice(0,-1))oval('#fff1c6',x,y,3.5)
      oval(rust,115+state.x*89,60+state.y*43,8,8)
      path('#653044',[57,145,372,145,389,169,39,169])
      for(let k=0;k<4;k++){box('#d3915a',69+k*78,149,71,12);box('#613d47',72+k*78,162,5,30)}
    }
  }else if(i===4){
    for(let k=0;k<5;k++){
      const bx=58+k*76,by=137+sin(k*1.7)*5
      path(k%2?'#604271':'#79507d',[bx,by,bx-14,by-18,bx-3,by-13,bx+5,by-28,bx+9,by-12,bx+23,by-20,bx+12,by+1,bx+2,by+7])
      for(let p=0;p<5;p++)oval(p%2?'#cb89cf':'#ebaddf',bx-9+p*5,by-14+sin(p*2+k)*4,3,4)
    }
    if(j===0){
      path('#41474b',[62,155,370,155,383,185,48,185]);path('#62805b',[62,155,370,155],true,2)
      for(let k=0;k<5;k++){
        const px=74+k*72,py=154+sin(k*1.7)*4
        path(k%2?'#8b5848':'#a76a4e',[px-25,py+12,px-21,py-1,px+22,py-1,px+27,py+12])
        path('#d99d6b',[px-25,py+12,px-21,py-1,px+22,py-1,px+27,py+12],true,1.6)
        line('#c89c70',1,px-17,py+3,px-17,py+10);line('#c89c70',1,px-4,py+3,px-4,py+10);line('#c89c70',1,px+9,py+3,px+9,py+10)
      }
      const basketX=215+state.pos*89
      path('#452b43',[basketX-31,166,basketX-23,188,basketX+23,188,basketX+31,166])
      path('#dd945e',[basketX-31,166,basketX-23,188,basketX+23,188,basketX+31,166],true,3)
      for(let k=-1;k<=1;k++)path('#f2c17c',[basketX+k*12,170,basketX+k*10,185],true,1.5)
      for(let k=0;k<3;k++){
        const px=[129,215,301][k],py=39+Math.min(52,time*8)+sin(time*1.2+k)*3
        const color=k<step?'#b49cc6':k===step?'#ffb1df':'#d58bc5'
        if(k===step){const aura=c.createRadialGradient(px,py,2,px,py,31);aura.addColorStop(0,'#ffe3a9a3');aura.addColorStop(1,'#ffc76500');box(aura,px-31,py-31,62,62)}
        path(color,[px,py-13,px+8,py-4,px+7,py+6,px,py+15,px-7,py+6,px-8,py-4])
        path('#ffe3ed',[px,py-9,px-1,py+9],true,1.5)
        path('#fff1d0',[px,py+14,px+3,py+19],true,1)
      }
    }else{
      for(let k=0;k<4;k++){
        const x=75+k*91,y=76+(k%2)*19
        path(k%2?'#9762a4':'#b779b6',[x,y,x-22,y-17,x-18,y+4,x-38,y+18,x-7,y+12,x,y+31,x+8,y+12,x+39,y+18,x+18,y+1,x+25,y-16])
        oval('#f3b5dd',x,y+5,4)
      }
      for(let k=0;k<3;k++){
        const x=106+k*112,angle=(k===step?state.angle:plan.angles[k])*PI/2
        if(k===step){
          c.save();c.translate(x,143);c.rotate(plan.angles[k]*PI/2)
          c.beginPath();c.moveTo(0,-27);c.lineTo(-12,-14);c.lineTo(-24,-5);c.lineTo(-12,9);c.lineTo(0,24);c.lineTo(12,9);c.lineTo(24,-5);c.lineTo(12,-14);c.closePath();c.strokeStyle='#ffe8a8';c.lineWidth=2.5;c.stroke();c.restore()
        }
        c.save();c.translate(x,143);c.rotate(angle)
        if(k===step){c.beginPath();c.ellipse(0,0,33,33,0,0,tau);c.strokeStyle='#ffe4a9';c.lineWidth=2;c.stroke()}
        path(k<step?'#fff1c5':'#bd7eb8',[0,-26,-11,-14,-23,-5,-12,9,0,24,12,9,23,-5,12,-14])
        oval('#f3c66c',0,0,5);path('#ffeaca',[0,-21,0,19],true,1.5)
        c.restore()
      }
      path('#41474b',[62,155,370,155,383,185,48,185]);path('#62805b',[62,155,370,155],true,2)
    }
  }else{
    const lx=220,ly=59
    box('#6a4b4c',lx-4,ly,8,60);oval('#332940',lx,ly,24,25);oval('#ffd274',lx,ly,15+sin(time*.5),18)
    for(let k=0;k<8;k++){
      const a=k*PI/4,x=lx+90*cos(a),y=128+38*sin(a)
      c.beginPath();c.ellipse(x,y,19,7,0,0,tau);c.strokeStyle=k===step%8?gold:'#eac89778';c.lineWidth=k===step%8?3:1;c.stroke()
      if(j===0){box('#653044',x-16,y-22,32,7);box('#8d5746',x-12,y-15,5,15);box('#8d5746',x+7,y-15,5,15)}
    }
    if(j===0){
      const x=84+state.pos*263
      path('#7a4e53',[71,170,369,170],true,6)
      const targetX=84+plan.target*263
      path('#ffebbb',[targetX,128,targetX,178],true,2)
      oval('#fff0bd',targetX,127,5)
      path('#ffd678',[x-3,155,x,101,x+3,155],true,5)
      path('#ffe7ac',[x-19,157,x,100,x+19,157],true,1.4)
      box('#fff0c1',x-24,69,48,42)
      oval('#ffe39570',x,90,42,37)
      box('#633c4b',x-20,115,40,8)
    }else{
      const stars=[[90,48],[143,48],[196,48],[196,70],[143,70],[90,70]]
      for(let k=0;k<stars.length;k++){
        if(k>0&&k<=step)path('#fff0bd',[...stars[k-1],...stars[k]],true,3)
        if(k===step){const aura=c.createRadialGradient(...stars[k],1,...stars[k],27);aura.addColorStop(0,'#fff5ce9e');aura.addColorStop(1,'#ffc76500');box(aura,stars[k][0]-27,stars[k][1]-27,54,54)}
        oval(k<=step?'#fff0c3':'#a9f2e4',...stars[k],k===step?5.5:3.5)
      }
    }
  }
  // Progress marks are sewn along the lower edge like a tiny paper map.
  for(let k=0;k<goalCount(plan);k++){
    const x=103+k*(225/Math.max(1,goalCount(plan)-1))
    oval(k<step?'#9ae6cf':k===step?'#fff3c6':'#61708a',x,204,k===step?5:3.5)
  }
  if(step>=goalCount(plan)){
    const burst=c.createRadialGradient(215,83,3,215,83,106)
    burst.addColorStop(0,'#fff7dcb8');burst.addColorStop(1,'#ffc76500');box(burst,109,-23,212,212)
    for(let k=0;k<16;k++){
      const a=k*tau/16+time*.08,r=48+(k%3)*15
      oval(k%2?'#fff0c9':'#ffc765',215+cos(a)*r,84+sin(a)*r,2.2,2.2)
    }
    path('#fff1c5',[180,184,198,194,215,184,233,194,250,184],true,2)
  }
  c.restore()
}
function lineDummy(c,color,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=2;c.stroke()}

export function sideGame(container,i,j,{calm=false,still=false,play=()=>{},won=()=>{},back=null}={}){
  const plan=plans[i]?.[j]
  if(!plan)throw new RangeError('Unknown side game')
  const host=container?.querySelector?.('#paper')||container
  if(!host?.append)throw new TypeError('sideGame needs the existing paper container')
  const root=document.createElement('section')
  root.className='side-game'
  root.dataset.world=String(i);root.dataset.game=String(j)
  root.setAttribute('aria-labelledby','side-title-'+i+'-'+j)
  const title=document.createElement('h2');title.id='side-title-'+i+'-'+j;title.className='side-title';title.textContent=plan.title
  const description=document.createElement('p');description.className='side-description';description.textContent=plan.description
  const canvas=document.createElement('canvas');canvas.className='side-canvas';canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-label',plan.description)
  const status=document.createElement('p');status.className='side-status';status.id='side-status-'+i+'-'+j;status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true')
  canvas.setAttribute('aria-describedby',status.id)
  const controls=document.createElement('div');controls.className='side-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Game controls')
  const keys=document.createElement('p');keys.className='side-keys';keys.textContent=sideKeyHint(i,j)
  const controlLabel=action=>action==='tap'?plan.action:labels[action]
  for(const action of plan.controls){
    const b=document.createElement('button');b.type='button';b.className='side-control';b.dataset.action=action;b.textContent=controlLabel(action)
    b.setAttribute('aria-label',controlLabel(action));b.addEventListener('click',()=>move(action));controls.append(b)
  }
  root.append(title,description,canvas,status,controls,keys);host.append(root)
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new Error('Canvas 2D is unavailable')
  let state=sideState(i,j),closed=false,announced=false,time=0,memoryTime=0,last=0,raf=0,width=0,height=0,replay=null,observer=null
  const repeatAt=new Map()
  function destroy(){
    if(closed)return
    closed=true;cancelAnimationFrame(raf);observer?.disconnect()
    root.removeEventListener('keydown',onKey);root.removeEventListener('keyup',onKeyUp)
    canvas.removeEventListener('pointerdown',onCanvas);root.remove()
  }
  function leave(){
    if(typeof back==='function'){back();return}
    const close=root.closest('dialog')?.querySelector('#close')
    if(close){close.click();return}
    destroy()
  }
  function restart(){
    if(closed)return
    state=sideState(i,j);announced=false;time=0;memoryTime=0;last=0
    if(replay)replay.hidden=false
    announce();play('tick');canvas.focus({preventScroll:true})
  }
  const actionLabel=action=>action==='tap'?plan.action:labels[action]
  const announce=()=>{
    if(state.step>=goalCount(plan)){status.textContent=plan.win;return}
    const n=state.step+1
    if(plan.engine==='balance')status.textContent=`Balance marker ${state.balance}. Move Left or Right, then ${plan.action}. ${plan.hint}`
    else if(plan.engine==='slider')status.textContent=`Mirror position ${Math.round(state.pos*100)}%. Slide toward the gold light, then ${plan.action}. ${plan.hint}`
    else if(plan.engine==='memory')status.textContent=`Windows remembered: ${state.pattern} of ${plan.pattern.length}. Replay the lights any time.`
    else if(plan.engine==='trace')status.textContent=`Pencil mark ${n} of ${plan.path.length}. Touch the next dot or follow the dotted line.`
    else if(plan.engine==='catch')status.textContent=`Petal ${n} of ${plan.targets.length}. Basket at ${state.pos}. ${plan.hint}`
    else if(plan.engine==='rotate')status.textContent=`Flower piece ${n} of ${plan.angles.length}. Turn until it matches the gold shape, then ${plan.action}.`
    else status.textContent=`Mark ${n} of ${goalCount(plan)}. Follow the glowing path and tap the next mark. ${plan.hint}`
  }
  function resize(){
    if(closed)return
    const rect=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2)
    const nw=Math.max(1,rect.width),nh=Math.max(1,rect.height)
    if(nw===width&&nh===height)return
    width=nw;height=nh;canvas.width=Math.round(nw*d);canvas.height=Math.round(nh*d);ctx.setTransform(d,0,0,d,0,0)
  }
  function render(now){
    if(closed)return
    if(last){const elapsed=(now-last)/1000;memoryTime+=elapsed;if(!still)time+=elapsed}
    last=now;resize();drawArt(ctx,plan,i,j,state,time,memoryTime,calm,still,width,height)
    raf=requestAnimationFrame(render)
  }
  function move(action){
    if(closed||announced)return
    const result=sideMove(i,j,state,action)
    state=result.state
    if(result.outcome==='miss'){
      play('tick')
      status.textContent=plan.engine==='catch'?'The petal skipped by. Slide the basket below it.':
        plan.engine==='rotate'?'That petal missed the gold shape. Turn it and try again.':
        plan.engine==='balance'?'The plank rocked away from level. Nudge it and try again.':
        plan.engine==='slider'?'The light slipped past. Slide closer to the gold reflection.':
        plan.engine==='memory'?'That window went dark. Replay the lights and try again.':
        plan.engine==='trace'?'The pencil wandered off its dotted path.':
        'The mark slipped away. Follow the glowing path and try again.'
      return
    }
    if(result.outcome==='won'){
      announced=true;play(plan.engine==='balance'?'flow':plan.engine==='route'||plan.engine==='catch'?'wind':plan.engine==='memory'?'bell0':'spark');status.textContent=plan.win
      if(replay)replay.hidden=true
      const next=won()
      if(next?.focus)requestAnimationFrame(()=>next.focus({preventScroll:true}))
    }else{
      play(plan.engine==='balance'?'flow':plan.engine==='route'||plan.engine==='catch'?'wind':plan.engine==='memory'?'tick':'spark');announce()
    }
  }
  const onKey=e=>{
    if(closed||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.code==='Escape'||e.code==='KeyB'){
      e.preventDefault();e.stopPropagation();leave();return
    }
    if(e.code==='KeyR'){
      e.preventDefault();e.stopPropagation()
      if(plan.engine==='memory'){
        time=0;memoryTime=0;last=0;announce();play('tick');canvas.focus({preventScroll:true})
      }else restart()
      return
    }
    const action=sideKeyAction(e.code)
    if(!action||!plan.controls.includes(action))return
    // Preserve native activation for buttons inside the panel, including Keep walking after a win.
    if((e.code==='Space'||e.code==='Enter')&&e.target.closest?.('button'))return
    e.preventDefault();e.stopPropagation()
    const repeatable=['balance','slider','catch','rotate'].includes(plan.engine)&&action!=='tap'
    if(e.repeat&&!repeatable)return
    if(e.repeat){
      const now=performance.now(),previous=repeatAt.get(e.code)||0
      if(now-previous<115)return
    }
    repeatAt.set(e.code,performance.now())
    move(action)
  }
  const onKeyUp=e=>repeatAt.delete(e.code)
  const travelTo=(x,y,target)=>{
    const dirs=[]
    while(x!==target[0]||y!==target[1]){
      if(x!==target[0]){dirs.push(x<target[0]?'right':'left');x+=x<target[0]?1:-1}
      else{dirs.push(y<target[1]?'down':'up');y+=y<target[1]?1:-1}
    }
    for(const action of dirs)move(action)
  }
  const onCanvas=e=>{
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*430,y=(e.clientY-r.top)/r.height*230
    if(plan.engine==='memory'){
      const xs=i===1?[118,214,310]:[101,177,253,329]
      const nearest=xs.reduce((best,px,index)=>Math.abs(px-x)<Math.abs(xs[best]-x)?index:best,0)
      if(i===7&&y>35&&y<160)move(['left','up','right','down'][nearest]);
      else if(i===1&&y>45&&y<150)move(plan.pattern[nearest]);
      else if(i===3&&y>40&&y<135)move(plan.pattern[nearest]);
      else move(x<r.width/2?'left':'right')
      return
    }
    if(plan.engine==='balance'){
      if(y>72&&y<132&&x<177)move('left')
      else if(y>72&&y<132&&x>253)move('right')
      else if(y>72&&y<132)move('tap')
      else move(x<215?'left':'right')
      return
    }
    if(plan.engine==='slider'){
      const pos=clamp((x-(i===1?92:84))/(i===1?242:263),0,1)
      state={...state,pos:Math.round(pos*4)/4}
      if(state.pos===plan.target)move('tap')
      else{play('tick');announce()}
      return
    }
    if(plan.engine==='catch'){
      const px=[129,215,301][state.step],py=39+Math.min(52,time*8)
      if(Math.abs(x-px)<42&&Math.abs(y-py)<43){
        const target=plan.targets[state.step]
        while(state.pos!==target)move(state.pos<target?'right':'left')
        move('tap')
      }else move(x<215?'left':'right')
      return
    }
    if(plan.engine==='rotate'){
      const px=106+state.step*112
      if(Math.abs(x-px)<39&&Math.abs(y-143)<38){
        if(Math.abs(x-px)<11)move('tap')
        else move(x<px?'left':'right')
      }else move(x<215?'left':'right')
      return
    }
    if(plan.engine==='route'||plan.engine==='trace'||plan.engine==='connect'){
      const target=(plan.engine==='trace'?plan.path:plan.targets)[state.step]
      if(!target){move('tap');return}
      let tx,ty
      if(plan.engine==='trace'){tx=115+target[0]*89;ty=60+target[1]*43}
      else if(i===8){tx=153+target[0]*124;ty=146+target[1]*82}
      else if(i===0){tx=90+target[0]*69;ty=100-target[1]*25}
      else if(i===2){tx=94+target[0]*121;ty=84+target[1]*25}
      else{tx=90+target[0]*53;ty=48+target[1]*22}
      if(Math.hypot(x-tx,y-ty)<40){travelTo(state.x,state.y,target);if(plan.engine!=='trace')move('tap')}
      else move(x<215?'left':'right')
      return
    }
    move(x<.25*430?'left':x>.75*430?'right':y<.28*230?'up':y>.72*230?'down':'tap')
  }
  canvas.addEventListener('pointerdown',onCanvas)
  root.addEventListener('keydown',onKey);root.addEventListener('keyup',onKeyUp)
  replay=document.createElement('button');replay.type='button';replay.className='side-replay'
  replay.textContent=plan.engine==='memory'?'Replay lights':'Restart'
  replay.setAttribute('aria-label',plan.engine==='memory'?'Replay the window pattern':'Restart this challenge')
  replay.addEventListener('click',()=>{
    if(plan.engine==='memory'){
      time=0;memoryTime=0;last=0;announce();play('tick');canvas.focus({preventScroll:true})
    }else restart()
  })
  controls.append(replay)
  observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null
  observer?.observe(canvas)
  resize();drawArt(ctx,plan,i,j,state,time,memoryTime,calm,still,width,height)
  announce();raf=requestAnimationFrame(render);canvas.focus({preventScroll:true})
  requestAnimationFrame(()=>{if(!closed)canvas.focus({preventScroll:true})})
  return {destroy}
}
