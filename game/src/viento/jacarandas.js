import {piece} from '../oficios/pieces.js'
import {T,V,seeded,group,shape,box,link,disc,ring,flat,stroke,halo,fix,house,arch,fiesta,stone,pot,sin,cos,PI,tau,wood,ivory,honey,gold,lit,sun} from './craft.js'
import {nursery} from './blossom.js'
import {wrap,channel,halfStream,R,floor,landmarks} from './roam.js'
import {clamp} from './tide.js'

const terra=0xc36347,blue=0x196779,cream=0xffe3ab,ink=0x473149
const petalColors=[0xc894ff,0x8a68d2,0xeaa5f6,0xffcedc,0x9f81ed]
const fade=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)

// A warm brass lamp with a translucent halo. The decorative pieces are baked with
// the architecture. The luminous centre keeps the same colour in either renderer.
function light(p,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 disc(g,ink,0,.106,0,.024,.087,.127,8)
 disc(g,0xc87c47,0,.079,0,.126,.012,.126,8)
 disc(g,0x623f39,0,-.115,0,.078,.043,.097,8)
 disc(g,sun,0,-.02,0,.086,.171,.065,10)
 for(let j=0;j<5;j++){
   const a=tau*j/5
   link(g,wood,[.064*sin(a),-.113,.064*cos(a)],[.09*sin(a),.074,.09*cos(a)],.008)
 }
 halo(g,0xff9639,1.29,0,-.016,.04,.86)
}
function garland(p,a,b,sag,n,rnd){
 const point=k=>{
   const v=a.clone().lerp(b,k)
   v.y-=sin(PI*k)*sag
   return v
 }
 const pts=Array.from({length:n+2},(_,j)=>point(j/(n+1)).toArray())
 stroke(p,0x402c3f,pts,.008)
 for(let j=0;j<n;j++){
    const pos=point((j+.5)/n),d=.055+.056*rnd()
    link(p,wood,pos.toArray(),[pos.x,pos.y-d,pos.z],.005)
    if(j%4===1)light(p,pos.x,pos.y-d-.112,pos.z,.72)
    else{
      const pin=disc(p,j%3?sun:gold,pos.x,pos.y-d,pos.z,.019,.045,.032,7)
      pin.rotation.z=rnd()-.5
      halo(p,0xffaa46,.29+rnd()*.23,pos.x,pos.y-d,pos.z,.59)
    }
 }
}

// Ligaments and the notched lip of a flower are visible as it turns in the wind.
export function petalGeometry(){
 const p=new T.Shape()
 p.moveTo(-.92,0)
 p.bezierCurveTo(-.59,-.18,.11,-.26,.39,-.54)
 p.bezierCurveTo(.73,-.81,1.08,-.34,.8,-.045)
 p.bezierCurveTo(1.13,.29,.78,.62,.49,.51)
 p.bezierCurveTo(.12,.33,-.59,.13,-.92,0)
 const g=new T.ShapeGeometry(p,3),v=g.getAttribute('position')
 for(let j=0;j<v.count;j++)v.setZ(j,.24*v.getY(j)**2+.17*v.getX(j)**2)
 g.computeVertexNormals()
 return g
}
function petals(parent,count,rnd){
 const mesh=new T.InstancedMesh(petalGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide}),count)
 for(let j=0;j<count;j++)mesh.setColorAt(j,new T.Color(petalColors[~~(rnd()*petalColors.length)]))
 mesh.frustumCulled=false;parent.add(mesh)
 return mesh
}
export function petalWind(scene,walking=false){
 const rnd=seeded(walking?414:446),n=walking?224:178,drift=petals(scene,n,rnd)
 const m=new T.Object3D()
 const floats=Array.from({length:n},()=>[rnd()*11-5.5,rnd(),rnd()*6.78-4.58,rnd()*tau,.022+.042*rnd()**2,.6+.56*rnd()])
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),lit(0xffeb9a),54)
 sparks.frustumCulled=false;scene.add(sparks)
 let previous=0,gust=0
 return (t,breath=0,indoors=false)=>{
   const delta=Math.min(.08,Math.max(0,t-previous));previous=t
   const flow=Math.min(1,Math.max(0,breath||0))
   gust+=delta*(flow*.88-gust*.64)
   drift.visible=sparks.visible=!indoors
   if(indoors)return
   floats.forEach(([x,start,z,phase,r,speed],j)=>{
     const a=t*speed+phase
     const raw=(start+t*speed*.112)%1,f=raw*(2-raw*.43)/1.57
     const lean=.49*sin(a*.87)+.18*cos(a*1.431)+.7*gust
     const curl=.49*cos(a*.68)+.1*cos(a*3.1)
     const xx=x+lean+f*.72+.89*gust*(.4+.5*sin(j))
     const yy=4.65-f*4.63+.1*sin(a*3)+.46*gust*cos(x*1.4)
     const zz=z+curl
     const open=fade(f,0,.093)*(1-fade(f,.89,1))
     const guard=(Math.abs(xx)<1.14&&yy<1.8&&zz>.26)?.44:1
     m.scale.setScalar(r*open*guard*(1+.21*sin(a)))
     m.position.set(xx,yy,zz)
     m.rotation.set(.64*sin(a*2.1)+PI*.27,a*.61,.9*sin(a)+a*.79)
     m.updateMatrix();drift.setMatrixAt(j,m.matrix)
     if(j<sparks.count){
       m.position.set(x+.31*cos(a*.65),.16+2.7*raw+.078*cos(a*2),z)
       m.scale.setScalar((.009+.007*sin(a*2.13))*open);m.updateMatrix();sparks.setMatrixAt(j,m.matrix)
     }
   })
   drift.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true
 }
}

