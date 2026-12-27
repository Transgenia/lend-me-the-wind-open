import * as T from 'three'
import {V,group,box,blob,tri,bake,lit,halo,rod} from './art.js'
const {sin,cos,PI}=Math
const {smoothstep,clamp}=T.MathUtils

export function baker(parent,atStall=false){
  const apricot=0xb8643a, blue=0x156379, flour=0xffebc9
  const body=atStall?group(parent):group(parent,2.62,-.045*2.62*2.62,-.46)
  body.name='Tepic baker'
  body.rotation.set(0,-.35,-.135)
  for(const side of [-1,1]){
    rod(body,0x39304a,V(side*.086,.06,0),V(side*.086,.38,0),.055,.084)
    blob(body,0x341d28,side*.086,.052,.018,.076,.059,.115)
  }
  rod(body,blue,V(0,.28,0),V(0,.675,0),.185,.14,14)
  box(body,flour,0,.43,.147,.23,.34,.05)
  const head=group(body,0,.681,0)
  head.name='Baker nod'
  const face=group(head,0,-.681,0)
  blob(face,apricot,0,.80,0,.154,.177,.15)
  blob(face,0x462035,0,.844,-.047,.174,.165,.13)
  for(const side of [-1,1]){
    blob(face,0x3b2026,side*.055,.812,.138,.015,.021,.013)
    blob(face,0x452331,side*.039,.735,.145,.056,.021,.023)
    blob(face,flour,side*.08,1.055,0,.111,.105,.114)
  }
  blob(face,flour,0,1.09,.04,.14,.12,.12)
  blob(face,apricot,0,.769,.144,.029,.031,.025)
  rod(face,flour,V(0,.923,0),V(0,1.031,0),.159,.17,14)
  rod(body,blue,V(.14,.622,0),V(.178,.51,.189),.066)
  box(body,0x89411e,.165,.52,.253,.385,.03,.236)
  for(let i=0;i<3;i++)blob(body,0xe59c42,.049+i*.117,.565,.256,.052,.049,.083)
  if(atStall){
    head.removeFromParent();bake(head);bake(body);body.add(head)
    body.scale.setScalar(1.17)
  }
  const arm=group(body,-.129,.635,0)
  rod(arm,blue,V(),V(-.233,0,.063),.073,.055)
  blob(arm,apricot,-.267,0,.066,.05,.05,.05)
  if(atStall)bake(arm)
  const rag=group(arm,-.3,.017,.07)
  for(let i=0;i<5;i++){
    box(rag,i===3?blue:flour,-.09,-i*.051,0,.18,.054,.015)
  }
  if(atStall)bake(rag)
  return (s,amount)=>{
    if(atStall){
      body.rotation.set(s.nod*.25,s.face,-.027-s.nod*.47)
      head.rotation.set(s.nod,.088*sin(s.t*.83),.04*s.thanks)
      arm.rotation.z=.83-amount*(1.63+.36*sin(6.8*s.t))
      rag.rotation.z=-arm.rotation.z+.24+amount*.47*cos(6.8*s.t)
      return
    }
    arm.rotation.z=.83-amount*(1.64+.45*sin(5*s.t))
    rag.rotation.z=-arm.rotation.z+.22+amount*.48*cos(5*s.t)
    body.rotation.y=-.33+.12*sin(s.t)
  }
}

// Window centre, balcony floor, glass depth, façade yaw and shoulder height above the floor.
// Taller neighbours look over the flower boxes in the detailed street meshes.
const balconies=[
  [[-4.804,.581,-1.348,.113,.314],[4.85,.583,-1.349,-.137,.417],[-3.794,.581,-1.463,.113,.45]],
  [[-1.744,.97,-1.945,-.114,.314],[2.921,.788,-1.796,-.082,.417],[-2.417,.97,-2.022,-.114,.314]]
]

