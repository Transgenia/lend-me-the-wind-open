import * as T from 'three'
import {V,group,shape,box,rod,halo,lit,blob,tri,bake} from './art.js'

const {sin,cos,PI,exp}=Math
const {clamp,smoothstep,damp}=T.MathUtils
const gold=0xffbb42,cream=0xffedbd,teal=0x138888,ink=0x392338,wood=0x86432c,rose=0xe52459
const pitch=Math.atan(.38)
const ring=(p,col,r,w,...xyz)=>shape(p,new T.TorusGeometry(r,w,6,32),col,...xyz)
const wire=(p,col,r,points)=>shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),16,r,6),col)

// The courtyard, Tejados and the windows share this exact coat and rig.
// Each scene owns the ground slope and the animation of its own instance.
export function tabbyRig(root,tilt=0,separateCollar=false){
  const cat=group(root),pose=group(cat),body=group(pose),head=group(pose),eyes=new T.Group()
  const fur=0xeb8732,stripe=0x983d23
  cat.rotation.x=tilt
  blob(body,fur,0,0,0,.168,.157,.262)
  blob(body,cream,0,-.04,.13,.13,.119,.133)
  for(let i=-1;i<=1;i++)blob(body,stripe,0,.052,i*.089-.032,.157,.114,.031)
  const collar=separateCollar?new T.Group():body
  blob(collar,teal,0,.06,.19,.165,.046,.133)
  blob(collar,gold,0,.011,.308,.038,.038,.034)
  blob(head,fur,0,0,0,.2,.172,.165)
  blob(head,cream,0,-.059,.061,.161,.104,.109)
  for(const k of [-1,1]){
    blob(head,cream,k*.046,-.057,.143,.067,.045,.041)
    blob(head,stripe,k*.052,.127,.09,.018,.051,.022).rotation.z=k*-.29
    blob(eyes,ink,k*.085,0,.149,.029,.041,.019)
    blob(eyes,cream,k*.085-.007,.015,.167,.009,.01,.006)
    for(let i=-1;i<=1;i++)rod(head,cream,V(k*.085,-.056,.167),V(k*.231,-.052+i*.04,.17),.004,.002,4)
  }
  blob(head,ink,0,-.036,.181,.024,.015,.014)
  eyes.position.y=.004
  bake(eyes)
  bake(head)
  head.add(eyes)
  const ears=[-1,1].map(k=>{
    const ear=group(head,k*.115,.085,0)
    rod(ear,fur,V(),V(k*.045,.161,-.012),.089,.008,4)
    tri(ear,0xff9b90,-k*.038,.037,.052,k*.038,.123,.018,k*.058,.021,.043)
    bake(ear)
    return ear
  })
  bake(body)
  if(separateCollar){bake(collar);body.add(collar)}
  const paws=[]
  for(const k of [-1,1])for(const j of [-1,1]){
    const paw=group(pose,k*.097,0,j*.141)
    blob(paw,fur,0,.101,-.012,.056,.105,.056)
    blob(paw,cream,0,.041,.023,.063,.042,.073)
    bake(paw)
    paws.push({paw,k,j})
  }
  const tail=group(body,0,.002,-.2)
  wire(tail,fur,.043,[V(),V(0,.07,-.131),V(.032,.245,-.164),V(.12,.36,-.145),V(.175,.322,-.102)])
  blob(tail,cream,.17,.334,-.112,.055,.051,.053)
  blob(tail,stripe,.032,.242,-.164,.05,.025,.051)
  bake(tail)
  return {cat,pose,body,head,eyes,ears,paws,tail,collar}
}

