// Five places on the skyline are the same Blender objects that become navigable later.
import {T,V,group,box,blob,house,halo,tree,fiesta,ring,flat,fix,PI,sin,cos} from './craft.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import orbitModels from './orbits.glb?url'
let library,plate,readyGlobes
export function globes(){
 if(!library)library=new GLTFLoader().loadAsync(orbitModels).then(({scene})=>Array.from({length:9},(_,i)=>{
    const mesh=scene.getObjectByName('Orb'+i)
    mesh.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x160f1a})
    return mesh
 })).then(models=>readyGlobes=models)
 return library
}
export function miniature(parent,i){
  const holder=group(parent)
  const ringGlow=halo(holder,i===4?0xe292fc:i===7?0x65efff:0xffb366,5.4,0,0,-.9,.46)
  const band=flat(holder,0xffdfa1,0,-.07,0,1.72,.014,64)
  band.rotation.set(.36*PI,.2,-.21)
  // startStage already awaits the library. Draw the detailed Blender model
  // in the first playable frame instead of a blank sphere for one frame.
  function mount(models){
    const mesh=models[i].clone()
    // Each scene disposes its own GPU buffers when the player leaves a world.
    mesh.geometry=mesh.geometry.clone()
    if(i===4)mesh.rotation.set(.68,.106,-.14)
    mesh.material=mesh.material.clone()
    holder.add(mesh)
  }
  if(readyGlobes)mount(readyGlobes)
  else{
    const seed=blob(holder,[0x318470,0xbb7246,0x197887,0x775469,0x9567c4,0x3f3560,0x428c83,0x235e6c,0xbb7042][i],0,0,0,1,1,1)
    // blob() shares both its geometry and paint with the other houses.
    globes().then(models=>{holder.remove(seed);mount(models)}).catch(()=>{})
  }
  return {holder,ringGlow,band}
}
export function windowLight(parent){
 const village=group(parent),g=group(village)
 blob(g,0x242439,0,-.42,0,4.12,.56,1.07)
 blob(g,0x483450,0,-.157,0,2.12,.287,.912)
 house(g,.18,.056,0,1.54,1.02,0xe9a257,-.29)
 house(g,1.18,0,-.14,.83,.68,0xc76846,.04)
 tree(g,-1.12,0,-.03,1.86,true,52)
 tree(g,1.94,-.09,-.13,1.09,false,84)
 fiesta(g,[-1.09,.91,.15],[.015,.92,.74],.27,6)
 box(g,0x28576d,.25,.355,.643,.29,.59,.07)
 fix(g)
 const glow=halo(village,0xffbe6b,3.1,.11,.64,.91,.59)
 return {village,glow}
}
function tepicPlate(parent,id,crossing,leaving){
 if(!plate){
   plate=new T.TextureLoader().load(import.meta.env.DEV?'/tepic.webp':import.meta.env.MODE==='site'?'../assets/01de7cfda1a736ee-tepic.webp':'../tepic.webp')
   plate.colorSpace=T.SRGBColorSpace
 }
 const material=new T.ShaderMaterial({
  transparent:crossing||leaving,depthWrite:!(crossing||leaving),
  uniforms:{backdrop:{value:plate},opacity:{value:1},time:{value:0},frame:{value:new T.Vector2(1,0)},shore:{value:crossing?1:.72},
   tint:{value:new T.Color([0xffefdf,0xf3b8ff,0x7dfaff,0xf8a9c6,0xebc2ff,0xffad64,0xffedc6,0x72c5fe,0xffd591][id]||0xfce9ff)}},
  vertexShader:`varying vec2 screen;
  void main(){screen=(uv-.5)*1.23+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D backdrop;
  varying vec2 screen;
  uniform vec2 frame;uniform vec3 tint;uniform float shore,time,opacity;
  void main(){
   float y=(1.-screen.y)*shore;
   vec2 uv=vec2(screen.x*frame.x+frame.y,1.006-1.60*y);
   uv.y=max(.015,uv.y);
   vec3 sky=texture2D(backdrop,uv).rgb;
   float g=sin(uv.x*86.+time*.11)*sin(uv.x*37.+uv.y*76.+time*.16);
   float cool=smoothstep(.08,.66,tint.b-tint.r);
   sky*=mix(tint,vec3(1.),.34);
   sky=mix(sky,vec3(.095*sky.r,.23*sky.g+.088*sky.r,.63*sky.b+.19*sky.r),cool*.79);
   vec3 dusk=vec3(.75,.23,.105)*exp(-15.*abs(uv.y-.349))*exp(-3.4*uv.x);
   sky+=dusk*(.26+.07*g)*(1.-.88*cool);
   sky+=vec3(.009,.002,.006)*max(0.,g)*smoothstep(.36,.58,uv.y);
   gl_FragColor=vec4(mix(vec3(.0038,.0045,.019),sky,smoothstep(.017,.124,uv.y)),opacity);
   #include <colorspace_fragment>
  }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
 if(crossing||leaving)mesh.renderOrder=-9
 mesh.scale.set(1.23,1.23,1);parent.add(mesh)
 return (t,aspect,shift,lift=0)=>{
   material.uniforms.opacity.value=1-lift
   const span=Math.min(.956,Math.max(.365,aspect*.615))
   material.uniforms.frame.value.set(span,(1-span)*(.114+.022*id+.082*shift))
   material.uniforms.time.value=t
 }
}
const sweep=[[.432,.124,1.05],[.493,.074,.84],[.544,.142,.71],[.859,.128,.83],[.94,.206,1.11]]
const portrait=[[.079,.143,1],[.242,.081,.76],[.461,.061,.7],[.811,.092,.85],[.929,.16,.92]]
export function tepicHorizon(scene,{planets=true,house:houseVisible=true,id=0,crossing=false,mountains=false,leaving=false}={}){
 const horizon=group(scene),details=group(horizon)
 if(crossing)horizon.name='coastline'
 // In the courtyard, the painted sky is already present on the first camera.
 const updateSky=(houseVisible||mountains)?tepicPlate(horizon,id,crossing,leaving):null
 const home=houseVisible?windowLight(details):null
 if(home&&!crossing){
   // The little kitchen stands on a spur of the mountain when seen from the street.
   const island=group(home.village,0,-.353,.09)
   for(let j=0;j<23;j++){
      const a=j*2.399,r=(j/23)**.52
      const x=3.45*r*cos(a),z=.64*r*sin(a)
      const h=(.52+.615*(1-r))*(1+.26*sin(j*1.15))
      const face=new T.Mesh(new T.ConeGeometry(.6+.26*sin(j),h*1.8,6),new T.MeshLambertMaterial({color:[0x483351,0x302f4e,0x3f3d63,0x694765][j%4]}))
      face.position.set(x,-h*.65,z);face.rotation.z=PI+.14*cos(j*.8);island.add(face)
   }
   for(let j=0;j<18;j++){
     const x=3.244*sin(j*64),z=.69*cos(j*64)
     blob(island,j%2?0x4d455a:0x265658,x,.164,z,.48,.23,.51)
     if(j%2===0)blob(island,0xc788c9,x,.25,z+.13,.191,.12,.153)
   }
   for(let j=0;j<14;j++){
     const x=(j%5)*1.18-2.5
     const dot=halo(home.village,0xffb566,.41,x,-1.35-.42*sin(j*6.13)-.41*Math.floor(j/5),.25,.56)
     dot.renderOrder=1
   }
 }
 const orbs=planets?sweep.map((_,i)=>miniature(details,i)):[]
 const forward=V()
 return (t,cam,offset=0,altitude=0,showPlanets=true)=>{
  const lift=T.MathUtils.smoothstep(altitude,0,1)
  horizon.visible=lift<1
  if(!horizon.visible)return
  const aspect=cam.aspect||1,mobile=aspect<.93
  const shift=T.MathUtils.clamp(offset,-1,1),distance=houseVisible?Math.min(107,Math.max(48,cam.position.length()+19)):29
  forward.set(0,0,-1).applyQuaternion(cam.quaternion)
  horizon.position.copy(cam.position).addScaledVector(forward,distance)
  horizon.quaternion.copy(cam.quaternion)
  const halfH=distance*Math.tan((cam.fov||40)*PI/360)
  horizon.scale.set(halfH*aspect,halfH,halfH)
  details.scale.x=1/aspect
  if(lift>0)horizon.translateY(-halfH*.23*lift)
  updateSky?.(t,aspect,shift,lift)
  if(home){
   const {village,glow}=home
   village.visible=!cam.userData.orbital||aspect>1.22
   const x=.78-.061*shift-.032*sin(id*1.612)
   village.position.set((2*x-1)*aspect,crossing?.082:-.119,crossing?.0015:.092)
   village.position.y-=lift*.85
   village.scale.setScalar(Math.min(.069,.119*aspect)*(1-lift)**1.62)
   village.rotation.y=.025-.05*shift
   glow.material.opacity=.59+.17*sin(t*1.91)
  }
  orbs.forEach(({holder,ringGlow},i)=>{
   holder.visible=showPlanets
   const [x,y,size]=(mobile?portrait:sweep)[i]
   holder.position.set((2*x-1-.052*shift)*aspect,1-2*y+.016*sin(t*.29+i*1.79),0)
   holder.scale.setScalar(Math.min(.056,.078*aspect)*size)
   holder.rotation.set(.03,.17*sin(t*.26+i),.16*sin(i*3.81+.1*t))
   ringGlow.material.opacity=.29+.1*sin(1.46*t+i)
  })
 }
}
