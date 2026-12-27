import {draw as glassRose} from './landfalls/5-paper.js'
import {cloudPose,pollenAt,tufts} from './little-cloud.js'

const {sin,cos,PI}=Math
const wool='#fff8e7',moon='#ffefdb',silver='#e1e2fc',shadow='#9daddc',ink='#272342',slate='#463359',peach='#ffae78'
function dot(c,col,x,y,a,b=a,angle=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,angle,0,2*PI);c.fill()
}
function cloud(c,p){
  c.save();c.translate(p.x,p.y);c.rotate(p.roll);c.scale(p.scale*(.34+.66*p.hello),p.scale*(.34+.66*p.hello))
  const wag=.19*sin(3.34*p.t)
  dot(c,moon,.73,.18+wag*.55,.167,.099,.63+wag)
  dot(c,silver,.854,.309+wag,.096,.081)
  dot(c,wool,1.01,.419+wag,.06,.048)
  for(const x of [-.217,.315]){
    dot(c,slate,x+.022+.078*(x<0?p.kick:-p.kick),-.36,.092,.11,p.kick)
    dot(c,moon,x,-.278,.122,.136)
  }
  dot(c,shadow,0,-.044,.564,.269)
  for(const [i,[x,y,,w,h]] of tufts.entries()){
    dot(c,[silver,wool,moon,shadow,moon,silver,wool,moon,wool][i],x,y,w,h)
  }
  c.translate(-.49,.083);c.rotate(p.tilt);c.scale(p.hello,p.hello)
  dot(c,slate,-.146,-.073,.244,.273,-.27)
  dot(c,ink,-.27,-.2,.203,.145,-.19)
  dot(c,peach,-.457,-.194,.047,.034)
  dot(c,'#976080',-.067,-.141,.099,.047)
  c.beginPath();c.moveTo(-.357,-.286);c.quadraticCurveTo(-.253,-.299,-.208,-.253)
  c.lineWidth=.014;c.strokeStyle=peach;c.stroke()
  dot(c,ink,-.194,-.054,.042,p.blink?.009:.071)
  if(!p.blink)dot(c,wool,-.211,-.031,.017)
  dot(c,silver,-.211,.154,.171,.109)
  dot(c,wool,-.062,.216,.159,.134)
  dot(c,moon,.075,.164,.143,.113)
  c.translate(.006,.051);c.rotate(-.874+.689*p.ears)
  dot(c,slate,.127,.0,.185,.085);dot(c,peach,.127,.017,.128,.033)
  c.restore()
}
function draw(c,p,x,y,size){
  c.save();c.translate(x,y);c.scale(size,-size)
  if(p.reveal>.001){
    c.save();c.translate(-.271*(1-p.reveal),-.74*(1-p.reveal)+p.vaseY)
    c.rotate(p.stem);c.scale(.01*p.reveal,-.01*p.reveal)
    glassRose(c,-1,{t:p.t,k:1,q:p.open,still:p.still,petal:p.petal},true)
    c.restore()
  }
  if(p.weight>.001)cloud(c,p)
  if(p.burst>0&&p.burst<1)for(let i=0;i<8;i++){
    const [dx,dy,r]=pollenAt(i,p.burst)
    dot(c,i%2?'#fff7c8':'#ffaf67',dx,dy,r,r*1.5,p.burst*4+i)
  }
  c.restore()
}
export function plazaCloud(c,s,t){
  const p=cloudPose(s.lampShot!==undefined?'outro':'play',s.lampShot||0,t,s.lampStill,s)
  draw(c,p,-203,-67,64)
}