export function neighbour(parent,night,[x,y,z,yaw,shoulder],i){
  const window=group(parent,x,y,z)
  window.name='Tepic neighbour '+i
  window.rotation.y=yaw
  window.visible=!night
  const glow=halo(window,0xffae53,night?1.15:1.01,0,.39,.08,.18)
  const skin=[0xd48656,0xac5937,0xd89665][i],hair=[0x422035,0x301d26,0xefdfc3][i]
  const blouse=[0x0e9c9e,0xe53660,0x2860a4][i],trim=[0xf31f58,0xffbd3f,0x24c4ba][i]
  const sign=x<0?1:-1
  const body=group(window,.062*sign,0,.167)
  rod(body,blouse,V(0,.001,0),V(0,shoulder,0),.124,.092,10)
  blob(body,trim,0,shoulder,0,.137,.062,.104)
  blob(body,0xffda69,0,shoulder-.01,.104,.023,.023,.013)
  rod(body,blouse,V(-sign*.098,shoulder,0),V(-sign*.129,.308,.089),.051,.04,7)
  blob(body,skin,-sign*.128,.327,.136,.043,.034,.047)
  bake(body)
  const arm=group(body,sign*.105,shoulder,.015)
  rod(arm,blouse,V(),V(sign*.109,.012,.083),.047,.035,7)
  blob(arm,skin,sign*.133,.016,.106,.044,.039,.041)
  bake(arm)
  const head=group(body,0,shoulder+.132,.011)
  blob(head,skin,0,0,0,.127,.134,.114)
  blob(head,hair,0,.061,-.029,.142,.117,.112)
  for(const k of [-1,1]){
    blob(head,hair,.095*k,.084,.04,.052,.064,.051)
    blob(head,0xc84539,.073*k,-.029,.09,.025,.013,.009)
    blob(head,0xffc744,.124*k,-.029,.019,.015,.019,.015)
  }
  if(i===0){
    blob(head,hair,-.025,.165,-.052,.084,.072,.079)
    for(let j=0;j<5;j++)blob(head,trim,.102+.033*cos(j*1.26),.106+.033*sin(j*1.26),.089,.024,.023,.016)
    blob(head,0xffc549,.102,.106,.1,.02,.02,.015)
  }else if(i===1){
    blob(head,trim,0,.122,0,.159,.09,.142)
    blob(head,blouse,0,.099,.11,.148,.019,.076)
  }else{
    for(let j=-2;j<=2;j++)blob(head,hair,j*.047,.112-.009*j*j,.067,.051,.061,.047)
  }
  blob(head,0x76302b,0,-.064,.098,.027,.012,.009)
  bake(head)
  const eyes=group(head,0,.007,.106)
  for(const k of [-1,1])blob(eyes,0x311e30,k*.048,0,0,.015,.021,.009)
  bake(eyes)
  const vine=group(window,-sign*.132,.301,.314)
  rod(vine,0x25543f,V(),V(0,-.018,.154),.014,.012,5)
  rod(vine,0x25543f,V(0,-.018,.154),V(0,-.32,.179),.012,.007,5)
  for(let j=0;j<6;j++){
    const side=j%2?1:-1
    blob(vine,j%2?0x228264:0x619139,.033*side,-.066-j*.045,.161+.004*j,.067,.034,.027).rotation.z=-side*.71
  }
  blob(vine,trim,0,-.32,.178,.042,.051,.045)
  bake(vine)

  // The port starts asleep. Each neighbour leans out as the light reaches their window.
  return (s,ring)=>{
    const light=s.sill?.lean??(night&&s.phase==='reveal'?smoothstep(s.age,.61+i*.54,1.49+i*.54):night?0:1)
    window.visible=light>0
    if(!window.visible)return
    const t=s.t+i*3.7
    const reply=night?s.age-.87-i*.54:ring-.16*i
    const greeting=s.sill?.wave??(smoothstep(reply,0,.42)*(1-smoothstep(reply,1.92,2.72)))
    const lean=light*(1-.37*smoothstep(sin(t*.81),.44,1)*(1-greeting))
    const across=clamp((s.x-x)*.24,-.6,.6)
    body.position.z=s.sill?.lit?.167:s.sill?.144+.029*lean:-.18+.347*light
    body.rotation.x=.04+.09*(1-lean)
    head.position.y=shoulder+.133*lean+.009*cos(t*2.15)
    head.rotation.set(.22+.22*(1-lean),across+.12*sin(.89*t),.08*sin(t*1.68)+sign*greeting*.11)
    eyes.scale.y=1-.93*smoothstep(cos(1.93*t+.36*sin(t)),.987,.999)
    arm.rotation.z=sign*(.09+.055*sin(t*2)+greeting*(1.01+.38*sin(10*t)))
    vine.rotation.z=(.08+.43*s.wind+.24*greeting)*sin(t*3.49)
    glow.material.opacity=light*(.16+.052*sin(2.23*t)+.19*greeting)+(s.sill?.lit?.24:0)
  }
}

