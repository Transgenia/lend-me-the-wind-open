import {neighbour} from '../neighbours.js'
import {sillCue} from './home-cues.js'
import {firstBreeze} from './first-breeze.js'
// Details of the two streets from the courtyard. Tall objects are set just
// behind the playable meridian, leaving the path and interaction rings clear.
import {T,V,group,box,blob,link,arch,flat,ring,disc,halo,lit,shape,tree,stone,house,pot,lantern,stroke,fiesta,fix,seeded,wood,gold,ivory,jade,honey,sun,ice,clay,sin,cos,tau,PI} from './craft.js'
import {R,wrap,count} from './roam.js'
const ink=0x35314c,papaya=0xdb6342,bone=0xffdda0,sea=0x246d88,deep=0x194058
const ease=(u,a,b)=>T.MathUtils.smoothstep(u,a,b)
function beam(parent,length,colour,width,energy){
 const g=new T.ConeGeometry(width,length,24,8,true)
 const dye=[]
 const pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
   const a=(pos.getY(j)/length+.5)
   dye.push(1,1,1,energy*a*a)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(dye,4))
 const m=new T.MeshBasicMaterial({color:colour,vertexColors:true,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 const light=new T.Mesh(g,m);light.rotation.z=PI*.5;light.position.x=length*.5
 parent.add(light)
 return light
}
function lighthouse(parent,size,hot=false){
 const fixed=group(parent),g=group(fixed);g.scale.setScalar(size)
 const pat=[[.782,0],[.776,.15],[.691,.2],[.685,.32],[.632,.35],[.37,2.38],[.434,2.43],[.472,2.52],[.34,2.58]]
 shape(g,new T.LatheGeometry(pat.map(p=>new T.Vector2(...p)),24),bone,0,0,0)
 for(const y of [.27,1.11,1.98,2.55]){
   const r=.697-y*.124
   disc(g,sea,0,y,0,r,.206,r+.039,26)
   flat(g,honey,0,y+.11,0,r+.009,.02)
 }
 for(let j=0;j<8;j++){
   const signal=group(g);signal.rotation.y=j*PI/4
   for(let k=0;k<2;k++){
      const near=group(signal,0,.688+k*.873,.601-.105*k)
      near.rotation.x=-.131
      box(near,ink,0,0,0,.168,.252,.046)
      box(near,j%3?0xffae5b:0x63d5ca,0,0,.034,.118,.192,.029)
      box(near,ivory,0,-.129,.04,.22,.032,.081)
   }
 }
 disc(g,deep,0,2.711,0,.628,.128,.572,32)
 flat(g,wood,0,2.95,0,.604,.017)
 for(let j=0;j<14;j++){
    const a=tau*j/14
    link(g,wood,[.592*sin(a),2.712,.592*cos(a)],[.592*sin(a),2.961,.592*cos(a)],.013)
    if(j%2===0)link(g,ink,[.337*sin(a),2.762,.337*cos(a)],[.337*sin(a),3.342,.337*cos(a)],.023)
 }
 const lens=disc(g,hot?sun:ice,0,3.033,0,.312,.481,.308,18)
 disc(g,clay,0,3.489,0,.091,.373,.498,16)
 flat(g,honey,0,3.295,0,.476,.021)
 disc(g,wood,0,3.793,0,.012,.36,.026,9)
 blob(g,honey,0,3.99,0,.055,.055,.055)
 fix(g)
 const glow=halo(g,hot?0xffc44e:0x89eaff,3.06,0,3.023,.344,.55)
 const head=group(g,0,3.053,0)
 const ray=beam(head,4.7,hot?0xffac49:0x70e8ff,.68,.119)
 return (t,active)=>{
   head.rotation.y=.31+.8*sin(t*.64)
   glow.material.opacity=.23+.12*sin(t*2)+.49*active
   ray.material.opacity=.12+.85*active
   lens.material=active>.45?sun:ice
 }
}

function mill(p,size){
 const g=group(p);g.scale.setScalar(size)
 const base=group(g)
 disc(base,0xedb377,0,1.14,0,.526,2.28,.804,20)
 disc(base,0xb64e36,0,2.482,0,.16,.57,.745,21)
 disc(base,wood,0,2.233,0,.691,.139,.606,23)
 for(const y of [.154,.965,1.99])flat(base,0x7d4038,0,y,0,.806-.102*y,.046)
 for(let j=0;j<7;j++){
    const door=group(base);door.rotation.y=j*tau/7
    box(door,j?ink:wood,0,.536,.761,.33,.69,.106)
    box(door,j?0xffdb92:jade,0,.526,.826,.252,.597,.044)
    box(door,wood,0,.522,.852,.028,.634,.03)
    box(door,wood,0,.522,.852,.251,.027,.032)
    box(door,ivory,0,.176,.834,.421,.069,.174)
    box(door,0x783c35,0,1.482,.612,.217,.31,.101)
    box(door,0xffca69,0,1.482,.669,.168,.245,.022)
 }
 fix(base)
 const moving=group(g,0,2.17,.925)
 for(let k=0;k<4;k++){
   const arm=group(moving);arm.rotation.z=k*PI/2
   link(arm,wood,[0,0,0],[0,1.36,0],.034,.024)
   for(let j=0;j<6;j++){
      const y=.368+.155*j
      box(arm,j===4?papaya:0xffedba,-.158,y,.021,.278,.158,.022).rotation.y=-.24
      link(arm,wood,[.05,y+.071,.018],[-.345,y+.071,-.018],.012,.012,5)
   }
   box(arm,0x98543e,-.316,.772,-.031,.023,.94,.036)
 }
 disc(moving,wood,0,0,.024,.121,.32,.165,16).rotation.x=PI*.5
 blob(moving,0xffcb6e,0,0,.201,.096,.096,.053)
 fix(moving)
 return moving
}

function sheet(p,w,h,tint){
 const geom=new T.PlaneGeometry(w,h,12,8)
 const material=new T.MeshStandardMaterial({roughness:.87,side:T.DoubleSide,color:tint})
 const mesh=shape(p,geom,material,0,-h*.5,0),pos=geom.attributes.position
 const uv=geom.attributes.uv
 return (t,v)=>{
    for(let k=0;k<pos.count;k++){
       const u=uv.getX(k),y=uv.getY(k),f=(1-y)**1.61
       pos.setXYZ(k,(u-.5)*w+(.058+.26*v)*f*sin(t*1.6+y*3),(y-.5)*h+f*(.053+.22*v)*(1+sin(t*2.1+u*5))*.52,(.09+.122*v)*f*(.71*sin(u*8+t*2.21-y*3)+.53))
    }
    pos.needsUpdate=true;geom.computeVertexNormals()
 }
}
function shutters(p,x,y,z,s,ink){
 const house=group(p,x,y,z);house.scale.setScalar(s)
 for(let j=0;j<5;j++){
   const x=(j-2)*.382
   box(house,ink,x,0,0,.319,.564,.13)
   box(house,j%2?0xffb634:0xffdd8a,x,.041,.069,.235,.414,.02)
   box(house,wood,x,.052,.087,.024,.418,.04)
   box(house,wood,x,.054,.095,.261,.026,.041)
 }
 box(house,bone,0,-.222,.194,2.012,.071,.49)
 for(const y of [-.066,.024])link(house,0x573641,[-.957,y,.404],[.954,y,.404],.015)
 for(let j=0;j<16;j++)link(house,0x573641,[-.954+.127*j,-.197,.408],[-.954+.127*j,.058,.408],.011)
}
function facade(p,glass,k,spin){
 const fixed=group(p)
 const colour=(glass?[0x295b7c,0x225b67,0x4c618a,0x537091]:[0xbd513b,0x419481,0xbf784e,0xebae52])[k%4]
 const h=1.023+.221*(k%3)
 house(fixed,0,0,0,1.356,h,colour)
 shutters(fixed,0,.672,.561,.736,glass?0x20516a:0x813e3b)
 for(const n of [-1,1])pot(fixed,n*.55,.13,.745,.49,true)
 if(k%2===0)halo(fixed,glass?0x8eeeff:0xffba6d,1.66,0,.726,.877,.33)
 if(glass){
   const mirror=group(p,0,h+.549,0)
   ring(mirror,0xeaa560,0,0,0,.33,.042,24)
   const pane=disc(mirror,ice,0,0,0,.297,.024,.297,23)
   pane.rotation.x=PI/2
   spin.push(mirror)
 }else{
    disc(fixed,wood,.29,h+.33,.09,.084,.7,.111,7)
    disc(fixed,bone,.29,h+.611,.09,.112,.043,.112,8)
 }
 fix(fixed)
}
export function oldQuarter(globe,hall,i,point,animate,inside,compact){
 const glass=i===7,rnd=seeded(727+i)
 const pivots=[],spins=[],swings=[],windmills=[],towers=[]
 const row=(x,z,big=false)=>{
   const p=point(globe,i,x,z)
   pivots.push({p,x,z})
   const direction=x<0?1:-1
   if(big){
      if(glass)towers.push(lighthouse(p,.917))
      else windmills.push(mill(p,1.03))
   }else{
      p.rotateY(direction*.25)
      facade(p,glass,pivots.length,spins)
      const slot=x===2.271?0:x===-.43?2:Math.abs(wrap(x)+R*tau*2/13)<.12?1:-1
      if(slot>=0){
        const lon=wrap(x),scale=slot===2?.816:.924
        const balcony=group(p,slot===2?-.378:slot===0?.11:0,.525,.581)
        balcony.scale.setScalar(scale)
        const welcome=neighbour(balcony,glass,[0,0,0,0,slot===2?.306:.344],slot)
        animate.push((r,t)=>{
          const cue=sillCue(r,t,slot,lon)
          welcome({x:wrap(r.x-lon),t:cue.t,wind:.11,sill:cue},0)
        })
      }
   }
 }
 row(-2.551,-.515,true)
 row(2.271,-1.172)
 row(-.43,-3.14)
 for(let n=0;n<12;n++){
   const x=(n+1)*R*tau/13
   if(Math.abs(wrap(x))<4.55)continue
   row(x,-2.23+.45*sin(n*1.728),n===4||n===8)
 }
 if(!glass){
   for(let n=0;n<5;n++){
     const x=n*R*tau/5+.77
     const clothes=point(globe,i,x,-2.32)
     const cord=group(clothes)
     link(cord,wood,[-1.55,-.26,0],[-1.55,1.986,0],.035)
     link(cord,wood,[1.55,-.26,0],[1.55,1.986,0],.035)
     stroke(cord,wood,[[-1.55,1.935,0],[0,1.72,0],[1.55,1.935,0]],.014)
     for(let k=0;k<5;k++){
       const x=(k-2)*.551,y=1.72+x*x*.092
       box(cord,wood,x,y+.014,.026,.062,.102,.043)
       swings.push(sheet(group(clothes,x,y,0),.424,k%2?.44:.74,[0x9ee2c4,0xf6c254,0xfff0db,0xcf765b,0x3f91a8][k]))
     }
     fix(cord)
   }
 }
 const banks=group(globe)
 for(let j=0;j<32;j++){
   const p=point(banks,i,(j+.5)*R*tau/32,4.37)
   if(glass){
      link(p,0x986555,[0,-.029,0],[0,.394,0],.031)
      disc(p,ice,0,.403,0,.072,.193,.057)
      if(j%3===0)halo(p,0x4adade,.956,0,.43,0,.44)
   }else{
      pot(p,0,0,0,.64,true)
      if(j%5===0)lantern(p,0,.039,0,1.32)
   }
 }
 for(let j=0;j<5;j++){
   const p=point(banks,i,j*7.541+1.35,-3.58)
   tree(p,0,0,0,1.67+rnd()*.819,false,265+j)
 }
 fix(banks)
 animate.push((r,t)=>{
   const wind=i===8?firstBreeze(r.quay):null
   const k=i===8?Number(wind.mill):i===7?Number(r.quay?.d.lensMask===3):Math.min(1,count(r)/2)
   for(const {p,x,z} of pivots){
     if(r.panorama){p.visible=true;continue}
     const a=r.sideView?-.29:r.turn+(r.view===3?1.18:0),dx=wrap(x-r.x),dz=z-r.z
     const depth=dx*sin(a)+dz*cos(a),side=dx*cos(a)-dz*sin(a)
     p.visible=Math.abs(dx)<10.42&&!(depth>-.123&&Math.abs(side)<1.42&&depth<6)
   }
   spins.forEach((p,j)=>{p.rotation.y=.194+.58*sin(t*.65+j)})
   windmills.forEach((p,j)=>p.rotation.z=.18+j*.076+wind.spin*.79)
   towers.forEach(fn=>fn(t,k))
   swings.forEach((fn,j)=>fn(t+j*.43,r.quay?.d.freed?1:k))
 })
 const room=group(hall)
 if(glass){
    const lanternRoom=group(hall,.215,2.929,-2.54)
    for(const y of [-.84,-.63,.63,.84]){
       flat(room,0xfaaf53,.215,2.929+y,-2.54,1.04,.036,41)
    }
    const stone=shape(lanternRoom,new T.OctahedronGeometry(.63,1),new T.MeshPhysicalMaterial({color:0x53dbef,emissive:0x0b5062,roughness:.25,metalness:.42}),0,0,0)
    ring(lanternRoom,honey,0,0,0,.785,.031)
    const pulse=halo(lanternRoom,0xa6f1ff,3.831,0,0,.647,.64)
    const spot=beam(lanternRoom,4.5,0x40d7fd,.77,.166)
    inside.push((r,t)=>{lanternRoom.rotation.y=.49*sin(t*.78);stone.rotation.y=t*.78;stone.rotation.z=t*.29;pulse.material.opacity=.53+.15*sin(t*1.73)})
    for(const side of [-1,1])for(let j=0;j<4;j++){
       const x=side*(1.82+.61*j),z=-3.21
       disc(room,j%2?sea:deep,x,1.846,z,.218,1.225,.278,12)
       for(const y of [1.551,2.21,2.483])flat(room,honey,x,y,z,.276,.018)
       shape(room,new T.OctahedronGeometry(.245),0x49dadf,x,2.783,z)
    }
 }else{
    for(let index=-2;index<=2;index++){
      const x=index*2.39
      box(room,wood,x,3.731,-3.587,.213,5,.245)
      if(Math.abs(index)===2)link(room,wood,[x,5.36,-3.69],[x,3.86,1.44],.069)
      else link(room,wood,[x,5.36,-3.69],[x,5.17,-2.11],.06)
    }
    const rotor=mill(group(hall,.226,1.201,-2.819),.923)
    const panels=[-1,1].map(side=>sheet(group(hall,side*2.195,3.846,-2.418),1.316,2.061,side>0?0xffdc99:ivory))
    for(let n=0;n<9;n++){
       const x=3.82-.44*n
       blob(room,n%3===0?ivory:0xca9362,x,1.622,-3.08,.24,.43,.236)
       flat(room,wood,x,1.93,-3.08,.133,.021)
    }
    inside.push((r,t)=>{panels.forEach(fn=>fn(t,.44));rotor.rotation.z=firstBreeze(r.quay).spin*.61})
 }
 fix(room)
}


const skyInk=[0xbd6650,0x824264,0x1c7881,0x784356,0x864593,0x47355a,0xd38456,0x285578,0x9e503f]
export function medallions(globe,i,animate){
 const coast=group(globe)
 const updates=[],rnd=seeded(i*586+3)
 for(const side of [-1,1]){
   const pole=group(coast);pole.rotation.x=side*PI*.5
   const land=group(pole)
   const cap=shape(land,new T.SphereGeometry(R+.421,62,19,0,tau,0,.636),skyInk[i],0,0,0)
   const at=r=>Math.sqrt((R+.441)**2-r**2)
   for(let k=0;k<5;k++){
      const r=1.41+.492*k
      flat(land,k%2?0xe9ad62:0xefd4a0,0,at(r),0,r,.018,80)
   }
   for(let k=0;k<24;k++){
      const a=tau*k/24
      const n=group(land,sin(a)*3.31,at(3.31),cos(a)*3.31)
      n.quaternion.setFromUnitVectors(V(0,1,0),n.position.clone().normalize())
      box(n,k%3?bone:papaya,0,.046,0,.271,.062,.244).rotation.y=PI*.25
      if(k%2)lantern(n,0,.057,0,.76)
   }
   for(let k=0;k<10;k++){
      const a=k*tau/10+.25
      const m=group(land,sin(a)*2.53,at(2.53)-.027,cos(a)*2.53)
      m.quaternion.setFromUnitVectors(V(0,1,0),m.position.clone().normalize())
      if(i===3||i===5||k%3===0)tree(m,0,0,0,.823+.28*rnd(),i===5||i===1,i*5+k)
      else house(m,0,-.018,0,.573,.391+.2*rnd(),[0xf1a65b,0x3d9493,0xd66945,0xf8c984][k%4],-a)
   }
   const core=group(pole,0,R+.405,0)
   disc(land,bone,0,R+.438,0,1.32,.138,1.33,48)
   disc(land,deep,0,R+.535,0,1.25,.07,1.26,48)
   if(i===8){
      const rotor=mill(core,.74)
      updates.push((t,r)=>rotor.rotation.z=firstBreeze(r.quay).spin*.635*side)
   }else if(i===7){
      const glow=lighthouse(core,.73)
      updates.push(t=>glow(t,1))
   }else if(i===3){
     for(let n=0;n<12;n++){
       const a=n*tau/12
       box(land,bone,1.12*sin(a),R+.6,1.12*cos(a),.083,.14,.175).rotation.y=a
     }
     const hands=group(core)
     box(hands,gold,0,.19,.582,.076,.052,1.154)
     box(hands,gold,.309,.205,0,.618,.07,.094)
     updates.push(t=>hands.rotation.y=t*.15)
   }else if(i===2){
     for(let n=0;n<3;n++){
       const r=1.01-.217*n
       disc(core,ivory,0,.278+.27*n,0,r,.106,r)
       disc(core,jade,0,.365+.27*n,0,r-.045,.077,r-.067)
     }
     const flow=group(core)
     for(let n=0;n<14;n++){
       const a=n*tau/14
       stroke(flow,ice,[[0,.93,0],[.382*sin(a),1.41,.382*cos(a)],[.961*sin(a),.443,.961*cos(a)]],.019)
     }
     updates.push(t=>flow.scale.y=1+.04*sin(t*2.51))
   }else if(i===0){
     for(let n=0;n<6;n++){
       const a=n*tau/6,m=group(core,.52*sin(a),.16,.52*cos(a))
       m.rotation.y=a
       link(m,wood,[0,0,0],[0,1.52,.168],.014)
       const sign=box(m,[0xff5c3a,0xffc94f,0x2bc8ba][n%3],0,1.58,.19,.58,.58,.046)
       sign.rotation.z=PI*.25
       updates.push(t=>m.rotation.z=.23*sin(t*.87+n))
     }
   }else if(i===1){
     const y=R+.583
     for(let n=0;n<3;n++){
        const a=tau*n/3,g=group(land,.64*sin(a),y,.64*cos(a))
        arch(g,0,0,0,.81,1.68,creamColor(n));disc(g,honey,0,.838,0,.211,.72,.383,16)
     }
   }else{
     const s=shape(core,new T.SphereGeometry(.78,36,20),sun,0,.4,0)
     const warm=halo(core,0xffaf58,4.58,0,.64,0,.82)
     updates.push(t=>warm.material.opacity=.777+.157*sin(t*1.6))
   }
   fix(land)
 }
 animate.push((r,t)=>{
   coast.visible=!!r.panorama
   if(coast.visible)updates.forEach(fn=>fn(t,r))
 })
}
function creamColor(n){return [bone,0xf7d88a,ivory][n%3]}

// The optional lamp is quiet until the final sunset. The constellations above
// the two seats wake from the centre outwards, then settle back into the sky.
export function eveningSquare(parent,update){
 const veranda=group(parent),bridges=[]
 for(const d of [-1,1]){
    const iron=group(veranda,d*1.648,.11,-1.467)
    for(let k=0;k<4;k++){
       const a=group(iron,d*k*.164,.032,-k*.29)
       box(a,k%2?0xaa644b:0xb56c4e,0,.029,0,.34,.106,.36)
    }
    for(let k=0;k<2;k++)lantern(iron,k*.721*d,.089,-k*.7,1.52)
    for(let q=0;q<5;q++){
       const n=group(veranda,d*(.52+.36*q),.039,-1.68+.232*q)
       stone(n,0x456864,0,.062,0,.245,.141,.166)
       stone(n,0xf58a43,.131,.122,.046,.086,.065,.091)
    }
 }
 fix(veranda)
 const lights=group(parent),marks=[[-3.2,3.15],[-2.41,2.76],[-1.23,2.23],[0,2.07],[1.23,2.23],[2.41,2.76],[3.2,3.15]]
 for(let j=0;j<marks.length;j++){
    const [x,y]=marks[j]
    const pin=group(lights,x,y,-2.78)
    shape(pin,new T.OctahedronGeometry(.076),sun,0,0,0)
    halo(pin,0xffbf61,.896,0,0,0,.88)
    bridges.push(pin)
    if(j>0)link(lights,gold,[marks[j-1][0],marks[j-1][1],-2.78],[x,y,-2.78],.008)
 }
 update.push((s,t)=>{
   const a=s.done?ease(s.shot||s.linger||0,0,.54):0
   lights.visible=a>.04
   lights.scale.setScalar(.701+.29*a)
   lights.position.y=.83*a
   bridges.forEach((g,k)=>g.scale.setScalar(.27+ease(a,.062*Math.abs(k-3),.35+.19*Math.abs(k-3))*.79+.06*sin(t*1.2+k)))
 })
}
export function eveningWalk(globe,hall,point,animate,inside){
 const rim=group(globe),hanging=[]
 for(let k=0;k<12;k++){
   const p=point(rim,5,k*R*tau/12,-2.39)
   link(p,wood,[0,0,0],[0,2.38,0],.047)
   stroke(p,wood,[[0,2.25,0],[.06,2.55,0],[.43,2.56,0],[.626,2.27,0]],.037)
   const g=point(globe,5,k*R*tau/12,-2.39)
   const hook=group(g,.624,2.226,.01),lamp=group(hook,0,-.661,0)
   link(hook,wood,[0,-.174,0],[0,-.009,0],.015);lantern(lamp,0,0,0,1.084)
   hanging.push(hook)
   if(k%2)tree(p,-.726,.027,0,1.74,true,k*19)
 }
 fix(rim)
 animate.push((r,t)=>hanging.forEach((g,k)=>g.rotation.z=.098*sin(t*.91+k*.965)))
 const cottages=group(hall)
 for(let k=-2;k<=2;k++){
   const table=group(cottages,k*1.398,1.231,-2.916)
   box(table,wood,0,.432,0,1.159,.764,.661)
   box(table,honey,0,.847,0,1.222,.062,.728)
   for(let q=-1;q<=1;q++)lantern(table,q*.316,.85,.072,.753-.134*q)
 }
 fix(cottages)
}
