import {inlay,tile as ceramic} from '../oficios/light.js'
import {piece} from '../oficios/pieces.js'
import {shipFlag} from './ship-flag.js'
import {rooftopTabby} from './tabby-space.js'
import {matchHelm} from './helm-match.js'
import {terrain} from './reel.js'
import {nightSketch} from './pencilled-space.js'
import {fixtures} from './quay-art.js'
import {landingScene,dockScale,pierStair} from './mooring.js'
import {pierTiles} from './pier-space.js'
import {seatAt,seatOn} from './seats.js'
import {crewAt} from './siblings.js'
import {sightlines} from './sight.js'
import {walkPose} from './acting.js'
import {leapPose} from '../stance.js'
import {oldQuarter,medallions,eveningWalk} from './old-quarter.js'
import {streetMaterial} from './alleys.js'
import {kiteBellWalk} from './kite-bell.js'
import {waterMemoryWalk} from './water-memory.js'
import {heldByScene} from './keepsake-actions.js'
import {walkTrial} from './walk-trial.js'
import {clayRoad} from './tiles.js'
import {orchard,petalWind,bakeryInterior,bakeryFront,polarGardens,longExposure} from './jacarandas.js'
import {T,V,group,shape,box,blob,stone,link,star,halo,lit,disc,ring,flat,stroke,kite,tree,pot,lantern,house,arch,fiesta,fix,seeded,wood,honey,clay,ivory,dark,leaf,blue,petal,jade,sun,gold,ice,rose,tau,PI,sin,cos} from './craft.js'
import {tepicHorizon} from './horizon-space.js'
import {planetWeather,movingGround} from './idle-planets-space.js'
import {cast} from '../art.js'
import {sky,confetti} from './sky.js'
import {keepsakes} from './taller.js'
import {scoutPoint,R,channel,halfStream,floor,landmarks,insideY,delta,count} from './roam.js'
import {clamp} from './tide.js'
const ground=[[0xb46b53,0xe7a55e,0xffcd83],[0x845164,0xbd8462,0xeebf8f],[0x197984,0x63a797,0xe8bb87],[0x834e61,0xae7055,0xe9ba7d],[0x305360,0x896584,0xc3856d],[0x88434b,0xd58750,0xebb86f]]
const mortar=[0x16786c,0xb4573d,0x2c707c,0x894259,0x775996,0xb95b3f]
ground[7]=[0x224673,0x477b9c,0x5c9496]
ground[8]=[0x7b4442,0xba674a,0xe59d60]
mortar[7]=0x174763;mortar[8]=0x994032
const ink=0x30243a

