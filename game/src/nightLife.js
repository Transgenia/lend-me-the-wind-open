import * as T from 'three'
import {V,group,shape,rod,tri,box,blob,bake,halo} from './art.js'
import {echoes} from './sim.js'

const {sin,cos,PI}=Math
const gold=0xffbc55,cream=0xffefae,ink=0x362046,red=0xe24e51,blue=0x378ea9
const spectrum=[0xff547b,0xff9240,0xffec78,0x58eead,0x57cbff,0xb78cff]
const ease=t=>T.MathUtils.smoothstep(t,0,1)
const disc=(p,c,x,y,z,w,h=w)=>shape(p,new T.CircleGeometry(1,22),c,x,y,z,w,h,1)
const curl=(p,c,r,...points)=>shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),12,r,5),c)

// Stitch each independently moving cutout into a single, backlit piece.
function paper(p){
  bake(p)
  const mesh=p.children.find(m=>m.isMesh)
  mesh.material.dispose()
  mesh.material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
  return mesh.material
}

function star(p,x,y,z,r,c=cream){
  for(const side of [-1,1]){
    tri(p,c,x-r*.23,y,z,x,y+r*side,z,x+r*.23,y,z)
    tri(p,c,x,y-r*.22,z,x+r*.79*side,y,z,x,y+r*.22,z)
  }
}

function pedestal(p){
  const base=group(p)
  rod(base,ink,V(0,-.055),V(0,.17),.33,.21,8)
  rod(base,0x25546c,V(0,.16),V(0,.49),.21,.33,8)
  for(const y of [.14,.43,.49]){
    const r=y<.2?.23:.34
    rod(base,gold,V(0,y),V(0,y+.035),r,r,8)
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4
    blob(base,blue,.28*sin(a),.34,.28*cos(a),.047,.075,.047)
  }
  paper(base)
}

function glass(p,spot){
  pedestal(p)
  const gem=group(p,0,1.11)
  for(let i=0;i<6;i++){
    const point=a=>V(.36*sin(a*PI/3),.08,.36*cos(a*PI/3))
    const a=point(i),b=point(i+1)
    for(const side of [-1,1]){
      const tip=V(0,.56*side)
      tri(gem,[0x79ffeb,blue,0x8d83ff,0xff8bae,0xffbc62,0x74daff][(i+side+1)%6],...a,...b,...tip)
      rod(gem,gold,a,tip,.014,.014,5)
    }
    rod(gem,cream,a,b,.012,.012,5)
  }
  const light=paper(gem)
  const glow=halo(p,0x6eeeff,2,0,1.1,.3,.32)
  const stones=new T.InstancedMesh(new T.CylinderGeometry(.22,.20,.035,6),
    new T.MeshBasicMaterial({toneMapped:false}),15)
  const tile=new T.Object3D(),tint=new T.Color(),flash=new T.Color(cream)
  p.add(stones)
  for(let i=0;i<stones.count;i++){
    const u=(i+1)/(stones.count+1),x=spot.x*(1-2*u)
    tile.position.set(x-spot.x,.58*(1-(x/4.65)**2)-spot.y+.055,.42+1.9*sin(PI*u)+.12*(i%2))
    tile.rotation.z=Math.atan(-1.16*x/4.65**2)
    tile.updateMatrix()
    stones.setMatrixAt(i,tile.matrix)
  }
  return (t,on,age)=>{
    gem.rotation.y=t*.42
    gem.position.y=1.21+.065*sin(2*t)
    light.color.setScalar(on?1:.47)
    glow.material.opacity=(on?.71:.21)+.1*sin(3*t)
    stones.visible=on
    if(!on)return
    for(let i=0;i<stones.count;i++){
      const wave=age-i*.105
      const pulse=wave<0?0:Math.exp(-2.7*(wave%3.4))
      tint.setHex(i%2?0x58e2ff:0x67ffcf).multiplyScalar(.12+.35*ease(wave*3)+pulse)
      tint.lerp(flash,pulse*.84)
      stones.setColorAt(i,tint)
    }
    stones.instanceColor.needsUpdate=true
  }
}

