import * as T from 'three'
import {group,shape,box,rod,halo,lit,V} from './art.js'
import {BOAT,LINKS} from './skyPuzzle.js'
const {PI,sin,cos}=Math
const ease=T.MathUtils.smoothstep

export function paperTexture(label){
  const board=document.createElement('canvas')
  board.width=768;board.height=480
  const g=board.getContext('2d')
  g.fillStyle='#f7dda2';g.fillRect(0,0,768,480)
  g.strokeStyle='#895e40';g.lineWidth=5
  g.strokeRect(14,14,740,452)
  g.fillStyle='#33486c'
  if(label){
    g.font='bold 140px Georgia'
    g.textAlign='center'
    g.fillText('SKY',384,268)
    g.font='italic 60px Georgia'
    g.fillText('Lía',384,377)
  }else{
    g.font='italic 46px Georgia';g.fillText('Tepic',44,76)
    g.strokeStyle='#b14b39'
    for(let i=0;i<7;i++){
      const x=50+i*96,y=370+sin(i)*22
      g.beginPath();g.moveTo(x,y);g.lineTo(x,y-47);g.lineTo(x+34,y-78);g.lineTo(x+69,y-47);g.lineTo(x+69,y);g.closePath();g.stroke()
      g.fillRect(x+12,y-34,13,15);g.fillRect(x+42,y-34,13,15)
    }
    g.strokeStyle='#335581'
    g.beginPath()
    for(let i=0;i<7;i++){
      const x=60+i*103,y=158+53*cos(i*1.5)
      g.lineTo(x,y)
      g.fillText('✦',x-18,y+16)
    }
    g.stroke()
    // The six ink dots become the lanterns' stars when the sky turns over Tepic.
    const ink=BOAT.map(([x,y])=>[452+100*x,92-100*y])
    g.lineJoin='round';g.lineCap='round'
    g.fillStyle='#e7a663'
    g.beginPath()
    for(const i of [0,1,2,3,4])g.lineTo(...ink[i])
    g.fill()
    g.strokeStyle='#92462e'
    g.beginPath()
    for(const [a,b] of LINKS){g.moveTo(...ink[a]);g.lineTo(...ink[b])}
    g.stroke()
    g.fillStyle=g.strokeStyle='#28456b'
    for(const [x,y] of ink){
      g.beginPath();g.arc(x,y,6,0,2*PI);g.fill()
    }
    g.beginPath()
    g.moveTo(408,151);g.bezierCurveTo(423,159,439,141,453,151)
    g.bezierCurveTo(470,159,482,140,500,151)
    g.stroke()
  }
  const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
}

