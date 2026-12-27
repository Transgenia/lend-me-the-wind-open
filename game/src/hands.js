import * as T from 'three'
import {V,group,shape,blob,box,rod,halo,lit,person,seeded} from './art.js'

const {sin,cos,PI}=Math
const ease=T.MathUtils.smoothstep
const skin=0xbf7047, up=V(0,1,0)

// Each crease has its own depth. The paper stops short of the pin so the ribs show through.
function oldFan(parent){
  const pivot=group(parent), positions=[], colors=[]
  const rnd=seeded(201)
  const crease=Array.from({length:13},(_,i)=>{
    const a=(i-6)*.196
    return V(cos(a),sin(a),i%2?-.048:.029)
  })
  const face=(tint,...corners)=>{
    const color=new T.Color(tint)
    for(const p of corners){
      positions.push(p.x,p.y,p.z)
      colors.push(color.r,color.g,color.b)
    }
  }
  const edge=crease.map((_,i)=>.286-.008*rnd()-(i===9?.014:0))
  for(let i=0;i<12;i++){
    const a=crease[i],b=crease[i+1]
    let l=a.clone().multiplyScalar(.065),r=b.clone().multiplyScalar(.065)
    for(const [radius,tint] of [[.083,0xbc5624],[.222,i%2?0xe97621:0xffba47],[.228,0xffe1a0],[.248,0x9e3822],[.253,0xffd578],[0,i%2?0xfc9835:0xffc262]]){
      const u=a.clone().multiplyScalar(radius||edge[i]),v=b.clone().multiplyScalar(radius||edge[i+1])
      face(tint,l,u,v,l,v,r)
      l=u;r=v
    }
    const point=(s,r)=>a.clone().lerp(b,s).multiplyScalar(r).add(V(0,0,.0008))
    const gold=0xffda84
    face(gold,point(.27,.238),point(.5,.232),point(.73,.238),point(.27,.238),point(.73,.238),point(.5,.244))
    if(i===8){
      // A small patch stitched across the split near the rim.
      for(const r of [.258,.264,.270]){
        const c=point(.5,r)
        rod(pivot,0xffe4a3,c.clone().add(V(-.012,-.004,0)),c.clone().add(V(.011,.006,0)),.00125)
      }
    }
  }
  const paper=new T.BufferGeometry()
  paper.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  paper.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  paper.computeVertexNormals()
  shape(pivot,paper,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}))
  for(const [i,axis] of crease.entries()){
    const rim=i===0||i===12
    rod(pivot,rim?0x6f311e:0x904224,V(),axis.clone().multiplyScalar(edge[i]+.002),.004,rim?.005:.0017,7)
  }
  rod(pivot,0x71321c,V(-.055,0,0),V(.054,0,0),.014,.011)
  rod(pivot,0xb95b23,V(0,0,-.012),V(0,0,.02),.019,.019,18)
  blob(pivot,0xffc254,0,0,.021,.014,.014,.006)
  blob(pivot,0x753225,0,0,.027,.004,.004,.002)
  return pivot
}

function link(parent,color,r0,r1=r0){
  const piece=shape(parent,new T.CylinderGeometry(r1,r0,1,12),color)
  return (a,b)=>{
    const d=b.clone().sub(a)
    piece.position.lerpVectors(a,b,.5)
    piece.scale.y=d.length()
    piece.quaternion.setFromUnitVectors(up,d.normalize())
  }
}

// Keep the elbow on its own side of the shoulder-to-wrist line as the wrist turns.
function arm(scene,body,side,big){
  const s=big?1:.82, shirt=big?0xf4bb5c:0xca4a21
  const sleeve=link(scene,shirt,.074*s,.061*s)
  const hem=link(scene,big?0xffdb82:0xff953c,.063*s,.063*s)
  const forearm=link(scene,skin,.05*s,.035*s)
  const shoulder=blob(scene,shirt,0,0,0,.074*s,.075*s,.074*s)
  const elbow=blob(scene,skin,0,0,0,.05*s,.05*s,.05*s)
  const wrist=blob(scene,skin,0,0,0,.035*s,.035*s,.035*s)
  return end=>{
    const top=body.localToWorld(V(0,.779,side*.127))
    const axis=end.clone().sub(top), length=axis.length()
    axis.normalize()
    // Nico brings his far elbow forward so the forearm passes in front of his chest.
    const pole=!big&&side<0?V(1.52,-.8,-.65):V(big?.5:-.5,-1,side*(big?-1:1)*.61)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    const joint=elbow.position.lerpVectors(top,end,.5)
    joint.addScaledVector(pole,Math.sqrt(Math.max(0,(.207*s)**2-(length*.5)**2)))
    shoulder.position.copy(top)
    wrist.position.copy(end)
    sleeve(top,joint)
    hem(joint.clone().lerp(top,.13),joint)
    forearm(joint,end)
  }
}