function glaze(p,x,z,slot){
 const body=group(p,x,0,z)
 const profile=[[.284,.048],[.29,.032],[.323,.053],[.342,.115],[.388,.251],[.413,.27],[.429,.294],[.419,.315],[.366,.321],[.355,.298],[.349,.222]]
 shape(body,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),44),[0x166477,0xad4632,0x644b99][slot],0,0,0)
 disc(body,0x503443,0,.293,0,.361,.027,.344,40)
 for(const [rad,y] of [[.315,.062],[.379,.216],[.427,.297]])flat(body,0xfac989,0,y,0,rad,.012,44)
 for(let j=0;j<20;j++){
   const a=j*tau/20,g=group(body,.363*sin(a),.149,.363*cos(a))
   g.rotation.order='YXZ';g.rotation.y=a;g.rotation.x=.27
   const petal=box(g,j%2?0xffcc66:cream,0,0,0,.056,.056,.013)
   petal.rotation.z=PI/4
 }
}
function terraceBase(p,beds){
 const rnd=seeded(791),g=group(p)
 shape(g,new T.SphereGeometry(1,60,22,0,tau,PI*.5,PI*.5),0x3d3b5a,0,-.38,0,3.58,2.37,3.58)
 disc(g,0x4a3045,0,-.253,0,3.63,.319,3.55,88)
 disc(g,0xac644b,0,-.07,0,3.55,.12,3.59,96)
 disc(g,0xd18662,0,.011,0,2.62,.019,2.62,82)
 // Handmade paving cut into offset bands around the plaza.
 for(let row=0;row<8;row++){
   const inner=.017+row*.316,outer=inner+.307,n=6*(row+1)
   for(let j=0;j<n;j++){
     const a=(j+(row%2)*.5)*tau/n
     const col=[0xc07b60,0xe8a876,0xe4a77d,0xe29d70,0xd98e6f,0xd7966e][~~(rnd()*6)]
     const tile=shape(g,new T.RingGeometry(inner,outer,6,1,a,(tau-.07)/n),col,0,.025+rnd()*.002,0)
     tile.rotation.x=-PI/2
   }
 }
 for(const [rad,y] of [[.91,.032],[.95,.032],[2.522,.04],[2.576,.05],[3.516,.043],[3.603,-.162],[3.562,-.365],[3.24,-1.35]])flat(g,0xffce7c,0,y,0,rad,.015,92)
 for(let k=0;k<96;k++){
   const a=tau*k/96
   const arc=group(g,sin(a)*3.58,-.03,cos(a)*3.58)
   arc.rotation.y=a
   box(arc,k%2?blue:0x276971,0,0,0,.227,.151,.13)
   box(arc,k%3?cream:0xffb455,0,-.01,.074,.063,.063,.014).rotation.z=PI/4
 }
 // Terraced river walls, vines, roots and tiny lights below the water.
 for(let k=0;k<35;k++){
   const a=k*tau/35,size=.18+.17*rnd()
   const rock=group(g,sin(a)*3.47,-.62,cos(a)*3.47)
   rock.rotation.y=a
   const length=.38+.5*rnd()
   stone(rock,[0x243552,0x533758,0x644360,0x834c59][k%4],0,-length*.37,-.17,size*1.53,length,size)
   if(k%4===0)disc(rock,gold,.1,-.07,.034,.023,.091,.024)
   const span=.36+rnd()*.87
   for(let j=0;j<11;j++){
     const f=j/11,y=-span*f+.342,z=.167-f*f*.31,x=.062*sin(f*5+k)
     const r=.16-.091*f
     const l=stone(rock,j%3?0x246565:0x699557,x,y,z,r,r*.58,r*.7)
     l.rotation.z=sin(j*1.87)*.54
     if(j%3===1)stone(rock,j%2?0xd081f4:0xf299ba,x+.067,y,z+.063,.047,.055,.044)
   }
 }
 for(let k=0;k<14;k++){
   const a=(k-6.5)*.257
   if(Math.abs(a)<.53||Math.abs(a)>1.18)continue
   const low=group(g,sin(a)*3.51,-.716,cos(a)*3.51);low.rotation.y=a
   box(low,0x382a41,0,0,0,.26,.362,.039)
   box(low,0xfbb363,0,0,.036,.198,.324,.032)
   for(const k of [-1,1])box(low,wood,k*.053,0,.071,.013,.34,.016)
   halo(low,0xff922f,.92,0,0,.23,.54)
 }
 for(let k=-5;k<=5;k++)box(g,k%2?0x8f5236:0x724136,k*.158,.089,3.20,.153,.095,1.264)
 for(const k of [-1,1])for(const z of [2.61,3.74]){
   disc(g,wood,.841*k,.057,z,.064,.55,.072,9)
   disc(g,honey,.841*k,.264,z,.072,.054,.072,11)
 }
 beds.forEach((x,k)=>glaze(g,x,1.29,k))
 for(const side of [-1,1]){
   const porch=group(g,side*2.748,.041,-.44)
   porch.rotation.y=-side*.88
   box(porch,0xf2bc72,0,-.025,0,1.41,.136,1.68)
   house(porch,0,.04,-.234,1.14,1.35,side===-1?0x167984:0xd06350)
   for(let j=-1;j<=1;j++)halo(porch,0xffb455,.98,j*.343,.81,.271,.46)
   light(porch,0,1.49,.387,.69)
   flowerBox(porch,0,.516,.291,1.013,rnd)
   for(const wall of [-1,1]){
     const sideView=group(porch,wall*.587,0,-.27)
     sideView.rotation.y=wall*PI/2
     arch(sideView,0,.346,0,.363,.793,cream)
     box(sideView,wood,0,.596,.02,.343,.521,.047)
     box(sideView,honey,0,.613,.044,.281,.442,.021)
     box(sideView,wood,0,.618,.059,.024,.483,.023)
     flowerBox(sideView,0,.331,.059,.47,rnd)
   }
   const post=group(g,side*2.143,.051,2.118)
   disc(post,wood,0,.3,0,.042,.72,.066,10)
   light(post,0,.69,0,1.03)
 }
 // The central arch picks up the cream masonry of the aqueduct in Tejados.
 arch(g,0,.03,-1.92,1.42,2.06,cream)
 for(const k of [-1,1]){
   const r=group(g,k*1.259,0,-1.991)
   arch(r,0,.022,0,.821,1.44,0xd29265)
   box(r,0xa9563f,0,1.539,0,1.19,.08,.46)
   light(r,0,1.14,0,.88)
 }
 const lights=[V(-2.42,2.84,-1.17),V(.179,2.332,-1.415),V(2.48,2.97,-1.31)]
 garland(g,lights[0],lights[1],.42,10,rnd);garland(g,lights[1],lights[2],.334,10,rnd)
 for(let j=0;j<48;j++){
   const a=tau*j/48
   const tile=group(g,.78*cos(a),.036,.78*sin(a))
   tile.rotation.y=PI*.25-a
   box(tile,j%2?0x4d7671:0xffd18b,0,0,0,.071,.012,.071)
 }
 fix(g)
}