function tabby(root,spots){
  const mat=group(root)
  mat.rotation.x=pitch
  blob(mat,teal,0,.027,0,.46,.045,.36)
  blob(mat,gold,0,.039,0,.42,.046,.324)
  blob(mat,0x20676b,0,.05,0,.393,.042,.303)
  bake(mat)
  const {cat,pose,body,head,eyes,ears,paws,tail}=tabbyRig(root,pitch)
  const obstacles=spots.slice(1).map(p=>[p.x-root.position.x,p.z-spots[0].z])
  const slope=cos(pitch)
  let yaw=.57,step=0,speed=0,rest=0,settle=0
  return (s,a,_,dt)=>{
    const rise=smoothstep(a,0,.86),stretch=sin(PI*smoothstep(a,.14,1.25))
    if(a<=0){
      cat.position.set(0,.08,0)
      yaw=.57
      step=speed=rest=settle=0
    }
    const dx=s.x-root.position.x-cat.position.x,dz=(s.z-root.position.z-cat.position.z)/slope
    const distance=Math.hypot(dx,dz),look=Math.atan2(dx,dz)
    const near=1-smoothstep(distance,.72,1.97)
    const retreat=a>1.21?clamp((.56-distance)*4,0,1):0
    if(a>1.21){
      // Follow in the plane of the tiles. Turn first, trot to catch up and settle beside Lía.
      let heading=look
      for(const [x,z] of obstacles){
        const u=x-cat.position.x,v=(z-cat.position.z)/slope
        const forward=u*sin(look)+v*cos(look),side=u*cos(look)-v*sin(look)
        if(forward>0&&forward<distance&&Math.abs(side)<.52){
          heading-=Math.sign(side||1)*1.26*(1-smoothstep(Math.abs(side),.14,.52))*(1-smoothstep(forward,.39,.97))
        }
      }
      const turn=heading-yaw
      yaw+=Math.atan2(sin(turn),cos(turn))*(1-exp(-8*dt))
      const pace=clamp((distance-.76)*3.35,0,3.04)*smoothstep(cos(turn),.09,.92)
      speed=damp(speed,pace,pace>speed?5:12,dt)
      const nextX=cat.position.x+(sin(yaw)*speed-sin(look)*retreat)*dt
      const nextZ=cat.position.z+(cos(yaw)*speed-cos(look)*retreat)*dt*slope
      cat.position.x=clamp(root.position.x+nextX,-4.1,4.1)-root.position.x
      cat.position.z=clamp(root.position.z+nextZ,-2.25,2.31)-root.position.z
      step+=(speed-retreat)*dt*9
      rest=speed+retreat<.09?rest+dt:0
      settle=damp(settle,rest>.82?1:0,rest>.82?4:10,dt)
    }
    const bed=1-smoothstep(Math.hypot(cat.position.x,cat.position.z),.09,.46)
    cat.position.y=.037+.051*bed-.38*cat.position.z
    pose.rotation.y=yaw
    const gait=Math.min(1,(speed+retreat)*1.7),bob=.019*Math.abs(sin(step))*gait
    const gaze=clamp(Math.atan2(sin(look-yaw),cos(look-yaw)),-.65,.65)
    const blink=smoothstep(cos(1.7*s.t+.41*sin(s.t)),.99,.999)
    body.position.y=.143+.077*rise+bob+.009*sin(3*s.t)-.035*settle
    body.rotation.x=stretch*.389-.36*settle
    body.scale.set(1.13-.13*rise,.84+.16*rise,1+.13*stretch)
    head.position.set(0,.164+.172*rise-.133*stretch+bob,.21+.073*stretch)
    head.rotation.set(.19-.32*rise-.23*rise*near+.22*stretch,gaze*(.3+.7*rise)+.095*sin(s.t*1.8),.31*(1-rise)+.044*sin(s.t*2)+.18*settle*sin(s.t*1.19))
    eyes.scale.y=.095+.905*(rise+.19*(1-rise)*near)*(1-blink)
    for(let i=0;i<ears.length;i++){
      const twitch=smoothstep(cos(2.17*s.t+i*1.23),.91,1)
      ears[i].rotation.z=(i?1:-1)*(-.43*(1-rise)+.42*twitch*(.3+.7*near))
    }
    tail.rotation.set(.12*sin(s.t*3),-1.12*(1-rise)+.51*settle*sin(s.t*1.92),-1.13*(1-rise)+.46*sin(3.4*s.t)*rise-.49*settle)
    for(const {paw,k,j} of paws){
      const stride=k*j*sin(step)*gait
      paw.position.y=.07*Math.max(0,stride)
      paw.position.z=j*.14+.077*k*j*cos(step)*gait+(j>0?.138*stretch:0)
      paw.scale.y=.57+.43*rise-.33*stretch*j-(j<0?.4*settle:0)
    }
  }
}