function sibling(scene,big){
  const {actor,head,shadow}=person(scene,big)
  const body=head.parent, s=big?1:.82, sign=big?-1:1
  // Keep the same baked head, hair, clothes and contact shadow as the playable figures.
  actor.clear()
  actor.add(body)
  actor.scale.setScalar(s)
  actor.rotation.y=big?-2.78:-.44
  actor.position.set(big?.354:-.399,.058,big?.115:0)
  shadow.position.set(actor.position.x,.057,actor.position.z)
  const arms=[]
  for(const side of [-1,1]){
    const foot=V(.038+.036*side,.073,side*.1)
    const knee=V(.058,.25,side*.09)
    const pants=big?0x124356:0x394055
    rod(actor,pants,foot,knee,.056,.067)
    rod(actor,pants,knee,V(0,.475,side*.076),.066,.084)
    box(actor,0x5f3229,foot.x,.057,foot.z,.206,.11,.114)
    arms.push(arm(scene,body,side*sign,big))
  }
  return {body,head,far:arms[0],near:arms[1]}
}

// An open hand faces +X with its palm up. Curl from the knuckles first, then the pads.
function palm(scene,scale){
  const hand=group(scene)
  hand.scale.setScalar(scale)
  blob(hand,skin,.027,0,0,.054,.029,.051)
  const fingers=[]
  for(let i=0;i<4;i++){
    const knuckle=group(hand,.056,0,.033-.022*i)
    const len=[.033,.038,.034,.027][i]
    blob(knuckle,skin,len*.45,0,0,len*.77,.014,.013)
    const tip=group(knuckle,len,0,0)
    blob(tip,skin,len*.35,0,0,len*.64,.012,.012)
    fingers.push({knuckle,tip})
  }
  const thumb=group(hand,.025,.006,.034)
  blob(thumb,skin,.022,0,0,.037,.019,.019)
  blob(thumb,skin,.051,.004,-.006,.022,.016,.016)
  return {hand,flex(amount){
    thumb.rotation.set(0,-.43+amount*.82,.6+amount*.42)
    for(const [i,{knuckle,tip}] of fingers.entries()){
      knuckle.rotation.set(0,(i-1.5)*.103,.08+amount*(.82+.073*i))
      tip.rotation.z=.26+amount*.85
    }
  }}
}

function terrace(scene){
  box(scene,0x914e42,0,.017,-.24,5,.072,3.5)
  box(scene,0x6e3740,0,.145,-1.39,5,.32,.12)
  box(scene,0xc67c57,0,.311,-1.39,5,.043,.17)
  const amber=lit(0xffcf77)
  let prev
  for(let i=-5;i<=5;i++){
    const x=i*.47, y=1.06+.101*x*x
    const peg=V(x,y,-1.53)
    if(prev)rod(scene,0x4a2933,prev,peg,.006)
    prev=peg
    rod(scene,0x592639,peg,V(x,y-.075,-1.53),.008,.026)
    blob(scene,amber,x,y-.122,-1.53,.045,.06,.045)
    halo(scene,0xff9f37,.64,x,y-.12,-1.45,.68)
  }
  halo(scene,0xff8e4c,3.15,-.55,.53,-2,.27)
  const rnd=seeded(731)
  const motes=Array.from({length:52},()=>({
    light:halo(scene,0xffda80,.011+rnd()*.042,0,0,0),
    x:rnd()*2.6-1.32,y:rnd()*1.35,z:rnd()*1.2-.85
  }))
  return t=>{
    for(const {light,x,y,z} of motes){
      light.position.set(x+.065*sin(t*.71+y*13),y+.052*cos(t*.8+x*7),z)
      light.material.opacity=.13+.48*sin(t*.72+z*27)**4
    }
  }
}