// The channel is fed from behind the aqueduct and empties into the heavens.
// A continuous longitudinal parameter moves the glints and cast-off petals.
function riverOfStars(p){
 const v=[],uv=[],c=[],f=[]
 function band(columns,rows,point){
   const base=v.length/3
   for(let j=0;j<=columns;j++)for(let k=0;k<=rows;k++){
     const {xyz,st,color}=point(j/columns,k/rows)
     v.push(...xyz);uv.push(...st);c.push(...color)
     const a=base+j*(rows+1)+k,b=a+rows+1
     if(j<columns&&k<rows)f.push(a,a+1,b,b,a+1,b+1)
   }
 }
 band(216,10,(x,y)=>{
   const a=x*tau,r=2.525+y*1.056
   return {xyz:[r*sin(a),.04+.007*sin(12*a+y*7.33),r*cos(a)],st:[x*19,y],color:[1,1,1]}
 })
 for(const d of [-1,1]){
   band(35,19,(q,t)=>{
     const a=d*(.373+.137*q)+.008*sin(t*4)
     const r=3.572+t*.572
     const h=2.82*(.84+.13*cos(q*11.2)+.041*sin(q*26.))
     const opacity=(1-fade(t,.46,1))*(.57+.19*sin(q*44)+.18*sin(q*17))
     return {xyz:[r*sin(a),.057-h*t*t+.052*t,r*cos(a)],st:[q*1.6,1.06+t],color:[.4+.3*t,.79,opacity]}
   })
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(f)
 const material=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,
   uniforms:{cascadeTime:{value:0},seedPulse:{value:0}},
   vertexShader:`varying vec2 st;varying vec3 dye;
     void main(){st=uv;dye=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;varying vec3 dye;uniform float cascadeTime,seedPulse;
    void main(){
     float t=cascadeTime;
     float a=st.x+.041*sin(19.*st.y-2.73*t+7.*st.x);
     float b=st.y+.013*cos(a*44.+t);
     float w=.5+.5*sin(12.*a-2.*t+.67*sin(a*31.+18.*b-t)+3.*b);
     float caustic=pow(w,6.)*(.51+.49*sin(29.*b+1.7*t+a*5.));
     float edge=pow(abs(2.*st.y-1.),7.);
     vec3 water=mix(vec3(.008,.081,.143),vec3(.014,.35,.384),.28+.36*w+.36*b);
     water=mix(water,vec3(.25,.115,.39),.43+.34*sin(a*4.37+t*.18+w));
     water+=vec3(.51,.81,.77)*(caustic*.59+.31*edge);
     float lamp=pow(.5+.5*cos(7.28*a+.19*w),18.)*(.47+.32*sin(32.*b+2.*t+.66*a));
     water+=vec3(1.,.46,.075)*lamp*(1.01+seedPulse);
     if(st.y>1.04){
       float curtain=pow(.5+.5*cos(53.*a-2.*st.y),4.);
       water=mix(vec3(.06,.35,.49),vec3(.78,.65,1.),curtain+.41*caustic);
       gl_FragColor=vec4(water,dye.z);
     }else gl_FragColor=vec4(water,.99);
     #include <colorspace_fragment>
    }`
 })
 const mesh=new T.Mesh(geo,material);p.add(mesh)
 const rnd=seeded(23),n=294,fallen=petals(p,n,rnd),tmp=new T.Object3D()
 const list=Array.from({length:n},()=>[rnd()*tau,rnd()*.927,.024+rnd()*.041])
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),lit(0xffdfb6),110)
 p.add(drops);drops.frustumCulled=false
 return (t,pulse)=>{
    material.uniforms.cascadeTime.value=t
    material.uniforms.seedPulse.value=pulse
    for(const [j,[a0,k,r]] of list.entries()){
      const a=a0+t*.079+.02*sin(t+j),radius=2.593+k*.88+.034*sin(2*t+j*114)
      tmp.position.set(sin(a)*radius,.065+.01*sin(5*a+t),cos(a)*radius)
      tmp.rotation.set(-PI*.5+.08*sin(j+t),0,j+.3*t)
      tmp.scale.setScalar(r);tmp.updateMatrix();fallen.setMatrixAt(j,tmp.matrix)
      if(j>=110)continue
      const q=((t*(.69+.12*k)+j*.78091)%1),angle=(.329+.22*k)*(j%2?1:-1)
      tmp.position.set((3.611+q*.64)*sin(angle),.094-3.02*q*q,(3.612+q*.64)*cos(angle))
      const size=.014*(1-fade(q,.5,1))
      tmp.scale.set(size,size*(1+1.31*q),size);tmp.updateMatrix();drops.setMatrixAt(j,tmp.matrix)
    }
    fallen.instanceMatrix.needsUpdate=drops.instanceMatrix.needsUpdate=true
 }
}