function papalote(root){
  const spool=group(root)
  spool.rotation.x=pitch
  rod(spool,wood,V(-.21,.12,0),V(.21,.12,0),.03)
  rod(spool,cream,V(-.105,.12,0),V(.105,.12,0),.085)
  for(const k of [-1,1])rod(spool,teal,V(k*.105,.12,0),V(k*.14,.12,0),.122)
  bake(spool)
  const kite=group(root),bamboo=0x935326
  const paper=[V(0,.47,0),V(.436,.082,0),V(0,-.569,0),V(-.436,.082,0)]
  const middle=V(0,.08,.086)
  for(let i=0;i<4;i++){
    const a=paper[i],b=paper[(i+1)%4],c=a.clone().lerp(b,.5)
    tri(kite,[rose,gold,teal,0xff6c2d][i],...a,...b,...middle)
    tri(kite,cream,...a.clone().lerp(c,.4),...b.clone().lerp(c,.4),...c.clone().lerp(middle,.34).add(V(0,0,.005)))
    rod(kite,bamboo,a,b,.009)
    rod(kite,gold,a,middle,.007)
  }
  blob(kite,cream,0,.079,.093,.08,.08,.014)
  blob(kite,rose,0,.079,.105,.04,.04,.013)
  bake(kite)
  const stream=[]
  let tip=kite
  for(let j=0;j<6;j++){
    tip=group(tip,0,j?-.169:-.569,0)
    rod(tip,cream,V(),V(0,-.17,0),.008)
    for(const k of [-1,1])tri(tip,[rose,gold,teal][j%3],0,-.088,0,k*.094,-.047,-.032,k*.095,-.135,.019)
    bake(tip)
    stream.push(tip)
  }
  const start=V(0,.17,.066),dir=V(),up=V(0,1,0)
  const line=rod(root,cream,V(),up,.008)
  let lift=0
  return ({t},a,effort,dt)=>{
    lift=damp(lift,a>=0?1:effort,9,dt)
    kite.position.set(.16+lift*(.58+.74*sin(1.23*t)),.627+lift*(1.65+.24*sin(2*t)),-.144-lift*.73)
    kite.rotation.set(-.24+.133*sin(1.6*t),-.19+.284*cos(1.3*t),-.21+.25*sin(1.84*t))
    dir.copy(middle).applyEuler(kite.rotation).add(kite.position).sub(start)
    line.position.copy(start).addScaledVector(dir,.5)
    line.scale.y=dir.length()
    line.quaternion.setFromUnitVectors(up,dir.normalize())
    stream.forEach((part,i)=>{
      part.rotation.z=(i===0?1.88*(1-lift)+.31:.025)+.235*sin(4.5*t-i*.84)
      part.rotation.x=i===0?-.51+.46*lift:.114*cos(3*t-i*.72)
    })
  }
}

