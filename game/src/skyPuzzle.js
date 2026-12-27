import * as T from 'three'
import {V, group, halo, lit, shape, seeded, lightweight} from './art.js'
import {SKY_TOLERANCE} from './sim.js'

import {plainBoat,skyMemory} from './sky-log.js'
import {miniature} from './viento/horizon-space.js'
export {BOAT,DEPTH,LINKS} from './sky-log.js'

const {sin,cos,PI}=Math
const {smoothstep}=T.MathUtils
const RADIUS=10, TURN=.34, FOV=40, HALF=Math.tan(FOV*PI/360)

// The same distant valley as the opening. Read its texture directly without changing
// the crop that the courtyard uses. Only the new clouds drift over the mountains.
function twilight(scene,camera,plate){
  const rnd=seeded(853),clock={value:0}
  const grain=new T.DataTexture(Uint8Array.from({length:16384},()=>rnd()*256),128,128,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.minFilter=grain.magFilter=T.LinearFilter
  grain.needsUpdate=true
  const plane=new T.PlaneGeometry(1,1)
  const vertexShader=`
    varying vec2 st;
    void main(){
      st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`
  const backdrop=shape(camera,plane,new T.ShaderMaterial({
    uniforms:{sky:{value:plate},dust:{value:grain},clock},vertexShader,
    fragmentShader:`
      uniform sampler2D sky,dust;
      uniform float clock;
      varying vec2 st;
      float n(vec2 p){return texture2D(dust,p/128.).r;}
      void main(){
        vec3 color=texture2D(sky,st).rgb;
        vec2 p=st*vec2(2.,1.);
        p.y-=.64+.4*(p.x-1.)+.08*sin(6.*p.x);
        vec2 f=p*vec2(7.,18.)+vec2(.054*clock,0.);
        float haze=.55*n(f)+.25*n(f*2.3)+.13*n(f*6.)+.07*n(f*19.);
        float ribbon=exp(-11.*abs(p.y+.14*(haze-.5)))*smoothstep(.4,.78,haze);
        vec3 nebula=mix(vec3(.21,.026,.22),vec3(.014,.21,.39),smoothstep(.27,.74,st.x));
        color=color*vec3(.72,.75,.95)+nebula*ribbon*smoothstep(.39,.55,st.y);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }),0,0,-62)
  const points=[]
  for(let i=0;i<(lightweight?1900:4700);i++)points.push(V((rnd()-.5)*98,rnd()*39-16,-18-rnd()*30))
  scene.add(new T.Points(new T.BufferGeometry().setFromPoints(points),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock},
    vertexShader:`
      uniform float clock;
      varying float glow;
      void main(){
        vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
        float a=fract(position.z*17.);
        glow=(.48+.28*sin(clock*(1.+a)+position.x))*smoothstep(-.49,-.11,p.y/p.w);
        gl_Position=p;
        gl_PointSize=1.+2.7*a*a*a*a;
      }`,
    fragmentShader:`
      varying float glow;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.68,.86,1.,glow*(1.-smoothstep(.07,.52,r)));
        #include <colorspace_fragment>
      }`
  })))
  const lake=group(camera,0,-.7*HALF*16,-16)
  lake.scale.setScalar(2*HALF*16)
  const shore={value:0}
  const water=shape(lake,plane,new T.ShaderMaterial({
    uniforms:{clock,shore,dust:{value:grain}},vertexShader,
    fragmentShader:`
      uniform float clock,shore;
      uniform sampler2D dust;
      varying vec2 st;
      void main(){
        float d=1.-st.y;
        float x=(st.x-.5)*(3.*shore+.4);
        vec2 u=vec2(x*47.,d*225.);
        float wave=texture2D(dust,(u+vec2(clock*.63,clock*2.))/128.).r;
        float glint=texture2D(dust,(u*.46-vec2(.2,1.)*clock)/128.).r;
        float ripple=smoothstep(.41,.78,wave*.67+.33*glint);
        vec3 color=mix(vec3(.048,.115,.25),vec3(.002,.017,.052),smoothstep(0.,.56,d));
        float lamps=exp(-43.*abs(abs(x)-shore+(glint-.5)*.036));
        color+=vec3(.16,.25,.38)*ripple*ripple*.35;
        color+=vec3(.98,.36,.065)*lamps*(ripple+.16)*exp(-d*3.5);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }),0,0,.3)
  water.rotation.x=-PI/2
  const indigo=lit(0x10152c), copper=lit(0xab5635), amber=lit(0xffdf85)
  const banks=[-1,1].map(side=>{
    const bank=group(lake)
    shape(bank,new T.DodecahedronGeometry(1),indigo,side*.136,-.016,0,.195,.033,.054)
    for(let j=0;j<3;j++){
      const h=[.052,.081,.046][j]
      const post=group(bank,side*(j-1)*.043,h,0)
      shape(post,new T.CylinderGeometry(.002,.003,h,6),indigo,0,-h/2,0)
      shape(post,new T.CylinderGeometry(.008,.006,.02,8),amber)
      shape(post,new T.ConeGeometry(.013,.011,8),copper,0,.015,0)
      halo(post,0xff9728,.15,0,0,.01,.84)
    }
    return bank
  })
  return (time,angle)=>{
    clock.value=time
    const a=camera.aspect,h=2*HALF*62,k=Math.max(1.21,a*.56)
    backdrop.scale.set(2*k*h,k*h,1)
    backdrop.position.set(angle*.054*h,(.21*k-.35)*h,-62)
    shore.value=.38*a
    water.scale.set(3*shore.value+.4,.6,1)
    lake.position.x=.062*angle*lake.scale.x*Math.min(1,a)
    banks[0].position.x=-shore.value;banks[1].position.x=shore.value
    for(const bank of banks)bank.scale.setScalar(Math.min(1,a))
  }
}