// A local bakery seal in the paving, visible where the three pots meet.
export function jacarandaCourt(p,update,beds,compact=false){
 terraceBase(p,beds)
 const run=riverOfStars(p),plant=nursery(true,compact)
 const grove=[
   plant(p,-1.997,.018,-.998,3.92,4),
   plant(p,1.91,.018,-1.197,3.81,11),
   plant(p,-1.125,.012,-2.23,2.733,15),
   plant(p,1.142,.012,-2.43,2.62,19)
 ]
 const glow=halo(p,0xffbd54,2.52,0,1.112,-2.545,.49)
 const rnd=seeded(28798)
 const fallen=petals(p,470,rnd),m=new T.Object3D()
 for(let j=0;j<fallen.count;j++){
    const a=rnd()*tau,d=2.46*Math.sqrt(rnd())
    m.position.set(cos(a)*d,.048+rnd()*.011,sin(a)*d)
    m.rotation.set(-1.52+.09*rnd(),0,rnd()*tau)
    m.scale.setScalar(.024+.047*rnd());m.updateMatrix();fallen.setMatrixAt(j,m.matrix)
 }
 const rays=[]
 for(const [x,y,z] of [[-1.92,2.69,-.427],[1.71,2.86,-.39],[-1.35,3.02,-1.259],[2.1,2.775,-.94]]){
   const s=halo(p,0xffbc93,1.21,x,y,z,.34);rays.push(s)
 }
 update.push((s,t)=>{
   const breath=(s.charge||0)+.3*s.hit
   run(t,breath)
   glow.material.opacity=.41+.09*sin(1.43*t)+.1*s.hit
   grove.forEach(g=>g.tick(t,breath))
   rays.forEach((light,k)=>light.material.opacity=.3+.13*sin(t*1.5+k)+.15*breath)
 })
}