function gallo(root){
  const base=group(root),bird=group(root,0,1.17,0)
  rod(base,ink,V(0,-.13,0),V(0,1.2,0),.052,.026)
  rod(base,0x87422a,V(0,-.11,0),V(0,.16,0),.231,.126)
  for(const y of [.15,.24,.76,1.064])blob(base,gold,0,y,0,.088,.056,.088)
  for(const k of [-1,1]){
    rod(base,teal,V(),V(k*.334,.823,0),.014)
    rod(base,gold,V(0,.82,0),V(k*.422,.82,0),.016)
    rod(base,gold,V(0,.82,0),V(0,.82,k*.422),.016)
    blob(base,teal,k*.422,.82,0,.038,.056,.038)
  }
  bake(base)
  rod(bird,gold,V(-.579,0,0),V(.572,0,0),.024)
  tri(bird,gold,-.684,0,0,-.458,.123,0,-.458,-.123,0)
  for(const k of [-1,1]){
    tri(bird,teal,.381,0,0,.575,k*.118,0,.702,k*.118,0)
    rod(bird,gold,V(k*.072,0,0),V(k*.072,.235,0),.02)
  }
  for(let i=0;i<3;i++){
    const x=.44+i*.049,h=.585-i*.083
    wire(bird,[teal,gold,rose][i],.038,[V(.088,.245,0),V(.261,h-.08,0),V(x,h,-.003),V(x+.053,h-.127,0)])
  }
  blob(bird,teal,0,.27,0,.226,.193,.125)
  blob(bird,0xe47a27,-.142,.376,0,.127,.208,.111).rotation.z=.388
  blob(bird,gold,-.218,.534,0,.123,.131,.101)
  tri(bird,0xf5811b,-.434,.506,0,-.31,.575,0,-.304,.495,0)
  for(let j=0;j<3;j++)blob(bird,rose,-.292+j*.075,.646,0,.051,.081+.024*sin(j*2),.038)
  blob(bird,rose,-.299,.436,0,.04,.071,.042)
  for(const k of [-1,1]){
    blob(bird,ink,-.254,.549,k*.096,.021,.022,.017)
    blob(bird,gold,.049,.276,k*.111,.154,.099,.027).rotation.z=.29
    blob(bird,rose,.052,.285,k*.133,.113,.046,.016).rotation.z=.29
  }
  bake(bird)
  return ({t},a,effort)=>{
    bird.rotation.y=.19+.13*sin(2*t)+2*PI*(a>=0?1:effort)+(a>=0?1.32*a+2.48*(1-exp(-3*a)):0)
  }
}

function campana(root){
  const frame=group(root),bell=group(root,0,1.29,0)
  for(const side of [-1,1]){
    const x=side*.37
    rod(frame,wood,V(x,0,0),V(x,1.35,0),.055)
    for(const y of [.13,.92,1.24])rod(frame,gold,V(x,y,0),V(x,y+.045,0),.068)
    box(frame,teal,x,.052,0,.19,.104,.352)
    box(frame,teal,x*.84,1.214,0,.071,.354,.071).rotation.z=-side*.714
    blob(frame,gold,x,1.431,0,.066,.071,.066)
  }
  box(frame,wood,0,1.343,0,1,.104,.136)
  box(frame,rose,0,1.39,0,1.036,.038,.152)
  for(let j=-2;j<=2;j++)box(frame,cream,j*.139,1.34,.073,.049,.049,.01).rotation.z=PI/4
  bake(frame)
  const profile=[[.265,-.413],[.272,-.376],[.233,-.35],[.198,-.284],[.169,-.14],[.138,-.093],[.067,-.067],[.046,0]]
  shape(bell,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),24),gold)
  rod(bell,0x743522,V(0,-.411,0),V(0,-.404,0),.263)
  for(const [y,r] of [[-.391,.27],[-.333,.22],[-.148,.172]])ring(bell,cream,r,.013,0,y,0).rotation.x=PI/2
  for(let i=0;i<12;i++){
    const a=i*PI/6
    blob(bell,i%2?teal:rose,sin(a)*.188,-.245,cos(a)*.188,.025,.043,.025)
  }
  bake(bell)
  const clapper=group(bell,0,-.373,0)
  rod(clapper,wood,V(),V(0,-.336,0),.013)
  blob(clapper,0xca6222,0,-.069,0,.064,.076,.064)
  ring(clapper,rose,.065,.017,0,-.379,0)
  bake(clapper)
  const echoes=Array.from({length:3},()=>{
    const ripple=ring(root,lit(cream),.374,.008,0,.94,0)
    ripple.material.transparent=true
    ripple.material.depthWrite=false
    ripple.rotation.x=PI/2
    return ripple
  })
  return ({t},a)=>{
    const swing=a>=0?sin(a*10)*exp(-1.42*a):0
    bell.rotation.z=.037*sin(t*1.9)+.87*swing
    clapper.rotation.z=-1.36*swing-.063*sin(t*1.9)
    echoes.forEach((r,i)=>{
      const phase=(a-i*.265)/.82
      r.visible=phase>=0&&phase<=1
      if(r.visible){
        r.scale.setScalar(.69+1.61*phase)
        r.material.opacity=.88*(1-phase)
      }
    })
  }
}

