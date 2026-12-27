import {canalSteps,onTheSteps} from './final-channel.js'
import {seatAt} from './viento/seats.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { V, group, shape, blob, box, rod, tri, halo, lit, cast, seeded, lightweight, bake } from './art.js'

const { sin, cos, PI } = Math
const smooth = T.MathUtils.smoothstep

// The backdrop stands at the far shore. Its lower edge meets its own reflection.
function dawn(scene, plate, grain) {
  const sky = shape(scene, new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { backdrop: {value:plate}, grain: {value:grain}, span: {value:60}, time: {value:0} },
    vertexShader: `
      varying vec2 st;
      void main(){
        st = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      uniform sampler2D backdrop,grain;
      uniform float span,time;
      void main(){
        vec2 q = st * vec2(span,33.);
        vec2 uv = vec2(.5+q.x/(2.*span), .19+q.y/22.);
        vec3 sky = texture2D(backdrop,uv).rgb;
        vec2 p = q - vec2(-.105*span,6.);
        float r = length(p);
        // Wind combs two layers of cirrus across the painted mountains.
        vec2 air = (q+vec2(.17*time,0.))*vec2(.35,2.8)/128.;
        float veil = texture2D(grain,air).r;
        float wisps = texture2D(grain,air*2.7-vec2(.0008*time,0.)).r;
        float cloud = smoothstep(.54,.86,.67*veil+.33*wisps)*smoothstep(3.8,7.4,q.y);
        sky += mix(vec3(.54,.15,.058),vec3(.095,.026,.073),smoothstep(6.,10.,q.y))*cloud;
        sky += vec3(1.,.25,.052)*(.53*exp(-r*.18)+.72*exp(-r*.56));
        sky += vec3(1.,.53,.11)*exp(-abs(p.y)*.68-abs(p.x)*.11)*.53;
        sky += vec3(.19,.095,.028)*exp(-abs(r-2.38)*5.);
        sky = mix(sky,vec3(1.,.94,.62),1.-smoothstep(1.54,1.59,r));
        sky += vec3(.48,.17,.07)*exp(-max(0.,q.y)*1.2);
        gl_FragColor = vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }), 0,0,-42, 60,33,1)
  return (x,aspect,time) => {
    sky.position.x=x
    sky.material.uniforms.time.value=time
    sky.scale.x=sky.material.uniforms.span.value=Math.max(31,aspect*18)
  }
}

function windTexture() {
  const rnd=seeded(312)
  const noise=new T.DataTexture(Uint8Array.from({length:16384},()=>rnd()*256),128,128,T.RedFormat)
  noise.minFilter=noise.magFilter=T.LinearFilter
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.needsUpdate=true
  return noise
}

function lake(scene,noise) {
  const water=new Reflector(new T.PlaneGeometry(180,56),{
    textureWidth:lightweight?384:768,textureHeight:lightweight?320:432,multisample:0,
    shader:{
      name:'GoldenLake',
      uniforms:{...Reflector.ReflectorShader.uniforms,grain:{value:null},time:{value:0},speed:{value:0},boat:{value:V()}},
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec2 shore;
        void main(){
          mirror=textureMatrix*vec4(position,1.);
          shore=(modelMatrix*vec4(position,1.)).xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D tDiffuse,grain;
        uniform float time,speed;
        uniform vec3 boat;
        varying vec4 mirror;
        varying vec2 shore;
        float n(vec2 p){return texture2D(grain,p/128.).r;}
        void main(){
          vec2 uv=mirror.xy/mirror.w;
          vec2 p=shore*vec2(2.3,16.);
          float a=n(p+vec2(.44,-1.12)*time);
          float b=n(p*1.9+vec2(-.65,.72)*time+a);
          float w=.6*a+.4*b;
          float nearBank=smoothstep(-40.,-2.,shore.y);
          vec2 q=shore-boat.xz;
          float d=length(q*vec2(.65,1.));
          float wake=abs(q.y)-.22+.23*q.x;
          float trail=speed*exp(-abs(wake)*5.+min(q.x,0.)*.44)*(1.-smoothstep(-.8,0.,q.x));
          float ring=sin(25.*d-5.*time+a)*exp(-d*1.52);
          float pier=length(shore-vec2(1.24,.14));
          float ripple=sin(21.*pier-3.1*time+a)*exp(-pier*1.42);
          vec2 shift=vec2(a-.5,3.*(w-.5)+.8*ring+.64*ripple)*(.003+.023*nearBank);
          vec3 reflected=texture2D(tDiffuse,uv+shift).rgb;
          float shimmer=exp(-abs(uv.x-.565+(b-.5)*.115)*9.);
          float stroke=smoothstep(.54,.86,w);
          vec3 gold=mix(vec3(.35,.068,.087),vec3(.99,.41,.055),.2+.8*w);
          vec3 lake=mix(gold,vec3(.028,.066,.14),nearBank*(.37+.63*smoothstep(0.,4.,shore.y)));
          vec3 col=mix(lake,reflected,.52+.28*nearBank);
          col+=vec3(1.,.47,.076)*shimmer*(.31+.54*w);
          col+=vec3(1.,.77,.27)*stroke*(.16+1.9*shimmer);
          col+=vec3(1.,.77,.39)*(.98*max(0.,ring)+trail)*(.25+w);
          col+=vec3(.97,.56,.29)*max(0.,ripple)*(.25+w);
          col*=1.-.44*exp(-d*d*4.);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    }
  })
  // Keep the reflection buffer compatible with mobile WebGL 2 without float attachments.
  water.getRenderTarget().texture.type=T.UnsignedByteType
  water.rotation.x=-PI/2
  water.position.z=-14
  scene.add(water)
  const u=water.material.uniforms
  u.grain.value=noise
  return (time,hull,speed)=>{
    u.time.value=time
    u.boat.value.copy(hull.position)
    u.speed.value=speed
  }
}

// Draw static architecture and foliage in two batches, preserving the lanterns' unlit colors.
function batch(root) {
  root.updateMatrixWorld(true)
  const parts=[[],[]]
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
    g.deleteAttribute('uv')
    g.applyMatrix4(mesh.matrixWorld)
    const rgb=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)mesh.material.color.toArray(rgb,i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    parts[mesh.material.isMeshBasicMaterial?1:0].push(g)
  })
  root.clear()
  const options={side:T.DoubleSide,vertexColors:true}
  shape(root,mergeGeometries(parts[0]),new T.MeshStandardMaterial(options),0,0,0)
  shape(root,mergeGeometries(parts[1]),new T.MeshBasicMaterial(options),0,0,0)
}

function island(scene) {
  const root=group(scene),foliage=group(scene),rnd=seeded(737)
  const wood=0x582838,tile=0xb74a31,light=lit(0xffdb71),wick=lit(0xfff4b2)
  const rock=new T.IcosahedronGeometry(1,0)
  const leaf=(p,color,...args)=>shape(p,rock,color,...args)
  blob(root,0x40304b,2.22,-.31,-3.62,3.53,.77,2.15)
  blob(root,0x326360,2.22,.14,-3.62,3.37,.31,2.04)
  for(let i=0;i<46;i++){
    const a=2*i*PI/46,x=2.22+3.21*cos(a),z=-3.62+1.87*sin(a)
    leaf(root,[0x624257,0x423752,0xa56a64][i%3],x,.055,z,.24+.34*rnd(),.18+.14*rnd(),.36)
    if(x>1&&x<2.7)continue
    leaf(root,[0x185864,0x428264,0x90a148][i%3],x,.31,z,.36,.19+rnd()*.12,.33)
    for(let j=0;j<6;j++){
      leaf(foliage,[0xff9052,0xffc034,0xe04645][j%3],x+rnd()*.44-.22,.44+rnd()*.16,z+rnd()*.34,.07,.06,.065)
    }
  }

  const house=group(root,2.25,.41,-3.94)
  house.rotation.y=-.20
  box(house,0xe68849,0,1,0,2.96,2.02,1.88)
  box(house,0xb14337,0,.16,0,3,.33,1.94)
  box(house,wood,0,2,0,3.32,.15,2.37)
  for(const sign of [-1,1]){
    tri(house,0xdf854a,1.47*sign,2,-1,1.47*sign,2,1,1.47*sign,2.65,0)
    for(let k=0;k<28;k++){
      const x=-1.66+k*.123
      rod(house,[tile,0xc45536,0xa6392a,0xe0703d][k%4],V(x,2.04,sign*1.23),V(x,2.72,0),.08,.079,7)
    }
  }
  rod(house,tile,V(-1.79,2.73,0),V(1.79,2.73,0),.105)
  box(house,0xc26945,.84,2.72,-.37,.33,1.1,.38)
  box(house,tile,.84,3.26,-.37,.44,.11,.49)
  // A recessed arch edged in alternating pieces of painted clay.
  const door=group(house,-.32,0,.97)
  box(door,wood,0,.55,0,.94,1.11,.12)
  shape(door,new T.CircleGeometry(.47,24),wood,0,1.1,.06)
  box(door,light,0,.56,.07,.78,1.09,.03)
  shape(door,new T.CircleGeometry(.39,24,0,PI),light,0,1.10,.086)
  for(let j=0;j<15;j++){
    const a=(j+.5)*PI/15
    box(door,j%2?0xffce82:0xf5aa61,.55*cos(a),1.10+.55*sin(a),.04,.17,.105,.2).rotation.z=a
  }
  for(const side of [-1,1]){
    box(door,0xfabe74,side*.55,.55,.04,.17,1.1,.2)
    box(door,0x1a6570,side*.55,.13,.04,.22,.26,.25)
  }
  box(door,0xf6c780,0,.04,.23,1.37,.12,.43)
  const window=group(house,.88,1.02,.97)
  box(window,wood,0,0,0,.77,.92,.1)
  box(window,light,0,0,.06,.62,.77,.04)
  box(window,wood,0,0,.09,.044,.82,.04)
  box(window,wood,0,0,.09,.65,.054,.04)
  box(window,0x1b6b6e,0,-.45,.09,.88,.11,.26)
  halo(scene,0xff9529,2.2,1.73,1.35,-2.47,.49)
  halo(scene,0xff9529,1.77,2.91,1.53,-2.52,.44)

  // Jacaranda clusters break the roof silhouette. The taller cypresses mark the far bank.
  for(const [x,z,height] of [[3.69,-4.7,4],[4.45,-3.94,3.25],[4.96,-3.35,2.47],[-.11,-4.52,2.64]]){
    rod(root,wood,V(x,.3,z),V(x,height*.65,z),.12,.067)
    for(let i=0;i<5;i++){
      const a=i*.25
      leaf(foliage,[0x113f4d,0x225c58,0x358271][i%3],x+.07*sin(8*a),.7+height*(.3+.54*a),z,.57-a*.29,height*.257,.5-a*.22)
    }
  }
  const trunk=V(.56,.34,-3.36),fork=V(.42,1.73,-3.36)
  rod(root,wood,trunk,fork,.19,.11)
  for(let i=0;i<8;i++){
    const a=i*2.4
    const tip=V(-.12+cos(a)*.84,2.51+rnd()*.87,-3.38+.71*sin(a))
    rod(root,wood,fork,tip,.093,.03)
    for(let j=0;j<14;j++){
      const x=tip.x+(rnd()-.5)*1.08,h=tip.y+rnd()*.57,z=tip.z+(rnd()-.5)*.86
      const pink=[0x702459,0xa62b78,0xd9447e,0xf37a96][Math.floor((h-tip.y)*6.95)]
      leaf(foliage,pink,x,h,z,.28+rnd()*.23,.24+rnd()*.17,.35).rotation.y=j
    }
  }
  let previous=V(-.27,2.56,-2.62)
  for(let i=1;i<=22;i++){
    const u=i/22
    const pin=V(-.27+u*4.67,2.56-.44*sin(PI*u)+u*.37,-2.62+.20*sin(PI*u))
    rod(root,wood,previous,pin,.012,.012,5)
    const {x,y,z}=pin
    if(i%2){
      const c=[0x1b9a9e,0xffbd3c,0xf25063,0xff9431][(i>>1)%4]
      box(root,c,x,y-.114,z,.18,.215,.017).rotation.z=.15*cos(PI*u)
      leaf(root,wick,x,y-.118,z+.013,.033,.047,.011)
    }else{
      blob(root,wick,x,y-.044,z,.042,.063,.042)
      halo(scene,0xff9526,.52,x,y-.064,z+.04,.85)
    }
    previous=pin
  }

  // The first piling is the mooring. Leave the near rail open to the arriving boat.
  const pier=group(root,1.80,0,.14)
  for(const side of [-1,1])box(pier,wood,side*.46,.21,-1.34,.135,.18,2.84)
  for(let i=0;i<16;i++){
    const z=-i*.179
    box(pier,[0xb16543,0xc08351,0xe19c5c,0xa2563b][i%4],0,.315,.01+z,1.28+rnd()*.05,.105,.171)
    for(const x of [-.418,.418])blob(pier,wood,x,.371,z,.017,.008,.017)
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*.56,z=-1.11*i
      const h=i===0&&side<0?.62:.91
      rod(pier,wood,V(x,-.35,z),V(x,h,z),.09,.082)
      rod(pier,0xbb7649,V(x,h,z),V(x,h+.035,z),.094)
      for(let k=0;k<3;k++){
        const y=h-.088-.029*k
        rod(pier,0xefbe7c,V(x,y,z),V(x,y+.024,z),.093)
      }
      if(i===1)continue
      if(i===0&&side<0)continue
      rod(pier,wood,V(x,h,z),V(x,h+.092,z),.133,.113,6)
      rod(pier,wick,V(x,h+.092,z),V(x,h+.344,z),.093,.119,6)
      rod(pier,wood,V(x,h+.344,z),V(x,h+.45,z),.174,.021,6)
      halo(scene,0xffae24,1.22,1.8+x,h+.21,z+.27,.93)
    }
    if(side>0){
      for(let i=0;i<2;i++){
        const start=V(.56,.79,-1.11*i),end=V(.56,.79,-1.11*(i+1))
        const path=new T.QuadraticBezierCurve3(start,V(.56,.38,start.z-.555),end)
        shape(pier,new T.TubeGeometry(path,10,.022,6,false),0xe7b978,0,0,0)
      }
    }
  }
  const lamp=new T.PointLight(0xff9c42,3,3.8)
  lamp.position.set(2.12,1.38,.22)
  scene.add(lamp)
  batch(root)
  // The higher the canopy, the farther it bends. Keep all moving leaves in one batch.
  bake(foliage)
  foliage.matrixAutoUpdate=false
  return t=>{
    const sway=.018*sin(1.48*t)+.008*sin(2.47*t)
    foliage.matrix.makeShear(0,0,sway,.009*cos(1.32*t),0,0)
    foliage.matrixWorldNeedsUpdate=true
  }
}

function glints(scene) {
  const rnd=seeded(71),count=lightweight?125:290
  const positions=new Float32Array(count*3)
  for(let i=0;i<count;i++){
    positions[3*i]=rnd()*15-9
    positions[3*i+1]=i%4===0?.2+rnd()*4.5:.05
    positions[3*i+2]=rnd()*10-5.6
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  const time={value:0},pixel={value:1}
  const field=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{time,pixel},blending:T.AdditiveBlending,depthWrite:false,transparent:true,
    vertexShader:`
      uniform float time,pixel;
      varying float light,air;
      void main(){
        vec3 p=position;
        float seed=position.x*21.3;
        p.x+=sin(seed+time*.73)*.23;
        air=step(.1,p.y);
        if(air>.5){
          p.x+=.51*cos(seed+time*.42);
          p.y+=.14*sin(seed+time*1.27)+.079*cos(2.3*time);
          p.z+=.29*cos(seed+time*1.1);
        }
        light=pow(.5+.5*sin(time*(1.3+.5*cos(seed))+seed),5.-3.*air);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(pixel*(32.+110.*light*light+104.*air)/gl_Position.w,1.,32.);
      }`,
    fragmentShader:`
      varying float light,air;
      void main(){
        vec2 q=abs(gl_PointCoord*2.-1.);
        float d=length(q);
        float sparkle=exp(-d*4.)+exp(-min(q.x,q.y)*24.)*(1.-smoothstep(.0,1.,d));
        float firefly=1.-smoothstep(.065,.19,d)+.42*exp(-d*d*5.5);
        vec3 tint=mix(vec3(1.,.85,.45),vec3(1.,.77,.19),air);
        gl_FragColor=vec4(tint,light*mix(sparkle,firefly,air));
      }`
  }))
  scene.add(field)
  return (t,h)=>{time.value=t;pixel.value=h/760}
}

function pierTabby(scene) {
  const cat=group(scene),body=new T.Group(),head=new T.Group(),eyes=new T.Group()
  const fur=0xeb8732,stripe=0x983d23,cream=0xffedbd,ink=0x392338
  const shadow=blob(scene,0x6d352b,0,.371,0,.329,.009,.215)
  shadow.rotation.y=.51
  blob(body,fur,0,0,0,.168,.157,.262)
  blob(body,cream,0,-.04,.13,.13,.119,.133)
  for(let i=-1;i<=1;i++)blob(body,stripe,0,.052,i*.089-.032,.157,.114,.031)
  blob(body,0x138888,0,.067,.19,.172,.05,.133)
  blob(body,0xffbb42,0,.024,.312,.039,.039,.034)
  blob(head,fur,0,0,0,.2,.172,.165)
  blob(head,cream,0,-.059,.061,.161,.104,.109)
  for(const k of [-1,1]){
    for(const z of [-.14,.17]){
      blob(cat,fur,k*.097,.098,z,.056,.108,.056)
      blob(cat,cream,k*.097,.041,z+.023,.063,.042,.073)
    }
    rod(head,fur,V(k*.115,.085),V(k*.16,.246,-.012),.089,.008,4)
    tri(head,0xff9b90,k*.077,.122,.052,k*.153,.208,.018,k*.173,.106,.043)
    blob(head,cream,k*.046,-.057,.143,.067,.045,.041)
    blob(head,stripe,k*.052,.127,.09,.018,.051,.022).rotation.z=-k*.29
    blob(eyes,ink,k*.085,0,.149,.029,.041,.019)
    blob(eyes,cream,k*.085-.007,.015,.167,.009,.01,.006)
    for(let i=-1;i<=1;i++)rod(head,cream,V(k*.085,-.056,.167),V(k*.231,-.052+i*.04,.17),.005,.002,4)
  }
  blob(head,ink,0,-.036,.181,.024,.015,.014)
  // Bake the paws separately from the four moving parts.
  bake(cat)
  bake(body)
  bake(head)
  bake(eyes)
  cat.add(body,head)
  head.add(eyes)
  const tail=group(body,0,.002,-.2)
  const curve=new T.CatmullRomCurve3([V(),V(0,.07,-.131),V(.032,.245,-.164),V(.12,.36,-.145),V(.175,.322,-.102)])
  shape(tail,new T.TubeGeometry(curve,16,.043,6),fur)
  blob(tail,cream,.17,.334,-.112,.055,.051,.053)
  blob(tail,stripe,.032,.242,-.164,.05,.025,.051)
  bake(tail)
  return (age,mask)=>{
    cat.visible=shadow.visible=Boolean(mask&1)
    if(!cat.visible)return
    const rise=smooth(age,1.26,2.4),stretch=sin(PI*smooth(age,1.58,2.81))
    const step=smooth(age,2.85,3.48),greet=sin(PI*smooth(age,4.05,5.93))
    cat.position.set(1.76+.05*step,.368+.133*sin(PI*step),-.88+.689*step)
    cat.rotation.y=-.66-.38*step
    shadow.position.x=cat.position.x
    shadow.position.z=cat.position.z
    body.position.y=.145+.073*rise+.009*sin(3*age)
    body.rotation.x=.31*stretch
    body.scale.set(1.13-.13*rise,.86+.14*rise,1+.1*stretch)
    head.position.set(0,.174+.162*rise-.118*stretch,.21+.071*stretch)
    head.rotation.set(.17-.39*rise-.117*greet,.22+.128*sin(age*1.8),.31*(1-rise)+.16*greet+.048*sin(2*age))
    eyes.scale.y=.09+.91*rise*(1-Math.max(0,cos(1.7*age))**95)
    tail.rotation.set(.13*sin(age*3),-1.12*(1-rise),-1.13*(1-rise)+.46*sin(3.4*age)*rise)
  }
}

export function makeHaven(renderer,plate) {
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.05,130)
  const noise=windTexture()
  canalSteps(scene,batch)
  const sky=dawn(scene,plate,noise),water=(renderer.lake||lake)(scene,noise),stars=glints(scene)
  scene.add(new T.HemisphereLight(0xffecfc,0xb2799d,1.74))
  const key=new T.DirectionalLight(0xffcb84,1.81)
  const rim=new T.DirectionalLight(0xff9c47,2.53)
  key.position.set(-5,4,4)
  rim.position.set(-5,3,-3)
  scene.add(key,rim)
  const sway=island(scene),cat=pierTabby(scene)
  const {nico,lia,hull,bow,lamp}=cast(scene,true)
  const steps=onTheSteps(scene,lia,nico)
  nico.shadow.visible=nico.fan.visible=false
  hull.scale.setScalar(7.38)
  const patch=group(hull,.006,.077,.01)
  patch.rotation.x=-.14
  box(patch,0x147b82,0,0,0,.03,.021,.0028)
  for(const k of [-1,1])rod(patch,lit(0xffedc6),V(-.009,.006*k,.002),V(.009,-.006*k,.002),.001)
  lamp.intensity=.48
  lamp.distance=1.81
  const fold=seatAt(false),seat=group(hull,fold.x,fold.y,fold.z)
  seat.add(nico.actor)
  const hand=V(),target=V()
  const post=V(1.24,.50,.14),tip=V(),axis=V(0,1,0),line=V()
  const rope=shape(scene,new T.CylinderGeometry(.015,.015,1,7),0xffd497,0,0,0)
  return function draw(age,echoMask=0,still=false,patched=false) {
    const canvas=renderer.domElement
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight)
    patch.visible=patched
    const wide=smooth(aspect,.64,1.55)
    const cross=smooth(age,1.04,9.12)
    const turn=smooth(age,7.71,9.61)
    const wave=smooth(age,9.24,10.17)*(1-smooth(age,13.55,15.54))
    const beat=still?0:sin((age-9.71)*6.36)
    const settle=still?0:sin(PI*cross)
    const x=-2.10+wide*(cross-.5)*.46, distance=Math.max(10.36,12.33/Math.max(.315,aspect))-.36*settle
    cam.aspect=aspect
    cam.far=Math.max(130,distance+95)
    cam.updateProjectionMatrix()
    cam.position.set(x+.24*settle,3.05+distance*.073+.16*settle,distance)
    cam.lookAt(target.set(x,1.33+.038*settle,-.76))
    sky(x,aspect,age)
    sway(age)
    steps(age,still)
    cat(Math.max(0,age-8),echoMask)
    hull.position.set(-3.07*(1-cross)+.024*sin(1.53*age),-.021+.014*sin(2.26*age),.043+.663*sin(PI*cross)+.032*cos(1.32*age))
    hull.rotation.set(.024*cos(1.63*age),-.097+.126*turn+.025*cos(1.08*age),.014*sin(2.02*age))
    nico.actor.rotation.y=fold.yaw+(-2.24-fold.yaw)*turn
    hand.set(.233+wave*(.085*beat-.065),.60+wave*(.448+.044*cos(beat*2.4)),.12+wave*(.204+.097*beat))
    nico.pose(0,age,0,0,null,0,true,hand,null,false,{
      natural:true,still,seated:1,headYaw:.43*(1-turn),bodyTilt:.03+.057*wave
    })
    nico.actor.scale.setScalar(.142)
    nico.head.rotation.y+=turn*(-.22+.073*beat*wave)
    rope.visible=age>=8.91
    if(rope.visible){
      bow.getWorldPosition(tip)
      rope.position.lerpVectors(tip,post,.5)
      line.subVectors(post,tip)
      rope.scale.y=line.length()*smooth(age,8.91,9.46)
      rope.quaternion.setFromUnitVectors(axis,line.normalize())
    }
    water(age,hull,1-smooth(age,5.73,9.26))
    stars(age,canvas.height)
    renderer.render(scene,cam)
  }
}
