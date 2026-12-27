import {visitTrack,visitLight,wingPoint,finLight,finShade,ice,teal,gold,cream,rose} from './stars-paths.js'

// Canvas has its own cut-paper silhouettes. Only the choreography and the
// paths of light are shared with the dimensional edition.
const {PI,sin,cos}=Math,tau=2*PI
const navy=0x253359,ink=0x384781,sky=0x579cbb,sea=0x277d98
const white=0xfffae6,sand=0xe2ab79,clay=0xd46b46
const paper=new WeakMap()
function studio(c){
  const colors=new Map()
  function hex(id){
    let value=colors.get(id)
    if(!value){value='#'+id.toString(16).padStart(6,'0');colors.set(id,value)}
    return value
  }
  function cut(color,...vertices){
    c.beginPath();c.moveTo(vertices[0],vertices[1])
    for(let k=2;k<vertices.length;k+=2)c.lineTo(vertices[k],vertices[k+1])
    c.closePath();c.fillStyle=hex(color);c.fill()
  }
  function oval(color,x,y,w,h=w,a=0){
    c.fillStyle=hex(color);c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
  function thread(color,width,...points){
    c.lineWidth=width;c.strokeStyle=hex(color)
    c.beginPath();c.moveTo(points[0],points[1])
    for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1])
    c.stroke()
  }
  const light={
    alpha:1,
    line(x,y,a,b,r,s,color,alpha){
      const d=Math.hypot(a-x,b-y)
      if(d<1e-9)return
      const dx=(b-y)/d,dy=(x-a)/d
      c.globalAlpha=this.alpha*alpha
      cut(color,x-r*dx,y-r*dy,x+r*dx,y+r*dy,a+s*dx,b+s*dy,a-s*dx,b-s*dy)
    },
    pin(x,y,r,color,alpha,z,angle){
      c.globalAlpha=this.alpha*alpha
      c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
      cut(color,1,0,.137,.137,0,1,-.137,.137,-1,0,-.137,-.137,0,-1,.137,-.137)
      c.restore()
    },
    glow(x,y,w,h,angle,color,alpha){
      c.globalAlpha=this.alpha*alpha
      c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h)
      const g=c.createRadialGradient(0,0,0,0,0,1),tint=hex(color)
      g.addColorStop(0,tint);g.addColorStop(.36,tint+'65');g.addColorStop(1,tint+'00')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
  }
  return {c,light,cut,oval,thread,track:visitTrack()}
}

function comet(f,{c,cut,oval}){
  c.rotate(PI*f.u*1.58)
  const rim=Array.from({length:9},(_,k)=>{
    const a=k*tau/9,r=.87+.13*sin(k*4.65)
    return [r*cos(a),r*sin(a)]
  })
  for(let k=0;k<9;k++)cut([cream,white,ice,teal,sky][k%5],.18,.36,...rim[k],...rim[(k+1)%9])
  for(let k=0;k<5;k++){
    const a=1.94*k+f.u*2
    oval(k%2?cream:ice,1.3*cos(a),1.27*sin(a),.109,.144,a)
  }
}

function saucer(f,{cut,oval,thread}){
  // A bowl of warm paper under a glass bubble, looking back at the crew.
  oval(navy,0,-.052,.905,.271)
  oval(sea,0,-.152,.571,.17);oval(ice,0,-.273,.263,.07)
  oval(clay,0,.021,1,.231);oval(gold,0,.056,.985,.221)
  oval(sand,0,.097,.939,.204);oval(cream,-.117,.144,.758,.166)
  oval(sea,0,.168,.559,.121)
  for(let k=0;k<9;k++){
    const a=PI*(.051+.112*k),p=.5+.5*sin(3*a-f.u*tau*4)
    oval(ink,.946*cos(a),.034-.165*sin(a),.053,.045)
    oval(p>.55?white:gold,.946*cos(a),.049-.165*sin(a),.034+.013*p,.034)
  }
  thread(gold,.035,.063,.423,.07,.718)
  oval(rose,.07,.725,.067);oval(cream,.054,.741,.039)
  oval(sky,0,.238,.474,.311);oval(teal,-.038,.274,.415,.27)
  cut(ice,-.458,.263,-.294,.462,-.135,.52,-.227,.339)
  cut(sea,.253,.433,.439,.354,.443,.154,.224,.041)
  oval(white,-.243,.404,.092,.029,.51)
  for(const sign of [-1,1]){
    const x=.08+.062*f.nod+.112*sign
    oval(navy,x,.222,.038,.066-.024*f.nod)
    oval(white,x+.008,.239,.013)
  }
  oval(gold,0,.055,.503,.06)
  thread(cream,.016,-.413,.084,0,.04,.415,.091)
}