export function opening(scene,lia,nico,hull){
  const props=group(scene)
  const crate=group(props,-1.49,.06,.42)
  const brown=0x9c4828
  for(const z of [-.26,.26])box(crate,brown,0,.22,z,.75,.44,.028)
  for(const x of [-.37,.37])box(crate,0xae6239,x,.22,0,.022,.44,.52)
  shape(crate,new T.PlaneGeometry(.36,.226),paperTexture(true),0,.213,.277).rotation.z=-.052
  const lids=[-1,1].map(sign=>{
    const pivot=group(crate,sign*.37,.44,0)
    box(pivot,0xd2975a,-sign*.185,.006,0,.37,.022,.535)
    return pivot
  })
  const cup=group(crate,-.18,.7,0)
  rod(cup,0x14678b,V(),V(0,.159,0),.063,.088,18)
  shape(cup,new T.TorusGeometry(.055,.013,6,18),0x177598,.085,.087,0)
  shape(cup,new T.TorusGeometry(.088,.007,6,20),0xffd073,0,.16,0).rotation.x=PI*.5
  const clock=group(crate,.119,.8,.03)
  const face=c=>new T.CylinderGeometry(c,c,.06,30)
  shape(clock,face(.179),0x6b3126,0,0,0).rotation.x=PI/2
  shape(clock,face(.151),lit(0xffe7b3),0,0,.007).rotation.x=PI/2
  for(let i=0;i<12;i++){
    const theta=i*PI/6
    box(clock,0x313d52,.123*sin(theta),.123*cos(theta),.043,.008,.02,.006).rotation.z=-theta
  }
  rod(clock,0x2a3652,V(0,0,.048),V(.07,.073,.048),.006)
  rod(clock,0x2a3652,V(0,0,.048),V(-.066,.009,.048),.009)
  const sparkle=group(crate)
  const sparks=Array.from({length:35},(_,i)=>halo(sparkle,i%3===0?0x6afcff:0xffcb64,.14,0,0,0,.7))
  const page=group(props)
  shape(page,new T.PlaneGeometry(.78,.49),paperTexture(false),0,0,0)
  const folds=group(props)
  const creases=[]
  for(const side of [-1,1]){
    const flap=group(folds)
    shape(flap,new T.PlaneGeometry(.46,.20),lit(side<0?0xffd489:0xfff0be),0,side*.10,0)
    creases.push(flap)
  }
  const light=halo(props,0xffb348,1.32,0,0,0,.53)
  function play(cue,time,viewer,aspect,normal){
    const {id,u}=cue
    const bob=sin(time*2)
    let aim=V(-2.08,.76,0),range=2.82,tilt=.095,orbit=.32
    const first=id==='p1',packing=id==='p2',stars=id==='p3',fold=id==='p4',launch=id==='p5'
    const paperLift=stars?ease(u,0,.37):0
    props.visible=true
    crate.visible=first||packing||stars
    page.visible=stars
    folds.visible=fold&&u<.75
    hull.visible=(fold&&u>=.74)||launch
    // The box fills with starlight before the two keepsakes settle and the lids close.
    const aCup=first?0:packing?ease(u,.05,.42):1
    const aClock=first?0:packing?ease(u,.25,.76):1
    cup.position.y=.425-.26*aCup+.105*sin(PI*aCup)
    cup.rotation.z=.14*bob*(1-aCup)
    clock.position.y=.52-.319*aClock+.18*sin(PI*aClock)
    clock.rotation.z=(1-aClock)*(-.16+.06*sin(time*3.2))
    for(const [i,dot] of sparks.entries()){
      const f=(i*.618+time*.49)%1
      dot.position.set(.27*cos(i*2+time*.75),.36+f*.52,.18*sin(i*3+time*.83))
      dot.material.opacity=sin(f*PI)*.79*(1-aClock)
    }
    const lidAngle=first?2.05:packing?2.05*(1-ease(u,.74,.98)):0
    lids[0].rotation.z=lidAngle;lids[1].rotation.z=-lidAngle
    const reach=packing?V(.31,.86-.37*ease(u,.24,.66),.24):stars?V(.31,.69+.18*paperLift,.23):null
    lia.actor.rotation.set(0,fold?-2.72:-.48,0)
    lia.pose(-2.25,time,packing?.22*ease(u,.15,.46):0,0,V(),0,false,reach)
    lia.head.rotation.z=stars?.24:-.16
    nico.pose(-3.21,time,.08,0,V(),launch?Math.max(0,sin(u*PI*5)):0,false,fold?V(.36,.66,.31):null)
    nico.fan.visible=launch
    if(first){
      range=3.72-u*.58
      orbit=.45-.27*u
      aim.x=-2.18+.16*u
    }else if(packing){
      aim=V(-1.67,.535,.42);range=2.27+u*.22;tilt=.24+.18*u;orbit=-.23+.35*u
    }else if(stars){
      page.position.set(-1.72+.13*u,.8+.25*paperLift,.48)
      page.rotation.set(-.28,.09,.06+.045*bob)
      aim=V(-1.91,.82+.24*paperLift,.34)
      range=2.85-u*.56;tilt=.19-.24*u;orbit=.12-u*.25
    }else if(fold){
      aim=V(-2.78,.68,.14);range=2.84-.24*u;orbit=-.25+u*.34
      folds.position.set(-2.78,.62+.048*bob,.28)
      folds.rotation.y=-.19
      creases[0].rotation.x=-2.68*ease(u,.08,.55)
      creases[1].rotation.x=-.59+1.34*ease(u,.31,.76)
      hull.position.copy(folds.position);hull.scale.setScalar(1.65)
      hull.rotation.set(.12,.09,.04*bob)
    }else{
      const a=ease(u,.02,.77)
      aim=V(-2.75,.62,.2).lerp(V(.02,.36,0),a)
      range=3.5+2.8*sin(PI*a)
      tilt=.18+.2*a;orbit=.10-.36*a
      hull.scale.setScalar(1.55)
      hull.rotation.set(.02*bob,PI*a/2,.17*sin(PI*2*a))
      hull.position.set(-2.78+3.025*a,.64-.618*a+.37*sin(PI*a),.28-.063*a)
    }
    const spot=page.visible?page.position:hull.visible?hull.position:folds.position
    light.visible=stars||fold||launch
    light.position.copy(spot);light.position.z+=.15
    light.material.opacity=.26+.11*bob
    const scale=Math.max(1,.98/aspect)
    viewer.position.copy(aim).addScaledVector(V(sin(orbit)*cos(tilt),sin(tilt),cos(orbit)*cos(tilt)),range*scale)
    if(launch){
      const f=ease(u,.65,1)
      viewer.position.lerp(normal.eye,f)
      aim.lerp(normal.aim,f)
    }
    viewer.lookAt(aim)
  }
  return {play,hide(){
    props.visible=false;hull.visible=true;nico.fan.visible=true
  }}
}
