import * as T from 'three'
import {V,group,blob,tri,shape,bake} from '../art.js'
import {tabbyRig} from '../dayLife.js'
import {tabbyMotion} from './tabby-paper.js'

const cream=0xffedbd,honey=0xffbb42,teal=0x138888,ink=0x392338,thread=0xdf355b
const tube=(p,color,points,r,n=12)=>shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,5),color)

function yarn(root){
  const ball=group(root),bow=group(root),strand=group(root)
  ball.name='Yarn';bow.name='Yarn bow';strand.name='Loose thread'
  blob(ball,thread,0,0,0,.055,.055,.055)
  for(let k=0;k<6;k++){
    const loop=shape(ball,new T.TorusGeometry(.054,.0035,4,20),k===3?0xffbe89:0xff8898)
    loop.rotation.set(.63+k*.51,.3*k,.44*k)
  }
  tri(bow,honey,0,0,0,-.042,.025,0,-.038,-.011,.009)
  tri(bow,honey,0,0,0,.01,.044,-.012,.039,.031,0)
  blob(bow,cream,0,0,0,.012,.012,.012)
  tube(strand,thread,[V(0,.047,0),V(-.038,.007,.014),V(-.083,.002,-.008),
    V(-.141,.003,.026),V(-.168,.012,.012)],.0058)
  bake(ball);bake(bow);bake(strand)
  return (f,y)=>{
    ball.position.set(f.side*f.toyX,y+f.toyY,f.toyZ)
    ball.rotation.set(-.71*f.spin,.08*f.spin,f.side*f.spin)
    strand.position.set(f.side*f.toyX,y+.006,f.toyZ)
    strand.scale.set(f.side*(1+.79*(f.toyX-.20)),(f.toyY-.006)/.047,1)
    bow.visible=f.known>.002
    bow.position.copy(ball.position)
    bow.position.x+=f.side*.012;bow.position.y+=.037;bow.position.z+=.045
    bow.scale.set(f.side*f.known,f.known,f.known)
  }
}

export function rooftopTabby(parent,atHome=false){
  const root=new T.Group()
  root.name=atHome?'Window tabby':'Rooftop tabby'
  const ground=atHome?.003:.013
  // Build at the origin before the caller places or rescales the windowsill.
  if(!atHome){
    const bed=group(root,-.03,0,0)
    blob(bed,teal,0,.004,0,.34,.005,.23)
    blob(bed,honey,0,.006,0,.32,.005,.212)
    blob(bed,0x20676b,0,.009,0,.302,.005,.194)
    bake(bed)
  }
  const {cat,pose,body,head,eyes,ears,paws,tail,collar}=tabbyRig(root,0,true)
  cat.name='Ginger cat';head.name='Tabby head';tail.name='Striped tail'
  cat.scale.setScalar(.85)
  const lids=group(head),smile=group(head)
  for(const k of [-1,1]){
    const x=k*.085
    tube(lids,ink,[V(x-.031,0,.156+.012*k),V(x,-.014,.157),V(x+.031,0,.156-.012*k)],.007,7)
    tube(smile,ink,[V(x*.32,-.064,.184),V(x*.16,-.07,.186),V(0,-.057,.185)],.004,6)
  }
  bake(lids);bake(smile)
  const windYarn=yarn(root)
  parent.add(root)
  function tick(state){
    const f=tabbyMotion(state,atHome)
    root.visible=!!f
    if(!f)return
    cat.position.set(f.x*f.side,ground+f.jump,-.022)
    pose.rotation.y=f.side*f.yaw
    body.position.y=f.furY
    body.rotation.x=.355*f.stretch-.257*f.settle+.063*f.hop
    body.scale.set(1.13-.13*f.rise+.064*f.crouch,.84+.16*f.rise-.18*f.crouch,1+.13*f.stretch)
    // Let the bell fall below the jaw when the head turns to face the room.
    collar.position.set(0,-.068-.029*f.rise+.023*f.stretch,-.046+.033*f.rise-.015*f.stretch)
    collar.scale.x=.867+.092*f.rise
    head.position.set(0,f.chin,.21+.073*f.stretch+.014*f.swipe)
    head.rotation.set(f.tilt,f.side*f.headYaw,f.side*f.lean)
    eyes.visible=f.eye>.15
    eyes.scale.y=.095+.905*f.eye
    lids.visible=!eyes.visible;lids.scale.y=f.joy>.5?-1:1
    smile.visible=f.joy>.25
    ears.forEach((ear,k)=>ear.rotation.z=f.ears[k])
    // Mirror the curl so the cream tip comes to rest in front of the
    // sleeping body, even when the home camera looks from the other side.
    tail.scale.x=-f.side
    tail.rotation.set(.19*f.flick,f.side*(1.12*(1-f.rise)-.46*f.settle),
      f.side*(1.368*(1-f.rise)+f.flick+.39*f.settle))
    for(const {paw,k,j} of paws){
      const front=j>0,playing=front&&k===-f.side
      const reach=playing?.125*f.swipe+.061*f.catchPaw-.034*f.lift:0
      const lift=playing?.081*f.lift+.027*f.swipe:0
      const tuck=front?.032*f.hop:.054*f.hop
      paw.position.set(k*(.097+(playing?.077*f.swipe+.022*f.catchPaw:0)),
        lift+tuck,j*.14+(front?.133*f.stretch:0)+reach-j*tuck)
      paw.rotation.set(playing?-.741*f.swipe-.38*f.lift-.266*f.catchPaw:0,0,
        playing?k*(.34*f.swipe+.094*f.lift+.16*f.catchPaw):0)
      paw.scale.y=.57+.43*f.rise-.33*f.stretch*j-(front?0:.37*f.settle)-.22*f.crouch-.14*f.hop
    }
    windYarn(f,ground)
  }
  tick({})
  return tick
}
