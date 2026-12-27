import {waterTrack,wing,whaleBack,flukePoint,turtlePaddle} from './water-paths.js'
import {waterMarks} from './water-figures.js'

const {sin,cos,PI}=Math,tau=2*PI
const ink='#212437',slate='#385063',blue='#256377',teal='#359898',aqua='#78cec5'
const silver='#c4e4dd',cream='#ffebc2',white='#fff9e7',gold='#ffc16b'
const amber='#db7949',chestnut='#863f34',ochre='#9d6244',brown='#704c42',olive='#56806b'
const papers=new WeakMap()

function paper(c){
  const inks=new Map()
  function cut(color,...points){
    c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1])
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.closePath();c.fill()
  }
  function line(color,width,...points){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1])
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.stroke()
  }
  function oval(color,x,y,w,h=w,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
  function wash(tone,alpha,...points){
    if(alpha<.01)return
    let color=inks.get(tone)
    if(!color){color='#'+tone.toString(16).padStart(6,'0');inks.set(tone,color)}
    c.globalAlpha=this.alpha*alpha
    c.fillStyle=color;c.beginPath()
    for(let j=0;j<points.length;j++){
      const [x,y,z]=points[j]
      if(j)c.lineTo(x,y-.241*z)
      else c.moveTo(x,y-.241*z)
    }
    c.closePath();c.fill()
  }
  return {c,cut,line,oval,wash,alpha:1,track:waterTrack()}
}

function mullet({c,oval,cut,line},a){
  c.translate(0,a.height);c.rotate(a.pitch)
  const swish=.068*sin(a.phase)
  cut(teal,-.565,.055,-1.05,.278+swish,-.882,swish,-1.022,-.219+swish,-.574,-.071)
  cut(aqua,-.524,.052,-.972,.222+swish,-.785,.057)
  cut(aqua,-.54,.09,-.413,.239,-.302,.117,-.161,.17,-.084,.31,.102,.144)
  oval(blue,0,.034,.72,.199)
  oval(a.shine>.67?white:silver,.042,-.009,.685,.157)
  cut(a.shine>.63?white:aqua,-.546,.117,.042,.218,.471,.162,.134,.131)
  line(aqua,.033,-.656,.018,.134,.069,.593,.053)
  cut(teal,.24,.028,-.023,-.079,.117,.057)
  oval(ink,.469,.083,.048);oval(cream,.481,.099,.013)
}

function feather({cut,line},a,side,isPelican){
  const project=(v,b)=>{
    const [x,y,z]=wing(a,side,v,b)
    return [x-.113*z,y-.267*z]
  }
  const shades=isPelican?[ochre,'#af8565',brown]:[white,cream,'#d4d3c9']
  for(let v=0;v<5;v++){
    const p=v*.151,q=p+.151
    for(let j=0;j<3;j++){
      const r=j/3,s=(j+1)/3
      cut(v===4?slate:shades[j],...project(p,r),...project(q,r),...project(q,s),...project(p,s))
    }
  }
  for(let k=0;k<7;k++){
    const tip=project(.94+.106*sin(PI*(k+1)/8),k/7);tip[0]-=.036*k
    cut(k%2?ink:slate,...project(.73,k/7),...tip,...project(.856,(k+.96)/7),...project(.73,(k+1)/7))
  }
  line(isPelican?gold:white,.019,...project(0,0),...project(.273,0),...project(.524,0))
}

function bird(p,a){
  const {c,cut,oval,line}=p,pelican=!!a.fold||a.fold===0
  c.translate(0,a.height)
  if(!pelican)for(const {x,y,k} of a.toes){
    const z=k*(.035+.083*a.touch)
    line(ink,.043,-.19,-.09,-.648+.34*a.touch+z,-.214-.201*a.touch,x,y)
    line('#e79b84',.026,x,y,x-.157+.275*a.touch,y+.01)
  }
  c.save();c.rotate(a.pitch)
  if(!pelican||a.fold<.54)feather(p,a,-1,pelican)
  cut(ink,-.37,.01,-.824,.137,-.798,-.041,-.384,-.036)
  oval(pelican?brown:'#cbc9be',-.122,-.015,.584,.216)
  oval(pelican?ochre:white,-.114,.029,.533,.184)
  if(pelican){
    c.rotate(a.shake)
    oval(chestnut,.248,.25,.161,.294,-.412)
    line(cream,.079,.305,.12,.419,.334,.445,.471)
    oval(cream,.407,.473,.187,.167)
    oval(gold,.423,.563,.155,.063)
    cut(amber,.398,.408,1.236,.304,.908,.137,.55,.181)
    cut('#edb36a',.561,.326,1.107,.309,.873,.181,.618,.212)
    cut(gold,.464,.488,1.237,.362,1.287,.256,1.175,.295,.442,.38)
    line(cream,.026,.538,.471,1.225,.35)
    oval(ink,.457,.497,.039);oval(white,.467,.511,.012)
  }else{
    line(cream,.154,.185,.016,.403,.097,.893,.161)
    line(white,.079,.224,.095,.438,.149,.827,.189)
    oval(slate,.951,.145,.16,.129)
    cut('#504448',1.029,.173,1.341,.098,1.54,.014,1.598,-.102,1.494,-.019,1.294,.031,1.047,.062)
    oval(cream,1.002,.176,.031);oval(ink,1.008,.176,.017)
  }
  c.restore()
  c.rotate(a.pitch)
  if(!pelican||a.fold<.54)feather(p,a,1,pelican)
  else{
    oval('#92735d',-.176,.097,.437,.136,-.117)
    for(let j=0;j<5;j++){
      const x=.157-j*.115
      cut(j%2?brown:'#b89272',x,.206,x-.236,.059,x-.114,.191)
    }
  }
}