function frameAt(x,z){
  return new T.Quaternion().setFromEuler(new T.Euler(z/R,0,-x/R,'ZXY'))
}
function xyz(i,x,z,above=0){
  return V(0,R+floor(i,x,z)+above,0).applyQuaternion(frameAt(x,z))
}
function point(parent,i,x,z,interior=false){
  const base=group(parent)
  if(interior)base.position.set(x,insideY(z),z)
  else {base.position.copy(xyz(i,x,z));base.quaternion.copy(frameAt(x,z))}
  return base
}
// Shallow irrigation channel. The coordinate printed on the globe matches the
// character's longitude, so the ripple meets the foot in every camera view.
function streamBed(parent){
 const geo=new T.BufferGeometry(),positions=[],uv=[],faces=[]
 const step=290,width=6
 for(let j=0;j<=step;j++){
   const x=(j/step-.5)*tau*R
   for(let k=0;k<=width;k++){
     const u=2*k/width-1,z=channel(x)+halfStream(x)*u
     positions.push(...xyz(4,x,z,.046).toArray())
     uv.push(x,u)
     if(k<width&&j<step){
       const a=j*(width+1)+k,b=a+width+1
       faces.push(a,a+1,b,b,a+1,b+1)
     }
   }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces)
 const shader=new T.ShaderMaterial({
   uniforms:{clock:{value:0},foot:{value:V()}},side:T.DoubleSide,
   vertexShader:`varying vec2 stream;
    void main(){stream=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 stream;uniform vec3 foot;uniform float clock;
   void main(){
     float lane=stream.x-clock*.269,y=stream.y;
     float g=.5+.5*sin(y*14.+1.7*sin(lane*3.+clock*.32)+sin(lane*7.33-y*.97));
     vec3 base=mix(vec3(.017,.157,.218),vec3(.106,.335,.365),g*.36+.31);
     base=mix(base,vec3(.22,.117,.34),.65*abs(y));
     float dx=mod(stream.x-foot.x+18.84956,37.69911)-18.84956;
     float d=length(vec2(dx,(stream.y-foot.y)*.39));
     float circle=(.5+.5*sin(33.*d-7.*clock))*exp(-d*2.1)*foot.z;
     float glint=pow(g,9.)*pow(.5+.5*cos(lane*4.+y*1.3),2.);
     base+=vec3(.54,.52,.28)*(glint+.7*circle)+vec3(.39,.14,.4)*smoothstep(.85,1.,abs(y));
     gl_FragColor=vec4(base,1.);
     #include <colorspace_fragment>
   }`
 })
 shape(parent,geo,shader,0,0,0)
 const border=group(parent)
 for(const sign of [-1,1]){
   stroke(border,0xe4ae6d,Array.from({length:177},(_,j)=>{
     const x=(j/176-.5)*tau*R
     return xyz(4,x,channel(x)+halfStream(x)*sign,.059).toArray()
   }),.024)
 }
 const petals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),145)
 petals.frustumCulled=false
 for(let j=0;j<petals.count;j++)petals.setColorAt(j,new T.Color([0xffc8e8,0xb786eb,0xffe0ab,0xe791e5][j%4]))
 parent.add(petals)
 const tmp=new T.Object3D()
 return (r,t)=>{
   shader.uniforms.clock.value=t
   const z=(r.z-channel(r.x))/halfStream(r.x)
   shader.uniforms.foot.value.set(r.x,z,Math.max(0,1-Math.abs(z)*.58)*Math.max(0,1-2*r.air))
   for(let j=0;j<petals.count;j++){
     const x=(j/petals.count-.5)*tau*R+t*.277+.094*sin(t+j*22.41)
     const u=channel(x)+.282*sin(2.48*j+.57*t)
     tmp.position.copy(xyz(4,x,u,.062))
     tmp.quaternion.copy(frameAt(x,u));tmp.rotateY(j+.54*t);tmp.scale.set(.056,.008,.033)
     tmp.updateMatrix();petals.setMatrixAt(j,tmp.matrix)
   }
   petals.instanceMatrix.needsUpdate=true
 }
}
function* sphere(g,i,rnd,compact){
  const verts=[],shades=[],st=[]
  const colors=ground[i].map(x=>new T.Color(x))
  const radius=R,steps=152,bands=72
  const grid=Array.from({length:steps+1},(_,u)=>Array.from({length:bands+1},(_,v)=>{
    const x=radius*(u/steps-.5)*tau,z=radius*(v/bands-.5)*PI
    const p=xyz(i,x,z)
    if(Math.abs(z)>6)p.setLength(R+.36)
    return p
  }))
  for(let u=0;u<steps;u++)for(let v=0;v<bands;v++){
    if(v===0&&u%24===0)yield
    const z=R*((v+.5)/bands-.5)*PI
    const lane=Math.abs(z)<1.34||u%23<4
    const main=lane?colors[2]:Math.abs(z)<4.33?colors[1]:colors[0]
    const tint=main.clone().multiplyScalar(.77+.29*rnd())
    const a=grid[u][v],b=grid[u+1][v],c=grid[u][v+1],d=grid[u+1][v+1]
    {
       const x=u/steps,y=1-v/bands,dx=1/steps,dy=-1/bands
       st.push(x,y,x,y+dy,x+dx,y,x+dx,y,x,y+dy,x+dx,y+dy)
    }
    for(const p of [a,c,b,b,c,d]){
      verts.push(p.x,p.y,p.z);shades.push(tint.r,tint.g,tint.b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));geo.computeVertexNormals()
  {
    geo.setAttribute('uv',new T.Float32BufferAttribute(st,2))
    const pos=geo.attributes.position,norms=geo.attributes.normal
    for(let j=0;j<pos.count;j++){
       const p=V().fromBufferAttribute(pos,j).normalize().lerp(V().fromBufferAttribute(norms,j),.19).normalize()
       norms.setXYZ(j,p.x,p.y,p.z)
    }
  }
  yield
  const mat=i===4?new T.MeshStandardMaterial({map:yield* clayRoad(),side:T.DoubleSide,roughness:.85}):streetMaterial(i,compact)
  shape(g,geo,mat,0,0,0).userData.solidFloor=true
  const trim=group(g)
  for(const side of [-1,1]){
    const positions=Array.from({length:151},(_,k)=>xyz(i,(k/150-.5)*tau*R,side*1.30,.027).toArray())
    stroke(trim,ivory,positions,.022)
    for(let j=0;j<61;j++){
      const x=(j/61-.5)*tau*R,g=point(trim,i,x,side*4.96)
      box(g,wood,0,.124,0,.083,.34,.08)
      if(j%3===0)stone(g,honey,0,.322,0,.105,.11,.115)
      if(j%5===0)lantern(g,0,.29,0,1.12,false)
    }
    stroke(trim,wood,Array.from({length:111},(_,k)=>xyz(i,(k/110-.5)*tau*R,side*4.96,.209).toArray()),.029)
    for(let j=0;j<68;j++){
      const g=point(trim,i,j*.553,side*(5.27+rnd()*.52))
      stone(g,[leaf,0x0e5656,mortar[i],0x2d4155][j%4],0,-.068,0,.34+rnd()*.3,.19+rnd()*.42,.55)
      if(j%4===0)pot(g,0,.124,0,.92,true,false)
    }
  }
  if(i===0)for(let j=0;j<95;j++){
    const g=point(trim,i,rnd()*R*tau,2*rnd()-1)
    box(g,j%2?0xb17755:0xf4c585,0,.023,0,.074+.12*rnd(),.024,.046).rotation.y=.38*sin(j)
  }
  // A patchwork of courtyards, ankle-high agaves and fallen petals.
  for(let j=0;j<(i===4?54:68);j++){
    const x=(j*.618034%1)*tau*R,z=(j%2?1:-1)*(1.51+2.91*rnd())
    const base=point(trim,i,x,z),h=.127+.087*rnd()
    if(j%4===0){
      for(let n=0;n<7;n++){
        const a=n*2.396
        const u=stone(base,[0x337657,0x147977,0x609845][n%3],.112*cos(a),h*.55,.112*sin(a),.061,h,.056)
        u.rotation.x=.76*sin(a);u.rotation.z=-.76*cos(a)
      }
    }
    for(let k=0;k<6;k++){
      const w=.036+.046*rnd()
      stone(base,i===4?petal:i===2?0x6df4d6:k%2?0xffcd62:0xff7952,(rnd()-.5)*.7,.039,(rnd()-.5)*.5,w,.023,w*1.35)
    }
  }
  if(i!==4)for(let side of [-1,1]){
    for(let j=0;j<40;j++){
      const g=point(trim,i,j*.944+side*.32,side*2.87)
      box(g,j%2?0xebb880:0xd18f62,0,.026,0,.762,.029,.089)
    }
  }
  yield
  fix(trim)
}
function wheel(p,size=1){
  const w=group(p);w.scale.setScalar(size)
  ring(w,wood,0,0,0,1,.065);ring(w,honey,0,0,.045,.91,.029)
  for(let j=0;j<12;j++){
    const a=group(w);a.rotation.z=j*tau/12
    box(a,wood,0,.5,0,.057,.93,.094);box(a,clay,0,1.02,0,.26,.11,.35)
  }
  blob(w,honey,0,0,.072,.19,.19,.12);return fix(w)
}
function bell(p){
  const points=[[0,0],[.16,-.076],[.23,-.24],[.27,-.54],[.38,-.64],[.39,-.68],[.32,-.68],[.17,-.25],[0,-.21]]
  shape(p,new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),18),0xe89133,0,0,0)
  for(const [y,r] of [[-.25,.237],[-.55,.29],[-.642,.38]])flat(p,honey,0,y,0,r,.021,24)
  blob(p,wood,0,-.705,0,.096,.106,.096)
}
function clock(p){
  disc(p,clay,0,0,0,.41,.126,.41,28).rotation.x=PI/2
  disc(p,ivory,0,0,.081,.359,.046,.359,28).rotation.x=PI/2
  box(p,ink,0,.111,.118,.029,.235,.021)
  box(p,clay,0,-.081,.123,.038,.17,.021)
  for(let j=0;j<12;j++)box(p,wood,.301*sin(j*PI/6),.301*cos(j*PI/6),.124,.027,.052,.012).rotation.z=-j*PI/6
  for(const k of [-1,1])blob(p,clay,.31*k,.36,0,.19,.091,.132).rotation.z=-k*.6
}
const models={
  bell:['campana',.77],key:['llave',.86],bird:['paloma',.83],
  jar:['cantaro',.77],cup:['taza',.71],sun:['sol',.86],
  clock:['reloj',.89],loaf:['bolillo',.87],stool:['banco',.81]
}
function sign(parent,icon,island){
  const g=group(parent)
  // Ventanas and Tejados reuse the puzzle glyphs for different finds.
  const model=island<6&&models[icon]
  if(model&&piece(g,model[0],0,0,0,model[1],0,true))return g
  switch(icon){
    case 'bell':bell(g);g.position.y=.27;break
    case 'clock':clock(g);break
    case 'kite':kite(g,0,0,0,.82);return g
    case 'stool':
      for(const k of [-1,1])for(const l of [-1,1])box(g,wood,k*.244,-.21,l*.137,.074,.466,.077)
      box(g,0xf79e44,0,.036,0,.797,.124,.423);break
    case 'cup':case 'jar':
      disc(g,ivory,0,-.068,0,.27,.46,.197,18)
      flat(g,blue,0,.168,0,.27,.044)
      flat(g,jade,0,-.18,0,.221,.028)
      ring(g,blue,.272,.02,0,.146,.035)
      for(let k=0;k<9;k++)stone(g,blue,.255*sin(k*tau/9),0,.255*cos(k*tau/9),.066,.089,.067)
      break
    case 'sun':
      blob(g,honey,0,0,0,.285,.285,.08)
      for(let k=0;k<12;k++)link(g,clay,[.23*cos(k*PI/6),.23*sin(k*PI/6),0],[.47*cos(k*PI/6),.47*sin(k*PI/6),0],.078,.004,5)
      break
    case 'key':ring(g,honey,0,.232,0,.182,.049);box(g,honey,0,-.163,0,.07,.48,.071)
      for(const y of [-.321,-.212])box(g,honey,.073,y,0,.173,.05,.053)
      break
    case 'seed':case 'feather':
      link(g,ivory,[0,-.421,0],[0,.404,0],.024,.012)
      for(let j=0;j<13;j++){
        const d=j%2?1:-1
        stone(g,j%3?petal:ivory,.105*d,-.234+j*.046,0,.159,.046,.064).rotation.z=d*.587
      }g.rotation.z=-.41;break
    case 'loaf':
      blob(g,0xe18e47,0,-.03,0,.42,.23,.25)
      for(let j=-1;j<2;j++)blob(g,ivory,j*.154,.094,.164,.039,.122,.06).rotation.z=-.36
      break
    case 'reel':case 'photo':
      box(g,ivory,0,0,0,.76,.639,.081);box(g,blue,0,.04,.05,.673,.456,.053)
      blob(g,honey,.116,.138,.098,.087,.087,.037);box(g,clay,-.11,-.094,.084,.327,.174,.052);break
    case 'bird':
      blob(g,cream(),0,0,0,.265,.15,.162);blob(g,cream(),.17,.126,0,.133,.131,.124)
      link(g,honey,[.24,.121,0],[.39,.101,0],.05,.002)
      for(const d of [-1,1])stone(g,0x99dacf,-.105,.11,.18*d,.24,.08,.2).rotation.z=-.62
      break
    case 'boat':
      for(const d of [-1,1]){
        link(g,ivory,[0,-.094,0],[d*.423,.15,0],.174,.01)
        stone(g,honey,.08*d,.131,0,.124,.21,.08)
      }
      break
    default:
      for(let j=-5;j<6;j++){
        const a=group(g);a.rotation.z=j*.187
        box(a,j%2?honey:clay,0,.12,0,.081,.5,.041)
      }
  }
  return fix(g)
}
function cream(){return ivory}