function concha(root){
  const counter=group(root)
  for(const k of [-1,1])for(const j of [-1,1]){
    box(counter,teal,k*.424,.27,j*.24,.074,.54,.08)
    box(counter,gold,k*.424,.099,j*.24,.082,.044,.089)
  }
  box(counter,teal,0,.435,0,.923,.144,.554)
  for(let j=-3;j<=3;j++)box(counter,j%2?gold:cream,j*.116,.441,.278,.062,.062,.012).rotation.z=PI/4
  for(let i=-1;i<=1;i++)box(counter,i?0xc87944:0xdb9355,0,.548,i*.236,1.052,.086,.232)
  blob(counter,cream,-.041,.59,.04,.384,.011,.282)
  for(let j=0;j<22;j++)blob(counter,cream,.414*sin(j*4),.596,.301*cos(j*2.174),.014,.009,.013)
  bake(counter)
  const dough=group(root,0,.606,.044)
  const bun=blob(dough,cream,0,.079,0,.286,.176,.254)
  bun.material=bun.material.clone()
  const crust=group(dough,0,.079,0)
  // Cut curved seams into the pink sugar shell, leaving the baked dough visible between them.
  const strips=[]
  for(let j=-3;j<=3;j++){
    const point=(u,v)=>{
      const a=u*.41+.267*cos(v),r=cos(a)
      return [.299*sin(a),.192*r*cos(v),.268*r*sin(v)]
    }
    for(let k=0;k<20;k++){
      const v=-1.55+k*.155,v2=v+.155
      const A=point(j-.423,v),B=point(j+.423,v),C=point(j+.423,v2),D=point(j-.423,v2)
      strips.push(...A,...D,...B,...D,...C,...B)
    }
  }
  const shell=new T.BufferGeometry()
  shell.setAttribute('position',new T.Float32BufferAttribute(strips,3))
  shell.computeVertexNormals()
  shape(crust,shell,0xff99a0)
  const pin=group(root,0,.798,.022)
  rod(pin,wood,V(-.466,0,0),V(.466,0,0),.027)
  rod(pin,0xd48e49,V(-.311,0,0),V(.311,0,0),.069)
  for(const k of [-1,1])rod(pin,rose,V(.307*k,0,0),V(.336*k,0,0),.073)
  box(pin,cream,0,.068,0,.567,.005,.014)
  bake(pin)
  const raw=new T.Color(cream),brown=new T.Color(0xe78136)
  const dust=flourDust(root)
  return ({t},a,effort)=>{
    const done=smoothstep(a,0,.58)
    const press=effort>0?sin(PI*effort*3)**2:0
    dough.scale.set(.84+.16*done+.133*press,.72+.28*done-.23*press+.15*sin(done*PI),.93+.07*done)
    bun.material.color.copy(raw).lerp(brown,done)
    crust.visible=done>0
    crust.scale.setScalar(.88+.12*done)
    pin.position.set(0,.676+.181*press+.36*sin(PI*done),-.25+.439*press)
    pin.rotation.x=7*press
    pin.rotation.z=.04*sin(t*2)*press
    dust(t,press)
  }
}