// Anchor every garden to the spherical floor. Tree crowns lift into view as the
// children arrive and dip out of the way when the camera passes under a branch.
export function* orchard(globe,point,animate,compact=false){
 const rnd=seeded(793),nurseryTree=nursery(false,compact),grove=[]
 for(let j=0;j<14;j++){
   if(j<4)yield
   const x=(j+.612)*R*tau/14,z=-1.48-.61*cos(j*1.9)
   const spot=point(globe,4,x,z)
   const tree=nurseryTree(spot,0,.014,0,j%3===0?3.72:2.8+.51*rnd(),j)
   const height=tree.tree.scale.x*.93
   grove.push({x,z,spot,tree,height})
 }
 // A pair of sentinels frame the landing instead of sitting on the walking line.
 for(const sign of [-1,1]){
   const x=2.911*sign,z=.314*sign
   const spot=point(globe,4,x,z)
   const tree=nurseryTree(spot,0,.035,0,sign<0?3.14:3.44,sign<0?5:9)
   grove.push({x,z,spot,tree,height:tree.tree.scale.x})
 }
 const booths=group(globe)
 const terraceDoor=landmarks(4,'globe').find(n=>n.id==='hatch')
 for(let j=0;j<11;j++){
   if(j%3===0)yield
   const x=(j+.065)*R*tau/11
   const clearsBakeryDoor=Math.abs(wrap(x-terraceDoor.x))<1.38&&Math.abs(-2.935-terraceDoor.z)<.76
   if(clearsBakeryDoor){
     // Leave the arched landing readable. Low cantera pavers and corner beds
     // continue the walking lane without occupying the doorway volume.
     const landing=point(booths,4,x,-2.935)
     const count=compact?3:5
     for(let k=0;k<count;k++){
       const z=(k-(count-1)/2)*.23
       stone(landing,k%2?0xc18e72:0xd6a982,0,.035,z,.55,.048,.174)
     }
     for(const side of [-1,1])pot(landing,side*.79,.012,-.03,.48,true)
     continue
   }
   const kiosk=point(booths,4,x,-2.935)
   kiosk.rotateY(-.28+.58*rnd())
   const h=1.15+rnd()*.48
   house(kiosk,0,-.082,0,1.48,h,[0x157979,0xd8844a,0xb75954,0xffbd68][j%4])
   halo(kiosk,0xff9d3c,1.34,-.22,h*.5,.647,.56)
   for(const s of [-1,1]){
     const archway=group(kiosk,s*.46,0,.569)
     arch(archway,0,0,0,.56,h*.826,cream)
   }
   light(kiosk,.01,h*.89,.851,.73)
 }
 for(let j=0;j<6;j++){
   const x=(j+.08)*tau
   const porch=point(booths,4,x,-2.57)
   garland(porch,V(-2.1,2.072,.19),V(2.14,2.31,.122),.42,9,rnd)
 }
 for(let j=0;j<112;j++){
   const x=tau*R*j/112,n=point(booths,4,x,channel(x)+(j%2?-1:1)*(halfStream(x)+.09))
   if(Math.abs(wrap(x))<.66)continue
   const size=.067+.051*rnd()
   stone(n,0x685166,0,.022,0,size,.062,size*.8)
   if(j%3===1)stone(n,j%2?0xef98ec:0xf0b264,.047,.073,0,.061,.059,.051)
 }
 // Flat stepping stones let the painted alley cross the river without hiding it.
 for(let j=-2;j<=2;j++){
   const n=point(booths,4,.107*sin(j*2.1),channel(0)+.182*j)
   const slab=disc(n,j%2?0xc78c79:0xddae8d,0,.052,0,.174,.049,.183,10)
   slab.scale.set(1.21,1,.724)
 }
 yield
 fix(booths)
 animate.push((r,t)=>{
   const angle=r.sideView?-.29:r.turn+(r.view===3?1.18:0)
   for(const {x,z,spot,tree,height} of grove){
     const dx=wrap(x-r.x),dz=z-r.z,side=dx*cos(angle)-dz*sin(angle),depth=dx*sin(angle)+dz*cos(angle)
     const avoid=fade(depth,-.69,.63)*(1-fade(Math.abs(side),.38,2.33))
     const weight=r.panorama?1:fade(Math.hypot(dx,dz),.31,1.24)*(1-avoid)
     spot.visible=!!r.panorama||Math.abs(dx)<(compact?8.4:10.9)&&weight>.037
     if(!spot.visible)continue
     tree.tree.scale.setScalar(height*(.028+.972*weight))
     tree.tick(t)
   }
 })
}