// Hummingbirds and fireflies visit the same opening, waking when the street bell rings.
export function neighbours(parent,night){
  const residents=balconies[Number(night)].map((place,i)=>neighbour(parent,night,place,i))
  const creatures=Array.from({length:night?6:4},(_,i)=>{
    const body=group(parent)
    const green=i%2===0?0x187568:0x00687d
    const gold=0xffb54a
    if(night){
      blob(body,lit(0xffeb9e),0,0,0,.019,.019,.017)
      halo(body,0xffcc45,.23,0,0,0,.84)
    }else{
      blob(body,green,0,0,0,.085,.044,.047)
      blob(body,0xe94a4b,.04,-.013,.018,.035,.034,.034)
      blob(body,green,.063,.035,.011,.045,.044,.044)
      blob(body,0x122335,.08,.04,.052,.009,.009,.009)
      rod(body,0x3b2026,V(.091,.04,.014),V(.19,.022,.009),.009,.001,5)
      tri(body,0x154764,-.04,0,0,-.18,-.08,.02,-.18,-.04,.03)
      bake(body)
    }
    const wings=[-1,1].map(side=>{
      const wing=group(body)
      tri(wing,night?gold:0x68beb1,-.04,.01,0,-.12,.02,side*.159,.035,.012,.021*side)
      return wing
    })
    return (t,ring,x)=>{
      const per=t*(night?.53:.47)+i*1.7
      const scatter=Math.max(0,1-ring*.22)
      const broad=night?3.3:3.8
      const xx=broad*sin(per)+.2*cos(2*per)
      const flee=Math.max(0,.9-Math.abs(x-xx))
      const height=night?1.48:1.84
      body.position.set(xx,height+.52*sin(per*2+i)+.075*sin(6*t+i)+flee*.76+scatter*1.26-.028*xx*xx,.28+.27*sin(3*per))
      body.rotation.y=cos(per)<0?PI:0
      body.rotation.z=.26*cos(per*2)
      body.scale.setScalar(night?.39:1)
      for(let k=0;k<2;k++)wings[k].rotation.x=(k?1:-1)*sin(t*39+i*2)*1.18
    }
  })
  const cloth=group(parent,0,2.67,-.59),line=group(cloth)
  const colors=night?[0x1f7987,0xe99846,0x486fb2]:[0xc52760,0xffbe43,0x21989a]
  const pieces=[]
  function position(x){return V(x,.10+.029*x*x,.14*sin(.52*x))}
  for(let i=0;i<18;i++){
    const x=-4.7+i*.52,b=position(x),v=position(x+.52)
    rod(line,0x7d634c,b,v,.008,.008,5)
    const flag=group(cloth,...position(x+.26).toArray())
    flag.rotation.z=Math.atan2(v.y-b.y,.52)
    const c=colors[i%3]
    tri(flag,c,-.17,0,0,.17,0,0,-.067,-.101,0)
    tri(flag,c,-.17,0,0,-.067,-.101,0,-.18,-.258,.017)
    tri(flag,c,.17,0,0,.18,-.258,.017,.067,-.101,0)
    tri(flag,c,.17,0,0,.067,-.101,0,-.067,-.101,0)
    tri(flag,c,-.18,-.258,.017,-.067,-.18,.009,.18,-.258,.017)
    tri(flag,c,.18,-.258,.017,.067,-.18,.009,-.067,-.18,.009)
    tri(flag,c,-.18,-.258,.017,0,-.331,.03,.18,-.258,.017)
    bake(flag)
    pieces.push(flag)
  }
  bake(line)
  let last=null,then=0,heard=-30,number=0
  return s=>{
    if(last!==s||then>s.t){last=s;heard=-30;number=s.bells}
    if(number!==s.bells){number=s.bells;heard=s.t}
    then=s.t
    for(const resident of residents)resident(s,s.t-heard)
    for(const fly of creatures)fly(s.t,s.t-heard,s.x)
    for(const [i,f] of pieces.entries()){
      const gust=s.wind+.4*Math.max(0,1-(s.t-heard)*.32)
      f.rotation.x=-.19-.11*sin(i*.77+s.t*2)-gust*(.77+.42*sin(i*.71-5.5*s.t))
    }
  }
}