function nova(f,{cut,oval}){
  const star=(x,y,r,n,a,first,second)=>{
    if(r<=.001)return
    const edge=k=>{
      const t=a+k*PI/n,d=k%2?.318*r:r
      return [x+cos(t)*d,y+sin(t)*d]
    }
    for(let k=0;k<2*n;k++)cut(k%2?first:second,x,y,...edge(k),...edge(k+1))
    oval(white,x,y,.154*r)
  }
  const x=f.dx/f.r,y=-f.dy/f.r,spin=tau*f.u
  star(-x,-y,.87*f.pair,5,spin,white,ice)
  star(x,y,.97*f.pair,6,-spin,cream,gold)
  star(0,0,(.70+.46*f.tint)*(1-f.pair),8,spin*.38,white,cream)
}

function scout(f,{cut,oval,thread}){
  for(const side of [-1,1]){
    const y=.233*side,span=.15+.49*f.wings
    const edge=(u,v)=>[-.36-.305*v+.52*u,y+span*side*v]
    cut(gold,...edge(-.03,0),...edge(1.03,0),...edge(1.03,1),...edge(-.03,1))
    for(let k=0;k<3;k++)for(let j=0;j<3;j++){
      const pane=(a,b)=>edge((k+a)/3,(j+b)/3)
      cut(k===j?teal:sea,...pane(.05,.06),...pane(.94,.06),...pane(.94,.94),...pane(.05,.94))
      cut(ink,...pane(.05,.06),...pane(.94,.06),...pane(.05,.94))
    }
    oval(side>0?rose:ice,...edge(.08,1),.035)
    cut(clay,-.611,y,-.685,1.65*y,-.136,y)
    oval(sand,-.406,y,.314,.093)
    oval(ink,-.651,y,.086,.1);oval(ice,-.714,y,.035,.072)
  }
  cut(ink,-.786,-.131,-.786,.131,-.335,.211,-.335,-.211)
  cut(sand,-.541,.166,-.357,.245,.325,.231,.843,.086,.924,0,.631,-.15,.305,-.231,-.357,-.245,-.541,-.166)
  cut(cream,-.541,.166,-.357,.245,.325,.231,.843,.086,.924,0,-.54,-.028)
  cut(clay,-.367,.24,-.205,.243,-.205,-.239,-.367,-.239)
  thread(gold,.034,-.334,.235,-.334,-.225)
  cut(sky,.267,.198,.44,.257,.653,.143,.694,.064,.273,.004)
  cut(ice,.332,.185,.435,.231,.54,.196,.376,.098)
  cut(clay,.732,.092,.893,.073,.924,0,.737,-.08)
  for(let k=0;k<3;k++){
    oval(ink,-.109+k*.14,.019,.048)
    oval(k%2?gold:ice,-.113+k*.14,.025,.027)
  }
}

function manta(f,{cut,oval,thread}){
  for(const sign of [-1,1]){
    let rim
    for(let k=0;k<=10;k++){
      const row=[]
      for(let j=0;j<=5;j++){
        const [x,y]=wingPoint(f,sign,k/10,j/5)
        row.push([x,y])
      }
      if(rim)for(let j=0;j<5;j++){
        cut(finLight[j],...rim[j],...row[j],...row[j+1],...rim[j+1])
        cut(finShade[j],...rim[j],...row[j+1],...rim[j+1])
      }
      if(rim)thread(ice,.012,...rim[0],...row[0])
      rim=row
    }
    let last
    for(let k=0;k<8;k++){
      const [x,y]=wingPoint(f,sign,.18+k*.094,.26+.11*sin(k*2))
      if(last)thread(sky,.013,...last,x,y)
      last=[x,y]
      oval(k%2?white:gold,x,y,.018+.019*(.5+.5*cos(f.flap-1.3*k)))
    }
    const y=.121*sign
    cut(teal,.37,y,.72,y*1.38,.528,y*.66)
    cut(ice,.494,y,.72,y*1.38,.61,y*1.62)
    oval(navy,.35,y,.051,.046);oval(cream,.365,y,.026)
  }
}

const shapes=[comet,saucer,nova,scout,manta]
export function paintStarVisit(c,cue,w,h){
  if(!cue||!(cue.weight>0)){paper.delete(c);return}
  let p=paper.get(c)
  if(!p){p=studio(c);paper.set(c,p)}
  const f=p.track(cue,w/h)
  if(!f)return
  const front=cue.pass==='front'
  c.save();c.scale(w,w)
  p.light.alpha=c.globalAlpha*f.weight
  c.globalCompositeOperation='lighter'
  visitLight(f,p.light,front)
  if(!front){
    c.globalCompositeOperation='source-over';c.globalAlpha=p.light.alpha
    c.translate(f.x,f.y);c.rotate(f.bank);c.scale((f.index===2?1:f.face)*f.r,-f.r)
    shapes[f.index](f,p)
  }
  c.restore()
}
