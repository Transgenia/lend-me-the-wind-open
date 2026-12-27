import {flightIndex} from './time.mjs'
import {fresh,gradePull,press,release,ribbons,simulate,tension,tick} from '../src/viento/tide.js'
import {balanced,capacity,goal,measure,sluices,tickPour,turnSluice,undoPour} from '../src/viento/cisterns.js'

const $=id=>document.getElementById(id)
const cream='#fefeea',orange='#ee7623',ink='#003c4d',night='#101820'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const fixed=(n,d=1)=>Number(n).toFixed(d)
let mode='kite',arcFrame,portrait=false
function line(ctx,colour,width,...points){
  ctx.strokeStyle=colour
  ctx.lineWidth=width;ctx.beginPath()
  for(let j=0;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1])
  ctx.stroke()
}
function dot(c,x,y,r,colour,fill=false){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  if(fill){c.fillStyle=colour;c.fill()}
  else{c.strokeStyle=colour;c.lineWidth=3;c.stroke()}
}
function label(c,s,x,y,colour=cream){
  c.font='500 22px Inter, sans-serif';c.fillStyle=colour;c.textAlign='center';c.fillText(s,x,y)
}
function refreshKite(animate=false){
  cancelAnimationFrame(arcFrame)
  const c=$('arc').getContext('2d')
  const charge=Number($('force').value)/1000,dx=Number($('offset').value)/100
  $('dxText').textContent=fixed(dx,2)+' units'
  $('forceText').textContent=fixed(100*charge)+'%'
  $('force').style.setProperty('--lo',tension.low*100+'%')
  $('force').style.setProperty('--hi',tension.high*100+'%')
  const [targetX,targetY]=ribbons[0]
  // Inject just the two variables under study at release. From here the
  // game decides the trajectory and the outcome at the real fixed step.
  const s=fresh(0,false)
  s.x=targetX+dx;press(s);s.charge=charge;release(s)
  const scale=122,x=q=>400+(q-targetX)*scale,y=q=>408-(q-.88)*scale
  const path=[]
  for(let n=0;n<240;n++){
    path.push([x(s.x),y(s.y)])
    if(!s.flight)break
    simulate(s,0)
  }
  const grade=gradePull(charge)
  const why=s.phase===1?'Caught the hoop':grade==='slack'?'The line went slack':grade==='snap'?'The thread snapped':'Valid tension, missed hoop'
  $('outcome').textContent=why+' · '+(path.length-1)+' ticks · '+fixed((path.length-1)*tick,2)+' s'
  $('range').textContent='Valid release from '+fixed(100*tension.low,0)+'% to '+fixed(100*tension.high,0)+'%, including both edges. The first hoop is '+targetY+' units high.'
  const t0=performance.now()
  function render(t){
    const n=animate&&!reduce.matches?flightIndex(t,t0,tick,path.length):path.length-1
    c.clearRect(0,0,800,460)
    for(let i=0;i<=3;i++){
      const row=408-scale*i;line(c,'#fefeea28',1.5,80,row,752,row);label(c,fixed(.88+i,2),45,row+7)
    }
    const ty=y(targetY)
    c.save();c.translate(400,ty);c.scale(1,.42);dot(c,0,0,58,orange);c.restore()
    label(c,'Hoop',533,ty+6,orange)
    for(let i=0;i<path.length;i+=3)dot(c,...path[i],3,i<=n?cream:'#fefeea55',true)
    const [px,py]=path[n]
    c.save();c.translate(px,py)
    c.fillStyle=cream;c.beginPath();c.moveTo(0,-26);c.lineTo(21,0);c.lineTo(0,28);c.lineTo(-21,0);c.closePath();c.fill()
    c.fillStyle=orange;c.beginPath();c.moveTo(0,-26);c.lineTo(21,0);c.lineTo(0,28);c.closePath();c.fill()
    line(c,night,2,-20,0,20,0);c.restore()
    if(n<path.length-1)arcFrame=requestAnimationFrame(render)
  }
  render(t0)
}
for(const name of ['force','offset'])$(name).oninput=()=>refreshKite()
for(const b of document.querySelectorAll('[data-try]'))b.onclick=()=>{$('force').value=b.dataset.try;refreshKite(true)}
$('throw').onclick=()=>refreshKite(true)
let tanks=fresh(2),waterFrame
const jars=capacity.map((max,i)=>{
  const jar=document.createElement('div');jar.className='jar';jar.style.height=100*max/Math.max(...capacity)+'%'
  const water=document.createElement('i'),mark=document.createElement('b'),title=document.createElement('span'),amount=document.createElement('em')
  title.textContent=max+' L max';mark.style.bottom=100*goal/max+'%'
  jar.append(water,mark,title,amount);$('jars').append(jar)
  const button=document.createElement('button')
  button.onclick=()=>{tanks.select=i;turnSluice(tanks);pour()}
  $('valves').append(button)
  return {water,amount,button}
})
function levels(){
  jars.forEach(({water,amount,button},i)=>{
    water.style.height=100*tanks.levels[i]/capacity[i]+'%'
    amount.textContent=fixed(tanks.levels[i],2)+' L'
    const next=measure(tanks.levels,i)
    if(!tanks.pour)button.textContent=sluices[i]+' · '+next.amount+' L'
    button.disabled=!!tanks.pour||!next.amount
  })
  $('undo').disabled=!tanks.history?.length||!!tanks.pour
  const total=tanks.levels.reduce((x,y)=>x+y,0)
  const msg=(balanced(tanks)?'Balanced':tanks.pour?'Pouring':'Ready')+' · '+fixed(total,2)+' L total · '+(tanks.history?.length||0)+' moves'
  if($('waterStatus').textContent!==msg)$('waterStatus').textContent=msg
}
function pour(){
  cancelAnimationFrame(waterFrame)
  let previous=performance.now()
  function advance(now){
    const dt=reduce.matches?1:Math.min(.08,Math.max(0,now-previous)/1000)
    tickPour(tanks,dt);previous=now;levels()
    if(tanks.pour)waterFrame=requestAnimationFrame(advance)
    else tanks.events.length=0
  }
  advance(previous)
}
$('undo').onclick=()=>{if(undoPour(tanks))pour()}
$('reset').onclick=()=>{cancelAnimationFrame(waterFrame);tanks=fresh(2);levels()}
function cut(){
  const c=$('camera').getContext('2d'),w=portrait?390:1280,h=portrait?844:720
  const dx=+$('x').value,dy=+$('y').value
  const error=Math.hypot(dx,dy)/w,unit=Math.min(648/w,340/h)
  $('xVal').textContent=dx+' px';$('yVal').textContent=dy+' px'
  $('wide').setAttribute('aria-pressed',String(!portrait))
  $('tall').setAttribute('aria-pressed',String(portrait))
  $('delta').textContent=fixed(100*error,2)+'% of width · '+(error<=.02?'Inside limit':'Outside limit')
  c.clearRect(0,0,800,460)
  c.save();c.translate(400,211)
  const left=-unit*w/2,top=-unit*h/2
  c.fillStyle=ink;c.fillRect(left,top,-2*left,-2*top)
  line(c,'#fefeea44',1,left,0,-left,0)
  line(c,'#fefeea44',1,0,top,0,-top)
  dot(c,0,0,unit*.02*w,orange)
  dot(c,0,0,3,cream,true)
  const x=dx*unit,y=dy*unit
  line(c,cream,2,0,0,x,y);dot(c,x,y,5,orange,true)
  label(c,'First free frame',x+168,y+7)
  label(c,'Last guided frame',-180,-8)
  c.restore()
  label(c,w+' × '+h+'   ·   '+fixed(.02*w)+' px limit',400,430,cream)
}
for(const marker of ['x','y'])$(marker).oninput=cut
$('wide').onclick=()=>{portrait=false;cut()}
$('tall').onclick=()=>{portrait=true;cut()}
$('align').onclick=()=>{$('x').value=$('y').value=0;cut()}
for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>{
 mode=button.dataset.view
 for(const b of document.querySelectorAll('[data-view]')){
   b.setAttribute('aria-pressed',String(b===button))
   $(b.dataset.view).hidden=b!==button
 }
 if(mode!=='kite')cancelAnimationFrame(arcFrame)
 if(mode==='kite')refreshKite()
 if(mode==='bow')cut()
}
refreshKite();levels();cut()