function loaf(p,x,y,z,r){
 const g=group(p,x,y,z);g.scale.setScalar(r)
 shape(g,new T.SphereGeometry(1,16,9),0xdd893a,0,0,0,.41,.201,.207)
 for(let k=-1;k<=1;k++){
   const score=new T.CatmullRomCurve3([V(-.07+k*.188,.137,.126),V(.01+k*.188,.187-.018*k*k,.058),V(.074+k*.188,.167,-.058)])
   shape(g,new T.TubeGeometry(score,7,.022,5,false),cream,0,0,.019)
 }
}
function flowerBox(g,x,y,z,w,rnd){
  box(g,0xb46541,x,y,z,w,.125,.133)
  box(g,0x457c7d,x,y+.034,z+.065,w+.03,.046,.036)
  for(let k=-4;k<=4;k++){
    const X=x+k*w/10,Y=y+.09+rnd()*.07
    const stalk=stone(g,k%2?0x345d4d:0x437958,X,Y,z,.051,.14,.049)
    stalk.rotation.z=rnd()-.5
    stone(g,[0xe482be,0xad73e2,0xfcaa86][(k+4)%3],X,Y+.068,z+.041,.062,.063,.048)
  }
}
export function bakeryFront(p){
 const rnd=seeded(595)
 const g=group(p,0,0,-.605)
 for(const s of [-1,1]){
    const x=s*1.162
    box(g,0xbf6854,x,.941,-.231,.933,1.94,.61)
    for(const h of [.106,.216,1.866])box(g,0xf1b36c,x,h,.112,.94,.058,.11)
    arch(g,x,.636,.147,.47,1.002,0xf5cea0)
    box(g,0x392544,x,.991,.151,.442,.68,.04)
    box(g,0xffb85a,x,.991,.181,.381,.62,.04)
    box(g,wood,x,.986,.22,.038,.642,.034)
    box(g,wood,x,.982,.24,.433,.034,.04)
    halo(g,0xffbf6a,.85,x,1.01,.263,.63)
    flowerBox(g,x,.633,.278,.648,rnd)
    light(g,x,1.744,.316,.76)
 }
 for(let j=0;j<29;j++){
   const xx=(j-14)*.113
   link(g,j%4===1?0xcd5941:0xb94834,[xx,1.982,.38],[xx,2.204,-.536],.069,.069,8)
 }
 box(g,wood,0,2.006,-.134,3.45,.122,.72)
 const plaque=group(g,0,2.24,.376)
 box(plaque,0x693844,0,-.013,0,1.22,.52,.107)
 box(plaque,0x196673,0,-.013,.062,1.14,.447,.045)
 loaf(plaque,0,.016,.15,.856)
 halo(plaque,0xffb445,1.21,0,.07,.19,.4)
}
export function bakeryInterior(p){
 const g=group(p),rnd=seeded(7321)
 // The arched firebox and shelves stay beyond the player’s path.
 const oven=group(g,0,1.322,-3.404)
 box(oven,0x865245,0,.948,0,2.077,2.07,.786)
 box(oven,0xdb9464,0,.612,.055,2.38,.119,1.19)
 shape(oven,new T.SphereGeometry(1,22,10,0,tau,0,PI*.5),0xab5639,0,1.852,.015,1.041,.926,.621)
 disc(oven,0x553040,0,2.855,0,.216,.693,.288,12)
 box(oven,0x321833,0,1.128,.421,1.29,.936,.082)
 arch(oven,0,.662,.474,1.28,1.431,0xe6b47b)
 for(let j=-3;j<=3;j++){
   const fire=stone(oven,j%2?0xffbb51:0xfd7936,.166*j,.735+.12*rnd(),.515,.126,.247+.146*rnd(),.095)
   fire.rotation.z=rnd()-.5
 }
 const warmth=halo(oven,0xff8a26,3.9,0,.998,.657,.96)
 for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const y=.461+.601*j
      const shelf=group(g,side*2.364,1.399+y,-3.471)
      box(shelf,wood,0,0,0,2.184,.097,.734)
      box(shelf,0xe89849,0,.014,.369,2.212,.051,.054)
      for(let k=-1;k<=1;k++){
        const bread=group(shelf,k*.69,.161,.167);bread.rotation.y=(rnd()-.5)*.64
        const scale=.708+.132*rnd()
        if(k!==0||j===1||!piece(bread,'panera',0,-.112,-.14,.542))loaf(bread,0,0,0,scale)
      }
    }
    flowerBox(g,side*2.34,3.682,-3.276,1.961,rnd)
    garland(g,V(0,4.67,-2.48),V(side*4.94,4.341,-2.391),.59,16,rnd)
    for(let j=0;j<6;j++){
      const z=-1.93+j*.614,x=side*(4.788+rnd()*.32)
      const p=group(g,x,.76-.2*z,z)
      disc(p,0x914645,0,.179,0,.203,.4,.14,13)
      for(let k=0;k<13;k++){
        const a=tau*k/13,b=stone(p,k%3===1?0x176e59:0x478458,.19*cos(a),.559,.19*sin(a),.051,.306,.065)
        b.rotation.z=-cos(a)*.649;b.rotation.x=sin(a)*.649
        stone(p,k%3?0xaa68cf:0xefadf8,.263*cos(a),.78+rnd()*.132,.263*sin(a),.079,.08,.078)
      }
    }
 }
 fix(g)
 const dust=new T.InstancedMesh(new T.SphereGeometry(.011,6,4),lit(0xffcf82),57)
 p.add(dust)
 const m=new T.Object3D()
 return (r,t)=>{
   warmth.material.opacity=.84+.12*sin(t*4.174)+.06*sin(t*11.51)
   for(let j=0;j<dust.count;j++){
      const f=(j*.718+t*.18)%1
      m.position.set((j%2?1:-1)*.462*sin(j*3.25+f),2.1+f*1.4,-2.87+.15*sin(t*.72+j))
      m.scale.setScalar(.95*sin(f*PI));m.updateMatrix();dust.setMatrixAt(j,m.matrix)
   }
   dust.instanceMatrix.needsUpdate=true
 }
}


// Two tiny banks sit on the mirror plane. They move past the course, never
// through the actor silhouettes. Their reflection uses the same render pass.
export function jacarandaBanks(scene,compact=false){
 const bank=group(scene),plant=nursery(false,true)
 const points=[]
 for(let j=0;j<2;j++){
   const side=j?1:-1
   const inlet=group(bank),shelf=group(inlet)
   const earth=shape(shelf,new T.SphereGeometry(1,32,9),0x3b3352,0,-.21,0,1.49,.37,.69)
   shape(shelf,new T.SphereGeometry(1,29,8),0x36565a,0,-.128,0,1.373,.374,.63)
   const tree=plant(inlet,0,.119,.076,2.24+.16*j,j*5+1)
   for(let q=-6;q<7;q++){
     const x=q*.203
     const y=.146-.17*x*x
     stone(shelf,q%2===0?0x477d62:0x1a4859,x,y,.36,.221,.132,.22)
     stone(shelf,q%3===0?0xe8adf1:0x905cc6,x-.023,y+.099,.41,.11,.101,.118)
   }
   const lamp=group(shelf,-side*.97,.047,-.085)
   disc(lamp,wood,0,.354,0,.037,.783,.05,9)
   light(lamp,0,.774,0,.91)
   fix(shelf)
   points.push({inlet,tree,side})
 }
 return (j,cam,t,c)=>{
   const incoming=j.to===4&&j.leg!=='choose'
   const departing=j.from===4
   bank.visible=j.medium==='water'&&(incoming||departing)
   if(!bank.visible)return
   const k=j.still?.42:incoming?fade(j.u,.025,.972):1-fade(j.u,0,.74)
   const height=Math.tan(cam.fov*PI/360)
   points.forEach(({inlet,side,tree},idx)=>{
     const z=c*(-1.354+.804*k-.124*idx)
     const half=(c-z)*height
     const wide=half*cam.aspect
     const scale=Math.min(1.12,wide*.165,half*.201)
     const out=wide*(.845+.24*(1-k))+(1-k)*scale*1.35
     inlet.scale.setScalar(scale)
     inlet.position.set(cam.position.x*.69+side*out,0,z)
     tree.tick(t)
   })
 }
}