function nodeArt(root,n,i,hall){
  const groupAt=point(root,i,n.x,n.z,hall),base=group(groupAt)
  groupAt.userData.focusPoint=n.id
  if(n.kind==='cat'){
    base.name='Rooftop tabby'
    base.position.set(.29,.014,-.143)
    const cat=rooftopTabby(base)
    return (r,t)=>{
      const age=r.tabbyAt==null?-1:r.age-r.tabbyAt
      cat({age,t,still:!!r.quay?.still,near:r.near?.kind==='cat',met:!!r.tabbyMet})
    }
  }
  const pad=flat(groupAt,gold,0,.063,0,.548,.021,36)
  const lamp=halo(groupAt,0xff9e41,2.3,0,.65,.045,.45)
  const marker=group(groupAt,0,1.47,0)
  const diamond=shape(marker,new T.OctahedronGeometry(.116),sun,0,0,0,.79,1.16,.79)
  let object=null
  if(n.kind==='neighbor'||n.kind==='mirror'||(n.kind==='puzzle'&&(i===7||i===8))){
    const point=n.kind==='puzzle'
    return (r,t)=>{
       const active=r.near?.id===n.id||r.auto?.id===n.id
       const earned=n.id==='mill'?r.quay?.d.windMask&1:n.id==='baker'?r.quay?.d.windMask&2:n.id==='westMirror'?r.quay?.d.lensMask&1:n.id==='eastMirror'?r.quay?.d.lensMask&2:false
       const open=point||r.quay?.started
       marker.visible=!!open&&!earned&&!r.cinematic&&delta(r,n).d<5.5
       marker.position.y=point?2.28:1.87
       diamond.rotation.y=1.41*t;diamond.position.y=.073*sin(t*2.51)
       pad.visible=!!open&&!r.cinematic;pad.material=earned?ice:active?sun:gold
       lamp.visible=!!open&&!r.cinematic;lamp.material.opacity=active?.59:earned?.23:.11
    }
  }
  if(n.kind==='bird'){
    pot(base,0,0,0,1,true)
    const nest=group(groupAt),perch=keepsakes(nest,0)
    nest.children.filter(o=>o.name!=='Colibri').forEach(o=>o.removeFromParent())
    nest.scale.setScalar(.67);nest.position.set(-1.36,.28,-1)
    return (r,t)=>{perch({guide:true},t);nest.visible=!r.guide;marker.visible=!r.met;pad.material=r.met?ice:gold;lamp.material.opacity=.35+.11*sin(t*2)}
  }else if(n.kind==='door'||n.kind==='exit'||n.kind==='lift'){
    arch(base,0,.04,-.244,1.32,2.15,i===5?clay:ivory)
    for(const k of [-1,1])lantern(base,k*.802,.033,.02,1.006)
    if(n.kind==='lift'){
      for(let j=0;j<7;j++)box(base,honey,0,.11+.122*j,-.45-.13*j,1.04,.133,.18)
      for(const x of [-.53,.53])link(base,wood,[x,0,0],[x,2.88,-1.25],.025)
    }else if(n.kind!=='exit'){
      for(let k=0;k<7;k++)box(base,jade,0,.188+k*.238,-.35,.991,.197,.074)
      box(base,wood,0,.887,-.274,.082,1.69,.063)
      blob(base,honey,.336,.767,-.21,.069,.069,.069)
    }
    const bakery=i===4&&!hall&&n.id==='door'
    if(bakery)bakeryFront(base)
    marker.position.y=bakery?2.815:2.52
  }else if(n.kind==='find'){
    if(!heldByScene(i,n.bit)){
       const mount=group(groupAt,0,.58,0)
       const prop=sign(mount,n.icon,i);prop.scale.multiplyScalar(.79)
       object=mount
    }
    marker.position.y=heldByScene(i,n.bit)?1.48:1.09
  }else{
    const plinth=n.kind==='puzzle'
    const l=plinth?.68:.58
    disc(base,plinth?clay:wood,0,.151,0,.287,.33,.355,9)
    disc(base,honey,0,.334,0,.354,.062,.384,11)
    const bob=group(groupAt,0,.911,0)
    object=sign(bob,n.icon);object.scale.multiplyScalar(l*1.52)
    object=bob
    if(n.kind==='side'){
      for(const k of [-1,1]){
        link(base,wood,[k*.58,0,0],[k*.58,1.62,0],.038)
        box(base,0xef6293,k*.53,1.33,.059,.13,.42,.026).rotation.z=-k*.26
      }
      fiesta(base,[-.58,1.63,.03],[.58,1.63,.03],.1,7)
      marker.position.y=1.91
    }
    if(plinth)flat(base,ivory,0,.079,0,.797,.02)
  }
  fix(base)
  return (r,t)=>{
    groupAt.visible=!(n.bit&&r.found&n.bit)&&(!r.cinematic||n.kind==='door'||n.kind==='lift')
    if(!groupAt.visible)return
    const diff=delta(r,n),angle=r.sideView?-.29:(r.view===3?1.18:0)+r.turn
    const closer=diff.dz*cos(angle)+diff.dx*sin(angle)
    const across=diff.dx*cos(angle)-diff.dz*sin(angle)
    const blocks=closer>.47&&closer<5&&Math.abs(across)<(n.kind==='door'||n.kind==='exit'?1.02:.52)
    base.visible=true
    if(object)object.visible=true
    const past=n.kind==='side'?r.tokens&(1<<n.slot):n.bit&&(n.bit&r.found),active=r.near?.id===n.id
    const pinned=(r.auto?.id||r.focus)===n.id
    pad.material=past?ice:pinned||active?sun:gold
    pad.scale.setScalar((pinned||active?1.05:.82)+.037*sin(t*3))
    pad.visible=diff.d<5.7||pinned
    lamp.material.opacity=past?.044:active?.85:.37
    marker.visible=!past&&!blocks&&(diff.d<5.3||pinned||n.kind==='puzzle')
    diamond.material=n.kind==='side'?rose:n.kind==='door'||n.kind==='lift'?ice:sun
    marker.rotation.y=1.36*t
    diamond.position.y=.079*sin(3.2*t)
    if(object){
      object.position.y=n.kind==='find'?.55+.035*sin(t*1.44):.893+.079*sin(t*2.22)
      object.rotation.y=.46*sin(t*1.53)
      object.scale.setScalar(past?.6:active?1.05:.87)
    }
  }
}
function district(root,i,rnd,animate){
  const village=group(root)
  // Radial outskirts are beyond the walking rails and never block the player.
  for(let k=0;k<(i===4||i>6?0:25);k++){
    const x=k*R*tau/25,side=-1
    const p=point(village,i,x,side*(5.58+.39*rnd()))
    p.rotation.y+=.04*sin(k)
    if(k%4===0||i===4&&k%2===0)tree(p,0,0,0,1.53+rnd()*1.29,i===4||k%3===0,23+k)
    else if(i===2)arch(p,0,0,0,1.29,1.33+.38*sin(k),0xe29959)
    else{
      const h=1.15+.62*sin(k*3.3)+.38*rnd()
      house(p,0,-.043,0,1.23,h,[0x18a399,0xea7d4f,0xf4bb64,0xcb5762,0x74aabb][(i+k)%5])
      if(i===1&&k%3===1){
        arch(p,0,h+.17,0,.73,1.13)
        const b=group(p,0,h+1.139,0);b.scale.setScalar(.77);bell(b)
      }
      if(i===3&&k%2)clock(group(p,0,h+.621,0))
    }
    if(k%2===1)pot(p,.61,0,.75,.71,true)
  }
  // A chain of flags woven from the numbered doorways.
  for(let a=0;a<(i===4||i>6?0:10);a++){
    const p=point(village,i,a*3.77,-4.74)
    for(let k of [-1,1])link(p,wood,[k*1.44,-.1,0],[k*1.44,1.98,0],.029)
    fiesta(p,[-1.44,1.97,0],[1.44,1.97,0],.293,10)
  }
  if(i===0)for(let j=0;j<13;j++){
    const stem=point(root,i,j*2.9,-3.62)
    const {g,tail}=kite(stem,0,3.6,0,.92,[clay,jade,petal][j%3])
    link(stem,ivory,[0,0,0],[0,3.46,0],.009)
    animate.push((r,t)=>{g.rotation.z=.22*sin(t*1.65+j);tail.rotation.z=.37*sin(3*t+j)})
  }
  if(i===2)for(let j=0;j<6;j++){
    const stand=point(root,i,j*6.283,-4.57)
    const spin=wheel(stand,.82);spin.position.y=1.1
    animate.push((r,t)=>spin.rotation.z=-t*.31)
  }
  if(i===5)for(let j=0;j<18;j++)lantern(point(village,i,j*2.09,-3.998),0,0,0,2.83)
  for(let k=0;k<(i===4||i>6?0:7);k++){
    const x=(k+.41)*R*tau/16
    const scatter=point(village,i,x,3.725)
    if(k%4===0)pot(scatter,0,.015,0,.552,true)
    if(k%3===1)lantern(scatter,0,.01,0,.78)
    // Occasional side courtyards have a washing line or a low flower border.
    for(let j=0;j<7;j++)stone(scatter,j%3===0?0xe77842:0x2e8152,.51*sin(j*2.4),.072,.22*cos(j),.16,.11,.13)
  }
  // Painted radii and the compass rose distinguish the central square from the lane.
  if(i===1||i===5)for(let j=0;j<18;j++){
    const a=j*tau/18
    const item=point(village,i,sin(a)*1.49,cos(a)*1.49)
    box(item,j%3?0x8c5533:0xfbe5aa,0,.046,0,.138,.02,.385).rotation.y=a
  }
  fix(village)
}
function room(root,i){
  const tone=roomPaint[i].values
  const g=group(root),tiles=group(root),rnd=seeded(i+83)
  tiles.userData.solidFloor=true
  for(let j=-10;j<=10;j++)for(let k=-7;k<=7;k++){
    const z=k*.552
    const tile=box(tiles,tone[Math.floor(4*rnd())],j*.56,insideY(z)-.083,z,.556,.144,.555)
    tile.rotation.x=.1974
  }
  box(g,mortar[i],0,3.42,-4.232,12,4.5,.358)
  inlay(g,ceramic,0,5.072,-4.042,11.91,.261,46)
  for(let j=-3;j<=3;j++){
    const x=j*1.65
    box(g,wood,x,3.49,-4.01,1.073,2.56,.096)
    box(g,0xf9b452,x,3.51,-3.935,.88,2.29,.087)
    box(g,wood,x,3.52,-3.844,.052,2.31,.094)
    for(let h of [2.99,3.99])box(g,wood,x,h,-3.843,.92,.06,.093)
    if(Math.abs(j)===(i===4?3:2))piece(g,'jardinera',x,2.32,-3.657,.897)
    halo(g,0xffaf55,3.16,x,3.18,-3.619,.387)
  }
  for(const k of [-1,1]){
    for(let j=0;j<5;j++){
      const z=-3.42+j*1.64,p=point(g,i,k*5.94,z,true)
      p.rotation.y=k*PI/2
      arch(p,0,0,0,1.35,2.61,0xffcf8f)
      lantern(p,0,.06,k*.335,1.48,j%2===0)
    }
    link(g,wood,[k*5.65,4.83,-3.97],[k*5.65,3.225,3.95],.084)
    for(let j=0;j<3;j++)pot(g,k*4.82,insideY(.93*j),.93*j,.91,true)
  }
  if(i<4)fiesta(g,[-5.4,4.54,-2.357],[5.4,4.54,-2.357],1.02,31)
  for(let k=-2;k<=2;k++){
    const p=point(g,i,k*1.13,-3.418,true)
    if(i===0){box(p,wood,0,.39,0,1.02,.78,.672);for(let j=0;j<17;j++)stone(p,j%2?honey:0x80bc50,rnd()*.8-.4,.84+rnd()*.16,rnd()*.45-.21,.106,.106,.106)}
    if(i===1){const b=group(p,0,2.27,0);bell(b);link(p,wood,[0,2.24,0],[0,3.25,0],.03)}
    if(i===2){disc(p,clay,0,.49,0,.398,.98,.31,12);disc(p,jade,0,.994,0,.383,.031);flat(p,honey,0,1,0,.406,.046)}
    if(i===3){box(p,wood,0,.62,0,.94,1.24,.73);clock(group(p,0,1.69,0))}

    if(i===5){lantern(p,0,.04,0,2+k*.32)}
  }
  for(let j=0;j<7;j++){
    const x=(j-3)*.47
    for(let k=0;k<7;k++){
      const z=(k-3)*.47
      const piece=point(tiles,i,x,z,true)
      box(piece,tone[4+((k+(i===7?j:0))%2)],0,.006,0,.466,.019,.476).rotation.x=.1974
      // Two rows of woven selvage, inlaid into the existing mesh.
      if(k===0||k===6)box(piece,tone[6],0,.029,0,.467,.008,.024).rotation.x=.1974
      if(j===0||j===6)box(piece,tone[6],0,.028,0,.024,.008,.469).rotation.x=.1974
      if((k===3||j===3)&&k*j&&k<6&&j<6){
         const pin=box(piece,tone[6],0,.038,0,.094,.014,.094)
         pin.rotation.set(.1974,.785,0)
      }
    }
  }
  const weave=new URL('../oficios/tapete.webp',import.meta.url).href
  inlay(tiles,weave,0,insideY(0)+.022,0,3.184,3.23,1,.77).rotation.x=.1974-PI/2
  fix(g);fix(tiles)
}