function boat(p){
  pedestal(p)
  const hull=group(p,0,.77)
  for(const side of [-1,1]){
    const z=.18*side
    tri(hull,0xff9b4a,-.58,.12,0,-.29,-.15,z,0,.04,z)
    tri(hull,gold,-.29,-.15,z,.29,-.15,z,0,.04,z)
    tri(hull,cream,.29,-.15,z,.59,.16,0,0,.04,z)
  }
  rod(hull,gold,V(-.08,-.08),V(-.08,.87),.018)
  tri(hull,cream,-.04,.12,.02,.45,.15,.02,-.04,.73,.02)
  tri(hull,0x65f5ee,-.12,.12,0,-.42,.14,0,-.12,.6,0)
  tri(hull,red,-.08,.87,0,-.31,.81,0,-.08,.74,0)
  star(hull,.097,.315,.028,.113,red)
  const light=paper(hull)
  const aura=halo(hull,gold,1.76,0,.18,.1)
  return (t,on,age,progress)=>{
    const sail=on?ease(age/1.35):0
    const path=age*.81
    hull.position.set(1.93*sin(path)*sail,.79+.045*sin(t*2)+.47*progress+sail*(.61+.19*sin(2*path)),sail*(cos(path)-1)*.81)
    hull.rotation.set(.07*sin(t*2),.25*sin(path)*sail,.098*cos(2*t))
    hull.scale.setScalar(.61+.47*progress)
    light.color.setScalar(.48+.52*progress)
    aura.material.opacity=.15+.63*progress
  }
}

function rainbowVane(p){
  const bird=group(p)
  const teal=0x138888,rose=0xe52459
  // The arrow carries the same three curled tail feathers as the rooftop vane.
  rod(bird,ink,V(-.61,0),V(.61,0),.051)
  rod(bird,gold,V(-.61,0,.027),V(.61,0,.027),.031)
  tri(bird,gold,-.78,0,.03,-.52,.139,.03,-.52,-.139,.03)
  for(const k of [-1,1]){
    tri(bird,teal,.383,0,.031,.565,k*.128,.031,.725,k*.128,.031)
    rod(bird,gold,V(k*.076,0),V(k*.076,.229),.022)
  }
  for(let i=0;i<3;i++){
    const x=.44+i*.058,h=.61-i*.098
    const plume=[V(.088,.245),V(.261,h-.08),V(x,h),V(x+.053,h-.145)]
    curl(bird,ink,.057,...plume)
    curl(bird,[teal,gold,rose][i],.034,...plume.map(v=>V(v.x,v.y,.043)))
    disc(bird,cream,x+.053,h-.145,.086,.025)
  }
  disc(bird,ink,0,.279,.069,.267,.208)
  disc(bird,teal,0,.279,.079,.242,.183)
  disc(bird,0xe47a27,-.155,.389,.088,.127,.213).rotation.z=.388
  for(let i=0;i<3;i++)disc(bird,rose,-.32+i*.076,.669,.09,.056,.089+.026*sin(i*2))
  tri(bird,gold,-.468,.519,.09,-.294,.603,.09,-.296,.493,.09)
  disc(bird,rose,-.313,.443,.095,.043,.073)
  disc(bird,gold,-.238,.562,.1,.137,.128)
  disc(bird,ink,-.276,.578,.112,.032)
  disc(bird,cream,-.28,.589,.117,.011)
  disc(bird,gold,.036,.279,.11,.173,.108).rotation.z=.29
  disc(bird,rose,.038,.293,.116,.126,.061).rotation.z=.29
  star(bird,.021,.294,.121,.067)
  paper(bird)
  const glimmer=halo(bird,gold,.9,.02,.29,.16)
  return (age,mask)=>{
    bird.visible=Boolean(mask&8)
    if(!bird.visible)return
    const rise=ease(age/.93),turn=sin(age*1.7)
    bird.position.set(-.95*rise,1.2+.77*rise+.08*turn,.09)
    bird.scale.setScalar(.93*rise)
    bird.rotation.set(-.19,.39*turn+2*PI*rise,.065*sin(3*age))
    glimmer.material.opacity=.19+.71*(.5+.5*turn)**5
  }
}

