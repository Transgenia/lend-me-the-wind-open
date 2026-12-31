import {terrace} from '../oficios/light.js'
import {capacity as tankLimits,goal as targetLitres,balanced as tanksReady} from './cisterns.js'
import {theRose} from './little-cloud-space.js'
import {cloudPose} from './little-cloud.js'
import {eveningSquare} from './old-quarter.js'
import {kiteBellSquare} from './kite-bell.js'
import {waterMemorySquare} from './water-memory.js'
import {jacarandaCourt} from './jacarandas.js'
import {T,V,box,blob,group,shape,rod,tri,bake,halo,seeded,lit,fix,link,disc,ring,flat,stroke,stone,star,lantern,pot,tree,arch,house,fiesta,kite,dark,wood,clay,honey,ivory,jade,blue,petal,leaf,gold,sun,ice,rose,sin,cos,tau,PI} from './craft.js'
import {kiteDrift,ribbons,calls,turnAngle,beds,seedAt,trajectory,targetSeat,stoolPose,clamp} from './tide.js'

// Local axes: +Y up, +Z towards the player. The top of the plaza is y=0.
function plaza(p,i){
  const g=group(p),rnd=seeded(239+i),water=i===2
  const edge=[0x396459,0x4a4572,0x224970,0x614059,0x534570,0x604046,0x8c5a46][i]
  const radius=i===5?2.64:3.6
  const rock=shape(g,new T.SphereGeometry(1,36,14,0,tau,PI*.5,PI*.5),edge,0,-.32,0,radius,2.46,radius)
  disc(g,0x553143,0,-.221,0,radius+.05,.406)
  disc(g,water?0x277d83:0xbb7c57,0,-.06,0,radius,.112)
  flat(g,0xe0a255,0,-.25,0,radius+.034,.036)
  flat(g,0x522c38,0,-.36,0,radius,.055)
  for(let k=0;k<52;k++){
    const a=tau*k/52,r=radius-.083
    box(g,k%2?0xc48257:0xe6af75,sin(a)*r,-.022,cos(a)*r,radius*.118,.14,.214).rotation.y=a
  }
  for(let j=0;j<195;j++){
    const a=rnd()*tau,h=.19+rnd()*1.37,r=radius*Math.cos(h)
    const w=.12+rnd()*.39
    stone(g,[0x242742,0x293752,edge,edge,0x443956][j%5],cos(a)*r,-.32-2.43*sin(h),sin(a)*r,w,w*.81,w)
    if(j%8===0)stone(g,0xffb952,cos(a)*(r+.16),-.32-2.35*sin(h),sin(a)*(r+.16),.055,.15,.055)
  }
  for(let j=0;j<25;j++){
    const a=tau*j/25
    for(let k=0;k<3+(j%5);k++){
      const r=radius+.08-.029*k*k,x=cos(a+.02*sin(k))*r,z=sin(a+.02*sin(k))*r
      stone(g,k%2?0x598953:0x174f53,x,-.16-k*.119,z,.147,.156,.111)
      if(k===1&&j%2)stone(g,i===4?petal:honey,x+.05,-.19,z+.06,.12,.121,.125)
    }
  }
  if(!water){
    terrace(g,radius-.17)
    for(let j=-5;j<=5;j++)for(let k=-6;k<=6;k++){
      const x=k*.51+(j%2)*.255,z=.52*j
      if(Math.hypot(x,z)<radius-.44)box(g,[0xc38262,0xcd8c63,0xd5966b,0xe1a878][Math.floor(rnd()*4)],x,.006,z,.503,.024,.512)
    }
    for(const r of [2.42,2.5])flat(g,0xf5c183,0,.022,0,r,.016)
  }
  // Raised, curved street at the back of each little world.
  if(i!==5){
    for(let j=0;j<11;j++){
      const a=(j-5)*.294,x=sin(a)*3.07,z=-cos(a)*3.07
      if(i===0||i===6||j<3||j>7){
        if(j%3===0)tree(g,x,0,z,1.32+rnd()*.62,i===4||i===6,94+j)
        else house(g,x,0,z,.89,.88+rnd()*.92,[0xf0b461,0xe16a4f,0xffd88c,0x30a296,0xcd6083][(i+j)%5],-a)
      }
    }
    for(const k of [-1,1]){
      for(let j=0;j<4;j++)pot(g,k*(2.25+.47*rnd()),.02,.42+.37*j,.56+rnd()*.57,true)
      lantern(g,k*2.16,.03,2.05,1.23)
    }
  }
  // Wooden pier and a strip of hammered gold beneath the world.
  for(let k=-5;k<=5;k++)box(g,k%2?0x985338:0x753d32,k*.193,.04,radius-.05,.185,.13,.77)
  for(const k of [-1,1])for(const z of [radius-.35,radius+.23]){
    disc(g,wood,.93*k,-.01,z,.066,.65,.072,9)
    disc(g,honey,.93*k,.24,z,.073,.05,.073,10)
  }
  flat(g,0xa06039,0,-1.86,0,radius*.84,.045)
  disc(g,honey,0,-2.82,0,.25,.41,.023,8)
  fix(g);return g
}
function strings(p,update){
  const back=group(p)
  for(const k of [-1,1]){
    link(back,wood,[k*2.64,0,-.48],[k*2.77,2.77,-.48],.046)
    link(back,honey,[k*2.77,2.64,-.48],[k*2.77,2.89,-.48],.098,.01)
  }
  fiesta(back,[-2.77,2.62,-.48],[2.77,2.62,-.48],.99,20)
  fix(back)
  for(let j=0;j<7;j++){
    const k=j%2?1:-1
    const x=k*(3.26+j*.63),y=1.1+(j%4)*1.08
    const {g,tail}=kite(p,x,y,-2-(j%3),.53+.12*(j%4),[jade,clay,petal][j%3])
    update.push((s,t)=>{g.position.y=y+.3*sin(.83*t+j);g.rotation.z=-k*.41+.13*sin(t+j);tail.rotation.z=.32*sin(3*t+j)})
  }
  const goals=ribbons.map(([x,y],j)=>{
    const g=group(p,x,y,.5)
    const hoop=ring(g,gold,0,0,0,.52,.028)
    const aura=halo(g,0xffb039,2,0,0,0)
    for(const k of [-1,1])tri(g,rose,k*.42,.29,.05,k*.62,.19,.05,k*.65,-.32,.05)
    return {g,hoop,aura}
  })
  const {g,tail}=kite(p,0,0,1.12,.92,0xff5239)
  g.name="Papalote";tail.name="Liston"
  const thread=disc(p,ivory,0,0,0,.012,1,.012,6)
  thread.name="Hilo"
  const base=V(-.43,.63,1.5),d=V(),up=V(0,1,0)
  update.push((s,t,hand)=>{
    base.copy(hand)
    const pos=g.position;pos.x=s.x;pos.y=s.y+.09*sin(3*t)-s.charge*.15
    const swing=kiteDrift(s)
    pos.x+=.89*swing
    g.rotation.z=-s.v*.12+.1*sin(t*1.66)-.752*swing;g.rotation.y=.3*sin(1.9*t)+.714*swing
    tail.rotation.z=sin(t*4)*.52
    d.copy(pos).sub(base);thread.scale.y=d.length();thread.position.lerpVectors(base,pos,.5)
    thread.quaternion.setFromUnitVectors(up,d.normalize())
    goals.forEach(({g,hoop,aura},j)=>{
      g.visible=j>=s.phase
      g.scale.setScalar(j===s.phase?1+.045*sin(t*3):.68)
      hoop.material=j===s.phase?sun:gold
      aura.material.opacity=j===s.phase?.47:.06
    })
  })
}
function bells(p,update){
  const stage=group(p)
  for(let j=0;j<3;j++){
    const x=(j-1)*1.79,h=[2.87,3.56,2.87][j],b=h-1.39
    const c=[0xce664b,0xe7a552,0x258682][j]
    box(stage,c,x,b*.5,-.51,1.61,b,1.23)
    box(stage,0x573646,x,b*.5,.13,.77,b*.8,.1)
    for(let k=-1;k<2;k++)box(stage,wood,x+k*.22,b*.42,.211,.176,b*.81,.062)
    for(const y of [.17,b])box(stage,ivory,x,y,-.51,1.81,.14,1.38)
    for(const z of [.05,-.94])arch(stage,x,b,z,1.24,1.32,ivory)
    box(stage,c,x,h+.19,-.48,1.66,.197,1.32)
    box(stage,ivory,x,h+.28,-.48,1.76,.1,1.45)
    shape(stage,new T.SphereGeometry(.66,16,9,0,tau,0,PI/2),j===1?jade:clay,x,h+.3,-.48)
    for(let k=0;k<8;k++){
      const a=k*PI/4
      stroke(stage,honey,Array.from({length:8},(_,m)=>[x+.67*cos(m*.222)*cos(a),h+.3+.67*sin(m*.222),-.48+.67*cos(m*.222)*sin(a)]),.016)
    }
    disc(stage,honey,x,h+1,-.48,.078,.24,.088,8);blob(stage,ivory,x,h+1.17,-.48,.084,.104,.084)
    const lever=group(p,x,h-.057,.15)
    lever.name="Bronce"+j
    const bell=group(lever);bell.scale.setScalar([.93,1.08,.8][j])
    const profile=[[0,0],[.11,-.03],[.15,-.14],[.256,-.19],[.293,-.35],[.314,-.58],[.408,-.71],[.408,-.76],[.344,-.73],[.237,-.4],[0,-.39]]
    shape(bell,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),28),0xde872c,0,0,0)
    for(const [v,r] of [[-.23,.268],[-.55,.31],[-.694,.397]])flat(bell,honey,0,v,0,r,.024)
    link(bell,wood,[0,-.48,0],[0,-.81,0],.033)
    blob(bell,dark,0,-.817,0,.085,.098,.085)
    fix(bell)
    const shine=halo(lever,0xffbb36,2,0,-.68,.27)
    const echo=ring(p,ice,x,h-.67,.56,.6,.018)
    const marker=group(p,x,b-.28,.29)
    for(let k=0;k<=j;k++)box(marker,sun,(k-j/2)*.21,0,0,.118,.118,.036).rotation.z=.785
    update.push((s,t)=>{
      const stress=s.flash===j?s.ring:0
      lever.rotation.z=.025*sin(t*1.2+j)+stress*sin(stress*13)*.67
      echo.visible=stress>0;echo.scale.setScalar(1.9-stress)
      shine.material.opacity=s.select===j?.75:.06
      marker.scale.setScalar(s.select===j?1.5:1)
    })
  }
  fiesta(stage,[-2.63,1.54,.44],[2.63,1.54,.44],.63,21)
  fix(stage)
}
function cisterns(p,update,compact=false){
  const court=group(p),gates=group(p),g=group(gates)
  gates.name='Cisternas'
  for(let j=-2;j<=2;j++)arch(court,j*1.13,0,-1.71,.88,1.82,0xe2a967)
  box(court,0xe4b985,0,2.09,-1.71,5.98,.3,.58)
  box(court,jade,0,2.23,-1.71,5.96,.056,.31)
  const wheel=group(p,0,2.1,-.73);wheel.name="Rueda"
  for(const k of [-1,1]){
    ring(wheel,wood,0,0,k*.166,1.22,.09)
    ring(wheel,honey,0,0,k*.166,1.15,.029)
  }
  for(let j=0;j<16;j++){
    const g=group(wheel);g.rotation.z=j*tau/16
    box(g,wood,0,.58,0,.061,1.24,.111)
    box(g,clay,0,1.26,0,.29,.124,.47)
    box(g,honey,0,1.33,0,.04,.025,.49)
  }
  blob(wheel,honey,0,0,0,.27,.27,.31);fix(wheel)
  // Raise all three gauges above the children. One litre occupies the
  // same height in every vessel, including the short one on the right.
  const base=.651,litre=.176,goal=base+targetLitres*litre
  const numerals=[
    [[.057,.008],[-.009,-.01],[-.065,.023],[-.055,.079],[0,.097],[.059,.069],[.057,-.022],[.023,-.081],[-.047,-.089]],
    [[-.066,.084],[.069,.084],[.02,.003],[-.026,-.093]],
    [[-.063,.065],[-.008,.096],[.055,.078],[.056,.034],[.006,.003],[.061,-.031],[.049,-.079],[-.015,-.094],[-.065,-.067]]
  ]
  for(let j=0;j<3;j++){
    const x=(j-1)*1.94,cap=tankLimits[j],height=cap*litre,top=base+height
    box(g,0x864b38,x,base*.46,.55,1.46,base*.92,.77)
    box(g,0xad6345,x,.292,.962,1.25,.409,.054)
    box(g,0x173c51,x,base+height*.5,.418,1.34,height+.16,.193)
    for(const side of [-1,1]){
      box(g,0xeac796,x+side*.706,base+height*.5,.741,.159,height+.178,.7)
      box(g,0x9c6244,x+side*.727,base+height*.5,1.097,.045,height+.107,.035)
    }
    box(g,0xe6a35a,x,base-.071,.687,1.58,.139,.748)
    box(g,clay,x,top+.085,.826,1.585,.079,.62)
    box(g,honey,x,top+.128,.826,1.611,.026,.64)
    // Incised lid stamps remain legible even when a vessel is empty.
    box(g,0x603941,x+.365,top+.159,1.153,.323,.277,.074)
    stroke(g,ivory,numerals[j].map(([u,v])=>[x+.365+u,top+.159+v,1.206]),.017)
    for(let k=1;k<=cap;k++){
      if(k!==targetLitres)box(g,ivory,x+.62,base+k*litre,1.132,.157,.025,.025)
    }
    for(const side of [-1,1]){
      box(g,0x6f4538,x+side*.554,goal,1.134,.385,.09,.027)
      box(g,honey,x+side*.554,goal,1.154,.365,.049,.018)
    }
    const liquid=box(gates,0x0eb7bb,x,base,.795,1.25,1,.555)
    liquid.name="Agua"+j
    const surface=box(gates,ice,x,base,.795,1.245,.028,.574);surface.name="Nivel"+j
    const match=box(gates,gold,x,goal,1.173,1.46,.054,.016)
    match.name='TresLitros'+j
    update.push(s=>{
      const h=clamp(s.levels[j],0,cap)*litre
      liquid.visible=surface.visible=h>.0001
      liquid.scale.y=Math.max(.0001,h);liquid.position.y=base+.5*h
      surface.position.y=base+h
      match.visible=s.levels[j]===targetLitres
    })
  }
  // A and B feed the next tank. The overhead return is laid out in the
  // opposite direction so the moving front really travels right to left.
  const routes=[
    [[-1.436,1.029,1.149],[-.97,1.029,1.19],[-.504,1.029,1.149]],
    [[.504,1.029,1.149],[.97,1.029,1.19],[1.436,1.029,1.149]],
    [[2.519,base+tankLimits[2]*litre+.118,.824],[2.663,1.986,.735],[2.607,2.596,.668],[1.952,3.184,.589],
      [.992,3.614,.549],[0,3.754,.533],[-.992,3.614,.549],[-1.952,3.184,.589],
      [-2.59,2.772,.668],[-2.426,base+tankLimits[0]*litre+.118,.824]]
  ]
  for(let j=0;j<3;j++){
    // Each valve sits beside its source, in the same left-to-right order
    // as the switcher. The top of the return stays below the instructions.
    const returning=j===2,x=returning?2.663:j===0?-.97:.97,y=returning?1.986:1.583,z=returning?.948:1.283
    const path=new T.CatmullRomCurve3(routes[j].map(v=>V(...v)))
    const steps=returning?(compact?40:68):14
    const pipe=(parent,color,radius,offset)=>shape(parent,new T.TubeGeometry(path,steps,radius,7),color,0,0,offset)
    pipe(g,0xc37a42,.102,0);pipe(g,0x1a4c59,.065,.064)
    if(!returning){
      box(g,wood,x,1.289,1.194,.083,.489,.098)
      box(g,honey,x,1.235,1.251,.129,.047,.029)
    }
    const handle=group(gates,x,y,z);handle.name='Valvula'+j
    ring(handle,clay,0,0,0,.226,.052,24)
    for(let k=0;k<6;k++){
      const a=k*PI/3
      stone(handle,honey,.226*cos(a),.226*sin(a),.052,.038,.038,.027)
    }
    fix(handle)
    // The hub and arrow stay still while the outer copper rim turns.
    disc(g,0x17394e,x,y,z+.046,.189,.084,.189,22).rotation.x=PI/2
    const d=returning?-1:1,arrow=group(gates,x,y,z+.112)
    arrow.name='Sentido'+j
    box(arrow,ivory,-.044,0,0,.19,.051,.018)
    tri(arrow,ivory,.148,0,.013,.021,.096,.013,.021,-.096,.013)
    fix(arrow)
    const selection=ring(gates,sun,x,y,z+.069,.321,.024,32)
    selection.name='Mando'+j
    const stream=pipe(gates,ice,.051,.092),tip=stone(gates,sun,0,0,0,.069,.069,.047)
    stream.name='Trasvase'+j
    update.push((s,t)=>{
      const active=s.gate===j,move=active&&s.pour?.index===j?s.pour:null
      const reverse=!!move?.reverse,direction=reverse?-d:d
      const progress=move?clamp(move.t/move.duration):(t*1.45)%1
      selection.visible=s.select===j&&!s.done
      stream.visible=tip.visible=active
      arrow.rotation.z=direction<0?PI:0
      handle.rotation.z=active?-direction*progress*tau:0
      if(!active)return
      const front=Math.min(1,.025+progress*1.18),tail=Math.max(0,(progress-.58)/.42)
      const first=Math.floor(steps*(reverse?1-front:tail)),last=Math.ceil(steps*(reverse?1-tail:front))
      const stride=stream.geometry.index.count/steps
      stream.geometry.setDrawRange(first*stride,(last-first)*stride)
      path.getPointAt(reverse?1-front:front,tip.position);tip.position.z+=.138
    })
  }
  const crown=ring(p,sun,0,2.1,-.46,1.444,.029)
  const ready=ring(p,ice,0,2.1,-.254,.363,.025,24)
  update.push((s,t)=>{
    // The wheel lowers the filled troughs to the boat. This restores the
    // original waterline for the kitchen-clock reflection in the epilogue.
    gates.position.y=(.19-base)*s.wheel*s.wheel*(3-2*s.wheel)
    wheel.rotation.z=-s.wheel*tau-.035*sin(t)
    crown.visible=s.select===3&&!s.done
    ready.visible=tanksReady(s)&&!s.done
  })
  for(let j=0;j<41;j++){
    const a=j*2.41,r=1.33+1.93*(j%13)/13
    box(court,0x77edcf,r*cos(a),.026,r*sin(a),.06+.039*(j%5),.012,.028)
  }
  fix(g);fix(court)
}