function lighting(scene,compact){
  scene.add(new T.HemisphereLight(0xffefdb,0xbba9e9,1.64))
  const sunLight=new T.DirectionalLight(0xffdbac,1.91);sunLight.position.set(-4,8,5)
  sunLight.castShadow=true;sunLight.shadow.mapSize.set(compact?640:1024,compact?640:1024)
  Object.assign(sunLight.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:22});sunLight.shadow.camera.updateProjectionMatrix()
  sunLight.shadow.normalBias=.023;sunLight.shadow.bias=-.00028
  scene.add(sunLight)
  const rim=new T.DirectionalLight(0xffaf92,1.34);rim.position.set(2,4,-5);scene.add(rim)
  const glow=new T.PointLight(0xffb164,3.7,5);glow.position.set(0,1.8,1.53);scene.add(glow)
}
import {places} from './places-space.js'
import {roomPaint} from './rooms.js'
// This is the actual district under construction, not a second playable
// scene. On the way to Jacarandas we can fold it in small pieces before
// landfall. All other routes consume the very same recipe synchronously.
function* districtPieces(i,compact){
  const rnd=seeded(99+i),animate=[],inside=[]
  const {carrier,pose:groundPose}=movingGround(null,i,R)
  const globe=group(carrier,0,-R,0),hall=group(carrier)
  yield* sphere(globe,i,rnd,compact)
  yield
  district(globe,i,rnd,animate)
  yield
  room(hall,i)
  yield
  if(i<2)kiteBellWalk(globe,hall,i,point,animate,inside,compact)
  if(i===2||i===3)waterMemoryWalk(globe,hall,i,point,animate,inside,compact)
  if(i===4){
    animate.push(streamBed(globe))
    yield* orchard(globe,point,animate,compact)
    yield* polarGardens(globe,point,animate,compact)
    yield
    inside.push(bakeryInterior(hall))
  }else medallions(globe,i,animate)
  animate.push(longExposure(globe))
  if(i===5)eveningWalk(globe,hall,point,animate,inside)
  if(i===7||i===8)oldQuarter(globe,hall,i,point,animate,inside,compact)
  fixtures(globe,i,point,animate)
  const accent=places[i]({globe,hall,compact,place:(x,z,inside=false)=>point(inside?hall:globe,i,x,z,inside)})
  for(const n of landmarks(i,'globe')){yield;animate.push(nodeArt(globe,n,i,false))}
  for(const n of landmarks(i,'inside')){yield;inside.push(nodeArt(hall,n,i,true))}
  return {carrier,groundPose,globe,hall,animate,inside,accent}
}