function horno(root){
  // Match the mouth of the fixed brick hearth in the Blender bakery.
  root.position.set(3.10,-.024,-3.54)
  root.scale.set(1.56,1.5,1.5)
  const door=group(root,-.376,.442,.379)
  const arch=new T.Shape()
  arch.moveTo(-.378,0)
  arch.lineTo(-.378,.342)
  arch.absarc(0,.342,.378,PI,0,true)
  arch.lineTo(.378,0)
  arch.closePath()
  const iron=new T.ExtrudeGeometry(arch,{depth:.038,bevelEnabled:false})
  shape(door,iron,0x243742,.378,0,0)
  box(door,teal,.378,.232,.056,.682,.081,.042)
  for(const x of [.074,.663])blob(door,gold,x,.233,.081,.032,.031,.036)
  ring(door,gold,.073,.016,.579,.18,.117)
  for(let j=-2;j<=2;j++){
    const petal=blob(door,gold,.378+.113*sin(j*.68),.399+.119*cos(j*.68),.047,.027,.069,.016)
    petal.rotation.z=-j*.68
  }
  bake(door)
  shape(root,iron,lit(0xd53c14),0,.442,.302)
  const embers=halo(root,0xff7115,1.97,0,.746,.51,.19)
  const flames=[-2,-1,0,1,2].map(j=>{
    const flame=group(root,j*.118,.479,.357)
    blob(flame,lit(j%2?0xffce39:0xff9232),0,.219,0,.112,.218,.023)
    return flame
  })
  const tray=group(root)
  box(tray,ink,0,.471,0,.669,.038,.359)
  for(let i=-1;i<=1;i++){
    blob(tray,0xe98a31,i*.199,.554,0,.096,.089,.158)
    for(const z of [-.072,0,.072])blob(tray,cream,i*.199,.638-z*z*4,z,.061,.014,.016).rotation.y=-.324
  }
  bake(tray)
  const puffs=Array.from({length:5},()=>{
    const smoke=lit(cream)
    smoke.transparent=true
    smoke.depthWrite=false
    return blob(root,smoke,0,0,0)
  })
  let opening=0
  return ({t},a,effort,dt)=>{
    opening=damp(opening,a>=0?1:effort,10,dt)
    door.rotation.y=-1.79*opening
    tray.visible=a>=0
    tray.position.z=.137+.526*smoothstep(a,-.04,.708)
    embers.material.opacity=.106+opening*(.491+.068*sin(t*11.52))
    flames.forEach((flame,j)=>{
      flame.scale.y=.78+.265*sin(j*4.83+t*10)+.146*cos(j*7+t*7)
      flame.rotation.z=.102*sin(t*6+j)
    })
    puffs.forEach((p,i)=>{
      const u=(i/puffs.length+t*.48)%1
      p.position.set(.25-.48*u+.138*sin(t*2-u*4)*u,2.13+.87*u,-.28)
      p.scale.setScalar(.084+.129*u)
      p.material.opacity=.213*sin(u*PI)
    })
  }
}