// Silhouettes are meshes cut from the same stencil as the physical props.
function stencil(parent,j,c,x,y,z,size=1){
  const g=group(parent,x,y,z);g.scale.setScalar(size)
  if(j===0){
    box(g,c,-.075,-.04,0,.67,.54,.055)
    ring(g,c,.267,.01,0,.164,.057,22)
    box(g,c,-.074,-.33,.01,.86,.068,.043)
    stroke(g,c,[[-.15,.3,0],[-.08,.41,0],[-.145,.54,0]],.036)
  }else if(j===1){
    ring(g,c,0,0,0,.401,.053)
    box(g,c,0,.139,0,.054,.331,.04);box(g,c,0,-.108,0,.067,.245,.048)
    for(const k of [-1,1]){
      box(g,c,k*.255,.359,0,.248,.151,.04).rotation.z=-k*.58
      box(g,c,k*.27,-.377,0,.068,.185,.035).rotation.z=k*.44
    }
  }else{
    for(let k=0;k<7;k++){
      const a=(k-3)*.352
      tri(g,c,0,-.31,0,.74*sin(a-.19),.74*cos(a-.19)-.31,0,.74*sin(a+.19),.74*cos(a+.19)-.31,0)
    }
    box(g,c,0,-.353,0,.123,.201,.05)
  }
  return g
}
function memories(p,update){
  const g=group(p)
  box(g,wood,0,1.85,-.52,5.12,3.7,.21)
  box(g,0xd8904f,0,1.88,-.399,4.87,3.29,.08)
  box(g,0xffd7a5,0,1.9,-.341,4.7,3.08,.064)
  for(const k of [-1,1]){
    const x=k*2.55
    disc(g,clay,x,1.85,-.24,.149,3.7,.19,10)
    disc(g,honey,x,3.71,-.24,.22,.17,.23,8)
    for(let j=0;j<2;j++)lantern(g,x+.27*k,.02,.75+j*.79,1.7-j*.62)
    box(g,0xc1503d,x*.824,2.01,-.215,.49,2.91,.091)
    for(let j=-1;j<2;j++)stroke(g,0xffb44e,[[x*.82+j*.15,.57,-.141],[x*.891+j*.045,1.78,-.141],[x*.811+j*.18,3.23,-.141]],.025)
  }
  fiesta(g,[-2.57,3.65,.01],[2.57,3.65,.01],.306,17)
  for(let j=-1;j<=1;j++){
    const k=j+1,x=j*1.19
    ring(g,0xe7a162,x,2.02,-.179,.558,.016)
    const target=stencil(g,k,0xffae17,x,2.02,-.11,.83)
    const shadow=stencil(p,k,0x513145,x,2.02,.055,.769)
    shadow.name="Sombra"+k;fix(shadow)
    const mark=ring(p,sun,x,2.02,.09,.568,.035)
    const spark=star(p,ice,x,1.232,.121,.136)
    update.push((s,t)=>{
      shadow.rotation.z=turnAngle(s.turns[k])
      mark.visible=k===s.phase;mark.scale.setScalar(1+.025*sin(4*t))
      spark.visible=k<s.phase
    })
  }
  for(let i=0;i<4;i++){
    const x=i%2?-1.87:1.88,y=i<2?.295:.858
    const crate=group(g,x,y,.43);crate.rotation.y=i*.24
    box(crate,0xb3733f,0,0,0,.73,.548,.61)
    box(crate,0xf1c27f,0,0,.314,.155,.55,.016)
    box(crate,0xf1c27f,0,.28,0,.155,.014,.61)
    box(crate,ivory,.14,-.05,.33,.26,.155,.012)
  }
  const door=group(p,0,.04,.21)
  for(const k of [-1,1])box(door,wood,k*.59,.686,0,.097,1.422,.084)
  box(door,wood,0,1.39,0,1.31,.091,.087)
  for(let j=0;j<2;j++)box(door,ivory,.57,1.04+.136*j,.05,.137,.028,.02)
  fix(door);fix(g);update.push(s=>{door.visible=s.done})
}
function sprout(p,x,z){
  const g=group(p,x,.24,z)
  link(g,leaf,[0,0,0],[.027,.5,0],.02)
  for(let i=0;i<6;i++){
    const k=i%2?1:-1
    stone(g,i<3?0x58a442:0xa1cc61,k*.103,.135+i*.061,0,.154,.064,.072).rotation.z=k*.5
  }
  stone(g,petal,0,.55,0,.086,.1,.071);return fix(g)
}
function spring(p,update,compact){
  jacarandaCourt(p,update,beds,compact)
  const z=1.29
  beds.forEach((x,j)=>{
    const hot=flat(p,sun,x,.331,z,.494,.032)
    const plant=sprout(p,x,z);plant.name="Brote"+j
    const lamp=halo(p,0xffdc60,1.81,x,.386,z,.72)
    update.push((s,t)=>{
      hot.visible=lamp.visible=j===s.phase
      hot.scale.setScalar(1+.112*sin(3*t));plant.visible=j<s.phase
      plant.scale.setScalar(s.phase===j+1?1-.98*s.hit:1)
    })
  })
  const seed=group(p);seed.name="Semilla";stone(seed,ivory,0,0,0,.085,.115,.066)
  for(const k of [-1,1])stone(seed,0xffb451,.1*k,.076,0,.122,.058,.039).rotation.z=k*.6
  halo(seed,0xffc159,.978,0,0,0,.9)
  const trail=Array.from({length:19},(_,j)=>stone(p,j===18?ice:sun,0,0,z,j===18?.089:.037,.037,.037))
  const last=flat(p,rose,0,.21,z,.119,.017)
  update.push((s,t)=>{
    const f=s.seed||trajectory(s)
    trail.forEach((dot,j)=>{
      const [x,y]=seedAt(f,f.duration*(j+1)/trail.length)
      dot.position.set(x,y+.328,z)
      dot.visible=!s.done&&Math.abs(x)<4.5&&(s.seed?j/trail.length<f.t/f.duration:true)
    })
    last.visible=s.trace!==null&&!s.seed;last.position.x=clamp(s.trace,-3.1,3.1)
    const [x,y]=seedAt(f,f.t);seed.position.set(x,y+.328,z)
    seed.visible=!s.done;seed.rotation.z=s.seed?t*5:s.x*.36
  })
}
function dusk(p,update,compact){
  const g=group(p)
  const post=group(g,1.181,0,-.66)
  disc(post,dark,0,1.41,0,.059,2.82,.098,9)
  for(const y of [.16,.32,2.43,2.57])disc(post,honey,0,y,0,.13,.071,.136,10)
  stroke(post,wood,[[0,2.77,0],[.13,3.1,0],[.56,3.16,0],[.86,2.84,0]],.043)
  lantern(post,.86,1.84,0,1.83)
  const visitor=theRose(p,compact)
  visitor.root.scale.setScalar(.683)
  visitor.root.position.set(-2.06,.83,-.699)
  for(let j=0;j<8;j++){
    const a=tau*j/8
    flat(g,ivory,1.92*sin(a),.047,1.92*cos(a),.249,.018)
  }
  const stool=group(p);stool.name="Banco"
  for(const k of [-1,1])for(const l of [-1,1])box(stool,wood,k*.276,.189,l*.134,.075,.371,.075)
  for(const k of [-1,1])box(stool,0xef8743,0,.394,k*.11,.851,.073,.206)
  fix(stool);fix(g)
  const pool=flat(p,sun,0,.061,0,.44,.036)
  const day=group(p);day.name="Ocaso"
  // The children hold the horizon between their hands. From the last seat
  // only the upper half of the same setting sun remains in view.
  const half=new T.CircleGeometry(.667,42,0,PI)
  shape(day,half,sun,0,0,0)
  const lower=shape(day,half,sun,0,0,0);lower.rotation.z=PI
  const light=halo(day,0xff854c,6,0,0,.047,1)
  const edge=group(day)
  for(let j=0;j<4;j++){
    const k=j?(.78-.154*j):1.08
    const x=j?.126*sin(7.49*j):0,y=-.078*j
    link(edge,j%2?gold:sun,[x-k,y,0],[x+k,y,.003],.013,.013,6)
  }
  fix(edge)

  update.push((s,t)=>{
    const step=stoolPose(s),a=tau*step.seat/8,b=tau*targetSeat(s)/8
    const shot=s.lampShot,ending=shot!==undefined
    const beat=cloudPose(ending?'outro':'play',shot||0,t,s.lampStill,s)
    visitor.pose(beat)
    visitor.root.position.y=.804-.049*beat.side+.024*sin(t*1.2)
    visitor.root.rotation.y=.127*sin(.84*t)
    stool.position.set(1.92*sin(a),.036+step.hop,1.92*cos(a));stool.rotation.y=a;stool.rotation.z=step.tilt
    pool.position.set(1.92*sin(b),.084,1.92*cos(b));pool.visible=!s.done
    day.position.set((targetSeat(s)===3?4.18:2.91)*sin(b),1.28+(s.wait>0?2.5*s.sunset-2:1),-3.34)
    const share=beat.side
    day.scale.setScalar(1-.436*share)
    day.rotation.x=-.206+.098*share
    lower.visible=share<.995
    lower.scale.y=Math.max(.001,1-share)
    light.material.opacity=.93-.33*share
    edge.visible=share>.25
    if(ending){
      day.position.set(1.18-1.127*share,2.87-2.613*share,-3.41)
      edge.position.y=-.667*(1-share)
      edge.scale.setScalar(T.MathUtils.smoothstep(share,.25,.856))
    }
  })
}
function home(p,update){
  const g=group(p)
  box(g,0xffaf65,0,1.78,-.7,4.5,3.59,.28)
  box(g,wood,0,1.29,-.46,2.14,2.6,.4)
  box(g,jade,0,1.23,-.24,1.74,2.46,.26)
  for(const k of [-1,1]){
    for(const y of [.66,1.8]){
      box(g,0x124758,k*.4,y,-.085,.703,1.034,.079)
      box(g,0x207783,k*.4,y,-.039,.637,.965,.038)
    }
    disc(g,ivory,k*1.013,1.41,-.099,.128,2.82,.14,8)
    box(g,wood,k*1.685,1.66,-.512,.78,1.31,.184)
    box(g,0xffcf76,k*1.685,1.66,-.412,.703,1.21,.1)
    box(g,wood,k*1.685,1.66,-.341,.045,1.25,.04)
    box(g,wood,k*1.685,1.66,-.341,.746,.047,.04)
    pot(g,k*1.71,.027,-.04,1.26,true)
    tree(g,k*2.43,.02,-1.47,4.24,true,k+4)
  }
  arch(g,0,.1,-.18,1.89,3.31,ivory)
  for(let j=-8;j<=8;j++)link(g,j%2?clay:0xe5723c,[j*.285,3.7,-1.1],[j*.285,3.22,.38],.158,.158,9)
  blob(g,honey,-.598,1.15,.061,.084,.084,.075)
  const plank=box(g,0xe8b873,.877,1.34,.15,.29,2.65,.193)
  for(let j=0;j<19;j++)box(g,wood,1-.016*(j%5===0),.286+j*.108,.256,j%5===0?.082:.045,.011,.016)
  fix(g)
  const mark=box(p,0x492938,.86,1.116,.263,.21,.022,.014)
  const pen=group(p);pen.name="Lapiz";link(pen,honey,[0,0,0],[0,1,0],.024)
  link(pen,0x48233a,[0,-.115,0],[0,0,0],.003,.024)
  fix(pen)
  update.push((s,t,hand)=>{
    mark.visible=s.ink>0;mark.scale.x=.216*s.ink;mark.position.x=.763+.108*s.ink
    // Lía carries the pencil low until she has checked both heels. Pinning
    // the tip to the ruler throughout the squat stretched it across Nico.
    const point=s.notch?V(.763+.216*s.ink,1.116,.269):
      hand.clone().add(V(.175,-.083+.017*sin(t*2),.016))
    const axis=hand.clone().sub(point)
    pen.position.copy(point).addScaledVector(axis,.115)
    pen.scale.y=axis.length()
    pen.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize())
    pen.visible=!s.done
  })
}
export function buildStage(root,i,compact=false){
  const fns=[]
  if(i!==4)plaza(root,i)
  ;[strings,bells,cisterns,memories,spring,dusk,home][i](root,fns,compact)
  if(i===5)eveningSquare(root,fns)
  if(i<2)kiteBellSquare(root,i,fns,compact)
  if(i===2||i===3)waterMemorySquare(root,i,fns,compact)
  return (s,t,hand)=>fns.forEach(fn=>fn(s,t,hand))
}