export function prepareDistrict(i,compact=false){
  const recipe=districtPieces(i,compact)
  let built=null
  function step(){
    const next=recipe.next()
    if(next.done)built=next.value
  }
  return {
    prepare(){
      if(built)return
      const until=performance.now()+2.5
      do{step()}while(!built&&performance.now()<until)
    },
    take(){while(!built)step();return built}
  }
}

export function walkSpace(i,compact=false,district=prepareDistrict(i,compact)){
  const scene=new T.Scene()
  const trialArt=walkTrial(scene,i)
  const ridge=tepicHorizon(scene,{planets:false,id:i,leaving:terrain[i]!=='water'})
  const weather=planetWeather(scene,i)
  const timeOfDay=sky(scene,i),bits=i===4?petalWind(scene,true):confetti(scene,i)
  lighting(scene,compact)
  const {carrier,groundPose,globe,hall,animate,inside,accent}=district.take()
  scene.add(carrier)
  const animal=group(carrier),flit=keepsakes(animal,0)
  // Only the winged messenger follows the walkers. Its perch stays in the plaza.
  animal.children.filter(o=>o.name!=='Colibri').forEach(o=>o.removeFromParent())
  animal.name='guide-hummingbird'
  animal.scale.setScalar(.69)
  const sight=V(),scout=animal.getObjectByName('Colibri')
  const pollen=halo(animal,0x9ff8d0,.82,0,0,0,.205)
  const {lia,nico,hull,lamp}=cast(carrier,true)
  lia.actor.name='walk-lia';nico.actor.name='walk-nico'
  nico.fan.visible=false
  const wind=group(carrier)
  const dust=Array.from({length:11},(_,j)=>{
    const dot=blob(wind,j%2?ice:sun,0,0,0,.026,.021,.03)
    return dot
  })
  halo(wind,0xffaa4b,.981,0,.043,0,.67)
  const {flag,flutter}=shipFlag(hull)
  const patch=group(hull,.029,.064,.018)
  box(patch,0x168b90,0,0,0,.036,.029,.005)
  for(const s of [-1,1])link(patch,ivory,[-.011,s*.009,.005],[.011,-s*.009,.005],.002)
  const token=flat(carrier,0xfade9b,0,0,0,.274,.011,32)
  const cheer=halo(carrier,0xffbd55,.691,0,0,0,.32)
  const foldOffset=V(),foldRoll=new T.Quaternion()
  hull.scale.setScalar(dockScale);lamp.intensity=.3;lamp.distance=1
  for(const g of [globe,hall,lia.actor,nico.actor]){
    g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})
  }
  const sketch=nightSketch(scene,i)
  const viewThrough=sightlines(globe,hall,[lia,nico],animal)
  const aim=V(),desired=V(),camBase=V()
  let last='',yaw=0,zenith=.38,zDistance=7,head=0,follow=0
  function render(r,t,cam,dt,still,pan=0){
    groundPose(null)
    const interior=r.zone==='inside',ratio=cam.aspect,close=ratio<.82
    const key=r.zone+'/'+r.view
    const reset=!last||!last.startsWith(r.zone)
    const smooth=reset||still?1:1-Math.exp(-dt*(r.panorama?3.48:5.6))
    hall.visible=interior;globe.visible=!interior
    if(interior)hall.position.set(-r.x,0,-r.z)
    else globe.quaternion.copy(frameAt(r.x,r.z)).invert()
    for(const fn of interior?inside:animate)fn(r,t)
    accent?.(r,t,cam,dt,still)
    const film=landingScene(r,still),leader=(r.lead||crewAt(r))==='lia'?lia:nico
    const speed=clamp(Math.hypot(r.moveX,r.moveZ))
    const active=r.quay?.active
    const desiredHead=film?0:r.heading
    const diff=Math.atan2(sin(desiredHead-head),cos(desiredHead-head))
    head+=diff*(still||reset?1:1-Math.exp(-dt*14))
    // A small delay in foot placement. Both bodies face the same way from
    // the first frame of a turn. Their legs and hands keep separate rhythms.
    follow+=Math.atan2(sin(head-follow),cos(head-follow))*(still||reset?1:1-Math.exp(-dt*8))
    const flying=!!r.sailing
    const hasFan=i!==8||r.cleared||film?.coming||r.cinematic?.kind==='board'
    const stairY=film?.pier?floor(i,r.x+pierStair.x,r.z+pierStair.z)-.078*(pierStair.x**2+pierStair.z**2):0
    if(i===8)pierTiles(carrier,film?.pier,stairY)
    hull.scale.setScalar(dockScale*(film?.ship.scale??1))
    hull.visible=!!(flying||film?.ship.visible&&film.ship.scale>.016)
    hull.rotation.set(0,film?.pier?-.045:0,film?.pier?film.ship.roll:.048*sin(t*2.44))
    hull.position.set(film?.ship.x||0,r.y+r.air+(film?.ship.y??.036),film?.ship.z??.035)
    patch.visible=!!r.patched
    flag.visible=!!(film?.depart||film?.landing||film?.pier||flying)
    if(flag.visible)flutter(t)
    for(const actor of [lia,nico]){
      const key=actor===lia?'lia':'nico',pose=film?.[key]
      const main=actor===leader,walk=pose?pose.walk:sin(r.stride+(main?0:.71))*speed
      const xx=pose?pose.x:main?0:-.79*cos(follow)-.36*sin(follow),zz=pose?pose.z:main?0:-.79*sin(follow)+.36*cos(follow)
      const h=pose?.entry?stairY:interior?insideY(r.z+zz):floor(i,r.x+xx,r.z+zz)-.078*(xx*xx+zz*zz)
      const fanOwner=actor===nico&&hasFan
      actor.actor.visible=pose?pose.shown:actor===lia||i!==8||!!r.cleared
      // Assign all three angles before posing. Converting a left-facing
      // quaternion to Euler angles can put a half-turn on both X and Z.
      // Retaining either angle would tip the torso under the street.
      actor.actor.rotation.set(0,pose?pose.angle:-head,0)
      const leap=!pose&&!flying?leapPose(r,main,actor===nico):null
      walkPose(actor,{r,t,speed:pose?Math.abs(walk):speed,walk,main,hasFan:fanOwner,flying,still,child:key,pose,leap})
      const passage=pose?.seated||0
      actor.actor.position.set(xx,T.MathUtils.lerp(h+.018,r.y,passage)+(leap?.lift??r.air)+(pose?.lift||0),zz)
      actor.shadow.position.set(xx,h+.027+(pose?.entry?.shadow||0),zz)
      actor.shadow.visible=actor.actor.visible&&!flying&&r.air<.36&&(!pose||pose.lift<.21)
      if(pose?.entry&&!pose.entry.shadowMix)actor.shadow.visible=false
      if(pose){
         actor.actor.scale.multiplyScalar(1-passage*(film.pier?.197:.306))
         if(passage){
           // Blocking already includes the level seat. Apply only the
           // difference due to roll and yaw, including the landing recoil.
           const seat=seatAt(actor===nico)
           foldOffset.set(seat.x,seat.y,seat.z).applyQuaternion(hull.quaternion)
           foldOffset.x-=seat.x;foldOffset.y-=seat.y;foldOffset.z-=seat.z
           actor.actor.position.addScaledVector(foldOffset,passage*hull.scale.x)
           actor.actor.quaternion.premultiply(foldRoll.identity().slerp(hull.quaternion,passage))
         }
         actor.head.rotation.z+=pose.glance
      }else if(flying){
        seatOn(hull,actor===nico,actor.actor.position)
        actor.actor.scale.multiplyScalar(.73)
        actor.actor.quaternion.copy(hull.quaternion)
        actor.actor.rotateY(seatAt(actor===nico).yaw)
      }
    }
    // Nico keeps the original fan until the last crossing at home.
    nico.fan.visible=!!(hasFan&&nico.actor.visible)
    nico.fan.position.copy(nico.hand.position)
    nico.fan.rotation.y=-.39*(film?.nico.sit??(flying?1:0))
    nico.fan.rotation.z=1.13-.61*r.duck+.118*sin(t*1.219)+speed*.084*sin(r.stride)-.47*(leapPose(r,leader===nico,true)?.swing||0)+(film?.nico.fanTurn||0)+(nico.fan.userData.idleTilt||0)
    nico.fan.scale.setScalar(.659)
    wind.visible=r.quay?.d.phase==='carry'
    if(wind.visible){
       lia.hand.getWorldPosition(wind.position);wind.position.y+=.078
       dust.forEach((dot,j)=>{const a=t*3.513+j*2.48;dot.position.set(.164*sin(a),.136*sin(a*1.42+j),.124*cos(a))})
    }
    token.visible=cheer.visible=!film&&!flying&&!r.panorama
    token.position.copy(leader.shadow.position);token.position.y+=.02
    cheer.position.copy(leader.actor.position);cheer.position.y+=.01
    cheer.material.opacity=active?.38:.12
    animal.visible=!!r.guide&&!flying&&!film
    if(animal.visible){
      flit(r,t)
      const a=scoutPoint(r,t)
      pollen.material.opacity=.18+.06*sin(3.1*t)
      const floorH=interior?insideY(r.z+a.z):floor(i,r.x+a.x,r.z+a.z)-.075*(a.x*a.x+a.z*a.z)
      animal.position.set(a.x,floorH+a.h,a.z)
      scout.position.set(0,0,0)
      scout.rotation.y=a.dir>0?-.16:Math.PI+.14
    }
    const view=r.view
    const globeView=!interior&&r.panorama
    let targetPitch=globeView?r.panorama.tilt:r.sideView?.256:clamp((interior?[.51,.27,1.02,.68][view]:[.56,.24,1.137,.29][view])+r.pitch,interior?.24:.065,1.38)
    let targetYaw=globeView?r.panorama.angle:r.sideView?-.29:(view===3?1.18:0)+pan
    let size=globeView?r.panorama.zoom/Math.min(1,ratio):r.sideView?(interior?9.1:9.88):interior?[7.83,4.38,8.57,9.29][view]:[8.09,4.65,11.35,7.27][view]
    if(film){
       targetPitch=T.MathUtils.lerp(targetPitch,1.115,film.outer)
       targetYaw=T.MathUtils.lerp(targetYaw,film.landing?-.69:.68,film.outer)
       size=T.MathUtils.lerp(size,30.2/Math.min(1,ratio),film.outer)
       if(film.pier){
          size=Math.max(film.distance,film.pierWidth/ratio)
          // Rise over the foreground lamp after the fan peeks out. Settle
          // back before Nico speaks, leaving the boarding lens unchanged.
          targetPitch=.177+(1-film.nico.seated)*.058+(r.sideView?film.stairPitch:0)
          targetYaw=(r.sideView?-.25:.021)+film.pan
       }
    }
    zenith+=(targetPitch-zenith)*smooth
    yaw+=(targetYaw-yaw)*smooth
    zDistance+=((size*(close?1.13:1)+(flying?2.15:0))-zDistance)*smooth
    const y0=globeView?-5.44:r.y+(r.sideView?.89:.62)+(flying?r.air*.87:r.air*.41)
    if(film?.pier)desired.set(film.target,r.y+.714+film.nico.seated*.174,.424+.684*film.nico.seated)
    else desired.set(0,film?T.MathUtils.lerp(y0,-5.42,film.outer):y0,-.21)
    aim.lerp(desired,smooth)
    camBase.set(zDistance*sin(yaw)*cos(zenith),zDistance*sin(zenith),zDistance*cos(yaw)*cos(zenith)).add(aim)
    cam.position.copy(camBase)
    if(!globeView&&!r.sideView&&!interior&&view===2)cam.position.y+=.53
    cam.userData.orbital=!!(globeView||film&&film.outer>.29)
    cam.lookAt(aim)
    if(film?.handoff){
      // Leave the lighthouse in the upper sky while the fold comes forward.
      const up=film.handoff
      cam.translateZ(Math.max(0,57-zDistance)*up)
      cam.rotateY(.226*Math.min(1,ratio)*up)
      cam.rotateX(-.139*up)
      matchHelm(cam,hull,lia,nico,r.sideView?1:0,terrain[i],t,up)
    }
    if(animal.visible&&!globeView){
      // Let the guide shorten its flight when the player turns a close camera
      // into a wall. Keep the same depth so the wall can fade in front of it.
      cam.updateMatrixWorld()
      sight.copy(animal.position).project(cam)
      const edge=close?.65:.83,top=close?.42:.56
      if(Math.abs(sight.x)>edge||sight.y>top||sight.y<-.38){
        sight.x=clamp(sight.x,-edge,edge)
        sight.y=clamp(sight.y,-.38,top)
        animal.position.copy(sight.unproject(cam))
      }
    }
    trialArt(r,t,leader,cam,interior)
    timeOfDay(t,cam,.62*sin(r.x/6));ridge(t,cam,.62*sin(r.x/6),terrain[i]==='water'?0:film?.handoff||0);bits(t,.14,interior)
    weather(r.idle,cam,globeView?globe:null,interior)
    sketch(r,cam,t)
    viewThrough.update(r,cam,dt,still)
    if(!interior&&!still&&r.idle)groundPose(r.idle,!!globeView)
    last=key
  }
  return {scene,render,release:viewThrough.release}
}