// The pots sit on stepped coping, so the roots stay fixed while the stems bend.
function roofFlowers(root){
  const pots=[[-3.263,2.837,-3.24],[2.125,2.997,-3.264],[3.87,2.249,-3.202]]
  for(const side of [-1,1])for(const index of [9,14]){
    const z=-2.78+index*.305
    pots.push([side*4.931,(2.6-z)*.38+.505,z+.055])
  }
  const petal=new T.IcosahedronGeometry(1,0)
  const bouquets=pots.map(([x,y,z],i)=>{
    const stems=group(root,x,y,z)
    for(let j=-1;j<=1;j++){
      const p=V(j*(i<3?.287:.143),.425-.115*Math.abs(j)+.031*sin(i*5+j),.057*cos(j*3))
      const start=V(i<3?p.x*.17:0,-.03,0)
      rod(stems,0x327151,start,p,.015,.01,5)
      for(const k of [-1,1]){
        const leaf=start.clone().lerp(p,.49)
        shape(stems,petal,k===1?0x489045:0x217066,leaf.x+.064*k,leaf.y,.028,.119,.047,.039).rotation.z=k*.58
      }
      const bloom=group(stems,...p)
      bloom.rotation.x=-.47
      const color=[0xf33469,0xff9521,cream][(i+j+1)%3]
      for(let k=0;k<5;k++){
        const a=2*k*PI/5+i
        shape(bloom,petal,color,.052*sin(a),.052*cos(a),0,.048,.069,.04).rotation.z=-a
      }
      shape(bloom,petal,gold,0,0,.033,.046,.046,.033)
    }
    bake(stems)
    return stems
  })
  return s=>{
    const breeze=.09+.1*s.wind+((s.found&4) ? .12 : 0)
    for(const stems of bouquets){
      const phase=s.t*2.07-stems.position.x*.7-stems.position.z*.33
      stems.rotation.z=breeze*(sin(phase)+.47*sin(phase*2.15)-.52)
      stems.rotation.x=.067*cos(phase*1.67)
    }
  }
}

function baker(root){
  // Keep the apron, toque and moustache of the baker in the street.
  const skin=0xb8643a,blue=0x156379,flour=0xffebc9
  const cook=group(root,-3.35,0,-4.085),apron=group(cook)
  rod(apron,blue,V(0,.31,0),V(0,1.057,0),.217,.172,14)
  blob(apron,blue,0,1.037,0,.215,.103,.157)
  box(apron,flour,0,.841,.157,.264,.439,.064)
  for(const side of [-1,1]){
    rod(apron,ink,V(side*.098,.055,0),V(side*.098,.328,0),.074,.088)
    blob(apron,wood,side*.098,.062,.03,.087,.064,.121)
    rod(apron,flour,V(side*.101,1.021,.171),V(side*.156,1.087,.06),.025)
    blob(apron,gold,side*.099,1.016,.188,.017,.017,.014)
  }
  rod(apron,skin,V(0,1.03,0),V(0,1.19,0),.095)
  bake(apron)
  const head=group(cook,0,1.286,.017)
  blob(head,skin,0,0,0,.184,.191,.179)
  blob(head,ink,0,.043,-.065,.197,.174,.139)
  for(const side of [-1,1]){
    blob(head,skin,side*.172,-.014,.021,.034,.043,.029)
    blob(head,ink,side*.052,-.066,.168,.068,.027,.026).rotation.z=-.22*side
    blob(head,ink,side*.073,.057,.157,.043,.012,.013).rotation.z=.16*side
    blob(head,flour,side*.109,.296,0,.139,.115,.147)
  }
  blob(head,flour,0,.342,.021,.153,.125,.155)
  blob(head,skin,0,-.029,.186,.038,.035,.037)
  rod(head,flour,V(0,.14,0),V(0,.275,0),.193,.206,14)
  rod(head,teal,V(0,.155,0),V(0,.175,0),.197,.199,14)
  bake(head)
  const eyes=group(head,0,.014,.167)
  for(const side of [-1,1])blob(eyes,ink,side*.069,0,0,.018,.025,.013)
  bake(eyes)
  // The brush starts above the back row of loaves, just beyond the edge of the tray.
  const brush=group(cook,.163,1.058,.058)
  rod(brush,blue,V(),V(.064,-.044,.146),.088,.073)
  rod(brush,skin,V(.064,-.044,.146),V(-.053,.061,.254),.062,.05)
  rod(brush,wood,V(-.053,.164,.212),V(-.053,.012,.326),.019)
  rod(brush,gold,V(-.053,.023,.314),V(-.053,-.002,.336),.042)
  rod(brush,cream,V(-.053,-.002,.336),V(-.053,-.046,.368),.04,.052)
  blob(brush,skin,-.053,.067,.267,.061,.06,.061)
  bake(brush)
  const wave=group(cook,-.172,1.052,.049)
  rod(wave,blue,V(),V(-.123,-.013,.114),.084,.071)
  rod(wave,skin,V(-.123,-.013,.114),V(-.233,-.033,.224),.062,.051)
  blob(wave,skin,-.233,-.033,.224,.071,.073,.063)
  blob(wave,skin,-.181,-.004,.247,.034,.044,.037)
  bake(wave)
  return (s,since)=>{
    const t=s.t,bell=since[0]===null?-1:t-since[0]
    const hello=smoothstep(bell,0,.33)*(1-smoothstep(bell,1.76,2.62))
    const check=1-smoothstep(cos(t*.86),-.78,.02)
    const look=Math.max(hello,check),stroke=t*4.46
    head.rotation.set(.33-.39*look+.055*sin(stroke),.19+look*clamp((s.x+3.35)*.22,-.42,.65)+.095*sin(t*1.8),.11*hello*cos(7*t))
    eyes.scale.y=1-.94*smoothstep(cos(1.78*t),.988,.999)
    brush.rotation.set(-.054+.058*cos(2*stroke)-.26*look,.25*sin(stroke)*(1-look)-.1,0)
    wave.rotation.z=.12+.044*sin(2*t)-hello*(1.31+.37*sin(t*12))
    wave.rotation.x=.26-.73*hello
  }
}

