// The crossing Nico asked for runs from the family steps to the lit pier.
// This set shares the lake, sky, paper boat, cat and house with the original ending.
import * as T from 'three'
import {group,box,blob,rod,lit,halo,shape,seeded,V} from './art.js'
import {tree,house,pot} from './viento/craft.js'
const {cos,sin,PI}=Math
const smooth=T.MathUtils.smoothstep

export function canalSteps(scene,batch){
  const root=group(scene),rnd=seeded(226)
  const stone=[0x714559,0x996362,0x6b4554,0xb67665]
  const tile=[0xbe724e,0xd98f5e,0xd67e54,0xc66c4c]
  const ink=0x4d2739,gold=lit(0xffe4a1),amber=lit(0xffb35b)
  const rock=new T.IcosahedronGeometry(1,0)
  const leaf=(c,...a)=>shape(root,rock,c,...a)
  blob(root,0x493552,-8.24,-.38,-3.27,4.5,.81,2.87)
  blob(root,0x266461,-8.28,.045,-3.26,4.43,.47,2.71)
  for(let i=0;i<42;i++){
    const a=i/42*PI*2,x=-8.24+4.31*cos(a),z=-3.27+2.56*sin(a)
    leaf(stone[i%4],x,.091,z,.25+rnd()*.4,.24+rnd()*.11,.37)
    if(x<-7.96||z<-4.67||x>-6.93&&x<-5.53)continue
    leaf(i%2?0x3b875a:0x226450,x,.29,z,.37,.13+rnd()*.16,.32)
    for(let j=0;j<5;j++)leaf([0xffb943,0xef6562,0xff8954][j%3],x+rnd()*.42-.21,.52+rnd()*.12,z+rnd()*.38,.066,.055,.055)
  }
  house(root,-7.76,.36,-3.85,3.04,1.79,0xeb9b62,.31)
  tree(root,-5.41,.32,-4.43,3.02,true,105)
  tree(root,-8.91,.28,-2.16,2.6,false,68)
  for(let k=0;k<10;k++){
    const z=.37-k*.345
    for(let j=0;j<5;j++){
      const x=-7.64+j*.59+(k%2)*.16
      box(root,tile[(k+j)%4],x,.156,z,.58,.425,.341)
    }
    box(root,stone[k%4],-4.895,.076,z,.25,.46,.33)
  }
  for(let j=0;j<3;j++)box(root,tile[j],-4.7+j*.154,.25-j*.112,.01,.167,.172,.98)
  const lantern=(x,y,z,litUp)=>{
    const pin=V(x,y,z)
    rod(root,ink,pin,V(x,y+1.12,z),.052,.046,8)
    rod(root,ink,V(x,y+1.09,z),V(x,y+1.19,z),.15,.12,6)
    rod(root,litUp?gold:amber,V(x,y+1.19,z),V(x,y+1.57,z),.11,.143,6)
    rod(root,ink,V(x,y+1.57,z),V(x,y+1.73,z),.19,.022,6)
    for(let j=0;j<4;j++){
      const xx=.102*cos(.75+j*PI*.5),zz=.102*sin(.75+j*PI*.5)
      rod(root,ink,V(x+xx,y+1.18,z+zz),V(x+xx*1.36,y+1.58,z+zz*1.36),.009)
    }
    halo(scene,0xffa32f,1.55,x,y+1.38,z+.1,.66)
  }
  lantern(-6.49,.37,-.87,false)
  lantern(2.34,.35,-.95,true)
  pot(root,-7.15,.373,-.44,1,true)
  pot(root,-5.28,.37,-1.69,.83,true)
  // The same arched footbridge will carry Lía across in the next drawing.
  const point=(u,z=0)=>V(-4.81+4.84*u,.38+.79*sin(PI*u),-3.88+z)
  for(let i=0;i<26;i++){
    const u=(i+.5)/26,p=point(u)
    box(root,stone[1+(i%3)],p.x,p.y-.115,p.z,.206,.32,.796).rotation.z=.48*cos(PI*u)
    box(root,tile[i%4],p.x,p.y+.056,p.z,.202,.071,.86).rotation.z=.48*cos(PI*u)
  }
  for(const z of [-.33,.33]){
    for(let i=0;i<=12;i++){
      const p=point(i/12,z)
      rod(root,ink,p,p.clone().add(V(0,.24,0)),.023)
      if(i<12)rod(root,ink,p.clone().add(V(0,.241,0)),point((i+1)/12,z).add(V(0,.241,0)),.024)
      if(z>0&&i%3===0){
        blob(root,gold,p.x,p.y+.277,p.z,.041,.058,.041)
        halo(scene,0xffb036,.46,p.x,p.y+.281,p.z+.05,.78)
      }
    }
  }
  batch(root)
  const light=new T.PointLight(0xffa338,2.52,3.85)
  light.position.set(-6.1,1.67,-.18);scene.add(light)
}

// Hold the children at opposite ends of the same shot. Only the turn of the
// head and the little wave are timed to the landing. The boat never resets.
export function onTheSteps(scene,lia,nico){
  const fan=nico.fan.clone()
  fan.visible=true;scene.add(fan)
  const grip=V()
  return (t,still)=>{
    const wind=1-smooth(t,3.8,8.15)
    const wave=still?0:sin(t*3.65)*wind
    const reply=smooth(t,9.67,10.56)*(1-smooth(t,13.88,15.15))
    grip.set(.37+.048*wave,.45+.083*wind+.054*wave+.10*reply,.134+reply*.09)
    lia.pose(-5.51,t,.057+.035*wind,0,null,0,false,grip)
    lia.actor.position.set(-5.51,.376,.094)
    lia.actor.scale.setScalar(1.15)
    lia.actor.rotation.y=-.18+.185*reply
    lia.head.rotation.y+=.112*reply
    lia.shadow.position.set(-5.48,.372,.085)
    fan.position.copy(lia.hand.getWorldPosition(grip))
    fan.scale.setScalar(.93)
    fan.rotation.set(.042,lia.actor.rotation.y,.37-.39*wave-.38*reply)
  }
}