function prism(p){
  pedestal(p)
  const jewel=group(p,0,1.14)
  const corners=[V(-.43,-.34),V(.43,-.34),V(0,.46)]
  for(let i=0;i<3;i++){
    const a=corners[i],b=corners[(i+1)%3]
    for(const d of [-1,1]){
      const tip=V(0,-.05,.34*d)
      tri(jewel,spectrum[2*i+(d>0?1:0)],...a,...b,...tip)
      rod(jewel,cream,a,tip,.012)
    }
    rod(jewel,gold,a,b,.024)
  }
  paper(jewel)
  const fan=group(p,0,1.12)
  for(let i=0;i<6;i++){
    const y=.21+i*.24
    tri(fan,spectrum[i],0,0,0,-2.8,y,-.18,-2.8,y+.19,-.18)
    star(fan,-2.8,y+.09,-.18,.067,spectrum[i])
  }
  const rays=paper(fan)
  rays.transparent=true
  rays.depthWrite=false
  const glow=halo(p,cream,1.65,0,1.12,.23)
  const vane=rainbowVane(p)
  return (t,on,age,progress,mask)=>{
    jewel.rotation.y=.42+progress*PI*1.84+.15*sin(t)
    jewel.rotation.z=.09*sin(2*t)
    fan.visible=progress>.05
    fan.scale.setScalar(progress)
    fan.rotation.z=.14*sin(t*.81)
    rays.opacity=progress*(.63+.11*sin(3*t))
    glow.material.opacity=.23+.47*progress
    vane(age,mask)
  }
}

function moths(p){
  const cactus=group(p)
  rod(cactus,0xad493c,V(),V(0,.41),.23,.35)
  rod(cactus,gold,V(0,.36),V(0,.44),.37)
  for(let i=-1;i<=1;i++){
    const y=i===0?.96:.74
    blob(cactus,i===0?0x31827b:0x58b88a,i*.24,y-.22,0,.17,.325,.106).rotation.z=-i*.56
    for(let j=0;j<7;j++){
      const a=j*2*PI/7
      blob(cactus,j%2?gold:red,i*.34+.068*cos(a),y+.06+.068*sin(a),.08,.063,.062,.068)
    }
    blob(cactus,cream,i*.34,y+.06,.145,.05,.05,.034)
  }
  paper(cactus)
  const flock=[0x8eead6,0xffbd56,0xff83ac].map((c,i)=>{
    const body=group(p)
    const wings=[-1,1].map(d=>{
      const wing=group(body)
      for(const [x,y,w,h] of [[.205,.106,.245,.135],[.132,-.099,.15,.131]]){
        for(const [r,z,color] of [[1,0,ink],[.86,.004,c],[.55,.008,i===1?red:blue]]){
          disc(wing,color,d*x,y,z,w*r,h*r).rotation.z=d*.53
        }
        disc(wing,ink,d*x,y,.012,.058)
        disc(wing,cream,d*x,y,.016,.03)
      }
      for(let j=0;j<4;j++)disc(wing,cream,d*(.24+j*.043),.25-j*.031,.019,.014)
      rod(wing,cream,V(0,.1),V(.068*d,.23),.009,.004)
      blob(wing,ink,0,0,.01,.029,.168,.025)
      paper(wing)
      return wing
    })
    return {body,wings}
  })
  return (t,on,age)=>{
    flock.forEach(({body,wings},i)=>{
      const lift=on?ease((age-i*.17)/.93):0
      const a=age*1.41+i*PI*2/3
      body.position.set((i-1)*.43+lift*(.34+.77*sin(a)),
        1.22+.17*(i%2)+lift*(.64+.35*cos(a*1.54)),.1+lift*(.48+.55*cos(a)))
      body.scale.setScalar((i===1?.84:.6)+lift*.24)
      body.rotation.set(-.27,.36*sin(a),.38*sin(2*a)+.1*cos(t))
      const flap=.5+(.23+.47*lift)*sin(t*(5+7*lift)+i)
      wings[0].rotation.y=flap
      wings[1].rotation.y=-flap
    })
  }
}