function constellation(scene,camera){
  const spark=new T.Shape()
  spark.moveTo(0,1)
  spark.quadraticCurveTo(.11,.13,.81,0)
  spark.quadraticCurveTo(.11,-.13,0,-1)
  spark.quadraticCurveTo(-.11,-.13,-.81,0)
  spark.quadraticCurveTo(-.11,.13,0,1)
  const jewel=new T.ExtrudeGeometry(spark,{depth:.09,bevelThickness:.03,bevelSize:.022,bevelSegments:1,curveSegments:6})
  const cream=lit(0xfff8ce), accent=lit(0x76dcff)
  const stars=Array.from({length:9},()=>{
    const p=group(scene)
    const glow=halo(p,0xff9c33,1.65,0,0,0)
    const core=halo(p,0xffed8b,.67,0,0,0,.97)
    const rays=shape(p,jewel,accent,0,0,-.035)
    rays.rotation.z=PI/4
    const heart=shape(p,jewel,cream,0,0,0)
    return {p,glow,core,rays,heart}
  })
  const wire=new T.CylinderGeometry(1,1,1,7,1,true)
  const thread=lit(0xffe59f), light=lit(0xffa22a)
  const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  for(const m of [thread,light,paper]){
    m.transparent=true;m.depthWrite=false;m.blending=T.AdditiveBlending
  }
  const threads=Array.from({length:11},()=>({
    a:null,b:null,
    strand:shape(scene,wire,thread),shine:shape(scene,wire,light),
    mote:halo(scene,0xffe69c,.23,0,0,0)
  }))
  const fabric=new T.BufferGeometry(),colors=[]
  const folds=[[0,1,4,0xff984a],[4,1,2,0xd26341],[2,3,4,0xffca73],
    [1,5,4,0xffdb93],[4,5,2,0x57dbff]]
  for(const [,,,color] of folds){
    const c=new T.Color(color).toArray()
    colors.push(...c,...c,...c)
  }
  fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const vertices=new T.Float32BufferAttribute(new Float32Array(colors.length),3)
  fabric.setAttribute('position',vertices)
  const sail=shape(scene,fabric,paper)
  const up=V(0,1,0)
  let aspect,previous
  const models=new Map()
  const fill=new T.HemisphereLight(0xffefce,0xd7adff,1.93)
  const key=new T.DirectionalLight(0xffcaa0,2.26)
  key.position.set(-4,6,5);scene.add(fill,key)
  function frame(chart){
    previous=chart
    stars.forEach(({p},i)=>p.visible=i<chart.points.length)
    aspect=camera.aspect
    const size=HALF*RADIUS*Math.min(.64*aspect,.74)
    // Lay out each light at a different distance along its ray from the solved viewpoint.
    // Its inverse depth determines how far it travels relative to the others during the turn.
    for(const [i,[x,y]] of chart.points.entries()){
      const q=1/(1+chart.depth[i]*size/(TURN*RADIUS))
      const star=stars[i].p
      star.position.set(x*size*q,(y*size-.035*HALF*RADIUS)*q,(1-q)*RADIUS)
      star.scale.setScalar(q*Math.min(1,aspect))
    }
    for(const [n,beam] of threads.entries()){
      const {strand,shine,mote}=beam
      if(n>=chart.links.length){strand.visible=shine.visible=mote.visible=false;continue}
      const [i,j]=chart.links[n]
      const a=beam.a=stars[i].p.position,b=beam.b=stars[j].p.position
      const radius=.012*Math.min(1,aspect)*(1-(a.z+b.z)/(2*RADIUS))
      strand.position.lerpVectors(a,b,.5)
      strand.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
      strand.scale.set(radius,a.distanceTo(b),radius)
      shine.position.copy(strand.position);shine.quaternion.copy(strand.quaternion)
      shine.scale.set(radius*4,strand.scale.y,radius*4)
    }
    let index=0
    for(const [a,b,c] of folds)for(const i of [a,b,c]){
      const p=stars[i].p.position
      vertices.setXYZ(index++,p.x,p.y,p.z)
    }
    vertices.needsUpdate=true
    fabric.computeBoundingSphere()
  }
  return (time,s)=>{
    const chart=s.logSky||plainBoat
    if(camera.aspect!==aspect||chart!==previous)frame(chart)
    const pin=skyMemory(s)
    for(const m of models.values())m.visible=false
    if(pin){
       if(!models.has(pin.id))models.set(pin.id,miniature(scene,pin.id).holder)
       const globe=models.get(pin.id),point=stars[pin.index].p
       globe.visible=true;globe.position.copy(point.position)
       globe.rotation.set(.087,.37*sin(time*.47),.072*sin(time))
       globe.scale.setScalar(.222*point.scale.x)
    }
    const miss=Math.abs(s.skyAngle)
    const close=1-smoothstep(miss,SKY_TOLERANCE,4*SKY_TOLERANCE)
    const aligned=miss<SKY_TOLERANCE
    accent.color.setHex(aligned?0xffbd50:0x76dcff)
    const hold=s.constellation?1:s.stable
    const pulse=sin(PI*hold)
    thread.opacity=.36*close+.52*hold
    light.opacity=.075*close+.064*hold
    paper.opacity=.19*hold+(s.constellation?.16:0)
    sail.visible=hold>0
    for(const [i,{a,b,strand,shine,mote}] of threads.entries()){
      if(i>=chart.links.length)continue
      strand.visible=shine.visible=mote.visible=close>0
      if(!close)continue
      const u=(time*.36+i*.618)%1
      mote.position.lerpVectors(a,b,u)
      mote.scale.setScalar(.38*(1-mote.position.z/RADIUS)*Math.min(1,aspect))
      mote.material.opacity=sin(PI*u)*close
    }
    for(const [i,{p,glow,core,rays,heart}] of stars.entries()){
      if(!p.visible)continue
      const lit=pin?.index===i
      heart.visible=rays.visible=core.visible=!lit
      const shine=.5+.5*sin(time*2.6+i*2)
      p.quaternion.copy(camera.quaternion)
      const r=(.137+.026*shine+.062*pulse+.032*hold)*(i===5?1.15:1)
      heart.scale.setScalar(r)
      rays.scale.setScalar(r*.62)
      glow.material.color.setHex(aligned?0xff9c33:0x33ceff)
      core.material.color.setHex(aligned?0xffed8b:0x75ffeb)
      glow.material.opacity=.54+.2*shine+.14*close+.2*pulse
      core.material.opacity=.78+.21*close
    }
  }
}

export function makeSkyPuzzle(renderer,plate){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(FOV,1,.06,100)
  scene.add(camera)
  const sky=twilight(scene,camera,plate)
  const boat=constellation(scene,camera)
  return function draw(s,steady){
    const canvas=renderer.domElement
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight)
    if(camera.aspect!==aspect){
      camera.aspect=aspect
      camera.updateProjectionMatrix()
    }
    const yaw=s.skyAngle*TURN, pitch=yaw*.36
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(RADIUS)
    camera.lookAt(0,0,0)
    const time=steady?0:s.t
    sky(time,s.skyAngle)
    boat(time,s)
    renderer.render(scene,camera)
  }
}