export function makeHands(renderer,plate){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.025,22)
  scene.background=plate
  const dust=terrace(scene)
  const sun=new T.DirectionalLight(0xffd6ac,2.08)
  sun.position.set(-3,5,4)
  const rim=new T.DirectionalLight(0xffa755,3.15)
  rim.position.set(1,2,-3)
  const lamp=new T.PointLight(0xffab58,.26,1.65)
  lamp.position.set(.04,.79,.53)
  scene.add(sun,rim,lamp,new T.HemisphereLight(0xffeff4,0xa587ad,1.37))
  const nico=sibling(scene,false),lia=sibling(scene,true)
  const grip=group(scene),fan=oldFan(grip)
  blob(grip,skin,-.046,-.004,0,.049,.04,.041)
  for(let i=0;i<4;i++){
    blob(grip,skin,-.021-.014*i,-.021+.003*i,.024,.011,.027,.017).rotation.z=-.32
  }
  const thumb=blob(grip,skin,-.032,.015,.029,.033,.016,.015)
  const rub=palm(scene,.81),offer=palm(scene,1)
  const resting=blob(scene,skin,0,0,0,.046,.055,.049)
  if(renderer.shadowMap.enabled){
    sun.castShadow=true
    sun.shadow.mapSize.set(1024,1024)
    Object.assign(sun.shadow.camera,{left:-.91,right:.91,bottom:-.2,top:1.36,near:3,far:10})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.002
    sun.shadow.intensity=.43
    sun.shadow.radius=2
    scene.traverse(piece=>{
      if(piece.isMesh&&piece.material.isMeshStandardMaterial){
        piece.castShadow=true
        piece.receiveShadow=true
      }
    })
  }
  return function draw(age){
    const t=age, breath=sin(t*2.24)
    const fall=ease(t,1.05,3.55), touch=ease(t,2.36,3.9)
    const reach=ease(t,6.8,8.93), notice=ease(t,8.19,9.58)
    const wear=sin(t*5.8)*ease(t,3.92,4.42)*(1-ease(t,6.84,7.72))
    const wave=sin(t*4.1+.28)*(1-ease(t,.43,2.45))
    nico.body.rotation.z=-.035-.058*fall+.03*notice
    nico.body.position.y=.004*breath
    nico.head.rotation.set(.038,-.033,-.03-.39*ease(t,1.52,3.44)+.49*notice)
    lia.body.rotation.z=-.054-.078*reach
    lia.body.position.y=.004*cos(t*2.07)-.015*reach
    lia.head.rotation.set(-.05,.044,-.15-.3*ease(t,.7,3.94)+.15*notice)

    // The last stroke runs out. The weight of the paper tips the wrist before the other hand arrives.
    grip.position.set(-.098+.021*wave+.013*notice,.669-.105*fall+.025*wave+.004*breath+.016*notice,.157)
    grip.rotation.z=.13-.33*fall+.17*wave+.047*notice+.014*wear
    fan.rotation.set(-.16,.17,.24-.33*fall+.27*wave+.086*notice+.024*wear)
    thumb.rotation.z=.28+.13*fall-.08*notice
    const wrist=grip.localToWorld(V(-.076,-.003,0))
    nico.near(wrist)
    rub.hand.position.set(-.174,.406,-.079).lerp(wrist.clone().add(V(-.047+.024*wear,.045+.002*wear,-.02)),touch)
    rub.hand.position.y+=.065*sin(PI*touch)
    rub.hand.position.x+=.066*sin(PI*touch)
    rub.hand.rotation.set(.43+(PI-.43)*touch,-.37+1.93*touch,-1.34*(1-touch)+.071*wear)
    rub.flex(.27+.36*touch+.09*wear)
    nico.far(rub.hand.position)

    // Lía opens her hand and holds the gap. The actual trade belongs to the player.
    resting.position.set(.326,.489,-.047)
    lia.far(resting.position)
    offer.hand.position.set(.266-.179*reach,.478+.017*reach+.037*sin(PI*reach)+.004*breath,.269-.041*reach)
    offer.hand.rotation.set(-.46+.22*reach,PI,-1.21*(1-reach)-.021*breath)
    offer.flex(.49-.44*ease(t,6.49,8.22)+.052*notice)
    lia.near(offer.hand.position)
    dust(t)
    lamp.intensity=.238+.017*sin(t*3.16)

    // Fit the action horizontally on tall displays, leaving the lower frame for subtitles.
    const close=ease(t,1.23,5.32)
    const canvas=renderer.domElement
    cam.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight)
    const height=Math.max(1.29-.902*close+.068*reach,(1.23-.666*close+.076*reach)/cam.aspect)
    const distance=height/(2*Math.tan(cam.fov*PI/360))
    const target=V(-.01-.105*close+.058*reach,.793-.255*close+.014*reach,.066+.097*close)
    const pan=.18-.25*close+.075*reach,tilt=.022+.123*close
    cam.position.copy(target).addScaledVector(V(sin(pan)*cos(tilt),sin(tilt),cos(pan)*cos(tilt)),distance)
    cam.lookAt(target)
    cam.updateProjectionMatrix()
    renderer.render(scene,cam)
  }
}