function frame(p,w){
  const rim=group(p)
  for(const d of [-1,1]){
    box(rim,0x773c45,d*w/2,-.58,-.05,.1,2.07,.12)
    box(rim,gold,0,d*.48,.024,w+.17,.066,.09)
    box(rim,red,d*w/2,-.58,.05,.045,.19,.045)
    blob(rim,gold,d*w/2,.51,0,.077,.094,.076)
  }
  for(let i=-3;i<=3;i++){
    const x=i*w/7
    tri(rim,i%2?red:blue,x-.065,.46,.035,x+.065,.46,.035,x,.35,.035)
  }
  paper(rim)
}

function shadowKite(stage){
  const kite=group(stage)
  const corners=[V(0,.132),V(.163,0),V(0,-.183),V(-.163,0)]
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4]
    tri(kite,i%2?ink:0x56315a,...a,...b,0,0,0)
  }
  star(kite,0,0,.004,.055)
  paper(kite)
  const tail=group(kite,0,-.18)
  curl(tail,ink,.009,V(),V(-.055,-.089),V(-.171,-.118),V(-.24,-.209))
  for(const [x,y] of [[-.05,-.082],[-.174,-.12],[-.24,-.209]]){
    for(const k of [-1,1])tri(tail,ink,x,y,.002,x+k*.052,y-k*.006,.002,x+k*.03,y+k*.046,.002)
  }
  paper(tail)
  // Trail to the right, away from the rabbit's ears.
  tail.scale.set(-.84,.93,1)
  return (u,lift)=>{
    kite.visible=lift>0
    if(!kite.visible)return
    kite.position.set(.226+.212*sin(u-.036)+.16*(1-lift),-.12+lift*.31+.027*cos(u*2),.02)
    kite.rotation.z=.1+.12*sin(2.05*u)
    kite.scale.setScalar(lift)
    tail.rotation.z=.28*sin(3.2*u)
  }
}

function theatre(p){
  const stage=group(p,0,1.565,-.29)
  frame(stage,1.68)
  const screen=group(stage)
  box(screen,cream,0,0,-.036,1.67,.94,.045)
  disc(screen,gold,-.53,.21,0,.118)
  disc(screen,cream,-.49,.241,.005,.109)
  for(let i=0;i<9;i++)star(screen,-.31+i*.126,.245+.046*sin(i*4),0,.035,gold)
  for(const d of [-1,1]){
    tri(screen,0x9c5a53,d*.82,-.46,0,d*.82,-.08,0,d*.38,-.46,0)
    tri(screen,ink,d*.82,-.46,.005,d*.82,-.22,.005,d*.12,-.46,.005)
  }
  box(screen,ink,0,-.406,.008,1.65,.12,.012)
  const backlight=paper(screen)
  const rabbit=group(stage,0,-.34,.028)
  disc(rabbit,ink,-.03,.118,0,.161,.112)
  disc(rabbit,ink,.111,.218,0,.1,.087)
  disc(rabbit,cream,.144,.231,.005,.014)
  disc(rabbit,ink,-.189,.145,0,.049)
  for(const d of [-1,1]){
    disc(rabbit,ink,.066+d*.051,.361,0,.034,.135).rotation.z=.32-d*.23
    disc(rabbit,ink,d*.101,.034,0,.083,.035)
  }
  paper(rabbit)
  const kite=shadowKite(stage)
  return (t,on,age,progress,mask)=>{
    backlight.color.setScalar(.49+.51*progress)
    rabbit.visible=progress>.05
    const u=on?age*1.58:0
    const hop=Math.abs(sin(u*2))
    const chase=mask&2?ease(age/.72):0,size=progress*(1-.11*chase)
    rabbit.position.set((.46-.174*chase)*sin(u)-.21*chase,-.345+(.197-.065*chase)*hop,.028)
    rabbit.scale.set((cos(u)<0?-1:1)*size,size*(.83+.17*hop),1)
    rabbit.rotation.z=.1*sin(4*u)
    kite(u,chase)
  }
}