// The two ends of the globe are little lakes. Their masonry follows the
// geodesic down to the water. Each end has a different landmark and boat.
export function* polarGardens(globe,point,animations,compact){
 const rnd=seeded(203),tree=nursery(false,true),radius=R+.425
 const surface=(x,z)=>Math.sqrt(Math.max(.05,radius*radius-x*x-z*z))
 for(const sign of [-1,1]){
   yield
   const end=group(globe)
   end.rotation.x=sign*PI/2
   const lake=new T.SphereGeometry(radius,92,30,0,tau,0,.644)
   const uv=lake.attributes.uv,pos=lake.attributes.position
   for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getX(j),pos.getZ(j))
   const water=new T.ShaderMaterial({
     uniforms:{pondTime:{value:0},hue:{value:sign}},
     side:T.DoubleSide,
     vertexShader:`varying vec2 st;
       void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 st;uniform float pondTime,hue;
     void main(){
       float t=pondTime;
       float d=length(st),a=atan(st.y,st.x);
       float k=.5+.5*sin(13.*d-t*2.+sin(13.*a-t*.35)*.75+.56*cos(st.y*16.+st.x*4.7+t));
       float w=.5+.5*cos(33.*a+d*4.8+cos(t+st.x*9.));
       float stars=pow(max(0.,w*k),3.)*(.48+.52*k);
       vec3 blue=vec3(.007,.046,.133)+vec3(.019,.04,.013)*hue;
       vec3 color=mix(blue,vec3(.044,.35,.367),smoothstep(.55,4.1,d)*.66+.11*k);
       color=mix(color,vec3(.221,.086,.34),.32+.29*sin(4.*a+cos(d*2.+t*.39)));
       color+=vec3(.47,.91,1.)*(.35*stars+.06*k);
       color+=vec3(.88,.374,.065)*(.38+.24*w)*exp(-abs(d-1.24)*5.1);
       gl_FragColor=vec4(color,1.);
       #include <colorspace_fragment>
     }`
   })
   end.add(new T.Mesh(lake,water))
   const shore=group(end)
   // A path of arches from the flower fields to the centre, with an outer balustrade.
   const path=group(shore)
   path.rotation.y=sign>0?-.45:.73
   for(const k of [-1,1]){
     for(let j=0;j<4;j++){
        const x=k*(1.21+.701*j),loc=surface(x,0),archway=group(path,x,loc-.145,0)
        archway.rotation.z=-Math.asin(x/radius)
        arch(archway,0,0,0,.549,.675,0xe8a273)
        box(archway,0xaf573b,0,.754,0,.829,.117,.583)
        for(const side of [-1,1]){
          link(archway,0xe5a360,[-.42,.86,side*.244],[.42,.86,side*.244],.043)
          box(archway,0xf7b56e,0,.869,side*.24,.089,.24,.094)
          if(j%2===0&&side>0)light(archway,0,1.037,.24,.68)
        }
     }
   }
   // Windowed octagon and a tiny tiled cap.
   const court=group(shore,0,radius-.129,0)
   disc(court,0x773f43,0,.28,0,1.064,.68,1.27,24)
   disc(court,0xf3b36f,0,.657,0,1.113,.152,1.001,24)
   flat(court,0xffdf89,0,.752,0,.976,.045)
   for(let j=0;j<14;j++){
      const a=tau*j/14
      const sill=group(court,.947*cos(a),.731,.947*sin(a));sill.rotation.y=PI/2-a
      if(j%4===0)light(sill,0,.231,0,.75)
      else{
        stone(sill,0x29584b,0,.109,0,.26,.126,.16)
        for(let k=-1;k<=1;k++)stone(sill,j%3===0?0xd69afb:0xfb976b,.103*k,.19,.074,.082,.078,.084)
      }
   }
   if(sign>0){
     disc(court,0xffc499,0,1.34,0,.353,1.21,.613,12)
     for(const h of [.86,1.442,1.92])disc(court,0xa44834,0,h,0,.717-.14*h,.113,.73-.14*h,12)
     disc(court,sun,0,2.175,0,.323,.52,.383,12)
     for(let j=0;j<8;j++){
       const a=j*tau/8
       link(court,0x5f4042,[.361*cos(a),1.963,.361*sin(a)],[.31*cos(a),2.418,.31*sin(a)],.039)
     }
     disc(court,blue,0,2.578,0,.051,.396,.565,12)
     disc(court,honey,0,2.852,0,.018,.225,.061,7)
     halo(court,0xffb12b,2.89,0,2.171,.24,.94)
   }else{
     house(court,.11,.71,0,1.03,.998,0xcf663f,-.815)
     tree(end,-.46,radius+.571,.09,2.04,2)
   }
   for(let j=0;j<42;j++){
      const a=tau*j/42,r=3.751+.106*rnd(),h=surface(r,0)
      const g=group(shore,r*cos(a),h,r*sin(a))
      g.quaternion.setFromUnitVectors(V(0,1,0),g.position.clone().normalize())
      stone(g,j%2?0x4e4771:0x425274,0,.05,0,.426,.282,.344)
      stone(g,j%2?0x296d5e:0x20504c,0,.282,.028,.34,.29,.32)
      const shade=[0x804bae,0x9264cd,0xc27ded,0xeaaee4]
      for(let q=0;q<6;q++){
        const ang=q*2.4
        stone(g,shade[~~(rnd()*4)],.253*cos(ang),.421+rnd()*.137,.216*sin(ang),.152,.139,.144)
      }
      if(j%4===0)halo(g,0xffb447,.881,0,.491,0,.49)
   }
   yield
   fix(shore)
   yield
   // Reuse a few distant treetops without filling the walking view.
   const trees=[]
   for(let j=0;j<6;j++){
     const a=tau*(j+.51)/6
     const x=cos(a)*3.364,z=sin(a)*3.364
     const g=group(end,x,surface(x,z)-.08,z)
     g.quaternion.setFromUnitVectors(V(0,1,0),g.position.clone().normalize())
     trees.push(tree(g,0,0,0,1.18+rnd()*.611,j))
   }
   const boat=group(end),fold=group(boat)
   for(const d of [-1,1]){
     const side=group(fold,.101*d,0,0)
     side.rotation.z=d*.295
     box(side,d<0?ivory:honey,0,.026,0,.222,.087,.131)
   }
   shape(fold,new T.ConeGeometry(.117,.235,4),honey,0,.171,0)
   fix(fold)
   halo(boat,0xffcd77,.823,0,.113,0,.76)
   const wake=flat(boat,0xffdb8c,0,.009,0,.318,.009,24);wake.scale.y=.56
   const blooms=petals(end,192,rnd)
   const tmp=new T.Object3D()
   for(let j=0;j<192;j++){
      const a=j*2.4,r=1.39+rnd()*2.211,x=r*cos(a),z=r*sin(a)
      tmp.position.set(x,surface(x,z)+.021,z);tmp.rotation.set(-1.57,.054,a)
      tmp.scale.setScalar(.034+.044*rnd());tmp.updateMatrix();blooms.setMatrixAt(j,tmp.matrix)
   }
   blooms.instanceMatrix.needsUpdate=true
   animations.push((r,t)=>{
     // Only the far lens can see beyond the edge of the everyday paths.
     end.visible=!!r.panorama
     if(!end.visible)return
     water.uniforms.pondTime.value=t
     blooms.rotation.y=t*.034*sign
     const a=t*.125+sign*.83
     boat.position.set(2.354*cos(a),surface(2.354,0)+.057,2.354*sin(a))
     boat.rotation.y=-a-PI*.5;boat.rotation.z=.062*sin(t*2.67)
     wake.scale.x=1+.23*sin(t*2.7)
     trees.forEach(g=>g.tick(t))
   })
 }
}