function flourDust(root){
  const count=44
  const geometry=new T.BufferGeometry()
  const dust=new T.BufferAttribute(new Float32Array(count*3),3)
  geometry.setAttribute('position',dust)
  const powder=new T.Points(geometry,new T.PointsMaterial({color:cream,size:.021,transparent:true,depthWrite:false}))
  powder.frustumCulled=false
  root.add(powder)
  return (t,puff)=>{
    powder.material.opacity=.37+.33*puff
    for(let i=0;i<count;i++){
      const u=(i*.618+t*(.35+.12*sin(i)))%1
      const phase=2.4*i+t*.84
      const h=sin(PI*u)*(.17+.39*(.5+.5*cos(i))+puff*.15)
      dust.setXYZ(i,.39*sin(i*4.19)+.28*(u-.5),.613+h,.212*cos(phase)+.12*u)
    }
    dust.needsUpdate=true
  }
}

export function dayLife(parent,area,spots){
  const roof=area==='tiles',base=roof?0:3
  const actions=(roof?[tabby,papalote,gallo]:[campana,concha,horno]).map((make,i)=>{
    const spot=spots[i],back=roof?.392:i===2?.622:.443
    return make(group(parent,spot.x,spot.y+(roof?.38*back:0),spot.z-back),spots)
  })
  const detail=group(parent)
  detail.visible=false
  const animateDetail=roof?roofFlowers(detail):baker(detail)
  const since=[null,null,null]
  let last=0,previous
  return s=>{
    const dt=clamp(s.t-last,0,.08)
    if(previous!==s||s.t<last)since.fill(null)
    previous=s
    last=s.t
    let nearest=-1,best=Infinity
    if(s.working)spots.forEach(({x,z},i)=>{
      const d=(x-s.x)**2+(z-s.z)**2
      if(d<best){nearest=i;best=d}
    })
    actions.forEach((animate,i)=>{
      const done=s.found&(1<<(base+i))
      if(done)since[i]??=s.t
      else since[i]=null
      animate(s,done?s.t-since[i]:-1,!done&&nearest===i?s.effort:0,dt)
    })
    // On the fallback floor the pots and the pastry counter are absent.
    if(!detail.visible)detail.visible=!!parent.getObjectByName(area)
    if(detail.visible)animateDetail(s,since)
  }
}