function sweetRoll(sill){
  const tray=group(sill,.135,-.435,.151)
  blob(tray,0x155876,0,0,0,.404,.052,.291)
  blob(tray,cream,0,.026,0,.389,.036,.279)
  blob(tray,0xe78136,0,.12,0,.319,.145,.242)
  blob(tray,0xff99a0,0,.147,0,.308,.166,.236)
  // Follow the dome with the diagonal cuts in the pink sugar.
  for(const k of [-1,1])for(const a of [-.54,0,.54]){
    const points=[]
    for(let i=-4;i<=4;i++){
      const angle=i*.336,r=Math.sqrt(1-a*a),b=r*sin(angle)
      points.push(V(.221*(a+k*b),.147+.17*r*cos(angle),.17*(b-k*a)))
    }
    curl(tray,0xad483c,.014,...points)
  }
  paper(tray)
  const steam=group(tray,0,.319)
  for(const k of [-1,1]){
    const x=k*.092
    curl(steam,cream,.01,V(x,0),V(x+.035,.065),V(x-.022,.151),V(x+.021,.232+k*.029))
  }
  const vapor=paper(steam)
  vapor.transparent=true
  vapor.depthWrite=false
  return (age,mask)=>{
    tray.visible=Boolean(mask&4)
    if(!tray.visible)return
    const reveal=ease(age/.62)
    tray.scale.setScalar(reveal+.107*sin(PI*reveal))
    tray.rotation.x=.18*reveal
    steam.position.y=.315+.037*(1+sin(3.3*age))
    steam.rotation.z=.19*cos(2.6*age)
    vapor.opacity=.58+.26*cos(3.3*age)
  }
}

function sunrise(p){
  const sill=group(p,0,1.565)
  frame(sill,1.18)
  const valley=group(sill)
  box(valley,0xff9563,0,0,-.04,1.17,.93,.04)
  disc(valley,gold,0,.019,-.014,.301)
  disc(valley,cream,0,.019,-.008,.21)
  for(const d of [-1,1]){
    tri(valley,0xa95168,d*.575,-.31,0,d*.37,.22,0,-d*.2,-.31,0)
    tri(valley,0x57437a,d*.575,-.36,.005,d*.575,.11,.005,-d*.06,-.36,.005)
    tri(valley,0x28415c,d*.575,-.44,.01,d*.575,-.12,.01,-d*.02,-.44,.01)
  }
  box(valley,blue,0,-.348,.019,1.12,.21,.01)
  for(let i=0;i<4;i++)box(valley,cream,.025*sin(3*i),-.27-.041*i,.03,.22-.045*i,.016,.01)
  const sky=paper(valley)
  const doors=[-1,1].map(d=>{
    const hinge=group(sill,d*.582,0,.075)
    for(let j=0;j<3;j++)box(hinge,j%2?0x23677e:0x268491,-d*(.094+j*.194),0,0,.193,.93,.053)
    for(const y of [-.338,.338])box(hinge,ink,-d*.293,y,.026,.56,.062,.032)
    for(const z of [-.031,.031])star(hinge,-d*.287,0,z,.208,gold)
    blob(hinge,gold,-d*.51,0,.054,.051,.05,.044)
    paper(hinge)
    return hinge
  })
  const glow=halo(sill,gold,2.02,0,.075,.13,0)
  const concha=sweetRoll(sill)
  return (t,on,age,progress,mask)=>{
    doors[0].rotation.y=-2.77*progress
    doors[1].rotation.y=2.77*progress
    sky.color.setScalar(.48+.52*progress)
    glow.material.opacity=progress*(.33+.079*sin(2*t))
    concha(age,mask)
  }
}

export function nightLife(parent,area,spots){
  const bridge=area==='bridge'
  const makers=bridge?[glass,boat,prism]:[moths,theatre,sunrise]
  const effects=makers.map((make,i)=>{
    const spot=spots[i]
    const animate=make(group(parent,spot.x,spot.y,spot.z-.43),spot)
    const bit=1<<((bridge?6:9)+i)
    let start
    return (s,active,mask)=>{
      const on=Boolean(s.found&bit)
      if(!on)start=undefined
      else if(start===undefined||start>s.t)start=s.t
      const progress=on?1:active===i?s.effort:0
      animate(s.t,on,on?s.t-start:0,progress,mask)
    }
  })
  return s=>{
    let active=-1,nearest=Infinity
    if(s.working)spots.forEach(({x,z},i)=>{
      const d=(x-s.x)**2+(z-s.z)**2
      if(d<nearest){nearest=d;active=i}
    })
    const mask=echoes(s)
    for(const effect of effects)effect(s,active,mask)
  }
}