// The stream becomes an orbit at the distant lens. Two currents meet just
// above the cottages, crossing behind the globe on the far side.
export function longExposure(parent){
 const paths=group(parent),rnd=seeded(323)
 paths.rotation.set(.01,.13,-.17)
 const sample=(a,offset)=>{
   const radius=10.86+offset+.106*sin(3*a)
   return [radius*cos(a),radius*sin(a),.636*sin(a*2.0-.85)+.32*cos(a*3)+.82*offset]
 }
 const thread=new T.MeshBasicMaterial({color:0xffc46a,transparent:true,opacity:.5,depthWrite:false})
 const blueThread=new T.MeshBasicMaterial({color:0xdebcff,transparent:true,opacity:.39,depthWrite:false})
 for(let n=0;n<3;n++){
   const points=Array.from({length:133},(_,j)=>sample(j*tau/132,n*.121))
   stroke(paths,n===1?thread:blueThread,points,n===1?.014:.01)
 }
 const n=218,specks=new T.InstancedMesh(new T.OctahedronGeometry(1),lit(0xffda9c),n)
 specks.frustumCulled=false;paths.add(specks)
 const seeds=Array.from({length:n},(_,j)=>{
   specks.setColorAt(j,new T.Color(j%2?0xffbef8:0xffeea7))
   return [rnd()*tau,rnd()*.44-.12,.018+rnd()*.027,.116+.164*rnd()]
 })
 const m=new T.Object3D(),p=petals(paths,52,rnd)
 return (r,t)=>{
   paths.visible=!!r.panorama
   if(!paths.visible)return
   for(const [j,[a0,d,s,f]] of seeds.entries()){
     const a=a0+t*f,radius=s*(.81+.45*cos(a*6+t))
     m.position.set(...sample(a,d));m.scale.setScalar(radius);m.updateMatrix()
     specks.setMatrixAt(j,m.matrix)
     if(j<p.count){
       m.scale.setScalar(s*2.66)
       m.position.set(...sample(a-.113,d-.113));m.rotation.set(.4*sin(a+t),a+.67*t,t*1.25+a);m.updateMatrix()
       p.setMatrixAt(j,m.matrix)
     }
   }
   specks.instanceMatrix.needsUpdate=p.instanceMatrix.needsUpdate=true
 }
}
