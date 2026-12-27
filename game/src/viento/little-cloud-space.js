import {group,blob,stroke,stone,fix,lit,halo,PI,sin,cos} from './craft.js'
import {build as glassRose} from './landfalls/5.js'
import {pollenAt,tufts} from './little-cloud.js'

const moon=0xffedd6,wool=0xfff7e8,silver=0xe8e5fa,shadow=0xaebde5
const ink=0x251e46,slate=0x463659,apricot=0xffae78
function puff(g,c,x,y,z,w,h,d,angle=0){
  const mesh=blob(g,c,x,y,z,w,h,d);mesh.rotation.z=angle
  return mesh
}
function cloud(parent){
  const body=group(parent),fleece=group(body),muzzle=group(body,-.49,.083,.1)
  const face=group(muzzle),eye=group(muzzle,-.19,-.063,.237)
  body.name='A cloud with ears'
  for(const [i,p] of tufts.entries())puff(fleece,[silver,wool,moon,shadow,moon,silver,wool,moon,wool][i],...p)
  puff(fleece,shadow,.019,-.086,-.061,.602,.26,.29)
  const feet=[]
  for(const [i,x] of [-.217,.315].entries()){
    const foot=group(body,x,-.257,.035)
    puff(foot,i?silver:moon,0,0,0,.125,.145,.11)
    puff(foot,slate,.021,-.093,.02,.09,.109,.086,.11)
    feet.push(fix(foot))
  }
  fix(fleece)
  const trail=group(body,.58,.165,.055)
  puff(trail,moon,.133,.039,0,.194,.133,.154,.54)
  puff(trail,silver,.264,.154,0,.109,.104,.101)
  puff(trail,wool,.424,.232,-.067,.079,.06,.068)
  fix(trail)
  puff(face,slate,-.138,-.097,.033,.238,.287,.232,-.358)
  puff(face,ink,-.264,-.213,.06,.192,.143,.172,-.28)
  puff(face,apricot,-.46,-.198,.118,.058,.037,.052)
  puff(face,0x93617b,-.066,-.141,.239,.096,.047,.018)
  puff(face,wool,-.199,.158,.061,.191,.129,.16)
  puff(face,moon,-.029,.203,.097,.148,.14,.173)
  puff(face,silver,.121,.122,.121,.158,.122,.118)
  stroke(face,apricot,[[-.358,-.328,.12],[-.291,-.345,.164],[-.216,-.319,.204]],.012)
  fix(face)
  puff(eye,ink,0,0,0,.049,.068,.033)
  puff(eye,lit(0xfff7de),-.009,.023,.03,.016,.02,.011)
  const ears=[-1,1].map(d=>{
    const ear=group(muzzle,.01,.082,d*.163)
    puff(ear,d===1?slate:shadow,.131,0,.011,.166,.082,.059)
    puff(ear,0xf1a782,.127,.003,.053,.104,.041,.019)
    fix(ear);return ear
  })
  return p=>{
    body.visible=p.weight>.002
    body.position.set(p.x,p.y,.154+.048*cos(p.t*.96))
    body.rotation.z=p.roll
    body.rotation.y=.12*sin(1.72*p.t)
    feet[0].rotation.z=.185+p.kick;feet[1].rotation.z=-.19-p.kick
    fleece.scale.set(1+.051*sin(p.t*2.37),1-.045*sin(p.t*2.37),1)
    body.scale.setScalar(p.scale*(.34+.66*p.hello))
    muzzle.visible=p.hello>.005
    muzzle.scale.setScalar(Math.max(.001,p.hello))
    muzzle.rotation.set(.061,-.263,p.tilt)
    eye.scale.y=p.blink?.094:1
    trail.rotation.z=.36*sin(p.t*3.33)+.19*p.ears
    trail.position.x=.58+.074*sin(2.94*p.t)
    ears.forEach((ear,k)=>{
       ear.rotation.y=k?-.22:PI+.028
       ear.rotation.z=k?-.876+.698*p.ears:.57+.114*p.ears
       ear.scale.setScalar(.28+.72*p.ears)
    })
  }
}
export function theRose(parent,compact=false){
  const root=group(parent),urn=group(root),flower=glassRose(urn,-1,compact,true)
  root.name='The rose and the cloud'
  const wool=cloud(root)
  const drops=Array.from({length:8},(_,i)=>stone(root,i%2?0xffc873:0xffefbf,0,0,.413))
  const gleam=halo(root,0xff9e45,.93,1.03,1.36,.046,.081)
  return {root,pose(p){
    urn.visible=p.reveal>.001
    urn.position.set(-.271*(1-p.reveal),-.74*(1-p.reveal)+p.vaseY,0)
    urn.scale.setScalar(Math.max(.001,p.reveal))
    urn.rotation.z=p.stem
    if(urn.visible)flower({t:p.t,k:1,q:p.open,still:p.still,petal:p.petal})
    wool(p)
    gleam.visible=p.open>.001
    gleam.material.opacity=(.09+.245*p.nose)*p.open
    for(let i=0;i<drops.length;i++){
      const d=drops[i]
      d.visible=p.burst>0&&p.burst<1
      if(!d.visible)continue
      const [x,y,size]=pollenAt(i,p.burst)
      d.position.set(x,y,.394+.24*sin(i*3.56)*p.burst)
      d.scale.set(size,size*(i%2?1.65:1),size)
      d.rotation.z=p.burst*4+i
    }
  }}
}