function whale({cut,line,oval},a){
  const h=x=>whaleBack(a,x)
  const outline=[[-1.06,.02],[-.81,.125],[-.56,.215],[-.27,.284],[.107,.321],
    [.481,.294],[.763,.231],[1.128,.164],[1.23,.081],[1.274,0]]
  const rim=outline.flatMap(([x,r])=>[x,h(x)+r])
  cut('#26394f',...rim,1.116,h(1.116)-.146,.7,h(.7)-.196,-.52,h(-.52)-.24,-1.06,h(-1.06)-.01)
  cut(slate,...rim,.72,h(.72)+.171,.003,h(0)+.216,-.652,h(-.652)+.084)
  cut('#34485e',-.62,h(-.62)+.162,-.555,h(-.423)+.372,-.451,h(-.423)+.336,-.226,h(-.226)+.193)
  line('#94bcbc',.014,-.25,h(-.25)+.252,.1,h(.1)+.303,.481,h(.481)+.28)
  for(let j=0;j<7;j++){
    const x=.601+j*.086
    oval('#96b5b5',x,h(x)+.242-.016*j,.023,.015)
  }
  if(!a.fluke)return
  const stem=a.stem
  cut('#26394f',-.87,-.16,-.811,.113*stem,-.845,.64*stem,-.92,stem,
    -.702,stem,-.594,.64*stem,-.316,.19*stem,-.101,-.16)
  cut('#547489',-.534,.04,-.67,.51*stem,-.732,.79*stem,-.606,.58*stem,-.361,.053)
  for(const side of [-1,1]){
    const at=(v,b)=>flukePoint(a,side,v,b).slice(0,2)
    for(let j=0;j<11;j++){
      const m=j/11,n=(j+1)/11
      cut('#1e334a',...at(m,0),...at(n,0),...at(n,1),...at(m,1))
      if(j>0&&j<10)cut(j===8?silver:cream,...at(m,.183),...at(n,.21),...at(n,.8),...at(m,.73+.11*sin(j)))
    }
  }
}

function turtle({c,cut,line,oval},a){
  c.translate(0,a.height)
  const paddle=k=>{
    const at=v=>{
      const [x,y,z]=turtlePaddle(a,k,v)
      return [x,y-.31*z+.084]
    }
    const [x,y]=at(.55)
    cut(olive,.456,.05,x+.117,y,...at(1),x-.151,y,.115,.02)
    line('#b4b778',.036,.386,.072,x+.079,y,...at(1))
  }
  paddle(-1)
  const head=.119+.331*a.breath
  line(olive,.191,.38,.04,.618,.089,.714,head)
  oval('#bfb276',.776,head,.207,.178)
  oval('#719462',.776,head+.036,.208,.149)
  oval(cream,.809,head+.047,.062,.062*a.blink)
  oval(ink,.816,head+.052,.045,.045*a.blink)
  oval(ink,.953,head+.044,.014)
  line(ink,.014,.864,head-.048,.976,head-.024)
  oval('#eaca89',0,.011,.649,.319)
  oval(olive,0,.015,.614,.29)
  for(let k=-2;k<=2;k++){
    const x=k*.209,y=.204-k*k*.023
    cut(k%2?'#719767':'#497762',x-.109,y,x-.071,y+.095,x+.086,y+.094,x+.118,y,x+.057,y-.093,x-.067,y-.096)
    line('#a0ae76',.014,x-.109,y,x-.071,y+.095,x+.086,y+.094)
  }
  paddle(1)
}

const bodies=[mullet,bird,whale,turtle,bird]
export function paintWaterVisit(c,cue,w,h){
  if(!cue||!(cue.weight>0)||cue.medium&&cue.medium!=='water'){
    papers.delete(c);return
  }
  let p=papers.get(c)
  if(!p){p=paper(c);papers.set(c,p)}
  const f=p.track(cue,w/h)
  if(!f)return
  const front=cue.pass==='front'
  for(const a of f.animals){
    // Only the nearer half of the school passes ahead of the paper keel.
    if(front!==(f.index===0&&a.y>f.by+.017))continue
    c.save();c.translate(a.x*h,a.y*h);c.scale(a.r*h*a.dir,-a.r*h)
    c.lineCap='round';c.lineJoin='round'
    p.alpha=c.globalAlpha*f.weight
    // A broken reflection in the painted river. The real model on the
    // other side of the waterline is clipped independently as it dives.
    if(f.index!==0){
      c.save();c.beginPath()
      for(let k=0;k<10;k++)c.rect(-2,-.101*(k+1),4,.087-.004*k)
      c.clip();c.globalAlpha=p.alpha*.182
      c.translate(.036*sin(3*a.t),0);c.scale(1,-.45);bodies[f.index](p,a);c.restore()
    }
    c.save();c.beginPath();c.rect(-2.8,0,5.6,3.6);c.clip()
    c.globalAlpha=p.alpha
    bodies[f.index](p,a);c.restore()
    waterMarks(p,a,f)
    c.restore()
  }
}
